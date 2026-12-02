import { useCallback, useEffect, useRef, useState, type DragEvent, type RefObject } from "react";

import { useLang, useWorld } from "../../i18n/lang";
import { formatDT, formatReceipt } from "../../lib/money";
import { parseReceiptText, type ParseResult } from "../../lib/receipt/parse";
import { SAMPLE_RECEIPT_TEXT } from "../../lib/receipt/sample";
import type { LineBox, OcrProgress } from "../../lib/receipt/ocr";
import { useCountUp } from "../../lib/motion";
import { drawStampPng, shareOrDownload } from "../../lib/keepsake";
import { SOS_QUOTES } from "../../data/sos-facts";
import type { DonationTrace } from "../../lib/allocation/types";
import { CollectiveSheet } from "../progress/collective-progress";
import { DinarTracker } from "../impact/allocation";
import { AmountEditor, CameraIcon, HeroStamp, ShieldIcon, StepDots, ThankYouStamp } from "./receipt-bits";
import { alreadyScanned, fingerprint, rememberScanned } from "../../lib/receipt/fingerprint";
import { StampIcon, type StampIconName } from "../stamp/stamp";
import type { AllocationKey } from "../../lib/allocation/types";

const WISHES: { key: AllocationKey; icon: StampIconName }[] = [
  { key: "meals", icon: "bowl" },
  { key: "supplies", icon: "pencil" },
  { key: "furniture", icon: "desk" },
  { key: "bus", icon: "bus" },
  { key: "classroom", icon: "house" },
];

const MAX_FILE_BYTES = 15 * 1024 * 1024;
const LAST_KEY = "ticket-merci-last"; // sessionStorage: { amount, lines } only

type Source = "ocr" | "demo" | "manual";

type Step =
  | { name: "welcome" }
  | { name: "capture"; error?: "type" | "size" }
  | { name: "scanning" }
  | { name: "found"; result: ParseResult; boxes: LineBox[] }
  | { name: "scan_error"; kind: "decode" | "failed" }
  | { name: "duplicate" }
  | { name: "unclear" }
  | { name: "review"; result: ParseResult; source: Source; amount: number; corrected: boolean; editing: boolean }
  | { name: "thanks"; amount: number; lineCount: number; saved: boolean; replay: boolean };

export type FlowProps = {
  totalMillimes: number;
  confirmedCount: number;
  trace: DonationTrace;
  onConfirm: (amountMillimes: number) => Promise<boolean>;
};

function todayLabel() {
  const d = new Date();
  return `${String(d.getDate()).padStart(2, "0")}·${String(d.getMonth() + 1).padStart(2, "0")}·${d.getFullYear()}`;
}

export function ReceiptFlow({ totalMillimes, confirmedCount, trace, onConfirm }: FlowProps) {
  const { t, lang } = useLang();
  const w = useWorld();
  const [step, setStep] = useState<Step>({ name: "welcome" });
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [progress, setProgress] = useState<OcrProgress>({ phase: "loading", pct: 0 });
  const [confirming, setConfirming] = useState(false);
  const [last, setLast] = useState<{ amount: number; lines: number } | null>(null);
  const [before, setBefore] = useState(totalMillimes);
  const fileRef = useRef<Blob | null>(null);
  const fpRef = useRef<string | null>(null); // fingerprint of the current photo (never the photo)
  const abortRef = useRef<AbortController | null>(null);
  const headingRef = useRef<HTMLHeadingElement | null>(null);
  const sectionRef = useRef<HTMLElement | null>(null);
  const firstRender = useRef(true);

  // Focus follows the flow; the page knows the step (chat button hides mid-flow).
  useEffect(() => {
    document.documentElement.dataset.flow = step.name;
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    headingRef.current?.focus({ preventScroll: true });
    const top = sectionRef.current?.getBoundingClientRect().top ?? 0;
    if (top < -40) sectionRef.current?.scrollIntoView({ block: "start" });
  }, [step.name]);

  useEffect(() => {
    try {
      const raw = window.sessionStorage.getItem(LAST_KEY);
      if (raw) {
        const v = JSON.parse(raw) as { amount?: unknown; lines?: unknown };
        if (typeof v.amount === "number" && v.amount > 0) setLast({ amount: v.amount, lines: Number(v.lines) || 0 });
      }
    } catch {
      /* ignore */
    }
  }, []);

  const discardImage = useCallback(() => {
    fileRef.current = null;
    setPreviewUrl((url) => {
      if (url) URL.revokeObjectURL(url);
      return null;
    });
  }, []);

  useEffect(() => () => abortRef.current?.abort(), []);
  useEffect(() => () => discardImage(), [discardImage]);

  async function takeFile(file: File | undefined | null) {
    if (!file) return;
    if (!file.type.startsWith("image/")) return setStep({ name: "capture", error: "type" });
    if (file.size > MAX_FILE_BYTES) return setStep({ name: "capture", error: "size" });
    discardImage();
    const fp = await fingerprint(file);
    if (alreadyScanned(fp)) {
      fpRef.current = null;
      return setStep({ name: "duplicate" });
    }
    fpRef.current = fp;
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
        const { result, boxes, confidence } = await readReceipt(file, setProgress, controller.signal);
        if (controller.signal.aborted) return;
        // Unreadable photo: ask for a clearer one (or a re-read) instead of guessing.
        if (result.status === "not_found" || (result.status === "uncertain" && confidence < 60)) {
          setStep({ name: "unclear" });
          return;
        }
        const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        if (boxes.length > 0 && !reduced) {
          // Show the detected lines on the photo before moving on.
          setStep({ name: "found", result, boxes });
          await new Promise((r) => window.setTimeout(r, 900 + boxes.length * 260));
          if (controller.signal.aborted) return;
        }
        discardImage();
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

  async function confirm(amount: number, lineCount: number, fromPhoto: boolean) {
    if (confirming || amount <= 0) return;
    if (fromPhoto) rememberScanned(fpRef.current);
    fpRef.current = null;
    setConfirming(true);
    setBefore(totalMillimes);
    let saved = false;
    try {
      saved = await onConfirm(amount);
    } finally {
      setConfirming(false);
    }
    try {
      window.sessionStorage.setItem(LAST_KEY, JSON.stringify({ amount, lines: lineCount }));
    } catch {
      /* ignore */
    }
    setLast({ amount, lines: lineCount });
    setStep({ name: "thanks", amount, lineCount, saved, replay: false });
  }

  function restart() {
    discardImage();
    setStep({ name: "capture" });
  }

  const headingProps = { ref: headingRef, tabIndex: -1 } as const;
  const tone = step.name === "thanks" ? "navy" : "cyan";

  return (
    <section ref={sectionRef} id="ticket" aria-labelledby="flow-heading" className={`flow band band--${tone}`} data-step={step.name}>
      <div className="flow__inner">
        <div key={step.name} className="step-enter">
          {step.name === "welcome" && (
            <div className="hero">
              <HeroStamp />
              <div className="hero__copy">
                <h1 id="flow-heading" {...headingProps} className="display">
                  {w.hero.title}
                </h1>
                <p className="hero__lead">{w.hero.lead}</p>
                <div className="hero__actions">
                  <button type="button" className="pill pill--ink pill--xl" onClick={() => setStep({ name: "capture" })} data-cursor={t.welcome.cta}>
                    <CameraIcon />
                    {t.welcome.cta}
                  </button>
                  <button type="button" className="text-link text-link--on-cyan" onClick={startDemo}>
                    {t.welcome.demo}
                  </button>
                  {last && (
                    <button
                      type="button"
                      className="text-link text-link--on-cyan"
                      onClick={() => setStep({ name: "thanks", amount: last.amount, lineCount: last.lines, saved: true, replay: true })}
                    >
                      {w.hero.again(formatDT(last.amount, lang))}
                    </button>
                  )}
                </div>
                <p className="hero__privacy">
                  <ShieldIcon />
                  {t.welcome.privacy}
                </p>
              </div>
            </div>
          )}

          {step.name === "capture" && (
            <div className="sheet-card">
              <StepDots current={0} />
              <h2 id="flow-heading" {...headingProps} className="step-title">
                {t.capture.title}
              </h2>
              <p className="step-lead">{t.capture.lead}</p>
              {step.error && (
                <p role="alert" className="alert-box">
                  {step.error === "type" ? t.capture.errType : t.capture.errSize}
                </p>
              )}
              {previewUrl ? (
                <div className="mt-5">
                  <PhotoFrame url={previewUrl} alt={t.capture.previewAlt} />
                  <div className="action-row">
                    <button type="button" className="pill pill--primary pill--xl" onClick={startScan}>
                      {t.capture.read}
                    </button>
                    <FilePickButton label={t.capture.retake} onFile={takeFile} variant="secondary" />
                    <button type="button" className="text-link" onClick={discardImage}>
                      {t.capture.remove}
                    </button>
                  </div>
                </div>
              ) : (
                <DropZone onFile={takeFile} />
              )}
              <div className="tips">
                <p className="tips__title">{t.capture.tipsTitle}</p>
                <ul>
                  {t.capture.tips.slice(0, 2).map((tip) => (
                    <li key={tip}>{tip}</li>
                  ))}
                </ul>
                <details>
                  <summary>+ {t.capture.tips.length - 2}</summary>
                  <ul>
                    {t.capture.tips.slice(2).map((tip) => (
                      <li key={tip}>{tip}</li>
                    ))}
                  </ul>
                </details>
              </div>
              <button
                type="button"
                className="text-link"
                onClick={() => {
                  discardImage();
                  setStep({ name: "welcome" });
                }}
              >
                {t.capture.back}
              </button>
            </div>
          )}

          {(step.name === "scanning" || step.name === "found") && (
            <div className="sheet-card">
              <StepDots current={1} />
              <h2 id="flow-heading" {...headingProps} className="step-title">
                {step.name === "found" ? w.scan.found(step.boxes.length) : t.scan.title}
              </h2>
              {previewUrl && (
                <div className="mt-5">
                  <PhotoFrame url={previewUrl} alt={t.capture.previewAlt} scanning={step.name === "scanning"} boxes={step.name === "found" ? step.boxes : []} />
                </div>
              )}
              {step.name === "scanning" && (
                <>
                  <div className="scan-status" aria-live="polite">
                    <span className="scan-status__label">{progress.phase === "loading" ? t.scan.loading : `${w.scan.reading} · ${progress.pct} %`}</span>
                    <span
                      className="scan-meter"
                      role="progressbar"
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-valuenow={progress.phase === "reading" ? progress.pct : undefined}
                      aria-label={t.scan.title}
                    >
                      <span
                        className={progress.phase === "loading" ? "scan-meter__bar is-indeterminate" : "scan-meter__bar"}
                        style={progress.phase === "reading" ? { transform: `scaleX(${progress.pct / 100})` } : undefined}
                      />
                    </span>
                  </div>
                  <p className="fine-print">
                    <ShieldIcon />
                    {t.scan.onDevice}
                  </p>
                  <button type="button" className="pill pill--ghost" onClick={cancelScan}>
                    {t.scan.cancel}
                  </button>
                </>
              )}
            </div>
          )}

          {step.name === "scan_error" && (
            <div className="sheet-card">
              <StepDots current={1} />
              <h2 id="flow-heading" {...headingProps} className="step-title">
                {t.scan.errTitle}
              </h2>
              <p className="step-lead">{step.kind === "decode" ? t.scan.errDecode : t.scan.errBody}</p>
              <div className="action-row">
                {step.kind === "failed" && fileRef.current ? (
                  <button type="button" className="pill pill--primary pill--xl" onClick={startScan}>
                    {t.scan.retry}
                  </button>
                ) : (
                  <FilePickButton label={t.review.retake} onFile={takeFile} variant="primary" />
                )}
                <button type="button" className="pill pill--ghost" onClick={manualEntry}>
                  {t.scan.manual}
                </button>
              </div>
            </div>
          )}

          {step.name === "duplicate" && (
            <div className="sheet-card">
              <StepDots current={0} />
              <p className="duplicate-mark" aria-hidden="true">
                <StampIcon name="receipt" />
              </p>
              <h2 id="flow-heading" {...headingProps} className="step-title">
                {w.duplicate.title}
              </h2>
              <p className="step-lead">{w.duplicate.body}</p>
              <div className="action-row">
                <FilePickButton label={w.duplicate.other} onFile={takeFile} variant="primary" />
                <button type="button" className="text-link" onClick={() => setStep({ name: "welcome" })}>
                  {t.capture.back}
                </button>
              </div>
            </div>
          )}

          {step.name === "unclear" && (
            <div className="sheet-card">
              <StepDots current={1} />
              <h2 id="flow-heading" {...headingProps} className="step-title">
                {w.unclear.title}
              </h2>
              <p className="step-lead">{w.unclear.body}</p>
              {previewUrl && (
                <div className="mt-5 unclear-photo">
                  <PhotoFrame url={previewUrl} alt={t.capture.previewAlt} />
                </div>
              )}
              <ul className="unclear-tips">
                {w.unclear.tips.map((tip) => (
                  <li key={tip}>{tip}</li>
                ))}
              </ul>
              <div className="action-row">
                <FilePickButton label={w.unclear.retake} onFile={takeFile} variant="primary" />
                {fileRef.current && (
                  <button type="button" className="pill pill--ghost" onClick={startScan}>
                    {w.unclear.rescan}
                  </button>
                )}
                <button type="button" className="text-link" onClick={manualEntry}>
                  {w.unclear.manual}
                </button>
              </div>
            </div>
          )}

          {step.name === "review" && (
            <ReviewScreen
              step={step}
              headingRef={headingRef}
              confirming={confirming}
              onEdit={(editing) => setStep({ ...step, editing })}
              onSave={(amount) => setStep({ ...step, amount, corrected: true, editing: false })}
              onConfirm={() => confirm(step.amount, step.corrected || step.source === "manual" ? 0 : step.result.lines.length, step.source === "ocr")}
              onRetake={restart}
            />
          )}

          {step.name === "thanks" && (
            <ThanksScreen
              amount={step.amount}
              lineCount={step.lineCount}
              saved={step.saved}
              headingRef={headingRef}
              totalMillimes={totalMillimes}
              beforeMillimes={step.replay ? totalMillimes : before}
              confirmedCount={confirmedCount}
              trace={trace}
              onRestart={restart}
            />
          )}
        </div>
      </div>
    </section>
  );
}

function ThanksScreen({
  amount,
  lineCount,
  saved,
  headingRef,
  totalMillimes,
  beforeMillimes,
  confirmedCount,
  trace,
  onRestart,
}: {
  amount: number;
  lineCount: number;
  saved: boolean;
  headingRef: RefObject<HTMLHeadingElement | null>;
  totalMillimes: number;
  beforeMillimes: number;
  confirmedCount: number;
  trace: DonationTrace;
  onRestart: () => void;
}) {
  const { t, lang } = useLang();
  const w = useWorld();
  const [tracking, setTracking] = useState(false);
  const [kept, setKept] = useState(false);
  const [wish, setWish] = useState<AllocationKey | null>(null);
  const wishItem = WISHES.find((x) => x.key === wish);
  const wishLabel = wishItem ? w.alloc.labels[wishItem.key] : null;
  const trackerRef = useRef<HTMLDivElement | null>(null);
  const date = todayLabel();
  const tier = amount <= 1000 ? "one" : amount < 5000 ? "few" : amount < 10000 ? "many" : "big";

  useEffect(() => {
    if (tracking) trackerRef.current?.querySelector<HTMLElement>("h3")?.focus();
  }, [tracking]);

  async function keep() {
    try {
      const blob = await drawStampPng({
        millimes: amount,
        lang,
        date,
        labels: { issue: w.stamp.issue, merci: w.stamp.merci, proto: w.stamp.proto, wish: wishLabel ? w.wish.on(wishLabel) : undefined },
      });
      await shareOrDownload(blob, `timbre-merci-${formatReceipt(amount)}DT.png`);
      setKept(true);
    } catch (err) {
      console.error(err);
    }
  }

  return (
    <div className="thanks">
      <div className="thanks__grid">
        <ThankYouStamp amount={amount} date={date} wish={wishItem && wishLabel ? { label: wishLabel, icon: wishItem.icon } : undefined} />
        <div className="thanks__copy">
          <StepDots current={2} />
          <h2 id="flow-heading" ref={headingRef} tabIndex={-1} className="display display--peak">
            {amount <= 1000 ? w.thanks.titleOne : w.thanks.title(formatDT(amount, lang))}
          </h2>
          <p className="thanks__msg">{t.thanks.messages[tier]}</p>
          <p className="thanks__quote">
            {t.thanks.sosSays}{" "}
            <a href={SOS_QUOTES.source} target="_blank" rel="noopener noreferrer">
              {SOS_QUOTES.everyGesture[lang]}
            </a>
          </p>
          <div className="wish" role="group" aria-labelledby="wish-title">
            <p id="wish-title" className="wish__title">
              {w.wish.title}
            </p>
            <p className="wish__lead">{w.wish.lead}</p>
            <div className="wish__options">
              {WISHES.map((o) => (
                <button
                  key={o.key}
                  type="button"
                  className={wish === o.key ? "wish-chip is-on" : "wish-chip"}
                  aria-pressed={wish === o.key}
                  onClick={() => setWish(o.key)}
                >
                  <StampIcon name={o.icon} />
                  {w.alloc.labels[o.key]}
                </button>
              ))}
            </div>
            <p className="wish__demo" aria-live="polite">
              {wishLabel ? `${w.wish.on(wishLabel)} · ` : ""}
              {w.wish.demo}
            </p>
          </div>
          <div className="action-row">
            <button
              type="button"
              className="pill pill--cyan pill--xl"
              onClick={() => setTracking(true)}
              aria-expanded={tracking}
              aria-controls="dinar-tracker"
              data-cursor={w.thanks.track}
            >
              {w.thanks.track}
            </button>
            <button type="button" className="pill pill--outline-light" onClick={keep}>
              {kept ? w.thanks.kept : w.thanks.keep}
            </button>
          </div>
          <p className="thanks__fine">
            {w.thanks.keepNote}
            {!saved && <> {t.thanks.sharedFail}</>}
          </p>
          <CollectiveSheet compact totalMillimes={totalMillimes} beforeMillimes={beforeMillimes} addedMillimes={amount} confirmedCount={confirmedCount} />
          <button type="button" className="text-link text-link--light" onClick={onRestart}>
            {w.thanks.again}
          </button>
        </div>
      </div>
      {tracking && (
        <div id="dinar-tracker" ref={trackerRef} className="thanks__tracker">
          <DinarTracker trace={trace} amountMillimes={amount} />
        </div>
      )}
      {lineCount > 1 && <span className="sr-only">{t.review.lines(lineCount)}</span>}
    </div>
  );
}

function ReviewScreen({
  step,
  headingRef,
  confirming,
  onEdit,
  onSave,
  onConfirm,
  onRetake,
}: {
  step: Extract<Step, { name: "review" }>;
  headingRef: RefObject<HTMLHeadingElement | null>;
  confirming: boolean;
  onEdit: (editing: boolean) => void;
  onSave: (amount: number) => void;
  onConfirm: () => void;
  onRetake: () => void;
}) {
  const { t, lang } = useLang();
  const w = useWorld();
  const { result, source, amount, corrected, editing } = step;
  const manualOnly = source === "manual";
  const demo = source === "demo";
  const status = manualOnly ? (amount > 0 ? "found" : "not_found") : result.status;
  const shown = useCountUp(amount, { duration: 750 });
  const title =
    manualOnly && amount === 0
      ? t.edit.title
      : demo
        ? w.review.demoTitle
        : status === "found"
          ? t.review.titleFound
          : status === "uncertain"
            ? t.review.titleUncertain
            : t.review.titleNotFound;
  const lead = manualOnly
    ? null
    : demo
      ? w.review.demoLead
      : status === "found"
        ? t.review.leadFound
        : status === "uncertain"
          ? t.review.leadUncertain
          : t.review.leadNotFound;

  return (
    <div className="sheet-card">
      <StepDots current={1} />
      {demo ? (
        <p className="demo-chip demo-chip--block">{t.review.demoBadge}</p>
      ) : source === "ocr" ? (
        <p className="info-chip">{t.review.ocrBadge}</p>
      ) : null}
      <h2 id="flow-heading" ref={headingRef} tabIndex={-1} className="step-title">
        {title}
      </h2>
      {lead && <p className="step-lead">{lead}</p>}

      {status === "not_found" && !manualOnly && (
        <div className="look-for">
          <p>{w.review.lookFor}</p>
          <p className="receipt-line receipt-line--marked" dir="ltr">
            <span>1 DON VOLONTAI</span>
            <span>1.000</span>
          </p>
        </div>
      )}

      {(result.lines.length > 0 || amount > 0) && (
        <div className="receipt-well">
          <div className="receipt">
            <p className="receipt__head">{t.review.receiptTitle}</p>
            {result.lines.length > 0 && (
              <ul className="receipt__lines">
                {result.lines.map((line, i) => (
                  <li key={i} style={{ ["--i" as string]: i }}>
                    <p className="receipt-line receipt-line--marked" dir="ltr">
                      <span>DON VOLONTAIRE SOS</span>
                      <span>{line.amountMillimes === null ? "?.???" : formatReceipt(line.amountMillimes)}</span>
                    </p>
                    {line.confidence === "low" && <span className="status-chip status-chip--check">{t.review.check}</span>}
                    {!demo && (
                      <details className="raw">
                        <summary>{w.review.rawToggle}</summary>
                        <code dir="ltr">{line.raw}</code>
                      </details>
                    )}
                  </li>
                ))}
              </ul>
            )}
            <p className="receipt__hidden">{t.review.hiddenLines}</p>
            <div className="receipt__rule" aria-hidden="true" />
            <div className="receipt__sum">
              <span>
                <span className="receipt__sum-label">{t.review.sum}</span>
                <span className="receipt__sum-sub">
                  {(corrected || manualOnly) && amount > 0 ? t.review.manualBadge : result.lines.length > 0 ? t.review.lines(result.lines.length) : ""}
                </span>
              </span>
              <strong className="receipt__total" dir="ltr">
                <span aria-hidden="true">{formatDT(Math.round(shown), lang)}</span>
                <span className="sr-only">{formatDT(amount, lang)}</span>
              </strong>
            </div>
          </div>
        </div>
      )}

      {!manualOnly && (
        <p className="fine-print">
          {t.review.totalIgnored}
          {source === "ocr" && <> {t.review.imageGone}</>}
        </p>
      )}

      {editing ? (
        <AmountEditor initialMillimes={amount} onSave={onSave} onCancel={() => (manualOnly && amount === 0 ? onRetake() : onEdit(false))} />
      ) : amount > 0 ? (
        <div className="action-row">
          <button
            type="button"
            className="pill pill--primary pill--xl"
            onClick={onConfirm}
            disabled={confirming}
            aria-busy={confirming}
            data-cursor={t.review.confirm}
          >
            {t.review.confirm}
          </button>
          <button type="button" className="pill pill--ghost" onClick={() => onEdit(true)}>
            {t.review.edit}
          </button>
          <button type="button" className="text-link" onClick={onRetake}>
            {t.review.retake}
          </button>
        </div>
      ) : (
        <div className="action-row">
          <button type="button" className="pill pill--primary pill--xl" onClick={() => onEdit(true)}>
            {t.review.manualEntry}
          </button>
          <button type="button" className="pill pill--ghost" onClick={onRetake}>
            {t.review.retake}
          </button>
        </div>
      )}
    </div>
  );
}

/** Photo preview; while scanning a beam sweeps it, then detected lines get marked one by one. */
function PhotoFrame({ url, alt, scanning = false, boxes = [] }: { url: string; alt: string; scanning?: boolean; boxes?: LineBox[] }) {
  return (
    <div className="photo-frame">
      <div className={boxes.length ? "photo-frame__inner is-masked" : "photo-frame__inner"}>
        <img src={url} alt={alt} className="photo-frame__img" />
        {/* Only the donation lines stay sharp: store, cashier, ticket number
            and other purchases are blurred out. */}
        {boxes.map((b, i) => (
          <img
            key={`sharp-${i}`}
            src={url}
            alt=""
            aria-hidden="true"
            className="photo-frame__sharp"
            style={{
              clipPath: `inset(${Math.max(0, (b.y - 0.006) * 100)}% ${Math.max(0, (1 - b.x - b.w - 0.012) * 100)}% ${Math.max(0, (1 - b.y - b.h - 0.006) * 100)}% ${Math.max(0, (b.x - 0.012) * 100)}%)`,
            }}
          />
        ))}
        {scanning && <span className="scan-beam" aria-hidden="true" />}
        {boxes.map((b, i) => (
          <span
            key={i}
            className="line-mark"
            aria-hidden="true"
            style={{
              left: `${(b.x - 0.01) * 100}%`,
              top: `${(b.y - 0.004) * 100}%`,
              width: `${(b.w + 0.02) * 100}%`,
              height: `${(b.h + 0.008) * 100}%`,
              ["--i" as string]: i,
            }}
          />
        ))}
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
      className={over ? "dropzone is-over" : "dropzone"}
      onDragOver={(e) => {
        e.preventDefault();
        setOver(true);
      }}
      onDragLeave={() => setOver(false)}
      onDrop={onDrop}
      data-cursor={t.capture.pick}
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
      <span className="dropzone__window" aria-hidden="true">
        <CameraIcon />
      </span>
      <span className="dropzone__cta">{t.capture.pick}</span>
      <span className="dropzone__hint">{t.capture.drop}</span>
    </label>
  );
}

function FilePickButton({ label, onFile, variant }: { label: string; onFile: (f: File | undefined) => void; variant: "primary" | "secondary" }) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  return (
    <>
      <button
        type="button"
        className={variant === "primary" ? "pill pill--primary pill--xl" : "pill pill--ghost"}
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
