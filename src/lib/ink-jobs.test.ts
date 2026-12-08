import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { REPRINTED_APPS, buildJobs } from "@/content/jobs";
import copied from "@/content/job-tokens.json";
import { asHex, jobInk, lookFor } from "./ink-jobs";
import { getProject, siteHost } from "./projects";
import { ROSTER_APPS, getRosterShippedTokens } from "./roster";

const shipped = getRosterShippedTokens();
const jobs = buildJobs({
  version: "9.9.9",
  components: 70,
  tiers: { atoms: 30, molecules: 30, organisms: 10 },
  tests: 3000,
  hosts: { gv: "gameverdict.app", retrospect: "retrospect.test", megasquad: "megasquad.org", br: "bragging.rocks", tehon: "tehon.app" },
});
const job = (id: string) => {
  const found = jobs.find((candidate) => candidate.id === id);
  if (!found) throw new Error(`no job ${id}`);
  return found;
};

describe("the jobs", () => {
  it("are the seven, in order, starting at rest", () => {
    expect(jobs.map(({ id }) => id)).toEqual([
      "site",
      "shipped",
      "gv",
      "retrospect",
      "megasquad",
      "br",
      "tehon",
    ]);
    expect(jobs[0].scheme).toBe("page");
  });

  it("read Roster's numbers live where they're about Roster", () => {
    expect(job("shipped").pill).toBe("9.9.9");
    expect(job("shipped").stats[0]).toEqual({ value: "70", label: "Components" });
    expect(job("site").stats.map(({ value }) => value)).toEqual(["70", "3,000", "9"]);
    expect(job("site").segments.map(({ value }) => value)).toEqual([30, 30, 10]);
  });

  it("leaves out the tests stat when there's no figure to print", () => {
    const [site] = buildJobs({
      version: "9.9.9",
      components: 70,
      tiers: {},
      tests: null,
      hosts: { gv: "a", retrospect: "b", megasquad: "c", br: "d", tehon: "e" },
    });
    expect(site.stats.map(({ label }) => label)).toEqual(["Components", "Apps"]);
  });

  it("takes each slug line's count from the copied file", () => {
    for (const [id, tokens] of Object.entries(copied.jobs)) {
      expect(job(id).source).toBe(`${Object.keys(tokens).length} overrides · 0 components changed`);
    }
  });

  it("counts the apps it reprints, which isn't every app Roster runs in", () => {
    /* This site at rest and "as shipped" aren't reprints of an app. */
    const apps = jobs.filter(({ id }) => id !== "site" && id !== "shipped");
    expect(REPRINTED_APPS).toEqual({ count: 5, words: "five" });
    expect(apps).toHaveLength(REPRINTED_APPS.count);
    expect(REPRINTED_APPS.count).toBeLessThan(ROSTER_APPS.count);
  });

  it("says whose tokens a reprint is in, for a screen reader", () => {
    expect(jobs.map(({ whose }) => whose)).toEqual([
      "this site's",
      "Roster's shipped",
      "Game Verdict's",
      "Retrospect's",
      "MegaSquad's",
      "Bragging Rocks'",
      "Tehon's",
    ]);
  });

  /* tehon.app runs on Roster though Tehon's app doesn't: its plate is the site's
     day, in the site's own faces, under the site's own seal and host. On main
     there's no such job and this fails. */
  it("reprints Tehon in tehon.app's tokens, faces, seal and host", () => {
    const tehon = job("tehon");
    expect(tehon.tokens).toEqual(copied.jobs.tehon);
    expect(tehon.tokens["--roster-primary-600"]).toBe("#23604a");
    expect([tehon.ground, tehon.ink, tehon.card]).toEqual(["#e4ece2", "#1c2620", "#fdfdf8"]);
    for (const face of [tehon.display, tehon.ui, tehon.mono]) expect(face).toMatch(/^var\(--job-font-biz-udp\), /);
    expect(tehon.seal).toBe("pressed");
    expect(tehon.printed).toBeUndefined();
    const ink = jobInk(tehon, shipped, false);
    /* Its hover fill, the accent 80% into fg (spec-tehon-site.md 13). */
    expect(asHex(ink.vars["--roster-primary-700"])).toBe("#225442");
    expect(readFileSync("src/app/specimens/ink-print.css", "utf8")).toMatch(/\[data-job="tehon"\] \{\n {2}--shu: #cf3a22;\n\}/);
    expect(readFileSync("src/app/specimens/job-fonts.ts", "utf8")).toContain('"./fonts/biz-udp-gothic-700.woff2"');
  });

  /* The page's slug lines come from siteHost. Tehon has no live link, only its site;
     a sentinel fallback shows the lookup found it, and every other host is its live link's. */
  it("finds each plate's host, Tehon's from its site link", () => {
    expect(siteHost("tehon", "NOT FOUND")).toBe("tehon.app");
    const live = ["game-verdict", "retrospect", "megasquad", "bragging-rocks"];
    expect(live.map((slug) => siteHost(slug, "NOT FOUND"))).toEqual(
      live.map((slug) => new URL(getProject(slug)!.links.find((l) => l.kind === "live")!.href).host),
    );
    expect(siteHost("no-such-project", "fallback.test")).toBe("fallback.test");
    expect(readFileSync("src/app/specimens/page.tsx", "utf8")).toContain('tehon: siteHost("tehon", "tehon.app")');
  });

  it("gives Bragging Rocks' table its current words", () => {
    expect(job("br").alert.body).toBe("The table closes Sunday at midnight, your time.");
    expect(JSON.stringify(jobs)).not.toMatch(/change it until the table closes/i);
  });

  it("shows an app with two looks its day on the light page and its night on the dark one", () => {
    const megasquad = job("megasquad");
    expect(lookFor(megasquad, true)).toBe(megasquad);
    expect([megasquad.ground, megasquad.tokens["--roster-popover-bg"]]).toEqual(["#0c0a09", "#1c1917"]);
    const day = lookFor(megasquad, false);
    expect([day.scheme, day.ground, day.ink, day.card]).toEqual(["light", "#fafaf9", "#1c1917", "#ffffff"]);
    expect(day.tokens["--roster-popover-bg"]).toBe("#ffffff");
    expect(jobInk(day, shipped, false).dark).toBe(false);

    const tehon = job("tehon");
    expect(lookFor(tehon, false)).toBe(tehon);
    const night = lookFor(tehon, true);
    expect([night.ground, night.ink, night.card]).toEqual(["#15241d", "#eef2ea", "#1f3a2f"]);
    expect(night.tokens["--roster-primary-600"]).toBe("#ecd68c");
    expect(night.segments.map(({ color }) => color)).toEqual(["#ecd68c", "#5c8b77", "#355a4a"]);
    /* tehon.app draws its night with its day classes, so it isn't given Roster's dark ones. */
    expect(night.scheme).toBe("light");

    for (const shown of [day, night]) {
      const own = job(shown.id);
      expect([shown.title, shown.alert, shown.tabs, shown.badges]).toEqual([own.title, own.alert, own.tabs, own.badges]);
      expect(shown.other).toBeUndefined();
    }
  });

  /* tehon.app's night is its day classes on night values, and the dark page fires
     `dark:` variants anyway, so the ramps turn over as a light app's do. MegaSquad's
     day is a plain light job on the light page. */
  it("inks each look by the classes its app draws it with", () => {
    const night = jobInk(lookFor(job("tehon"), true), shipped, true);
    expect(night.dark).toBe(true);
    expect(night.vars["--roster-gray-50"]).toBe(copied.other.tehon["--roster-gray-950"]);
    /* A turned step's ink is chosen from its mixed value: 900 turns to the night's
       100, a shade over the board, so chalk; 100 turns to its 900, near chalk, so board. */
    expect(night.vars["--roster-primary-900-ink"]).toBe("#eef2ea");
    expect(night.vars["--roster-primary-100-ink"]).toBe("#15241d");
    expect([night.vars["--job-card"], night.vars["--roster-primary-600"]]).toEqual(["#1f3a2f", "#ecd68c"]);

    const day = jobInk(lookFor(job("megasquad"), false), shipped, false);
    expect(day.dark).toBe(false);
    expect(day.vars["--roster-gray-50"]).toBe(shipped["--roster-gray-50"]);
    expect(day.vars["--job-card"]).toBe("#ffffff");
  });

  it("reads tehon.app's mixed ramp steps as the browser mixes them", () => {
    expect(asHex("#23604A")).toBe("#23604a");
    expect(asHex("color-mix(in srgb, #23604a 8%, #fdfdf8)")).toBe("#ecf0ea");
    expect(asHex("color-mix(in srgb, #ecd68c 60%, #eef2ea)")).toBe("#ede1b2");
    expect(asHex("color-mix(in srgb, #15241d 55%, transparent)")).toBeNull();
  });

  /* spec-tehon-site.md 13, "Every Roster token, both looks": every ramp is Tehon's, so
     no step of Roster's own blue or cool gray is left, and shu is never a token. */
  it("gives Tehon's both looks every ramp step, and never shu", () => {
    const families = ["primary", "gray", "success", "info", "teal", "purple", "error", "amber", "orange"];
    for (const tokens of [copied.jobs.tehon, copied.other.tehon] as Record<string, string>[]) {
      for (const family of families)
        for (const step of [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950])
          if (shipped[`--roster-${family}-${step}`])
            expect(asHex(tokens[`--roster-${family}-${step}`] ?? ""), `${family}-${step}`).not.toBeNull();
      expect(Object.values(tokens).join(" ").toLowerCase()).not.toMatch(/#cf3a22|#f4876d/);
    }
    expect([copied.jobs.tehon["--roster-white"], copied.other.tehon["--roster-white"]]).toEqual(["#ffffff", "#1b3229"]);
    expect([copied.jobs.tehon["--roster-gray-50"], copied.other.tehon["--roster-gray-50"]]).toEqual(["#f4f8f2", "#162a21"]);
  });

  it("keeps a one-look app's look on both pages, with nothing inverted", () => {
    for (const id of ["site", "shipped", "gv", "retrospect", "br"]) {
      expect(job(id).other).toBeUndefined();
      expect(lookFor(job(id), false)).toBe(job(id));
      expect(lookFor(job(id), true)).toBe(job(id));
    }
  });

  it("keeps each two-look app's other look as copied, and tehon.app's night shu", () => {
    expect(Object.keys(copied.other)).toEqual(["megasquad", "tehon"]);
    expect(copied.jobs.megasquad["--roster-popover-bg"]).toBe("#1c1917");
    expect(copied.other.megasquad["--roster-popover-bg"]).toBe("#ffffff");
    expect(copied.jobs.tehon["--roster-ring-offset"]).toBe("#fdfdf8");
    expect(copied.other.tehon["--roster-ring-offset"]).toBe("#1f3a2f");
    expect(readFileSync("src/app/specimens/ink-print.css", "utf8")).toMatch(
      /\.dark \[data-job="tehon"\],\n\[data-job="tehon"\]\.dark \{\n {2}--shu: #f4876d;\n\}/,
    );
  });

  /* spec-tehon-site.md 13: shu is seals, stamps and the teacher's marks only, and
     Tehon has no slider a learner meets, so its plate shows none. */
  it("keeps shu off Tehon's bar in both looks, and gives it no slider", () => {
    const tehon = job("tehon");
    expect(tehon.segments.map(({ color }) => color)).toEqual(["#23604a", "#9cc4ad", "#d3dfd5"]);
    for (const look of [tehon, lookFor(tehon, true)]) {
      expect(look.segments.map(({ color }) => color.toLowerCase())).not.toContain("#cf3a22");
      expect(look.segments.map(({ color }) => color.toLowerCase())).not.toContain("#f4876d");
    }
    expect(tehon.slider).toBeUndefined();
    expect(jobs.filter(({ slider }) => slider).map(({ id }) => id)).toEqual(["site", "shipped", "gv", "retrospect", "megasquad", "br"]);
  });

  it("carries the words Blake ruled on", () => {
    expect(job("gv").select).toEqual({
      label: "How you play it",
      options: ["Controller", "Keyboard and mouse", "Both"],
    });
    expect(job("megasquad").alert.body).toBe("Unpicked games count as losses.");
    expect(job("retrospect").alert.body).toContain("The meaning is yours.");
  });

  /* Hardness isn't a percent and an orb is degrees. A range that can't hold its
     own starting value draws a thumb at the wrong end. */
  it("gives every slider a value inside its own range", () => {
    for (const { id, slider } of jobs) {
      if (!slider) continue;
      expect(slider.value, id).toBeGreaterThanOrEqual(slider.min);
      expect(slider.value, id).toBeLessThanOrEqual(slider.max);
    }
  });
});

describe("jobInk", () => {
  it("sets only two of Roster's tokens for the sheet at rest", () => {
    const { vars, dark, scoped } = jobInk(job("site"), shipped, true);
    expect(dark).toBe(false);
    expect(scoped).toBe(false);
    expect(Object.keys(vars).filter((name) => name.startsWith("--roster-"))).toEqual([
      "--roster-tabs-text",
      "--roster-skeleton",
    ]);
  });

  it("starts from the shipped tokens, so this site's remap can't show through", () => {
    const { vars } = jobInk(job("gv"), shipped, false);
    for (const name of ["--roster-amber-500", "--roster-teal-300", "--roster-purple-700"]) {
      expect(vars[name]).toBe(copied.jobs.gv[name as keyof typeof copied.jobs.gv] ?? shipped[name]);
    }
    expect(vars["--roster-card-bg"]).toBe("#1a1f2e");
  });

  it("applies the app's overrides over shipped", () => {
    expect(jobInk(job("br"), shipped, false).vars["--roster-gray-950"]).toBe("#26201a");
    expect(jobInk(job("shipped"), shipped, false).vars["--roster-gray-950"]).toBe(
      shipped["--roster-gray-950"],
    );
  });

  it("gives every job a card that hides the timeline's line behind a step", () => {
    for (const { id, card } of jobs) expect(card, id).not.toBe("transparent");
  });

  it("sets the job's card surface, which not every app declares as a token", () => {
    expect(jobInk(job("shipped"), shipped, false).vars["--roster-card-bg"]).toBe("#fafaf9");
  });

  it("keeps a printed job's fills as the app wrote them, in either state", () => {
    for (const pageDark of [false, true]) {
      const { vars } = jobInk(job("br"), shipped, pageDark);
      expect(vars["--job-print-ink"]).toBe("#332c26");
      expect(vars["--job-print-on-ink"]).toBe("#f5ead5");
      expect(vars["--job-print-wash"]).toBe("#e8dcca");
      expect(vars["--job-print-on-wash"]).toBe("#4f463f");
    }
    expect(jobInk(job("gv"), shipped, false).vars["--job-print-ink"]).toBeUndefined();
  });

  it("scopes every job but the sheet at rest", () => {
    for (const { id } of jobs.slice(1)) {
      expect(jobInk(job(id), shipped, false).scoped, id).toBe(true);
    }
  });

  /* The site sets primary-500's ink for its own violet. A job that doesn't set
     one shows Roster's, so Game Verdict's blueline keeps its own white. */
  it("unsets the inks this site sets, unless the job sets its own", () => {
    for (const pageDark of [false, true]) {
      expect(jobInk(job("gv"), shipped, pageDark).vars["--roster-primary-500-ink"], `gv ${pageDark}`).toBe("initial");
    }
    expect(jobInk(job("shipped"), shipped, false).vars["--roster-primary-500-ink"]).toBe("initial");
    /* A light job turned over for the blueline picks each fill's ink itself. */
    expect(jobInk(job("shipped"), shipped, true).vars["--roster-primary-500-ink"]).toMatch(/^#[0-9a-f]{6}$/i);
    expect(jobInk(job("retrospect"), shipped, false).vars["--roster-primary-500-ink"]).toBe("#10142e");
  });

  /* A scope with no `.dark` of its own resets to light inside a dark page. */
  it("puts .dark on a dark job in either state, and on a light job on the blueline", () => {
    expect(jobInk(job("gv"), shipped, false).dark).toBe(true);
    expect(jobInk(job("gv"), shipped, true).dark).toBe(true);
    expect(jobInk(job("br"), shipped, false).dark).toBe(false);
    expect(jobInk(job("br"), shipped, true).dark).toBe(true);
  });

  it("leaves a dark job's ramps alone on the blueline", () => {
    const { vars } = jobInk(job("gv"), shipped, true);
    expect(vars["--roster-gray-50"]).toBe(jobInk(job("gv"), shipped, false).vars["--roster-gray-50"]);
    expect(vars["--roster-gray-50"]).toBe("#f8fafc");
  });

  it("leaves a light job's ramps alone on the press sheet", () => {
    const { vars } = jobInk(job("br"), shipped, false);
    expect(vars["--roster-gray-50"]).toBe("#efe4d0");
    expect(vars["--roster-gray-950"]).toBe("#26201a");
  });

  describe("a light job on the blueline", () => {
    const ramp = (family: string) =>
      Object.fromEntries(
        [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950].map((step, at) => [
          `--roster-${family}-${step}`,
          `#${String(at).padStart(2, "0")}${family === "gray" ? "aaaa" : "bbbb"}`,
        ]),
      );
    const light = { ...job("br"), tokens: {}, ink: "#000000", ground: "#ffffff" };
    const { vars } = jobInk(light, { ...ramp("gray"), ...ramp("primary") }, true);

    it("reverses neutrals end to end, but gives 700 the value of 200", () => {
      expect(vars["--roster-gray-50"]).toBe("#10aaaa");
      expect(vars["--roster-gray-300"]).toBe("#07aaaa");
      expect(vars["--roster-gray-500"]).toBe("#05aaaa");
      /* Roster pairs a dark: gray-700 with a day gray-200 or lighter, not the mirror 300. */
      expect(vars["--roster-gray-700"]).toBe("#02aaaa");
      expect(vars["--roster-gray-800"]).toBe("#02aaaa");
      expect(vars["--roster-gray-950"]).toBe("#00aaaa");
    });

    it("swaps a color family's ends, keeps 500, and puts 600 on 400 and 600", () => {
      expect(vars["--roster-primary-50"]).toBe("#10bbbb");
      expect(vars["--roster-primary-300"]).toBe("#07bbbb");
      expect(vars["--roster-primary-400"]).toBe("#06bbbb");
      expect(vars["--roster-primary-500"]).toBe("#05bbbb");
      expect(vars["--roster-primary-600"]).toBe("#06bbbb");
      expect(vars["--roster-primary-700"]).toBe("#03bbbb");
      expect(vars["--roster-primary-950"]).toBe("#00bbbb");
    });

    /* Roster's error, success and info ramps have ten steps. */
    it("keeps 500 and puts 600 on 400 on a ramp of ten steps too", () => {
      const ten = Object.fromEntries(
        [50, 100, 200, 300, 400, 500, 600, 700, 800, 900].map((step) => [
          `--roster-error-${step}`,
          `#${String(step).padStart(3, "0")}000`,
        ]),
      );
      const turned = jobInk(light, ten, true).vars;
      expect(turned["--roster-error-50"]).toBe("#900000");
      expect(turned["--roster-error-400"]).toBe("#600000");
      expect(turned["--roster-error-500"]).toBe("#500000");
      expect(turned["--roster-error-600"]).toBe("#600000");
      expect(turned["--roster-error-900"]).toBe("#050000");
    });

    it("chooses each ink again, by the fill it now sits on", () => {
      const dark = jobInk({ ...light }, { "--roster-gray-50": "#ffffff", "--roster-gray-950": "#000000" }, true);
      expect(dark.vars["--roster-gray-50"]).toBe("#000000");
      expect(dark.vars["--roster-gray-50-ink"]).toBe("#ffffff");
      expect(dark.vars["--roster-gray-950-ink"]).toBe("#000000");
    });

    it("turns Bragging Rocks' real neutrals over", () => {
      const turned = jobInk(job("br"), shipped, true).vars;
      expect(turned["--roster-gray-50"]).toBe("#26201a");
      expect(turned["--roster-gray-950"]).toBe("#efe4d0");
    });
  });
});

/* What only a browser would otherwise catch, read from source. */
describe("the sheet", () => {
  const source = readFileSync("src/app/specimens/ink-swap.tsx", "utf8");

  it("tells a screen reader what it reprinted", () => {
    expect(source).toMatch(/role="status"/);
    expect(source).toContain("Reprinted in ${whose} tokens.");
  });

  it("seats the registration marks while a job has the pointer or the keyboard", () => {
    const css = readFileSync("src/app/specimens/ink-swap.css", "utf8");
    expect(css).toMatch(
      /@media \(hover: hover\) \{\s+\.ink-swap:has\(\[role="radio"\]:hover, \.ink-sheet:hover\) \.ink-reg \.reg-plate/,
    );
    expect(css).toContain(
      '.ink-swap:has([role="radio"]:focus-visible, .ink-sheet :focus-visible) .ink-reg .reg-plate',
    );
  });

  /* Roster's ring is a box-shadow, and an unlayered `box-shadow: none` beats it. */
  it("leaves a printed control its focus ring", () => {
    const css = readFileSync("src/app/specimens/ink-swap.css", "utf8");
    const printed = css.slice(css.indexOf(".ink-print-ink,"), css.indexOf("/* And its timeline"));
    expect(printed).toContain("isolation: isolate;");
    expect(printed).not.toContain("box-shadow");
  });

  /* Roster 5.20.0 stopped fading the percents. Its gray reads on a light sheet
     and misses on a dark one, so only a dark sheet takes the job's soft ink. */
  it("sets SegmentBar's percents in the job's soft ink, on a dark sheet alone", () => {
    const css = readFileSync("src/app/specimens/ink-swap.css", "utf8");
    const rule = /([^}]*)\[data-testid="segment-bar-legend"\] > span > span:last-child \{([^}]*)\}/.exec(
      css.slice(css.indexOf("/* SegmentBar's percents")),
    );
    expect(rule?.[1]).toContain(".dark .ink-sheet ");
    expect(rule?.[1]).toContain(".ink-sheet.dark ");
    expect(rule?.[2].trim()).toBe("color: var(--job-soft);");
    expect(css).not.toMatch(/\n\.ink-sheet \[data-testid="segment-bar-legend"\]/);
    const legend = readFileSync(
      "node_modules/@blakesteve/roster/dist/components/atoms/SegmentBar/SegmentBar.js",
      "utf8",
    );
    expect(legend).toContain("segment-bar-legend");
    expect(legend).not.toMatch(/opacity-\d/);
  });

  it("gives only a job with a seal its seals, each its own", () => {
    expect(source).toContain("...(job.seal && {");
    expect(source).toMatch(/job\.seal === "carved" \? \(\s*<JobSeal[\s\S]*?\) : \(\s*<PressedSeal/);
    expect(jobs.filter(({ seal }) => seal).map(({ id, seal }) => `${id} ${seal}`)).toEqual(["br carved", "tehon pressed"]);
  });

  it("stays out of every other route", () => {
    const importers = readdirSync("src", { recursive: true, encoding: "utf8" })
      .filter((path) => /\.tsx?$/.test(path) && !path.includes(".test."))
      .filter((path) => /from "[^"]*ink-swap"/.test(readFileSync(join("src", path), "utf8")));
    expect(importers).toEqual(["app/specimens/page.tsx"]);
  });
});
