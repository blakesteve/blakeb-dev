import { readFileSync } from "node:fs";
import { join } from "node:path";

/**
 * Reads the installed @blakesteve/roster package at build time, so the numbers
 * and swatches on the page are the library's own rather than a copy of them.
 * The lockfile pins the version, so a new release reaches the page when the
 * dependency is bumped, not when it's published.
 *
 * These are plain file reads rather than `require.resolve` on purpose: Roster's
 * exports map does not expose package.json, and Turbopack cannot place a CSS
 * file in an ESM chunk. Reading from node_modules sidesteps module resolution
 * entirely and stays a build-time-only concern.
 */

/**
 * How many apps consume Roster, which nothing can read from here. A scan of every
 * `package.json` in the workspace on 3 Dec 2026 (node_modules and the retired
 * ball-pickems-api left out, Roster itself and the stray unpacked tarball in
 * `package/` not counted), each confirmed at its origin default branch, found
 * nine: bb-memorial-web, blakeb-dev, bragging-rocks, game-verdict, inner-squad,
 * mega-squad, megasquad-site, retrospect and tehon-site, which joined on 14 Nov.
 * mega-squad and its marketing site count apart. Typed once, so the pages can't
 * disagree.
 */
export const ROSTER_APPS = { count: 9, words: "nine" } as const;

const ROSTER_DIR = join(process.cwd(), "node_modules", "@blakesteve", "roster");

function read(...segments: string[]): string {
  return readFileSync(join(ROSTER_DIR, ...segments), "utf8");
}

export function getRosterVersion(): string {
  const pkg = JSON.parse(read("package.json")) as { version: string };
  return pkg.version;
}

/**
 * Every component is re-exported as `./components/<tier>/<Name>/<Name>`. The
 * sibling `<name>-variants` modules are CVA config, not components, so the
 * matching folder-and-file name is what separates the two.
 *
 * Both entry points are read. As of Roster 4.0.0 DataTable ships from its own
 * entry so its TanStack peer stays optional, and reading only index.d.ts would
 * quietly undercount the library by one.
 */
export function getRosterComponents(): { tier: string; name: string }[] {
  const found = new Map<string, string>();

  for (const entry of ["index.d.ts", "data-table.d.ts"]) {
    let dts: string;
    try {
      dts = read("dist", entry);
    } catch {
      continue; // Entry points come and go between majors; skip what is absent.
    }

    for (const line of dts.split("\n")) {
      const match = line.match(
        /\.\/components\/(atoms|molecules|organisms)\/([A-Za-z0-9]+)\/([A-Za-z0-9]+)['"]/,
      );
      if (match && match[2] === match[3]) found.set(match[3], match[1]);
    }
  }

  /*
   * An empty result is never a real answer: the library has never shipped zero
   * components, so reaching this means the `.d.ts` files were not on disk. That
   * is exactly what happened in production — Next's tracer strips declaration
   * files from the serverless bundle, so the read succeeded at build time and
   * threw on every later ISR render, and the home page advertised
   * "0 components · tokens read live" for as long as nobody looked.
   *
   * `next.config.ts` now forces those files into the trace. This throw is the
   * backstop: a build fails loudly, and a revalidation that would print a zero
   * fails instead, leaving Next to serve the last good render. Stale and true
   * beats fresh and wrong on a site whose entire argument is that its numbers
   * come from somewhere.
   */
  if (found.size === 0) {
    throw new Error(
      `[roster] parsed 0 components from ${ROSTER_DIR}/dist. The .d.ts entry ` +
        `points are missing — check outputFileTracingIncludes in next.config.ts.`,
    );
  }

  return [...found].map(([name, tier]) => ({ name, tier }));
}

export function getRosterComponentCount(): number {
  return getRosterComponents().length;
}

/**
 * The test count, published by Roster rather than derived from what it ships.
 *
 * Everything else here is read out of the package itself — the version from
 * `package.json`, the components by parsing the exports out of `dist/*.d.ts`.
 * The suite is not that kind of fact: Roster's `files` is `["dist"]`, so the
 * tests never leave that repo, and a static count on this page drifted two
 * minor versions behind while sitting next to a live one.
 *
 * Roster writes `dist/meta.json` at `prepack`, counting the suite with
 * `vitest list`, which collects every test and runs none (since 5.31.0; a
 * whole `vitest run` before that). A static count of `it(` would not do,
 * because `it.each` expands at collection.
 *
 * Returns `null` rather than throwing when the file is absent, which is the
 * opposite of `getRosterComponents`. Zero components means something broke;
 * a missing `meta.json` just means the installed version predates the writer,
 * and the caller has a written fallback for exactly that.
 */
export function getRosterMeta(): { tests: number; testFiles: number; version: string } | null {
  try {
    const meta = JSON.parse(read("dist", "meta.json")) as {
      tests?: number;
      testFiles?: number;
      version?: string;
    };
    if (!meta.tests || !meta.version) return null;
    return {
      tests: meta.tests,
      testFiles: meta.testFiles ?? 0,
      version: meta.version,
    };
  } catch {
    return null;
  }
}

/** Pulls specific `--roster-*` declarations out of the shipped tokens.css. */
export function getRosterTokens(names: string[]): { name: string; value: string }[] {
  const css = read("dist", "tokens.css");

  return names.map((name) => {
    const match = css.match(new RegExp(`--${name}:\\s*(#[0-9a-fA-F]{3,8})`));
    return { name: `--${name}`, value: match ? match[1] : "#000000" };
  });
}

/**
 * Every color family the shipped tokens.css declares, in the order Roster
 * declares them. Read rather than listed, so a new family appears on /specimens
 * with the dependency bump that brings it.
 */
export function getRosterTokenFamilies(): string[] {
  const css = read("dist", "tokens.css");
  const families = new Set<string>();

  for (const match of css.matchAll(/--roster-([a-z]+)-\d+\s*:/g)) {
    families.add(match[1]);
  }

  return [...families];
}

/**
 * One family's full ramp, with the hex Roster ships for each step.
 *
 * The shipped value is what matters here: the page renders each swatch twice,
 * once from this hex and once from `var(--roster-<family>-<step>)`, which this
 * site has remapped. Side by side, the override is the whole point — the same
 * component, two palettes, no fork.
 */
export function getRosterRamp(family: string): { step: number; shipped: string }[] {
  const css = read("dist", "tokens.css");
  const steps: { step: number; shipped: string }[] = [];

  for (const match of css.matchAll(
    new RegExp(`--roster-${family}-(\\d+)\\s*:\\s*(#[0-9a-fA-F]{3,8})`, "g"),
  )) {
    steps.push({ step: Number(match[1]), shipped: match[2] });
  }

  return steps.sort((a, b) => a.step - b.step);
}

/**
 * Every `--roster-*` token exactly as the package ships it.
 *
 * Used to render a component under Roster's own palette beside the same
 * component under this site's, on the same page, in real DOM. Applied as inline
 * styles on a wrapper rather than by importing `tokens.css` a second time: an
 * inline style cannot escape its subtree, so there is no way for this to leak
 * into the rest of the page and repaint the site.
 *
 * The shipped file is a single flat `:root` block with no dark variants, which
 * is what makes that safe.
 */
export function getRosterShippedTokens(): Record<string, string> {
  const css = read("dist", "tokens.css");
  const tokens: Record<string, string> = {};

  for (const match of css.matchAll(/(--roster-[a-z0-9-]+)\s*:\s*([^;}]+)/g)) {
    tokens[match[1]] = match[2].trim();
  }

  return tokens;
}

/**
 * The UI font stack Roster falls back to when a consumer sets nothing.
 *
 * Not in `tokens.css`, because `--roster-font-ui` is a hook rather than a token:
 * the library never defines it, it only reads it. The real default lives in the
 * compiled `font-family` declaration as the `var()` fallback, so that is where
 * this reads it from — the shipped value, not a copy of it kept in sync by hand.
 *
 * Used to pin the "as Roster ships it" column to the library's own type, the
 * same way the palette is pinned to the library's own colors.
 */
export function getRosterShippedFontUi(): string {
  const css = read("dist", "roster.css");
  const match = css.match(/--roster-font-ui\s*,\s*([^)]+)\)/);

  if (!match) {
    throw new Error(
      "Could not find the --roster-font-ui fallback in the installed " +
        "dist/roster.css. Roster 4.5.0 or newer is required.",
    );
  }

  return match[1].trim();
}
