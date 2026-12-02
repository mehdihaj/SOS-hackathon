import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { bindings } from "../bindings.server";
import { MAX_CONFIRMABLE_MILLIMES } from "../money";

// The shared counter behind the collective progress gauge.
// PRIVACY: the table stores ONLY a confirmed amount (in millimes). No name,
// e-mail, phone, IP, receipt image, store, ticket number or timestamp.
// These amounts are confirmed by visitors of this prototype and are NOT
// verified donations: the UI labels the gauge as demo data.

export type CollectiveTotals = {
  confirmedMillimes: number;
  confirmedCount: number;
  /** false when the shared counter is unavailable (no database, local dev). */
  live: boolean;
};

const EMPTY: CollectiveTotals = { confirmedMillimes: 0, confirmedCount: 0, live: false };

async function readTotals(): Promise<CollectiveTotals> {
  const { DB } = bindings();
  if (!DB) return EMPTY;
  const row = await DB.prepare(
    "SELECT COALESCE(SUM(amount_millimes), 0) AS total, COUNT(*) AS n FROM confirmed_amounts",
  ).first<{ total: number; n: number }>();
  return { confirmedMillimes: row?.total ?? 0, confirmedCount: row?.n ?? 0, live: true };
}

export const getCollective = createServerFn({ method: "GET" }).handler(async () => {
  try {
    return await readTotals();
  } catch (err) {
    console.error("getCollective failed", err);
    return EMPTY;
  }
});

export const addConfirmedAmount = createServerFn({ method: "POST" })
  .validator(
    z.object({
      amountMillimes: z.number().int().min(1).max(MAX_CONFIRMABLE_MILLIMES),
    }),
  )
  .handler(async ({ data }) => {
    const { DB } = bindings();
    if (!DB) return { ...EMPTY, saved: false };
    try {
      await DB.prepare("INSERT INTO confirmed_amounts (amount_millimes) VALUES (?)")
        .bind(data.amountMillimes)
        .run();
      return { ...(await readTotals()), saved: true };
    } catch (err) {
      console.error("addConfirmedAmount failed", err);
      return { ...EMPTY, saved: false };
    }
  });
