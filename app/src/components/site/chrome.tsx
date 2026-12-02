import { useLang } from "../../i18n/lang";
import { SOURCES } from "../../data/sos-facts";
import { IMPACT } from "../../i18n/impact-dict";

/** Shown on every page: required by the hackathon rules. */
export function PrototypeNotice() {
  const { t } = useLang();
  return (
    <div className="bg-sos-navy text-white" role="note">
      <p className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-x-2 px-4 py-2 text-center font-ui text-sm font-semibold">
        <span>{t.notice}</span>
        <span className="font-medium text-white/80">{t.noticeDetail}</span>
      </p>
    </div>
  );
}

/**
 * OFFICIAL LOGO SLOT. No official SOS logo file was supplied, so this renders a
 * clearly named placeholder. To use the official logo, place the unmodified
 * file in app/public/brand/ and set OFFICIAL_LOGO_SRC (never recolor or redraw it).
 */
export const OFFICIAL_LOGO_SRC: string | null = null;

export function LogoSlot() {
  const { t } = useLang();
  if (OFFICIAL_LOGO_SRC) {
    return <img src={OFFICIAL_LOGO_SRC} alt="SOS Villages d'Enfants Tunisie" className="h-11 w-auto" />;
  }
  return (
    <span
      className="logo-slot"
      role="img"
      aria-label={t.logoSlot}
      title={t.logoSlot}
      data-placeholder="official-sos-logo"
    >
      <span aria-hidden="true">LOGO SOS</span>
    </span>
  );
}

export function SiteHeader() {
  const { t, toggle, lang } = useLang();
  const ti = IMPACT[lang];
  return (
    <header className="bg-sos-cyan text-sos-navy">
      <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-3">
        <a href="/" className="flex min-w-0 items-center gap-3 rounded-2xl">
          <LogoSlot />
          <span className="min-w-0">
            <span className="block font-display text-xl leading-tight font-extrabold">{t.brand}</span>
            <span className="block truncate font-ui text-xs font-semibold opacity-90">{t.brandSub}</span>
          </span>
        </a>
        <nav aria-label={t.navLabel} className="ms-auto hidden md:block">
          <ul className="flex items-center gap-1 font-ui text-sm font-bold">
            <li>
              <a className="nav-link" href="#operation">{t.nav.operation}</a>
            </li>
            <li>
              <a className="nav-link" href="#argent">{ti.nav.money}</a>
            </li>
            <li>
              <a className="nav-link" href="#projets">{ti.nav.projects}</a>
            </li>
            <li>
              <a className="nav-link" href="#photos">{ti.nav.photos}</a>
            </li>
          </ul>
        </nav>
        <button
          type="button"
          onClick={toggle}
          className="lang-pill ms-auto md:ms-2"
          aria-label={t.langSwitchLabel}
          lang={lang === "fr" ? "ar" : "fr"}
        >
          {t.langSwitch}
        </button>
      </div>
    </header>
  );
}

export function SiteFooter() {
  const { t } = useLang();
  return (
    <footer className="mt-16 bg-sos-navy text-white">
      <div className="mx-auto grid max-w-6xl gap-6 px-4 py-10 font-ui text-sm leading-relaxed md:grid-cols-2">
        <div className="space-y-3">
          <p className="font-display text-lg font-bold">{t.notice}</p>
          <p className="text-white/85">{t.footer.disclaimer}</p>
        </div>
        <div className="space-y-3 text-white/85">
          <p>{t.footer.privacy}</p>
          <p>
            <a className="footer-link" href={SOURCES.home} target="_blank" rel="noopener noreferrer">
              {t.footer.facts}
            </a>
          </p>
          <p className="text-white/70">{t.footer.credits}</p>
        </div>
      </div>
    </footer>
  );
}
