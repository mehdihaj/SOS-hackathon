import { useState, type FormEvent } from "react";

import { useLang, useWorld } from "../../i18n/lang";
import { MAX_CONFIRMABLE_MILLIMES, formatDT, parseAmountInput, toInputValue } from "../../lib/money";
import { useTilt } from "../../lib/motion";
import { Postmark, StampIcon, type StampIconName } from "../stamp/stamp";

/** Welcome object: a stamp printed from a receipt line, tilting with the pointer. */
export function HeroStamp() {
  const { t } = useLang();
  const w = useWorld();
  const tilt = useTilt<HTMLDivElement>(9);
  return (
    <figure className="hero-object" role="img" aria-label={t.welcome.artLabel}>
      <div ref={tilt} className="hero-object__tilt">
        <div className="stamp stamp--paper hero-stamp">
          <div className="stamp__field hero-stamp__field">
            <span className="hero-stamp__issue">{w.stamp.issue}</span>
            <img src="/brand/sos-icon.png" alt="" width={952} height={768} className="hero-stamp__logo" />
            <p className="hero-stamp__line" dir="ltr">
              <span>1 DON VOLONTAI</span>
              <span>1.000</span>
            </p>
            <span className="hero-stamp__value" dir="ltr">
              1<small>DT</small>
            </span>
            <StampIcon name="heart" className="hero-stamp__heart" />
            <span className="hero-stamp__merci">{w.stamp.merci}</span>
          </div>
        </div>
      </div>
      <Postmark text={w.hero.ring} spin size={136} className="hero-object__ring" />
      <figcaption className="sr-only">{t.welcome.artDemo}</figcaption>
    </figure>
  );
}

/** The donor's commemorative stamp, postmarked with today's date. */
export function ThankYouStamp({ amount, date, wish }: { amount: number; date: string; wish?: { label: string; icon: StampIconName } }) {
  const { lang } = useLang();
  const w = useWorld();
  return (
    <figure className="merci-stamp" role="img" aria-label={w.stamp.alt(formatDT(amount, lang))}>
      <div className="merci-stamp__drop">
        <div className="stamp stamp--paper merci-stamp__frame">
          <div className="stamp__field merci-stamp__field">
            <span className="merci-stamp__issue">{w.stamp.issue}</span>
            <span className="merci-stamp__value" dir="ltr">
              {formatDT(amount, lang)}
            </span>
            <span className="merci-stamp__heart">
              <StampIcon name="heart" />
              <span className="merci-burst" aria-hidden="true">
                {Array.from({ length: 10 }, (_, i) => (
                  <span key={i} style={{ ["--a" as string]: `${i * 36}deg`, ["--d" as string]: `${(i % 3) * 18}ms` }} />
                ))}
              </span>
            </span>
            <span className="merci-stamp__merci">{w.stamp.merci}</span>
            {wish && (
              <span className="merci-stamp__wish" key={wish.label}>
                <StampIcon name={wish.icon} />
                {wish.label}
              </span>
            )}
            <span className="merci-stamp__proto">{w.stamp.proto}</span>
          </div>
        </div>
      </div>
      <div className="merci-stamp__mark">
        <Postmark text={w.stamp.postmark(date)} wavy size={150} />
      </div>
    </figure>
  );
}

export function StepDots({ current }: { current: 0 | 1 | 2 }) {
  const { t } = useLang();
  return (
    <ol className="step-dots" aria-label={t.welcome.stepsLabel}>
      {t.welcome.steps.map((label, i) => (
        <li key={label} className={i < current ? "is-done" : i === current ? "is-current" : ""} aria-current={i === current ? "step" : undefined}>
          <span className="step-dots__num" aria-hidden="true">
            {i < current ? (
              <svg viewBox="0 0 24 24" className="size-3.5">
                <path fill="currentColor" d="m9.5 16.6-4.1-4.1L4 13.9l5.5 5.5L20 8.9l-1.4-1.4z" />
              </svg>
            ) : (
              i + 1
            )}
          </span>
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
      <label htmlFor="amount-input" className="amount-editor__label">
        {t.edit.label}
      </label>
      <p id="amount-hint" className="amount-editor__hint">
        {t.edit.hint}
      </p>
      <div className="amount-editor__row">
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
        <span className="amount-editor__unit" aria-hidden="true">
          {lang === "ar" ? "د.ت" : "DT"}
        </span>
      </div>
      {error && (
        <p id="amount-error" role="alert" className="field-error">
          {error}
        </p>
      )}
      <div className="action-row">
        <button type="submit" className="pill pill--primary">
          {t.edit.save}
        </button>
        <button type="button" className="text-link" onClick={onCancel}>
          {t.edit.cancel}
        </button>
      </div>
    </form>
  );
}

export function CameraIcon() {
  return (
    <svg viewBox="0 0 24 24" className="icon-24" aria-hidden="true" focusable="false">
      <path
        fill="currentColor"
        d="M9 3.5 7.6 5.5H5A2.5 2.5 0 0 0 2.5 8v10A2.5 2.5 0 0 0 5 20.5h14a2.5 2.5 0 0 0 2.5-2.5V8A2.5 2.5 0 0 0 19 5.5h-2.6L15 3.5H9Zm3 5a4.5 4.5 0 1 1 0 9 4.5 4.5 0 0 1 0-9Zm0 2a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5Z"
      />
    </svg>
  );
}

export function ShieldIcon() {
  return (
    <svg viewBox="0 0 24 24" className="icon-16" aria-hidden="true" focusable="false">
      <path fill="currentColor" d="M12 2 4 5v6c0 5 3.4 9.4 8 11 4.6-1.6 8-6 8-11V5l-8-3Zm-1.2 14.2-3.5-3.5 1.4-1.4 2.1 2.1 4.6-4.6 1.4 1.4-6 6Z" />
    </svg>
  );
}
