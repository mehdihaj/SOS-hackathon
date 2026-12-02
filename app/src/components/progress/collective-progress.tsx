import { useEffect, useState } from "react";

import { useLang } from "../../i18n/lang";
import { formatDT, formatDTRounded } from "../../lib/money";
import { PROGRESS, progressPercent } from "../../data/progress";

type Props = {
  /** Demo base + amounts confirmed on this prototype, in millimes. */
  totalMillimes: number;
  confirmedCount: number;
  /** Amount just confirmed by this visitor, shown as "+x added". */
  addedMillimes?: number;
  compact?: boolean;
  headingId?: string;
};

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const on = () => setReduced(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return reduced;
}

/** Counts up from 0 to `target` once mounted (skipped with reduced motion). */
function useCountUp(target: number, reduced: boolean) {
  const [value, setValue] = useState(target);
  useEffect(() => {
    if (reduced) {
      setValue(target);
      return;
    }
    let raf = 0;
    const start = performance.now();
    const duration = 1100;
    const tick = (now: number) => {
      const k = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - k, 3);
      setValue(target * eased);
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    setValue(0);
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, reduced]);
  return value;
}

export function CollectiveProgress({ totalMillimes, confirmedCount, addedMillimes, compact, headingId }: Props) {
  const { t, lang } = useLang();
  const pct = progressPercent(totalMillimes);
  const reduced = usePrefersReducedMotion();
  const shown = useCountUp(pct, reduced);
  const [revealed, setRevealed] = useState(false);
  useEffect(() => {
    const id = requestAnimationFrame(() => setRevealed(true));
    return () => cancelAnimationFrame(id);
  }, []);

  const pctText = new Intl.NumberFormat(lang === "ar" ? "ar-TN" : "fr-TN", {
    maximumFractionDigits: 1,
  }).format(pct);
  const shownText = new Intl.NumberFormat(lang === "ar" ? "ar-TN" : "fr-TN", {
    maximumFractionDigits: 0,
  }).format(Math.floor(shown));
  const HeadingTag = compact ? "h3" : "h2";

  return (
    <div className={compact ? "gauge gauge--compact" : "gauge"}>
      <div className="flex flex-wrap items-center gap-3">
        <HeadingTag id={headingId} className="font-display text-2xl font-extrabold text-sos-navy md:text-3xl">
          {t.progress.title}
        </HeadingTag>
        {PROGRESS.isDemo && <span className="demo-chip">{t.progress.demo}</span>}
      </div>
      <p className="mt-2 max-w-2xl font-ui text-ink/85">{t.progress.lead}</p>

      <div className="mt-6 grid gap-6 md:grid-cols-[auto_1fr] md:items-end">
        <p className="gauge-figure">
          <span className="gauge-figure__num" dir="ltr">
            {shownText}
            <span className="gauge-figure__pct">%</span>
          </span>
          <span className="block font-ui text-sm font-bold text-ink/75">{t.progress.reached}</span>
        </p>
        <dl className="grid grid-cols-2 gap-3 font-ui">
          <div className="gauge-stat">
            <dt className="text-xs font-bold text-ink/70">{t.progress.total}</dt>
            <dd className="font-display text-lg font-bold text-ink" dir="ltr">{formatDTRounded(totalMillimes, lang)}</dd>
          </div>
          <div className="gauge-stat">
            <dt className="text-xs font-bold text-ink/70">{t.progress.goal}</dt>
            <dd className="font-display text-lg font-bold text-ink" dir="ltr">
              {formatDTRounded(PROGRESS.goalMillimes, lang)}
            </dd>
          </div>
        </dl>
      </div>

      <div
        className="gauge-track mt-6"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={pct}
        aria-valuetext={t.progress.aria(pctText)}
        aria-label={t.progress.title}
      >
        <span className="gauge-track__fill" style={{ transform: `scaleX(${revealed ? pct / 100 : 0})` }} />
        {PROGRESS.milestones.map((m) => (
          <span
            key={m.key}
            className={pct >= m.pct ? "gauge-tick is-on" : "gauge-tick"}
            style={{ insetInlineStart: `${m.pct}%` }}
            aria-hidden="true"
          />
        ))}
      </div>

      {addedMillimes !== undefined && addedMillimes > 0 && (
        <p className="added-pill mt-4" dir="auto">
          {t.thanks.added(formatDT(addedMillimes, lang))}
        </p>
      )}

      <h4 className="mt-7 font-display text-lg font-bold text-sos-navy">{t.progress.milestonesTitle}</h4>
      <ol className="milestones mt-3">
        {PROGRESS.milestones.map((m) => {
          const on = pct >= m.pct;
          return (
            <li key={m.key} className={on ? "milestone is-on" : "milestone"}>
              <span className="milestone__pct" dir="ltr">{m.pct}%</span>
              <span className="milestone__label">{t.progress.milestones[m.key]}</span>
              <span className={on ? "status-chip status-chip--ok" : "status-chip status-chip--locked"}>
                {on ? t.progress.unlocked : t.progress.locked}
              </span>
            </li>
          );
        })}
      </ol>
      <p className="mt-3 font-ui text-sm text-ink/70">{t.progress.milestoneNote}</p>
      <p className="demo-note mt-4">
        <span className="demo-chip">{t.progress.demo}</span> {t.progress.demoNote} {t.progress.confirmedHere(confirmedCount)}
      </p>
    </div>
  );
}
