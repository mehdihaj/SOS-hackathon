import { useEffect, useId, useRef, useState, type FormEvent } from "react";

import { useLang } from "../../i18n/lang";
import { FAQ, SOURCES, type FaqEntry } from "../../data/sos-facts";
import type { Lang } from "../../lib/money";

// FAQ chatbot, DEMO: no AI service is connected. Answers are predefined and
// grounded in sosve.tn (see data/sos-facts.ts). Nothing typed here is sent
// anywhere or stored.

type Msg =
  | { from: "bot"; kind: "greeting" | "fallback" | "personal" }
  | { from: "bot"; kind: "answer"; entryId: string }
  | { from: "user"; text: string };

function normalize(s: string): string {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[ً-ٰٟ]/g, "") // Arabic diacritics
    .replace(/[أإآ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي")
    .replace(/[’`]/g, "'")
    .replace(/[^\p{L}\p{N}' ]+/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

const EMAIL = /[\w.+-]+@[\w-]+\.[\w.]+/;
const PHONE_LIKE = /\+?\d[\d .-]{6,}\d/g;

/** E-mail address, or a run of 8+ digits that looks like a phone number. */
function looksPersonal(text: string): boolean {
  if (EMAIL.test(text)) return true;
  return (text.match(PHONE_LIKE) ?? []).some((m) => m.replace(/\D/g, "").length >= 8);
}

function findAnswer(question: string): FaqEntry | null {
  const q = ` ${normalize(question)} `;
  let best: FaqEntry | null = null;
  let bestScore = 0;
  for (const entry of FAQ) {
    let score = 0;
    for (const kw of entry.keywords) {
      const k = normalize(kw);
      if (!k) continue;
      // Whole-word match for short keywords, substring for phrases.
      const hit = k.length <= 3 ? q.includes(` ${k} `) : q.includes(k);
      if (hit) score += k.includes(" ") ? 2 : 1;
    }
    if (score > bestScore) {
      best = entry;
      bestScore = score;
    }
  }
  return bestScore > 0 ? best : null;
}

export function FaqChat() {
  const { t, lang, dir } = useLang();
  const [open, setOpen] = useState(false);
  const [closing, setClosing] = useState(false);
  const [messages, setMessages] = useState<Msg[]>([{ from: "bot", kind: "greeting" }]);
  const [draft, setDraft] = useState("");
  const panelId = useId();
  const titleId = useId();
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const logRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  useEffect(() => {
    logRef.current?.scrollTo({ top: logRef.current.scrollHeight });
  }, [messages]);

  function close() {
    // Exit is faster than the entrance; reduced motion skips it.
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      setOpen(false);
      triggerRef.current?.focus();
      return;
    }
    setClosing(true);
    window.setTimeout(() => {
      setClosing(false);
      setOpen(false);
      triggerRef.current?.focus();
    }, 150);
  }

  function ask(text: string, entry?: FaqEntry) {
    const clean = text.trim();
    if (!clean) return;
    let reply: Msg;
    if (!entry && looksPersonal(clean)) {
      reply = { from: "bot", kind: "personal" };
    } else {
      const found = entry ?? findAnswer(clean);
      reply = found ? { from: "bot", kind: "answer", entryId: found.id } : { from: "bot", kind: "fallback" };
    }
    // Personal details are never echoed back into the conversation.
    const shown = reply.kind === "personal" ? "•••" : clean;
    setMessages((m) => [...m, { from: "user", text: shown }, reply]);
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    ask(draft);
    setDraft("");
  }

  const suggestions = FAQ.filter((f) => f.suggest).slice(0, 4);

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        className="chat-trigger"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => (open ? close() : setOpen(true))}
      >
        <ChatIcon />
        <span className="chat-trigger__label">{t.chat.open}</span>
      </button>

      {open && (
        <div
          id={panelId}
          role="dialog"
          aria-modal="false"
          aria-labelledby={titleId}
          className={closing ? "chat-panel is-closing" : "chat-panel"}
          dir={dir}
          onKeyDown={(e) => {
            if (e.key === "Escape") close();
          }}
        >
          <div className="chat-panel__head">
            <div className="min-w-0">
              <h2 id={titleId} className="font-display text-lg font-bold">
                {t.chat.title}
              </h2>
              <p className="font-ui text-xs font-semibold text-sos-navy/80">{t.chat.demo}</p>
            </div>
            <button type="button" className="chat-close" onClick={close} aria-label={t.chat.close}>
              <svg viewBox="0 0 24 24" className="size-5" aria-hidden="true">
                <path fill="currentColor" d="M6.4 5 5 6.4 10.6 12 5 17.6 6.4 19l5.6-5.6 5.6 5.6 1.4-1.4-5.6-5.6L19 6.4 17.6 5 12 10.6 6.4 5Z" />
              </svg>
            </button>
          </div>

          <div ref={logRef} className="chat-log" role="log" aria-live="polite" aria-label={t.chat.log}>
            {messages.map((m, i) => (
              <ChatBubble key={i} msg={m} lang={lang} />
            ))}
          </div>

          <div className="chat-suggest" role="group" aria-label={t.chat.suggestions}>
            {suggestions.map((s) => (
              <button key={s.id} type="button" className="chat-chip" onClick={() => ask(s.question[lang], s)}>
                {s.question[lang]}
              </button>
            ))}
          </div>

          <form onSubmit={onSubmit} className="chat-form">
            <label htmlFor={`${panelId}-input`} className="sr-only">
              {t.chat.inputLabel}
            </label>
            <input
              id={`${panelId}-input`}
              ref={inputRef}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder={t.chat.placeholder}
              autoComplete="off"
              maxLength={200}
              className="chat-input"
            />
            <button type="submit" className="chat-send" aria-label={t.chat.send}>
              <svg viewBox="0 0 24 24" className="size-5 rtl:-scale-x-100" aria-hidden="true">
                <path fill="currentColor" d="M3.4 20.4 21 12 3.4 3.6 3.4 10l12.6 2-12.6 2z" />
              </svg>
            </button>
          </form>
        </div>
      )}
    </>
  );
}

function ChatBubble({ msg, lang }: { msg: Msg; lang: Lang }) {
  const { t } = useLang();
  if (msg.from === "user") {
    return (
      <div className="chat-row chat-row--user">
        <p className="chat-bubble chat-bubble--user">
          <span className="sr-only">{t.chat.you} : </span>
          {msg.text}
        </p>
      </div>
    );
  }
  let text: string;
  let source: string | undefined;
  if (msg.kind === "answer") {
    const entry = FAQ.find((f) => f.id === msg.entryId);
    text = entry?.answer[lang] ?? t.chat.fallback;
    source = entry?.source;
  } else if (msg.kind === "greeting") {
    text = t.chat.greeting;
  } else if (msg.kind === "personal") {
    text = t.chat.personal;
  } else {
    text = t.chat.fallback;
    source = SOURCES.home;
  }
  return (
    <div className="chat-row">
      <div className="chat-bubble chat-bubble--bot">
        <span className="sr-only">{t.chat.bot} : </span>
        <p>{text}</p>
        {source && (
          <a href={source} target="_blank" rel="noopener noreferrer" className="source-link mt-2">
            {t.chat.source} : sosve.tn
          </a>
        )}
      </div>
    </div>
  );
}

function ChatIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-6 shrink-0" aria-hidden="true" focusable="false">
      <path
        fill="currentColor"
        d="M4 3h16a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H8l-4.5 3.6A.9.9 0 0 1 2 20.9V5a2 2 0 0 1 2-2Zm4 6.5a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3Zm4 0a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3Zm4 0a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3Z"
      />
    </svg>
  );
}
