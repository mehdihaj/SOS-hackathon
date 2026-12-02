import { useEffect, useRef } from "react";

/**
 * Desktop-only follower cursor (fine pointers). The native cursor stays
 * visible; the follower is a soft ring that eases after the pointer and
 * grows with a label over elements carrying data-cursor="...".
 */
export function FollowerCursor() {
  const ref = useRef<HTMLDivElement | null>(null);
  const labelRef = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const el = ref.current;
    if (!fine || reduced || !el) return;
    el.dataset.on = "1";
    let x = -100;
    let y = -100;
    let cx = x;
    let cy = y;
    let raf = 0;
    const move = (e: PointerEvent) => {
      x = e.clientX;
      y = e.clientY;
      const target = (e.target as Element | null)?.closest?.("[data-cursor], a, button, label, input[type=range]");
      const label = target?.getAttribute("data-cursor") ?? "";
      el.dataset.state = target ? (label ? "label" : "hover") : "idle";
      if (labelRef.current) labelRef.current.textContent = label;
    };
    const leave = () => (el.dataset.state = "hidden");
    // Content moves under a still pointer when scrolling: drop stale labels.
    const scroll = () => {
      if (el.dataset.state !== "hidden") el.dataset.state = "idle";
    };
    window.addEventListener("scroll", scroll, { passive: true });
    const loop = () => {
      cx += (x - cx) * 0.2;
      cy += (y - cy) * 0.2;
      el.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    window.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("scroll", scroll);
      document.removeEventListener("pointerleave", leave);
    };
  }, []);

  return (
    <div ref={ref} className="follower" aria-hidden="true">
      <span className="follower__ring">
        <span ref={labelRef} className="follower__label" />
      </span>
    </div>
  );
}
