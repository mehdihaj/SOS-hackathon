import { useCallback, useEffect, useRef, useState, type PointerEvent as RPointerEvent } from "react";

import { useLang, useWorld } from "../../i18n/lang";
import { Postmark } from "../stamp/stamp";

const LOGO_ICON = "/brand/sos-icon.png"; // official SOS icon, unmodified (sosve.tn)
const AUTO_EXIT_MS = 3400;
const MAX_HOLD_MS = 7000;

/**
 * Opening sequence: the official SOS logo set in a perforated stamp, a
 * rotating postmark ring, the organisation's name rising letter by letter.
 * Server-rendered with a CSS-only auto exit (works without JS); once
 * hydrated, JS takes over timing, pointer tilt, tap-to-postmark and skip.
 */
export function SosIntro() {
  const w = useWorld();
  const { t, lang } = useLang();
  const [phase, setPhase] = useState<"ssr" | "live" | "leaving" | "gone">("ssr");
  const stampRef = useRef<HTMLDivElement | null>(null);
  const markRef = useRef<HTMLDivElement | null>(null);
  const target = useRef({ x: 0, y: 0 });
  const current = useRef({ x: 0, y: 0 });
  const interacting = useRef(0);

  const leave = useCallback(() => {
    setPhase((p) => (p === "leaving" || p === "gone" ? p : "leaving"));
  }, []);

  // Take over from the CSS timeline after hydration.
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // Presenter shortcut: /?nointro skips the opening sequence.
    if (new URLSearchParams(window.location.search).has("nointro")) {
      setPhase("gone");
      return;
    }
    setPhase("live");
    document.documentElement.classList.add("intro-open");
    const start = performance.now();
    let timer = 0;
    const tick = () => {
      const elapsed = performance.now() - start;
      const busy = performance.now() - interacting.current < 1200;
      if ((elapsed > (reduced ? 1200 : AUTO_EXIT_MS) && !busy) || elapsed > MAX_HOLD_MS) leave();
      else timer = window.setTimeout(tick, 200);
    };
    timer = window.setTimeout(tick, 400);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" || e.key === "Enter" || e.key === " " || e.key === "Tab") leave();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("keydown", onKey);
    };
  }, [leave]);

  useEffect(() => {
    if (phase !== "leaving") return;
    const id = window.setTimeout(() => {
      setPhase("gone");
      document.documentElement.classList.remove("intro-open");
    }, 750);
    return () => window.clearTimeout(id);
  }, [phase]);

  // Pointer / finger tilt, eased with a lerp each frame.
  useEffect(() => {
    if (phase === "gone" || phase === "ssr") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    const loop = () => {
      const c = current.current;
      c.x += (target.current.x - c.x) * 0.12;
      c.y += (target.current.y - c.y) * 0.12;
      if (stampRef.current) {
        stampRef.current.style.transform = `perspective(900px) rotateX(${(-c.y * 14).toFixed(2)}deg) rotateY(${(c.x * 16).toFixed(2)}deg)`;
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [phase]);

  function onPointerMove(e: RPointerEvent) {
    const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
    target.current = { x: (e.clientX - r.left) / r.width - 0.5, y: (e.clientY - r.top) / r.height - 0.5 };
    interacting.current = performance.now();
  }

  /** Tap the stamp: the postmark strikes again. */
  function strike(e: RPointerEvent) {
    e.stopPropagation();
    interacting.current = performance.now();
    markRef.current?.animate(
      [
        { transform: "scale(1.35) rotate(-14deg)", opacity: 0 },
        { transform: "scale(0.96) rotate(-10deg)", opacity: 1, offset: 0.55 },
        { transform: "scale(1) rotate(-10deg)", opacity: 1 },
      ],
      { duration: 380, easing: "cubic-bezier(0.23, 1, 0.32, 1)" },
    );
    stampRef.current?.animate([{ scale: "0.94" }, { scale: "1" }], { duration: 260, easing: "cubic-bezier(0.23, 1, 0.32, 1)" });
  }

  if (phase === "gone") return null;
  // Letters rise one by one, but words never break in the middle.
  let n = 0;
  // Arabic letters must stay joined: animate whole words there.
  const words = w.intro.org
    .split(" ")
    .map((word) => (lang === "ar" ? [{ ch: word, i: n++ }] : Array.from(word).map((ch) => ({ ch, i: n++ }))));

  return (
    <div
      className="intro"
      data-phase={phase}
      aria-hidden="true"
      onPointerMove={onPointerMove}
    >
      <p className="intro__notice">{t.notice}</p>
      <div className="intro__stage">
        <div className="intro__stamp-wrap">
          <div ref={stampRef} className="intro__stamp" onPointerDown={strike} title={w.intro.hint}>
            <div className="stamp stamp--paper intro__stamp-frame">
              <div className="stamp__field intro__stamp-field">
                <img src={LOGO_ICON} alt="" width={952} height={768} className="intro__logo" draggable={false} />
                <span className="intro__value" dir="ltr">1 DT</span>
              </div>
            </div>
          </div>
          <div ref={markRef} className="intro__mark">
            <Postmark text={w.intro.ring} spin size={150} />
          </div>
        </div>
        <p className="intro__name">
          {words.map((letters, wi) => (
            <span key={wi} className="intro__word">
              {letters.map(({ ch, i }) => (
                <span key={i} style={{ ["--i" as string]: i }}>
                  {ch}
                </span>
              ))}
            </span>
          ))}
        </p>
        <p className="intro__presents">
          {w.intro.presents} · <strong>{t.brand}</strong>
        </p>
      </div>
      <button type="button" className="intro__skip" onClick={leave} tabIndex={-1}>
        {w.intro.skip}
      </button>
      <span className="intro__hint">{w.intro.hint}</span>
    </div>
  );
}
