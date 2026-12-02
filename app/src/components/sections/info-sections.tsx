import { useLang } from "../../i18n/lang";
import { DINAR_FACTS, FACTS, SOURCES } from "../../data/sos-facts";

export function OperationExplainer() {
  const { t, lang } = useLang();
  return (
    <section id="operation" aria-labelledby="operation-title" className="section-block">
      <h2 id="operation-title" className="section-title">
        {t.operation.title}
      </h2>
      <p className="section-lead">{t.operation.lead}</p>

      <ol className="op-steps mt-8">
        {t.operation.steps.map((s, i) => (
          <li key={s.title} className="op-step">
            <span className="op-step__num" aria-hidden="true">{i + 1}</span>
            <h3 className="font-display text-xl font-bold text-sos-navy">{s.title}</h3>
            <p className="mt-2 font-ui text-ink/85">
              {s.body}
              {"quote" in s && s.quote && (
                <>
                  {" "}
                  <q className="font-semibold text-ink">{DINAR_FACTS.contributes[lang].replace(/[«»"]/g, "").trim()}</q>
                </>
              )}
            </p>
            {i === 1 && (
              <p className="op-receipt-line mt-3" dir="ltr" aria-hidden="true">
                <span>1 DON VOLONTAI</span>
                <span>1.000</span>
              </p>
            )}
          </li>
        ))}
      </ol>

      <div className="why-grid mt-10">
      <figure className="why-box">
        <h3 className="font-display text-xl font-bold text-white">{t.operation.whyTitle}</h3>
        <blockquote className="mt-3 font-display text-2xl leading-snug font-bold text-white md:text-3xl">
          {DINAR_FACTS.dropout[lang]}
        </blockquote>
        <figcaption className="mt-4 font-ui text-sm">
          <a href={DINAR_FACTS.source} target="_blank" rel="noopener noreferrer" className="footer-link">
            {t.operation.source}
          </a>
        </figcaption>
      </figure>
      <img
        src="/assets/ruban-coeur-900.webp"
        srcSet="/assets/ruban-coeur-900.webp 900w, /assets/ruban-coeur-1600.webp 1600w"
        sizes="(min-width: 1040px) 560px, 100vw"
        width={900}
        height={598}
        loading="lazy"
        decoding="async"
        alt={t.operation.artAlt}
        className="why-art"
      />
      </div>
    </section>
  );
}

export function AboutSos() {
  const { t, lang } = useLang();
  return (
    <section id="sos" aria-labelledby="sos-title" className="section-block">
      <h2 id="sos-title" className="section-title">
        {t.about.title}
      </h2>
      <p className="section-lead">{t.about.lead}</p>
      <ul className="fact-grid mt-8">
        {FACTS.map((f) => (
          <li key={f.figure.fr} className="fact-card">
            <span className="official-chip">{t.about.official}</span>
            <p className="fact-card__figure">{f.figure[lang]}</p>
            <p className="mt-2 font-ui text-ink/85">{f.text[lang]}</p>
            <a href={f.source} target="_blank" rel="noopener noreferrer" className="source-link mt-3">
              sosve.tn
            </a>
          </li>
        ))}
      </ul>
      <p className="mt-8">
        <a href={SOURCES.home} target="_blank" rel="noopener noreferrer" className="btn-secondary">
          {t.about.more}
        </a>
      </p>
    </section>
  );
}
