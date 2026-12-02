// Contract for "where did my dinar go". Today a DEMO provider fills it
// (lib/allocation/demo.ts). To connect the real SOS database later, implement
// the same shape in a server-side provider and return it from
// lib/api/trace.functions.ts with `source: "sos"`. The UI already reads only
// this contract and shows "Démo" badges whenever `source === "demo"`.

export type AllocationKey = "meals" | "supplies" | "furniture" | "bus" | "classroom";

export type Allocation = {
  key: AllocationKey;
  /** Share of the pooled batch, in percent (all shares sum to 100). */
  pct: number;
  /** Amount of the batch assigned to this use, in millimes. */
  amountMillimes: number;
  /** Cost of one unit of this use (one family-month of meals, one desk...), in millimes. */
  unitMillimes: number;
  /**
   * "count": whole units funded (e.g. 24 families fed for a month).
   * "fund": a big purchase being saved for (e.g. 3 % of a school bus).
   */
  mode: "count" | "fund";
};

export type TraceStepKey = "received" | "transferred" | "pooled" | "allocated" | "spent";

export type TraceStep = {
  key: TraceStepKey;
  /** done: happened; planned: expected date (demo); pending: waiting for SOS data. */
  status: "done" | "planned" | "pending";
  /** ISO date (YYYY-MM-DD) or null when not reached yet. */
  date: string | null;
};

export type DonationTrace = {
  source: "demo" | "sos";
  batch: {
    id: string;
    /** Total pooled from all checkout donations in this batch, in millimes. */
    totalMillimes: number;
    /** Human period label key data: ISO dates. */
    from: string;
    to: string;
  };
  allocations: Allocation[];
  steps: TraceStep[];
};
