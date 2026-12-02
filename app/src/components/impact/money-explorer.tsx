import { useState } from "react";

import { useLang } from "../../i18n/lang";
import { formatDT, formatDTRounded, MILLIMES_PER_DT } from "../../lib/money";
import type { DonationTrace } from "../../lib/allocation/types";
import { AllocationView, DemoChip, formatDate, useImpact } from "./allocation";

/** Public "Où va l'argent ?" section with a donation slider (demo data). */
export function MoneyExplorer({ trace }: { trace: DonationTrace }) {
  const { lang } = useLang();
  const t = useImpact();
  const [dinars, setDinars] = useState(3);
  const amount = dinars * MILLIMES_PER_DT;

  return (
    <section id="argent" aria-labelledby="argent-title" className="section-block">
      <div className="flex flex-wrap items-center gap-3">
        <h2 id="argent-title" className="section-title">
          {t.explorer.title}
        </h2>
        {trace.source === "demo" && <DemoChip />}
      </div>
      <p className="section-lead">{t.explorer.lead}</p>

      <div className="explorer-card mt-8">
        {trace.source === "demo" && <p className="demo-chip demo-chip--block">{t.demoBanner}</p>}

        <div className="explorer-top">
          <div className="explorer-slider">
            <label htmlFor="don-slider" className="font-display text-lg font-bold text-sos-navy">
              {t.explorer.slider}
            </label>
            <div className="mt-2 flex items-center gap-4">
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
          <div className="batch-box">
            <p className="font-ui text-xs font-bold text-white/80">{t.explorer.batchTotal}</p>
            <p className="font-display text-2xl font-extrabold text-white" dir="ltr">
              {formatDTRounded(trace.batch.totalMillimes, lang)}
            </p>
            <p className="font-ui text-xs text-white/80">
              {t.explorer.period(formatDate(trace.batch.from, lang), formatDate(trace.batch.to, lang))}
            </p>
          </div>
        </div>

        <div className="mt-6">
          <AllocationView trace={trace} amountMillimes={amount} />
        </div>

        <p className="mt-6 flex items-start gap-2 font-ui text-sm text-ink/70">
          <svg viewBox="0 0 24 24" className="mt-0.5 size-4 shrink-0 text-sos-blue" aria-hidden="true">
            <path fill="currentColor" d="M10.6 13.4a1 1 0 0 1 0-1.4l3.5-3.5a3 3 0 1 1 4.2 4.2l-1.8 1.8-1.4-1.4 1.8-1.8a1 1 0 0 0-1.4-1.4L12 13.4a1 1 0 0 1-1.4 0ZM13.4 10.6a1 1 0 0 1 0 1.4l-3.5 3.5a3 3 0 0 1-4.2-4.2l1.8-1.8 1.4 1.4-1.8 1.8a1 1 0 0 0 1.4 1.4l3.5-3.5a1 1 0 0 1 1.4 0Z" />
          </svg>
          {t.explorer.swap}
        </p>
      </div>
    </section>
  );
}
