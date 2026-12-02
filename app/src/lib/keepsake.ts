// "Garder mon timbre": draws the thank-you stamp on a canvas and hands it to
// the visitor (share sheet, or a download). The image contains only the
// confirmed amount and today's date: no name, no receipt details.
// Client-only: call from an event handler.

import { formatDT, type Lang } from "./money";

const CYAN = "#00AEEF";
const NAVY = "#0E0868";
const ROSE = "#C82A45";

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

function heart(ctx: CanvasRenderingContext2D, cx: number, cy: number, s: number) {
  ctx.beginPath();
  ctx.moveTo(cx, cy + s * 0.9);
  ctx.bezierCurveTo(cx - s * 1.6, cy - s * 0.1, cx - s * 0.9, cy - s * 1.3, cx, cy - s * 0.45);
  ctx.bezierCurveTo(cx + s * 0.9, cy - s * 1.3, cx + s * 1.6, cy - s * 0.1, cx, cy + s * 0.9);
  ctx.fill();
}

export async function drawStampPng(opts: {
  millimes: number;
  lang: Lang;
  date: string;
  labels: { issue: string; merci: string; proto: string; wish?: string };
}): Promise<Blob> {
  const W = 900;
  const H = 1120;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const ctx = c.getContext("2d");
  if (!ctx) throw new Error("canvas");
  await document.fonts?.ready;

  // Background
  ctx.fillStyle = NAVY;
  ctx.fillRect(0, 0, W, H);

  // Perforated white frame
  const m = 70;
  const fw = W - 2 * m;
  const fh = H - 2 * m - 60;
  ctx.fillStyle = "#fff";
  ctx.fillRect(m, m, fw, fh);
  ctx.globalCompositeOperation = "destination-out";
  const r = 13;
  const step = 38;
  for (let x = m; x <= m + fw + 1; x += step) {
    for (const y of [m, m + fh]) {
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  for (let y = m; y <= m + fh + 1; y += step) {
    for (const x of [m, m + fw]) {
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.globalCompositeOperation = "source-over";

  // Inked field
  const p = 38;
  ctx.fillStyle = CYAN;
  ctx.fillRect(m + p, m + p, fw - 2 * p, fh - 2 * p);

  const cx = W / 2;
  ctx.textAlign = "center";
  ctx.fillStyle = NAVY;
  ctx.font = '700 30px "Quicksand", "Cairo", sans-serif';
  ctx.fillText(opts.labels.issue, cx, m + p + 70);

  // Official SOS icon, unmodified, on a white disc so it stays visible.
  try {
    const icon = await loadImage("/brand/sos-icon.png");
    ctx.fillStyle = "#fff";
    ctx.beginPath();
    ctx.arc(cx, m + p + 210, 112, 0, Math.PI * 2);
    ctx.fill();
    const iw = 170;
    const ih = (iw * icon.height) / icon.width;
    ctx.drawImage(icon, cx - iw / 2, m + p + 210 - ih / 2, iw, ih);
  } catch {
    /* icon unavailable: the stamp still works without it */
  }

  ctx.fillStyle = NAVY;
  ctx.font = '900 150px "Cairo", sans-serif';
  ctx.fillText(formatDT(opts.millimes, opts.lang), cx, m + p + 520);

  ctx.fillStyle = ROSE;
  heart(ctx, cx, m + p + 610, 40);

  ctx.fillStyle = NAVY;
  ctx.font = '900 96px "Cairo", sans-serif';
  ctx.fillText(opts.labels.merci, cx, m + p + 770);

  ctx.font = '700 28px "Quicksand", "Cairo", sans-serif';
  ctx.fillText(opts.date, cx, m + p + 830);
  if (opts.labels.wish) {
    ctx.font = '700 30px "Cairo", sans-serif';
    ctx.fillText(opts.labels.wish, cx, m + p + 880);
  }

  // Postmark ring
  ctx.strokeStyle = "rgba(14,8,104,0.85)";
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(W - m - 60, m + 70, 110, 0, Math.PI * 2);
  ctx.stroke();
  ctx.lineWidth = 5;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    for (let x = W - m - 330; x <= W - m - 160; x += 4) {
      const y = m + 30 + i * 26 + Math.sin((x / 26) * Math.PI) * 7;
      if (x === W - m - 330) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  ctx.fillStyle = "rgba(255,255,255,0.85)";
  ctx.font = '700 26px "Quicksand", "Cairo", sans-serif';
  ctx.fillText(opts.labels.proto, cx, H - 50);

  return new Promise((resolve, reject) => c.toBlob((b) => (b ? resolve(b) : reject(new Error("blob"))), "image/png"));
}

/** Share sheet when the device supports files, otherwise a download. */
export async function shareOrDownload(blob: Blob, filename: string): Promise<"shared" | "downloaded"> {
  const file = new File([blob], filename, { type: "image/png" });
  const nav = navigator as Navigator & { canShare?: (d: ShareData) => boolean };
  if (nav.canShare?.({ files: [file] })) {
    try {
      await nav.share({ files: [file] });
      return "shared";
    } catch {
      /* cancelled: fall back to download */
    }
  }
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 2000);
  return "downloaded";
}
