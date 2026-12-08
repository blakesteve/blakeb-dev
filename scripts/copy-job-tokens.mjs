/**
 * Copies each app's `--roster-*` overrides into `src/content/job-tokens.json`,
 * for Ink swap on /specimens. Run it by hand when an app's palette moves:
 *
 *   node scripts/copy-job-tokens.mjs
 *
 * It reads the sibling repos, which Vercel doesn't have, so it can't run in a
 * build and the file it writes is committed, with the date it was copied. The
 * page's footnote prints that date: this is a copy, and it says so. Each app is
 * read at its production branch rather than whatever its working tree is on.
 */
import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const workspace = join(root, "..");

/* The blocks that put an app in its night, read after its root. */
/* `.dark` itself, or in a list; never a descendant such as MegaSquad's `.dark .inset`,
   whose values hold only inside that element. */
const DARK = /^(:root)?\.dark\s*(,|$)/;
const NIGHT = /^:root\[data-theme="night"\]$/;

/* `look` is the block a job's own look adds to the root, if any. An app with two
   looks has `other` too, the block for the look the plate shows on the page's
   other state, or null for its root alone. Game Verdict and Retrospect are dark
   and Bragging Rocks light, one look each. */
const APPS = {
  gv: { repo: "game-verdict", file: "src/app/globals.css", look: null },
  retrospect: { repo: "retrospect", file: "src/app/globals.css", look: null },
  /* Light at its root and dark under `.dark`, toggled by Dark Mode. Its job is the
     dark look, and its other the light. */
  megasquad: {
    repo: "web/portfolio/pick-ems-v2/pick-ems-v2/mega-squad",
    file: "src/index.css",
    look: DARK,
    other: null,
  },
  br: { repo: "bragging-rocks", file: "src/app/globals.css", look: null },
  /* tehon.app, the site: Tehon's app is React Native and has no Roster. Its day
     sits at :root and its night under `[data-theme="night"]`; the same night behind
     a media query on `:not([data-theme="day"])` is the device's, and is skipped. */
  tehon: { repo: "tehon-site", file: "src/app/globals.css", look: null, other: NIGHT },
};

const raw = ({ repo }, file) =>
  execFileSync("git", ["-C", join(workspace, repo), "show", `origin/main:${file}`], {
    encoding: "utf8",
  });

const css = (app) => raw(app, app.file).replace(/\/\*[\s\S]*?\*\//g, "");

/* The app's root declarations, and a look's block over them where it has one: a
   job is one state of the app, and the other one-look apps' roots already are
   that state. A var() resolves in the look, so a night token reads night values. */
function overrides(source, look) {
  const declared = {};
  const applies = (selector) => /^(:root|html)( |,|$)/.test(selector) || !!look?.test(selector);
  for (const [, selector, body] of source.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    const last = selector.split(";").pop().trim().replace(/\s+/g, " ");
    if (!applies(last)) continue;
    for (const [, name, value] of body.matchAll(/(--[a-z0-9-]+)\s*:\s*([^;]+);/gi)) {
      declared[name] = value.trim();
    }
  }

  const resolve = (value, depth = 0) =>
    depth > 4
      ? value
      : value.replace(/var\((--[a-z0-9-]+)(?:,[^)]*)?\)/g, (whole, name) =>
          declared[name] ? resolve(declared[name], depth + 1) : whole,
        );

  return Object.fromEntries(
    Object.entries(declared)
      .filter(([name]) => name.startsWith("--roster-"))
      .map(([name, value]) => [name, resolve(value)])
      .filter(([, value]) => !/var\(--(?!roster)/.test(value))
      .sort(([a], [b]) => a.localeCompare(b)),
  );
}

const date = new Intl.DateTimeFormat("en-US", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "America/Chicago",
}).format(new Date());

const jobs = Object.fromEntries(
  Object.entries(APPS).map(([id, app]) => [id, overrides(css(app), app.look)]),
);
const other = Object.fromEntries(
  Object.entries(APPS)
    .filter(([, app]) => "other" in app)
    .map(([id, app]) => [id, overrides(css(app), app.other)]),
);

writeFileSync(
  join(root, "src/content/job-tokens.json"),
  `${JSON.stringify({ copied: date, jobs, other }, null, 2)}\n`,
);

/* Bragging Rocks prints its buttons with a cut edge and a grain, and carves its
   seals in vermilion; Tehon's seal is pressed in shu. Those are each app's own, so
   they're copied too, scoped to its job. */
const PRINT = [
  "--edge-ctl-tl",
  "--edge-ctl-br",
  "--edge-ink-tl",
  "--br-grain-soft",
  "--br-vermilion",
];
const printSource =
  raw(APPS.br, "src/app/print-edges.css") + raw(APPS.br, "src/app/globals.css");
const declarations = PRINT.map((name) => {
  const line = printSource.split("\n").find((text) => text.trim().startsWith(`${name}:`));
  if (!line) throw new Error(`Bragging Rocks no longer declares ${name}`);
  return line;
});
/* tehon.app's shu, the day's at its root and the night's in its night block. */
const shuIn = (look) => overrides(css(APPS.tehon).replace(/--shu:/g, "--roster-x-shu:"), look)["--roster-x-shu"];
const [shu, shuNight] = [shuIn(null), shuIn(NIGHT)];
if (!shu || !shuNight || shu === shuNight) throw new Error("tehon.app no longer declares a day and a night --shu");

writeFileSync(
  join(root, "src/app/specimens/ink-print.css"),
  `/* Copied from Bragging Rocks and tehon.app by scripts/copy-job-tokens.mjs. Don't edit by hand. */
[data-job="br"] {
${declarations.join("\n")}
}
[data-job="tehon"] {
  --shu: ${shu};
}
/* The night plate shows only on the dark page, so its shu goes with \`.dark\`. */
.dark [data-job="tehon"],
[data-job="tehon"].dark {
  --shu: ${shuNight};
}
`,
);

for (const [id, tokens] of Object.entries(jobs)) console.log(id, Object.keys(tokens).length);
for (const [id, tokens] of Object.entries(other)) console.log(`${id}, other look`, Object.keys(tokens).length);
