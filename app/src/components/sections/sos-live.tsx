import { useCallback, useEffect, useRef, useState } from "react";

import { useLang } from "../../i18n/lang";
import { formatDTRounded, MILLIMES_PER_DT } from "../../lib/money";
import {
  GALLERY,
  SOCIAL,
  SOS_PROJECTS,
  TUNISIA_PATH,
  VILLAGES,
  type GalleryTag,
} from "../../data/sos-projects";
import { useImpact } from "../impact/allocation";

const dt = (n: number, lang: "fr" | "ar") => formatDTRounded(n * MILLIMES_PER_DT, lang);

/* ── Real SOS projects (figures published on sosve.tn) ─────────────────── */
export function SosProjects() {
  const { lang } = useLang();
  const t = useImpact();
  return (
    <section id="projets" aria-labelledby="projets-title" className="section-block">
      <div className="flex flex-wrap items-center gap-3">
        <h2 id="projets-title" className="section-title">
          {t.projects.title}
        </h2>
        <span className="real-chip">{t.projects.real}</span>
      </div>
      <p className="section-lead">{t.projects.lead}</p>

      <ul className="project-rail mt-8" aria-label={t.projects.title}>
        {SOS_PROJECTS.map((p) => {
          const pct = p.goalDT ? (p.raisedDT / p.goalDT) * 100 : p.units ? (p.units.done / p.units.total) * 100 : null;
          const pctText =
            pct === null
              ? null
              : new Intl.NumberFormat(lang === "ar" ? "ar-TN" : "fr-TN", {
                  maximumFractionDigits: pct < 1 ? 2 : 0,
                }).format(pct);
          return (
            <li key={p.id} className="project-card">
              <div className="project-card__media">
                <img src={p.image} alt={p.imageAlt[lang]} loading="lazy" decoding="async" referrerPolicy="no-referrer" />
                <span className="photo-credit">sosve.tn</span>
              </div>
              <div className="project-card__body">
                <h3 className="font-display text-lg leading-snug font-bold text-sos-navy">{p.title[lang]}</h3>
                <p className="mt-2 font-ui text-sm text-ink/80">{p.quote[lang]}</p>
                <div className="mt-auto pt-4">
                  {pct !== null && (
                    <div className="real-track" role="img" aria-label={`${pctText} %`}>
                      <span style={{ transform: `scaleX(${Math.max(pct, 0.6) / 100})` }} />
                    </div>
                  )}
                  <p className="mt-2 font-ui text-sm">
                    {p.units ? (
                      <strong className="text-ink">
                        {p.units.done} / {p.units.total} {p.units.label[lang]}
                      </strong>
                    ) : (
                      <strong className="text-ink" dir="auto">
                        {t.projects.raised(dt(p.raisedDT, lang))} {p.goalDT && t.projects.of(dt(p.goalDT, lang))}
                      </strong>
                    )}
                    {pctText && <span className="text-ink/70"> · {pctText} %</span>}
                  </p>
                  {p.units && (
                    <p className="font-ui text-xs text-ink/70">{t.projects.raised(dt(p.raisedDT, lang))}</p>
                  )}
                  <p className="mt-1 font-ui text-xs text-ink/60">
                    {p.updated ? t.projects.updated(p.updated) : t.projects.readOn("02/12/2026")}
                  </p>
                  <a href={p.url} target="_blank" rel="noopener noreferrer" className="source-link mt-2">
                    {t.projects.see}
                  </a>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
      <p className="mt-4 font-ui text-sm text-ink/70">{t.projects.note}</p>
    </section>
  );
}

/* ── Interactive map of the 4 villages ─────────────────────────────────── */
export function VillageMap() {
  const { lang } = useLang();
  const t = useImpact();
  const [active, setActive] = useState(VILLAGES[0].id);
  const v = VILLAGES.find((x) => x.id === active) ?? VILLAGES[0];
  // SVG viewBox is -10 -10 220 450.
  const pos = (x: number, y: number) => ({ left: `${((x + 10) / 220) * 100}%`, top: `${((y + 10) / 450) * 100}%` });

  return (
    <section id="villages" aria-labelledby="villages-title" className="section-block">
      <h2 id="villages-title" className="section-title">
        {t.map.title}
      </h2>
      <p className="section-lead">{t.map.lead}</p>
      <div className="map-layout mt-8">
        <div className="map-box">
          <div className="map-canvas">
            <svg viewBox="-10 -10 220 450" className="map-svg" aria-hidden="true">
              <path d={TUNISIA_PATH} className="map-land" />
            </svg>
            {VILLAGES.map((x) => (
              <button
                key={x.id}
                type="button"
                className={x.id === active ? "map-pin is-on" : "map-pin"}
                style={pos(x.x, x.y)}
                aria-pressed={x.id === active}
                aria-label={t.map.pick(x.name[lang])}
                onClick={() => setActive(x.id)}
              >
                <span className="map-pin__dot" />
                <span className="map-pin__label">{x.name[lang]}</span>
              </button>
            ))}
          </div>
          <p className="mt-2 text-center font-ui text-xs text-ink/60">{t.map.schematic}</p>
        </div>
        <div className="village-card" aria-live="polite">
          <p className="official-chip">sosve.tn</p>
          <h3 className="mt-3 font-display text-3xl font-extrabold text-sos-navy">
            {lang === "ar" ? `قرية ${v.name.ar}` : `Village SOS de ${v.name.fr}`}
          </h3>
          <p className="mt-3 font-ui text-lg font-semibold text-ink">{v.opened[lang]}</p>
          <p className="mt-1 font-ui text-ink/80">{v.where[lang]}</p>
          <div className="mt-5 flex flex-wrap gap-2">
            {VILLAGES.map((x) => (
              <button
                key={x.id}
                type="button"
                className={x.id === active ? "chip-toggle is-on" : "chip-toggle"}
                aria-pressed={x.id === active}
                onClick={() => setActive(x.id)}
              >
                {x.name[lang]}
              </button>
            ))}
          </div>
          <a href={v.url} target="_blank" rel="noopener noreferrer" className="source-link mt-5">
            {t.map.see}
          </a>
        </div>
      </div>
    </section>
  );
}

/* ── Photo gallery (official site) + social media ──────────────────────── */
export function SosGallery() {
  const { lang } = useLang();
  const t = useImpact();
  const [filter, setFilter] = useState<GalleryTag | "all">("all");
  const [open, setOpen] = useState<number | null>(null);
  const [fb, setFb] = useState(false);
  const photos = filter === "all" ? GALLERY : GALLERY.filter((p) => p.tag === filter);

  return (
    <section id="photos" aria-labelledby="photos-title" className="section-block">
      <h2 id="photos-title" className="section-title">
        {t.gallery.title}
      </h2>
      <p className="section-lead">{t.gallery.lead}</p>

      <div className="mt-6 flex flex-wrap gap-2" role="group" aria-label={t.gallery.title}>
        {(["all", "villages", "families", "school"] as const).map((f) => (
          <button
            key={f}
            type="button"
            className={f === filter ? "chip-toggle is-on" : "chip-toggle"}
            aria-pressed={f === filter}
            onClick={() => setFilter(f)}
          >
            {t.gallery.filters[f]}
          </button>
        ))}
      </div>

      <ul className="gallery-grid mt-6">
        {photos.map((p, i) => (
          <li key={p.src} className={i === 0 ? "gallery-cell gallery-cell--big" : "gallery-cell"}>
            <button type="button" className="gallery-thumb" onClick={() => setOpen(i)} aria-label={`${t.gallery.open} : ${p.alt[lang]}`}>
              <img src={p.src} alt="" loading="lazy" decoding="async" referrerPolicy="no-referrer" />
              <span className="photo-credit">sosve.tn</span>
            </button>
          </li>
        ))}
      </ul>

      {open !== null && photos[open] && (
        <Lightbox
          photos={photos}
          index={open}
          onIndex={setOpen}
          onClose={() => setOpen(null)}
        />
      )}

      <div className="social-box mt-10">
        <h3 className="font-display text-xl font-bold text-sos-navy">{t.gallery.socialTitle}</h3>
        <ul className="mt-4 flex flex-wrap gap-2">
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
          <div className="mt-5">
            <button type="button" className="btn-secondary" onClick={() => setFb(true)}>
              {t.gallery.fbLoad}
            </button>
            <p className="mt-2 font-ui text-sm text-ink/70">{t.gallery.fbNote}</p>
          </div>
        ) : (
          <div className="fb-frame mt-5">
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
    </section>
  );
}

function Lightbox({
  photos,
  index,
  onIndex,
  onClose,
}: {
  photos: typeof GALLERY;
  index: number;
  onIndex: (i: number) => void;
  onClose: () => void;
}) {
  const { lang, dir } = useLang();
  const t = useImpact();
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

  return (
    <div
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
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <figure className="lightbox__figure">
        <img src={p.src} alt={p.alt[lang]} referrerPolicy="no-referrer" />
        <figcaption className="lightbox__caption">
          <span>{p.alt[lang]}</span>
          <a href={p.source} target="_blank" rel="noopener noreferrer" className="footer-link">
            {t.gallery.credit}
          </a>
          <span className="opacity-80" dir="ltr">{t.gallery.counter(index + 1, photos.length)}</span>
        </figcaption>
      </figure>
      <button ref={closeRef} type="button" className="lightbox__btn lightbox__close" onClick={onClose} aria-label={t.gallery.close}>
        ✕
      </button>
      <button type="button" className="lightbox__btn lightbox__prev" onClick={() => go(-1)} aria-label={t.gallery.prev}>
        <span className="rtl:-scale-x-100" aria-hidden="true">‹</span>
      </button>
      <button type="button" className="lightbox__btn lightbox__next" onClick={() => go(1)} aria-label={t.gallery.next}>
        <span className="rtl:-scale-x-100" aria-hidden="true">›</span>
      </button>
    </div>
  );
}
