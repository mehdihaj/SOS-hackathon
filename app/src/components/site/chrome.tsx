import { useLang, useWorld } from "../../i18n/lang";
import { SOURCES } from "../../data/sos-facts";
import { IMPACT } from "../../i18n/impact-dict";

/** Official SOS logo (unmodified file from sosve.tn), on a white plate. */
export const OFFICIAL_LOGO_SRC = "/brand/sos-logo.png";

/** Shown on every page: required by the hackathon rules. */
export function PrototypeNotice() {
  const { t } = useLang();
  return (
    <div className="notice" role="note">
      <p>
        <strong>{t.notice}</strong> <span>{t.noticeDetail}</span>
      </p>
    </div>
  );
}

export function LogoPlate({ size = "md" }: { size?: "md" | "lg" }) {
  const w = useWorld();
  return (
    <span className={`logo-plate logo-plate--${size}`}>
      <img src={OFFICIAL_LOGO_SRC} alt={w.header.logoAlt} width={168} height={52} />
    </span>
  );
}

export function SiteHeader() {
  const { t, toggle, lang } = useLang();
  const w = useWorld();
  const ti = IMPACT[lang];
  return (
    <header className="site-header">
      <div className="site-header__inner">
        <a href="/" className="brand-lockup" aria-label={`${t.brand}, ${w.header.prototypeFor} ${w.header.logoAlt}`}>
          <span className="brand-lockup__name">{t.brand}</span>
          <span className="brand-lockup__divider" aria-hidden="true" />
          <span className="brand-lockup__for" aria-hidden="true">
            {w.header.prototypeFor}
          </span>
          <LogoPlate />
        </a>
        <nav aria-label={t.navLabel} className="site-nav">
          <a className="nav-pill" href="#operation">{t.nav.operation}</a>
          <a className="nav-pill" href="#feuille">{w.sheet.title}</a>
          <a className="nav-pill" href="#argent">{ti.nav.money}</a>
          <a className="nav-pill" href="#projets">{ti.nav.projects}</a>
          <a className="nav-pill" href="#photos">{ti.nav.photos}</a>
        </nav>
        <button type="button" onClick={toggle} className="lang-pill" aria-label={t.langSwitchLabel} lang={lang === "fr" ? "ar" : "fr"}>
          {t.langSwitch}
        </button>
      </div>
    </header>
  );
}

export function SiteFooter() {
  const { t } = useLang();
  return (
    <footer className="site-footer">
      <div className="site-footer__inner">
        <div className="site-footer__brand">
          <LogoPlate />
          <p className="site-footer__notice">{t.notice}</p>
        </div>
        <p>{t.footer.disclaimer}</p>
        <p>{t.footer.privacy}</p>
        <p>
          <a className="footer-link" href={SOURCES.home} target="_blank" rel="noopener noreferrer">
            {t.footer.facts}
          </a>
        </p>
        <p className="site-footer__credits">{t.footer.credits}</p>
      </div>
    </footer>
  );
}
