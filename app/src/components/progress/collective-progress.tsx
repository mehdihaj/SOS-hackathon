import { useRef } from "react";

import { useLang, useWorld } from "../../i18n/lang";
import { IMPACT } from "../../i18n/impact-dict";
import { formatDT, formatDTRounded, formatNumber } from "../../lib/money";
import { useCountUp, useInViewOnce } from "../../lib/motion";
import { PROGRESS, progressPercent } from "../../data/progress";

type Props = {
  /** Demo base + amounts confirmed on this prototype, in millimes. */
  totalMillimes: number;
  /** Total before this visitor's confirmation (animates the difference). */
  beforeMillimes?: number;
  addedMillimes?: number;
  confirmedCount: number;
  compact?: boolean;
  headingId?: string;
};

/**
 * The collective sheet (demo): 100 stamps, one per percent of the goal.
 * Filled stamps are inked cyan; the stamp being filled shows its fraction and,
 * after a confirmation, the visitor's sliver flagged in rose.
 */
export function CollectiveSheet({ totalMillimes, beforeMillimes, addedMillimes, confirmedCount, compact, headingId }: Props) {
  const { lang } = useLang();
  const w = useWorld();
  const ref = useRef<HTMLDivElement | null>(null);
  const seen = useInViewOnce(ref);
  const pct = progressPercent(totalMillimes);
  const pctBefore = progressPercent(beforeMillimes ?? totalMillimes);
  const shown = useCountUp(pct, { from: compact ? pctBefore : 0, duration: compact ? 1100 : 1300, run: seen });
  const filled = Math.floor(pct);
  const partial = pct - filled;
  const pctText = formatNumber(pct, lang, 1);
  const Heading = compact ? "h3" : "h2";

  if (compact) {
    return (
      <div ref={ref} className="mini-sheet" data-seen={seen ? "1" : "0"}>
        <div className="mini-sheet__head">
          <Heading className="mini-sheet__title">{w.sheet.title}</Heading>
          <span className="demo-chip">{IMPACT[lang].demo}</span>
        </div>
        <div className="mini-sheet__row">
          <span className="mini-sheet__pct" dir="ltr">
            {formatNumber(shown, lang, 1)}
            <small>%</small>
          </span>
          {addedMillimes ? (
            <span className="you-flag">
              <bdi>{w.sheet.you(formatDT(addedMillimes, lang))}</bdi>
            </span>
          ) : null}
        </div>
        <div
          className="mini-sheet__track"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(pct)}
          aria-valuetext={w.sheet.aria(pctText)}
          aria-label={w.sheet.title}
        >
          <span className="mini-sheet__fill" style={{ transform: `scaleX(${seen ? shown / 100 : pctBefore / 100})` }} />
          <span className="mini-sheet__you" style={{ insetInlineStart: `${pct}%` }} aria-hidden="true" />
        </div>
        <p className="mini-sheet__note">{w.sheet.demo}</p>
      </div>
    );
  }

  const milestoneCell = (at: number) => Math.min(99, Math.ceil((at / PROGRESS.goalMillimes) * 100) - 1);
  const marks = new Map(PROGRESS.milestones.map((m) => [milestoneCell(m.atMillimes), m.key]));

  return (
    <div ref={ref} className="sheet" data-seen={seen ? "1" : "0"}>
      <div className="sheet__intro">
        <Heading id={headingId} className="section-title">
          {w.sheet.title}
        </Heading>
        <p className="section-lead">{w.sheet.lead}</p>
        <p className="sheet__figure" dir="ltr">
          {formatNumber(shown, lang, 0)}
          <small>%</small>
        </p>
        <p className="sheet__figure-label">{w.sheet.reached}</p>
        <dl className="sheet__stats">
          <div>
            <dt>{w.sheet.total}</dt>
            <dd dir="ltr">{formatDTRounded(totalMillimes, lang)}</dd>
          </div>
          <div>
            <dt>{w.sheet.goal}</dt>
            <dd dir="ltr">{formatDTRounded(PROGRESS.goalMillimes, lang)}</dd>
          </div>
        </dl>
        <p className="demo-frame-note">
          <span className="demo-chip">{IMPACT[lang].demo}</span> {w.sheet.demo} {w.sheet.confirmedHere(confirmedCount)}
        </p>
      </div>

      <div className="sheet__grid-wrap">
        <div
          className="sheet__grid"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(pct)}
          aria-valuetext={w.sheet.aria(pctText)}
          aria-label={w.sheet.title}
        >
          {Array.from({ length: 100 }, (_, i) => {
            const state = i < filled ? "full" : i === filled ? "part" : "empty";
            const mark = marks.get(i);
            return (
              <span
                key={i}
                className={`cell cell--${state}${mark ? " cell--mark" : ""}`}
                style={{ ["--i" as string]: i, ["--part" as string]: state === "part" ? partial : 0 }}
                aria-hidden="true"
              />
            );
          })}
        </div>
        <ol className="sheet__milestones">
          {PROGRESS.milestones.map((m) => {
            const on = totalMillimes >= m.atMillimes;
            return (
              <li key={m.key} className={on ? "is-on" : ""}>
                <span className="sheet__milestone-pct" dir="ltr">
                  {Math.round((m.atMillimes / PROGRESS.goalMillimes) * 100)}%
                </span>
                <span className="sheet__milestone-label">{w.sheet.milestones[m.key]}</span>
                <span className={on ? "status-chip status-chip--ok" : "status-chip status-chip--locked"}>
                  {on ? w.sheet.unlocked : w.sheet.locked}
                </span>
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}

/** Back-compat name used by older imports. */
export const CollectiveProgress = CollectiveSheet;
