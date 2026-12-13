import Link from "next/link";
import { TopBar } from "@/components/top-bar";
import { SiteFooter } from "@/components/site-footer";
import { Plate } from "@/components/plate";
import { RosterBar } from "@/components/roster-bar";
import { RCta, REyebrow, RLabeledDivider, storyHref } from "@/lib/roster-ui";
import { SPECIMENS_PAGE } from "@/lib/nav";
import { marks } from "@/lib/marks";
import { getProject, siteHost, worldStyle } from "@/lib/projects";
import {
  ROSTER_APPS,
  getRosterComponents,
  getRosterMeta,
  getRosterRamp,
  getRosterShippedTokens,
  getRosterTokenFamilies,
  getRosterVersion,
} from "@/lib/roster";
import { JOB_TOKENS_COPIED, REPRINTED_APPS, buildJobs } from "@/content/jobs";
import { InkSwap } from "./ink-swap";
import { ContactSheet, type SheetFrame } from "./contact/contact-sheet";
import { TIERS as TIER_ORDER, frameMeta, type Tier } from "./contact/frames";
import { greaseFor } from "./contact/grease";
import { JOB_FONTS } from "./job-fonts";

export const metadata = {
  title: SPECIMENS_PAGE.label,
  description: `Every part of Roster, one set of components in ${ROSTER_APPS.words} apps. The sheet reprints in the tokens of ${REPRINTED_APPS.words} of them, one at a time, with every part of the library below it.`,
};

export default function SpecimensPage() {
  const roster = getProject("roster")!;
  const version = getRosterVersion();
  const components = getRosterComponents();
  const families = getRosterTokenFamilies();

  const shipped = getRosterShippedTokens();
  const jobs = buildJobs({
    version,
    components: components.length,
    tiers: Object.fromEntries(
      TIER_ORDER.map((tier) => [tier, components.filter((item) => item.tier === tier).length]),
    ),
    tests: getRosterMeta()?.tests ?? null,
    hosts: {
      gv: siteHost("game-verdict", "gameverdict.app"),
      retrospect: siteHost("retrospect", "retrospect-seven.vercel.app"),
      megasquad: siteHost("megasquad", "megasquad.org"),
      br: siteHost("bragging-rocks", "bragging.rocks"),
      tehon: siteHost("tehon", "tehon.app"),
    },
  });

  /* Tier, then alphabetical. A frame's number is its place in this order, so it
     moves when Roster adds a component. */
  const frames: SheetFrame[] = TIER_ORDER.flatMap((tier) =>
    components
      .filter((component) => component.tier === tier)
      .sort((a, b) => a.name.localeCompare(b.name)),
  ).map(({ name, tier }, i) => {
    const meta = frameMeta(name);
    return {
      n: name,
      t: tier as Tier,
      num: String(i + 1).padStart(2, "0"),
      plays: meta?.plays ?? false,
      from: meta?.from ?? null,
      knobs: meta?.knobs ?? null,
      needs: meta?.needs ?? null,
      grease: greaseFor(name, version),
      story: storyHref(name, tier),
      known: meta?.t === tier,
      size: meta?.size ?? null,
    };
  });

  return (
    <main className="flex min-h-full flex-col">
      <TopBar section="specimens" />

      {/* The head names the library it shows: Roster's bar across the page, its
          plate, and its links. It wears Roster's world for the bar and links,
          but no wash: Ink swap, below, reprints in five other apps' palettes. */}
      <div className="world relative isolate w-full" style={worldStyle(roster.world)}>
        <RosterBar />
        <header className="mx-auto grid w-full max-w-[1180px] px-6 pb-2 pt-11 sm:px-8 lg:grid-cols-[minmax(0,1fr)_auto] lg:gap-x-12">
          <Plate
            mark={marks.roster}
            className="mb-4 lg:col-start-2 lg:row-start-2 lg:mb-0 lg:self-end"
          />
          <h1 className="m-0 pb-[14px] font-[family-name:var(--font-display)] text-[clamp(min(2.125rem,12vw),6vw,4rem)] font-bold uppercase leading-[0.94] tracking-[-0.04em] lg:col-span-2 lg:row-start-1">
            {SPECIMENS_PAGE.label}
          </h1>
          {/* One cell, so the plate beside it can't stretch the gap to the links. */}
          <div className="lg:col-start-1 lg:row-start-2">
            <p className="m-0 max-w-[56ch] text-[1.0625rem] leading-[1.58] text-ink-soft">
              Every part of Roster, my React component library, running live. One set of components,{" "}
              {ROSTER_APPS.words} apps. Pick one of the {REPRINTED_APPS.words} with a job here and this sheet
              reprints in that app&rsquo;s own tokens. Nothing below is a picture.
            </p>
            <div className="flex flex-wrap gap-2 pt-4">
              <RCta href={`/work/${roster.slug}`} tint="var(--world)" ink="var(--world-ink)">
                Case study →
              </RCta>
              {roster.links.map((link) => (
                <RCta
                  key={link.href}
                  href={link.href}
                  external
                  showExternalIcon={false}
                  tint="var(--world)" ink="var(--world-ink)"
                  className="!bg-transparent"
                >
                  {link.label} →
                </RCta>
              ))}
            </div>
          </div>
        </header>
      </div>

      {/* ---- Ink swap ---- */}
      <section className={`mx-auto w-full max-w-[1180px] px-6 pt-8 sm:px-8 ${JOB_FONTS}`}>
        <InkSwap jobs={jobs} shipped={shipped} fonts={JOB_FONTS} />
        <p className="m-0 max-w-[64ch] pt-6 text-[0.96875rem] leading-[1.62] text-ink-soft">
          Press{" "}
          <kbd className="font-[family-name:var(--font-util)] text-[0.9em] text-spot-ink">⌥X</kbd> and
          every one of them is outlined and named, which is also how you can check that this page
          is not drawing pictures of buttons.
        </p>
        <p className="m-0 max-w-[64ch] pt-3 font-[family-name:var(--font-util)] text-[11px] leading-[1.6] text-ink-faint">
          Tokens copied from the {REPRINTED_APPS.words} apps&rsquo; stylesheets, {JOB_TOKENS_COPIED}. Words invented in
          each product&rsquo;s register. The numbers in a reprint are samples, not that app&rsquo;s
          real figures.
        </p>
      </section>

      {/* ---- Every part ---- */}
      <section className="mx-auto w-full max-w-[1180px] px-6 pt-12 sm:px-8">
        <RLabeledDivider
          label="Every part"
          trailing={`${components.length} components · v${version}`}
          className="pb-1 [&>[role=presentation]]:bg-rule"
        />
        <p className="m-0 max-w-[64ch] pb-5 pt-3 text-[0.96875rem] leading-[1.62] text-ink-soft">
          The list is parsed from the package&rsquo;s own type definitions, so a new component
          arrives with the bump that brings it. Each frame is the live component, except where a
          frame says why it can&rsquo;t be. Open one under the loupe to play with it.
        </p>
        <ContactSheet frames={frames} />
      </section>

      {/* ---- Tokens ---- */}
      <section className="mx-auto w-full max-w-[1180px] px-6 pt-10 sm:px-8">
        <RLabeledDivider
          label="Tokens"
          trailing={`${families.length} families`}
          className="pb-1 [&>[role=presentation]]:bg-rule"
        />
        <p className="m-0 max-w-[64ch] pb-5 pt-3 text-[0.96875rem] leading-[1.62] text-ink-soft">
          Each swatch is shown twice. The top half is the hex Roster ships; the
          bottom half is what{" "}
          <code className="font-[family-name:var(--font-util)] text-[0.9em] text-spot-ink">
            var(--roster-*)
          </code>{" "}
          resolves to on this page, after this site remaps it. Where the two
          halves differ, that is an override doing its job: same library, this
          site&rsquo;s palette, no fork. Toggle the state above and the lower half
          repaints while the upper half holds still.
        </p>

        <div className="flex flex-col gap-4">
          {families.map((family) => (
            <div key={family} className="flex flex-col gap-[6px]">
              <REyebrow>{family}</REyebrow>
              <div className="flex overflow-hidden rounded-[3px] border border-rule">
                {getRosterRamp(family).map(({ step, shipped }) => (
                  <div key={step} className="flex flex-1 flex-col">
                    {/* Shipped: a literal hex, unaffected by this site. */}
                    <div className="h-7" style={{ backgroundColor: shipped }} />
                    {/* Resolved: whatever this site's state maps it to. */}
                    <div
                      className="h-7"
                      style={{ backgroundColor: `var(--roster-${family}-${step})` }}
                    />
                    <span className="bg-panel py-1 text-center font-[family-name:var(--font-util)] text-[8.5px] text-ink-faint">
                      {step}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      <SiteFooter
        pageLinks={
          <>
            <Link href="/" className="no-underline">
              <REyebrow className="transition-colors hover:!text-spot-ink">← Back to work</REyebrow>
            </Link>
            <Link href="/work/roster" className="no-underline">
              <REyebrow className="transition-colors hover:!text-spot-ink">
                How it got built →
              </REyebrow>
            </Link>
          </>
        }
      />
    </main>
  );
}
