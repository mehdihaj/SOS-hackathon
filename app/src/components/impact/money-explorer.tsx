import { useState } from "react";

import { useLang, useWorld } from "../../i18n/lang";
import { formatDT, formatDTRounded, MILLIMES_PER_DT } from "../../lib/money";
import type { DonationTrace } from "../../lib/allocation/types";
import { AllocationView, DemoChip, formatDate } from "./allocation";

/** "Où vont les dinars ?": amount slider over the weekly demo batch. */
export function MoneyExplorer({ trace }: { trace: DonationTrace }) {
  const { lang } = useLang();
  const w = useWorld();
  const [dinars, setDinars] = useState(3);
  const amount = dinars * MILLIMES_PER_DT;

  return (
    <section id="argent" aria-labelledby="argent-title" className="band band--sky perf-top">
      <div className="band__inner">
        <div className="section-head">
          <h2 id="argent-title" className="section-title">
            {w.explorer.title}
          </h2>
          {trace.source === "demo" && <DemoChip />}
        </div>
        <p className="section-lead">{w.explorer.lead}</p>

        <div className="explorer demo-frame">
          <div className="explorer__top">
            <div className="explorer__slider">
              <label htmlFor="don-slider" className="explorer__label">
                {w.explorer.slider}
              </label>
              <div className="explorer__slider-row">
                <input
                  id="don-slider"
                  type="range"
                  min={1}
                  max={20}
                  step={1}
                  value={dinars}
                  onChange={(e) => setDinars(Number(e.target.value))}
                  className="don-slider"
                  style={{ ["--fill" as string]: `${((dinars - 1) / 19) * 100}%` }}
                  aria-valuetext={formatDT(amount, lang)}
                />
                <output htmlFor="don-slider" className="slider-value" dir="ltr">
                  {formatDT(amount, lang)}
                </output>
              </div>
            </div>
            <div className="batch-ticket">
              <span className="batch-ticket__label">{w.explorer.batchTotal}</span>
              <span className="batch-ticket__value" dir="ltr">
                {formatDTRounded(trace.batch.totalMillimes, lang)}
              </span>
              <span className="batch-ticket__period">
                {w.explorer.period(formatDate(trace.batch.from, lang), formatDate(trace.batch.to, lang))}
              </span>
            </div>
          </div>
          <AllocationView trace={trace} amountMillimes={amount} />
          <p className="demo-frame__foot">
            <span className="demo-chip">{lang === "ar" ? "تجريبي" : "Démo"}</span> {w.explorer.demo}
          </p>
        </div>
      </div>
    </section>
  );
}
