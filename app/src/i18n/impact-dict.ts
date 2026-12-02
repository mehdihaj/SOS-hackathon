// Strings for the "where the money goes" demo, real SOS projects, villages
// map and photo gallery. French default, Arabic translation.
import type { AllocationKey, TraceStepKey } from "../lib/allocation/types";
import type { GalleryTag } from "../data/sos-projects";

const fr = {
  nav: { money: "Où va l'argent", projects: "Projets", photos: "Photos" },

  demoBanner:
    "Démonstration : affectation simulée. Une fois relié à la base de données de SOS, ce suivi montrera l'affectation réelle des dons.",
  demo: "Démo",

  tracker: {
    title: "Suivez votre dinar",
    lead: "Comme un colis : de la caisse jusqu'aux enfants.",
    open: "Suivre mon dinar",
    batch: (id: string) => `Lot ${id}`,
    steps: {
      received: { title: "Don enregistré à la caisse", body: "Votre ticket confirme le Don volontaire SOS." },
      transferred: { title: "Reversé à SOS", body: "L'enseigne reverse les dons collectés en caisse." },
      pooled: { title: "Regroupé avec les autres dons", body: "Tous les dinars de la semaine forment un lot." },
      allocated: { title: "Affecté aux besoins des enfants", body: "Le lot est réparti entre plusieurs besoins." },
      spent: { title: "Dépensé et justifié", body: "En attente des justificatifs de SOS." },
    } satisfies Record<TraceStepKey, { title: string; body: string }>,
    pending: "En attente",
    shareTitle: "Où est allé votre don",
    shareLead: (amount: string) => `Vos ${amount}, répartis comme le lot de la semaine :`,
  },

  alloc: {
    labels: {
      meals: "Repas pour des familles",
      transport: "Transport scolaire",
      furniture: "Mobilier scolaire",
      classroom: "Une nouvelle salle de classe",
      bus: "Un nouveau bus scolaire",
    } satisfies Record<AllocationKey, string>,
    count: {
      meals: (n: number) => `${n} familles nourries pendant un mois`,
      transport: (n: number) => `${n} enfants transportés à l'école pendant un mois`,
      furniture: (n: number) => `${n} pupitres et chaises`,
      classroom: (n: number) => `${n} salles de classe`,
      bus: (n: number) => `${n} bus`,
    } satisfies Record<AllocationKey, (n: number) => string>,
    fund: (pct: string, what: string) => `${pct} % ${what} financés`,
    fundWhat: {
      meals: "des repas",
      transport: "du transport",
      furniture: "du mobilier",
      classroom: "de la salle de classe",
      bus: "du bus",
    } satisfies Record<AllocationKey, string>,
    unit: (cost: string) => `Coût unitaire (démo) : ${cost}`,
    yourPart: (amount: string) => `Votre part : ${amount}`,
    inBatch: "Dans le lot de la semaine",
    pick: "Choisissez un poste pour voir le détail",
  },

  explorer: {
    title: "Où va l'argent ?",
    lead: "Chaque semaine, les dinars donnés en caisse forment un lot, réparti entre les besoins des enfants. Faites glisser pour voir où irait votre don.",
    slider: "Montant de votre don",
    batchTotal: "Total du lot (démo)",
    period: (from: string, to: string) => `Semaine du ${from} au ${to}`,
    swap: "Prêt pour les vraies données : ce module lit une seule source, à relier à la base de données de SOS.",
  },

  projects: {
    title: "Les projets que SOS mène en ce moment",
    lead: "Chiffres réels publiés par SOS sur sosve.tn. Ce ne sont pas des données de démonstration.",
    real: "Chiffres réels",
    raised: (n: string) => `${n} réunis`,
    of: (n: string) => `sur ${n}`,
    updated: (d: string) => `Compteur sosve.tn mis à jour le ${d}`,
    readOn: (d: string) => `Chiffres relevés sur sosve.tn le ${d}`,
    see: "Voir le projet sur sosve.tn",
    note: "Pourcentages calculés à partir des montants publiés. Les dons en caisse ne sont pas forcément affectés à ces projets.",
  },

  map: {
    title: "Les 4 villages SOS en Tunisie",
    lead: "Touchez un village pour en savoir plus.",
    schematic: "Carte schématique",
    see: "Page du village sur sosve.tn",
    pick: (name: string) => `Afficher le village de ${name}`,
  },

  gallery: {
    title: "SOS en action",
    lead: "Photos publiées par SOS Villages d'Enfants Tunisie sur son site officiel.",
    filters: { all: "Tout", villages: "Villages", families: "Familles", school: "École" } satisfies Record<
      GalleryTag | "all",
      string
    >,
    credit: "Photo : sosve.tn",
    open: "Agrandir la photo",
    close: "Fermer",
    prev: "Photo précédente",
    next: "Photo suivante",
    counter: (i: number, n: number) => `${i} / ${n}`,
    socialTitle: "Suivre SOS sur les réseaux",
    fbLoad: "Afficher le fil Facebook officiel",
    fbNote: "Le fil est chargé depuis Facebook seulement si vous le demandez (Facebook peut alors déposer des cookies).",
    fbTitle: "Fil Facebook officiel de SOS Villages d'Enfants Tunisie",
  },

  milestones: {
    meals: "Nourrir 2 familles pendant un mois",
    furniture: "Du mobilier pour une salle de classe",
    bus: "Un nouveau bus scolaire",
    classroom: "Construire une nouvelle salle de classe",
  },
};

export type ImpactDict = typeof fr;

const ar: ImpactDict = {
  nav: { money: "أين يذهب المال", projects: "المشاريع", photos: "صور" },

  demoBanner:
    "عرض تجريبي: توزيع محاكًى. عند ربطه بقاعدة بيانات SOS، سيُظهر هذا التتبّع التوزيع الحقيقي للتبرعات.",
  demo: "تجريبي",

  tracker: {
    title: "تتبّع دينارك",
    lead: "مثل الطرد: من الصندوق إلى الأطفال.",
    open: "تتبّع ديناري",
    batch: (id: string) => `الدفعة ${id}`,
    steps: {
      received: { title: "سُجّل التبرّع عند الصندوق", body: "تذكرتك تؤكّد التبرّع الاختياري لـ SOS." },
      transferred: { title: "حُوّل إلى SOS", body: "تحوّل العلامة التجارية التبرعات المجمّعة في الصناديق." },
      pooled: { title: "جُمع مع بقية التبرعات", body: "كل دنانير الأسبوع تكوّن دفعة واحدة." },
      allocated: { title: "خُصّص لحاجيات الأطفال", body: "تُوزَّع الدفعة على عدة حاجيات." },
      spent: { title: "صُرف وتمّ تبريره", body: "في انتظار مبرّرات SOS." },
    },
    pending: "في الانتظار",
    shareTitle: "أين ذهب تبرّعك",
    shareLead: (amount: string) => `${amount} موزّعة مثل دفعة الأسبوع:`,
  },

  alloc: {
    labels: {
      meals: "وجبات للعائلات",
      transport: "النقل المدرسي",
      furniture: "أثاث مدرسي",
      classroom: "قاعة دراسة جديدة",
      bus: "حافلة مدرسية جديدة",
    },
    count: {
      meals: (n: number) => `${n} عائلة أُطعمت لمدة شهر`,
      transport: (n: number) => `${n} طفلًا نُقلوا إلى المدرسة لمدة شهر`,
      furniture: (n: number) => `${n} طاولة وكرسي`,
      classroom: (n: number) => `${n} قاعات دراسة`,
      bus: (n: number) => `${n} حافلة`,
    },
    fund: (pct: string, what: string) => `تمّ تمويل ${pct}٪ ${what}`,
    fundWhat: {
      meals: "من الوجبات",
      transport: "من النقل",
      furniture: "من الأثاث",
      classroom: "من قاعة الدراسة",
      bus: "من الحافلة",
    },
    unit: (cost: string) => `كلفة الوحدة (تجريبي): ${cost}`,
    yourPart: (amount: string) => `حصّتك: ${amount}`,
    inBatch: "في دفعة الأسبوع",
    pick: "اختر بندًا لرؤية التفاصيل",
  },

  explorer: {
    title: "أين يذهب المال؟",
    lead: "كل أسبوع، تكوّن الدنانير المتبرَّع بها في الصناديق دفعة تُوزَّع على حاجيات الأطفال. حرّك المؤشّر لترى أين سيذهب تبرّعك.",
    slider: "مبلغ تبرّعك",
    batchTotal: "مجموع الدفعة (تجريبي)",
    period: (from: string, to: string) => `أسبوع من ${from} إلى ${to}`,
    swap: "جاهز للبيانات الحقيقية: هذه الوحدة تقرأ مصدرًا واحدًا، سيُربط بقاعدة بيانات SOS.",
  },

  projects: {
    title: "المشاريع التي تنجزها SOS حاليًا",
    lead: "أرقام حقيقية نشرتها SOS على sosve.tn. ليست بيانات تجريبية.",
    real: "أرقام حقيقية",
    raised: (n: string) => `جُمع ${n}`,
    of: (n: string) => `من أصل ${n}`,
    updated: (d: string) => `عدّاد sosve.tn محدَّث في ${d}`,
    readOn: (d: string) => `أرقام مأخوذة من sosve.tn في ${d}`,
    see: "عرض المشروع على sosve.tn",
    note: "النسب محسوبة من المبالغ المنشورة. تبرعات الصناديق لا تُخصَّص بالضرورة لهذه المشاريع.",
  },

  map: {
    title: "قرى SOS الأربع في تونس",
    lead: "اضغط على قرية لمعرفة المزيد.",
    schematic: "خريطة تخطيطية",
    see: "صفحة القرية على sosve.tn",
    pick: (name: string) => `عرض قرية ${name}`,
  },

  gallery: {
    title: "SOS في الميدان",
    lead: "صور نشرتها جمعية قرى الأطفال SOS تونس على موقعها الرسمي.",
    filters: { all: "الكل", villages: "القرى", families: "العائلات", school: "المدرسة" },
    credit: "صورة: sosve.tn",
    open: "تكبير الصورة",
    close: "إغلاق",
    prev: "الصورة السابقة",
    next: "الصورة التالية",
    counter: (i: number, n: number) => `${i} / ${n}`,
    socialTitle: "تابع SOS على الشبكات",
    fbLoad: "عرض صفحة فيسبوك الرسمية",
    fbNote: "لا تُحمَّل الصفحة من فيسبوك إلا إذا طلبت ذلك (وقد يضع فيسبوك حينها ملفات تعريف الارتباط).",
    fbTitle: "صفحة فيسبوك الرسمية لقرى الأطفال SOS تونس",
  },

  milestones: {
    meals: "إطعام عائلتين لمدة شهر",
    furniture: "أثاث لقاعة دراسة",
    bus: "حافلة مدرسية جديدة",
    classroom: "بناء قاعة دراسة جديدة",
  },
};

export const IMPACT = { fr, ar } as const;
