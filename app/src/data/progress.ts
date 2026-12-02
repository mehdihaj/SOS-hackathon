// ─────────────────────────────────────────────────────────────────────────────
// COLLECTIVE PROGRESS: DEMONSTRATION DATA
//
// Every value below is INVENTED for the hackathon prototype and is shown on the
// site with a "Démo" label. None of it comes from SOS Villages d'Enfants
// Tunisie.
//
// To plug in verified figures later:
//   1. set `isDemo` to false,
//   2. replace `goalMillimes` / `baseMillimes` with figures approved by SOS,
//   3. replace the milestones with real, SOS-approved items and thresholds,
//   4. decide whether amounts confirmed on this site should still be added
//      (they are visitor-confirmed, not verified by the cashier system).
// Amounts are in millimes (1 DT = 1000 millimes).
// ─────────────────────────────────────────────────────────────────────────────

import { DEMO_UNIT_COST } from "../lib/allocation/demo";

export type MilestoneKey = "meals" | "furniture" | "bus" | "classroom";

export type Milestone = {
  key: MilestoneKey;
  /** Cumulative amount at which this milestone is reached, in millimes. */
  atMillimes: number;
};

// Milestones are cumulative purchases priced with the SAME demo unit costs as
// the "where the money goes" demo, so the two never contradict each other.
const M1 = 100 * DEMO_UNIT_COST.meals; // feed 100 families for a month: 15 000 DT
const M2 = M1 + 4 * 30 * DEMO_UNIT_COST.furniture; // furnish 4 classrooms: +30 000 DT
const M3 = M2 + DEMO_UNIT_COST.bus; // one school bus: +120 000 DT
const M4 = M3 + DEMO_UNIT_COST.classroom; // one new classroom: +80 000 DT

export const PROGRESS = {
  isDemo: true,
  /** Demo goal: the four milestones together, 245 000 DT. */
  goalMillimes: M4,
  /** Demo amount already "collected" before visitors confirm anything here. */
  baseMillimes: 152_380_000,
  milestones: [
    { key: "meals", atMillimes: M1 },
    { key: "furniture", atMillimes: M2 },
    { key: "bus", atMillimes: M3 },
    { key: "classroom", atMillimes: M4 },
  ] satisfies Milestone[],
};

export function progressPercent(totalMillimes: number): number {
  const pct = (totalMillimes / PROGRESS.goalMillimes) * 100;
  return Math.max(0, Math.min(100, pct));
}
