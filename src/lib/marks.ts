import type { StaticImageData } from "next/image";

import gameVerdict from "@/images/marks/game-verdict.png";
import braggingRocks from "@/images/marks/bragging-rocks.png";
import roster from "@/images/marks/roster.png";
import megasquad from "@/images/marks/megasquad.png";
import retrospect from "@/images/marks/retrospect.png";
import tehon from "@/images/marks/tehon.png";
import tehonNight from "@/images/marks/tehon-night.png";

/**
 * Each app's own mark, printed as a plate on its case study's header. Every
 * file is the app's real artwork, trimmed and drawn 264px on its long side (a
 * 132px plate at 2x), never redrawn or recolored. Taken at each source's tip,
 * 12 Dec 2026:
 *
 *   game-verdict    game-verdict public/game-verdict-logo.png, origin/dev c1ef878
 *   bragging-rocks  workspace bragging-rocks-logo/br-mark.svg (BRAND.md's mark;
 *                   the app ships only the lockup), not a repo
 *   roster          workspace rosterLogo.png, the 660 by 741 original of #284's
 *   megasquad       mega-squad src/assets/megaSquadCrest.png, origin/main 863c195
 *   retrospect      retrospect public/retrospect-logo-tp.PNG, origin/main cbd3fd5
 *   tehon           tehon assets/mark/icon.svg and icon-dark.svg, origin/main 0e6aeed
 *
 * A project with no entry gets no plate, never a placeholder.
 */
export type Mark = { src: StaticImageData; night?: StaticImageData };

export const marks: Record<string, Mark> = {
  "game-verdict": { src: gameVerdict },
  "bragging-rocks": { src: braggingRocks },
  roster: { src: roster },
  megasquad: { src: megasquad },
  retrospect: { src: retrospect },
  tehon: { src: tehon, night: tehonNight },
};
