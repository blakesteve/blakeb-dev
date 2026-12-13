import { barStyle } from "@/lib/projects";

/**
 * Roster's bar, its logo's gradient, 4px across the top of whatever positioned
 * box holds it: its card on the home page, its case study's header and the
 * Specimens head. A child rather than Card's `brandColorTop`, which is a
 * background color and can't hold a gradient.
 * Forced colors drop it with the other cards' edges.
 */
export function RosterBar() {
  return <span aria-hidden="true" className="roster-bar" style={barStyle()} />;
}
