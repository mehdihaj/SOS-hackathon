import { useState, type FormEvent } from "react";

import { useLang } from "../../i18n/lang";
import {
  MAX_CONFIRMABLE_MILLIMES,
  formatDT,
  parseAmountInput,
  toInputValue,
} from "../../lib/money";

/** Decorative receipt for the welcome screen (illustrative values, labelled). */
export function ReceiptArt() {
  const { t } = useLang();
  const rows: { label: string; amount: string; don?: boolean }[] = [
    { label: "1 PAIN", amount: "0.230" },
    { label: "1 LAIT 1L", amount: "1.350" },
    { label: "1 DON VOLONTAI", amount: "1.000", don: true },
    { label: "1 DON VOLONTAI", amount: "1.000", don: true },
  ];
  return (
    <figure className="receipt-art" role="img" aria-label={t.welcome.artLabel}>
      <div className="receipt-paper receipt-paper--art" aria-hidden="true">
        <p className="receipt-mono receipt-center">* * * * * * * *</p>
        <ul className="receipt-mono space-y-1.5">
          {rows.map((r, i) => (
            <li key={i} className={r.don ? "receipt-row marker marker--anim" : "receipt-row receipt-dim"} style={{ ["--i" as string]: i }}>
              <span>{r.label}</span>
              <span>{r.amount}</span>
            </li>
          ))}
        </ul>
        <p className="receipt-mono receipt-center receipt-dim">- - - - - - - - - - - -</p>
      </div>
      <span className="heart-stamp" aria-hidden="true">
        <HeartIcon />
      </span>
      <figcaption className="demo-chip mt-3">{t.welcome.artDemo}</figcaption>
    </figure>
  );
}

export function HeartIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" focusable="false">
      <path
        fill="currentColor"
        d="M12 21s-7.5-4.6-9.6-9.3C.9 8.3 3 4.5 6.7 4.5c2.1 0 3.6 1.1 4.3 2.4h2c.7-1.3 2.2-2.4 4.3-2.4 3.7 0 5.8 3.8 4.3 7.2C19.5 16.4 12 21 12 21z"
      />
    </svg>
  );
}

export function StepDots({ current }: { current: 0 | 1 | 2 }) {
  const { t } = useLang();
  return (
    <ol className="step-dots" aria-label={t.welcome.stepsLabel}>
      {t.welcome.steps.map((label, i) => (
        <li key={label} className={i <= current ? "is-on" : ""} aria-current={i === current ? "step" : undefined}>
          <span className="step-dots__num" aria-hidden="true">{i + 1}</span>
          <span className="step-dots__label">{label}</span>
        </li>
      ))}
    </ol>
  );
}

/** Manual entry / correction of the donation amount. */
export function AmountEditor({
  initialMillimes,
  onSave,
  onCancel,
}: {
  initialMillimes: number;
  onSave: (millimes: number) => void;
  onCancel: () => void;
}) {
  const { t, lang } = useLang();
  const [value, setValue] = useState(initialMillimes > 0 ? toInputValue(initialMillimes) : "");
  const [error, setError] = useState<string | null>(null);

  function submit(e: FormEvent) {
    e.preventDefault();
    const r = parseAmountInput(value);
    if (r.ok) {
      onSave(r.millimes);
      return;
    }
    setError(
      r.reason === "empty"
        ? t.edit.errEmpty
        : r.reason === "format"
          ? t.edit.errFormat
          : r.reason === "zero"
            ? t.edit.errZero
            : t.edit.errHigh(formatDT(MAX_CONFIRMABLE_MILLIMES, lang)),
    );
  }

  return (
    <form onSubmit={submit} className="amount-editor" noValidate>
      <label htmlFor="amount-input" className="block font-display text-lg font-bold text-ink">
        {t.edit.label}
      </label>
      <p id="amount-hint" className="mt-1 font-ui text-sm text-ink/70">
        {t.edit.hint}
      </p>
      <div className="mt-3 flex items-center gap-2">
        <input
          id="amount-input"
          className="amount-input"
          inputMode="decimal"
          autoComplete="off"
          dir="ltr"
          value={value}
          onChange={(e) => {
            setValue(e.target.value);
            setError(null);
          }}
          aria-describedby={error ? "amount-hint amount-error" : "amount-hint"}
          aria-invalid={error ? true : undefined}
          autoFocus
        />
        <span className="font-ui text-lg font-bold text-ink" aria-hidden="true">
          {lang === "ar" ? "د.ت" : "DT"}
        </span>
      </div>
      {error && (
        <p id="amount-error" role="alert" className="mt-2 font-ui text-sm font-semibold text-sos-rose">
          {error}
        </p>
      )}
      <div className="mt-5 flex flex-wrap items-center gap-3">
        <button type="submit" className="btn-primary">
          {t.edit.save}
        </button>
        <button type="button" className="btn-link" onClick={onCancel}>
          {t.edit.cancel}
        </button>
      </div>
    </form>
  );
}
