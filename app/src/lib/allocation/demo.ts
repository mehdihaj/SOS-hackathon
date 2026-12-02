// ─────────────────────────────────────────────────────────────────────────────
// DEMO ALLOCATION PROVIDER: every number here is INVENTED.
// It simulates what the SOS database will one day return: the weekly batch a
// checkout donation joins, how that batch is split between needs, and the
// tracking steps. Unit costs and shares are fictional placeholders, shown on
// the site with "Démo" labels. Replace this provider (see types.ts), do not
// "tune" it into looking real.
// ─────────────────────────────────────────────────────────────────────────────

import type { Allocation, AllocationKey, DonationTrace } from "./types";

// ONE source for every demo cost on the site (the gauge milestones reuse it).
export const DEMO_UNIT_COST = {
  /** One family fed for a month. */
  meals: 150_000,
  /** One pupil's school supplies kit for the year. */
  supplies: 40_000,
  /** One desk + chair set. */
  furniture: 250_000,
  /** One school bus. */
  bus: 120_000_000,
  /** Building one new classroom. */
  classroom: 80_000_000,
} as const satisfies Record<AllocationKey, number>;

const DEMO_SPLIT: { key: AllocationKey; pct: number; mode: Allocation["mode"] }[] = [
  { key: "meals", pct: 30, mode: "count" },
  { key: "supplies", pct: 20, mode: "count" },
  { key: "furniture", pct: 15, mode: "count" },
  { key: "bus", pct: 20, mode: "fund" },
  { key: "classroom", pct: 15, mode: "fund" },
];

function isoDate(d: Date) {
  return d.toISOString().slice(0, 10);
}

function addDays(d: Date, n: number) {
  const c = new Date(d);
  c.setUTCDate(c.getUTCDate() + n);
  return c;
}

/** ISO week number, used to name the weekly demo batch. */
function isoWeek(d: Date): { year: number; week: number; monday: Date } {
  const t = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
  const day = t.getUTCDay() || 7;
  const monday = addDays(t, 1 - day);
  t.setUTCDate(t.getUTCDate() + 4 - day);
  const yearStart = new Date(Date.UTC(t.getUTCFullYear(), 0, 1));
  const week = Math.ceil(((t.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
  return { year: t.getUTCFullYear(), week, monday };
}

/** Small deterministic PRNG so a given week always shows the same demo batch. */
function seeded(n: number) {
  const x = Math.sin(n * 9301 + 49297) * 233280;
  return x - Math.floor(x);
}

export function demoTrace(now: Date = new Date()): DonationTrace {
  const { year, week, monday } = isoWeek(now);
  // Demo batch between 10 000 and 16 000 DT, rounded to the dinar.
  const totalMillimes = (10_000 + Math.round(seeded(year * 100 + week) * 6_000)) * 1000;

  let assigned = 0;
  const allocations: Allocation[] = DEMO_SPLIT.map((s, i) => {
    const amount =
      i === DEMO_SPLIT.length - 1
        ? totalMillimes - assigned
        : Math.floor((totalMillimes * s.pct) / 100);
    assigned += amount;
    return { ...s, unitMillimes: DEMO_UNIT_COST[s.key], amountMillimes: amount };
  });

  return {
    source: "demo",
    batch: {
      id: `LOT-${year}-S${String(week).padStart(2, "0")}`,
      totalMillimes,
      from: isoDate(monday),
      to: isoDate(addDays(monday, 6)),
    },
    allocations,
    // Only the first step has really happened; later ones are planned (demo),
    // never shown as done with a future date.
    steps: [
      { key: "received", status: "done", date: isoDate(now) },
      { key: "transferred", status: "planned", date: isoDate(addDays(now, 3)) },
      { key: "pooled", status: "planned", date: isoDate(addDays(now, 4)) },
      { key: "allocated", status: "planned", date: isoDate(addDays(now, 9)) },
      { key: "spent", status: "pending", date: null },
    ],
  };
}

/**
 * Splits one donor's amount across the batch shares, in whole millimes.
 * Deterministic: floor each share, give the remainder to the first share.
 */
export function splitShare(amountMillimes: number, allocations: Allocation[]) {
  const parts = allocations.map((a) => Math.floor((amountMillimes * a.pct) / 100));
  const rest = amountMillimes - parts.reduce((s, p) => s + p, 0);
  if (parts.length > 0) parts[0] += rest;
  return allocations.map((a, i) => ({ key: a.key, amountMillimes: parts[i] }));
}
