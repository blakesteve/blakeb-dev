import { readFileSync } from "node:fs";
import { join } from "node:path";

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { Plate } from "@/components/plate";
import { apart, hue, mixLab, ratio, rgb } from "@/lib/color-math";
import { marks } from "@/lib/marks";
import { BAR, barStyle, projects, resumeProjects } from "@/lib/projects";
import { STORYBOOK_URL } from "@/lib/storybook";
import { RStat } from "@/lib/roster-ui";

/**
 * Each project's world: the set, as marks, and beside its neighbors. Every
 * value is a token in that app's own stylesheet. `text-ink.test.ts` holds the
 * inks as text.
 */

const STATES = ["press", "blueline"] as const;
const GROUNDS = {
  press: [rgb("#e7e8e3"), rgb("#f2f3ef")],
  blueline: [rgb("#0a0c11"), rgb("#121620")],
} as const;

const read = (...path: string[]) => readFileSync(join(process.cwd(), "src", ...path), "utf8");

/** The lower of a color's contrast on the paper and on the panel. */
const onGrounds = (hex: string, state: (typeof STATES)[number]) =>
  Math.min(...GROUNDS[state].map((ground) => ratio(rgb(hex), ground)));

describe("the worlds", () => {
  it("are these, in the order the site lists them", () => {
    expect(projects.map((p) => [p.slug, p.world])).toEqual([
      ["game-verdict", { press: "#3730a3", blueline: "#6366f1", pressInk: "#3730a3", bluelineInk: "#818cf8" }],
      ["bragging-rocks", { press: "#ba220d", blueline: "#ed5741", pressInk: "#9f1200", bluelineInk: "#ed5741" }],
      ["roster", { press: "#007176", blueline: "#00a7ab", pressInk: "#00595c", bluelineInk: "#00a7ab" }],
      ["megasquad", { press: "#0770da", blueline: "#52a8ff", pressInk: "#0b59a8", bluelineInk: "#52a8ff" }],
      ["retrospect", { press: "#96731a", blueline: "#d4af37", pressInk: "#684d1d", bluelineInk: "#d4af37" }],
      ["tehon", { press: "#23604a", blueline: "#5c8b77", pressInk: "#23604a", bluelineInk: "#93bba8" }],
    ]);
  });

  it("read as marks, 3:1 or more on the paper and the panel", () => {
    for (const { slug, world } of projects)
      for (const state of STATES) expect(onGrounds(world[state], state), `${slug}, ${state}`).toBeGreaterThanOrEqual(3);
  });

  it("twin: Retrospect's old gold didn't", () => {
    expect(onGrounds("#b98a12", "press")).toBeCloseTo(2.54, 2);
  });

  /* The 11 Dec exception: Roster's world is its logo's cyan, not a token. */
  const roster = projects.find((p) => p.slug === "roster")!.world;
  const LOGO_CYAN = [194, 210];

  it("sets Roster in its logo's cyan, OKLCH hue 194 to 210", () => {
    for (const hex of [roster.press, roster.blueline, roster.pressInk, roster.bluelineInk]) {
      expect(hue(hex), hex).toBeGreaterThanOrEqual(LOGO_CYAN[0]);
      expect(hue(hex), hex).toBeLessThanOrEqual(LOGO_CYAN[1]);
    }
  });

  it("twin: bb/roster-logo's teal-700 was green of it, at 186", () => {
    expect(hue("#0f766e")).toBeCloseTo(186.4, 1);
    expect(hue("#0f766e")).toBeLessThan(LOGO_CYAN[0]);
  });

  /* The blueline's spot is a cyan too, and Roster's blueline sits on it. */
  it("keeps Roster's blueline 14 or more from the blueline's spot", () => {
    expect(apart(roster.blueline, "#38d6e8")).toBeGreaterThanOrEqual(14);
    expect(apart(roster.bluelineInk, "#38d6e8")).toBeGreaterThanOrEqual(14);
  });

  it("twin: teal-400 was 5.5 from it", () => {
    expect(apart("#2dd4bf", "#38d6e8")).toBeCloseTo(5.46, 1);
  });
});

/** An image or the plate in the title row: from the div that holds the h1 to the TL;DR control. */
const titleRowHasImage = (source: string) => {
  const end = source.indexOf("<TldrToggle anchor />");
  if (end < 0) throw new Error("the title row's TL;DR control moved; find the row again");
  const start = source.lastIndexOf("<h1", end);
  const row = source.slice(source.lastIndexOf("<div", start), end);
  return /<Image|<img|<Plate/.test(row);
};

/** The pairs that touch: each with the next in a list, and with the one below in two columns. */
const touching = (count: number): [number, number][] => [
  ...Array.from({ length: Math.max(0, count - 1) }, (_, i): [number, number] => [i, i + 1]),
  ...Array.from({ length: Math.max(0, count - 2) }, (_, i): [number, number] => [i, i + 2]),
];
type Marks = { slug: string; world: { press: string; blueline: string } };
const closest = (list: readonly Marks[], state: (typeof STATES)[number]) =>
  touching(list.length)
    .map(([a, b]) => ({ pair: `${list[a].slug} and ${list[b].slug}`, apart: apart(list[a].world[state], list[b].world[state]) }))
    .sort((x, y) => x.apart - y.apart)[0];

describe("neighbors", () => {
  it("knows which pairs touch", () => {
    expect(touching(4)).toEqual([[0, 1], [1, 2], [2, 3], [0, 2], [1, 3]]);
    expect(touching(6)).toEqual([[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [0, 2], [1, 3], [2, 4], [3, 5]]);
  });

  it.each(STATES)("can be told apart in normal, deutan and protan vision, on the %s", (state) => {
    const worst = closest(projects, state);
    expect(worst.apart, worst.pair).toBeGreaterThanOrEqual(10);
  });

  /* The twin: the values before 23 Nov 2026, in this order. The two new apps'
     are the ones their first entries were drafted in. */
  it("twin: the old values in this order couldn't", () => {
    const old: Marks[] = [
      { slug: "game-verdict", world: { press: "#4b45c7", blueline: "#6d6bf2" } },
      { slug: "bragging-rocks", world: { press: "#ba220d", blueline: "#f0654a" } },
      { slug: "roster", world: { press: "#0e9b74", blueline: "#12b886" } },
      { slug: "megasquad", world: { press: "#c62828", blueline: "#e23b3b" } },
      { slug: "retrospect", world: { press: "#b98a12", blueline: "#d9a82c" } },
      { slug: "tehon", world: { press: "#23604a", blueline: "#ecd68c" } },
    ];
    for (const [state, figure] of [["press", 2.9], ["blueline", 6.9]] as const) {
      const worst = closest(old, state);
      expect(worst.apart, worst.pair).toBeCloseTo(figure, 1);
    }
  });
});

describe("Roster's bar", () => {
  const PRESS = ["#009291", "#008bbf", "#567bef", "#7b4dfa", "#9125fb"];
  const BLUELINE = ["#06f1f0", "#2cb2ee", "#597ef2", "#8766ff", "#a059ff"];

  it("is the logo's gradient, printed, as literal stops in both states, under the names the CSS reads", () => {
    expect(BAR).toEqual({ press: PRESS, blueline: BLUELINE });
    expect(barStyle()).toEqual({
      "--bar-press": `linear-gradient(to right, ${PRESS.join(", ")})`,
      "--bar-blueline": `linear-gradient(to right, ${BLUELINE.join(", ")})`,
    });
    const css = read("app", "globals.css");
    expect(css).toMatch(/\n\.roster-bar \{[^}]*background: var\(--bar-press\);/);
    expect(css).toMatch(/\n\.dark \.roster-bar \{[^}]*background: var\(--bar-blueline\);/);
  });

  it("reads as a mark: every press stop 3:1 or more, every blueline stop 4.5 or more", () => {
    for (const stop of PRESS) expect(onGrounds(stop, "press"), stop).toBeGreaterThanOrEqual(3);
    for (const stop of BLUELINE) expect(onGrounds(stop, "blueline"), stop).toBeGreaterThanOrEqual(4.5);
  });

  it("twin: the logo's raw cyan on the press sheet is 1.15", () => {
    expect(ratio(rgb("#06f1f0"), GROUNDS.press[0])).toBeCloseTo(1.15, 2);
  });

  it("is laid over the top edge, inside its box, so it moves nothing", () => {
    const rule = /\n\.roster-bar \{([^}]*)\}/.exec(read("app", "globals.css"))?.[1] ?? "";
    for (const line of ["position: absolute;", "inset: 0 0 auto;", "height: 4px;", "pointer-events: none;"])
      expect(rule).toContain(line);
    /* The header has to be its box, or the bar goes to the top of the page. */
    expect(read("app", "work", "[slug]", "page.tsx")).toContain('className={slug === "roster" ? "relative isolate w-full" : "w-full"}');
    expect(read("app", "specimens", "page.tsx")).toContain('<div className="world relative isolate w-full" style={worldStyle(roster.world)}>');
  });

  it("is on Roster's card, Roster's header and the Specimens head, and nowhere else", () => {
    const uses = ["app/page.tsx", "app/work/page.tsx", "app/work/[slug]/page.tsx", "app/specimens/page.tsx"].map(
      (file) => read(...file.split("/")).match(/<RosterBar \/>/g)?.length ?? 0,
    );
    expect(uses).toEqual([1, 0, 1, 1]);
    expect(read("app", "page.tsx")).toContain('{project.slug === "roster" && <RosterBar />}');
    expect(read("app", "work", "[slug]", "page.tsx")).toContain('{slug === "roster" && <RosterBar />}');
  });
});

describe("the plates", () => {
  it("give every project a mark, keyed by slug, and Tehon a night one", () => {
    expect(Object.keys(marks).sort()).toEqual(projects.map((p) => p.slug).sort());
    expect(Object.entries(marks).filter(([, mark]) => mark.night).map(([slug]) => slug)).toEqual(["tehon"]);
  });

  it("leave the title as type: the h1 holds the name and no image", () => {
    const page = read("app", "work", "[slug]", "page.tsx");
    const h1 = page.slice(page.indexOf("<h1"), page.indexOf("</h1>"));
    expect(h1).toContain("{project.name}");
    expect(h1).not.toMatch(/<Image|<img/);
    expect(titleRowHasImage(page)).toBe(false);
  });

  it("are on every case study and the Specimens head, as the Plate", () => {
    expect(read("app", "work", "[slug]", "page.tsx")).toMatch(/\{mark && \(\s*<Plate/);
    expect(read("app", "specimens", "page.tsx")).toContain("mark={marks.roster}");
    for (const page of [["app", "work", "[slug]", "page.tsx"], ["app", "specimens", "page.tsx"]])
      expect(read(...page), page.join("/")).not.toMatch(/next\/image/);
  });

  it("twin: bb/roster-logo's title row had an Image beside the h1", () => {
    const old = `<div className="flex items-end gap-x-4">
              {slug === "roster" && (
                <Image src={rosterLogo} alt="" sizes="64px" />
              )}
              <h1 data-page-title className="m-0">
                {project.name}
              </h1>
            </div>
            <TldrToggle anchor />`;
    expect(titleRowHasImage(old)).toBe(true);
  });

  it("are hidden from assistive tech", () => {
    const html = renderToStaticMarkup(
      createElement(Plate, { mark: { src: { src: "/m.png", width: 226, height: 264 } } }),
    );
    /* React hoists a preload for an eager image ahead of the plate. */
    expect(html).toMatch(/^(<link rel="preload" as="image"[^>]*>)*<div aria-hidden="true"/);
    expect(html.match(/<img [^>]*>/g)?.every((img) => img.includes('alt=""'))).toBe(true);
    /* A plain img from the static import (architect, 12 Dec): sized, so no
       layout shift, eager in the header, and no next/image JS. */
    const img = /<img [^>]*>/.exec(html)?.[0] ?? "";
    for (const attr of ['width="226"', 'height="264"', 'loading="eager"', 'decoding="async"']) expect(img).toContain(attr);
    expect(img).not.toContain("srcSet");
    expect(img).not.toContain("/_next/image");
    /* No caption (Blake, 12 Dec): the h1 names the app. Twins: the file
       name, then the name-only line, both dropped. */
    expect(html.replace(/<[^>]*>/g, "")).toBe("");
    expect("<div>Roster’s mark</div>".replace(/<[^>]*>/g, "")).not.toBe("");
  });
});

describe("the Specimens head", () => {
  const page = read("app", "specimens", "page.tsx");
  const head = page.slice(page.indexOf("<RosterBar />"), page.indexOf("</header>"));

  it("names Roster, and links its case study, then its npm, Storybook and GitHub", () => {
    expect(head).toContain("Every component of Roster, my React component library, running live. One library,");
    expect(head.indexOf("href={`/work/${roster.slug}`}")).toBeGreaterThan(-1);
    expect(head.indexOf("href={`/work/${roster.slug}`}")).toBeLessThan(head.indexOf("roster.links.map"));
    expect(projects.find((p) => p.slug === "roster")!.links.map((l) => [l.label, l.href])).toEqual([
      ["npm", "https://www.npmjs.com/package/@blakesteve/roster"],
      ["Storybook", STORYBOOK_URL],
      ["GitHub", "https://github.com/blakesteve/roster"],
    ]);
  });

  it("claims components, not parts (spec 805840c)", () => {
    const hasPart = (src: string) => /every part/i.test(src);
    expect(hasPart(page)).toBe(false);
    expect(page).toContain('label="Every component"');
    expect(page).toContain("trailing={`${components.length} in v${version}`}");
    /* Twin: the lede and the label as they were. */
    expect(hasPart(`Every part of Roster, my React component library, running live.
          label="Every part"`)).toBe(true);
  });
});

describe("the résumé's five", () => {
  const FIVE = ["game-verdict", "bragging-rocks", "roster", "megasquad", "retrospect"];

  it("are named, in the site's order, and Tehon isn't one until it launches in a store", () => {
    expect(resumeProjects().map((p) => p.slug)).toEqual(FIVE);
    expect(projects.map((p) => p.slug)).toContain("tehon");
  });

  /* The list matches the array's first five today, so only a reorder can tell
     a list by slug from a list by place. */
  it("twin: the first five of an array with Tehon at the front aren't the five", () => {
    const tehon = projects.find((p) => p.slug === "tehon")!;
    const moved = [tehon, ...projects.filter((p) => p !== tehon)];
    expect(moved.slice(0, 5).map((p) => p.slug)).not.toEqual(FIVE);
    expect(resumeProjects(moved).map((p) => p.slug)).toEqual(FIVE);
    expect(read("app", "resume", "page.tsx")).toContain("const SELECTED = resumeProjects();");
  });
});

/* Small gray text on a case study header's gradient. The faint ink misses AA
   there, and so did a source Roster faded to 75% before 5.20.0. */
describe("the case study header's small text", () => {
  const page = read("app", "work", "[slug]", "page.tsx");
  const header = page.slice(page.indexOf("<header"), page.indexOf("</header>"));
  const toggle = read("components", "tldr-toggle.tsx");
  const FADED = /\bopacity-\d+/;

  it("reaches the header", () => {
    expect(header).toContain("<RStat");
    expect(header).toContain("<TldrToggle anchor />");
  });

  it("is never the faint ink", () => {
    expect(header).not.toContain("ink-faint");
    expect(toggle).not.toContain("ink-faint");
    expect(toggle).toContain("!text-ink-soft");
    expect(header).toContain("style={FIGURE_GRAYS}");
    expect(page).toMatch(/FIGURE_GRAYS = \{\s*"--roster-gray-400": "var\(--ink-soft\)",\s*"--roster-gray-500": "var\(--ink-soft\)",\s*\}/);
  });

  /* Where the gradient is darkest under small text: on a phone's press sheet the
     TL;DR control wraps under a title as long as Game Verdict's, into the corner.
     Its first glyph, at 320 wide, sits 34px across and 101.8px down a 546.8px
     header (MegaSquad's and Retrospect's, 673px). The stops are OKLab, so the
     world's share falls in a line to 9% at 46% of the way out. Within one 8-bit
     level of the pixels sampled there, 23 Nov 2026. */
  const softInkAt = (corner: number, slug: string, height: number) => {
    const out = Math.hypot((34 - 0.1 * 320) / (1.2 * 320), 101.8 / (1.5 * height));
    const share = (corner + (9 - corner) * (out / 0.46)) / 100;
    const { press } = projects.find((p) => p.slug === slug)!.world;
    return ratio(rgb("#54564d"), mixLab(rgb(press), share, GROUNDS.press[0]));
  };
  const corner = Number(/color-mix\(in oklab, var\(--world\) (\d+)%, var\(--paper\)\) 0%/.exec(header)?.[1]);

  it("keeps the soft ink readable in the gradient's corner, where a phone puts the TL;DR control", () => {
    expect(header).toContain("radial-gradient(120% 150% at 10% 0%");
    expect(header).toContain("color-mix(in oklab, var(--world) 9%, var(--paper)) 46%");
    expect(read("app", "globals.css")).toContain("--ink-soft: #54564d;");
    for (const [slug, height] of [["game-verdict", 546.8], ["megasquad", 673], ["retrospect", 673]] as const)
      expect(softInkAt(corner, slug, height), slug).toBeGreaterThanOrEqual(4.5);
    expect(softInkAt(corner, "game-verdict", 546.8)).toBeCloseTo(4.52, 2);
  });

  it.each([[21, 4.47], [22, 4.43]])("twin: a corner of %i%% reads %f on Game Verdict's", (percent, figure) => {
    expect(softInkAt(percent, "game-verdict", 546.8)).toBeCloseTo(figure, 2);
    expect(figure).toBeLessThan(4.5);
  });

  /* On, the control's words sat on the accent's wash over the gradient: the
     accent's own ink read 4.12 there, and full ink reads 9.5 or more. */
  const WORLD_INK = /text-\[[^\]]*--world-ink/;

  it("gives the TL;DR control full ink when it's on, never the accent's", () => {
    expect(toggle).not.toMatch(WORLD_INK);
    expect(toggle).toContain('"!border-[var(--world,var(--spot))] !text-ink "');
    expect(toggle).toContain('"!bg-[var(--world,var(--spot))]/10"');
  });

  it("twin: it did, until 23 Nov", () => {
    expect("!border-[var(--world,var(--spot))] !text-[var(--world-ink,var(--spot-ink))] ").toMatch(WORLD_INK);
  });

  it("draws a stat's source at full strength, in the two grays the header sets", () => {
    const html = renderToStaticMarkup(createElement(RStat, { value: "64", label: "Components", source: "live", colorScheme: "current" }));
    const source = /<span class="([^"]*)">live<\/span>/.exec(html)?.[1] ?? "";
    expect(source).toContain("text-gray-500");
    expect(source).toContain("dark:text-gray-400");
    expect(source).not.toMatch(FADED);
  });

  it("twin: Roster 5.19.4's source was faded", () => {
    expect("rst:text-gray-500 rst:opacity-75 rst:dark:text-gray-400").toMatch(FADED);
  });
});

/* The keyboard gets what the pointer gets. */
describe("focus on a project", () => {
  it("is drawn on the card, in the project's ink, with its mark on the border", () => {
    const css = read("app", "globals.css");
    expect(css).toMatch(/\.world-card:has\(h2 a:focus-visible\) \{\s*border-color: var\(--world\);/);
    expect(css).toMatch(/\.world-card:has\(h2 a:focus-visible\),\s*\.world-focus:focus-visible \{\s*outline: 2px solid var\(--world-ink\);\s*outline-offset: 2px;/);
    expect(css).toMatch(/\.world-card h2 a:focus-visible \{\s*color: var\(--world-ink\);\s*outline: none;/);
    expect(read("app", "page.tsx")).toContain("world world-card flex flex-col");
    /* The same column lines the prop rows up across a row of cards. */
    expect(read("app", "page.tsx")).toContain('className="mt-auto border-t border-rule px-4 pt-[10px]"');
  });

  it("is on the card's host link and /work's title", () => {
    expect(read("app", "page.tsx").match(/world-focus /g)).toHaveLength(1);
    expect(read("app", "work", "page.tsx").match(/world-focus /g)).toHaveLength(1);
  });

  it("rings a CTA in its own ink", () => {
    expect(read("lib", "roster-ui.tsx")).toContain('"--roster-ring": "var(--cta-ink)"');
  });

  it("underlines a title under the pointer, so no hover rests on hue", () => {
    for (const file of [["app", "page.tsx"], ["app", "work", "page.tsx"]])
      expect(read(...file)).toMatch(/decoration-2 underline-offset-4 [^"]*hover:text-\[var\(--world-ink\)\] hover:underline"/);
  });
});
