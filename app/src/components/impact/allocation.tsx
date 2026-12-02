import { useState } from "react";

import { useLang } from "../../i18n/lang";
import { IMPACT } from "../../i18n/impact-dict";
import { formatDT, formatDTRounded, type Lang } from "../../lib/money";
import { splitShare } from "../../lib/allocation/demo";
import type { Allocation, AllocationKey, DonationTrace, TraceStep } from "../../lib/allocation/types";

export function useImpact() {
  const { lang } = useLang();
  return IMPACT[lang];
}

export const ALLOC_COLORS: Record<AllocationKey, string> = {
  meals: "#00AEEF",
  transport: "#0077CC",
  furniture: "#0E0868",
  classroom: "#7FD3F5",
  bus: "#3F64B5",
};

export function formatDate(iso: string, lang: Lang) {
  const [y, m, d] = iso.split("-").map(Number);
  return new Intl.DateTimeFormat(lang === "ar" ? "ar-TN" : "fr-TN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(y, m - 1, d)));
}

/** "24 familles nourries…" or "2,3 % du bus financés", from the batch numbers. */
export function batchOutcome(a: Allocation, lang: Lang, t: ReturnType<typeof useImpact>) {
  if (a.mode === "count") return t.alloc.count[a.key](Math.floor(a.amountMillimes / a.unitMillimes));
  const pct = (a.amountMillimes / a.unitMillimes) * 100;
  const pctText = new Intl.NumberFormat(lang === "ar" ? "ar-TN" : "fr-TN", { maximumFractionDigits: 1 }).format(pct);
  return t.alloc.fund(pctText, t.alloc.fundWhat[a.key]);
}

export function DemoChip() {
  const t = useImpact();
  return <span className="demo-chip">{t.demo}</span>;
}

/** Interactive split of a donation (and of the weekly batch) between needs. */
export function AllocationView({ trace, amountMillimes }: { trace: DonationTrace; amountMillimes: number }) {
  const { lang } = useLang();
  const t = useImpact();
  const [selected, setSelected] = useState<AllocationKey>(trace.allocations[0]?.key ?? "meals");
  const shares = splitShare(amountMillimes, trace.allocations);
  const shareOf = (k: AllocationKey) => shares.find((s) => s.key === k)?.amountMillimes ?? 0;
  const current = trace.allocations.find((a) => a.key === selected) ?? trace.allocations[0];

  return (
    <div className="alloc">
      <div className="alloc-bar" role="group" aria-label={t.alloc.pick}>
        {trace.allocations.map((a) => (
          <button
            key={a.key}
            type="button"
            className={a.key === selected ? "alloc-bar__seg is-on" : "alloc-bar__seg"}
            style={{ flexGrow: a.pct, background: ALLOC_COLORS[a.key] }}
            aria-pressed={a.key === selected}
            aria-label={`${t.alloc.labels[a.key]}, ${a.pct} %`}
            onClick={() => setSelected(a.key)}
          >
            <span aria-hidden="true">{a.pct}%</span>
          </button>
        ))}
      </div>

      <div className="alloc-grid">
        <ul className="alloc-legend">
          {trace.allocations.map((a) => (
            <li key={a.key}>
              <button
                type="button"
                className={a.key === selected ? "alloc-item is-on" : "alloc-item"}
                aria-pressed={a.key === selected}
                onClick={() => setSelected(a.key)}
              >
                <span className="alloc-dot" style={{ background: ALLOC_COLORS[a.key] }} aria-hidden="true" />
                <span className="alloc-item__label">{t.alloc.labels[a.key]}</span>
                <span className="alloc-item__amount" dir="ltr">{formatDT(shareOf(a.key), lang)}</span>
              </button>
            </li>
          ))}
        </ul>

        {current && (
          <div className="alloc-detail" aria-live="polite">
            <p className="font-ui text-sm font-bold" style={{ color: ALLOC_COLORS[current.key] === "#7FD3F5" ? "#0077CC" : ALLOC_COLORS[current.key] }}>
              {t.alloc.labels[current.key]} · {current.pct}%
            </p>
            <p className="alloc-detail__you">{t.alloc.yourPart(formatDT(shareOf(current.key), lang))}</p>
            <p className="mt-3 font-ui text-sm font-bold text-ink/70">
              {t.alloc.inBatch} <DemoChip />
            </p>
            <p className="alloc-detail__batch">{batchOutcome(current, lang, t)}</p>
            <p className="mt-1 font-ui text-sm text-ink/70" dir="auto">
              {formatDTRounded(current.amountMillimes, lang)} · {t.alloc.unit(formatDTRounded(current.unitMillimes, lang))}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

/** Parcel-style tracking timeline of the donation. */
export function TraceTimeline({ steps }: { steps: TraceStep[] }) {
  const { lang } = useLang();
  const t = useImpact();
  return (
    <ol className="trace">
      {steps.map((s, i) => (
        <li key={s.key} className={s.status === "done" ? "trace-step is-done" : "trace-step"} style={{ ["--i" as string]: i }}>
          <span className="trace-step__dot" aria-hidden="true">
            {s.status === "done" ? (
              <svg viewBox="0 0 24 24" className="size-4">
                <path fill="currentColor" d="m9.5 16.6-4.1-4.1L4 13.9l5.5 5.5L20 8.9l-1.4-1.4z" />
              </svg>
            ) : null}
          </span>
          <div className="min-w-0">
            <p className="font-display text-base font-bold text-ink">{t.tracker.steps[s.key].title}</p>
            <p className="font-ui text-sm text-ink/75">{t.tracker.steps[s.key].body}</p>
          </div>
          <span className="trace-step__date" dir="ltr">
            {s.date ? formatDate(s.date, lang) : t.tracker.pending}
          </span>
        </li>
      ))}
    </ol>
  );
}

/** Shown on the thank-you screen. */
export function DinarTracker({ trace, amountMillimes }: { trace: DonationTrace; amountMillimes: number }) {
  const { lang } = useLang();
  const t = useImpact();
  const [open, setOpen] = useState(false);
  return (
    <div className="tracker">
      <div className="flex flex-wrap items-center gap-3">
        <h3 className="font-display text-2xl font-extrabold text-sos-navy">{t.tracker.title}</h3>
        {trace.source === "demo" && <DemoChip />}
        <span className="tracker-batch" dir="ltr">{t.tracker.batch(trace.batch.id)}</span>
      </div>
      <p className="mt-1 font-ui text-ink/80">{t.tracker.lead}</p>
      {trace.source === "demo" && <p className="demo-chip demo-chip--block mt-3">{t.demoBanner}</p>}

      {!open ? (
        <button type="button" className="btn-secondary mt-4" onClick={() => setOpen(true)} aria-expanded={false}>
          <TruckIcon />
          {t.tracker.open}
        </button>
      ) : (
        <div className="mt-5 grid gap-6 lg:grid-cols-[1fr_1.3fr]">
          <TraceTimeline steps={trace.steps} />
          <div>
            <p className="font-display text-lg font-bold text-sos-navy">{t.tracker.shareTitle}</p>
            <p className="mb-3 font-ui text-sm text-ink/75">{t.tracker.shareLead(formatDT(amountMillimes, lang))}</p>
            <AllocationView trace={trace} amountMillimes={amountMillimes} />
          </div>
        </div>
      )}
    </div>
  );
}

function TruckIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-5 shrink-0 rtl:-scale-x-100" aria-hidden="true" focusable="false">
      <path
        fill="currentColor"
        d="M3 5h11v3h3.5L21 11.6V17h-1.8a2.7 2.7 0 0 1-5.4 0H9.2a2.7 2.7 0 0 1-5.4 0H3V5Zm11 5v3h5.2l-2.4-3H14ZM6.5 15.8a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.4Zm10 0a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.4Z"
      />
    </svg>
  );
}
