import { useCallback, useEffect, useRef, useState, type DragEvent, type RefObject } from "react";

import { useLang } from "../../i18n/lang";
import { formatDT } from "../../lib/money";
import { parseReceiptText, type ParseResult } from "../../lib/receipt/parse";
import { SAMPLE_RECEIPT_TEXT } from "../../lib/receipt/sample";
import type { OcrProgress } from "../../lib/receipt/ocr";
import { SOS_QUOTES } from "../../data/sos-facts";
import { CollectiveProgress } from "../progress/collective-progress";
import { AmountEditor, HeartIcon, ReceiptArt, StepDots } from "./receipt-bits";
import { DinarTracker } from "../impact/allocation";
import type { DonationTrace } from "../../lib/allocation/types";

const MAX_FILE_BYTES = 15 * 1024 * 1024;

type Source = "ocr" | "demo" | "manual";

type Step =
  | { name: "welcome" }
  | { name: "capture"; error?: "type" | "size" }
  | { name: "scanning" }
  | { name: "scan_error"; kind: "decode" | "failed" }
  | { name: "review"; result: ParseResult; source: Source; amount: number; corrected: boolean; editing: boolean }
  | { name: "thanks"; amount: number; lineCount: number; saved: boolean };

export type FlowProps = {
  totalMillimes: number;
  confirmedCount: number;
  /** "Where did my dinar go" data (demo provider today, SOS database later). */
  trace: DonationTrace;
  /** Persists the confirmed amount; resolves to true if the shared counter saved it. */
  onConfirm: (amountMillimes: number) => Promise<boolean>;
};

export function ReceiptFlow({ totalMillimes, confirmedCount, trace, onConfirm }: FlowProps) {
  const { t, lang } = useLang();
  const [step, setStep] = useState<Step>({ name: "welcome" });
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [progress, setProgress] = useState<OcrProgress>({ phase: "loading", pct: 0 });
  const [confirming, setConfirming] = useState(false);
  const fileRef = useRef<Blob | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const headingRef = useRef<HTMLHeadingElement | null>(null);
  const sectionRef = useRef<HTMLElement | null>(null);
  const firstRender = useRef(true);

  // Move focus to the new screen's heading so keyboard and screen-reader users
  // follow the flow (skipped on first load).
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    headingRef.current?.focus({ preventScroll: true });
    const top = sectionRef.current?.getBoundingClientRect().top ?? 0;
    if (top < 0) sectionRef.current?.scrollIntoView({ block: "start" });
  }, [step.name]);

  /** Forget the photo entirely: object URL revoked, bytes dropped. */
  const discardImage = useCallback(() => {
    fileRef.current = null;
    setPreviewUrl((url) => {
      if (url) URL.revokeObjectURL(url);
      return null;
    });
  }, []);

  useEffect(() => () => abortRef.current?.abort(), []);
  useEffect(() => () => discardImage(), [discardImage]);

  function takeFile(file: File | undefined | null) {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setStep({ name: "capture", error: "type" });
      return;
    }
    if (file.size > MAX_FILE_BYTES) {
      setStep({ name: "capture", error: "size" });
      return;
    }
    discardImage();
    fileRef.current = file;
    setPreviewUrl(URL.createObjectURL(file));
    setStep({ name: "capture" });
  }

  async function startScan() {
    const file = fileRef.current;
    if (!file) return;
    const controller = new AbortController();
    abortRef.current = controller;
    setProgress({ phase: "loading", pct: 0 });
    setStep({ name: "scanning" });
    try {
      const { readReceipt, ImageDecodeError } = await import("../../lib/receipt/ocr");
      try {
        const result = await readReceipt(file, setProgress, controller.signal);
        if (controller.signal.aborted) return;
        discardImage(); // the photo is not needed any more
        setStep({ name: "review", result, source: "ocr", amount: result.totalMillimes, corrected: false, editing: false });
      } catch (err) {
        if (controller.signal.aborted) return;
        setStep({ name: "scan_error", kind: err instanceof ImageDecodeError ? "decode" : "failed" });
      }
    } catch {
      if (!controller.signal.aborted) setStep({ name: "scan_error", kind: "failed" });
    }
  }

  function cancelScan() {
    abortRef.current?.abort();
    setStep({ name: "capture" });
  }

  function startDemo() {
    discardImage();
    const result = parseReceiptText(SAMPLE_RECEIPT_TEXT);
    setStep({ name: "review", result, source: "demo", amount: result.totalMillimes, corrected: false, editing: false });
  }

  function manualEntry() {
    discardImage();
    setStep({
      name: "review",
      result: { lines: [], totalMillimes: 0, status: "not_found" },
      source: "manual",
      amount: 0,
      corrected: false,
      editing: true,
    });
  }

  async function confirm(amount: number, lineCount: number) {
    if (confirming || amount <= 0) return;
    setConfirming(true);
    let saved = false;
    try {
      saved = await onConfirm(amount);
    } finally {
      setConfirming(false);
    }
    setStep({ name: "thanks", amount, lineCount, saved });
  }

  function restart() {
    discardImage();
    setStep({ name: "capture" });
  }

  const headingProps = { ref: headingRef, tabIndex: -1, className: "flow-title" } as const;

  return (
    <section ref={sectionRef} id="ticket" aria-labelledby="flow-heading" className="flow-shell">
      {step.name === "welcome" && (
        <div className="welcome-grid">
          <div className="flex flex-col justify-center">
            <h1 id="flow-heading" {...headingProps} className="flow-title flow-title--hero">
              {t.welcome.title}
            </h1>
            <p className="flow-lead">{t.welcome.lead}</p>
            <div className="mt-7 flex flex-col items-start gap-4">
              <button type="button" className="btn-primary btn-primary--lg" onClick={() => setStep({ name: "capture" })}>
                <CameraIcon />
                {t.welcome.cta}
              </button>
              <button type="button" className="btn-link" onClick={startDemo}>
                {t.welcome.demo}
              </button>
            </div>
            <p className="mt-6 flex items-start gap-2 font-ui text-sm font-semibold text-ink/75">
              <ShieldIcon />
              {t.welcome.privacy}
            </p>
          </div>
          <ReceiptArt />
        </div>
      )}

      {step.name === "capture" && (
        <div className="flow-card">
          <StepDots current={0} />
          <h2 id="flow-heading" {...headingProps}>
            {t.capture.title}
          </h2>
          <p className="flow-lead">{t.capture.lead}</p>

          {step.error && (
            <p role="alert" className="alert-box mt-4">
              {step.error === "type" ? t.capture.errType : t.capture.errSize}
            </p>
          )}

          {previewUrl ? (
            <div className="mt-5">
              <div className="preview-frame">
                <img src={previewUrl} alt={t.capture.previewAlt} className="preview-img" />
              </div>
              <div className="mt-4 flex flex-wrap items-center gap-3">
                <button type="button" className="btn-primary btn-primary--lg" onClick={startScan}>
                  {t.capture.read}
                </button>
                <FilePickButton label={t.capture.retake} onFile={takeFile} variant="secondary" />
                <button type="button" className="btn-link" onClick={discardImage}>
                  {t.capture.remove}
                </button>
              </div>
            </div>
          ) : (
            <DropZone onFile={takeFile} />
          )}

          <div className="tips-box mt-6">
            <h3 className="font-display text-base font-bold text-sos-navy">{t.capture.tipsTitle}</h3>
            <ul className="mt-2 space-y-1.5 font-ui text-[0.95rem] text-ink/85">
              {t.capture.tips.map((tip) => (
                <li key={tip} className="tip-item">{tip}</li>
              ))}
            </ul>
          </div>
          <button type="button" className="btn-link mt-5" onClick={() => { discardImage(); setStep({ name: "welcome" }); }}>
            {t.capture.back}
          </button>
        </div>
      )}

      {step.name === "scanning" && (
        <div className="flow-card">
          <StepDots current={1} />
          <h2 id="flow-heading" {...headingProps}>
            {t.scan.title}
          </h2>
          {previewUrl && (
            <div className="preview-frame preview-frame--scan mt-5">
              <img src={previewUrl} alt={t.capture.previewAlt} className="preview-img" />
              <span className="scan-line" aria-hidden="true" />
            </div>
          )}
          <div className="mt-5">
            <div
              className="scan-meter"
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={progress.phase === "reading" ? progress.pct : undefined}
              aria-labelledby="scan-status"
            >
              <span
                className={progress.phase === "loading" ? "scan-meter__bar is-indeterminate" : "scan-meter__bar"}
                style={progress.phase === "reading" ? { transform: `scaleX(${progress.pct / 100})` } : undefined}
              />
            </div>
            <p id="scan-status" className="mt-3 font-ui font-semibold text-ink" aria-live="polite">
              {progress.phase === "loading" ? t.scan.loading : t.scan.reading(progress.pct)}
            </p>
            <p className="mt-2 flex items-start gap-2 font-ui text-sm text-ink/75">
              <ShieldIcon />
              {t.scan.onDevice}
            </p>
          </div>
          <button type="button" className="btn-secondary mt-6" onClick={cancelScan}>
            {t.scan.cancel}
          </button>
        </div>
      )}

      {step.name === "scan_error" && (
        <div className="flow-card">
          <StepDots current={1} />
          <h2 id="flow-heading" {...headingProps}>
            {t.scan.errTitle}
          </h2>
          <p className="flow-lead">{step.kind === "decode" ? t.scan.errDecode : t.scan.errBody}</p>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            {step.kind === "failed" && fileRef.current ? (
              <button type="button" className="btn-primary btn-primary--lg" onClick={startScan}>
                {t.scan.retry}
              </button>
            ) : (
              <FilePickButton label={t.review.retake} onFile={takeFile} variant="primary" />
            )}
            <button type="button" className="btn-secondary" onClick={manualEntry}>
              {t.scan.manual}
            </button>
          </div>
        </div>
      )}

      {step.name === "review" && (
        <ReviewScreen
          step={step}
          headingProps={headingProps}
          confirming={confirming}
          onEdit={(editing) => setStep({ ...step, editing })}
          onSave={(amount) => setStep({ ...step, amount, corrected: true, editing: false })}
          onConfirm={() => confirm(step.amount, step.corrected || step.source === "manual" ? 0 : step.result.lines.length)}
          onRetake={restart}
        />
      )}

      {step.name === "thanks" && (
        <div className="flow-card flow-card--wide">
          <StepDots current={2} />
          <div className="thanks-grid">
            <ThankYouTicket amount={step.amount} lineCount={step.lineCount} />
            <div>
              <h2 id="flow-heading" {...headingProps}>
                {t.thanks.titles[tierOf(step.amount)]}
              </h2>
              <p className="flow-lead">{t.thanks.messages[tierOf(step.amount)]}</p>
              <p className="mt-4 font-ui text-ink/85">
                {t.thanks.sosSays}{" "}
                <a href={SOS_QUOTES.source} target="_blank" rel="noopener noreferrer" className="quote-link">
                  {SOS_QUOTES.everyGesture[lang]}
                </a>
              </p>
              <p className="mt-3 font-ui text-sm text-ink/70">{t.thanks.kept}</p>
              {!step.saved && <p className="mt-2 font-ui text-sm text-ink/70">{t.thanks.sharedFail}</p>}
            </div>
          </div>
          <div className="mt-8">
            <DinarTracker trace={trace} amountMillimes={step.amount} />
          </div>
          <div className="mt-8">
            <CollectiveProgress
              totalMillimes={totalMillimes}
              confirmedCount={confirmedCount}
              addedMillimes={step.amount}
              compact
            />
          </div>
          <div className="mt-7 flex flex-wrap items-center gap-4">
            <a href="#operation" className="btn-primary btn-primary--lg">
              {t.thanks.learn}
            </a>
            <button type="button" className="btn-link" onClick={restart}>
              {t.thanks.again}
            </button>
          </div>
        </div>
      )}
    </section>
  );
}

function tierOf(millimes: number): "one" | "few" | "many" | "big" {
  if (millimes <= 1000) return "one";
  if (millimes < 5000) return "few";
  if (millimes < 10000) return "many";
  return "big";
}

type HeadingProps = {
  ref: RefObject<HTMLHeadingElement | null>;
  tabIndex: -1;
  className: string;
};

function ReviewScreen({
  step,
  headingProps,
  confirming,
  onEdit,
  onSave,
  onConfirm,
  onRetake,
}: {
  step: Extract<Step, { name: "review" }>;
  headingProps: HeadingProps;
  confirming: boolean;
  onEdit: (editing: boolean) => void;
  onSave: (amount: number) => void;
  onConfirm: () => void;
  onRetake: () => void;
}) {
  const { t, lang } = useLang();
  const { result, source, amount, corrected, editing } = step;
  const manualOnly = source === "manual";
  const status = manualOnly ? (amount > 0 ? "found" : "not_found") : result.status;
  const title =
    manualOnly && amount === 0
      ? t.edit.title
      : status === "found"
        ? t.review.titleFound
        : status === "uncertain"
          ? t.review.titleUncertain
          : t.review.titleNotFound;
  const lead = manualOnly
    ? null
    : status === "found"
      ? t.review.leadFound
      : status === "uncertain"
        ? t.review.leadUncertain
        : t.review.leadNotFound;
  const badge = source === "demo" ? t.review.demoBadge : source === "ocr" ? t.review.ocrBadge : null;

  return (
    <div className="flow-card">
      <StepDots current={1} />
      {badge && <p className={source === "demo" ? "demo-chip demo-chip--block" : "info-chip"}>{badge}</p>}
      <h2 id="flow-heading" {...headingProps}>
        {title}
      </h2>
      {lead && <p className="flow-lead">{lead}</p>}

      {(result.lines.length > 0 || amount > 0) && (
        <div className="receipt-paper receipt-paper--review mt-6">
          <p className="receipt-mono receipt-center font-bold">{t.review.receiptTitle}</p>
          {result.lines.length > 0 && (
            <>
              <p className="receipt-center receipt-dim font-ui text-sm">{t.review.hiddenLines}</p>
              <ul className="mt-3 space-y-3">
                {result.lines.map((line, i) => (
                  <li key={i} className="review-line" style={{ ["--i" as string]: i }}>
                    <div className="receipt-row marker marker--anim">
                      <span className="font-ui font-bold">{t.review.lineLabel}</span>
                      <span className="receipt-mono font-bold" dir="ltr">
                        {line.amountMillimes === null ? t.review.missing : formatDT(line.amountMillimes, lang)}
                      </span>
                    </div>
                    <div className="mt-1 flex flex-wrap items-center gap-2">
                      <span className={line.confidence === "high" ? "status-chip status-chip--ok" : "status-chip status-chip--check"}>
                        {line.confidence === "high" ? t.review.ok : t.review.check}
                      </span>
                      <span className="font-ui text-xs font-semibold receipt-dim">{t.review.rawLabel}</span>
                      <code className="receipt-mono text-xs receipt-dim" dir="ltr">
                        {line.raw}
                      </code>
                    </div>
                  </li>
                ))}
              </ul>
            </>
          )}
          <div className="receipt-rule" aria-hidden="true" />
          <div className="receipt-sum">
            <span>
              <span className="block font-display text-lg font-bold">{t.review.sum}</span>
              {result.lines.length > 0 && !corrected && (
                <span className="block font-ui text-sm receipt-dim">{t.review.lines(result.lines.length)}</span>
              )}
              {(corrected || manualOnly) && amount > 0 && (
                <span className="block font-ui text-sm receipt-dim">{t.review.manualBadge}</span>
              )}
            </span>
            <strong className="receipt-total" dir="ltr" aria-live="polite">
              {formatDT(amount, lang)}
            </strong>
          </div>
        </div>
      )}

      {!manualOnly && (
        <p className="mt-4 font-ui text-sm text-ink/75">
          {t.review.totalIgnored}
          {source === "ocr" && <> {t.review.imageGone}</>}
        </p>
      )}

      {editing ? (
        <div className="mt-6">
          <AmountEditor
            initialMillimes={amount}
            onSave={onSave}
            onCancel={() => (manualOnly && amount === 0 ? onRetake() : onEdit(false))}
          />
        </div>
      ) : amount > 0 ? (
        <div className="mt-7 flex flex-wrap items-center gap-3">
          <button type="button" className="btn-primary btn-primary--lg" onClick={onConfirm} disabled={confirming} aria-busy={confirming}>
            <HeartIcon className="size-5" />
            {t.review.confirm}
          </button>
          <button type="button" className="btn-secondary" onClick={() => onEdit(true)}>
            {t.review.edit}
          </button>
          <button type="button" className="btn-link" onClick={onRetake}>
            {t.review.retake}
          </button>
        </div>
      ) : (
        <div className="mt-7 flex flex-wrap items-center gap-3">
          <button type="button" className="btn-primary btn-primary--lg" onClick={() => onEdit(true)}>
            {t.review.manualEntry}
          </button>
          <button type="button" className="btn-secondary" onClick={onRetake}>
            {t.review.retake}
          </button>
        </div>
      )}
    </div>
  );
}

/** "The receipt becomes a thank-you": a thermal ticket printed for the donor. */
function ThankYouTicket({ amount, lineCount }: { amount: number; lineCount: number }) {
  const { t, lang } = useLang();
  return (
    <div className="printer" aria-label={t.thanks.ticketHead} role="group">
      <div className="printer__slot" aria-hidden="true" />
      <div className="printer__window">
        <div className="receipt-paper receipt-paper--ticket ticket-print">
          <p className="receipt-mono receipt-center font-bold tracking-widest">{t.thanks.ticketHead}</p>
          <p className="receipt-mono receipt-center receipt-dim">- - - - - - - - - - - -</p>
          <div className="receipt-row receipt-mono">
            <span>{t.thanks.ticketLine}</span>
            <span dir="ltr">{lineCount > 1 ? `x${lineCount}` : ""}</span>
          </div>
          <div className="receipt-row receipt-mono mt-1">
            <span>{t.thanks.ticketAmount}</span>
            <span dir="ltr" className="font-bold">{formatDT(amount, lang)}</span>
          </div>
          <p className="receipt-mono receipt-center receipt-dim mt-2">- - - - - - - - - - - -</p>
          <div className="ticket-heart">
            <span className="heart-burst" aria-hidden="true">
              {Array.from({ length: 8 }, (_, i) => (
                <span key={i} style={{ ["--a" as string]: `${i * 45}deg` }} />
              ))}
            </span>
            <HeartIcon className="ticket-heart__icon" />
          </div>
          <p className="ticket-merci">{t.thanks.ticketThanks}</p>
          <p className="receipt-center mt-2 font-display text-base font-semibold text-ink">
            {SOS_QUOTES.noChildAlone[lang]}
          </p>
          <p className="receipt-mono receipt-center receipt-dim mt-3 text-xs">sosve.tn</p>
          <p className="receipt-mono receipt-center receipt-dim mt-2 text-xs">{t.thanks.ticketFoot}</p>
        </div>
      </div>
    </div>
  );
}

function DropZone({ onFile }: { onFile: (f: File | undefined) => void }) {
  const { t } = useLang();
  const [over, setOver] = useState(false);
  function onDrop(e: DragEvent) {
    e.preventDefault();
    setOver(false);
    onFile(e.dataTransfer.files?.[0]);
  }
  return (
    <label
      className={over ? "dropzone is-over mt-5" : "dropzone mt-5"}
      onDragOver={(e) => {
        e.preventDefault();
        setOver(true);
      }}
      onDragLeave={() => setOver(false)}
      onDrop={onDrop}
    >
      <input
        type="file"
        accept="image/*"
        className="sr-only"
        onChange={(e) => {
          onFile(e.target.files?.[0]);
          e.target.value = "";
        }}
      />
      <span className="dropzone__icon" aria-hidden="true">
        <CameraIcon />
      </span>
      <span className="dropzone__cta">{t.capture.pick}</span>
      <span className="font-ui text-sm text-ink/70">{t.capture.drop}</span>
    </label>
  );
}

function FilePickButton({
  label,
  onFile,
  variant,
}: {
  label: string;
  onFile: (f: File | undefined) => void;
  variant: "primary" | "secondary";
}) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  return (
    <>
      <button
        type="button"
        className={variant === "primary" ? "btn-primary btn-primary--lg" : "btn-secondary"}
        onClick={() => inputRef.current?.click()}
      >
        {label}
      </button>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="sr-only"
        tabIndex={-1}
        aria-hidden="true"
        onChange={(e) => {
          onFile(e.target.files?.[0]);
          e.target.value = "";
        }}
      />
    </>
  );
}

function CameraIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-6 shrink-0" aria-hidden="true" focusable="false">
      <path
        fill="currentColor"
        d="M9 3.5 7.6 5.5H5A2.5 2.5 0 0 0 2.5 8v10A2.5 2.5 0 0 0 5 20.5h14a2.5 2.5 0 0 0 2.5-2.5V8A2.5 2.5 0 0 0 19 5.5h-2.6L15 3.5H9Zm3 5a4.5 4.5 0 1 1 0 9 4.5 4.5 0 0 1 0-9Zm0 2a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5Z"
      />
    </svg>
  );
}

function ShieldIcon() {
  return (
    <svg viewBox="0 0 24 24" className="mt-0.5 size-4 shrink-0 text-sos-blue" aria-hidden="true" focusable="false">
      <path fill="currentColor" d="M12 2 4 5v6c0 5 3.4 9.4 8 11 4.6-1.6 8-6 8-11V5l-8-3Zm-1.2 14.2-3.5-3.5 1.4-1.4 2.1 2.1 4.6-4.6 1.4 1.4-6 6Z" />
    </svg>
  );
}
