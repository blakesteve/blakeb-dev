import { describe, expect, it } from "vitest";

import { copyright } from "./site-footer";

describe("the footer's copyright line", () => {
  it("names the company and the year it's rendered in", () => {
    expect(copyright(new Date("2027-03-01T12:00:00Z"))).toBe(
      "© 2027 Ball Collaborative LLC",
    );
  });

  /* The twin: the year is UTC's, so the build's time zone can't move it. */
  it("twin: reads the year in UTC, not the build machine's zone", () => {
    expect(copyright(new Date("2026-12-31T23:30:00-05:00"))).toBe(
      "© 2027 Ball Collaborative LLC",
    );
  });

  it("defaults to now", () => {
    expect(copyright()).toBe(
      `© ${new Date().getUTCFullYear()} Ball Collaborative LLC`,
    );
  });
});
