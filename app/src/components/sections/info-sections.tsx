import { useLang, useWorld } from "../../i18n/lang";
import { DINAR_FACTS, FACTS, SOURCES } from "../../data/sos-facts";
import { Postmark, Stamp, StampIcon, type StampIconName } from "../stamp/stamp";

const STEP_ICONS: StampIconName[] = ["till", "receipt", "school", "heart"];
const STEP_TONES = ["cyan", "paper", "navy", "rose"] as const;

/** « 1 dinar » explained as a booklet of four stamps, then the why-school quote. */
export function OperationExplainer() {
  const { lang } = useLang();
  const w = useWorld();
  return (
    <section id="operation" aria-labelledby="operation-title" className="band band--cloud perf-top">
      <div className="band__inner">
        <div className="section-head">
          <h2 id="operation-title" className="section-title">
            {w.operation.title}
          </h2>
        </div>
        <p className="section-lead">{w.operation.lead}</p>

        <ol className="booklet">
          {w.operation.steps.map((s, i) => (
            <li key={s.title} className="booklet__item" style={{ ["--tilt" as string]: `${[-1.5, 1, -0.5, 1.5][i]}deg` }}>
              <Stamp tone={STEP_TONES[i]} className="booklet__stamp">
                <span className="booklet__num" aria-hidden="true">
                  {i + 1}
                </span>
                <StampIcon name={STEP_ICONS[i]} className="booklet__icon" />
                {i === 1 && (
                  <span className="booklet__line" dir="ltr" aria-hidden="true">
                    DON VOLONTAI 1.000
                  </span>
                )}
              </Stamp>
              <h3 className="booklet__title">{s.title}</h3>
              <p className="booklet__body">
                {s.body}
                {i === 2 && (
                  <>
                    {" "}
                    <q>{DINAR_FACTS.contributes[lang].replace(/[«»"]/g, "").trim()}</q>
                  </>
                )}
              </p>
            </li>
          ))}
        </ol>
      </div>

      <figure className="why">
        <div className="why__inner">
          <Postmark text="ÉCOLE · مدرسة · ÉCOLE · مدرسة · " spin size={120} className="why__mark" />
          <h3 className="why__title">{w.operation.why}</h3>
          <blockquote className="why__quote">{DINAR_FACTS.dropout[lang]}</blockquote>
          <figcaption>
            <a href={DINAR_FACTS.source} target="_blank" rel="noopener noreferrer" className="source-link source-link--light">
              {w.operation.source}
            </a>
          </figcaption>
        </div>
      </figure>
    </section>
  );
}

/** SOS facts written on the back of a postcard, each with its source. */
export function AboutSos() {
  const { t, lang } = useLang();
  const w = useWorld();
  return (
    <section id="sos" aria-labelledby="sos-title" className="band band--cloud perf-top">
      <div className="band__inner">
        <div className="section-head">
          <h2 id="sos-title" className="section-title">
            {w.facts.title}
          </h2>
        </div>
        <p className="section-lead">{w.facts.lead}</p>

        <article className="postcard">
          <div className="postcard__message">
            <ul className="postcard__facts">
              {FACTS.map((f) => (
                <li key={f.figure.fr}>
                  <span className="postcard__figure">{f.figure[lang]}</span>
                  <span className="postcard__text">
                    {f.text[lang]}{" "}
                    <a href={f.source} target="_blank" rel="noopener noreferrer" className="source-link">
                      sosve.tn
                    </a>
                  </span>
                </li>
              ))}
            </ul>
          </div>
          <div className="postcard__address">
            <div className="postcard__stamp-slot">
              <Stamp tone="paper" className="postcard__stamp">
                <img src="/brand/sos-icon.png" alt={w.intro.logoAlt} width={952} height={768} />
              </Stamp>
              <Postmark text="SOS VILLAGES D'ENFANTS TUNISIE · " size={104} wavy className="postcard__mark" />
            </div>
            <p className="postcard__to">{w.facts.to}</p>
            <span className="postcard__rule" aria-hidden="true" />
            <span className="postcard__rule" aria-hidden="true" />
            <a href={SOURCES.home} target="_blank" rel="noopener noreferrer" className="pill pill--ghost">
              {t.about.more}
            </a>
          </div>
        </article>
      </div>
    </section>
  );
}
