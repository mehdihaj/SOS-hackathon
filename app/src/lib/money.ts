// Deterministic money helpers. Every amount in the app is an integer number of
// MILLIMES (1 DT = 1000 millimes, the Tunisian dinar has three decimals), so no
// floating point arithmetic ever touches a donation amount.

export type Lang = "fr" | "ar";

export const MILLIMES_PER_DT = 1000;

/** Highest amount a visitor can confirm on this prototype (200 DT). */
export const MAX_CONFIRMABLE_MILLIMES = 200 * MILLIMES_PER_DT;

// Grouping always uses a (narrow) space, the Tunisian convention: a dot would
// read as the millimes separator ("15.547" = 15 dinars 547 millimes).
const GROUPING = new Intl.NumberFormat("fr-TN", { maximumFractionDigits: 0 });

function group(n: number) {
  return GROUPING.format(n);
}

function unit(lang: Lang) {
  return lang === "ar" ? "د.ت" : "DT";
}

/**
 * Prose amount: 3000 -> "3 DT", 2500 -> "2,500 DT" (fr) / "2,500 د.ت" (ar).
 * Whole dinars drop the decimals, like people say them.
 */
export function formatDT(millimes: number, lang: Lang): string {
  const whole = Math.trunc(millimes / MILLIMES_PER_DT);
  const frac = Math.abs(millimes % MILLIMES_PER_DT);
  const text = frac === 0 ? group(whole) : `${group(whole)},${String(frac).padStart(3, "0")}`;
  return `${text} ${unit(lang)}`;
}

/** Printed (receipt/stamp) amount, as a till prints it: 3000 -> "3.000". */
export function formatReceipt(millimes: number): string {
  const whole = Math.trunc(millimes / MILLIMES_PER_DT);
  const frac = Math.abs(millimes % MILLIMES_PER_DT);
  return `${whole}.${String(frac).padStart(3, "0")}`;
}

/** Large round figures: 50000000 -> "50 000 DT". */
export function formatDTRounded(millimes: number, lang: Lang): string {
  return `${group(Math.round(millimes / MILLIMES_PER_DT))} ${unit(lang)}`;
}

export function formatNumber(n: number, lang: Lang, digits = 0): string {
  return new Intl.NumberFormat(lang === "ar" ? "ar-TN" : "fr-TN", { maximumFractionDigits: digits }).format(n);
}

export type AmountInputResult =
  | { ok: true; millimes: number }
  | { ok: false; reason: "empty" | "format" | "zero" | "too_high" };

/**
 * Parses what a visitor types in the correction field.
 * Accepts "3", "3,5", "3.000", "3,000 DT", "2.5 TND". Rejects anything else.
 * Pure string arithmetic: "2,5" -> 2 * 1000 + 500.
 */
export function parseAmountInput(raw: string): AmountInputResult {
  const cleaned = raw
    .trim()
    .replace(/(tnd|dt|د\.?\s?ت)/gi, "")
    .replace(/[\s  ]/g, "")
    .replace(",", ".");
  if (cleaned === "") return { ok: false, reason: "empty" };
  const m = /^(\d{1,4})(?:\.(\d{1,3}))?$/.exec(cleaned);
  if (!m) return { ok: false, reason: "format" };
  const millimes = Number(m[1]) * MILLIMES_PER_DT + Number((m[2] ?? "").padEnd(3, "0") || "0");
  if (millimes <= 0) return { ok: false, reason: "zero" };
  if (millimes > MAX_CONFIRMABLE_MILLIMES) return { ok: false, reason: "too_high" };
  return { ok: true, millimes };
}

/** Millimes -> value for the edit field, e.g. 3000 -> "3,000". */
export function toInputValue(millimes: number): string {
  const whole = Math.trunc(millimes / MILLIMES_PER_DT);
  const frac = String(millimes % MILLIMES_PER_DT).padStart(3, "0");
  return `${whole},${frac}`;
}
