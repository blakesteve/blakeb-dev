import type { Job } from "@/lib/ink-jobs";
import { ROSTER_APPS } from "@/lib/roster";
import copied from "./job-tokens.json";

/**
 * Ink swap's seven jobs: the words each one prints, in that product's own register.
 *
 * Tokens come from `job-tokens.json`, which `scripts/copy-job-tokens.mjs` writes.
 * The surfaces are mapped by hand from each app's CSS, because not all of them are
 * `--roster-*` tokens. MegaSquad and Tehon have a day and a night, and carry both
 * (`other`): the plate shows the one that matches the page's look. Every figure on
 * a reprint is a sample, and the page says so.
 * BB's Grove is left out on purpose: a memorial isn't a demo reel. inner-squad is
 * internal. Tehon's app is React Native and has no Roster, but its site, tehon.app,
 * runs on it, so Tehon's job is the site's tokens and faces.
 */

export const JOB_TOKENS_COPIED = copied.copied;

const WORDS = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine"];
const reprinted = Object.keys(copied.jobs).length;

/**
 * How many of Roster's apps a job reprints: the ones whose tokens are copied.
 * This site is the sheet at rest, and "as shipped" isn't an app. Pages say this
 * count, never "each app" (ROSTER_APPS has more).
 */
export const REPRINTED_APPS = { count: reprinted, words: WORDS[reprinted] } as const;

const PRINT_PEOPLE = ["Mira Vale", "Ozzie K", "Jun Park", "Theo Ash", "Rae Quinn"];

const SYSTEM_SANS = 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif';
const SYSTEM_MONO = "ui-monospace, Menlo, monospace";

const overrides = (tokens: Record<string, string>) =>
  `${Object.keys(tokens).length} overrides · 0 components changed`;

/** Roster's real numbers, for the two jobs that are about Roster. */
type Live = {
  version: string;
  components: number;
  tiers: Record<string, number>;
  tests: number | null;
  hosts: { gv: string; retrospect: string; megasquad: string; br: string; tehon: string };
};

export function buildJobs({ version, components, tiers, tests, hosts }: Live): Job[] {
  const { gv, retrospect, megasquad, br, tehon } = copied.jobs;
  const other = copied.other;
  const tierBar = (colors: [string, string, string]) =>
    (["atoms", "molecules", "organisms"] as const).map((tier, at) => ({
      label: `${tier[0].toUpperCase()}${tier.slice(1)}`,
      value: tiers[tier] ?? 0,
      color: colors[at],
    }));

  return [
    {
      id: "site",
      whose: "this site's",
      name: "This sheet",
      host: "blakeb.dev",
      scheme: "page",
      source: "Live, this page · tokens read live from the page",
      tokens: {},
      ground: "var(--panel)",
      ink: "var(--ink)",
      soft: "var(--ink-soft)",
      card: "var(--paper)",
      rule: "var(--rule)",
      display: "var(--font-display)",
      ui: "var(--font-display)",
      mono: "var(--font-util)",
      displayCase: "uppercase",
      displayTrack: "-.04em",
      displayWeight: 700,
      kicker: "Job 01 · the library itself",
      title: "Same plates",
      lede: "One set of components. Pick a job above and this sheet reprints in that product's ink. Nothing here is a picture.",
      segments: tierBar([
        "var(--roster-primary-500)",
        "var(--roster-info-500)",
        "var(--roster-amber-500)",
      ]),
      stats: [
        { value: String(components), label: "Components" },
        ...(tests ? [{ value: tests.toLocaleString("en-US"), label: "Tests" }] : []),
        { value: String(ROSTER_APPS.count), label: "Apps" },
      ],
      primary: "Run the job",
      secondary: "Read the story",
      pill: "Live",
      alert: { title: "Tokens are remapped here", body: "Same component, this site's palette." },
      tabs: ["Plates", "Proofs", "Runs"],
      timeline: "Schedule",
      steps: [
        { title: "Plates burned", when: "Mon" },
        { title: "On press", when: "Tue" },
        { title: "Bindery", when: "Wed" },
      ],
      input: { label: "Job name", value: "Fall catalog" },
      select: { label: "Stock", options: ["Uncoated 100#", "Gloss text", "Newsprint"] },
      slider: { label: "Ink density", value: 62, min: 0, max: 100, step: 1, decimals: 0, unit: "%" },
      toggle: "Hold for a press check",
      progress: { label: "Run complete", value: 72 },
      accordion: { title: "Proofs", body: "A proof is the last look before the plates run." },
      badges: ["On press", "Approved", "Proof"],
      people: PRINT_PEOPLE,
    },
    {
      id: "shipped",
      whose: "Roster's shipped",
      name: "As shipped",
      host: "npm",
      scheme: "light",
      source: "No overrides · dist/tokens.css",
      tokens: {},
      ground: "#ffffff",
      ink: "#1c1917",
      soft: "#57534e",
      card: "#fafaf9",
      rule: "#e7e5e4",
      display: SYSTEM_SANS,
      ui: SYSTEM_SANS,
      mono: SYSTEM_MONO,
      displayCase: "none",
      displayTrack: "-.02em",
      displayWeight: 700,
      kicker: "Job 02 · nothing overridden",
      title: "Out of the box",
      lede: "The tokens npm ships, read from dist/tokens.css. This is what an app gets before it says anything about itself.",
      segments: tierBar([
        "var(--roster-primary-500)",
        "var(--roster-teal-500)",
        "var(--roster-gray-400)",
      ]),
      stats: [
        { value: String(components), label: "Components" },
        { value: "0", label: "Overrides" },
        { value: "MIT", label: "License" },
      ],
      primary: "Install",
      secondary: "Storybook",
      pill: version,
      alert: {
        title: "No palette of its own",
        body: "Stone neutrals and one blue, chosen to be overridden.",
      },
      tabs: ["Overview", "Props", "Tokens"],
      timeline: "Getting started",
      steps: [
        { title: "Install", when: "1" },
        { title: "Import the CSS", when: "2" },
        { title: "Override the tokens", when: "3" },
      ],
      input: { label: "Package", value: "@blakesteve/roster" },
      select: { label: "Entry", options: ["Main", "data-table", "tokens.css"] },
      slider: { label: "Components imported", value: 12, min: 0, max: components, step: 1, decimals: 0, unit: "" },
      toggle: "Use the defaults",
      progress: { label: "Tokens overridden", value: 0 },
      accordion: { title: "Props", body: "Every component takes its colors from tokens, so an app restyles it without a fork." },
      badges: ["Default", "Solid", "Outline"],
      people: PRINT_PEOPLE,
    },
    {
      id: "gv",
      whose: "Game Verdict's",
      name: "Game Verdict",
      host: hosts.gv,
      scheme: "dark",
      source: overrides(gv),
      tokens: { ...gv, "--roster-card-bg": "#1a1f2e", "--roster-card-border": "#2d3748" },
      ground: "#0f1117",
      ink: "#f1f5f9",
      soft: "#94a3b8",
      card: "#1a1f2e",
      rule: "#2d3748",
      display: 'var(--job-font-barlow), "Arial Narrow", sans-serif',
      ui: "var(--job-font-geist), Arial, Helvetica, sans-serif",
      mono: "var(--job-font-geist), ui-monospace, monospace",
      displayCase: "uppercase",
      displayTrack: ".01em",
      displayWeight: 700,
      kicker: "Most contested",
      title: "Hades II",
      lede: "Controller or keyboard and mouse? Community-driven verdicts on the best way to play your favorite PC games.",
      segments: [
        { label: "Controller", value: 64, color: "var(--roster-primary-500)" },
        { label: "KBM", value: 29, color: "var(--roster-teal-500)" },
        { label: "Both", value: 7, color: "var(--roster-gray-400)" },
      ],
      stats: [
        { value: "2,515", label: "Verdicts" },
        { value: "64%", label: "Controller" },
        { value: "29%", label: "KBM" },
      ],
      primary: "Cast your verdict",
      secondary: "Compare",
      pill: "Contested",
      alert: { title: "One verdict per game", body: "No login wall, and you can change your mind." },
      tabs: ["Browse Games", "Quick Vote", "Community"],
      timeline: "Milestones",
      steps: [
        { title: "First verdict", when: "Apr" },
        { title: "Hit 1,000 verdicts", when: "Aug" },
        { title: "Flipped to Controller", when: "Oct" },
      ],
      input: { label: "Find a game", value: "Hades II" },
      select: { label: "How you play it", options: ["Controller", "Keyboard and mouse", "Both"] },
      slider: { label: "Controller share", value: 64, min: 0, max: 100, step: 1, decimals: 0, unit: "%" },
      toggle: "Watch this game",
      progress: { label: "To the next milestone", value: 50 },
      accordion: { title: "Compare", body: "Any two games side by side, verdict against verdict." },
      badges: ["KBM", "Controller", "Both"],
      people: ["mira_vale", "ozzie_k", "jun_park", "theo_ash", "rae_quinn"],
    },
    {
      id: "retrospect",
      whose: "Retrospect's",
      name: "Retrospect",
      host: hosts.retrospect,
      scheme: "dark",
      source: overrides(retrospect),
      tokens: {
        ...retrospect,
        "--roster-card-bg": "#171c3d",
        "--roster-card-border": "rgba(212,175,55,.28)",
        "--roster-control-bg": "#10142e",
        "--roster-control-border": "rgba(212,175,55,.28)",
        "--roster-control-text": "#f2efe6",
        "--roster-popover-bg": "#171c3d",
        "--roster-popover-text": "#f2efe6",
      },
      ground: "#10142e",
      ink: "#f2efe6",
      soft: "#b9b6ab",
      card: "#171c3d",
      rule: "rgba(212,175,55,.28)",
      display: '"Iowan Old Style", "Palatino Linotype", Palatino, Georgia, serif',
      ui: SYSTEM_SANS,
      mono: SYSTEM_MONO,
      displayCase: "none",
      displayTrack: "-.01em",
      displayWeight: 500,
      kicker: "Tonight, for you",
      title: "Every song has a sky",
      lede: "A music horoscope backed by real math: your Last.fm history against real retrogrades, full moons and eclipses, tested against chance.",
      segments: [
        { label: "Not clearly", value: 58, color: "var(--roster-primary-500)" },
        { label: "Maybe", value: 27, color: "var(--roster-primary-300)" },
        { label: "Too early", value: 15, color: "var(--roster-gray-400)" },
      ],
      stats: [
        { value: "1,204", label: "First listens" },
        { value: "12", label: "Questions" },
        { value: "9", label: "Wild nights" },
      ],
      primary: "Read my sky",
      secondary: "Compare",
      pill: "Waxing gibbous",
      alert: {
        title: "Entertainment with error bars",
        body: "Positions come from astronomy-engine. The meaning is yours.",
      },
      tabs: ["Tonight", "Every night", "Sky"],
      timeline: "Coming up",
      steps: [
        { title: "The Moon enters Taurus", when: "9:12 p.m." },
        { title: "Venus and Mars come into harmony", when: "11:40 p.m." },
        { title: "New moon in Scorpio", when: "Nov 9" },
      ],
      input: { label: "Their Last.fm username", value: "pinkmoon_67" },
      select: { label: "Birthplace's UTC offset", options: ["UTC−6", "UTC−5", "UTC+0"] },
      slider: { label: "Move the sky", value: 412, min: 0, max: 3650, step: 1, decimals: 0, unit: " nights" },
      toggle: "Show the math",
      progress: { label: "Listening history", value: 72 },
      accordion: {
        title: "The 12 questions",
        body: "Fixed, the same for everyone, each answered in plain words with how likely it is to be chance.",
      },
      badges: ["Yes", "Maybe", "Not clearly"],
      people: ["pinkmoon_67", "ozzie_k", "jun_park", "theo_ash", "rae_quinn"],
    },
    {
      id: "megasquad",
      whose: "MegaSquad's",
      name: "MegaSquad",
      host: hosts.megasquad,
      scheme: "dark",
      source: overrides(megasquad),
      tokens: { ...megasquad, "--roster-card-bg": "#1c1917", "--roster-card-border": "#292524" },
      ground: "#0c0a09",
      ink: "#f5f5f4",
      soft: "#d6d3d1",
      card: "#1c1917",
      rule: "#292524",
      display: "var(--job-font-public-sans), ui-sans-serif, system-ui, sans-serif",
      ui: "var(--job-font-public-sans), ui-sans-serif, system-ui, sans-serif",
      mono: SYSTEM_MONO,
      displayCase: "none",
      displayTrack: "-.03em",
      displayWeight: 800,
      kicker: "Week 9 · picks lock at kickoff",
      title: "Make your picks",
      lede: "Pick'ems for your friend group: every game or every playoff series, in a league your squad plays.",
      segments: [
        { label: "Correct", value: 61, color: "var(--roster-primary-500)" },
        { label: "Incorrect", value: 31, color: "var(--roster-error-500)" },
        { label: "Pending", value: 8, color: "var(--roster-gray-400)" },
      ],
      /* Its light look, with Dark Mode off: the body's gray-50 and gray-900, the
         muted text's gray-600, its white card surface and gray-200 where the dark
         look has gray-800. Its grays are Roster's, stone. */
      other: {
        on: "light",
        scheme: "light",
        tokens: { ...other.megasquad, "--roster-card-bg": "#ffffff", "--roster-card-border": "#e7e5e4" },
        ground: "#fafaf9",
        ink: "#1c1917",
        soft: "#57534e",
        card: "#ffffff",
        rule: "#e7e5e4",
        segments: [
          { label: "Correct", value: 61, color: "var(--roster-primary-500)" },
          { label: "Incorrect", value: 31, color: "var(--roster-error-500)" },
          { label: "Pending", value: 8, color: "var(--roster-gray-400)" },
        ],
      },
      stats: [
        { value: "61%", label: "Correct" },
        { value: "3rd", label: "Of 14" },
        { value: "7-5", label: "Record" },
      ],
      primary: "Save Picks",
      secondary: "Standings",
      pill: "9 of 12 picked",
      alert: { title: "3 games need a pick", body: "Unpicked games count as losses." },
      tabs: ["Schedule", "My Picks", "My Squads"],
      timeline: "Weeks",
      steps: [
        { title: "Week 9", when: "9 of 12 picked" },
        { title: "Week 10", when: "Not picked" },
        { title: "Week 11", when: "Not picked" },
      ],
      input: { label: "Squad Name", value: "The Blitz Pickles" },
      select: {
        label: "Select Sport",
        options: [
          "National Football League (2026)",
          "NCAA Football (2026)",
          "NCAA Men's Basketball (2026)",
        ],
      },
      slider: { label: "Confidence", value: 75, min: 0, max: 100, step: 1, decimals: 0, unit: "" },
      toggle: "Pick reminders",
      progress: { label: "Games picked", value: 75 },
      accordion: { title: "My Picks", body: "Your picks for the week, and which games still need one." },
      badges: ["Won", "Lost", "Pending"],
      people: PRINT_PEOPLE,
    },
    {
      id: "br",
      whose: "Bragging Rocks'",
      name: "Bragging Rocks",
      host: hosts.br,
      scheme: "light",
      source: overrides(br),
      printed: true,
      seal: "carved",
      tokens: br,
      ground: "#f5ead5",
      ink: "#26201a",
      soft: "#5e544c",
      /* The paper it sits on, not the app's `transparent`: Roster fills things from
         the card, like Timeline's current step, and a line would show through. */
      card: "#f5ead5",
      rule: "rgb(38 32 26 / .14)",
      display: 'var(--job-font-shippori), "Noto Serif", Georgia, serif',
      ui: 'var(--job-font-zen-kaku), "Hiragino Sans", "Segoe UI", system-ui, sans-serif',
      mono: "var(--job-font-zen-kaku), system-ui, sans-serif",
      displayCase: "none",
      displayTrack: "0",
      displayWeight: 700,
      kicker: "This week's table",
      title: "Agate week",
      lede: "Rock collectors around the world show off their collections. This week's theme is agate: bring one rock to the table.",
      segments: [
        { label: "Found it", value: 46, color: "var(--roster-primary-500)" },
        { label: "Bought it", value: 33, color: "var(--roster-error-500)" },
        { label: "Traded for it", value: 21, color: "var(--roster-gray-400)" },
      ],
      stats: [
        { value: "38", label: "Rocks on the table" },
        { value: "12", label: "Countries" },
        { value: "Sunday", label: "Table closes" },
      ],
      primary: "Bring a rock",
      secondary: "Past tables",
      pill: "Still open",
      alert: {
        title: "One rock per person per week",
        body: "The table closes Sunday at midnight, your time.",
      },
      tabs: ["This week", "Past tables", "My cabinet"],
      timeline: "This week",
      steps: [
        { title: "Table opens", when: "Mon" },
        { title: "On the table", when: "All week" },
        { title: "Table closes", when: "Sun" },
      ],
      input: { label: "What do you call it?", value: "Lake Superior agate" },
      select: {
        label: "How did you get it?",
        options: ["Found it", "Bought it", "Traded for it", "A gift"],
      },
      slider: { label: "Mohs hardness", value: 7, min: 1, max: 10, step: 0.5, decimals: 1, unit: "" },
      toggle: "Ask the community for an ID",
      progress: { label: "Uploading photos", value: 72 },
      accordion: { title: "My cabinet", body: "Every member keeps a cabinet of their rocks." },
      badges: ["Yours", "Still open", "This week"],
      people: PRINT_PEOPLE,
    },
    {
      id: "tehon",
      whose: "Tehon's",
      name: "Tehon",
      host: hosts.tehon,
      scheme: "light",
      source: overrides(tehon),
      /* Its seal, 見, seen, pressed on a page when its lines are handed in. */
      seal: "pressed",
      tokens: tehon,
      /* tehon.app's day: the desk, and the book's page as the card. */
      ground: "#e4ece2",
      ink: "#1c2620",
      soft: "#53635a",
      card: "#fdfdf8",
      rule: "#d3dfd5",
      display: 'var(--job-font-biz-udp), "Hiragino Sans", "Noto Sans JP", system-ui, sans-serif',
      ui: 'var(--job-font-biz-udp), "Hiragino Sans", "Noto Sans JP", system-ui, sans-serif',
      mono: 'var(--job-font-biz-udp), "Hiragino Sans", system-ui, sans-serif',
      displayCase: "none",
      displayTrack: "0",
      displayWeight: 700,
      kicker: "Today's page",
      title: "A page a day",
      lede: "A practice book for writing Japanese by hand. Each day opens on today's page: a few lines to write, box by box, and the teacher's circle on every box you got right.",
      /* tehon.app's own inks, not Roster's ramp: the site overrides only 600 and 700. */
      /* Shu is the teacher's circle on tehon.app, so the circled boxes are shu. */
      segments: [
        { label: "Circled", value: 78, color: "#cf3a22" },
        { label: "Helped", value: 9, color: "#9cc4ad" },
        { label: "Not yet", value: 13, color: "#53635a" },
      ],
      /* Its night, the blackboard, from the site's night block (spec 17.7): the board as
         the card, chalk ink, and its red and green chalk in the bar. tehon.app never
         sets `.dark`: its day classes point at night values, so it stays "light". */
      other: {
        on: "dark",
        scheme: "light",
        tokens: other.tehon,
        ground: "#15241d",
        ink: "#eef2ea",
        soft: "#a9bfb2",
        card: "#1f3a2f",
        rule: "#355a4a",
        segments: [
          { label: "Circled", value: 78, color: "#f4876d" },
          { label: "Helped", value: 9, color: "#5c8b77" },
          { label: "Not yet", value: 13, color: "#a9bfb2" },
        ],
      },
      stats: [
        { value: "No. 37", label: "Page" },
        { value: "4", label: "Lines today" },
        { value: "78%", label: "Boxes circled" },
      ],
      primary: "Hand it in",
      secondary: "Show me",
      pill: "With the model",
      alert: { title: "Seen", body: "The page's seal lands once today's lines are handed in." },
      tabs: ["Today", "Contents", "Your hand"],
      timeline: "Today's lines",
      steps: [
        { title: "With the model", when: "Line 1" },
        { title: "From memory", when: "Line 2" },
        { title: "From English", when: "Line 3" },
      ],
      input: { label: "Your name on the cover", value: "Mira Vale" },
      select: { label: "Write with", options: ["Pen", "Brush"] },
      slider: { label: "Pen width", value: 3, min: 1, max: 5, step: 1, decimals: 0, unit: "" },
      toggle: "Show romaji",
      progress: { label: "Today's page", value: 50 },
      accordion: { title: "Your hand", body: "Every page you've written, kept in your own hand." },
      badges: ["Seen", "With the model", "From memory"],
      people: PRINT_PEOPLE,
    },
  ];
}
