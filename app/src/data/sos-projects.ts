// REAL figures and images published on https://www.sosve.tn (read 2026-12-02).
// Project counters on sosve.tn are dated 01/12/2026 (02/12/2026 for the solar
// project). Images are shown from sosve.tn (hotlinked, credited, not copied
// into this repository). Do not edit numbers here without a sosve.tn source.

import type { Bi } from "./sos-facts";

const IMG = "https://www.sosve.tn/wp-content/uploads";

export type SosProject = {
  id: string;
  title: Bi;
  quote: Bi;
  url: string;
  image: string;
  imageAlt: Bi;
  /** Raised so far, in DT, as published. */
  raisedDT: number;
  /** Goal in DT, as published, when the page gives one. */
  goalDT?: number;
  /** Optional unit progress, e.g. sanitary blocks installed in phase 1. */
  units?: { done: number; total: number; label: Bi };
  /** Counter date printed on the project page ("mis à jour le"), if any. */
  updated: string | null;
};

export const SOS_PROJECTS: SosProject[] = [
  {
    id: "siliana",
    title: { fr: "Reconstruction du Village SOS de Siliana", ar: "إعادة بناء قرية الأطفال SOS سليانة" },
    quote: {
      fr: "« 10 maisons construites dans le respect de la famille et de l'environnement. »",
      ar: "«10 منازل تُبنى في احترام للعائلة وللبيئة.» (ترجمة)",
    },
    url: "https://www.sosve.tn/fr/projet/reconstruction-du-village-sos-de-siliana/",
    image: `${IMG}/2026/06/img-projet-siliana-1.png`,
    imageAlt: {
      fr: "Vue d'architecte d'une rue du futur village SOS de Siliana, maisons blanches basses.",
      ar: "تصوّر معماري لشارع في قرية SOS سليانة المستقبلية، منازل بيضاء منخفضة.",
    },
    raisedDT: 5_058_907,
    goalDT: 10_000_000,
    updated: "01/12/2026",
  },
  {
    id: "sanitaires",
    title: { fr: "Sanitaires pour la Dignité · El Alaa et Hassi Ferid", ar: "مرافق صحية من أجل الكرامة · العلا وحاسي الفريد" },
    quote: {
      fr: "« Pour 8 000 DT, un bloc sanitaire complet change leur quotidien, pour toujours. »",
      ar: "«بـ 8 000 دينار، تغيّر وحدة صحية كاملة حياتهم اليومية إلى الأبد.» (ترجمة)",
    },
    url: "https://www.sosve.tn/fr/projet/sanitaires-pour-la-dignite-pour-400-familles/",
    image: `${IMG}/2026/07/400-blocs-sanitaires-img-1.jpg`,
    imageAlt: {
      fr: "Un bloc sanitaire préfabriqué blanc, contrôlé par deux techniciens en gilet jaune.",
      ar: "وحدة صحية جاهزة بيضاء يتفقّدها تقنيّان بسترة صفراء.",
    },
    raisedDT: 13_170,
    units: { done: 5, total: 50, label: { fr: "blocs posés (phase 1)", ar: "وحدات مركّبة (المرحلة 1)" } },
    updated: null,
  },
  {
    id: "transport",
    title: { fr: "Transport vers la Réussite de 500 enfants et jeunes", ar: "النقل نحو النجاح لـ 500 طفل وشاب" },
    quote: {
      fr: "« la prise en charge des trajets scolaires des enfants accompagnés. »",
      ar: "«التكفّل بالتنقّلات المدرسية للأطفال المرافَقين.» (ترجمة)",
    },
    url: "https://www.sosve.tn/fr/projet/accompagnement-familles/",
    image: `${IMG}/2026/06/transport-vers-la-reussite.jpeg`,
    imageAlt: {
      fr: "Des écoliers en tablier bleu près d'un minibus blanc, dans la campagne.",
      ar: "تلاميذ بمآزر زرقاء قرب حافلة صغيرة بيضاء في الريف.",
    },
    raisedDT: 1_215,
    goalDT: 300_000,
    updated: "01/12/2026",
  },
  {
    id: "solaire",
    title: { fr: "Équipements photovoltaïques : 100 maisons autonomes", ar: "تجهيزات شمسية: 100 منزل مستقل طاقيًا" },
    quote: {
      fr: "« équiper 100 maisons familiales avec des systèmes solaires autonomes adaptés aux besoins essentiels des ménages. »",
      ar: "«تجهيز 100 منزل عائلي بأنظمة شمسية مستقلة تلبّي الحاجيات الأساسية للأسر.» (ترجمة)",
    },
    url: "https://www.sosve.tn/fr/projet/espace-pedagogique/",
    image: `${IMG}/2026/06/equipements-photovoltaiques.jpeg`,
    imageAlt: {
      fr: "Illustration avant et après : une famille qui étudie à la bougie, puis dans une maison éclairée grâce à des panneaux solaires.",
      ar: "رسم قبل وبعد: عائلة تدرس على ضوء شمعة، ثم في منزل مضاء بفضل ألواح شمسية.",
    },
    raisedDT: 315,
    goalDT: 1_650_000,
    updated: "02/12/2026",
  },
];

export type GalleryTag = "villages" | "families" | "school";

export type GalleryPhoto = { src: string; tag: GalleryTag; alt: Bi; source: string };

export const GALLERY: GalleryPhoto[] = [
  {
    src: `${IMG}/2026/06/img-projet-siliana-7.png`,
    tag: "villages",
    alt: { fr: "Plan vu du ciel du nouveau village SOS de Siliana.", ar: "مخطط جوي لقرية SOS سليانة الجديدة." },
    source: "https://www.sosve.tn/fr/projet/reconstruction-du-village-sos-de-siliana/",
  },
  {
    src: `${IMG}/2026/06/img-projet-siliana-3.png`,
    tag: "villages",
    alt: { fr: "Vue d'architecte d'un espace commun du futur village de Siliana.", ar: "تصوّر معماري لفضاء مشترك في قرية سليانة المستقبلية." },
    source: "https://www.sosve.tn/fr/projet/reconstruction-du-village-sos-de-siliana/",
  },
  {
    src: `${IMG}/2026/06/img-projet-siliana-5.png`,
    tag: "villages",
    alt: { fr: "Vue d'architecte d'une maison familiale du futur village de Siliana.", ar: "تصوّر معماري لمنزل عائلي في قرية سليانة المستقبلية." },
    source: "https://www.sosve.tn/fr/projet/reconstruction-du-village-sos-de-siliana/",
  },
  {
    src: `${IMG}/2026/07/400-blocs-sanitaires-img-2.jpg`,
    tag: "families",
    alt: { fr: "Intérieur d'un bloc sanitaire neuf : toilettes et lavabo.", ar: "داخل وحدة صحية جديدة: مرحاض ومغسلة." },
    source: "https://www.sosve.tn/fr/projet/sanitaires-pour-la-dignite-pour-400-familles/",
  },
  {
    src: `${IMG}/2026/06/sanitaire-pour-la-dignite.jpeg`,
    tag: "families",
    alt: { fr: "Une mère et des enfants portant des bidons d'eau dans un village rural.", ar: "أمّ وأطفال يحملون قوارير ماء في قرية ريفية." },
    source: "https://www.sosve.tn/fr/projet/sanitaires-pour-la-dignite-pour-400-familles/",
  },
  {
    src: `${IMG}/2026/06/rehabilitation-des-maisons-2.jpeg`,
    tag: "families",
    alt: { fr: "Une chambre très dégradée avant réhabilitation.", ar: "غرفة متدهورة جدًا قبل الترميم." },
    source: "https://www.sosve.tn/fr/projet/rehabilitation-des-maisons-un-cadre-sain-pour-600-enfants/",
  },
  {
    src: `${IMG}/2026/06/rehabilitation-des-maisons-4.jpg`,
    tag: "families",
    alt: { fr: "Une maison familiale aux murs abîmés avant réhabilitation.", ar: "منزل عائلي بجدران متضرّرة قبل الترميم." },
    source: "https://www.sosve.tn/fr/projet/rehabilitation-des-maisons-un-cadre-sain-pour-600-enfants/",
  },
  {
    src: `${IMG}/2026/06/transport-vers-la-reussite.jpeg`,
    tag: "school",
    alt: { fr: "Des écoliers en tablier bleu près d'un minibus blanc.", ar: "تلاميذ بمآزر زرقاء قرب حافلة صغيرة بيضاء." },
    source: "https://www.sosve.tn/fr/projet/accompagnement-familles/",
  },
  {
    src: `${IMG}/2026/11/article-9-newsletter-4-img-1-1351x728.jpeg`,
    tag: "school",
    alt: { fr: "Atelier de dessin : cartes de la Tunisie coloriées et drapeaux.", ar: "ورشة رسم: خرائط تونس ملوّنة وأعلام." },
    source: "https://www.sosve.tn/blog/",
  },
];

export const SOCIAL = {
  facebook: "https://www.facebook.com/ATVESOS",
  instagram: "https://instagram.com/sos_villages_tunisie",
  youtube: "https://www.youtube.com/@villagedenfantssostunisie",
  linkedin: "https://www.linkedin.com/company/sos-villages-d-enfants-en-tunisie/",
};

// Villages: opening dates and locations from the (Arabic) village pages.
export type Village = {
  id: string;
  name: Bi;
  x: number;
  y: number;
  opened: Bi;
  where: Bi;
  url: string;
};

export const VILLAGES: Village[] = [
  {
    id: "gammarth",
    name: { fr: "Gammarth", ar: "قمرت" },
    x: 139.5,
    y: 26.2,
    opened: { fr: "Inauguré officiellement le 22 mars 1984", ar: "افتُتحت رسميًا في 22 مارس 1984" },
    where: { fr: "Au nord-est de la capitale, Tunis", ar: "شمال شرق العاصمة تونس" },
    url: "https://www.sosve.tn/village-sos-gammarth-ar/",
  },
  {
    id: "siliana",
    name: { fr: "Siliana", ar: "سليانة" },
    x: 93.1,
    y: 77.3,
    opened: { fr: "Ouvert le 23 mars 1984, en cours de reconstruction", ar: "افتُتحت في 23 مارس 1984، وهي بصدد إعادة البناء" },
    where: { fr: "Nord-ouest de la Tunisie, à 127 km de la capitale", ar: "شمال غرب تونس، على بعد 127 كم من العاصمة" },
    url: "https://www.sosve.tn/village-sos-siliana/",
  },
  {
    id: "akouda",
    name: { fr: "Akouda", ar: "أكودة" },
    x: 153.6,
    y: 90.1,
    opened: { fr: "Ouvert en 2010", ar: "افتُتحت سنة 2010" },
    where: { fr: "Au nord-ouest de Sousse", ar: "شمال غرب سوسة" },
    url: "https://www.sosve.tn/village-sos-akouda/",
  },
  {
    id: "mahres",
    name: { fr: "Mahrès", ar: "المحرس" },
    x: 150.1,
    y: 171.6,
    opened: { fr: "Ouvert en octobre 2000", ar: "افتُتحت في أكتوبر 2000" },
    where: { fr: "Sud de la Tunisie, à une trentaine de km de Sfax", ar: "جنوب تونس، على بعد حوالي 30 كم من صفاقس" },
    url: "https://www.sosve.tn/village-sos-mahres/",
  },
];

/** Schematic outline of Tunisia (public-domain Natural Earth data, simplified). */
export const TUNISIA_PATH =
  "M98.8 428.6 L77.2 319.3 L46.1 294.8 L45.7 280.0 L4.4 243.8 L0.0 197.9 L31.1 164.0 L43.0 113.8 L35.0 55.8 L45.2 24.6 L100.2 0.0 L135.5 7.3 L134.0 38.1 L176.8 15.7 L180.4 27.4 L155.2 57.2 L154.8 85.4 L172.3 100.5 L165.6 153.1 L132.4 183.7 L142.0 216.9 L168.1 217.9 L180.8 246.9 L200.0 256.4 L197.1 303.1 L172.6 320.6 L157.0 340.1 L122.4 363.5 L127.7 388.7 L123.4 414.5 L98.8 428.6Z";
