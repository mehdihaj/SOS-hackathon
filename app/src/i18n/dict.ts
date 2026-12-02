// UI strings. French is the default; Arabic is a full translation (RTL).
import type { MilestoneKey } from "../data/progress";

const fr = {
  notice: "Prototype de hackathon — site non officiel.",
  noticeDetail: "Les chiffres marqués Démo sont fictifs.",
  skip: "Aller au contenu",
  brand: "Ticket Merci",
  brandSub: "Le merci des dons en caisse SOS",
  logoSlot: "Emplacement du logo officiel SOS",
  langSwitch: "عربي",
  langSwitchLabel: "Afficher le site en arabe",
  nav: { operation: "L'opération", progress: "La jauge", sos: "SOS en bref" },
  navLabel: "Sections de la page",

  welcome: {
    title: "Votre ticket devient un merci.",
    lead: "Vous avez ajouté un Don volontaire SOS à la caisse ? Photographiez votre ticket : nous retrouvons la ligne du don, vous la confirmez, et vous voyez l'effort collectif avancer.",
    cta: "Scanner mon ticket",
    demo: "Essayer avec un ticket exemple (démo)",
    steps: ["Photo du ticket", "Vérification du don", "Votre merci"],
    stepsLabel: "Les trois étapes",
    privacy: "Lecture sur votre appareil. Aucune photo conservée, aucun paiement.",
    artLabel:
      "Illustration : un ticket de caisse dont les lignes Don volontaire SOS sont surlignées, avec un cœur.",
    artDemo: "Ticket illustratif",
  },

  capture: {
    title: "Photographiez votre ticket",
    lead: "Prenez une photo ou choisissez-en une. Elle reste sur votre appareil.",
    pick: "Prendre ou choisir une photo",
    drop: "ou déposez une image ici",
    tipsTitle: "Pour une lecture nette",
    tips: [
      "Posez le ticket à plat, sans pli.",
      "Placez-vous à la lumière, sans reflet sur le papier.",
      "Cadrez les lignes « DON VOLONTAI… » en entier.",
      "Tenez le téléphone bien droit au-dessus du ticket.",
    ],
    previewAlt: "Aperçu de la photo de votre ticket de caisse",
    read: "Lire mon ticket",
    retake: "Reprendre",
    remove: "Retirer",
    back: "Retour",
    errType: "Ce fichier n'est pas une image. Choisissez une photo (JPG, PNG…).",
    errSize: "Cette image est trop lourde (plus de 15 Mo). Essayez une photo plus légère.",
  },

  scan: {
    title: "Lecture du ticket…",
    loading: "Préparation du lecteur. La première fois, cela peut prendre quelques secondes.",
    reading: (pct: number) => `Recherche des lignes « Don volontaire SOS »… ${pct} %`,
    onDevice: "L'analyse se fait dans votre navigateur. La photo n'est envoyée nulle part.",
    cancel: "Annuler",
    errTitle: "La lecture n'a pas abouti",
    errBody:
      "Le lecteur n'a pas pu analyser cette image (image illisible ou connexion interrompue). Vous pouvez réessayer ou saisir le montant vous-même.",
    errDecode: "Impossible d'ouvrir cette image. Essayez une photo JPG ou PNG.",
    retry: "Réessayer",
    manual: "Saisir le montant",
  },

  review: {
    titleFound: "Nous avons trouvé votre don",
    titleUncertain: "Vérifiez votre don",
    titleNotFound: "Aucune ligne de don trouvée",
    leadFound: "Voici les lignes de don lues sur votre ticket. Vérifiez le montant avant de confirmer.",
    leadUncertain: "Certaines lignes sont peu lisibles. Vérifiez le montant, ou corrigez-le.",
    leadNotFound:
      "Nous n'avons pas trouvé de ligne « Don volontaire SOS ». Essayez une photo plus nette, ou saisissez le montant indiqué sur votre ticket.",
    lineLabel: "Don volontaire SOS",
    rawLabel: "Texte lu",
    ok: "Lu",
    check: "À vérifier",
    missing: "Montant illisible",
    sum: "Total de vos dons",
    lines: (n: number) => (n === 1 ? "1 ligne de don" : `${n} lignes de don`),
    totalIgnored: "Le total de vos achats n'est pas pris en compte : seules les lignes de don comptent.",
    imageGone: "Votre photo a déjà été effacée de cette page.",
    confirm: "Confirmer ce montant",
    edit: "Corriger le montant",
    retake: "Reprendre une photo",
    manualEntry: "Saisir le montant",
    demoBadge: "Mode démo : texte d'un ticket exemple. Aucune image n'a été lue.",
    ocrBadge: "Lecture automatique : vérifiez avant de confirmer.",
    manualBadge: "Montant saisi par vous.",
    receiptTitle: "Lignes retenues",
    hiddenLines: "Les autres lignes du ticket sont ignorées et ne sont pas affichées.",
  },

  edit: {
    title: "Votre montant",
    label: "Montant du don indiqué sur votre ticket (en DT)",
    hint: "Par exemple : 3 ou 3,000",
    save: "Valider ce montant",
    cancel: "Annuler",
    errEmpty: "Indiquez un montant.",
    errFormat: "Utilisez un nombre, par exemple 1 ou 2,500.",
    errZero: "Le montant doit être supérieur à 0.",
    errHigh: (max: string) => `Ce prototype accepte jusqu'à ${max}. Vérifiez votre ticket.`,
  },

  thanks: {
    ticketHead: "TICKET DE REMERCIEMENT",
    ticketLine: "DON VOLONTAIRE SOS",
    ticketAmount: "MONTANT CONFIRMÉ",
    ticketThanks: "MERCI",
    ticketFoot: "Prototype non officiel",
    titles: {
      one: "Merci pour votre dinar !",
      few: "Merci pour vos dinars !",
      many: "Quel beau geste, merci !",
      big: "Un immense merci !",
    },
    messages: {
      one: "Un dinar ajouté à la caisse, c'est un geste simple. Avec ceux de milliers d'autres clients, il devient une vraie force.",
      few: "Vous avez dit oui à la caisse, et plus d'une fois. Votre geste rejoint celui de milliers d'autres clients.",
      many: "Votre générosité à la caisse rejoint un grand élan collectif. Ensemble, la jauge avance.",
      big: "Votre geste compte beaucoup dans l'élan collectif. Merci de tout cœur.",
    },
    sosSays: "Comme le dit SOS :",
    added: (amount: string) => `+${amount} ajoutés à la jauge collective (démo)`,
    sharedFail: "Le compteur partagé n'a pas pu être mis à jour. Votre merci, lui, est bien là.",
    kept: "Seul le montant confirmé est gardé : aucun nom, aucune photo.",
    again: "Scanner un autre ticket",
    learn: "Découvrir l'opération 1 dinar",
    celebrate: "Merci",
  },

  progress: {
    title: "La jauge collective",
    lead: "Elle montre l'effort de tous les donateurs, ensemble. Aucun don ne débloque seul un palier.",
    demo: "Démo",
    demoNote:
      "Données de démonstration : l'objectif, le total et les paliers sont fictifs. Les montants confirmés sur ce prototype s'y ajoutent, sans vérification.",
    reached: "de l'objectif atteint (démo)",
    total: "Total (démo)",
    goal: "Objectif (démo)",
    confirmedHere: (n: number) =>
      n === 0
        ? "Aucun montant encore confirmé sur ce prototype."
        : n === 1
          ? "Dont 1 montant confirmé sur ce prototype."
          : `Dont ${n} montants confirmés sur ce prototype.`,
    milestonesTitle: "Paliers (démo)",
    unlocked: "Atteint",
    locked: "À venir",
    milestones: {
      meals: "Nourrir 2 familles pendant un mois",
      furniture: "Du mobilier pour une salle de classe",
      bus: "Un nouveau bus scolaire",
      classroom: "Construire une nouvelle salle de classe",
    } satisfies Record<MilestoneKey, string>,
    milestoneNote: "Paliers illustratifs, non confirmés par SOS.",
    aria: (pct: string) => `Progression collective, données de démonstration : ${pct} % de l'objectif`,
  },

  operation: {
    title: "L'opération « 1 dinar », comment ça marche ?",
    lead: "Un petit geste à la caisse, une grande chaîne de solidarité.",
    steps: [
      {
        title: "À la caisse",
        body: "Dans les grandes surfaces partenaires, le client peut ajouter un don de 1 DT ou plus à ses achats.",
      },
      {
        title: "Sur le ticket",
        body: "Le don apparaît sur le ticket, sur une ligne « Don volontaire SOS », souvent abrégée en « DON VOLONTAI ».",
      },
      {
        title: "Pour la scolarité",
        body: "Selon sosve.tn :",
        quote: true,
      },
      {
        title: "Ici, le merci",
        body: "Ce prototype lit cette ligne sur votre photo, vous remercie et vous montre l'effort collectif.",
      },
    ],
    whyTitle: "Pourquoi l'école ?",
    artAlt:
      "Illustration en papier : un ruban de ticket de caisse qui se plie en cœur, entouré de petites formes évoquant l'école (bus, crayon, livre).",
    source: "Source : sosve.tn",
  },

  about: {
    title: "SOS Villages d'Enfants Tunisie, en bref",
    lead: "Quelques faits tirés du site officiel, chacun avec sa source.",
    official: "Source officielle",
    more: "En savoir plus sur sosve.tn",
  },

  chat: {
    open: "Questions sur SOS",
    title: "Questions sur SOS",
    demo: "Assistant FAQ (démo) : réponses préenregistrées tirées de sosve.tn. Aucune IA n'est connectée.",
    greeting:
      "Bonjour ! Je réponds à quelques questions sur SOS Villages d'Enfants Tunisie et l'opération « 1 dinar ». Choisissez une question ou écrivez la vôtre.",
    suggestions: "Questions fréquentes",
    placeholder: "Votre question…",
    inputLabel: "Écrire une question",
    send: "Envoyer",
    close: "Fermer",
    fallback: "Je n'ai pas cette information. Consultez sosve.tn.",
    personal:
      "Inutile de partager des informations personnelles ici : je n'en ai pas besoin et je ne garde rien.",
    source: "Source",
    you: "Vous",
    bot: "Assistant",
    log: "Conversation",
  },

  footer: {
    disclaimer:
      "Prototype réalisé pour le hackathon « Code for a Cause » (SOS SUP'COM). Ce n'est pas le site officiel de SOS Villages d'Enfants Tunisie. Il ne collecte aucun don et ne propose aucun paiement.",
    privacy:
      "Vie privée : la photo du ticket est lue dans votre navigateur, puis effacée. Seul le montant confirmé est conservé, sans nom, e-mail ni téléphone.",
    facts: "Faits sur SOS : sosve.tn",
    credits:
      "Code réutilisé : modèle de site TanStack Start fourni par Higgsfield, Tesseract.js (licence Apache 2.0) pour la lecture du ticket, polices Cairo et Quicksand (Google Fonts).",
  },

  notFound: {
    title: "Page introuvable",
    body: "Cette page n'existe pas.",
    home: "Retour à l'accueil",
  },
  error: {
    title: "Cette page n'a pas pu s'afficher",
    retry: "Réessayer",
  },
};

export type Dict = typeof fr;

const ar: Dict = {
  notice: "نموذج أولي لهاكاثون — موقع غير رسمي.",
  noticeDetail: "الأرقام الموسومة «تجريبي» غير حقيقية.",
  skip: "انتقل إلى المحتوى",
  brand: "تذكرة شكر",
  brandSub: "شكر لتبرعات الصندوق لـ SOS",
  logoSlot: "مكان الشعار الرسمي لـ SOS",
  langSwitch: "Français",
  langSwitchLabel: "Afficher le site en français",
  nav: { operation: "العملية", progress: "العدّاد", sos: "عن SOS" },
  navLabel: "أقسام الصفحة",

  welcome: {
    title: "تذكرتك تتحوّل إلى شكر.",
    lead: "هل أضفت تبرّعًا اختياريًا لـ SOS عند الصندوق؟ صوّر تذكرتك: نجد سطر التبرّع، تؤكّده أنت، وترى الجهد الجماعي يتقدّم.",
    cta: "امسح تذكرتي",
    demo: "جرّب بتذكرة نموذجية (تجريبي)",
    steps: ["صورة التذكرة", "التحقّق من التبرّع", "شكرك"],
    stepsLabel: "المراحل الثلاث",
    privacy: "القراءة تتمّ على جهازك. لا نحتفظ بأي صورة، ولا يوجد أي دفع.",
    artLabel: "رسم توضيحي: تذكرة صندوق تبرز فيها أسطر التبرّع الاختياري لـ SOS، مع قلب.",
    artDemo: "تذكرة توضيحية",
  },

  capture: {
    title: "صوّر تذكرتك",
    lead: "التقط صورة أو اختر واحدة. تبقى على جهازك.",
    pick: "التقط صورة أو اخترها",
    drop: "أو اسحب صورة إلى هنا",
    tipsTitle: "لقراءة واضحة",
    tips: [
      "ضع التذكرة مسطّحة، دون طيّات.",
      "صوّر في مكان مضيء، دون انعكاس على الورق.",
      "أظهر أسطر «DON VOLONTAI…» كاملة.",
      "أمسك الهاتف مستقيمًا فوق التذكرة.",
    ],
    previewAlt: "معاينة صورة تذكرة الصندوق",
    read: "اقرأ تذكرتي",
    retake: "إعادة التصوير",
    remove: "حذف",
    back: "رجوع",
    errType: "هذا الملف ليس صورة. اختر صورة (JPG أو PNG…).",
    errSize: "هذه الصورة كبيرة جدًا (أكثر من 15 ميغابايت). جرّب صورة أخفّ.",
  },

  scan: {
    title: "جارٍ قراءة التذكرة…",
    loading: "تحضير القارئ. في المرة الأولى قد يستغرق ذلك بضع ثوانٍ.",
    reading: (pct: number) => `البحث عن أسطر «التبرّع الاختياري SOS»… ${pct}٪`,
    onDevice: "يتمّ التحليل داخل متصفحك. لا تُرسَل الصورة إلى أي مكان.",
    cancel: "إلغاء",
    errTitle: "تعذّرت القراءة",
    errBody: "لم يتمكّن القارئ من تحليل هذه الصورة (صورة غير واضحة أو انقطاع في الاتصال). يمكنك إعادة المحاولة أو إدخال المبلغ بنفسك.",
    errDecode: "تعذّر فتح هذه الصورة. جرّب صورة JPG أو PNG.",
    retry: "أعد المحاولة",
    manual: "أدخل المبلغ",
  },

  review: {
    titleFound: "وجدنا تبرّعك",
    titleUncertain: "تحقّق من تبرّعك",
    titleNotFound: "لم نجد أي سطر تبرّع",
    leadFound: "هذه أسطر التبرّع المقروءة في تذكرتك. تحقّق من المبلغ قبل التأكيد.",
    leadUncertain: "بعض الأسطر غير واضحة. تحقّق من المبلغ أو صحّحه.",
    leadNotFound: "لم نجد سطر «التبرّع الاختياري SOS». جرّب صورة أوضح، أو أدخل المبلغ المذكور في تذكرتك.",
    lineLabel: "تبرّع اختياري SOS",
    rawLabel: "النص المقروء",
    ok: "مقروء",
    check: "للتحقّق",
    missing: "مبلغ غير مقروء",
    sum: "مجموع تبرّعاتك",
    lines: (n: number) => (n === 1 ? "سطر تبرّع واحد" : n === 2 ? "سطرا تبرّع" : `${n} أسطر تبرّع`),
    totalIgnored: "لا نحتسب مجموع مشترياتك: أسطر التبرّع وحدها تُحتسب.",
    imageGone: "حُذفت صورتك من هذه الصفحة.",
    confirm: "أؤكّد هذا المبلغ",
    edit: "تصحيح المبلغ",
    retake: "إعادة التصوير",
    manualEntry: "أدخل المبلغ",
    demoBadge: "وضع تجريبي: نص تذكرة نموذجية. لم تُقرأ أي صورة.",
    ocrBadge: "قراءة آلية: تحقّق قبل التأكيد.",
    manualBadge: "مبلغ أدخلته بنفسك.",
    receiptTitle: "الأسطر المعتمدة",
    hiddenLines: "بقية أسطر التذكرة مُهملة ولا تُعرض.",
  },

  edit: {
    title: "مبلغك",
    label: "مبلغ التبرّع المذكور في تذكرتك (بالدينار)",
    hint: "مثلًا: 3 أو 3,000",
    save: "اعتماد هذا المبلغ",
    cancel: "إلغاء",
    errEmpty: "أدخل مبلغًا.",
    errFormat: "استعمل رقمًا، مثلًا 1 أو 2,500.",
    errZero: "يجب أن يكون المبلغ أكبر من 0.",
    errHigh: (max: string) => `يقبل هذا النموذج مبلغًا أقصاه ${max}. تحقّق من تذكرتك.`,
  },

  thanks: {
    ticketHead: "تذكرة شكر",
    ticketLine: "تبرّع اختياري SOS",
    ticketAmount: "المبلغ المؤكَّد",
    ticketThanks: "شكرًا",
    ticketFoot: "نموذج أولي غير رسمي",
    titles: {
      one: "شكرًا على دينارك!",
      few: "شكرًا على دنانيرك!",
      many: "يا لها من لفتة جميلة، شكرًا!",
      big: "شكرًا جزيلًا!",
    },
    messages: {
      one: "دينار يُضاف عند الصندوق لفتة بسيطة. ومع دنانير آلاف الحرفاء الآخرين، يصبح قوة حقيقية.",
      few: "قلتَ نعم عند الصندوق، وأكثر من مرة. لفتتك تنضمّ إلى لفتات آلاف الحرفاء الآخرين.",
      many: "كرمك عند الصندوق ينضمّ إلى اندفاع جماعي كبير. معًا يتقدّم العدّاد.",
      big: "لفتتك لها وزن كبير في الجهد الجماعي. شكرًا من القلب.",
    },
    sosSays: "كما تقول SOS:",
    added: (amount: string) => `+${amount} أُضيفت إلى العدّاد الجماعي (تجريبي)`,
    sharedFail: "تعذّر تحديث العدّاد المشترك. لكن شكرك هنا.",
    kept: "لا نحتفظ إلا بالمبلغ المؤكَّد: لا اسم ولا صورة.",
    again: "امسح تذكرة أخرى",
    learn: "اكتشف عملية الدينار",
    celebrate: "شكرًا",
  },

  progress: {
    title: "العدّاد الجماعي",
    lead: "يُظهر جهد كل المتبرّعين معًا. لا يفتح أي تبرّع مرحلة بمفرده.",
    demo: "تجريبي",
    demoNote:
      "بيانات تجريبية: الهدف والمجموع والمراحل غير حقيقية. وتُضاف إليها المبالغ المؤكَّدة على هذا النموذج دون تحقّق.",
    reached: "من الهدف (تجريبي)",
    total: "المجموع (تجريبي)",
    goal: "الهدف (تجريبي)",
    confirmedHere: (n: number) =>
      n === 0
        ? "لم يُؤكَّد أي مبلغ بعد على هذا النموذج."
        : n === 1
          ? "منها مبلغ واحد مؤكَّد على هذا النموذج."
          : `منها ${n} مبالغ مؤكَّدة على هذا النموذج.`,
    milestonesTitle: "المراحل (تجريبي)",
    unlocked: "تحقّقت",
    locked: "قادمة",
    milestones: {
      meals: "إطعام عائلتين لمدة شهر",
      furniture: "أثاث لقاعة دراسة",
      bus: "حافلة مدرسية جديدة",
      classroom: "بناء قاعة دراسة جديدة",
    },
    milestoneNote: "مراحل توضيحية، غير مؤكَّدة من SOS.",
    aria: (pct: string) => `التقدّم الجماعي، بيانات تجريبية: ${pct}٪ من الهدف`,
  },

  operation: {
    title: "عملية «دينار واحد»، كيف تعمل؟",
    lead: "لفتة صغيرة عند الصندوق، وسلسلة تضامن كبيرة.",
    steps: [
      {
        title: "عند الصندوق",
        body: "في المساحات الكبرى الشريكة، يمكن للحريف إضافة تبرّع بدينار أو أكثر إلى مشترياته.",
      },
      {
        title: "في التذكرة",
        body: "يظهر التبرّع في التذكرة في سطر «Don volontaire SOS»، وغالبًا مختصرًا «DON VOLONTAI».",
      },
      {
        title: "من أجل التمدرس",
        body: "حسب sosve.tn:",
        quote: true,
      },
      {
        title: "هنا، الشكر",
        body: "يقرأ هذا النموذج ذلك السطر من صورتك، يشكرك، ويُريك الجهد الجماعي.",
      },
    ],
    whyTitle: "لماذا المدرسة؟",
    artAlt: "رسم ورقي: شريط تذكرة صندوق ينثني على شكل قلب، تحيط به أشكال صغيرة توحي بالمدرسة (حافلة، قلم، كتاب).",
    source: "المصدر: sosve.tn (ترجمة)",
  },

  about: {
    title: "قرى الأطفال SOS تونس، باختصار",
    lead: "معلومات مأخوذة من الموقع الرسمي، مع مصدر كل منها.",
    official: "مصدر رسمي",
    more: "اعرف المزيد على sosve.tn",
  },

  chat: {
    open: "أسئلة عن SOS",
    title: "أسئلة عن SOS",
    demo: "مساعد أسئلة شائعة (تجريبي): أجوبة مُعدّة مسبقًا من sosve.tn. لا يوجد ذكاء اصطناعي متّصل.",
    greeting:
      "مرحبًا! أجيب عن بعض الأسئلة حول قرى الأطفال SOS تونس وعملية «دينار واحد». اختر سؤالًا أو اكتب سؤالك.",
    suggestions: "أسئلة شائعة",
    placeholder: "سؤالك…",
    inputLabel: "اكتب سؤالًا",
    send: "إرسال",
    close: "إغلاق",
    fallback: "ليست لديّ هذه المعلومة. يُرجى زيارة sosve.tn.",
    personal: "لا داعي لمشاركة معلومات شخصية هنا: لا أحتاجها ولا أحتفظ بأي شيء.",
    source: "المصدر",
    you: "أنت",
    bot: "المساعد",
    log: "المحادثة",
  },

  footer: {
    disclaimer:
      "نموذج أولي أُنجز لهاكاثون «Code for a Cause» (SOS SUP'COM). ليس الموقع الرسمي لقرى الأطفال SOS تونس. لا يجمع أي تبرّع ولا يقترح أي دفع.",
    privacy:
      "الخصوصية: تُقرأ صورة التذكرة داخل متصفحك ثم تُحذف. لا نحتفظ إلا بالمبلغ المؤكَّد، دون اسم أو بريد إلكتروني أو هاتف.",
    facts: "المعلومات عن SOS: sosve.tn",
    credits:
      "شيفرة مُعاد استعمالها: قالب موقع TanStack Start من Higgsfield، ومكتبة Tesseract.js (رخصة Apache 2.0) لقراءة التذكرة، وخطّا Cairo وQuicksand (Google Fonts).",
  },

  notFound: {
    title: "الصفحة غير موجودة",
    body: "هذه الصفحة غير موجودة.",
    home: "العودة إلى الرئيسية",
  },
  error: {
    title: "تعذّر عرض هذه الصفحة",
    retry: "أعد المحاولة",
  },
};

export const DICTS = { fr, ar } as const;
