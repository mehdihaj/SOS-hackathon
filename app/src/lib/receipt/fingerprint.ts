// Duplicate-photo guard. After a donation is confirmed we keep a one-way
// SHA-256 fingerprint of the photo FILE, on this device only (localStorage).
// The photo itself is never stored or sent; the fingerprint cannot be turned
// back into the image. Limit: a new photo of the same receipt is a different
// file and is not detected.

const KEY = "ticket-merci-scanned";
const MAX = 100;

export async function fingerprint(file: Blob): Promise<string | null> {
  try {
    const buf = await file.arrayBuffer();
    const hash = await crypto.subtle.digest("SHA-256", buf);
    return Array.from(new Uint8Array(hash), (b) => b.toString(16).padStart(2, "0")).join("");
  } catch {
    return null; // no secure context: skip the guard rather than block the donor
  }
}

function read(): string[] {
  try {
    const v = JSON.parse(window.localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(v) ? v.filter((x) => typeof x === "string") : [];
  } catch {
    return [];
  }
}

export function alreadyScanned(fp: string | null): boolean {
  return !!fp && read().includes(fp);
}

export function rememberScanned(fp: string | null) {
  if (!fp) return;
  try {
    const list = read().filter((x) => x !== fp);
    list.push(fp);
    window.localStorage.setItem(KEY, JSON.stringify(list.slice(-MAX)));
  } catch {
    /* storage unavailable */
  }
}
