// Deterministic money helpers. Every amount in the app is an integer number of
// MILLIMES (1 DT = 1000 millimes, the Tunisian dinar has three decimals), so no
// floating point arithmetic ever touches a donation amount.

export type Lang = "fr" | "ar";

export const MILLIMES_PER_DT = 1000;

/** Highest amount a visitor can confirm on this prototype (200 DT). */
export const MAX_CONFIRMABLE_MILLIMES = 200 * MILLIMES_PER_DT;

function locale(lang: Lang) {
  // ar-TN keeps Latin digits, which match the digits printed on the receipt.
  return lang === "ar" ? "ar-TN" : "fr-TN";
}

/** 3000 -> "3,000 DT" (fr) or "3,000 د.ت" (ar). Always three decimals, like a receipt. */
export function formatDT(millimes: number, lang: Lang): string {
  const whole = Math.trunc(millimes / MILLIMES_PER_DT);
  const frac = Math.abs(millimes % MILLIMES_PER_DT);
  const wholeText = new Intl.NumberFormat(locale(lang), { maximumFractionDigits: 0 }).format(
    whole,
  );
  const sep = lang === "ar" ? "," : ",";
  const text = `${wholeText}${sep}${String(frac).padStart(3, "0")}`;
  return lang === "ar" ? `${text} د.ت` : `${text} DT`;
}

/** Large round figures for goals: 50000000 -> "50 000 DT". */
export function formatDTRounded(millimes: number, lang: Lang): string {
  const dt = Math.round(millimes / MILLIMES_PER_DT);
  const text = new Intl.NumberFormat(locale(lang), { maximumFractionDigits: 0 }).format(dt);
  return lang === "ar" ? `${text} د.ت` : `${text} DT`;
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
