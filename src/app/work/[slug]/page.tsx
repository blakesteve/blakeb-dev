import type { CSSProperties } from "react";
import { notFound } from "next/navigation";
import Link from "next/link";
import { TopBar } from "@/components/top-bar";
import { SiteFooter } from "@/components/site-footer";
import {
  RCard,
  RCta,
  RDescriptionList,
  REyebrow,
  RStat,
} from "@/lib/roster-ui";
import { CrtEasterEgg } from "@/components/crt-easter-egg";
import { Plate } from "@/components/plate";
import { RosterBar } from "@/components/roster-bar";
import { TldrToggle } from "@/components/tldr-toggle";
import { caseStudies } from "@/content/case-studies";
import { SPECIMENS_PAGE } from "@/lib/nav";
import { marks } from "@/lib/marks";
import { getProject, projects, worldStyle } from "@/lib/projects";
import { getGameVerdictStats } from "@/lib/game-verdict-stats";
import { getCommitCount } from "@/lib/github";
import type { CaseStudyStat } from "@/content/case-studies";

/**
 * Swaps in figures fetched at build time for the stats that declare one, and
 * leaves the rest exactly as written. A figure only gets to claim it is live
 * once it actually resolved; otherwise the hand-written fallback stands with
 * its own dated source, so an unreachable API degrades to an honest snapshot.
 */
async function resolveStats(stats: CaseStudyStat[]): Promise<CaseStudyStat[]> {
  const wantsStats = stats.some((stat) => stat.live);
  const repos = [...new Set(stats.map((s) => s.commitsFrom).filter(Boolean))] as string[];
  if (!wantsStats && repos.length === 0) return stats;

  /* One round trip each, in parallel: a stat row should not serialise the
     build behind two independent APIs. */
  const [live, counts] = await Promise.all([
    wantsStats ? getGameVerdictStats() : Promise.resolve(null),
    Promise.all(repos.map(async (repo) => [repo, await getCommitCount(repo)] as const)),
  ]);
  const commits = new Map(counts);

  return stats.map((stat) => {
    if (stat.commitsFrom) {
      const count = commits.get(stat.commitsFrom);
      if (count == null) return stat; // private, rate-limited, or offline
      return {
        ...stat,
        value: count.toLocaleString("en-US"),
        source: `live · github.com/${stat.commitsFrom}`,
      };
    }

    const value = stat.live && live ? live[stat.live] : null;
    if (value === null) return stat;

    return {
      ...stat,
      value: value.toLocaleString("en-US"),
      source: "live · /api/stats",
    };
  });
}

/** The two metadata panels in the sidebar. Same shape, same treatment. */
function SidebarPanel({ label, rows }: { label: string; rows: { k: string; v: string }[] }) {
  return (
    <RCard padding="none" className="press-panel flex flex-col gap-[10px] overflow-visible px-[15px] py-[14px]">
      <REyebrow>{label}</REyebrow>
      <RDescriptionList
        items={rows.map((row) => ({ term: row.k, description: row.v }))}
        className="text-[10.5px] [&>div>dt]:normal-case [&>div>dt]:tracking-normal"
      />
    </RCard>
  );
}

/* A Stat's label and source read Roster's faint grays, gray-500 on the press
   sheet and gray-400 on the blueline, which miss AA on the header's gradient.
   Here they're the soft ink. */
const FIGURE_GRAYS = {
  "--roster-gray-400": "var(--ink-soft)",
  "--roster-gray-500": "var(--ink-soft)",
} as CSSProperties;

export function generateStaticParams() {
  return projects.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata(props: PageProps<"/work/[slug]">) {
  const { slug } = await props.params;
  const project = getProject(slug);
  if (!project) return {};

  return {
    title: project.name,
    description: caseStudies[slug]?.lede ?? project.blurb,
  };
}

export default async function CaseStudyPage(props: PageProps<"/work/[slug]">) {
  const { slug } = await props.params;
  const project = getProject(slug);
  const study = caseStudies[slug];
  if (!project || !study) notFound();

  const stats = await resolveStats(study.stats);
  const index = projects.findIndex((p) => p.slug === slug);
  const next = projects[(index + 1) % projects.length];
  const mark = marks[slug];

  return (
    <main
      className="world flex min-h-full flex-col"
      style={worldStyle(project.world)}
    >
      <TopBar
        tldr
        within="work"
        runningHead={{ parent: { label: "Work", href: "/work" }, current: project.name, world: true }}
      />

      {/* The project's own world, mixed from its accent so it holds in both
          production states without authoring two gradients. 20% at the corner
          is the most that keeps the soft ink readable where text sits. On a
          phone the TL;DR control wraps under Game Verdict's title, near the
          corner, and reads 4.52 there; at the corner itself it wouldn't. */}
      <header
        className={slug === "roster" ? "relative isolate w-full" : "w-full"}
        style={{
          background:
            "radial-gradient(120% 150% at 10% 0%," +
            " color-mix(in oklab, var(--world) 20%, var(--paper)) 0%," +
            " color-mix(in oklab, var(--world) 9%, var(--paper)) 46%," +
            " var(--paper) 100%)",
        }}
      >
        {slug === "roster" && <RosterBar />}
        {/* The plate (components/plate.tsx) is above the title row on a phone.
            From lg it takes a column of its own under the title row, beside the
            lede and the figures, and sits level with the bottom of the figures. */}
        <div className="mx-auto grid w-full max-w-[1180px] px-6 py-11 sm:px-8 lg:grid-cols-[minmax(0,1fr)_auto] lg:gap-x-12">
          {mark && (
            <Plate
              mark={mark}
              className="mb-4 lg:col-start-2 lg:row-span-2 lg:row-start-2 lg:mb-0 lg:self-end"
            />
          )}
          {/* Beside the title, and marked as the anchor the sticky bar watches:
              once this scrolls away the bar reveals its own copy, so the lens
              stays reachable without a second source of truth. */}
          <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3 pb-[14px] lg:col-span-2 lg:row-start-1">
            <h1 data-page-title className="m-0 font-[family-name:var(--font-display)] text-[clamp(min(2.125rem,12vw),6vw,4rem)] font-bold uppercase leading-[0.94] tracking-[-0.04em]">
              {project.name}
            </h1>
            <TldrToggle anchor />
          </div>
          <p className="m-0 max-w-[52ch] text-[1.0625rem] leading-[1.58] text-ink-soft lg:col-start-1 lg:row-start-2">
            {study.lede}
          </p>

          {/* `current` lets each project's accent reach the figures without
              Roster knowing anything about this site's palette. The display
              face is the one thing Stat does not offer, so it rides along. */}
          <dl
            className="mt-7 flex flex-wrap gap-x-10 gap-y-6 border-t border-rule pt-4 text-[var(--world-ink)] [overflow-wrap:anywhere] lg:col-start-1 lg:row-start-3"
            style={FIGURE_GRAYS}
          >
            {stats.map((stat) => (
              <RStat
                key={stat.label}
                colorScheme="current"
                value={stat.value}
                label={stat.label}
                source={stat.source}
                className="[&>dd]:font-[family-name:var(--font-display)]"
              />
            ))}
          </dl>

          {slug === "roster" && (
            <RCta href={SPECIMENS_PAGE.href} tint="var(--world)" ink="var(--world-ink)" className="mt-7 justify-self-start lg:col-start-1 lg:row-start-4">
              Don&rsquo;t read about it. Go play with it: {SPECIMENS_PAGE.label} →
            </RCta>
          )}
        </div>
      </header>

      {/* The page describes Game Verdict's CRT easter egg, so it also has one.
          Scoped to this slug: the egg belongs where its story is. */}
      {slug === "game-verdict" && <CrtEasterEgg />}

      <div className="mx-auto grid w-full max-w-[1180px] gap-7 px-6 pt-8 [overflow-wrap:anywhere] sm:px-8 lg:grid-cols-[1.5fr_0.95fr] lg:gap-12">
        {/* Capped for the stacked layout — above lg the grid column does it. */}
        <div className="max-w-[68ch]">{study.body}</div>

        <aside className="flex flex-col gap-3">
          <SidebarPanel label="Stack" rows={study.stack} />
          <SidebarPanel label={study.alsoLabel ?? "Also shipped"} rows={study.also} />

          {project.links.map((link, i) => (
            <RCta
              key={link.href}
              href={link.href}
              external
              showExternalIcon={false}
              tint="var(--world)" ink="var(--world-ink)"
              /* The primary keeps the wash; the rest are outlines, so the
                 sidebar has one obvious destination rather than three. */
              className={i === 0 ? "" : "!bg-transparent"}
            >
              {i === 0 ? `Visit ${link.label}` : link.label} →
            </RCta>
          ))}
        </aside>
      </div>

      <SiteFooter
        pageLinks={
          <>
            <Link href="/" className="no-underline">
              <REyebrow className="transition-colors hover:!text-spot-ink">← Back to work</REyebrow>
            </Link>
            <Link href={`/work/${next.slug}`} className="no-underline">
              <REyebrow className="transition-colors hover:!text-spot-ink">
                Next: {next.name} →
              </REyebrow>
            </Link>
          </>
        }
      />
    </main>
  );
}
