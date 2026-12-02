import { useState } from "react";

import { useLang, useWorld } from "../../i18n/lang";
import { IMPACT } from "../../i18n/impact-dict";
import { formatDT, formatDTRounded, formatNumber, type Lang } from "../../lib/money";
import { splitShare } from "../../lib/allocation/demo";
import type { Allocation, AllocationKey, DonationTrace, TraceStep } from "../../lib/allocation/types";
import { StampIcon, type StampIconName } from "../stamp/stamp";

export function useImpact() {
  const { lang } = useLang();
  return IMPACT[lang];
}

/** Ink per use: SOS blues and a sky tint (rose stays reserved for the donor). */
export const ALLOC_INK: Record<AllocationKey, { bg: string; fg: string }> = {
  meals: { bg: "#00AEEF", fg: "#0E0868" },
  supplies: { bg: "#7FD3F5", fg: "#0E0868" },
  furniture: { bg: "#FFFFFF", fg: "#0E0868" },
  bus: { bg: "#0077CC", fg: "#FFFFFF" },
  classroom: { bg: "#0E0868", fg: "#FFFFFF" },
};

const ALLOC_ICON: Record<AllocationKey, StampIconName> = {
  meals: "bowl",
  supplies: "pencil",
  furniture: "desk",
  bus: "bus",
  classroom: "house",
};

export function formatDate(iso: string, lang: Lang) {
  const [y, m, d] = iso.split("-").map(Number);
  return new Intl.DateTimeFormat(lang === "ar" ? "ar-TN" : "fr-TN", {
    day: "2-digit",
    month: "2-digit",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(y, m - 1, d)));
}

/** "31 familles nourries…" or "2,3 % du bus financés", from the batch numbers. */
export function batchOutcome(a: Allocation, lang: Lang, w: ReturnType<typeof useWorld>) {
  if (a.mode === "count") return w.alloc.count[a.key](Math.floor(a.amountMillimes / a.unitMillimes));
  const pct = (a.amountMillimes / a.unitMillimes) * 100;
  return w.alloc.fund(formatNumber(pct, lang, 1), w.alloc.fundWhat[a.key]);
}

export function DemoChip() {
  const t = useImpact();
  return <span className="demo-chip">{t.demo}</span>;
}

/**
 * A strip of five perforated stamps, sized by their share of the batch.
 * Tapping a stamp shows the equivalent of the chosen amount and what the
 * whole weekly batch funds (all demo).
 */
export function AllocationView({ trace, amountMillimes }: { trace: DonationTrace; amountMillimes: number }) {
  const { lang } = useLang();
  const w = useWorld();
  const [selected, setSelected] = useState<AllocationKey>(trace.allocations[0]?.key ?? "meals");
  const shares = splitShare(amountMillimes, trace.allocations);
  const shareOf = (k: AllocationKey) => shares.find((s) => s.key === k)?.amountMillimes ?? 0;
  const current = trace.allocations.find((a) => a.key === selected) ?? trace.allocations[0];

  return (
    <div className="alloc">
      <p className="alloc__lead">{w.alloc.ifYours(formatDT(amountMillimes, lang))}</p>
      <div className="alloc-strip" role="group" aria-label={w.alloc.ifYours(formatDT(amountMillimes, lang))}>
        {trace.allocations.map((a) => (
          <button
            key={a.key}
            type="button"
            className={a.key === selected ? "alloc-stamp is-on" : "alloc-stamp"}
            style={{ flexGrow: a.pct, ["--alloc-bg" as string]: ALLOC_INK[a.key].bg, ["--alloc-fg" as string]: ALLOC_INK[a.key].fg }}
            aria-pressed={a.key === selected}
            onClick={() => setSelected(a.key)}
            data-cursor={w.alloc.labels[a.key]}
          >
            <span className="alloc-stamp__field">
              <StampIcon name={ALLOC_ICON[a.key]} className="alloc-stamp__icon" />
              <span className="alloc-stamp__amount" dir="ltr">
                {formatDT(shareOf(a.key), lang)}
              </span>
              <span className="alloc-stamp__label">{w.alloc.labels[a.key]}</span>
              <span className="alloc-stamp__pct" dir="ltr">
                {a.pct}%
              </span>
            </span>
          </button>
        ))}
      </div>

      {current && (
        <div className="alloc-detail" aria-live="polite">
          <p className="alloc-detail__kicker">
            <span className="alloc-dot" style={{ background: ALLOC_INK[current.key].bg }} aria-hidden="true" />
            {w.alloc.labels[current.key]} · {current.pct}%
          </p>
          <p className="alloc-detail__you">
            {w.alloc.equivalent} : <strong dir="ltr">{formatDT(shareOf(current.key), lang)}</strong>
          </p>
          <p className="alloc-detail__batch-label">{w.alloc.inBatch}</p>
          <p className="alloc-detail__batch">{batchOutcome(current, lang, w)}</p>
          <p className="alloc-detail__unit" dir="auto">
            {formatDTRounded(current.amountMillimes, lang)} · {w.alloc.unit(formatDTRounded(current.unitMillimes, lang))}
          </p>
        </div>
      )}
    </div>
  );
}

/** Postmark tracking: done steps are cancelled in ink, planned ones are dashed. */
export function TraceTimeline({ steps }: { steps: TraceStep[] }) {
  const { lang } = useLang();
  const w = useWorld();
  return (
    <ol className="trace">
      {steps.map((s, i) => (
        <li key={s.key} className={`trace-step trace-step--${s.status}`} style={{ ["--i" as string]: i }}>
          <span className="trace-step__mark" aria-hidden="true">
            {s.status === "done" ? (
              <svg viewBox="0 0 48 48">
                <circle cx="24" cy="24" r="21" fill="none" stroke="currentColor" strokeWidth="3" />
                <path d="m15 24 6 6 12-13" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            ) : (
              <svg viewBox="0 0 48 48">
                <circle cx="24" cy="24" r="21" fill="none" stroke="currentColor" strokeWidth="2.5" strokeDasharray="5 5" />
              </svg>
            )}
          </span>
          <span className="trace-step__title">{w.tracker.steps[s.key]}</span>
          <span className="trace-step__date">
            {s.status === "done" && s.date && (
              <>
                {w.tracker.done} · <span dir="ltr">{formatDate(s.date, lang)}</span>
              </>
            )}
            {s.status === "planned" && s.date && (
              <>
                {w.tracker.planned} · <span dir="ltr">~{formatDate(s.date, lang)}</span>
              </>
            )}
            {s.status === "pending" && w.tracker.pending}
          </span>
        </li>
      ))}
    </ol>
  );
}

/** Shown on the thank-you screen, after "Suivre mon dinar". */
export function DinarTracker({ trace, amountMillimes }: { trace: DonationTrace; amountMillimes: number }) {
  const w = useWorld();
  const t = useImpact();
  const week = trace.batch.id.replace(/^LOT-(\d{4})-S(\d+)$/, "$2 · $1");
  return (
    <div className="tracker">
      <div className="tracker__head">
        <h3 tabIndex={-1} className="tracker__title">
          {w.tracker.title}
        </h3>
        {trace.source === "demo" && <DemoChip />}
        <span className="tracker__batch">{w.tracker.batch(week)}</span>
      </div>
      <p className="tracker__lead">{w.tracker.lead}</p>
      {trace.source === "demo" && <p className="demo-frame-note demo-frame-note--light">{t.demoBanner}</p>}
      <div className="tracker__grid">
        <TraceTimeline steps={trace.steps} />
        <AllocationView trace={trace} amountMillimes={amountMillimes} />
      </div>
    </div>
  );
}
