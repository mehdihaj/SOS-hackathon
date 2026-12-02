import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

import { useLang, useWorld } from "../../i18n/lang";
import { formatDTRounded, formatNumber, MILLIMES_PER_DT } from "../../lib/money";
import { GALLERY, SOCIAL, SOS_PROJECTS, TUNISIA_PATH, VILLAGES, type GalleryTag } from "../../data/sos-projects";
import { useImpact } from "../impact/allocation";
import { Stamp } from "../stamp/stamp";

const dt = (n: number, lang: "fr" | "ar") => formatDTRounded(n * MILLIMES_PER_DT, lang);

/* ── Real SOS projects as airmail envelopes (figures from sosve.tn) ─────── */
export function SosProjects() {
  const { lang } = useLang();
  const t = useImpact();
  const w = useWorld();
  const rail = useRef<HTMLUListElement | null>(null);
  const scrollBy = (dir: 1 | -1) => {
    const el = rail.current;
    if (!el) return;
    const rtl = getComputedStyle(el).direction === "rtl";
    el.scrollBy({ left: dir * (rtl ? -1 : 1) * Math.min(el.clientWidth * 0.85, 420), behavior: "smooth" });
  };
  return (
    <section id="projets" aria-labelledby="projets-title" className="band band--white perf-top">
      <div className="band__inner">
        <div className="section-head">
          <h2 id="projets-title" className="section-title">
            {w.projects.title}
          </h2>
          <span className="real-chip">{t.projects.real}</span>
          <div className="rail-nav">
            <button type="button" className="round-btn" onClick={() => scrollBy(-1)} aria-label={w.projects.prev}>
              <Arrow dir="prev" />
            </button>
            <button type="button" className="round-btn" onClick={() => scrollBy(1)} aria-label={w.projects.next}>
              <Arrow dir="next" />
            </button>
          </div>
        </div>
        <p className="section-lead">{w.projects.lead}</p>

        <ul ref={rail} className="envelopes" aria-label={w.projects.title}>
          {SOS_PROJECTS.map((p) => {
            const pct = p.goalDT ? (p.raisedDT / p.goalDT) * 100 : p.units ? (p.units.done / p.units.total) * 100 : null;
            const pctText = pct === null ? null : formatNumber(pct, lang, pct < 1 ? 2 : 0);
            return (
              <li key={p.id} className="envelope">
                <div className="envelope__paper">
                  <div className="envelope__top">
                    <Stamp tone="paper" className="envelope__stamp">
                      <img src={p.image} alt={p.imageAlt[lang]} loading="lazy" decoding="async" referrerPolicy="no-referrer" />
                    </Stamp>
                    <span className="envelope__airmail">PAR AVION · بالبريد الجوي</span>
                  </div>
                  <h3 className="envelope__title">{p.title[lang]}</h3>
                  <p className="envelope__quote">{p.quote[lang]}</p>
                  <div className="envelope__figures">
                    {pct !== null && (
                      <div className="real-track" role="img" aria-label={`${pctText} %`}>
                        <span style={{ transform: `scaleX(${Math.max(pct, 0.8) / 100})` }} />
                      </div>
                    )}
                    <p className="envelope__raised">
                      {p.units ? (
                        <strong>
                          {p.units.done} / {p.units.total} {p.units.label[lang]}
                        </strong>
                      ) : (
                        <strong dir="auto">
                          {t.projects.raised(dt(p.raisedDT, lang))} {p.goalDT && t.projects.of(dt(p.goalDT, lang))}
                        </strong>
                      )}
                      {pctText && <span> · {pctText} %</span>}
                    </p>
                    {p.units && <p className="envelope__meta">{t.projects.raised(dt(p.raisedDT, lang))}</p>}
                    <p className="envelope__meta">{p.updated ? t.projects.updated(p.updated) : t.projects.readOn("02/12/2026")}</p>
                    <a href={p.url} target="_blank" rel="noopener noreferrer" className="source-link">
                      {t.projects.see}
                    </a>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
        <p className="fine-print">{w.projects.note}</p>
      </div>
    </section>
  );
}

function Arrow({ dir }: { dir: "prev" | "next" }) {
  return (
    <svg viewBox="0 0 24 24" className="icon-20 rtl-flip" aria-hidden="true">
      <path
        d={dir === "next" ? "M13.2 5.3 19.9 12l-6.7 6.7-1.4-1.4 4.3-4.3H4v-2h12.1l-4.3-4.3z" : "M10.8 5.3 4.1 12l6.7 6.7 1.4-1.4L7.9 13H20v-2H7.9l4.3-4.3z"}
        fill="currentColor"
      />
    </svg>
  );
}

/* ── The four villages, as postmarks on the map ────────────────────────── */
const LABEL_SIDE: Record<string, "left" | "right"> = { gammarth: "right", siliana: "left", akouda: "right", mahres: "right" };

export function VillageMap() {
  const { lang } = useLang();
  const t = useImpact();
  const w = useWorld();
  const [active, setActive] = useState(VILLAGES[0].id);
  const v = VILLAGES.find((x) => x.id === active) ?? VILLAGES[0];
  const pos = (x: number, y: number) => ({ left: `${((x + 10) / 220) * 100}%`, top: `${((y + 10) / 450) * 100}%` });

  return (
    <section id="villages" aria-labelledby="villages-title" className="band band--cyan perf-top">
      <div className="band__inner">
        <div className="section-head">
          <h2 id="villages-title" className="section-title">
            {w.map.title}
          </h2>
        </div>
        <p className="section-lead">{t.map.lead}</p>
        <div className="villages">
          <div className="map">
            <div className="map__canvas" dir="ltr">
              <svg viewBox="-10 -10 220 450" className="map__svg" aria-hidden="true">
                <path d={TUNISIA_PATH} className="map__land" />
              </svg>
              {VILLAGES.map((x) => (
                <button
                  key={x.id}
                  type="button"
                  className={`map-pin map-pin--${LABEL_SIDE[x.id] ?? "right"}${x.id === active ? " is-on" : ""}`}
                  style={pos(x.x, x.y)}
                  aria-pressed={x.id === active}
                  aria-label={t.map.pick(x.name[lang])}
                  onClick={() => setActive(x.id)}
                >
                  <span className="map-pin__dot" aria-hidden="true" />
                  <span className="map-pin__label" aria-hidden="true">
                    {x.name[lang]}
                  </span>
                </button>
              ))}
            </div>
            <p className="map__caption">{t.map.schematic}</p>
          </div>
          <div className="village-card" aria-live="polite">
            <span className="village-card__postmark" aria-hidden="true">
              {v.name[lang]}
            </span>
            <h3 className="village-card__title">{lang === "ar" ? `قرية ${v.name.ar}` : `Village SOS de ${v.name.fr}`}</h3>
            <p className="village-card__opened">{v.opened[lang]}</p>
            <p className="village-card__where">{v.where[lang]}</p>
            <div className="chip-row">
              {VILLAGES.map((x) => (
                <button key={x.id} type="button" className={x.id === active ? "chip-toggle is-on" : "chip-toggle"} aria-pressed={x.id === active} onClick={() => setActive(x.id)}>
                  {x.name[lang]}
                </button>
              ))}
            </div>
            <a href={v.url} target="_blank" rel="noopener noreferrer" className="source-link">
              {t.map.see}
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ── Official photos as a sheet of stamps + social ─────────────────────── */
export function SosGallery() {
  const { lang } = useLang();
  const t = useImpact();
  const w = useWorld();
  const [filter, setFilter] = useState<GalleryTag | "all">("all");
  const [open, setOpen] = useState<number | null>(null);
  const [fb, setFb] = useState(false);
  // Lead with a warm photo of families, then the rest in order.
  const LEAD = GALLERY.find((p) => p.src.includes("sanitaire-pour-la-dignite")) ?? GALLERY[0];
  const ordered = [LEAD, ...GALLERY.filter((p) => p !== LEAD)];
  const photos = filter === "all" ? ordered : ordered.filter((p) => p.tag === filter);

  return (
    <section id="photos" aria-labelledby="photos-title" className="band band--navy perf-top">
      <div className="band__inner">
        <div className="section-head">
          <h2 id="photos-title" className="section-title">
            {w.gallery.title}
          </h2>
        </div>
        <p className="section-lead">{w.gallery.lead}</p>
        <div className="chip-row" role="group" aria-label={w.gallery.title}>
          {(["all", "villages", "families", "school"] as const).map((f) => (
            <button key={f} type="button" className={f === filter ? "chip-toggle chip-toggle--dark is-on" : "chip-toggle chip-toggle--dark"} aria-pressed={f === filter} onClick={() => setFilter(f)}>
              {t.gallery.filters[f]}
            </button>
          ))}
        </div>

        <ul className="stamp-sheet">
          {photos.map((p, i) => (
            <li key={p.src} className={i === 0 ? "stamp-sheet__cell stamp-sheet__cell--big" : "stamp-sheet__cell"} style={{ ["--tilt" as string]: `${((i * 37) % 5) - 2}deg` }}>
              <button type="button" className="photo-stamp" onClick={() => setOpen(i)} aria-label={`${t.gallery.open} : ${p.alt[lang]}`} data-cursor={t.gallery.open}>
                <span className="photo-stamp__frame">
                  <img src={p.src} alt="" loading="lazy" decoding="async" referrerPolicy="no-referrer" />
                </span>
                <span className="photo-stamp__credit">sosve.tn</span>
              </button>
            </li>
          ))}
        </ul>

        {open !== null && photos[open] && <Lightbox photos={photos} index={open} onIndex={setOpen} onClose={() => setOpen(null)} />}

        <div className="social">
          <h3 className="social__title">{t.gallery.socialTitle}</h3>
          <ul className="chip-row">
            {(
              [
                ["Facebook", SOCIAL.facebook],
                ["Instagram", SOCIAL.instagram],
                ["YouTube", SOCIAL.youtube],
                ["LinkedIn", SOCIAL.linkedin],
              ] as const
            ).map(([name, href]) => (
              <li key={name}>
                <a href={href} target="_blank" rel="noopener noreferrer" className="social-pill">
                  {name}
                </a>
              </li>
            ))}
          </ul>
          {!fb ? (
            <div>
              <button type="button" className="pill pill--outline-light" onClick={() => setFb(true)}>
                {t.gallery.fbLoad}
              </button>
              <p className="fine-print fine-print--light">{t.gallery.fbNote}</p>
            </div>
          ) : (
            <div className="fb-frame">
              <iframe
                title={t.gallery.fbTitle}
                src={`https://www.facebook.com/plugins/page.php?href=${encodeURIComponent(SOCIAL.facebook)}&tabs=timeline&width=500&height=640&small_header=true&adapt_container_width=true&hide_cover=false&show_facepile=false&locale=${lang === "ar" ? "ar_AR" : "fr_FR"}`}
                width="500"
                height="640"
                loading="lazy"
                allow="encrypted-media; picture-in-picture; web-share"
              />
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

function Lightbox({ photos, index, onIndex, onClose }: { photos: typeof GALLERY; index: number; onIndex: (i: number) => void; onClose: () => void }) {
  const { lang, dir } = useLang();
  const t = useImpact();
  const boxRef = useRef<HTMLDivElement | null>(null);
  const closeRef = useRef<HTMLButtonElement | null>(null);
  const opener = useRef<Element | null>(null);
  const p = photos[index];
  const go = useCallback((d: number) => onIndex((index + d + photos.length) % photos.length), [index, onIndex, photos.length]);

  useEffect(() => {
    opener.current = document.activeElement;
    closeRef.current?.focus();
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
      (opener.current as HTMLElement | null)?.focus?.();
    };
  }, []);

  return createPortal(
    <div
      ref={boxRef}
      className="lightbox"
      role="dialog"
      aria-modal="true"
      aria-label={p.alt[lang]}
      dir={dir}
      onKeyDown={(e) => {
        if (e.key === "Escape") onClose();
        const fwd = dir === "rtl" ? "ArrowLeft" : "ArrowRight";
        const back = dir === "rtl" ? "ArrowRight" : "ArrowLeft";
        if (e.key === fwd) go(1);
        if (e.key === back) go(-1);
        if (e.key === "Tab") {
          // Keep focus inside the dialog.
          const f = boxRef.current?.querySelectorAll<HTMLElement>("button, a[href]");
          if (!f || f.length === 0) return;
          const first = f[0];
          const lastEl = f[f.length - 1];
          if (e.shiftKey && document.activeElement === first) {
            e.preventDefault();
            lastEl.focus();
          } else if (!e.shiftKey && document.activeElement === lastEl) {
            e.preventDefault();
            first.focus();
          }
        }
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <button ref={closeRef} type="button" className="lightbox__btn lightbox__close" onClick={onClose} aria-label={t.gallery.close}>
        <svg viewBox="0 0 24 24" className="icon-20" aria-hidden="true">
          <path fill="currentColor" d="M6.4 5 5 6.4 10.6 12 5 17.6 6.4 19l5.6-5.6 5.6 5.6 1.4-1.4-5.6-5.6L19 6.4 17.6 5 12 10.6 6.4 5Z" />
        </svg>
      </button>
      <figure className="lightbox__figure">
        <span className="lightbox__stamp">
          <img key={p.src} src={p.src} alt={p.alt[lang]} referrerPolicy="no-referrer" />
        </span>
        <figcaption className="lightbox__caption">
          <span>{p.alt[lang]}</span>
          <a href={p.source} target="_blank" rel="noopener noreferrer" className="source-link source-link--light">
            {t.gallery.credit}
          </a>
          <span dir="ltr">{t.gallery.counter(index + 1, photos.length)}</span>
        </figcaption>
      </figure>
      <button type="button" className="lightbox__btn lightbox__prev" onClick={() => go(-1)} aria-label={t.gallery.prev}>
        <Arrow dir="prev" />
      </button>
      <button type="button" className="lightbox__btn lightbox__next" onClick={() => go(1)} aria-label={t.gallery.next}>
        <Arrow dir="next" />
      </button>
    </div>,
    document.body,
  );
}
