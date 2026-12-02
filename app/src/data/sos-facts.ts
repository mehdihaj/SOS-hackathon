// Approved facts about SOS Villages d'Enfants Tunisie.
// EVERY statement here comes from the official site https://www.sosve.tn/fr/
// (pages read on 2026-12-02). Quotes in « » are verbatim French; Arabic texts
// are translations of those quotes unless marked as taken from the Arabic
// pages. Do not add a fact here without a sosve.tn source URL.

export const SOURCES = {
  home: "https://www.sosve.tn/fr/",
  association: "https://www.sosve.tn/fr/notre-association/",
  missions: "https://www.sosve.tn/fr/nos-missions/",
  aboutAr: "https://www.sosve.tn/about-us/",
} as const;

export type Bi = { fr: string; ar: string };

export type Fact = { figure: Bi; text: Bi; source: string };

export const FACTS: Fact[] = [
  {
    figure: { fr: "1981", ar: "1981" },
    text: {
      fr: "Association « fondée en 1981 dans le cadre d'un accord avec le Gouvernement Tunisien ».",
      ar: "جمعية «تأسست سنة 1981 في إطار اتفاقية مع الحكومة التونسية».",
    },
    source: SOURCES.association,
  },
  {
    figure: { fr: "4 villages", ar: "4 قرى" },
    text: {
      fr: "SOS « intervient à travers 4 villages SOS » et « 2 bureaux de Renforcement de la Famille ».",
      ar: "تعمل الجمعية «عبر 4 قرى SOS» و«مكتبين لدعم الأسرة».",
    },
    source: SOURCES.association,
  },
  {
    figure: { fr: "14 000+", ar: "+14 000" },
    text: {
      fr: "« Plus de 14 000 enfants et familles bénéficiaires ».",
      ar: "«أكثر من 14 000 طفل وعائلة مستفيدة».",
    },
    source: SOURCES.home,
  },
  {
    figure: { fr: "Une maison", ar: "بيت" },
    text: {
      fr: "« Chaque enfant grandit avec des frères et sœurs, dans une maison qui est la sienne », entouré d'une mère SOS.",
      ar: "«يكبر كل طفل مع إخوة وأخوات، في بيت هو بيته»، محاطًا بأمّ SOS.",
    },
    source: SOURCES.missions,
  },
];

/** Verbatim lines from the sosve.tn homepage block about the checkout dinar. */
export const DINAR_FACTS = {
  contributes: {
    fr: "« Votre dinar... contribue à leur scolarité »",
    ar: "«دينارك... يساهم في تمدرسهم»",
  },
  dropout: {
    fr: "« Plus de 60 000 enfants sont exposés au risque de décrochage scolaire chaque année »",
    ar: "«أكثر من 60 000 طفل معرّضون لخطر الانقطاع المدرسي كل سنة»",
  },
  source: SOURCES.home,
};

export const SOS_QUOTES = {
  noChildAlone: { fr: "« Aucun enfant ne devrait grandir seul »", ar: "«لا ينبغي لأي طفل أن يكبر وحيدًا»" },
  everyGesture: { fr: "« Chaque geste compte ! »", ar: "«كل مبادرة لها قيمتها!»" },
  source: SOURCES.home,
};

// ── FAQ chatbot (demo) ──────────────────────────────────────────────────────
// Predefined answers only. Keywords are matched after normalisation (lower
// case, no accents, simplified Arabic letters).

export type FaqEntry = {
  id: string;
  question: Bi;
  answer: Bi;
  source?: string;
  keywords: string[];
  /** Shown as a suggestion chip. */
  suggest?: boolean;
};

export const FAQ: FaqEntry[] = [
  {
    id: "who",
    suggest: true,
    question: { fr: "Qui est SOS Villages d'Enfants Tunisie ?", ar: "من هي جمعية قرى الأطفال SOS تونس؟" },
    answer: {
      fr: "D'après sosve.tn, c'est une association « fondée en 1981 dans le cadre d'un accord avec le Gouvernement Tunisien ». Elle « est une organisation non gouvernementale, apolitique, non religieuse et à but non lucratif » et « est affiliée à la Fédération Internationale SOS-Kinderdorf ».",
      ar: "حسب موقع sosve.tn، هي جمعية «تأسست سنة 1981 في إطار اتفاقية مع الحكومة التونسية». وهي «منظمة غير حكومية، غير سياسية، غير دينية وغير ربحية»، و«منخرطة في الفيدرالية الدولية SOS-Kinderdorf».",
    },
    source: SOURCES.association,
    keywords: ["qui", "sos", "association", "c'est quoi", "presentation", "من هي", "جمعيه", "تعريف", "who"],
  },
  {
    id: "mission",
    suggest: true,
    question: { fr: "Quelle est sa mission ?", ar: "ما هي مهمتها؟" },
    answer: {
      fr: "Sur sosve.tn : « Nous travaillons en faveur des enfants orphelins, abandonnés ou de ceux que leur famille ne peut pas prendre en charge. » Dans les villages, « chaque enfant grandit avec des frères et sœurs, dans une maison qui est la sienne », entouré d'une mère SOS.",
      ar: "على موقع sosve.tn: «نعمل لفائدة الأطفال الأيتام أو المتخلّى عنهم أو الذين لا تستطيع عائلاتهم التكفّل بهم». وفي القرى «يكبر كل طفل مع إخوة وأخوات، في بيت هو بيته»، محاطًا بأمّ SOS.",
    },
    source: SOURCES.missions,
    keywords: ["mission", "but", "objectif", "role", "enfants", "mere sos", "maison", "مهمه", "هدف", "ام", "اطفال", "mission"],
  },
  {
    id: "dinar",
    suggest: true,
    question: { fr: "C'est quoi l'opération « 1 dinar » ?", ar: "ما هي عملية «دينار واحد»؟" },
    answer: {
      fr: "Dans les grandes surfaces partenaires, le client peut ajouter un don de 1 DT ou plus à la caisse : il apparaît sur le ticket comme « Don volontaire ». Selon sosve.tn, « Votre dinar... contribue à leur scolarité ».",
      ar: "في المساحات الكبرى الشريكة، يمكن للحريف إضافة تبرّع بدينار أو أكثر عند الصندوق، فيظهر في التذكرة تحت اسم «تبرّع اختياري». وحسب sosve.tn: «دينارك... يساهم في تمدرسهم».",
    },
    source: SOURCES.home,
    keywords: ["dinar", "1 dt", "operation", "caisse", "ticket", "don volontaire", "supermarche", "grande surface", "دينار", "صندوق", "كاسه", "تذكره", "تبرع اختياري", "عمليه"],
  },
  {
    id: "school",
    suggest: true,
    question: { fr: "Pourquoi la scolarité ?", ar: "لماذا التمدرس؟" },
    answer: {
      fr: "Le site sosve.tn indique : « Plus de 60 000 enfants sont exposés au risque de décrochage scolaire chaque année. » Le bloc consacré au dinar de caisse précise : « Votre dinar... contribue à leur scolarité ».",
      ar: "يذكر موقع sosve.tn أن «أكثر من 60 000 طفل معرّضون لخطر الانقطاع المدرسي كل سنة». ويوضّح الجزء المخصّص لدينار الصندوق: «دينارك... يساهم في تمدرسهم».",
    },
    source: SOURCES.home,
    keywords: ["ecole", "scolarite", "decrochage", "education", "etudes", "bus", "livres", "stylos", "مدرسه", "تمدرس", "انقطاع", "تعليم", "دراسه"],
  },
  {
    id: "villages",
    question: { fr: "Combien de villages SOS en Tunisie ?", ar: "كم عدد قرى SOS في تونس؟" },
    answer: {
      fr: "Selon sosve.tn, l'association « intervient à travers 4 villages SOS » et compte « 2 bureaux de Renforcement de la Famille et 4 bureaux de collecte de fonds ». Le menu du site cite les villages de Gammarth, Akouda, Mahrès et Siliana.",
      ar: "حسب sosve.tn، تعمل الجمعية «عبر 4 قرى SOS» ولها «مكتبان لدعم الأسرة و4 مكاتب لجمع التبرعات». وتذكر قائمة الموقع قرى قمرت وأكودة والمحرس وسليانة.",
    },
    source: SOURCES.association,
    keywords: ["village", "villages", "combien", "ou", "gammarth", "akouda", "mahres", "siliana", "قريه", "قرى", "كم", "قمرت", "اكوده", "المحرس", "سليانه"],
  },
  {
    id: "family",
    question: { fr: "Comment SOS aide-t-elle les familles ?", ar: "كيف تساعد SOS العائلات؟" },
    answer: {
      fr: "Sur la page d'accueil de sosve.tn : « nous accompagnons les familles vulnérables par un soutien socio-économique ». Quand un enfant ne peut pas rester dans sa famille, « nous l'accueillons au sein d'un foyer aimant et protecteur ».",
      ar: "على الصفحة الرئيسية لـ sosve.tn: «نرافق العائلات الهشّة بدعم اجتماعي واقتصادي». وعندما لا يستطيع الطفل البقاء في عائلته «نستقبله في بيت محبّ وحامٍ».",
    },
    source: SOURCES.home,
    keywords: ["famille", "familles", "renforcement", "soutien", "aide", "vulnerable", "عائله", "عائلات", "اسره", "دعم", "مساعده"],
  },
  {
    id: "history",
    question: { fr: "D'où vient le mouvement SOS ?", ar: "من أين جاءت حركة SOS؟" },
    answer: {
      fr: "D'après sosve.tn : « En 1949, à Imst en Autriche, Hermann Gmeiner ... fonde le premier village d'enfants SOS. » La fédération internationale « coordonne l'action de ses associations membres dans 136 pays et territoires ».",
      ar: "حسب sosve.tn: «سنة 1949، في إمست بالنمسا، أسّس هيرمان غماينر... أول قرية أطفال SOS». والفيدرالية الدولية «تنسّق عمل جمعياتها الأعضاء في 136 بلدًا وإقليمًا».",
    },
    source: SOURCES.association,
    keywords: ["histoire", "origine", "1949", "gmeiner", "autriche", "international", "federation", "pays", "تاريخ", "اصل", "نمسا", "دولي", "فيدراليه"],
  },
  {
    id: "beneficiaries",
    question: { fr: "Combien d'enfants sont aidés ?", ar: "كم عدد الأطفال المستفيدين؟" },
    answer: {
      fr: "La page d'accueil de sosve.tn annonce : « Plus de 14 000 enfants et familles bénéficiaires ».",
      ar: "تعلن الصفحة الرئيسية لـ sosve.tn: «أكثر من 14 000 طفل وعائلة مستفيدة».",
    },
    source: SOURCES.home,
    keywords: ["combien", "beneficiaires", "chiffres", "nombre", "aides", "impact", "مستفيد", "عدد", "ارقام", "اثر"],
  },
  {
    id: "transparency",
    question: { fr: "Comment les dons sont-ils gérés ?", ar: "كيف تُدار التبرعات؟" },
    answer: {
      fr: "Sur sosve.tn : « Votre don est géré selon les principes de transparence et de responsabilité à toutes les étapes de son utilisation. » Ce prototype ne peut pas dire à quoi a servi un dinar précis.",
      ar: "على sosve.tn: «يُدار تبرّعك وفق مبادئ الشفافية والمسؤولية في كل مراحل استعماله». هذا النموذج الأولي لا يستطيع أن يحدّد فيمَ استُعمل دينار بعينه.",
    },
    source: SOURCES.home,
    keywords: ["gere", "gestion", "transparence", "utilise", "argent", "sert", "ou va", "شفافيه", "تصرف", "يستعمل", "اين يذهب", "اموال"],
  },
  {
    id: "gauge",
    suggest: true,
    question: { fr: "La jauge, ce sont de vrais chiffres ?", ar: "هل أرقام العدّاد حقيقية؟" },
    answer: {
      fr: "Non. L'objectif, le total et les paliers de la jauge sont des données de démonstration inventées pour ce prototype. Les montants confirmés ici s'y ajoutent sans vérification. La jauge montre un effort collectif : aucun don individuel ne débloque seul un palier.",
      ar: "لا. الهدف والمجموع والمراحل في العدّاد بيانات تجريبية مختلَقة لهذا النموذج الأولي. وتُضاف إليها المبالغ المؤكَّدة هنا دون تحقّق. العدّاد يُظهر جهدًا جماعيًا: لا يفتح أي تبرّع فردي مرحلة بمفرده.",
    },
    keywords: ["jauge", "progression", "vrai", "reel", "chiffres", "demo", "objectif", "palier", "pourcentage", "عداد", "حقيقي", "تجريبي", "هدف", "نسبه", "مرحله"],
  },
  {
    id: "site",
    suggest: true,
    question: { fr: "Que faites-vous de ma photo ?", ar: "ماذا تفعلون بصورتي؟" },
    answer: {
      fr: "Votre photo est lue dans votre navigateur, sur votre appareil, puis effacée. Elle n'est envoyée à aucun serveur. Seul le montant que vous confirmez est gardé, sans nom, e-mail, téléphone ni détail du ticket.",
      ar: "تُقرأ صورتك داخل متصفحك وعلى جهازك ثم تُحذف. لا تُرسَل إلى أي خادم. لا نحتفظ إلا بالمبلغ الذي تؤكّده، دون اسم أو بريد أو هاتف أو تفاصيل التذكرة.",
    },
    keywords: ["photo", "image", "donnees", "vie privee", "garde", "stocke", "confidentialite", "صوره", "معطيات", "خصوصيه", "تحتفظ", "بيانات"],
  },
  {
    id: "official",
    question: { fr: "Ce site est-il officiel ?", ar: "هل هذا الموقع رسمي؟" },
    answer: {
      fr: "Non. C'est un prototype réalisé pour le hackathon « Code for a Cause » (SOS SUP'COM). Il ne collecte aucun don et ne propose aucun paiement. Le site officiel est sosve.tn.",
      ar: "لا. هذا نموذج أولي أُنجز لهاكاثون «Code for a Cause» (SOS SUP'COM). لا يجمع أي تبرّع ولا يقترح أي دفع. الموقع الرسمي هو sosve.tn.",
    },
    source: SOURCES.home,
    keywords: ["officiel", "hackathon", "prototype", "vrai site", "supcom", "رسمي", "هاكاثون", "نموذج"],
  },
  {
    id: "payment",
    question: { fr: "Puis-je donner ici ?", ar: "هل يمكنني التبرع هنا؟" },
    answer: {
      fr: "Ce site sert uniquement à remercier : il ne collecte aucun don et ne propose aucun paiement. Pour toute question sur les dons, le site officiel sosve.tn est la bonne adresse.",
      ar: "هذا الموقع للشكر فقط: لا يجمع أي تبرّع ولا يقترح أي دفع. لأي سؤال عن التبرعات، الموقع الرسمي sosve.tn هو العنوان المناسب.",
    },
    source: SOURCES.home,
    keywords: ["payer", "paiement", "donner", "faire un don", "carte", "virement", "donate", "pay", "دفع", "ادفع", "اتبرع", "كيف اتبرع", "بطاقه"],
  },
  {
    id: "contact",
    question: { fr: "Comment contacter SOS ?", ar: "كيف أتصل بـ SOS؟" },
    answer: {
      fr: "La page d'accueil de sosve.tn affiche le numéro +216 58 371 002. Pour tout le reste, consultez sosve.tn.",
      ar: "تعرض الصفحة الرئيسية لـ sosve.tn الرقم ‎+216 58 371 002‎. ولكل ما عدا ذلك، يُرجى زيارة sosve.tn.",
    },
    source: SOURCES.home,
    keywords: ["contact", "contacter", "telephone", "appeler", "adresse", "joindre", "اتصال", "هاتف", "عنوان", "رقم"],
  },
];
