# blakeb.dev

Portfolio for Blake Ball, built with **Next.js 16**, **React 19**, **Tailwind
CSS v4**, and [`@blakesteve/roster`](https://www.npmjs.com/package/@blakesteve/roster) —
the component library it also happens to be a case study about.

The organizing rule: **anything the site asserts, it should be able to prove.**
Component counts, token values, and Game Verdict's figures are read from their
sources at build time rather than typed. If a number appears without a source,
that is a bug.

## Getting started

```bash
npm install
npm run dev
```

The dev server prefers port 3003. `NEXT_PUBLIC_STORYBOOK_URL` overrides where
Storybook links point; `lib/storybook.ts` falls back to the deployed URL, so
nothing has to be configured for the links to work. Set it to an empty string to
switch them off deliberately.

## Two production states

The site has one design in two inks, named after the stages of a print job.

| | Press sheet | Blueline proof |
|---|---|---|
| Role | light | dark |
| Paper | `#e7e8e3` | `#0a0c11` |
| Spot | process magenta | blueprint cyan |
| Spot, as text | `#b10159` | the spot itself |

**Text inks.** A color that marks the page isn't always one that reads as small text
on it. The spot, `#d6006d`, is 4.18:1 on the press sheet's paper, and 3.54:1 on
`RCta`'s own 10% wash. So text takes `--spot-ink`, the same OKLCH hue taken darker
until it reads (5.65 on the paper, 4.78 on the wash), and rules, tabs, swatches and
the registration mark keep the spot. `--second` has a `--second-ink` the same way.
Each project's world (`projects.ts`) carries a `pressInk` and a `bluelineInk` beside
its two colors, for every text use on the home page, `/work`, the case studies and
the TL;DR summaries' label, large text included. The TL;DR summaries and the toggle,
when it's on, set their words in full ink, since neither the soft ink nor the
accent's reads on every accent's wash. `worldStyle()` declares all four, and
`.world` picks by state. Each ink reads at 4.5:1 or more on the paper, the panel,
`RCta`'s wash and the case-study header at 15% world. Printing takes the press
values whichever state the page is in. `app/text-ink.test.ts` measures the spot's,
the second's and every world's ink from the tokens themselves, and fails if
`text-spot`, `text-[var(--spot…)]` or `text-[var(--world…)]` turns up on text again.
`RCta` takes an `ink` beside its `tint`, and underlines on hover rather than
dimming, which took every tint under 4.5:1. On the blueline the site sets
`--roster-primary-500-ink` to the paper, since it sets the violet fill under it:
Roster's white there was 4.17:1. Every view of an app as it ships, the "As Roster
ships it" column and each Ink swap job, unsets the inks the site sets
(`lib/site-inks.ts`) unless the app sets its own, so it shows that app's ink, not
this site's.

**The worlds.** Every value is a token in that app's own stylesheet, named in
`projects.ts`, and reads at 3:1 or more as a mark. The array's order is the order of
the home page, `/work`, the folio numbers and each study's Next link, so it decides
which colors touch. `app/worlds.test.ts` pins the set and fails if two that touch, in
the list or in two columns, are under 10 apart (OKLab, times 100) to a reader with
normal, deutan or protan vision.

Roster is the one exception (11 Dec 2026): it's the library itself, so its world is
its logo's cyan rather than a token, deepened at the logo's hue (OKLCH 194 to 210)
until it reads on the press sheet, and held 14 or more from the blueline's spot, which
is a cyan too. Its bar is the logo's gradient, printed: the logo's five stops, cyan to
violet, deepened on the press sheet until each clears 3:1, 4px across Roster's card,
the top of its case study's header and the top of the Specimens head. Titles underline on hover, so no hover rests on hue. Keyboard focus
matches the pointer: a card takes its mark on the border and an outline in its ink,
and a CTA's ring takes the CTA's ink.

On a case study's header, the small gray text is `--ink-soft` (a Stat's label and
source read Roster's grays, which the header sets) and the gradient starts at 20%
world, with the TL;DR control in full ink when it's on. Sampled under every text run
at 320, 375 and 1280 in both states on 23 Nov 2026: 0 of 512 under AA, where `main`
had 185. The thinnest is the control at rest on Game Verdict's press sheet at 320
and 375, 4.52. It depends on where the title makes it wrap, so sample again for a new
study or when that world moves; `worlds.test.ts` computes it.

Dark mode is class-based (`.dark` on `<html>`) rather than tied to the OS, so
the toggle can be manual. A blocking script in `app/layout.tsx` sets the class
before first paint; it accepts `"blueline"` alongside `"dark"` so visitors from
before the toggle became Roster's `ThemeToggle` keep their choice.

## The token layer

`app/globals.css` is the whole design system. Three things happen there, in
order, and the order matters:

1. **Cascade layers are declared up front** — `theme, base, components, roster,
   utilities`. Roster must sit above `base` or Tailwind's preflight erases its
   spacing and borders, and below `utilities` so this app's classes still win.
2. **Roster's tokens are remapped.** Each of its nine color families gets one
   `--anchor-*` per state, and the 50–950 ramp is derived from it with
   `color-mix` toward that state's light and dark poles. Move an anchor and the
   ramp moves with it. The anchors are the print shop: process cyan, magenta,
   and yellow take `info`, `primary`, and `amber`.
3. **Semantic steps reference their token** rather than repeating its hex.
   `--roster-gray-500: var(--ink-faint)`, not a copy of the value. Copying is
   how the dark ramp's 300 and 400 ended up swapped, which put every eyebrow one
   step too bright on the proof.

The `--roster-*` overrides are declared unlayered on `:root`, after Roster's
own `tokens.css`, so they win by order. `--font-mono` sits beside them for a
reason that no longer holds: an older Roster shipped its own `--font-mono`
inside its layer. Roster 5.9.0 and later ship none.

`--roster-font-ui` is one of those overrides and is mapped to Archivo. Roster
4.5.0 added it because its components previously set no `font-family` at all
and inherited `body`, which here is Source Serif — so buttons, badges, inputs
and table cells all rendered in a reading face. Two components opt back out on
purpose: `RButton` takes the mono control face through `--control-face`, and
`BothPalettes` rebinds both variables, and unsets `--roster-font-mono`, in its
"as Roster ships it" column so that column shows the untouched library rather
than this site's type.

`--roster-font-mono` is the other, mapped to Plex Mono through `--font-util`.
Roster's mono components (Eyebrow, InlineCode, Stat's source line and
DescriptionList's terms on this site, among others) read it and fall back to
`ui-monospace`. Before this fix the site never set it, so they rendered in the
system mono beside the page's own Plex Mono.
`src/lib/roster-fonts.test.ts` fails if it stops being set. `--font-mono` is
this site's own: Tailwind's preflight sets bare `code`, `kbd`, `samp` and `pre`
from it, and Roster doesn't read it.

### Panels are Roster Cards

The press sheet's panels (the typefaces and colophon on `/about`, a case study's
sidebar, the palette comparison, the release history) and its image frames (`Shot`, `Clip`) are `RCard`s, so X-ray outlines
them as the Roster components they are. Their colors come from
`--roster-card-bg` and `--roster-card-border`, set on `:root` to `--panel` and
`--rule`. The 3px corner comes from `press-card`, a class `RCard` adds that sets
`--roster-radius-xl` on the card alone: Card reads that token on its own
element, so setting it site-wide would have rounded every other Roster element
that uses `rounded-xl` too.

A panel that was hand-rolled also takes `press-panel`, which puts back what
Card adds and the panel never had: the raised shadow, Card's own text color, a
stacking context, `position: relative` and a transition. The home page's
project cards don't, because they were Roster Cards already, shadow included.
The move was measured as no visible change outside X-ray: every element's box
and visible styles at rest, under the pointer and through the Tab order, in both
states, at 390 and 1280, against the same code on the previous build. In X-ray
the panels and frames are now outlined and labeled as Card, which is the point.

Still hand-rolled, each for a reason: the live system strip on `/` (a
`<section>`, and Card only renders a `div`), and the token swatches, the
post code block, the ramp step labels on `/specimens`, and the X-ray and CRT popovers
and buttons, which aren't cards.

`RBreadcrumbs` sets the trail in the folio mono with plain utilities. It used
`!important` on all of them, which the trail never needed: the `utilities`
layer outranks `roster`, as it does for the dek's Alert overrides.

### The bar

One row on every page: mark, slot, TL;DR handoff, state toggle. The slot holds
the nav, and `TopBar` takes which section the page is (`section`), which section
it sits under (`within`), and on `/work/[slug]` and `/writing/[slug]` a running
head. An `IntersectionObserver` on the page's `data-page-title` h1 swaps the
running head in as the title goes under the bar: beside the nav from 768px, in
the nav's place under it, because there isn't room for both. Whichever half is
off is `visibility: hidden` in `globals.css`, so it leaves the tab order with no
script deciding which half that is.

Each page draws its own bar, so a hop mounts a new one and CSS has nothing to
transition from. The lit tab is still a server-drawn `::before`; `nav-links.tsx`
remembers which item was lit and animates the tab from there before paint.

The second nav item's label and path are one constant, `SPECIMENS_PAGE` in
`lib/nav.ts`, because the name is provisional. A new label has to fit the row at
375, 360, 340 and 320: nine characters does, and ten doesn't.

## Live data

| Figure | Source |
|---|---|
| Roster version, component count, tier split | the installed package's own `.d.ts` and `package.json` |
| Employment durations, years shipping | computed from dates in `lib/career.ts`, never written down |
| Token ramps | the shipped `tokens.css` |
| Game Verdict games and verdicts | `GET https://api.gameverdict.app/api/stats`, hourly |
| Roster commits | the GitHub API, via `commitsFrom` on the stat |

**Game Verdict's commit count is the one figure here that can not be live**,
because that repo is private and there is nothing for the GitHub reader to
reach. It is therefore the only number on these cards that goes stale silently,
and it had drifted twelve commits before anyone looked. It is counted off
`origin/main` rather than the repo's actual default branch, `dev`, so it counts
shipped work rather than whatever is in flight. Re-check it whenever you touch
that card.

`lib/roster.ts` reads `node_modules` directly rather than resolving the module,
because Roster's exports map does not expose `package.json` and Turbopack can't
place a CSS file in an ESM chunk.

`lib/game-verdict-stats.ts` degrades rather than throws: an unreachable endpoint
falls back to the written figure, relabels it as a dated snapshot instead of as
live, and warns in the build log. A portfolio deploy should not fail because
another app hiccuped, but it should not quietly stop updating either.

## Where the case-study screenshots come from

`src/images/<app>/` holds 112 frames for the five case studies that show screenshots
(Game Verdict 27, MegaSquad 40, Retrospect 23, Tehon 14 and Bragging Rocks 8; Roster's study
is live components). Counted 24 Nov 2026. The members
in Game Verdict's app frames are invented. Bragging Rocks' show Blake's own eight rocks, with
invented members, votes and weeks around them, and Tehon's is its sample notebook.

The private notes repo's `blakeb-dev-shots/` has what retakes Game Verdict's, Bragging
Rocks' and Tehon's, MegaSquad's December, and Retrospect's landing and samples, with what
each must never show. None of it reads production. Bragging Rocks' eight rock photos came
from Blake's own public cabinet once, and are kept there.

MegaSquad's are captured by `scripts/capture-case-study.mjs` **in the mega-squad
repo**, not here. It drives a real browser over that app's dev server and writes
straight into `src/images/megasquad`. It does not seed demo data: it captures
real dev-API records and aliases the people in them, which is why the case study
shows a league nobody has heard of. Six checks refuse to write a file rather
than warn, and a blocked frame exits non-zero rather than leaving the previous
run's file here, where this repo imports it. That repo's README has the
invocation and the list.

**Frames in here are evidence, so check them by opening them.** A run reported
"No failures" on twenty-four frames that carried a navbar avatar hardcoded to
the string `"AR"` above a row reading "Blake Ball", a display name sitting in a
handle slot, and a real employer's name in a squad description. All three had
already shipped. None of them is a name the guards look for, which is the whole
reason they passed.

Retrospect's landing (and its samples) came from a local build of `main`, offline. The rest of
Retrospect's were reshot by hand on 4 October 2026, after its redesign, from
production and Blake's own history; the visits triggered only the hourly
top-up any visit does. Its loading clip is the production screen with the
sync progress simulated in the browser, so nothing had to re-sync to film it.

## Writing

Posts are content modules in `content/posts.tsx`, the same shape as the case
studies, so a post uses the site's own components rather than a parallel set of
markdown styles — the pullquotes and inline code are the real Roster ones, and
they repigment with the state and show up under X-ray.

There is no reading-time estimate. The body is JSX rather than text, so it would
have to be typed by hand, and a hand-typed "4 min read" is exactly the kind of
number this site refuses to print.

A figure that renders one of Roster's client components wraps it in its own
file, not `lib/roster-ui.tsx`. Every page imports that module, and a client
component rendered from there anywhere is a client reference on every route: Disclosure there,
for the figure in "The box fit. What was in it didn't.", put 12,474 bytes on
each page's first load. In its own file it lands on `/writing/[slug]` and on
`/writing`, which imports every post to list them, and nowhere else. That left
`/writing` 3,043 bytes under its cap on 10 Dec 2026, so the next post with a
client figure moves the index's budget too, or splits the list from the bodies.

Hand-authored data that routing depends on gets checked rather than trusted: a
duplicated slug or a date typed `2026-8-14` fails quietly as a 404 or a
malformed byline, so `posts.test.ts` asserts the invariants the type system
can not.

## The TL;DR lens

Case studies and posts are written for someone who knows what a cascade layer
is. The lens is for everyone else: every section carries a `dek`, one plain
sentence saying what the section actually means, and the TL;DR toggle reveals
them all.

`dek` is a required prop on `Section` and on a post's `H`, so a section can't
ship without one. The alternative was a test that greps for missing summaries,
which finds the gap a commit later; the type finds it before the build.

The deks are always in the markup. `.dek` collapses them with a `0fr` → `1fr`
grid row, so the lens only decides whether they are shown — which means they are
there for a crawler, and for a reader who never finds the button. The state is a
class on `<html>`, set before paint by the same blocking script that sets the
theme, and read through `useSyncExternalStore` rather than mirrored into React
state.

`components/dek.tsx` renders one. It is a Roster `Alert` at
`colorScheme="current"`, so it inherits the project accent from its wrapper, and
it overrides Alert's UI face in both halves: the label takes the folio mono that
eyebrows and figcaptions use, and the summary itself takes the reading face,
because it is prose sitting among paragraphs rather than a notice. Those
overrides need no `!important` — the `utilities` layer already outranks
`roster`.

## Pages

- `/` — folio, hero, live system strip, project cards
- `/work` — the contents page: one dense row per project, no preamble
- `/work/[slug]` — case studies, statically generated per project. Each header
  prints its app's own mark as a plate (`components/plate.tsx`, files in
  `images/marks/`, sources in `lib/marks.ts`): 132px in a column of its own from
  lg, 64px above the title on a phone, uncaptioned and hidden from
  assistive tech since the h1 names the app. Titles stay type
- `/specimens` — a head that names Roster (its bar, its plate, a sentence and its
  four links, in its world but without a wash), then Ink swap, then every component of
  the library live on a Contact
  sheet, and token ramps shown shipped-versus-remapped. Its label and path are
  one constant in `lib/nav.ts`, and `/system` answers 308 to it
- `/about` — the arc, the two-ink portrait, and the colophon
- `/writing` and `/writing/[slug]` — posts, as content modules
- `/resume` — the same career data, print-shaped
- `not-found` — 404 as a misprint, the whole sheet out of register

`/work` earns its place beside the home page by answering a different question:
the home page is a pitch you scroll, this is the direct answer for someone who
only wants the work. Both read `projects.ts` and `case-studies.tsx`, so the two
can't describe a project differently.

## The résumé

`/resume` and the `/about` timeline read one source, `lib/career.ts`, because a
résumé that disagrees with the about page is worse than having neither. Every
duration is computed from its dates.

The browser's print dialog is the PDF export, so the page and the downloadable
file can't drift apart. `@media print` forces the press sheet regardless of
which state the visitor is in — printing a near-black page wastes a cartridge —
and drops the nav, the footer, and the print button itself.

It's written to be parsed as well as read, since the PDF goes to services that
fill a profile from its text. The headline under the name says what he does, on
its own line apart from the city. Selected work links each project's case study and
its live site by whole address, and in print the visible text carries `https://`
too, because a parser reads the text layer, not the links behind it. Which five it prints is
`RESUME_SLUGS` in `projects.ts`, in the site's order, so reordering the work can't rewrite
the résumé. Tehon isn't on it until it launches in a store: its tehon.app link doesn't put it there. In print the
sheet sets its text in system faces, Charter and Helvetica Neue from each stack's
own fallbacks, with ligatures off. Chromium embeds a variable font's instance as
Type 3 glyphs, which a PDF's text layer rebuilt as "I BM" and the name as "B ALL",
and WebKit wrote the fi and ff ligatures as the wrong characters ("soAware").
Checked 15 Nov 2026 by printing through both engines and reading the text layer
back.

Dropping a PDF at `public/blake-ball-resume.pdf` adds a download link. Its
presence is checked with `existsSync` at build time rather than assumed, so the
link only appears when the file is really there.

## Guards

`npm run check:ramps` fails if a color ramp is not monotonic — if a step is
lighter than the one before it. It runs on `prebuild`.

It exists because that rule was broken twice by hand, both times by assigning a
step according to what a color was *for* rather than how light it is: once with
`--ink-faint` at 300 and `--ink-soft` at 400, and once with a border color left
at 200 where it sat darker than 700 between two near-white neighbors. Both were
caught by a person looking at `/specimens`, which is not a process.

`npm run check:bundle` fails if any of Roster's barrels got pinned as a client
reference, if a Roster key turns up in a shape it does not recognize, if a
route's first-load JS crosses its budget in `scripts/route-budgets.mjs`, or if
emitted CSS crosses its ceiling. It runs on `postbuild`, because unlike the ramp
check it reads build output rather than source.

`npm run check:reflow` fails if any page scrolls sideways on a phone. After a build
it starts the site, reads every route Next prerendered, adds a missing page for the
404, and loads each in Chromium and WebKit at 320 and 375px, with the root font at
100% and 200%, in both states: 19 routes, 304 loads. It fails on a short sweep too,
so a manifest it can't read isn't a pass. No Roster overflow is pinned now; a row in
`ROSTER` in the script pins one by size until Roster fixes it. It needs the browsers once,
`npx playwright install chromium webkit`, and CI runs it after the build.

At 200% text, display type shrinks with the viewport (`min(2.125rem, 12vw)` and the
like, never below its 100% size from 320px up), and the few containers that hold a
URL, a package name or code let a word break (`overflow-wrap: anywhere`). At 100%
text nothing moved: every element's box matched `main` on every route from 320 to
1440px, in both engines, when this landed.

A route's first load is what a visitor downloads to open it: the build
manifest's root files plus that page's entry files, each file once, polyfills
out. Each route's cap is its measured figure plus 25,000 bytes, and a route the
table doesn't list fails, so a new page can't go unbudgeted. The total across
every emitted file still prints, marked as reported, not budgeted: Turbopack
writes shared code once per group of routes, so that sum counts copies nobody
downloads twice, and it moves when the grouping does.

It also fails if the emitted CSS has a `:hover` rule outside
`@media (hover: hover)`. A phone fires `:hover` on whatever was tapped and
leaves it on until the next tap lands elsewhere, so an unguarded hover style
stays lit after the finger lifts. Tailwind 4 already wraps its `hover:`
variant in that query, which covered almost everything here before this
check existed: 173 of the 177 hover selectors in `main`'s build on 15 Oct 2026,
nearly all of them Roster's. It does not wrap an arbitrary variant that contains `:hover` (write
`[&_a]:hover:`, not `[&_a:hover]:`), and nothing wraps CSS written by hand.
Rules that must apply everywhere are listed in `HOVER_ALLOW` in
`scripts/lib/hover-guard.mjs`, each with its reason; today that is only the
registration mark, whose behavior on phones is its own ticket. The scanner's
tests, and a check of `globals.css` and the TSX source, run in `npm test`
(`src/lib/hover-guard.test.ts`).

Tailwind scans every file for class names, tests included, so a test that
spells out an unguarded class as a fixture emits that class into the real
stylesheet. The first version of the hover test did exactly that and failed
the build. Split such strings.

Every one of those is an upper bound, so each also has a floor: on bytes, on
routes, on client modules, on Roster component pins and on guarded hover
rules. An upper bound is
satisfied by measuring nothing, and this check has reported health on an empty
set more than once. Zero is not a low enough floor either. Relocating
`static/chunks`, which is what Vercel's adapter has already done once, leaves
447 bytes of Next build manifests behind, and that cleared a zero floor and
passed green on a build with no application JavaScript in it.

It exists because Roster 4.13.0 regressed a sibling app by 18.49% and every
gate passed identically on the good build and the bad one: vitest resolves
Roster through Node and gets the unshaken barrel, eslint never reads build
output, and `tsc` cares about types. The barrel is derived from the installed
package's `exports` on every run rather than named, and the manifests are
parsed rather than grepped. Both shortcuts have already produced a check that
reported zero problems on a build full of them.

## The mark

The logo is a **registration mark** — the crosshair a printer uses to check
that the ink plates line up. This one is deliberately a hair out of register,
which is the only thing that turns a standard printer's symbol into a mark that
belongs to this site. Hover it and the plates snap into alignment.

The offsets are in viewBox units, so they scale with the rendered size. The
first version sat at 14px, where each plate moved about half a pixel and the
misregistration was invisible — fatal for a mark whose whole idea is that you
can see it. It renders at 24px in the folio and 19px in the bar.

It appears once per screen. The home page prints it beside the name, so the
copy in the sticky bar stays hidden until the folio's has scrolled away, handed
over by an `IntersectionObserver` on the folio mark itself. Pages without a
folio just show it. In both places it is a link home, which is also what makes
the snap discoverable: nobody hovers a decorative glyph, everybody hovers the
thing in the top-left corner.

`src/app/icon.svg` carries its own colors and its own `prefers-color-scheme`
swap, because a favicon is a separate document and can't see the page's
tokens. `src/app/opengraph-image.tsx` generates the share card at build time, in
the site's own Archivo and IBM Plex Mono. They're static WOFF files committed in
`src/assets/fonts` with their OFL licenses and read from disk, because a fetch
would put a network dependency on the one artifact with no fallback, and Satori
takes neither WOFF2 nor a variable font. The files reach the build and no page's
first load. A test renders the card and fails if the headline runs past the
margin: in the real heavy face it did, at the old size.

## X-ray

Press <kbd>⌥X</kbd> on any page to outline and name every Roster component on it.

Roster's classes carry an `rst:` prefix, which says a class came from Roster
but not which component it belongs to. So X-ray relies on deliberate annotation
instead: everything the site renders from Roster goes through `lib/roster-ui.tsx`,
which stamps `data-roster="<Name>"`. That keeps the marker honest — if something
is outlined, it really is a Roster component — and keeps the annotation next to
the usage rather than in a table that will drift.

X-ray's own button and legend are built from Roster too, so they carry
`data-xray-ui` and are excluded from both the outlining and the count. Without
it the legend annotates itself, over the top of the list you are reading, and
reports its own Eyebrows as page content.

The names used to be an `::after` inside each box, anchored by a
`position: relative` that X-ray added to everything it outlined. That covered
the short components it was naming, and on a phone one ran off the right edge
and made a 375px screen a 398px page. They're placed from measured boxes now:

- **`lib/xray-place.ts` decides.** It's pure, rectangles in and placements out,
  so the rule has literal tests. Above by default, below when there's no room,
  smallest boxes first. Text counts as an obstacle, because a specimen sits
  closer under its eyebrow than a label is tall. A label with nowhere clear to
  go overlaps by the least it can rather than going missing, so a few in dense
  copy do land on text.
- **Two layers, and no scroll code.** The page's labels sit in a layer at the
  document's origin, one under the bar, so they scroll natively and slide under
  it. The bar's sit in a layer inside the bar. A tall component's label rides a
  sticky track the height of the component, which pins it under the bar.
- **`lib/xray-scan.ts` measures.** One test for the labels and the legend's
  count: `checkVisibility` and a box over 1px, never `aria-hidden` or `inert`,
  because Roster's Dialog marks the page behind it and the labels should stay.
  Popups aren't labeled: one counts as part of its trigger.
- **It re-measures on what can move a box,** debounced to a frame: resize, fonts,
  mutations outside the overlay, `transitionend`, a scroll from an inner
  scroller, and a client hop. Nothing in the overlay can trigger it, so a quiet
  page does no work. `TopBar`'s `data-bar-rest` sentinel says where the bar
  rests, which a stuck bar can't.

Esc goes to the top layer first: with a dialog, listbox or menu open it closes
that and X-ray stays on, and the next Esc turns X-ray off. Hovering or focusing a
name in the legend lights every instance of it. Under 640px the legend starts
folded to its count.

The panel links each name to its Storybook story. It used to fall back to
declaring "Storybook not deployed yet" — a claim it has no way to verify, and
one that was false in production for as long as the URL defaulted to an empty
string. It now reports only what it can know: whether it was given a link.

## Ink swap

`/specimens` opens on one sheet of live Roster components and seven jobs. Pick one
and the sheet reprints in that product's tokens, fonts and words, and the page
around it holds still, apart from the sheet's registration marks, which snap into
register while a tile or the sheet is under the pointer or holding focus, and again
when a reprint lands. It lives on this route and nowhere else: its components,
CSS and fonts are the route's own. The one exception is 725 bytes on every route,
`Select`'s chevron, which lands in Font Awesome's shared chunk.

A job is Roster as shipped plus that app's overrides (`lib/ink-jobs.ts`), so this
site's remap can't show through a family the app doesn't touch. Three things have
to hold for that to be true:

- **Semantic tokens re-derive in the sheet.** Roster resolves them at `:root`, so
  overriding a ramp misses them. The sheet sets `data-roster-scope`, and `.dark`
  with it on a dark job, because a scope with no `.dark` resets to light.
- **A job drawn by day classes turns its ramps over on the blueline.** `.dark` on
  `<html>` can't be undone below it, so `dark:` variants fire regardless. The sheet
  takes `.dark` too and the ramps reverse, so those variants land on the values the
  app's day classes read. That's a light app, and tehon.app's night, which points its
  day classes at night values and never sets `.dark`. The look itself doesn't turn.
  Neutral 700 takes 200's value rather than the mirror 300: on the sheet's pieces
  (Card, Select, Switch, Badge, Accordion), Roster pairs a `dark:` gray-700 with a
  day gray-200 or lighter, and 300 put chalk on a mid-green row in Tehon's open
  `Select`. Pullquote and EmptyState pair theirs with 300, so a turned border would
  go faint if either joined the sheet.
- **An app with two looks shows the page's.** MegaSquad and Tehon carry a day and a
  night (`other` in `content/jobs.ts`, `lookFor` in `lib/ink-jobs.ts`): the press
  sheet shows each one's day and the blueline its night. Game Verdict and Retrospect
  are dark only and Bragging Rocks light only, and keep their look on both. Nothing
  is inverted to make a look an app doesn't have.
- **Popups carry the job.** `Select`, `Dialog` and the rest render at `<body>`, so
  the job is copied onto Headless UI's portal root while the sheet has the pointer
  or focus. That root is an internal, and a test fails if it goes.

The tokens are a copy, on purpose: `node scripts/copy-job-tokens.mjs` reads each
app's production branch from the sibling repos, which Vercel doesn't have, and
writes `content/job-tokens.json` with the date, and `app/specimens/ink-print.css`:
the cut edges, grain and vermilion Bragging Rocks prints its buttons, pills and
timeline seals with, which that app's generators draw, and the shu Tehon presses its
seal in. Tehon's tokens are tehon.app's, its site, since Tehon's app is React Native
and has no Roster. For an app with two looks the copier reads both, its job's and the
`other` in the same file: MegaSquad's root and `.dark`, and tehon.app's root and
`[data-theme="night"]` (the device's copy of that night, behind a media query, is
skipped). The page prints the date. Re-run
it when an app's palette moves, then check contrast again in a browser: 0 pairs under
AA on every job in the page's light and dark states is a gate, not an aim. Read every
visible text run on the sheet, each tab, the open accordion, `Select` and `Dialog`, at
375 and 1280, `aria-hidden` text included, because it's still read by eye. Composite
its color with the element's and every ancestor's `opacity` multiplied in, over its
stacked backgrounds, a printed control's `::before` among them. Reading color alone
passes text that's faded. `tools/audit.cjs` in the press check's prototype is where
this started, but it reads the prototype's pages and has none of that. There's still
no script here, though the repo now carries Playwright for `check:reflow`; Tehon's
plate was audited that way by hand when it landed, 0 of 1,816 runs under AA.

The words are in `content/jobs.ts`, in each product's own vocabulary, and every
figure on a reprint is a sample, which the page says. The two jobs about Roster
read their numbers live. The server hands the jobs to the client as a prop, so
their words and tokens never reach a client chunk.

The product fonts are `preload: false`, so a visitor who never picks a job never
downloads one. Bragging Rocks' two are local Latin slices (`app/specimens/fonts/`,
under the OFL), because `next/font/google` brings every unicode slice's
`@font-face` for a Japanese face, whatever `subsets` says: 368 KB of CSS. Tehon's
are tehon.app's own subsets, copied from its `public/fonts`: BIZ UDPGothic, which
carries its Latin and sets every word on the plate, and Klee One, which carries
only the Japanese, digits and punctuation that site prints and sets the seal.

## Contact sheet

Below Ink swap, every component Roster ships, one frame each, on a ruled
sheet: tier, then alphabetical. A frame's number is its place in that order, so
it moves when Roster adds a component, and nothing should cite one. Press a
caption and the frame opens under the loupe, larger, with knobs where it has
them. Each frame is the live component, except DataTable, which needs a peer
this site doesn't install, and ThemeToggle, which would fight the one in the bar.

The list is the installed package's, through `getRosterComponents()`, and the
frames are written by hand in `app/specimens/contact/`:

- `frames.ts` is the index: name, tier, whether it takes input, where it came
  from, its knobs. No React, so the server prints every caption. A knob that
  only means something beside another's value, like Tabs' `liquidStyle` beside
  `variant="liquid"`, says so in `needs`, and `turnKnob` keeps the pair legal,
  so the props on the loupe's code line are always a combination the
  component's types accept.
- `atoms.tsx`, `molecules.tsx` and `organisms.tsx` hold the specimens, one chunk
  per tier, each typed `satisfies Record<FrameName<tier>, FrameSpec>`, so a name
  in the index without a specimen fails `tsc`.
- `frames.test.ts` holds the index to the package. A Roster release that adds,
  drops or moves a component fails it until the frame exists. If one ships
  anyway, the page prints a caption and a Storybook link, never a gap.
- `grease.ts` is the grease pencil's record: the newest release that added a
  component, and what's deprecated. Roster publishes no per-component "since",
  and a comment in its source is no record. `grease.test.ts` fails when the
  library's count moves, so the circles move with the next addition. Circles
  show only while the installed Roster is on that release's minor line, so a
  sheet on 5.30.0 doesn't circle 5.18.0's additions as new.

The tall frames keep their room from the server render on (`size` in the index,
measured at rest), so a tier landing doesn't push the rows below it. The tiers
load when a frame of theirs comes within 600px of the screen, or at
once when a filter asks for one, and the loupe on the first tier or the first
press. The server render has the captions and empty live areas. On 8 Nov 2026
that put the sheet at 26,568 bytes on the route's first load: about 8.9 kB for
the sheet itself, and the rest because Turbopack keeps one copy of a shared module
for the whole build, with every export any chunk uses. Font Awesome's icons,
floating-ui and Headless UI were already on this route, and the tiers' extra
exports from them ride along. The spec put all of Roster on one route at about
301 kB. For the same reason as Ink swap's chevron, it puts 3,198 bytes on every
other route but `/_global-error`, 2,883 of them Font Awesome icons the frames'
components draw.

`Toaster` mounts on the first toast, once, for the grid and the loupe both.
ModerationQueue's one decision empties it, so a reset puts the proof back and
focuses it. Tabs shows both variants, since the liquid one is what LiquidTabs'
stamp points to.

Motion on the sheet is paused until a frame has the pointer or focus (WCAG
2.2.2), and the loupe runs freely. Countdown ticks on a timer CSS can't pause,
so on the sheet it rests on its finished state and starts on the same cue,
read from the pointer and focus events themselves: Firefox hasn't updated
`:hover` when `pointerenter` fires. A tap holds it running until a press lands
elsewhere, as touch `:hover` does. The grease pencil's note is in the system's
handwriting where there is one (Bradley Hand, Segoe Print) and Plex Mono where
there isn't, never a generic `cursive`, which Chrome resolves to Comic Sans on
Windows and Linux. At phone width a frame is a thumbnail, zoomed
to .72 and inert, and the whole frame opens the loupe, which is a `Sheet` there
and a `Dialog` elsewhere.

**Contrast.** The audit is Ink swap's, above, over every frame at 375 and 1280 in
both states, and the loupe with a Chip selected. Fixed through Roster's tokens,
scoped to the sheet and the loupe in `contact-sheet.css`: Tabs' and LiquidTabs'
inactive text, Footer's text, `--roster-success-500-ink` on the press sheet,
the liquid strip's fill on the blueline, and the paper skeleton behind
upcoming Timeline and StepProgress digits that Ink swap's own sheet uses. Navbar
takes `themeMode="auto"`. One is Roster's, left for Roster rather than painted
over: AvatarStrip's overflow count (4.46, 4.29 on Roster 5.23.0). The selected liquid
tab (LiquidTabs' "Verdict", Tabs' "Plates"), and Countdown's digits while it
runs, read 1:1 because the color behind them is a
sibling's, which the audit can't see.

## The CRT easter egg

The Game Verdict case study describes an easter egg you get to keep, so the page
has one: the Konami code turns the page into a CRT, and the toggle persists in
`localStorage` under `gv-crt`.

There are two ways to reach the toggle, because the code alone can't be entered
on a phone — no arrow keys — which is the device that section is most likely to
be read on. Reaching the end of the page reveals it as well, which turns
finishing the case study into the discovery. It pulses once on arrival so the
reveal is not spent on a reader looking at the last paragraph.

The two predicates behind that live in `components/crt-reveal.ts`, separated
from the component because both bugs they encode were decision bugs rather than
rendering bugs, and neither needed a DOM to reproduce:

- **Visibility is `on || reachedBottom`**, not "has this ever been unlocked".
  Every click writes to storage, turning the effect *off* included, so keying on
  the presence of the key pinned the control to every later visit and the reveal
  could never happen again. While the scanlines run the control has to stay, as
  it is the only way to stop them.
- **The pulse is keyed on `reachedBottom`**, not on visibility.
  `useSyncExternalStore` serves the server snapshot during hydration and the
  stored value straight after, so visibility flips false to true on every load —
  and the control announced itself each time as though newly found.

## Testing

```bash
npm test          # vitest run
npm run test:watch
npm run typecheck # tsc --noEmit
```

`.github/workflows/ci.yml` runs tests, lint, type check and build on every pull
request. It was added late: for most of this repo's life the only thing running
automatically was `prebuild`, which fires the ramp check on every Vercel deploy.
So a non-monotonic color ramp blocked a release and a red test suite did not,
which is a strange place to have drawn the line.

`typecheck` is `next typegen && tsc --noEmit`, and the typegen half is not
decoration. `next-env.d.ts` and `.next/types/` are both generated and both
gitignored, so a fresh checkout has neither, and `tsc` alone fails with 61
errors: 56 image imports with no module declaration, and five uses of the global
`PageProps` and `LayoutProps`. None of that is visible on a machine with
`next dev` running, because the dev server rewrites both files the moment they
go missing.

Once typegen has run, `tsc --noEmit` is meaningful here, verified by injecting a
type error and watching it fail. Do not carry that command to mega-squad, whose
root config is solution-style: there the same invocation resolves to an empty
program and passes on anything.

Vitest, node environment, no jsdom. The suite covers the modules that have
behavior rather than markup, and stops there. The site is almost entirely static
composition, and a component test asserting that a heading renders a heading
buys nothing.

| Module | What is covered |
|---|---|
| `lib/career.ts` | month arithmetic, the open-ended role, singular versus plural units, a position whose title changed in place, and the rounding boundary in `yearsShipping` |
| `lib/game-verdict-stats.ts` | every degradation path: non-ok response, non-object body, unparseable body, both counts null, fetch throwing |
| `lib/roster.ts` | the `.d.ts` parse across both entry points, the token and ramp readers against the shipped `tokens.css`, and `ROSTER_APPS` pinned to the 15 Nov 2026 scan's nine, spelled as its own count |
| `content/posts.ts` | date formatting, lookup, sort order, and the data invariants routing depends on: unique slugs, URL-safe slugs, `YYYY-MM-DD` dates, and a dek short enough to survive as a meta description |
| `components/crt-reveal.ts` | when the CRT toggle is visible and when it pulses, across every combination of stored state, scroll position, and latch — including the two shipped regressions |
| `content/deks.test.ts` | that every section in both content files has a dek, that each is long enough to say something and short enough to read, that none repeats another, and that none smuggles in the jargon the lens exists to avoid |
| `lib/bundle-guard.test.ts` | the real `check-bundle-shape.mjs` as a child process against synthetic builds, each failing case beside its healthy twin: a split that adds copies passes, a page past its cap fails, a shared chunk counts in each page's first load, and a route the table doesn't list fails |
| `lib/nav.ts` | which nav item a page lights, what counts as past the title (a title below the viewport doesn't), and that the running head can't survive a client navigation |
| `components/top-bar.test.ts` | that a hidden bar control is `invisible` rather than transparent, so it leaves the tab order, and that no page draws a breadcrumb of its own |
| `lib/storybook.ts` | that the Storybook URL falls back to a real deployment rather than an empty string, which is only observable in a build without `.env.local` |
| `content/case-study-images.test.ts` | that every image a case study renders is imported from that study's own folder, that no slice is silently skipped, and that each illustrated study renders at least one of its own screenshots |
| `app/specimens/contact/frames.test.ts` | that the Contact sheet's frames are exactly the installed package's components, each in its tier, with a specimen in its tier's chunk and a bench behind every knob, that a knob's `needs` names a knob and value the frame has and `turnKnob` keeps every pair legal, chains included, that the comparison catches an addition, a removal and a move, and the provenance as Blake confirmed it |
| `app/specimens/contact/grease.test.ts` | that the grease pencil names only real components, that its record matches the installed library's count, and the marks' data as literals: circles on 5.18.0's two only while on 5.18, LiquidTabs deprecated for Tabs, and that the note's font stack ends on this site's face, never Comic Sans or a generic `cursive` |
| `app/worlds.test.ts` | the worlds as literals in order, each at 3:1 or more as a mark, Roster's inks at 12:1, the colors that touch told apart in three kinds of vision from the array's own order, the color bar's segments and where it's drawn, the résumé's five, the case study header's small text (a rendered Stat included), and focus and hover on a project, each with its twin |
| `discord-workflow.test.ts` | `.github/workflows/discord.yml` run rather than read: its real `if:` against each event and its real script in bash, with stand-ins for curl and gh |
| `app/text-ink.test.ts` | that the spot's, the second's and every world's text ink reads at 4.5:1 or more on each ground it sits on, in both states, with the old values' failures as the twin; that `worldStyle()` and the `.world` rules carry each project's ink to the page in both states; that spot and world text stay on their inks; that a world `RCta` passes its ink; and that the shipped column unsets every ink the site sets |
| `app/tehon.test.ts` | that nothing in Tehon's entry or study names a store, a badge, a download, TestFlight or "available" but the three phrases that say it isn't out, that its tagline, card and lede open on what it is, and that its only link is tehon.app (not the words inside a screenshot) |
| `content/hosting-claims.test.ts` | that nothing about Retrospect says Hobby, free tier, costs nothing or a hosting cost, in the case study or on its card, and that the true words are there |
| `app/resume/resume.test.ts` | the headline on its own line, every Selected work link a whole `https://` address with the scheme printed, and the print rules that keep the PDF's text layer whole |
| `content/voice.test.ts` | that the prose in the two `content/` files uses American spellings and never the closed form "cannot", that no study, card, caption or post puts a date's day first and outside a source line the only exact dates are the pinned ones, and that the extractor feeding the checks is still reading all of it |

Six things are worth knowing about how these are written.

The career tests pin the clock. `monthsBetween(start, null)` reads the wall
clock in UTC, so anything asserting a duration to the present sets a fixed
system time first. The boundary case is the one that matters: Nov 2010 to Aug
2026 is 189 months, which is 15.75 years, which every human calls sixteen. That
disagreement between a floor and a reader is the bug the function was written
to fix, and the test holds it in place.

The stats tests assert that nothing throws. This module runs at build time on
Vercel, so a throw fails a deploy that has nothing to do with Game Verdict.
Each failure path has to resolve to `{ games: null, verdicts: null }` and warn.

The Roster tests run against the really installed package, not a fixture. The
failure they exist to catch is a Roster major moving a file so the parser
quietly returns fewer components, and a fixture would keep passing through
exactly that. So they assert shapes and invariants rather than an exact count,
which every minor bump would break for no reason. One of them checks that
`DataTable` is found and that `index.d.ts` does not contain it, which is the
whole argument for reading the second entry point. The exception is on purpose:
one test goes red on a new major, because the Roster case study counts them in
typed words, and a person has to read that sentence again.

The CRT reveal tests are written against extracted predicates rather than the
component, which is why they run in the node environment with everything else.
That was not an aesthetic choice: the reveal shipped broken twice, and both
faults were a wrong predicate rather than anything to do with rendering. Two
cases are named `regression:` and reproduce the reported bugs exactly — a
control pinned open by a single click, and one that re-announced itself on every
load. Each was checked by reintroducing the old expression and confirming the
suite goes red, because a test that passes against the bug it names is worse
than no test.

The case-study image test exists because of a real paste. A section written for
the MegaSquad study landed in Roster's, carrying its screenshots with it, and
nothing caught it: the types were fine, the build was fine, and the dek count
was fine, because every one of those checks is blind to which study a section
belongs to. The test slices `case-studies.tsx` by study key, resolves each image
identifier back to the folder it was imported from, and fails if a study renders
another study's folder.

Its own first draft had the hole the tests above exist to shame. A slice whose
key it did not recognize returned early, so any change that split the file
differently would have switched the check off for a whole study and stayed
green — verified by reformatting a nested key to two-space indent, which
truncated the MegaSquad slice to nothing and passed. Two assertions close it:
an unrecognized key now fails, and each study that ships screenshots has to
render at least one of its own. What the test still can't see is a paste that
carries no image, which is a narrower gap than the one it was written for but
not no gap.

The voice test checks the writing, not the code. Two preferences kept slipping
into published copy: British spellings, and the closed form "cannot" where
"can't" or "can not" belongs. Neither is visible to anything else here:
both are valid TypeScript, both render without complaint, and both read as
correct to anyone who does not already know the preference. It scans the prose
with the comments stripped out, because working notes are not published writing.

Its scope is `content/case-studies.tsx` and `content/posts.tsx`, which is where
the writing lives. Copy that renders from `app/` or `components/` is not
scanned; if prose starts accumulating there, widen `FILES` rather than assuming
it is covered.

Its third assertion is aimed at itself. A guard that reads its input wrongly
reports success just as loudly as one that passes honestly, so the extraction
has to prove it still contains a known sentence from each file and has still
dropped a known comment. Without that, a one-character change to the stripper
would turn both real checks into `[] === []` and they would stay green forever.

No test covers the pages' layout beyond `check:reflow`'s one question (does a page
run off a phone's screen), and X-ray's placing is covered but its measuring isn't.
That is still a gap, just a smaller and more deliberate one than before.

`check:ramps`, `check:bundle` and `check:reflow` are the other automated checks,
and each guards one narrow thing: color ordering, the shape and size of the emitted
bundle, and pages that run off a phone's screen. The first two run on `prebuild`
and `postbuild`, so they block a deploy. The third runs only in CI, so like the
tests, a red run won't block one.

## Deploying

Vercel, on push. The build fetches gameverdict.app, so it has a network
dependency; the fallback covers an outage, and the build log says when it fired.

### Releases

release-please, as Bragging Rocks has it (since 15 Dec 2026). Every push to `main` runs
`.github/workflows/release.yml`, which keeps one open pull request titled like
`chore(main): release 1.1.0`: the next version, from the Conventional Commit titles
merged since the last release, and its `CHANGELOG.md` entry. **Squash-merge that pull
request to release** (`gh pr merge --squash`): release-please tags the commit (`v1.1.0`)
and publishes a GitHub release with the changelog. A `feat` raises the minor, a `fix` the
patch, and a `!` the major; `docs`, `chore`, `ci`, `build` and `test` release nothing on
their own.

This repo squash-merges every pull request, with the PR title as the commit and a blank
body (since 16 Dec 2026), so **a PR's title is its changelog line**: keep it a
Conventional Commit. A merge commit would list each `feat` and `fix` twice, and a footer
in a branch commit's body never reaches `main`.

To force a version, put the footer in the squash commit itself: the first release, 1.0.0,
came from merging the setup PR with `gh pr merge --squash --body "Release-As: 1.0.0"`.
It applies to that one release, so nothing needs removing afterward.

A release is not a deploy. Vercel deploys every push to `main` as before, the release
PR's merge included, and nothing waits on a tag. The job installs nothing and runs no
tests, so it takes seconds of Actions time. Its settings are
`release-please-config.json` and `.release-please-manifest.json`, held to
`package.json` by `src/release-please.test.ts`.

The release PR is opened by the workflow's own token, so it starts no CI; its diff is
release-please's alone, and `main` has no required checks, so it merges as it is. CI
runs on `main` after the merge. Actions may open it only while the repo allows it:
Settings, Actions, General, Workflow permissions, "Allow GitHub Actions to create and
approve pull requests". Without it the Release run fails on `main`, and nothing else does.

### Deployment notices

`.github/workflows/discord.yml` posts to the site's Discord channel when a production
deploy succeeds or fails, and when CI goes red on a push to `main`. A deploy lists the
pull requests merged since the last good one; a red CI names each failed job and step.
It's the shared notices workflow, copied from Roster's, without its release posts: a
release here is a tag and a changelog, not news. It needs the `DISCORD_WEBHOOK_URL` secret, and skips
cleanly without it. The repo is public and a deploy runs the copy in the deployed
commit, so Vercel's Git Fork Protection stays on. To send a test by hand, run the
Discord workflow from the Actions tab and choose a message.
