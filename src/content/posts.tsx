import type { ReactNode } from "react";
import Link from "next/link";
import { REyebrow, RInlineCode, RLink, RPullquote } from "@/lib/roster-ui";
import { SPECIMENS_PAGE } from "@/lib/nav";
import { Dek } from "@/components/dek";
import { Shot } from "@/components/shot";
import { FocusRingDemo } from "@/components/focus-ring-demo";
import { DisclosureTitleDemo } from "@/components/disclosure-title-demo";
import { Clip } from "@/components/clip";
import gvEgressJune from "@/images/game-verdict/gameverdict-egress-june-2026.png";
import gvEgressAugust from "@/images/game-verdict/gameverdict-egress-august-2026.png";
import dialMlbLight from "@/images/megasquad/megasquad-dial-mlb-light.png";
import dialMlbDark from "@/images/megasquad/megasquad-dial-mlb-dark.png";
import dialNflLight from "@/images/megasquad/megasquad-dial-nfl-light.png";
import dialNflDark from "@/images/megasquad/megasquad-dial-nfl-dark.png";
import seedsBeforeLight from "@/images/inner-squad/innersquad-nfl-card-before-light.png";
import seedsBeforeDark from "@/images/inner-squad/innersquad-nfl-card-before-dark.png";
import seedsAfterLight from "@/images/inner-squad/innersquad-nfl-card-after-light.png";
import seedsAfterDark from "@/images/inner-squad/innersquad-nfl-card-after-dark.png";
import rsRevealYears from "@/images/retrospect/retrospect-reveal-years-mobile.png";
import rsSongSky from "@/images/retrospect/retrospect-song-sky-mobile.png";
import rsStormNight from "@/images/retrospect/retrospect-storm-night-mobile.png";
import rsStormCalendar from "@/images/retrospect/retrospect-storm-calendar.png";
import rsEclipseWheel from "@/images/retrospect/retrospect-eclipse-wheel.png";
import rsTonightNow from "@/images/retrospect/retrospect-tonight-now-mobile.png";
import rsQuestion from "@/images/retrospect/retrospect-question-mobile.png";
import rsTooEarly from "@/images/retrospect/retrospect-too-early-mobile.png";

/**
 * Posts, as content modules rather than MDX.
 *
 * Same shape as the case studies, and for the same reason: a post can then use
 * the site's own components instead of a parallel set of markdown styles. The
 * pullquotes and inline code here are the real Roster components, so they
 * repigment with the state and show up under X-ray like everything else.
 *
 * No reading-time estimate. It would have to be typed by hand, since the body
 * is JSX rather than text, and a hand-typed "4 min read" is exactly the kind of
 * number this site keeps refusing to print.
 */

export type Post = {
  slug: string;
  title: string;
  /** The standfirst. One sentence, does the work of a subtitle. */
  dek: string;
  /** `YYYY-MM-DD`. */
  date: string;
  tags: string[];
  body: ReactNode;
};

function P({ children }: { children: ReactNode }) {
  return (
    <p className="m-0 pb-4 text-[1.0625rem] leading-[1.68] text-ink-soft">{children}</p>
  );
}

/**
 * `dek` is required here for the same reason it is on a case study Section: a
 * heading without a plain-language summary is a hole in the TL;DR lens, and the
 * type finds it before the build rather than a reader finding it after.
 */
function H({
  eyebrow,
  dek,
  children,
}: {
  eyebrow: string;
  dek: string;
  children: ReactNode;
}) {
  return (
    <div className="pb-3 pt-7">
      <REyebrow tone="primary">{eyebrow}</REyebrow>
      <h2 className="m-0 pt-2 font-[family-name:var(--font-display)] text-[1.5rem] font-bold leading-[1.15] tracking-[-0.02em] text-ink">
        {children}
      </h2>
      <div className="dek">
        <div>
          {/* No `--world` on a post, so this falls back to the site spot. */}
          <div className="pt-3 text-[var(--world-ink,var(--spot-ink))]">
            <Dek>{dek}</Dek>
          </div>
        </div>
      </div>
    </div>
  );
}

function Code({ children }: { children: ReactNode }) {
  return (
    <pre className="m-0 mb-4 overflow-x-auto rounded-[3px] border border-rule bg-panel px-4 py-3 font-[family-name:var(--font-util)] text-[12px] leading-[1.6] text-ink">
      <code>{children}</code>
    </pre>
  );
}

export const posts: Post[] = [
  {
    slug: "a-component-library-should-not-reset-your-document",
    title: "A component library has no business resetting your document",
    dek: "Three interlocking CSS bugs, one default nobody warns you about, and the reason it stayed invisible in my own Storybook.",
    date: "2026-08-14",
    tags: ["CSS", "Design systems", "Tailwind"],
    body: (
      <>
        <P>
          I maintain a component library that five of my own apps depend on and
          nobody else has a stake in. That makes me both the author and the
          person who finds out what shipping it actually costs. For a while,
          what it cost was a slow drip of styling bugs I could not account for.
        </P>
        <P>
          A button had a permanent border that no rule explained. A row of
          avatars lost its spacing when a wrapper was added.{" "}
          <RInlineCode>aspect-video</RInlineCode> silently did nothing. Every one
          of these looked like a bug in the consuming app. Every one of them was
          Roster.
        </P>

        <H
          eyebrow="The root cause"
          dek="The standard way to package a component library quietly bundles the entire styling framework inside it, so every app that installs it gets a second, competing copy."
        >
          The default path ships everything
        </H>
        <P>
          The compiled stylesheet was 100KB, which is a lot for forty
          components. Inside it was an entire Tailwind build: preflight, the
          theme layer, and every utility the library touched, all unlayered, all
          landing in the consuming app at whatever specificity they felt like.
        </P>
        <P>
          That wasn&rsquo;t a decision so much as a default. Point Vite&rsquo;s
          library mode at a CSS entry containing{" "}
          <RInlineCode>@import &quot;tailwindcss&quot;</RInlineCode> and it
          compiles the framework into your <RInlineCode>dist</RInlineCode>. The
          granular entrypoints that let you take only the parts you need —{" "}
          <RInlineCode>tailwindcss/theme.css</RInlineCode>,{" "}
          <RInlineCode>tailwindcss/utilities.css</RInlineCode> — exist and are
          documented, but nothing steers you toward them, and every library
          setup guide I had read did exactly what I did.
        </P>
        <P>
          What kept it alive is that the bug is invisible from the inside. In
          Storybook, the library <em>is</em> the app, so a bundled Tailwind
          build is simply correct there: preflight is doing its job, the
          utilities resolve, everything looks right. The failure only exists
          where the library meets an app that already has its own Tailwind,
          which is the one arrangement a component library&rsquo;s own tooling
          never reproduces.
        </P>
        <P>Three separate failures came out of that one default.</P>
        <P>
          <strong className="font-semibold text-ink">The reset.</strong>{" "}
          Preflight sets <RInlineCode>* {"{ margin: 0; padding: 0; border: 0 solid }"}</RInlineCode>.
          Unlayered, that outranks any layered utility. So the library&rsquo;s
          own padding and border utilities were being erased by the library&rsquo;s
          own reset. That was the permanent border: a button whose{" "}
          <RInlineCode>padding-left</RInlineCode> measured 0px no matter what
          the class list said.
        </P>
        <P>
          <strong className="font-semibold text-ink">The variables.</strong>{" "}
          Tailwind&rsquo;s utilities coordinate through{" "}
          <RInlineCode>--tw-*</RInlineCode> custom properties. Two copies of
          Tailwind in one document means two sets of those, and the second one
          to load wins. That was <RInlineCode>aspect-video</RInlineCode> doing
          nothing: the app set the variable, the library reset it.
        </P>
        <P>
          <strong className="font-semibold text-ink">The order.</strong> With
          everything unlayered, whether the library won or lost came down to
          import order in a file most consumers never think about.
        </P>

        <RPullquote cite="The tell I kept ignoring">
          Import order was load-bearing, which is another way of saying nobody
          had decided anything.
        </RPullquote>

        <H
          eyebrow="The fix"
          dek="Stop shipping a reset that rewrites the host app’s page, put the library’s styles in a labeled bucket the browser knows how to rank, and let colors be swapped from outside instead of baked in."
        >
          Three changes, none of them clever
        </H>
        <P>
          <strong className="font-semibold text-ink">Preflight became opt-in.</strong>{" "}
          It ships from its own entry point now. If your app runs Tailwind you
          already have a reset and you import nothing; if it doesn&rsquo;t, you ask
          for one explicitly.
        </P>
        <P>
          <strong className="font-semibold text-ink">
            Everything got wrapped in a cascade layer.
          </strong>{" "}
          The library imports Tailwind&rsquo;s theme and utilities inside{" "}
          <RInlineCode>@layer roster</RInlineCode>, and declares the full order
          up front:
        </P>
        <Code>{`@layer roster-preflight, theme, base, components, roster, utilities;`}</Code>
        <P>
          Layers are ranked by first declaration, not by specificity, so this
          one line settles every fight in advance. The library sits above{" "}
          <RInlineCode>base</RInlineCode>, so a host preflight can&rsquo;t erase its
          spacing. It sits below <RInlineCode>utilities</RInlineCode>, so the
          app&rsquo;s own classes still win. Import order stopped mattering,
          which is the actual goal.
        </P>
        <P>
          <strong className="font-semibold text-ink">Tokens moved to</strong>{" "}
          <RInlineCode>@theme inline</RInlineCode>, so the library&rsquo;s
          utilities compile to{" "}
          <RInlineCode>var(--roster-primary-500, #0f6498)</RInlineCode> rather
          than to a hex. A consuming app can then repigment the whole library by
          redefining custom properties it already controls.
        </P>

        <H
          eyebrow="The part I got wrong twice"
          dek="Every automated test passed while the site was visibly broken in a browser, twice — the tests were checking the wrong layer, and I shipped on their word."
        >
          Green tests are not the same as a working page
        </H>
        <P>
          After dropping preflight, all 514 tests passed. Every component also
          rendered in Times New Roman with bulleted lists, which was an
          unpleasant surprise when I checked Storybook.
        </P>
        <P>
          The fix for <em>that</em> collapsed{" "}
          <RInlineCode>space-x-*</RInlineCode> spacing, and the suite stayed
          green through that too. Unit tests assert behavior and class names.
          Neither regression touched either one.
        </P>
        <RPullquote cite="The part worth keeping" colorScheme="amber">
          A test suite that can&rsquo;t see the page will happily certify a page
          nobody can read.
        </RPullquote>
        <P>
          There is a version of this post where I claim I designed the layer
          order from first principles. What actually happened: I shipped a
          broken major version with bad advice attached, &ldquo;import the
          library before Tailwind,&rdquo; verified against a single class that
          happened to pass for unrelated reasons. The layer declaration exists
          because I got it wrong in a way a more careful check would have
          caught.
        </P>

        <H
          eyebrow="What I would tell you"
          dek="The short version for anyone shipping styles other people install: do not redecorate their page, make the ordering explicit, leave the colors swappable, and check the result with your eyes."
        >
          If you publish CSS
        </H>
        <P>
          Ship no reset. Wrap everything you emit in a named layer and declare
          the order in your own stylesheet, so a consumer inherits a working
          arrangement instead of debugging one. Compile to custom properties
          rather than values, so your palette is a suggestion instead of a
          decision. And look at the page, in both themes, before you believe
          your tests.
        </P>
      </>
    ),
  },
  {
    slug: "the-fire-was-out",
    title: "The fire was out. I kept smelling smoke.",
    dek: "I spent three weeks fixing a real database bill, won, and then believed a number claiming one query cost more than my whole monthly allowance.",
    date: "2026-08-29",
    tags: ["Measurement", "Postgres", "Caching"],
    body: (
      <>
        <P>
          In June my hosting provider emailed to say a site I run had used
          5.5GB of its 5GB monthly allowance. It was seeing ten to twenty real
          visitors a day at the time, which turned out to have almost nothing to
          do with the bill. I spent three weeks fixing it, and I did fix it. Then in August I wrote down a number about the same system
          that was wrong by a factor of five, and believed it for a while,
          because by then I was the kind of person who found that number
          plausible.
        </P>

        <H
          eyebrow="The warning"
          dek="Databases charge for data leaving them, not just for storing it. That charge is called egress, and it is the one line on a hosting bill that doesn’t track how popular you are, because it counts automated traffic exactly the same as people."
        >
          A bill for traffic I didn&rsquo;t have
        </H>
        <P>
          Egress is what it costs to move data out. Store a million rows and
          read none of them and you pay almost nothing; store ten and read them
          on every request and you pay for every copy that leaves. It is billed
          by the byte, it doesn&rsquo;t care who asked, and that last part is where
          this went wrong.
        </P>
        <P>
          The traffic wasn&rsquo;t people. Search engine crawlers were walking every
          game page and every social preview image, and each preview render was
          making five separate database calls. Multiply that by a catalog in the
          thousands and by every crawler that has ever found a sitemap, and a
          site with a modest audience becomes one that reads its own database all
          day on behalf of software.
        </P>
        <P>
          The provider gave me until <strong className="font-semibold text-ink">July 7</strong>{" "}
          before fair use enforcement began. That is a real deadline attached to
          a real number, and it focuses the mind.
        </P>
        <Shot
          press={gvEgressJune}
          alt="Supabase egress chart from May 25 to June 24, 2026, with daily bars mostly between 190MB and 380MB and one spike reaching 711MB on May 28."
          caption="Supabase egress, May 25 to June 24, 2026"
        />

        <H
          eyebrow="Three weeks"
          dek="Caching means keeping a copy of an answer so the next person who asks gets the copy instead of a fresh database query. Prefetching is a browser quietly loading pages you haven’t clicked yet, in case you do. One of those was helping and one was not."
        >
          Eight pull requests, and the names tell the story
        </H>
        <P>
          The fixes were unglamorous. Cache the expensive queries so a thousand
          crawler hits collapse into one read. Collapse the five calls behind
          each preview image into one. Stop the browser from speculatively
          loading pages nobody had asked for. Block the worst-behaved crawler
          outright. Trim the columns nothing rendered.
        </P>
        <P>
          I can tell how that went by the branch names, which degrade in a way I
          recognize:
        </P>
        <Code>{`bb/egress-fix
bb/egress-fix2
bb/egress-hotfix
bb/egress-again
bb/egress-cont`}</Code>
        <P>
          Eight of those merged between June 10 and July 1. It worked. By August
          the site was steady in the mid twenties of megabytes a day, comfortably
          inside an allowance that works out to about 170MB a day. The fire was
          out, and I had earned a fairly detailed mental model of how this
          particular system leaks.
        </P>
        <Shot
          press={gvEgressAugust}
          alt="The same Supabase egress chart from July 30 to August 29, 2026, with daily bars between roughly 9MB and 36MB."
          caption="The same dashboard, two months later"
        />

        <H
          eyebrow="The number"
          dek="Two months later, in a comment explaining why some code needed rewriting, I wrote down what one database query cost per month. I got it by measuring one row and multiplying. That is the right method, and I still got an answer that was not close."
        >
          800KB a refetch, seven gigabytes a month
        </H>
        <P>
          The query fetched the whole game catalog to build a voting queue. I
          measured one row at roughly 484 bytes, multiplied by 1,667 games, and
          multiplied again by how often the cache refreshes in a month. That
          gives about 788KB per refetch and roughly 6.5GB a month, which I
          rounded to seven.
        </P>
        <P>
          Seven gigabytes against a five gigabyte allowance. That number
          justified a rewrite, and I did the rewrite.
        </P>

        <H
          eyebrow="Two errors"
          dek="The first was measuring the wrong thing: data is usually squeezed smaller before it crosses the network, and I measured it before the squeeze. The second was subtler, and survived my correction of the first."
        >
          Wrong by 5x, and then still wrong
        </H>
        <P>
          <strong className="font-semibold text-ink">The compression.</strong>{" "}
          The database sends its responses gzipped, and the client asks it to.
          What I had measured was the size of the data sitting in memory, not
          the size of it going over the wire. The rows here are mostly long
          image URLs, which compress extremely well. Re-measured, a row costs
          about 96 bytes in transit rather than 484. Nearly five times smaller.
        </P>
        <P>
          <strong className="font-semibold text-ink">
            The trap in the correction.
          </strong>{" "}
          My first attempt to verify this was also wrong, and it was wrong in a
          way I want to record, because it looks exactly like success. Node
          decompresses responses for you and leaves the header saying it was
          compressed. So you check the header, see{" "}
          <RInlineCode>content-encoding: gzip</RInlineCode>, then measure the
          body and get the decompressed size:
        </P>
        <Code>{`content-encoding header : gzip
bytes handed to you     : 49,307
bytes actually on wire  : 10,161`}</Code>
        <P>
          Both readings are honest. The header is telling the truth about the
          transfer and the byte count is telling the truth about the buffer, and
          together they produce a confident wrong answer. Only asking for the
          raw bytes, with the decompression explicitly turned off, showed the
          real figure.
        </P>
        <P>
          <strong className="font-semibold text-ink">
            And the corrected number was still not a cost.
          </strong>{" "}
          Fixing the compression gave 1.29GB a month, and I wrote that down as
          the real figure. It is not. It assumes the cache expires and refetches
          every five minutes, continuously, all month, which requires somebody
          to be on the site in all 8,640 of those windows. At twenty visitors a
          day, most windows are empty. What I had actually produced was a less
          wrong ceiling, presented as a measurement.
        </P>

        <H
          eyebrow="The check"
          dek="There was a way to catch all of this without measuring anything, and it was available the entire time. It was one division, and then reading an email I had already received."
        >
          Seven gigabytes a month is 236 megabytes a day
        </H>
        <P>
          The claim was 6.9GB a month from a single query. Divided by thirty,
          that is 236MB a day. The whole site, every query it makes, peaked at
          35.6MB a day that month and typically ran around 26.
        </P>
        <P>
          It is worse than that, and better as a lesson. The allowance is 5GB a
          month, which is about 170MB a day. So the number I wrote down claimed
          that one query, on its own, exceeded my entire monthly allowance by
          forty percent. On a project that had spent June getting back under
          that exact limit.
        </P>
        <P>
          If it had been true, I would have been in violation again immediately,
          and I would have received a second warning email. I had not received a
          second warning email. The disproof was already in my inbox, and it
          required no tooling, no profiler, and no measurement at all.
        </P>
        <RPullquote cite="The part worth keeping" colorScheme="amber">
          A component estimate that is never reconciled against the bill can be
          wrong by any factor at all, and nothing in the system will object.
        </RPullquote>

        <H
          eyebrow="Why it survived"
          dek="The uncomfortable part isn’t that I got a number wrong. It is that the reason I didn’t question it was the same experience that had made me good at this problem two months earlier."
        >
          The number agreed with me
        </H>
        <P>
          A claim that this database was hemorrhaging gigabytes wasn&rsquo;t
          surprising to me in August. It was familiar. I had just spent three
          weeks proving that exact sentence true, and I had the branch names and
          the graphs and the deadline to show for it.
        </P>
        <P>
          So the number arrived pre-approved. It matched a shape I had learned
          the hard way, and things that match a hard-won shape do not get
          audited. The pattern recognition that made me fast at the real problem
          is the same thing that made me credulous about the fake one, and I do
          not think those can be separated. You get both or neither.
        </P>
        <P>
          The only defense I have found is mechanical rather than intellectual.
          A component estimate is a claim about a total, and the total is
          usually already printed somewhere. Go and look at it. If your estimate
          for one part exceeds the measured whole, you have learned something
          before writing any code, and the check takes about as long as reading
          this sentence.
        </P>

        <H
          eyebrow="The coda"
          dek="I did the rewrite anyway, and it was the right call. Not for the reason I wrote down at the time, and the difference matters more than the code does."
        >
          A good fix with a bad justification
        </H>
        <P>
          The original query read the entire catalog to show one card at a time.
          The rewrite reads a bounded page instead: about 47KB per refetch
          regardless of how large the catalog grows.
        </P>
        <P>
          That is worth having. But the benefit is not the number I claimed. It
          is that the old cost scaled with every game added and the new one does
          not. The problem was a ceiling that grew, not a bill that hurt.
        </P>
        <P>
          Which means the fix produced no visible drop in the graph, and should
          not have. If I had gone looking for one to prove the work mattered, I
          would have found nothing, and I would have been measuring the wrong
          thing for the third time in one project.
        </P>
      </>
    ),
  },
  {
    slug: "classes-that-compile-ship-and-do-nothing",
    title: "Classes that compile, ship, and do nothing",
    dek: "The focus ring on my most-used component was invisible on six of eight color schemes for months, and every check I had reported success the whole time.",
    date: "2026-09-12",
    tags: ["CSS", "Tailwind", "Testing"],
    body: (
      <>
        <P>
          Tailwind v4 generates utilities from theme tokens. If you write a
          class naming a token that doesn&rsquo;t exist, that is not an error. It is
          not a warning. The build succeeds, the class sits in your{" "}
          <RInlineCode>className</RInlineCode> looking exactly like the ones on
          either side of it, and it produces no CSS at all.
        </P>
        <P>
          Twelve of those had shipped in{" "}
          <Link
            href={SPECIMENS_PAGE.href}
            className="text-ink underline decoration-rule underline-offset-2 transition-colors hover:decoration-spot"
          >
            Roster
          </Link>
          , the component library I maintain and five of my own apps depend on.
          Two were the focus ring, on three different controls.
        </P>

        <H
          eyebrow="The bug"
          dek="A button’s focus outline was set to a color that was never defined, so the browser fell back to using the text color instead: white on white."
        >
          A focus ring the color of the text it surrounds
        </H>
        <P>
          <RInlineCode>Button</RInlineCode> asked for{" "}
          <RInlineCode>focus-visible:ring-ring</RInlineCode> and{" "}
          <RInlineCode>ring-offset-background</RInlineCode>; Badge and Input
          each carried one of the two. Reasonable-looking class names. Neither <RInlineCode>--color-ring</RInlineCode> nor{" "}
          <RInlineCode>--color-background</RInlineCode> was ever defined in the
          theme, so both utilities emitted zero rules.
        </P>
        <P>
          A ring with no color doesn&rsquo;t disappear. Tailwind&rsquo;s ring is
          drawn from <RInlineCode>var(--tw-ring-color, currentcolor)</RInlineCode>
          , and with nothing setting the first half, the fallback wins. The
          focus ring became the text color.
        </P>
        <P>
          On a solid button, the text is white. So the focus ring was white,
          drawn on a white page, around a control that had just received
          keyboard focus. The library ships eight color schemes; the solid teal
          and amber fills carry dark text, so their rings came out near-black
          and were merely wrong rather than absent. The other six vanished on
          any light background, which is where every app that installs Roster
          puts them.
        </P>
        <RPullquote cite="What the keyboard user saw">
          Focus moved. Nothing indicated where.
        </RPullquote>
        <P>
          This site runs on Roster, so that isn&rsquo;t a description. Both of these
          are the real component, drawn with the focus ring showing. The ring
          color is the only thing that differs between them:
        </P>
        <FocusRingDemo />

        <H
          eyebrow="Why nothing caught it"
          dek="Each of the three checks I rely on is structurally incapable of seeing this particular kind of mistake."
        >
          Three green checks, all blind in the same direction
        </H>
        <P>
          <strong>TypeScript can&rsquo;t read a class name.</strong> To the compiler
          a <RInlineCode>className</RInlineCode> is a string, and{" "}
          <RInlineCode>&quot;ring-ring&quot;</RInlineCode> is exactly as valid
          as <RInlineCode>&quot;ring-primary-500&quot;</RInlineCode>. There is
          nothing for it to check.
        </P>
        <P>
          <strong>The unit tests asserted presence, not effect.</strong> They
          checked that the button rendered with the class applied. It did. That
          assertion stays true for a class that does nothing, which is the
          entire problem. The test and the bug are compatible.
        </P>
        <P>
          <strong>Storybook looked fine,</strong> because a missing focus ring
          is not a visible defect. It is a missing one. Nothing is drawn in the
          wrong place, nothing overlaps, no color is off. You have to know to
          press Tab, and then you have to notice the absence of a thing you were
          not looking for.
        </P>
        <P>
          That last one generalizes past this bug. Visual review catches things
          that are drawn wrong. It is structurally poor at things that aren&rsquo;t
          drawn at all, and no amount of looking harder changes that.
        </P>

        <H
          eyebrow="The fix that wasn’t the fix"
          dek="Defining the missing colors was the small half of the job; the useful half was writing something that would catch the next one automatically."
        >
          Check the artifact, not the source
        </H>
        <P>
          Defining <RInlineCode>--color-ring</RInlineCode> was the easy half and
          worth almost nothing on its own, because the mistake isn&rsquo;t one I had
          made once. It is one the tooling permits, silently, every time.
        </P>
        <P>
          So the check has to compare what the components ask for against what
          the build actually produced. The class names come out of the component
          source; the rules come out of the compiled stylesheet. Anything
          referenced and not emitted fails the build.
        </P>
        <Code>{`# roster/package.json
"build": "tsc -b && vite build
  && node scripts/check-prefix.mjs
  && node scripts/check-classes-emit.mjs
  && node scripts/check-tokens.mjs"`}</Code>
        <P>
          It runs after <RInlineCode>vite build</RInlineCode> rather than
          instead of it, because the bug only exists in the artifact. Reading
          the source tells you what was requested. Only the stylesheet knows
          what was granted.
        </P>
        <P>
          Three classes are exempt, and the exemption list is where the check
          nearly went wrong. <RInlineCode>group</RInlineCode>,{" "}
          <RInlineCode>peer</RInlineCode> and <RInlineCode>dark</RInlineCode>{" "}
          are markers read by other selectors and legitimately emit nothing. I
          nearly added <RInlineCode>sr-only</RInlineCode> to it, which would
          have been wrong: it emits a real rule, so exempting it would have
          blinded the check to a regression in the one utility whose whole job
          is serving people who can&rsquo;t see the screen. An allowlist is where a
          guard goes quietly blind, so it is the one part of a check like this
          worth re-reading every time you add to it.
        </P>

        <H
          eyebrow="What it found"
          dek="Run for the first time, the check immediately turned up ten more dead classes in parts of the library I had no suspicions about."
        >
          The ring wasn&rsquo;t special
        </H>
        <P>
          I expected the check to sit there and earn its keep slowly. Its first
          run named ten more, across three files I had no reason to suspect.
        </P>
        <P>
          Seven were the tooltip&rsquo;s entire entrance animation:{" "}
          <RInlineCode>animate-in</RInlineCode>,{" "}
          <RInlineCode>fade-in-0</RInlineCode>,{" "}
          <RInlineCode>zoom-in-95</RInlineCode> and four directional slides. The
          tooltip had never animated. It appeared instantly, which reads as a
          deliberate choice rather than a broken one, and so had never been
          reported by anyone including me.
        </P>
        <P>
          Two were gradient stops on the countdown component, naming an{" "}
          <RInlineCode>accent</RInlineCode> color family that didn&rsquo;t exist. One
          was a scrollbar style on the textarea. Every one of them had shipped,
          in a published package, to every app that installs it.
        </P>
        <P>
          Twelve shipped classes, then, between the two rounds. Not one of them
          broke anything loudly enough to be noticed.
        </P>
        <P>
          There were two more, and they are the part worth keeping.{" "}
          <RInlineCode>fade-in</RInlineCode> and{" "}
          <RInlineCode>zoom-in</RInlineCode> were sitting in a stories file, and
          the check never saw them, because it skips{" "}
          <RInlineCode>*.stories.*</RInlineCode> and{" "}
          <RInlineCode>*.test.*</RInlineCode> on purpose, because documentation
          blurbs are full of CSS in code fences and scanning them produces
          nothing but false alarms. A deliberate exclusion, made for a good reason, and it
          is a hole. I found those two by hand.
        </P>
        <P>
          Which is the rule applying to itself. A check is a decision about what
          to look at, and every such decision draws a boundary somewhere. This
          one draws it at stories files, for a good reason, and the boundary is
          exactly where the next two were sitting. Knowing where your checks
          stop looking is the useful thing to know about them.
        </P>

        <H
          eyebrow="The shape"
          dek="Since writing that check I have hit the same kind of false green three more times, in tools with nothing to do with CSS."
        >
          A green check is a claim about what it can see
        </H>
        <P>
          This is not a Tailwind problem, which is what took me a while to
          understand. Tailwind is where I happened to meet it.
        </P>
        <P>
          <strong>A type check that passed because of a background process.</strong>{" "}
          My site&rsquo;s type check passed every time I ran it locally. On its
          first run in CI it produced sixty-one errors. Next generates the
          type declarations for routes and image imports into files that are
          also gitignored, and my development server had been quietly
          regenerating them the entire time. The check was real. Its
          prerequisites were being supplied by something nobody would think to
          list as a dependency.
        </P>
        <P>
          <strong>A test with an early return.</strong> I wrote a guard to stop
          one case study rendering another one&rsquo;s screenshots, after doing
          exactly that. It parsed the file into sections keyed by study, and for
          a key it didn&rsquo;t recognize it returned early rather than failing. A
          reformat that indented one nested key two spaces too few would have
          cut a study&rsquo;s section short and handed the remainder to a name
          the check didn&rsquo;t know, so most of that study would have gone
          unexamined with the suite still green. It came out in review before it
          shipped, which is the stage at which this class of fault is cheap to
          find. Once a check like that is green in CI, nothing downstream ever
          questions it again.
        </P>
        <P>
          <strong>A comment that argued its way out of a necessary clause.</strong>{" "}
          A comparator in another app was missing a rule. The comment where the
          rule should have been explained that it{" "}
          <em>could never change an answer the remaining rules did not already
          give</em>. That was wrong, and it made the comparator inconsistent:
          for two particular rows it claimed each should sort after the other,
          so the winner depended on the order the API happened to send them in.
          Every test written to prove that comparator was order-independent
          missed it, because all of them set one field that made the broken
          branch unreachable.
        </P>

        <H
          eyebrow="What I actually changed my mind about"
          dek="I used to read a passing check as evidence the code was right; it is only evidence about the specific thing the check looks at."
        >
          The question to ask a green check
        </H>
        <P>
          I had been treating my checks as a set that collectively covered the
          work. They do not collectively cover anything. Each one answers one
          narrow question, and the gaps between them aren&rsquo;t visible from
          inside any of them.
        </P>
        <P>
          The question worth asking is not whether a check passes. It is what
          would have to be true for this check to pass while the thing is
          broken. For the type checker, a wrong string. For the unit test, a
          class that exists and does nothing. For Storybook, an absence. Each
          answer is a specific, writable check.
        </P>
        <P>
          Defining the missing color was the smaller half of that day&rsquo;s
          work and the less useful one. The check is what found the other ten,
          within a minute of existing, in three files I would never have
          thought to open.
        </P>
      </>
    ),
  },
  {
    slug: "scroll-the-page-turn-the-year",
    title: "Scroll the page, turn the year",
    dek: "MegaSquad draws its seasons as a spiral you turn by scrolling. It arrives already turned, moves without rebuilding itself, and still works without it.",
    date: "2026-09-29",
    tags: ["SVG", "React", "Accessibility"],
    body: (
      <>
        <P>
          <Link
            href="/work/megasquad"
            className="text-ink underline decoration-rule underline-offset-2 transition-colors hover:decoration-spot"
          >
            MegaSquad
          </Link>{" "}
          is the pick&rsquo;em site my brother and I built. We started it for
          our family, and it grew from there into friend squads, work squads
          and more. Every season we&rsquo;ve run is listed in a table, and
          above the table now sits a dial: the same seasons drawn as a spiral
          that turns as you scroll.
        </P>
        <P>
          It&rsquo;s better to watch it turn than have it described, so here it
          is doing that. Or go
          to{" "}
          <RLink
            href="https://megasquad.org"
            external
            underline="always"
            className="text-[length:inherit] leading-[inherit]"
          >
            megasquad.org
            <span className="sr-only"> (opens in a new tab)</span>
          </RLink>
          , scroll past the ticket at the top, and turn it yourself.
        </P>
        <Clip
          src="/video/megasquad-dial.mp4"
          poster="/video/megasquad-dial-poster.jpg"
          alt="The season dial on a dark background, turning backward through the past year and then forward again. Orange arcs mark NFL seasons, a blue arc March Madness, and a short green arc the MLB Playoffs. Dashed stretches mark off-seasons, the sleeping MegaSquid mascot sits in the longest, and the date in the center counts back from September 29, 2026 to September 4, 2025."
          caption="The dial on megasquad.org, scrolled from today back to the first season it shows, and forward again."
        />

        <H
          eyebrow="How to read it"
          dek="Time runs clockwise around a spiral, one lap a year, starting at the top. The oldest days are on the outside, and the dial turns so the day it’s showing sits under the pointer."
        >
          One lap is one year
        </H>
        <P>
          Time runs clockwise from the pointer at the top, one full lap a
          year, and each lap sits a little inside the one before, so the
          oldest day is on the outside edge and today is nearer the middle.
          The dial holds up to the last 24 months, a little over two laps
          once it&rsquo;s full. MegaSquad&rsquo;s seasons only go back to September
          2025, so today it&rsquo;s about a lap and a half, and the last stretch of
          that&rsquo;s schedule still to be played. Anything that ages off the dial
          stays in the table underneath.
        </P>
        <P>
          The sports are color-coded: orange for football, blue for basketball,
          green for baseball. A faded stretch is a live season&rsquo;s schedule
          that hasn&rsquo;t been played yet, and dashes mean there was nothing
          to pick. The longest of those gaps, as long as it ran 30 days
          or more, gets a sleeping MegaSquid (our mascot).
        </P>
        <P>
          As it turns, the dial stops at the moments worth stopping at: the
          first day of each season, the last day of each finished one, the
          middle of every off-season of 30 days or more, and today. Each stop has a line of its own beside the
          dial. Scroll back far enough and it tells you{" "}
          <em>The Super Bowl closes NFL 2025 at 285 games</em>, or that the
          summer was <em>22 weeks with nothing to pick</em>. Every line is
          assembled from the season data rather than written one stop at a
          time. Live seasons come from my brother&rsquo;s API, and finished
          ones from a record copied out of it.
        </P>

        <H
          eyebrow="The detail I’d point to"
          dek="When the baseball playoffs started while football was still going, each live season got its own stop for today, and the ring learned to sit on that season’s lane."
        >
          Two seasons at once, two nows
        </H>
        <P>
          On September 29 the MLB Playoffs threw their first pitch while the
          NFL was in its third week. Two live seasons on the same day is the
          case a single pointer handles worst. There&rsquo;s only one today, and
          two different things are happening in it.
        </P>
        <P>
          Two seasons running at once are drawn on two lanes, side by side,
          so neither paints over the other. Every live season gets its own
          Now stop, both on the same day, and the ring under the pointer sits
          on the lane of whichever season the stop is about.
          Scroll from one Now to the other and the date in the middle
          doesn&rsquo;t change at all. Only the ring moves, from
          baseball&rsquo;s lane out to football&rsquo;s.
        </P>
        <Shot
          press={dialMlbLight}
          blueline={dialMlbDark}
          alt="The season dial turned to September 29, 2026. The ring under the pointer sits on the inner green lane of the MLB Playoffs, and the caption beside it reads: Now, MLB Playoffs 2026, Round 1. Next lock: Cubs at Padres."
          caption="September 29, 2026. The ring is on the MLB Playoffs’ lane."
        />
        <Shot
          press={dialNflLight}
          blueline={dialNflDark}
          alt="The same dial on the same day, one scroll later. The ring has moved out to the orange NFL lane, and the caption reads: Now, NFL 2026, Week 3. Still being played."
          caption="Same day, one stop later. Only the ring has moved, out to the NFL’s lane."
        />
        <P>
          Tapping a live season&rsquo;s arc takes you straight to its Now
          stop, which is the quick way between the two with a finger. Earlier
          and Later reach the same stops for anyone not tapping.
        </P>
        <P>
          Those pictures were taken on the playoffs&rsquo; first day, which is
          why baseball&rsquo;s played stretch is a single green dot. A season one day old is a line from a day to itself. That has
          no length and would draw nothing, so the dial draws it as a line of
          zero length with a round end, and a browser draws that as a dot.
        </P>

        <H
          eyebrow="Loading"
          dek="The page is built with the dial already turned to the newest stop, so when it comes to life in your browser there’s no jump and no flash of the wrong date."
        >
          It arrives already turned
        </H>
        <P>
          The server draws the whole dial, turned to the newest stop. When the
          page&rsquo;s JavaScript arrives and takes over, the dial is already
          exactly where the script would have put it, so nothing moves. There&rsquo;s
          no loading state because there&rsquo;s nothing left to load. The
          drawing came with the page.
        </P>

        <H
          eyebrow="Turning it"
          dek="Scrolling turns the dial by changing a handful of values on the drawing directly, rather than asking the page to rebuild the drawing sixty times a second."
        >
          Twenty-two writes a frame
        </H>
        <P>
          The obvious way to build this in React is to keep the current day in
          state and draw the dial from it. Every scroll would then re-render
          the drawing, up to sixty times a second, to change what&rsquo;s really
          just a rotation.
        </P>
        <P>
          So React draws the dial once and never draws it any differently.
          Scrolling writes to the drawing itself instead: a rotation on the
          group that holds the spiral, a rotation the other way on each month
          label and on the MegaSquid so they stay upright, the ring&rsquo;s height for its
          lane, and the date in the middle. Scroll events are gathered into at
          most one update per frame.
        </P>
        <P>
          I measured one frame of scrolling on the live site on September 29.
          It made 22 writes, 19 of them rotations, and added or removed
          nothing from a drawing of 64 elements. Both numbers grow with the
          data, since every month on the dial is another label to keep
          upright.
        </P>
        <P>
          The drawing itself never re-renders. Apart from a once-a-second
          clock tick, which lets the Now stop drop a game&rsquo;s name once it
          kicks off,
          React re-renders only the caption and the dial&rsquo;s label, and
          only when the nearest stop changes.
        </P>
        <Code>{`root.querySelector("[data-rotor]")
  ?.setAttribute("transform", turnTo(spiral, day));`}</Code>
        <P>
          Between stops it doesn&rsquo;t simply slide. Each stop holds still
          for the first and last 28% of the scroll between it and the next,
          and eases in between, so there&rsquo;s time to read one before the next
          arrives.
        </P>

        <H
          eyebrow="Scroll or buttons"
          dek="Whether scrolling turns the dial or the buttons do is settled by the page’s styles, and the script asks the layout which one it got, so the two can never disagree."
        >
          The stylesheet decides
        </H>
        <P>
          Scrolling only drives the dial where that makes sense: the script is
          running, the visitor hasn&rsquo;t asked for reduced motion, and the
          window is at least 600 pixels tall. There, the section grows by 60%
          of a screen for every stop after the first, and the dial stays pinned in place while
          you scroll through it. Everywhere else it sits in the page like a
          picture, and Earlier and Later turn it over 600 milliseconds, or
          straight away if you&rsquo;ve asked for less motion.
        </P>
        <P>
          That decision is made once, in CSS:
        </P>
        <Code>{`@media (scripting: enabled)
  and (prefers-reduced-motion: no-preference)
  and (min-height: 600px) { … }`}</Code>
        <P>
          The script needs the answer too. It keeps its own copy of the query,
          less the first clause, since a running script needs no telling that
          scripts are running, but it only listens to that copy for changes.
          To decide, it asks the layout: if the dial&rsquo;s stage is pinned,
          the page is in scrolling mode.
        </P>
        <P>
          That matters in a browser that doesn&rsquo;t understand{" "}
          <RInlineCode>scripting</RInlineCode>. It ignores the
          stylesheet&rsquo;s whole block, because one unknown part sinks the
          query, but it would still match the script&rsquo;s shorter copy, and
          a script trusting that copy would scroll a page laid out for
          buttons. Reading the layout means the script is reading the
          stylesheet&rsquo;s own answer. A test keeps the script&rsquo;s copy
          the same as the stylesheet&rsquo;s, less that first clause.
        </P>
        <Code>{`const isScrollDriven = (stage: HTMLElement | null) =>
  !!stage && getComputedStyle(stage).position === "sticky";`}</Code>

        <H
          eyebrow="For everyone"
          dek="People using screen readers, and anyone whose browser isn’t running scripts, get the same seasons as a plain table, and the dial only speaks when someone asks it to."
        >
          The table was there first
        </H>
        <P>
          A picture of a spiral isn&rsquo;t much use read aloud. So the real content
          of the section is still the table beneath it, which lists every
          season MegaSquad has run, newest first. Without JavaScript the dial
          is simply hidden, so nobody gets an empty box.
        </P>
        <P>
          The dial still says what it&rsquo;s showing, as its label:{" "}
          <em>Season dial, showing Apr 6, 2026: Michigan 69, UConn 63</em>. And
          a live region announces the new stop when you press Earlier or
          Later, or tap a season. It stays quiet while you scroll. A scroll
          passes through every stop on the dial, and announcing each one would
          turn a screen reader into a sports ticker.
        </P>
        <P>
          At either end, the button that can&rsquo;t go any further is dimmed
          and marked unavailable for screen readers, but it isn&rsquo;t
          actually disabled. A disabled button drops keyboard focus to the top
          of the page. In scrolling mode the caption reaches the last stop
          halfway through the scroll to it, so the button you pressed to get there
          would go disabled under your pointer.
        </P>

        <H
          eyebrow="Go turn it"
          dek="The dial is drawn fresh from the season data, so today’s stops and lanes move as seasons start and end, and what you find there won’t match these pictures for long."
        >
          It will look different when you get there
        </H>
        <P>
          Everything here was captured on September 29, 2026, the day the
          baseball playoffs began. A day later the green dot is a line, and
          before long there will be a stop on the dial that isn&rsquo;t in
          these pictures. The page is rebuilt in the background, no more
          than once every five minutes and only when someone visits, and the
          dial comes with it.
        </P>
        <P>
          <RLink
            href="https://megasquad.org"
            external
            underline="always"
            className="text-[length:inherit] leading-[inherit]"
          >
            megasquad.org
            <span className="sr-only"> (opens in a new tab)</span>
          </RLink>
          , home page, scroll down past the ticket. Turn it back to the first
          season, then tap a live one and watch the ring change lanes.
        </P>
      </>
    ),
  },
  {
    slug: "a-rule-correctly-applied-in-the-wrong-place",
    title: "A rule, correctly applied, in the wrong place",
    dek: "I investigated a scoring tool and wrote a nine-part plan to rebuild it, every claim checked against the code. Four of its points still turned out wrong, each correct on its own.",
    date: "2026-10-05",
    tags: ["Specification", "Accessibility", "API design"],
    body: (
      <>
        <P>
          Inner Squad is the tool my brother and I use to load games, score them
          and settle seasons for MegaSquad, our pick&rsquo;em site. Settling a
          season finalizes its standings and emails a recap to the people who
          played. Two
          people use the tool, and it writes to a backend that settles real
          standings, so a silent wrong write is about the worst thing it can do.
        </P>
        <P>
          In September I rebuilt it. I started by investigating: the old code,
          the live data, and the API it talks to. Then I wrote up a plan in nine
          parts, each saying what to build, what to measure, what not to touch,
          and what the code and data would look like when it got there. Every
          claim in the plan was checked against the code or the running app.
        </P>
        <P>
          I expected any mistakes to show up in the code. Instead, four of the
          plan&rsquo;s points turned out wrong, even though each looked correct on
          its own. None was a false fact, which is why checking didn&rsquo;t
          catch them. Each was true about one thing and applied to another.
        </P>

        <H
          eyebrow="The rule"
          dek="A good accessibility rule says anything you can tap should be at least 44 pixels square. Applied to every box on the screen, it made room for boxes that never hold anything, and squeezed a team’s name until it no longer fit."
        >
          Forty-four pixels for a box that&rsquo;s always empty
        </H>
        <P>
          The plan set a floor for phones: every interactive target at least
          44 by 44 pixels. That&rsquo;s a good rule, because a fingertip needs
          room. The plan&rsquo;s part on phones measured the tool at 375 pixels wide
          against it, and none of its controls passed. The smallest it found
          were the seed boxes, 24 by 21 pixels.
        </P>
        <P>
          A seed is a tournament ranking, the number beside a team in a bracket.
          The tool had drawn two seed boxes on every game since March 2026,
          whatever the sport. On a desktop they cost almost nothing, which is
          why nobody had questioned them. The phone work grew every target to
          44 pixels, correctly, and that included them.
        </P>
        <P>
          Checked later, across every cached week of 2025 and 2026, the split
          was total. 63 of 63 college tournament games carried a seed, and so
          did 56 of 56 NBA playoff games. 0 of 557 NFL games did.
        </P>
        <P>
          So on an NFL week at phone width, each team&rsquo;s line spent 44 of
          the screen&rsquo;s 375 pixels, about 12%, on a box that could never
          hold a value. Add the 6-pixel gap beside it, and all of that came out
          of the team name. Its field was 177 pixels wide, and &ldquo;New
          England Patriots&rdquo; needs about 179. The notes from that phone
          work had already recorded that clipped name as a separate defect, not
          yet fixed. It was the same defect.
        </P>
        <Shot
          press={seedsBeforeLight}
          blueline={seedsBeforeDark}
          alt="An NFL score card on a phone, Pittsburgh Steelers at New England Patriots. Each team's line starts with an empty seed box marked with a dash, and 'New England Patriots' is cut off at its last letter."
          caption="Before: two seed boxes on a game that can't have seeds"
          frame="phone"
        />
        <Code>{`NFL week at 375px        before    after
seed fields on screen    32        0
team-name field          177px     229px
"New England Patriots"   clipped   fits`}</Code>
        <P>
          The fix was a question the rule never asked: does this week use seeds
          at all? Seed boxes are now drawn only on weeks that do. The 44-pixel
          floor still holds for everything that&rsquo;s drawn. It was right about
          how big a target should be. It said nothing about whether the target
          should be there.
        </P>
        <Shot
          press={seedsAfterLight}
          blueline={seedsAfterDark}
          alt="The same card after the fix: no seed boxes, and 'New England Patriots' fits on its line in full."
          caption="After: no seed boxes, and the whole name"
          frame="phone"
        />

        <H
          eyebrow="The count"
          dek="After the fix, every control on the page passed the size rule. That was true of the page with nothing opened on top of it. The pop-up windows had a smaller close button the whole time."
        >
          186 of 186, with nothing open
        </H>
        <P>
          The phone work ended on a clean result. Every control met the
          44-pixel floor at phone widths: 186 of 186, and 197 of 197 with the
          Add Game form open. Both numbers were measured, and both were true.
        </P>
        <P>
          Neither was measured with a dialog open. The close button on the
          dialog from my component library measured 20 by 16 pixels, the
          smallest control in the tool. The dialogs for the current week had
          carried it since the part before. The next part added dialogs that
          send email to a league, with the same button, and that part is the
          one that found it. The app got a local fix the same day, and the
          library fixed it for every app in version 4.12.0.
        </P>
        <P>
          &ldquo;186 of 186&rdquo; was true of a set nobody had named: the page
          with nothing opened on it. The rule said every target. Neither the
          rule nor the count said in which state.
        </P>

        <H
          eyebrow="The field"
          dek="The plan said to tell five pairs of same-named leagues apart using a field the API had just added for that purpose. The field worked exactly as designed. These pairs differed in a way it doesn’t measure."
        >
          The right field for a different kind of pair
        </H>
        <P>
          On MegaSquad, a squad is a group of friends, and one squad can run
          several leagues. The tool&rsquo;s league list held five pairs of
          leagues with identical names. The plan said to tell them apart with{" "}
          <RInlineCode>squad_name</RInlineCode>, a field my brother had just
          added to the API for exactly that job. I had checked the pairs: same
          name, same sport, different IDs.
        </P>
        <P>
          I hadn&rsquo;t checked the season. In the development data, every
          pair had one squad name and two seasons. They weren&rsquo;t duplicates
          at all. Each was a 2025 league beside the same league started again
          for 2026, in the same squad.{" "}
          <RInlineCode>squad_name</RInlineCode> separates leagues that belong to
          different squads, so within every pair it was identical. Reading the
          data before following the plan is what caught it. The season is now
          on every row, and within a pair the newer league sorts first.
        </P>
        <P>
          The field still earns its place, at a different job. Three leagues
          sit in a squad with a different name, and those three show it. It
          groups leagues. It doesn&rsquo;t tell a pair apart.
        </P>

        <H
          eyebrow="The verb"
          dek="The plan described one action as settling a league’s season and asked for it on each league. By design, the action settles every league in that sport and season, not just the one on screen."
        >
          Ending a season ends it for everyone
        </H>
        <P>
          The plan&rsquo;s list of routes described{" "}
          <RInlineCode>POST /admin/seasons/end</RInlineCode> as &ldquo;settle a
          league&rsquo;s season&rdquo;, and its part on ending seasons asked
          for it as an action on each league&rsquo;s row.
        </P>
        <P>
          The endpoint takes a sport and a season, not a league, and settles
          every league that matches. A dry run, which reports what would be
          settled without settling anything, showed the difference against the
          development data. For NFL 2025, the account running the tool could
          see 5 leagues, and the dry run found 8. A button on one league&rsquo;s
          row would have run against all eight, three of them leagues the tool
          could never have listed, and emailed their players.
        </P>
        <P>
          The menu on each row now speaks for the whole scope, not the row. It
          reads &ldquo;End the season for NFL 2025&rdquo;, the dialog opens with
          the same sentence, and the dry run has to happen before anything is
          sent.
        </P>

        <H
          eyebrow="The one it got right"
          dek="One question looked like a matter of taste: whether creating leagues belongs in the admin tool. The API had already answered it, in who it lets create one."
        >
          The permission model had already decided
        </H>
        <P>
          The plan got one scoping call right, and how it got it is the part
          worth stealing. Inner Squad is an admin tool, and adding a league
          sounds like admin work. The old tool even had code for it.
        </P>
        <P>
          The API said otherwise. Creating a league needed a squad, and the
          permission check was that you were a member of that squad. It never
          asked whether you were a site admin. So creating a league is something
          any member does, and it belongs in MegaSquad, where the members are.
          The plan drew the tool&rsquo;s boundary along the API&rsquo;s
          permission boundary and left league creation out.
        </P>
        <P>
          That settled the question by reading instead of by taste. It&rsquo;s
          the other four in reverse: the answer to &ldquo;where does this
          apply?&rdquo; was already written down, and this time it was read
          before the plan was written.
        </P>

        <H
          eyebrow="What changed"
          dek="Every one of these was a true statement missing the half that said where it applied. The fix is to write that half down, and to check it against the data rather than the description."
        >
          Name the set
        </H>
        <P>
          Look back over the four and none started from a false fact. Each was
          true about something, and left out what. &ldquo;At least 44
          pixels&rdquo; didn&rsquo;t say &ldquo;for boxes that can hold a
          value&rdquo;. &ldquo;186 of 186&rdquo; didn&rsquo;t say &ldquo;with
          nothing open&rdquo;. &ldquo;Tell the pairs apart&rdquo; didn&rsquo;t
          say how they differed. &ldquo;Settle a league&rdquo; described the
          button, not what the endpoint does.
        </P>
        <RPullquote cite="The part worth keeping" colorScheme="amber">
          Every claim had been checked. What each claim was about had not.
        </RPullquote>
        <P>
          So the habit worth having is to write the scope as part of the rule.
          A size floor names what it applies to. A count names what was open
          when it was taken. A field&rsquo;s purpose comes from the data it
          holds, not the note that announced it, and an action&rsquo;s reach
          comes from the code that handles it, not the line that lists it.
        </P>
        <P>
          Each fix was small once the scope was named. The Patriots fit on a
          phone, every league row shows its season, and ending a season names
          NFL 2025 before anything is sent. None of that came from following
          the rules more carefully. It came from asking each rule what it was
          about.
        </P>
      </>
    ),
  },
  {
    slug: "every-song-has-a-sky",
    title: "Every song has a sky",
    dek: "Retrospect puts your whole Last.fm history under the real sky: the planets, the Moon, NASA’s storms and eclipses. Then it tells you, honestly, whether any of it moved you.",
    date: "2026-10-27",
    tags: ["Product", "Data visualization", "Statistics"],
    body: (
      <>
        <P>
          <Link
            href="/work/retrospect"
            className="text-ink underline decoration-rule underline-offset-2 transition-colors hover:decoration-spot"
          >
            Retrospect
          </Link>{" "}
          reads your Last.fm history, every song you&rsquo;ve ever scrobbled,
          and lines each one up with the real sky at the minute you played it.
          Where the planets were, what the Moon was doing, whether NASA logged
          a solar storm or a flare that night, how close the nearest asteroid
          came, and what NASA photographed that day. Then it asks twelve
          questions astrology&rsquo;s folklore likes to answer for you, and
          checks them against your own listening.
        </P>
        <P>
          Astrology has a lot of moving parts, and most apps about it assume
          you already know what they all mean. Retrospect is built for both
          kinds of visitor at once. If you know what Venus in detriment means,
          the dignities, the stations and a note for practitioners are all
          there. If you just want to see the sky the night you first heard
          your favorite song, everything reads as a plain sentence, and terms
          like Kp or lunar distance explain themselves when you tap them.
        </P>

        <H
          eyebrow="The first visit"
          dek="Before any chart, the first visit tells a history as a short story: how big it is against the sky, its wildest night, its strangest song, and then the answers."
        >
          Seventeen years under the sky
        </H>
        <P>
          Mine opens with the numbers: 502,865 plays across seventeen years,
          217 times Venus changed sign, 202 solar storms, and 5,115 close
          passes by asteroids, each nearer than about four times the
          Moon&rsquo;s distance.
        </P>
        <Shot
          press={rsRevealYears}
          alt="The first screen of Retrospect's reveal on a phone, for the account squareses: 'Seventeen years under the sky.' above 502,865 plays, 217 times Venus changed sign, 202 solar storms, and 5,115 asteroid flybys closer than about 4 lunar distances, beside a faint wheel of tonight's sky."
          caption="My history, before a single chart"
          frame="phone"
        />

        <H
          eyebrow="The sky of a song"
          dek="Tap any song to see the sky at the exact minute you first played it: the planets, the Moon, the space weather, and NASA’s own photos from that day."
        >
          The minute you first heard it
        </H>
        <P>
          The landing page has a sample listener, made up but set against the
          real sky, so you can try everything before typing a username. They
          first played Good Luck, Babe! by Chappell Roan at 10:22 p.m. CDT on
          Friday, May 10, 2024. Tap the song and its sheet opens on NASA&rsquo;s
          photo of Earth that day and a picture of the Sun that evening. Under
          them is the wheel at that minute, with Venus, Mars and the Moon all
          ringed in gold, because each was in a sign it rules. The Moon had
          moved into Cancer, its home sign, at 10:12 p.m., ten minutes before
          the first play.
        </P>
        <Shot
          press={rsSongSky}
          alt="The sample listener's sheet for Good Luck, Babe! on a phone: 'Chappell Roan · pop', 'First played 10:22 p.m. CDT, Fri May 10, 2024', and a zodiac wheel with Mars, Venus and the Moon ringed in gold for at home. Below it, 'The night of May 10': a waxing crescent Moon, 11% lit, in Gemini, and space weather of Kp 9, a G5 storm, the top of the scale."
          caption="Good Luck, Babe!, first played during the strongest storm in about 20 years"
          frame="phone"
        />
        <P>
          Below the wheel is the night itself: a waxing crescent Moon, 11% lit;
          a G5 geomagnetic storm, the top of NOAA&rsquo;s scale; an X5.8 solar
          flare; and a small asteroid passing at one and a half times the
          Moon&rsquo;s distance. Then one more line: &ldquo;You&rsquo;ve
          played it 142 times since.&rdquo;
        </P>

        <H
          eyebrow="Wild nights"
          dek="Retrospect goes looking for the biggest nights in a history, the eclipses, the strongest storms and the asteroids that came closer than the Moon, and shows what was played on each."
        >
          Eclipses, storms and close calls
        </H>
        <P>
          Every history gets a row of its wildest nights. The sample
          listener&rsquo;s include that same May 10, which NOAA called the
          strongest storm since the Halloween storms of 2003. Mine is mostly
          eclipses. On the total solar eclipse of April 8, 2024, I played 80
          songs, exactly a usual Monday. On the total lunar eclipse of May 15,
          2022, I played 174, on a Sunday when I usually play 66.
        </P>
        <Shot
          press={rsStormNight}
          alt="The sample listener's sheet for Friday, May 10, 2024, on a phone: the headline 'The strongest geomagnetic storm in about 20 years', the line 'G5, the top of NOAA's scale. NOAA called it the strongest since the Halloween storms of 2003.', and NASA's photo of Earth from DSCOVR at 11:34 a.m. CDT that day."
          caption="A wild night opens on what made it wild"
          frame="phone"
        />

        <H
          eyebrow="Every night"
          dek="A calendar of a whole history where each night is a door with that night’s real Moon on it. Filters light up every storm, eclipse, full moon or genre night ever listened through."
        >
          A door for every night
        </H>
        <P>
          The Every night view is a calendar of your whole listening history,
          newest first. Each night is a door with that night&rsquo;s real Moon
          on it, and a night busier than usual for its weekday glows brighter. A
          strip across the top charts the whole history at once.
        </P>
        <P>
          Then there are the filters. Light up storm nights, X-flare nights,
          eclipses, full or new moons, asteroids closer than the Moon,
          fireballs, first plays and a few more, and every matching door
          glows. My history
          has 244 storm nights, 208 full moons and 567 fireball nights. Genres
          light up too, and they combine with the sky: I have 95 full-moon
          nights with at least three folk plays in them.
        </P>
        <Shot
          press={rsStormCalendar}
          alt="The Every night calendar for squareses with the Storm nights filter on, showing May 2024. Five doors are lit: the 2nd, 10th, 12th, 15th and 17th, each with its Moon phase. A strip across the top charts lit nights over the years, and a panel at the bottom reads '244 storm nights you listened on' and 'Coincidence or pattern? Question 7, on solar storms, has the answer.', with buttons for a random lit door and Clear."
          caption="May 2024 with the storm nights lit. The 10th was the big one."
        />
        <P>
          Each filter opens a panel that says what the lit nights mean and what
          they don&rsquo;t. For storms, it points to question 7, which tests
          whether storms change how late you listen. For folk under a full
          moon, it says the thing the whole app is built on: &ldquo;Facts, not
          proof. Retrospect doesn&rsquo;t test genres against the sky: with a
          dozen genres and a dozen skies, chance alone would hand you several
          &lsquo;patterns&rsquo;.&rdquo;
        </P>

        <H
          eyebrow="Sky"
          dek="The Sky view is an orrery: tonight’s planets where they really are, songs as stars around the edge, and a dial that turns the whole sky back through every night of a history."
        >
          Every year on one wheel
        </H>
        <P>
          The Sky view is a zodiac wheel with the planets where they really
          are tonight.
          A colored ring marks a planet that&rsquo;s at home, exalted, in
          detriment or in fall, which is astrology&rsquo;s way of saying how
          comfortable it is in that sign, and you can tap any planet for more.
          A dozen of your songs sit outside the signs as stars, each where the
          Sun was when you first played it.
        </P>
        <P>
          Under the wheel is a dial that runs through every night of your
          history. Drag it, or press the Play your years button and watch the
          whole sky turn from your first night to tonight.
        </P>
        <Clip
          src="/video/retrospect-years.mp4"
          poster="/video/retrospect-years-poster.jpg"
          alt="Retrospect's Sky view for squareses, playing through the years. The planets slide around a zodiac wheel ringed with gold stars, song titles surface along the rim, and under the wheel the date jumps back from tonight to October 6, 2009, the first night of the history, then counts up to October 27, 2026 while a gold handle sweeps along a chart of plays by year."
          caption="Play your years: seventeen years of sky in fifteen seconds"
        />
        <P>
          The Jump to a wild night button moves the dial to the next one. From
          tonight it wraps around to my first, the night of January 14, 2010,
          when an annular solar eclipse peaked just after 1 a.m. my time. The
          Sun and the Moon sit together on the wheel, and I played 104 songs
          on a night when a usual Thursday is 76.
        </P>
        <Shot
          press={rsEclipseWheel}
          alt="The Sky view's wheel on Thursday, January 14, 2010, with the Sun and the Moon side by side in Capricorn, gold stars around the rim, and below it '104 plays, annular solar eclipse' above the dial's chart of plays from 2010 to 2026."
          caption="The night of January 14, 2010: an annular eclipse, so the Sun and Moon share a spot"
        />
        <P>
          Add your birth date and time, and a place if you like, and the same
          wheel shows your birth chart. It&rsquo;s worked out in your browser,
          and nothing about your birth is sent anywhere.
        </P>

        <H
          eyebrow="Tonight"
          dek="The home page is tonight’s real sky, the conditions from the twelve questions that are true right now, and what a listener’s plays did the last times the sky looked like this."
        >
          What&rsquo;s overhead tonight
        </H>
        <P>
          The Tonight view is the home page. It shows the sky right now, and for
          each of the twelve questions whose sky is overhead, how your listening
          went the times before. As I write this, Mercury and Venus are both
          retrograde until November 13. While Mercury was retrograde, a 1%
          bigger share of my plays were old favorites, which could easily be
          chance.
        </P>
        <Shot
          press={rsTonightNow}
          alt="Retrospect's Tonight view for squareses on a phone: 'Tuesday night, Oct 27', the sky right now at 6:37 p.m. CDT drawn as a zodiac wheel, then 'Tonight, for you' with rows for Mercury retrograde until Nov 13, answered No, and Venus retrograde until Nov 13, answered Not clearly, each with a sentence about old favorites."
          caption="Tonight on my account, Tuesday, October 27"
          frame="phone"
        />
        <P>
          Further down, a list called Coming up in your sky shows what&rsquo;s
          next: the Moon entering Cancer on October 29, Venus and Mars coming
          into harmony on November 5, a new moon on November 9. Each one has a
          Show on the wheel button that turns the wheel forward to that moment.
          For the practitioners, there&rsquo;s a panel with all seven planets
          and a note written for them.
        </P>

        <H
          eyebrow="Twelve questions"
          dek="Twelve questions from astrology’s folklore, the same for everyone, each answered from your own listening in a plain sentence. For most people, most of the answers are no."
        >
          Does the sky move you?
        </H>
        <P>
          Folklore says a full moon keeps people up, Mercury retrograde brings
          the past back around, and solar storms leave people wired. Retrospect
          turns twelve claims like these into questions it can check against
          your plays. Does a full moon change how late you listen? Does
          Mercury retrograde change how often you go back to old favorites?
          The lore sits under each question, and it&rsquo;s always labeled as
          lore.
        </P>
        <P>
          Every answer is Yes, Maybe, Not clearly, No or Too early, with a
          sentence saying what happened and a bar showing how easily chance
          could explain it. The sample listener&rsquo;s storm answer is Not
          clearly: on storm nights, a 10% bigger share of their plays came
          after midnight, which could be chance. Mine come back zero Yes, two
          Maybe, three Not clearly and seven No.
        </P>
        <Shot
          press={rsQuestion}
          alt="Question 7 of 12 for the sample listener on a phone: 'Do solar storms change how late you listen?', the folklore beneath it in italics, then a card reading 'Not clearly' with the sentence 'On storm nights, a 10% bigger share of your plays came after midnight, which could be chance.' and a bar filled to 'Could be chance'. Below the card: 'If solar storms move you at all, it's likely somewhere between an 8% smaller and a 30% bigger share.'"
          caption="An answer, a sentence, and how much chance could explain"
          frame="phone"
        />

        <H
          eyebrow="How it stays honest"
          dek="Retrospect can say anything true about the sky on a date. Only the twelve questions may say the sky changed your listening, and a test with a thousand made-up listeners keeps them honest."
        >
          Facts are free, claims are earned
        </H>
        <P>
          All of that rests on one rule for every sentence in the app. A fact
          about the sky on a date is free. &ldquo;During the strongest
          geomagnetic storm in about 20 years&rdquo; is true, and it says
          nothing about cause, so Retrospect can show as many facts as it
          likes. A claim that the sky changed your listening has to be earned,
          and only the twelve questions can earn one. That&rsquo;s why the
          storm calendar points to question 7 instead of saying the storm kept
          you up.
        </P>
        <P>
          The limit of twelve is deliberate. Ask a sky that does nothing enough
          questions, and chance will hand you a few yeses anyway. So the repo
          tests the answers on a thousand made-up listeners whose plays ignore
          the sky completely, and counts how many get a Yes. On today&rsquo;s
          code it&rsquo;s 71, and the check fails if it ever goes above 130.
          Without the correction for asking twelve questions at once, 385 of
          them would have found something. A second test plants a
          full-moon habit in a made-up history and makes sure Retrospect finds
          it.
        </P>
        <P>
          A question also needs six separate events before it answers at
          all. The sample listener has lived through one
          Mars retrograde, and played 22% more during it, which sounds like a
          lot until the next line says an ordinary stretch that long swings by
          up to about 30%.
        </P>
        <Shot
          press={rsTooEarly}
          alt="Question 12 of 12 for the sample listener, on a phone: 'Does Mars retrograde change how much you listen?', the lore it tests, and 'Too early. 1 of the 6 retrogrades a verdict needs.' Below that, 'Dec 6, 2024 to Feb 23, 2025: 22% more listening.', then 'At an ordinary time, a stretch this long usually swings how much you listen by up to about 30% either way, so one retrograde can't show a pattern.'"
          caption="One retrograde, and how much an ordinary stretch swings"
          frame="phone"
        />
        <P>
          The wording is tested too. Every sentence the answers can produce is
          checked for words that suggest a mechanism, like &ldquo;energy&rdquo;
          and &ldquo;vibrations&rdquo;, and for sentences that open like
          advice. The rest of the app&rsquo;s copy is checked for words like
          &ldquo;caused&rdquo; and &ldquo;made you&rdquo;. For anyone checking
          the math: each question is a circular rotation test over 2,000
          rotations, and a Yes has to pass Benjamini-Hochberg at a 10% false discovery rate and have p
          under 0.05 on its own.{" "}
          <Link
            href="/work/retrospect"
            className="text-ink underline decoration-rule underline-offset-2 transition-colors hover:decoration-spot"
          >
            The case study
          </Link>{" "}
          has the rest.
        </P>

        <H
          eyebrow="Bring a friend"
          dek="Two listeners can line up their answers to the same twelve questions, and every sheet has a link of its own, so a song’s sky or one wild night can be sent straight to someone."
        >
          Compare with a friend
        </H>
        <P>
          Put in a friend&rsquo;s username and the Compare view lines your
          answers up with theirs. It never names a winner, since results that
          are mostly chance shouldn&rsquo;t rank anybody. Every sheet has its
          own address, so a link to a song&rsquo;s sky or a single night opens
          right on it, and a link dropped in a chat unfolds into a card drawn
          from the same stored answers.
        </P>
        <P>
          The first sync of a big history takes a few minutes, because Last.fm
          hands it over a page at a time. The wait is a small solar system
          where every planet is a year of your history, and since October 26 a
          screen reader hears the count as it climbs.
        </P>

        <H
          eyebrow="Try it"
          dek="The sample listener on the landing page shows everything without a username. After that, put in your own and see what the sky was doing for you."
        >
          Read your own sky
        </H>
        <P>
          On{" "}
          <RLink
            href="https://retrospect-seven.vercel.app"
            external
            underline="always"
            className="text-[length:inherit] leading-[inherit]"
          >
            retrospect-seven.vercel.app
            <span className="sr-only"> (opens in a new tab)</span>
          </RLink>
          , tap the sample&rsquo;s May 10 storm night and the song played under
          it, then put in your own username.
        </P>
        <P>
          Most of your answers will probably come back no. The sky on the night
          you first heard your favorite song is still worth the look.
        </P>
      </>
    ),
  },
  {
    slug: "the-box-fit-what-was-in-it-didnt",
    title: "The box fit. What was in it didn’t.",
    dek: "A one-class fix in Roster came with a check proven to catch the bug. It passed on a Mac, failed on Linux by what looked like rounding, and was measuring the wrong thing.",
    date: "2026-12-10",
    tags: ["Testing", "CSS", "Design systems"],
    body: (
      <>
        <P>
          Roster&rsquo;s <RInlineCode>Disclosure</RInlineCode> is a button that
          opens a panel: a title on the left, a chevron on the right. Version
          5.31.0 changed one class on it, so a long title shrinks to fit its
          row instead of shoving the chevron out of the button.
        </P>
        <P>
          The change shipped with a check written to prove it, and the check
          was proven too: run against the old code, it failed, the way it
          should. It still let through the regression it was written to catch,
          everywhere but one browser on one platform. This is how.
        </P>

        <H
          eyebrow="The fix"
          dek="A title in a narrow row kept its full width and pushed the arrow at the end of the button out of the button. One class let the title shrink instead."
        >
          One class on the title
        </H>
        <P>
          The title and the chevron share a flex row. A flex item won&rsquo;t
          shrink below the width of its content unless it&rsquo;s told it can,
          so a long title kept its full width, ran under the chevron and pushed
          it past the edge of the button. Roster&rsquo;s release notes measure
          it at 10.7px past, at 320px wide.
        </P>
        <Code>{`<span className="rst:min-w-0 rst:flex-1 rst:text-left rst:text-inherit">{title}</span>`}</Code>
        <P>
          <RInlineCode>min-w-0</RInlineCode> lets the title shrink to the row.
          A title that truncates now ends before the chevron, and a title that
          fits stays exactly where it was.
        </P>

        <H
          eyebrow="The twin"
          dek="Roster’s fixes for layout that breaks on small screens ship with a check, and that check is also run against the old code, where it has to fail. A check that passes either way can’t see the bug."
        >
          A check that has to fail first
        </H>
        <P>
          Each of Roster&rsquo;s reflow fixes, for layout that breaks at narrow
          widths or large text, carries a twin: the same check, run again
          with the old CSS put back by a stylesheet. The check must pass on the
          fix and fail on its twin. One that passes both ways is measuring
          something the bug doesn&rsquo;t touch, and the twin is how that shows.
        </P>
        <P>
          Disclosure got two. The first sets a long name that truncates, with
          a record after it, at 320px and 200% text and at 375px and 100%, and
          asks whether the title ends before the chevron with nothing scrolling
          sideways. The second renders every Disclosure story at ten sizes, 320
          to 1,280px wide at 100% and 200% text. Wherever the old title fit, it
          compares every box and every line of words between old and new, to
          0.05px, and nothing may move. Where the old title didn&rsquo;t fit
          there was nothing to compare, and on a Mac that was one story at
          100% text: Outline, at 320px. The check pinned it as the known
          misfit.
        </P>
        <P>
          Both passed on a Mac, and both twins failed. By the standard the
          checks were written to, the fix was proven.
        </P>

        <H
          eyebrow="The disagreement"
          dek="On the Linux machines that run the tests online, one example moved 14 pixels in a place where the old title had fit with room to spare. It looked like a measuring glitch. It wasn’t."
        >
          Fourteen pixels where nothing should move
        </H>
        <P>
          The same checks run in CI on Linux, whose fonts set the same words a
          little narrower, and both failed there. The first was a small thing:
          the old page scrolled sideways at one of its two sizes, not both, and
          its twin was loosened to say so. The second mattered. In Chromium,
          Outline&rsquo;s old title fit at 320px, where on a Mac it hadn&rsquo;t,
          so the pinned misfit was missing. With the pin taken out, the story
          was compared like any other, and something in it moved.
        </P>
        <P>
          Fit by how much? The check allowed 0.05px of slack, so the first
          reading was a rounding edge. An old title over by less than that
          would count as fitting, and the fix would then move it, correctly.
          The slack came out, and the log was made to print the figure. The
          next run printed it:
        </P>
        <Code>{`320 100% Outline (moved 14.110000000000014px; main's -2.89px over)`}</Code>
        <P>
          The old title hadn&rsquo;t been over at all. By the check&rsquo;s
          measure it fit with 2.89px to spare, and the fix still moved
          something in it by 14.11px. No rounding does that.
        </P>

        <H
          eyebrow="The measure"
          dek="The check measured the box around the title, not what the title showed. The box shrank. A label inside it couldn’t, so it slid under the arrow, and the check passed."
        >
          What the box hid
        </H>
        <P>
          Outline&rsquo;s title isn&rsquo;t plain text. It&rsquo;s a name and a{" "}
          <RInlineCode>Badge</RInlineCode> side by side, and neither can get
          narrower than its content. Through 5.30.0, that title held its width
          and pushed the chevron right, into the button&rsquo;s 16px of
          padding. The check compared the chevron with the button&rsquo;s outer
          edge, which it hadn&rsquo;t reached, so the title read as fitting
          with 2.89px to spare. Measured from where the chevron belongs, it had
          been pushed 14.11px: 16px of padding and a 1px border, less those
          2.89.
        </P>
        <P>
          With <RInlineCode>min-w-0</RInlineCode>, the title&rsquo;s box shrank
          to the row and the chevron went back to its place. The Badge
          didn&rsquo;t shrink with the box. It ran 14.11px out of it, past the
          chevron&rsquo;s 8px margin and under the chevron. On the old code the
          Badge had pushed the chevron; on the new one it sat beneath it. The
          14.11px the check logged was the chevron moving back, and what it
          moved back over was the regression the check existed to catch.
        </P>
        <DisclosureTitleDemo />
        <P>
          Everywhere else it stayed hidden. On a Mac the old chevron went
          10.7px past the button, and in Linux&rsquo;s WebKit the old title was
          3.67px over, so in both the story was never compared. Once the pin
          came out, the check judged a misfit by a second rule: does the new
          title end before its chevron? The title&rsquo;s box did. The Badge
          running out of the box wasn&rsquo;t part of the question. Linux&rsquo;s fonts
          landed Chromium&rsquo;s old title in the one narrow band where it
          read as fitting, and that is the only reason the check had a before
          and after to compare.
        </P>
        <P>
          The twins had failed as designed, because the old code broke the way
          the check pictured it: a long title running past the button. A title
          that can&rsquo;t shrink breaks the same row a different way, and the
          twin had nothing to say about it.
        </P>

        <H
          eyebrow="The fix to the fix"
          dek="The check now looks at every piece of the title and at where the arrow belongs, and Roster tells anyone building a title from pieces that can’t shrink to let it wrap."
        >
          Measure what shows
        </H>
        <P>
          The check now reads everything the title shows: every box and every
          line of words inside it, each cut where a box around it clips. A
          truncated name is read where it&rsquo;s cut, and a Badge is read where
          it ends, however narrow the box around it. The chevron is placed from
          layout and compared with the button&rsquo;s content edge, not its
          outer one. A rigid title running under the chevron now fails on any
          platform.
        </P>
        <P>
          The component&rsquo;s half is a rule rather than a class. A title
          built from pieces that can&rsquo;t shrink should wrap: give its row{" "}
          <RInlineCode>flex-wrap</RInlineCode>, and in a narrow row the last
          piece drops under the first. A row that fits is unchanged. Roster&rsquo;s
          README says so under &ldquo;Disclosure&rsquo;s title&rdquo;, the
          Outline story wraps, and the 5.31.0 release notes open with it,
          because any app with a name and a Badge in a title takes the change.
        </P>
        <P>
          The final run read 56 pairs of story and size in each engine, where
          the old title fit, and found nothing moved.
        </P>

        <H
          eyebrow="What it proves"
          dek="A check only proves what it measures. ‘The box fits’ and ‘everything in the box fits’ are different claims, and a twin only proves the check catches the failure someone pictured."
        >
          A twin proves the bug you pictured
        </H>
        <P>
          The twin did its job. It proved the check could see a long title
          running past the button, the bug the fix was written for. It
          couldn&rsquo;t prove the check would see another way to break the
          same row, because that way wasn&rsquo;t in the twin.
        </P>
        <RPullquote cite="The part worth keeping" colorScheme="amber">
          &ldquo;The box fits&rdquo; and &ldquo;what&rsquo;s in the box
          fits&rdquo; are different claims. The check had made the first.
        </RPullquote>
        <P>
          So before trusting a measurement, ask what it would read if the thing
          it measures were fine and the thing inside it weren&rsquo;t: here, a
          box that fits around content that doesn&rsquo;t. And when a result is
          off by a figure that rounding can&rsquo;t explain, print the figure.
          The 2.89px only exists because the log was made to say it.
        </P>
      </>
    ),
  },
];

export function getPost(slug: string) {
  return posts.find((post) => post.slug === slug);
}

/** Newest first, which is the only order an index like this should use. */
export const postsByDate = [...posts].sort((a, b) => b.date.localeCompare(a.date));

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

/** "August 14, 2026". */
export function formatPostDate(date: string): string {
  const [y, m, d] = date.split("-").map(Number);
  return `${MONTHS[m - 1]} ${d}, ${y}`;
}
