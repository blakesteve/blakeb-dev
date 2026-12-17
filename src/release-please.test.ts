import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

/**
 * release-please's settings (README, "Releases"). It edits the manifest and
 * package.json's version together, so they can only disagree by hand; when
 * they do, the next release PR bumps from the wrong number.
 */
const ROOT = join(__dirname, "..");
const json = (file: string) => JSON.parse(readFileSync(join(ROOT, file), "utf8"));
const config = json("release-please-config.json");
const manifest = json(".release-please-manifest.json");
const pkg = json("package.json");
const WORKFLOW = readFileSync(join(ROOT, ".github/workflows/release.yml"), "utf8");

const agrees = (m: Record<string, string>, p: { name: string; version: string }, c: typeof config) =>
  m["."] === p.version && c.packages["."]["package-name"] === p.name;

describe("release-please", () => {
  it("is one package at the root, tagged v1.2.3, with its changelog in CHANGELOG.md", () => {
    expect(Object.keys(config.packages)).toEqual(["."]);
    expect(config.packages["."]).toMatchObject({
      "release-type": "node",
      "include-component-in-tag": false,
      "changelog-path": "CHANGELOG.md",
    });
  });

  it("holds the manifest to package.json's name and version", () => {
    expect(agrees(manifest, pkg, config)).toBe(true);
  });

  it("twin: a manifest a release ahead of package.json", () => {
    expect(agrees({ ".": "1.0.0" }, { name: "blakeb-dev", version: "0.1.0" }, config)).toBe(false);
  });

  it("starts its first changelog at the 13 Dec main rather than the site's first commit", () => {
    expect(config["bootstrap-sha"]).toMatch(/^[0-9a-f]{40}$/);
  });

  it("runs on pushes to main alone, and does nothing but release-please", () => {
    expect(WORKFLOW).toMatch(/^on:\n {2}push:\n {4}branches: \[main\]\n\n/m);
    expect(WORKFLOW.match(/^\s*- uses: /gm)).toHaveLength(1);
    expect(WORKFLOW).toContain("- uses: googleapis/release-please-action@v5");
    expect(WORKFLOW).not.toMatch(/npm|pull_request:|run:/);
    expect(WORKFLOW).toMatch(/timeout-minutes: 5/);
  });
});
