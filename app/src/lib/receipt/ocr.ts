// In-browser OCR with Tesseract.js. The receipt photo is decoded, cleaned up
// and read entirely on the visitor's device: it is never uploaded. Tesseract
// downloads its engine and English language data from a public CDN the first
// time (code and model files only; no image leaves the browser).
//
// Client-only: call it from an event handler, never during render.

import { isDonationLineText, parseReceiptText, type ParseResult } from "./parse";

export type OcrProgress = { phase: "loading" | "reading"; pct: number };

/** A donation line's position on the photo, as fractions (0..1) of its width and height. */
export type LineBox = { x: number; y: number; w: number; h: number };

/** confidence: Tesseract mean word confidence, 0-100. */
export type OcrOutcome = { result: ParseResult; boxes: LineBox[]; confidence: number };

type OcrLine = { text: string; bbox: { x0: number; y0: number; x1: number; y1: number } };

function collectLines(data: unknown): OcrLine[] {
  const out: OcrLine[] = [];
  const blocks = (data as { blocks?: { paragraphs?: { lines?: OcrLine[] }[] }[] | null }).blocks ?? [];
  for (const b of blocks) for (const p of b.paragraphs ?? []) for (const l of p.lines ?? []) out.push(l);
  return out;
}

export class OcrCancelled extends Error {
  constructor() {
    super("cancelled");
  }
}

export class ImageDecodeError extends Error {}

const MAX_SIDE = 2000;
const MIN_SIDE = 1400;

/** Decode, orient, resize, grayscale and contrast-stretch the photo. */
async function prepareImage(file: Blob): Promise<HTMLCanvasElement> {
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch {
    throw new ImageDecodeError("decode");
  }
  const longest = Math.max(bitmap.width, bitmap.height);
  let scale = Math.min(1, MAX_SIDE / longest);
  if (longest * scale < MIN_SIDE) scale = MIN_SIDE / longest;
  const w = Math.round(bitmap.width * scale);
  const h = Math.round(bitmap.height * scale);

  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) throw new ImageDecodeError("canvas");
  ctx.drawImage(bitmap, 0, 0, w, h);
  bitmap.close();

  const img = ctx.getImageData(0, 0, w, h);
  const px = img.data;
  const hist = new Uint32Array(256);
  for (let i = 0; i < px.length; i += 4) {
    const g = Math.round(px[i] * 0.299 + px[i + 1] * 0.587 + px[i + 2] * 0.114);
    px[i] = g;
    hist[g]++;
  }
  // Stretch between the 2nd and 98th percentiles: faded thermal ink gets darker.
  const total = w * h;
  let lo = 0;
  let hi = 255;
  for (let acc = 0, v = 0; v < 256; v++) {
    acc += hist[v];
    if (acc >= total * 0.02) {
      lo = v;
      break;
    }
  }
  for (let acc = 0, v = 255; v >= 0; v--) {
    acc += hist[v];
    if (acc >= total * 0.02) {
      hi = v;
      break;
    }
  }
  const range = Math.max(1, hi - lo);
  for (let i = 0; i < px.length; i += 4) {
    const g = Math.max(0, Math.min(255, ((px[i] - lo) * 255) / range));
    px[i] = px[i + 1] = px[i + 2] = g;
  }
  ctx.putImageData(img, 0, 0);
  return canvas;
}

/**
 * Reads the receipt and returns the parsed donation candidates.
 * Runs a second layout pass only if the first finds no donation line.
 */
export async function readReceipt(
  file: Blob,
  onProgress: (p: OcrProgress) => void,
  signal: AbortSignal,
): Promise<OcrOutcome> {
  if (import.meta.env.SSR) throw new Error("OCR is browser-only");

  onProgress({ phase: "loading", pct: 0 });
  const canvas = await prepareImage(file);
  if (signal.aborted) throw new OcrCancelled();

  const Tesseract = await import("tesseract.js");
  let pass = 0;
  const passes = 2;
  const worker = await Tesseract.createWorker("eng", Tesseract.OEM.LSTM_ONLY, {
    logger: (m: { status: string; progress: number }) => {
      if (m.status === "recognizing text") {
        const pct = Math.round(((pass + m.progress) / passes) * 100);
        onProgress({ phase: "reading", pct: Math.min(99, pct) });
      } else {
        onProgress({ phase: "loading", pct: Math.round(m.progress * 100) });
      }
    },
  });
  const abort = () => void worker.terminate();
  signal.addEventListener("abort", abort, { once: true });

  try {
    await worker.setParameters({
      tessedit_pageseg_mode: Tesseract.PSM.SINGLE_BLOCK,
      preserve_interword_spaces: "1",
    });
    const W = canvas.width;
    const H = canvas.height;
    let data = (await worker.recognize(canvas, {}, { text: true, blocks: true })).data;
    let result = parseReceiptText(data.text);
    if (signal.aborted) throw new OcrCancelled();

    if (result.status === "not_found") {
      pass = 1;
      await worker.setParameters({ tessedit_pageseg_mode: Tesseract.PSM.SINGLE_COLUMN });
      data = (await worker.recognize(canvas, {}, { text: true, blocks: true })).data;
      result = parseReceiptText(data.text);
      if (signal.aborted) throw new OcrCancelled();
    }
    // Where the donation lines sit on the photo (for the highlight sweep).
    const boxes: LineBox[] = collectLines(data)
      .filter((l) => isDonationLineText(l.text))
      .map((l) => ({
        x: l.bbox.x0 / W,
        y: l.bbox.y0 / H,
        w: (l.bbox.x1 - l.bbox.x0) / W,
        h: (l.bbox.y1 - l.bbox.y0) / H,
      }));
    onProgress({ phase: "reading", pct: 100 });
    return { result, boxes, confidence: typeof data.confidence === "number" ? data.confidence : 0 };
  } catch (err) {
    if (signal.aborted) throw new OcrCancelled();
    throw err;
  } finally {
    signal.removeEventListener("abort", abort);
    void worker.terminate().catch(() => undefined);
    // Drop the processed pixels right away.
    canvas.width = 0;
    canvas.height = 0;
  }
}
