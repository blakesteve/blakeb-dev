/**
 * Fails if any page scrolls sideways on a phone, at 100% or 200% text.
 *
 * Run after `npm run build`: it starts the built site on a free port, reads the
 * routes Next prerendered (`.next/prerender-manifest.json`) plus a missing page
 * for the 404, and loads each one in Chromium and WebKit at 320px and 375px,
 * with the root font at 100% and 200%, in both states: 19 routes, 304 loads.
 * A page fails when the document is wider than the viewport.
 *
 * 200% is the root font doubled, as a browser's text size setting does it, so
 * every rem doubles and nothing else does. That is the case that broke on 4 Dec
 * 2026: display type held a rem floor that couldn't shrink, and long names,
 * URLs and code couldn't break.
 *
 * It counts what it reached and fails on an empty or short sweep, so a manifest
 * it can't read, or a server that didn't start, isn't a pass. It reaches
 * nothing off this machine from the browser: every request but localhost is
 * refused. The server's three live readers revalidate hourly, so on a build more
 * than an hour old `next start` would fetch them; in CI the build is minutes old.
 *
 *   npx playwright install chromium webkit   (once)
 *   npm run build && npm run check:reflow
 */
import { spawn } from "node:child_process";
import { readFileSync } from "node:fs";
import { createServer } from "node:net";
import { join } from "node:path";

const ROOT = process.cwd();
const WIDTHS = [320, 375];
const TEXT = [100, 200];
const STATES = ["press", "blueline"];
const ENGINES = ["chromium", "webkit"];
/* Fewer than this and something upstream broke: there are six studies and six
   posts alone. */
const FLOOR = 15;

/**
 * Overflows that are Roster's, reported rather than worked around, each pinned
 * to its route, width and text size and to at most its measured size. If one
 * grows, or stops happening, this fails, so a fix in Roster removes its row.
 */
const ROSTER = [
  {
    route: "/specimens",
    width: 320,
    text: 200,
    max: 4,
    why:
      "LabeledDivider: a nowrap flex row keeps both of its gaps around a rule " +
      "that has shrunk to nothing (76 + 24 + 0 + 24 + 152 in 224). While it's " +
      "pinned, a site overflow of 4px or less on this page at this size would hide behind it",
  },
];

function routes() {
  const manifest = JSON.parse(readFileSync(join(ROOT, ".next", "prerender-manifest.json"), "utf8"));
  const pages = Object.keys(manifest.routes).filter(
    (r) => !r.startsWith("/_") && !/\.(svg|png|ico|xml|txt)$/.test(r) && !/(opengraph|twitter)-image|\/icon$/.test(r),
  );
  return [...pages.sort(), "/this-page-does-not-exist"];
}

function freePort() {
  return new Promise((resolve) => {
    const s = createServer();
    s.listen(0, "127.0.0.1", () => {
      const { port } = s.address();
      s.close(() => resolve(port));
    });
  });
}

async function waitFor(url, ms = 30_000) {
  const until = Date.now() + ms;
  while (Date.now() < until) {
    try {
      await fetch(url);
      return;
    } catch {
      await new Promise((r) => setTimeout(r, 250));
    }
  }
  throw new Error(`the built site never answered at ${url}`);
}

const { chromium, webkit } = await import("playwright");
const list = routes();
const port = await freePort();
const base = `http://localhost:${port}`;
const server = spawn(join(ROOT, "node_modules", ".bin", "next"), ["start", "-p", String(port)], {
  cwd: ROOT,
  env: { ...process.env, NEXT_TELEMETRY_DISABLED: "1" },
  stdio: "ignore",
});

const failures = [];
const seen = new Set();
let loads = 0;
try {
  await waitFor(base);
  for (const name of ENGINES) {
    const browser = await { chromium, webkit }[name].launch();
    for (const width of WIDTHS)
      for (const text of TEXT)
        for (const state of STATES) {
          const context = await browser.newContext({ viewport: { width, height: 800 }, reducedMotion: "reduce" });
          await context.route("**/*", (r) =>
            /^(http:\/\/localhost:|data:|blob:)/.test(r.request().url()) ? r.continue() : r.abort(),
          );
          await context.addInitScript((s) => {
            try {
              localStorage.setItem("state", s);
            } catch {}
          }, state);
          const page = await context.newPage();
          for (const route of list) {
            const res = await page.goto(base + route, { waitUntil: "load" });
            const missing = route === "/this-page-does-not-exist";
            if (!res || res.status() !== (missing ? 404 : 200))
              failures.push(`${name} ${width}px ${text}% ${state} ${route}: answered ${res?.status() ?? "nothing"}`);
            await page.evaluate((t) => {
              document.documentElement.style.fontSize = `${t}%`;
            }, text);
            /* Fonts, then two frames and a beat: some of Roster's layout is set by a
               ResizeObserver, a frame after the text size changes. Measured at once,
               the 4px below read 0. */
            await page.evaluate(() => document.fonts.ready);
            await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
            await page.waitForTimeout(150);
            const over = await page.evaluate(
              () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
            );
            loads++;
            seen.add(route);
            const known = ROSTER.find((k) => k.route === route && k.width === width && k.text === text);
            if (known) {
              known.seen = Math.max(known.seen ?? 0, over);
              if (over > known.max) failures.push(`${name} ${width}px ${text}% ${state} ${route}: ${over}px, over Roster's known ${known.max}`);
            } else if (over > 0) {
              failures.push(`${name} ${width}px ${text}% ${state} ${route}: scrolls sideways by ${over}px`);
            }
          }
          await context.close();
        }
    await browser.close();
  }
} finally {
  server.kill();
}

for (const k of ROSTER) {
  if (!k.seen) failures.push(`${k.route} at ${k.width}px and ${k.text}% no longer overflows: remove its ROSTER row (${k.why})`);
}
const expected = list.length * ENGINES.length * WIDTHS.length * TEXT.length * STATES.length;
if (list.length < FLOOR) failures.push(`only ${list.length} routes in the manifest, fewer than ${FLOOR}`);
if (seen.size !== list.length || loads !== expected) failures.push(`reached ${seen.size} of ${list.length} routes, ${loads} of ${expected} loads`);

if (failures.length) {
  console.error(`[check-reflow] ${failures.length} problem(s).\n`);
  for (const f of failures) console.error(`  ${f}`);
  process.exit(1);
}
console.log(`✓ reflow: ${seen.size} routes, ${loads} loads, none scrolls sideways at 320 or 375px, 100% or 200% text, ${ROSTER.length} Roster overflow pinned`);
