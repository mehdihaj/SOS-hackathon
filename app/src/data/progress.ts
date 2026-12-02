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

export type MilestoneKey = "meals" | "furniture" | "bus" | "classroom";

export type Milestone = {
  key: MilestoneKey;
  /** Percentage of the goal at which this milestone is reached. */
  pct: number;
};

export const PROGRESS = {
  isDemo: true,
  /** Demo goal: 50 000 DT. */
  goalMillimes: 50_000_000,
  /** Demo amount already "collected" before visitors confirm anything here. */
  baseMillimes: 31_240_000,
  milestones: [
    { key: "meals", pct: 25 },
    { key: "furniture", pct: 50 },
    { key: "bus", pct: 75 },
    { key: "classroom", pct: 100 },
  ] satisfies Milestone[],
};

export function progressPercent(totalMillimes: number): number {
  const pct = (totalMillimes / PROGRESS.goalMillimes) * 100;
  return Math.max(0, Math.min(100, Math.round(pct * 10) / 10));
}
