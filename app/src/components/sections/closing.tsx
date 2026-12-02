import { useEffect, useRef, useState } from "react";

import { useLang, useWorld } from "../../i18n/lang";
import { SOS_QUOTES } from "../../data/sos-facts";

type Body = { el: HTMLSpanElement; x: number; y: number; w: number; h: number; vx: number; vy: number; rot: number; held: boolean };

const GRAVITY = 2200; // px/s²
const RESTITUTION = 0.32;
const FRICTION = 0.86;

/**
 * Closing band: thank-you words fall into a pile and can be grabbed and
 * thrown (tiny hand-written physics: gravity, walls, box-box separation).
 * Reduced motion: the words simply sit in a neat pile, no physics.
 */
export function Closing() {
  const { lang } = useLang();
  const w = useWorld();
  const stage = useRef<HTMLDivElement | null>(null);
  const wordRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const [mode, setMode] = useState<"static" | "live">("static");

  useEffect(() => {
    const host = stage.current;
    if (!host) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let bodies: Body[] = [];
    let raf = 0;
    let last = 0;
    let started = false;
    let drag: { b: Body; dx: number; dy: number; px: number; py: number; t: number; vx: number; vy: number } | null = null;

    const setup = () => {
      const W = host.clientWidth;
      bodies = wordRefs.current.filter(Boolean).map((el, i) => {
        const e = el as HTMLSpanElement;
        const w0 = e.offsetWidth;
        const h0 = e.offsetHeight;
        return {
          el: e,
          w: w0,
          h: h0,
          x: Math.min(W - w0, Math.max(0, ((i * 0.37 + 0.12) % 1) * (W - w0))),
          y: -h0 * (1.2 + i * 1.1),
          vx: (i % 2 ? 1 : -1) * 60,
          vy: 0,
          rot: ((i * 53) % 14) - 7,
          held: false,
        };
      });
      setMode("live");
    };

    const step = (dt: number) => {
      const W = host.clientWidth;
      const H = host.clientHeight;
      for (const b of bodies) {
        if (b.held) continue;
        b.vy += GRAVITY * dt;
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        if (b.y + b.h > H) {
          b.y = H - b.h;
          b.vy = -b.vy * RESTITUTION;
          b.vx *= FRICTION;
          if (Math.abs(b.vy) < 40) b.vy = 0;
        }
        if (b.x < 0) {
          b.x = 0;
          b.vx = -b.vx * RESTITUTION;
        }
        if (b.x + b.w > W) {
          b.x = W - b.w;
          b.vx = -b.vx * RESTITUTION;
        }
      }
      // Separate overlapping boxes along the smallest overlap.
      for (let k = 0; k < 3; k++) {
        for (let i = 0; i < bodies.length; i++) {
          for (let j = i + 1; j < bodies.length; j++) {
            const a = bodies[i];
            const c = bodies[j];
            const ox = Math.min(a.x + a.w, c.x + c.w) - Math.max(a.x, c.x);
            const oy = Math.min(a.y + a.h, c.y + c.h) - Math.max(a.y, c.y);
            if (ox <= 0 || oy <= 0) continue;
            const aw = a.held ? 0 : c.held ? 1 : 0.5;
            const cw = 1 - aw;
            if (oy < ox) {
              const s = a.y < c.y ? -1 : 1;
              a.y += s * oy * aw;
              c.y -= s * oy * cw;
              const v = (a.vy + c.vy) / 2;
              if (!a.held) a.vy = v * RESTITUTION;
              if (!c.held) c.vy = v * RESTITUTION;
              a.vx *= 0.96;
              c.vx *= 0.96;
            } else {
              const s = a.x < c.x ? -1 : 1;
              a.x += s * ox * aw;
              c.x -= s * ox * cw;
              const v = (a.vx + c.vx) / 2;
              if (!a.held) a.vx = v;
              if (!c.held) c.vx = v;
            }
          }
        }
      }
      for (const b of bodies) {
        const tilt = b.held ? Math.max(-14, Math.min(14, b.vx * 0.02)) : b.rot * Math.min(1, Math.abs(b.vy) / 400 + 0.35);
        b.el.style.transform = `translate3d(${b.x}px, ${b.y}px, 0) rotate(${tilt}deg)`;
      }
    };

    const loop = (now: number) => {
      const dt = Math.min(0.033, (now - (last || now)) / 1000);
      last = now;
      step(dt);
      raf = requestAnimationFrame(loop);
    };

    const start = () => {
      if (started) return;
      started = true;
      setup();
      raf = requestAnimationFrame(loop);
    };

    const io = new IntersectionObserver((es) => es.some((e) => e.isIntersecting) && start(), { rootMargin: "0px 0px -20% 0px" });
    io.observe(host);

    const down = (e: PointerEvent) => {
      const target = (e.target as Element).closest<HTMLSpanElement>(".word");
      const b = bodies.find((x) => x.el === target);
      if (!b || drag) return;
      const r = host.getBoundingClientRect();
      b.held = true;
      drag = { b, dx: e.clientX - r.left - b.x, dy: e.clientY - r.top - b.y, px: e.clientX, py: e.clientY, t: performance.now(), vx: 0, vy: 0 };
      target?.setPointerCapture(e.pointerId);
      host.dataset.dragging = "1";
    };
    const move = (e: PointerEvent) => {
      if (!drag) return;
      const r = host.getBoundingClientRect();
      const now = performance.now();
      const dt = Math.max(1, now - drag.t) / 1000;
      drag.vx = (e.clientX - drag.px) / dt;
      drag.vy = (e.clientY - drag.py) / dt;
      drag.px = e.clientX;
      drag.py = e.clientY;
      drag.t = now;
      drag.b.x = Math.max(0, Math.min(host.clientWidth - drag.b.w, e.clientX - r.left - drag.dx));
      drag.b.y = Math.max(-drag.b.h, Math.min(host.clientHeight - drag.b.h, e.clientY - r.top - drag.dy));
      drag.b.vx = drag.vx;
    };
    const up = () => {
      if (!drag) return;
      drag.b.held = false;
      drag.b.vx = Math.max(-2400, Math.min(2400, drag.vx));
      drag.b.vy = Math.max(-2400, Math.min(2400, drag.vy));
      drag = null;
      delete host.dataset.dragging;
    };
    host.addEventListener("pointerdown", down);
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      host.removeEventListener("pointerdown", down);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
    };
  }, [lang]);

  return (
    <section id="merci" aria-labelledby="merci-title" className="band band--navy closing perf-top">
      <div className="band__inner">
        <h2 id="merci-title" className="closing__title">
          {w.closing.title}
        </h2>
        <p className="closing__lead">{w.closing.lead}</p>
      </div>
      <div ref={stage} className="closing__stage" data-mode={mode} aria-label={w.closing.hint} role="img">
        {w.closing.words.map((word, i) => (
          <span
            key={`${lang}-${i}`}
            ref={(el) => {
              wordRefs.current[i] = el;
            }}
            className={`word word--${i % 4}`}
            dir="auto"
            aria-hidden="true"
          >
            {word}
          </span>
        ))}
      </div>
      <p className="closing__source">
        <a href={SOS_QUOTES.source} target="_blank" rel="noopener noreferrer" className="source-link source-link--light">
          {w.closing.quoteSource}
        </a>
      </p>
    </section>
  );
}
