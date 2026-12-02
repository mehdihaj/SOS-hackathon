// Deterministic receipt parser. It takes raw OCR text and returns CANDIDATE
// donation lines ("Don volontaire SOS", usually printed truncated as
// "DON VOLONTAI") plus their sum, in millimes. The visitor always confirms or
// corrects the result: OCR output is never treated as a verified fact.
//
// Rules:
//  - only lines whose label looks like "DON VOLONTAI(RE)" count;
//  - TOTAL / ESPECES / NET A PAYER lines are always ignored, so the purchase
//    total can never be mistaken for the donation;
//  - the amount of a line is its RIGHT-MOST well-formed amount (the line total
//    column), which already includes the quantity;
//  - several donation lines are summed.

import { MILLIMES_PER_DT } from "../money";

export type Confidence = "high" | "low";

export type LowReason = "repaired" | "partial" | "no_amount" | "unusual";

export type DonationLine = {
  /** The raw OCR text of this donation line only (never other receipt lines). */
  raw: string;
  amountMillimes: number | null;
  confidence: Confidence;
  reason?: LowReason;
};

export type ParseStatus = "found" | "uncertain" | "not_found";

export type ParseResult = {
  lines: DonationLine[];
  totalMillimes: number;
  status: ParseStatus;
};

const LABEL_TARGETS = ["DONVOLONTAI", "DONSOS"];
const MAX_LABEL_DISTANCE = 2;
// Anything on these lines is never a donation, whatever the OCR says.
const EXCLUDED_WORDS = ["TOTAL", "ESPECE", "NETAPAYER", "RENDU", "SOUSTOTAL", "MONNAIE"];
// A single checkout donation above this is suspicious: shown "to check".
const UNUSUAL_LINE_MILLIMES = 50 * MILLIMES_PER_DT;

// Digits OCR commonly produces inside words.
const LETTER_FIXES: Record<string, string> = {
  "0": "O",
  "1": "I",
  "|": "I",
  "!": "I",
  "5": "S",
  "7": "T",
  "4": "A",
  "8": "B",
  $: "S",
};

// Letters OCR commonly produces inside numbers.
const DIGIT_FIXES: Record<string, string> = {
  O: "0",
  o: "0",
  D: "0",
  Q: "0",
  C: "0",
  c: "0",
  "(": "0",
  ")": "0",
  "|": "1",
  l: "1",
  I: "1",
  "!": "1",
  S: "5",
};

function stripAccents(s: string) {
  return s.normalize("NFD").replace(/[̀-ͯ]/g, "");
}

function lettersOnly(s: string): string {
  let out = "";
  for (const ch of stripAccents(s).toUpperCase()) {
    if (ch >= "A" && ch <= "Z") out += ch;
    else if (LETTER_FIXES[ch]) out += LETTER_FIXES[ch];
  }
  return out;
}

/** Smallest edit distance between `pattern` and any substring of `text`. */
function approxSubstringDistance(pattern: string, text: string): number {
  let prev = new Array<number>(text.length + 1).fill(0);
  for (let i = 1; i <= pattern.length; i++) {
    const cur = [i];
    for (let j = 1; j <= text.length; j++) {
      cur[j] = Math.min(
        prev[j] + 1,
        cur[j - 1] + 1,
        prev[j - 1] + (pattern[i - 1] === text[j - 1] ? 0 : 1),
      );
    }
    prev = cur;
  }
  return Math.min(...prev);
}

type AmountHit = { index: number; millimes: number; clean: boolean; partial: boolean };

const CLEAN_AMOUNT = /(?<![\d.,])(\d{1,4})[.,](\d{3})(?!\d)/g;
const FUZZY_AMOUNT = /([0-9OoDQCc()|lI!S]{1,4})\s?[.,]\s?([0-9OoDQCc()|lI!S]{2,3})(?![0-9])/g;

function toDigits(s: string): string | null {
  let out = "";
  for (const ch of s) {
    if (ch >= "0" && ch <= "9") out += ch;
    else if (DIGIT_FIXES[ch]) out += DIGIT_FIXES[ch];
    else return null;
  }
  return out;
}

function findAmounts(line: string): AmountHit[] {
  const hits: AmountHit[] = [];
  for (const m of line.matchAll(CLEAN_AMOUNT)) {
    hits.push({
      index: m.index ?? 0,
      millimes: Number(m[1]) * MILLIMES_PER_DT + Number(m[2]),
      clean: true,
      partial: false,
    });
  }
  if (hits.length > 0) return hits;
  for (const m of line.matchAll(FUZZY_AMOUNT)) {
    const whole = toDigits(m[1]);
    const frac = toDigits(m[2]);
    // A repaired amount must still start with a real digit.
    if (!whole || !frac || !/\d/.test(m[1][0] ?? "")) continue;
    hits.push({
      index: m.index ?? 0,
      millimes: Number(whole) * MILLIMES_PER_DT + Number(frac.padEnd(3, "0")),
      clean: false,
      partial: frac.length < 3,
    });
  }
  return hits;
}

function isExcluded(letters: string): boolean {
  return EXCLUDED_WORDS.some((w) =>
    w.length <= 5 ? letters.includes(w) : approxSubstringDistance(w, letters) <= 1,
  );
}

function isDonationLabel(labelLetters: string): boolean {
  return LABEL_TARGETS.some(
    (t) =>
      approxSubstringDistance(t, labelLetters) <=
      (t.length > 8 ? MAX_LABEL_DISTANCE : 0),
  );
}

export function parseReceiptText(text: string): ParseResult {
  const lines: DonationLine[] = [];

  for (const rawLine of text.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (line.length < 6) continue;

    const amounts = findAmounts(line);
    const labelPart = amounts.length > 0 ? line.slice(0, amounts[0].index) : line;
    const labelLetters = lettersOnly(labelPart);

    if (isExcluded(lettersOnly(line))) continue;
    if (!isDonationLabel(labelLetters)) continue;

    const last = amounts[amounts.length - 1];
    if (!last) {
      lines.push({ raw: line, amountMillimes: null, confidence: "low", reason: "no_amount" });
      continue;
    }
    let confidence: Confidence = "high";
    let reason: LowReason | undefined;
    if (!last.clean) {
      confidence = "low";
      reason = last.partial ? "partial" : "repaired";
    } else if (last.millimes <= 0 || last.millimes > UNUSUAL_LINE_MILLIMES) {
      confidence = "low";
      reason = "unusual";
    }
    lines.push({ raw: line, amountMillimes: last.millimes, confidence, reason });
  }

  const totalMillimes = lines.reduce((sum, l) => sum + (l.amountMillimes ?? 0), 0);
  const status: ParseStatus =
    lines.length === 0
      ? "not_found"
      : lines.some((l) => l.confidence === "low") || totalMillimes <= 0
        ? "uncertain"
        : "found";

  return { lines, totalMillimes, status };
}

/** True when one OCR line, on its own, is a donation line (used to locate it on the photo). */
export function isDonationLineText(line: string): boolean {
  return parseReceiptText(line).lines.length > 0;
}
