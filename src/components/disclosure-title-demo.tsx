import type { ComponentProps } from "react";
import { Disclosure } from "@blakesteve/roster";

import { RBadge, RCard, REyebrow } from "@/lib/roster-ui";

/* Stamped for X-ray here rather than in `lib/roster-ui.tsx`: every page
   imports that module, and a client component rendered from there anywhere
   is a client reference on every route, so Disclosure's script (the chevron's icon and
   Headless UI's Transition) went on each page's first load, 12,474 bytes,
   for a figure in one post. */
function RDisclosure(props: ComponentProps<typeof Disclosure>) {
  return <Disclosure data-roster="Disclosure" {...props} />;
}

/**
 * The figure for "The box fit. What was in it didn't.": one Disclosure title,
 * a name and a Badge, in a row too narrow for both, three ways.
 *
 * Every row is the real Roster `Disclosure` and `Badge`. What differs is one
 * class on the title's span, set here rather than left to the installed
 * Roster, so the figure shows the same three things whichever version the
 * site runs: `min-width: auto` is the title through 5.30.0, `min-width: 0` is
 * 5.31.0's, and the third row adds `flex-wrap` to the caller's own row, as
 * Roster's README says to.
 *
 * Two marks, drawn on the component rather than over it so they move with
 * it: the title's box is outlined in the spot, and the button's content edge,
 * where the chevron sits when nothing pushes it, is a dotted line drawn as a
 * background inside the padding. The Badge is `sm`, whose text is in rem
 * (`xs` is 10px), so the whole row scales with the text size.
 */

/* The title's span is the button's first child; the chevron's is its last. */
const TITLE_BOX = [
  "[&>button>span:first-child]:outline-dashed",
  "[&>button>span:first-child]:outline-[1.5px]",
  "[&>button>span:first-child]:outline-spot",
].join(" ");

/* A 1px dotted rule at the content edge: the padding box's right side, less
   the 16px of padding Roster's trigger takes (`px-4`). */
const CONTENT_EDGE = [
  "[&>button]:bg-[image:repeating-linear-gradient(to_bottom,var(--ink-faint)_0_3px,transparent_3px_6px)]",
  "[&>button]:bg-no-repeat",
  "[&>button]:bg-[length:1px_100%]",
  "[&>button]:bg-[position:right_1rem_top]",
].join(" ");

const ROWS = [
  {
    label: "Through 5.30.0",
    span: "[&>button>span:first-child]:min-w-auto",
    wrap: false,
    note: "The title keeps its full width and pushes the chevron past the dotted line, into the button’s padding. Measured against the button’s outer edge, that still reads as fitting.",
  },
  {
    label: "5.31.0, as the check first measured it",
    span: "[&>button>span:first-child]:min-w-0",
    wrap: false,
    note: "The title’s box shrinks and ends before the chevron, which is all the check first asked. The Badge inside it can’t shrink, so it runs out of the box and under the chevron.",
  },
  {
    label: "5.31.0, with flex-wrap",
    span: "[&>button>span:first-child]:min-w-0",
    wrap: true,
    note: "The row wraps and the Badge drops under the name. Everything the title shows ends before the chevron, which is what the check measures now.",
  },
] as const;

export function DisclosureTitleDemo() {
  return (
    <figure className="m-0 mb-4">
      <div className="grid gap-3">
        {ROWS.map((row) => (
          <RCard
            key={row.label}
            padding="none"
            className="press-panel flex flex-col gap-3 px-[15px] py-[14px]"
          >
            <REyebrow>{row.label}</REyebrow>
            {/* A fixed width in rem, so every part of the row scales with the
                text and the misfit is the same at any width and text size. On a
                phone at 200% text the frame is wider than the card, so it
                scrolls inside it rather than shrinking, which would change
                what it shows. */}
            <div
              tabIndex={0}
              role="group"
              aria-label={`${row.label}, example`}
              className="overflow-x-auto pb-1 outline-offset-2 focus-visible:outline-2 focus-visible:outline-spot-ink"
            >
            <div className="w-[12.5rem]">
              <RDisclosure
                variant="outline"
                className={`${row.span} ${TITLE_BOX} ${CONTENT_EDGE}`}
                title={
                  <span
                    className={`flex items-center gap-2 ${row.wrap ? "flex-wrap" : ""}`}
                  >
                    <span className="whitespace-nowrap">Subscription</span>
                    <RBadge variant="success" fill="soft" size="sm">
                      ACTIVE
                    </RBadge>
                  </span>
                }
              >
                Renews each year.
              </RDisclosure>
            </div>
            </div>
            <span className="text-[13px] leading-[1.55] text-ink-faint">{row.note}</span>
          </RCard>
        ))}
      </div>
      <figcaption className="pt-3 text-[13px] leading-[1.6] text-ink-faint">
        Each row is the real Roster{" "}
        <code className="font-[family-name:var(--font-util)]">Disclosure</code>{" "}
        with a name and a{" "}
        <code className="font-[family-name:var(--font-util)]">Badge</code> for
        its title, in a row too narrow for both. The dashed outline is the
        title&rsquo;s box. The dotted line is the button&rsquo;s content edge,
        where the chevron sits when nothing pushes it.
      </figcaption>
    </figure>
  );
}
