/**
 * UI string translations.
 *
 * Scripture Theory hosts Scripture in many translations (see lib/facts.ts) across
 * 8 languages — but until now the chrome (navigation, footer, headings)
 * has been English-only. This file translates the most-visible UI strings
 * into the eight locales already supported by the platform's content
 * (homepage, gospel, prayers, reading plans).
 *
 * Translations done by Scripture Theory editorial. Where a string is a
 * common Christian term, we use the standard term of the language. If
 * you spot a translation that misrepresents a biblical concept, please
 * tell us and we will correct it.
 */
import type { LocaleCode } from "@/data/gospel-i18n";

export type UIStrings = {
  // Nav
  nav: {
    today: string;
    bible: string;
    practices: string;
    pray: string;
    me: string;
    resources: string;
    search: string;
    start: string;
    language: string;
    grow: string;
    library: string;
    together: string;
    explore: string;
    menu: string;
    saved: string;
    /** Placeholder for the search / command palette trigger. */
    jump: string;
  };
  // Footer section headings
  footer: {
    dayOne: string;
    growAndGo: string;
    gospel: string;
    bible: string;
    readingPlans: string;
    scriptureMemory: string;
    witness: string;
    today: string;
    secretPlace: string;
    journey: string;
    resources: string;
    topical: string;
    creeds: string;
    glossary: string;
    disciplines: string;
    sermonLibrary: string;
    atlas: string;
    timeline: string;
    kids: string;
    family: string;
    persecuted: string;
    christianYear: string;
    connect: string;
    jesusInScripture: string;
    sixEmphases: string;
    search: string;
    roadmap: string;
    about: string;
    whatWeBelieve: string;
    privacy: string;
    newBeliever: string;
  };
  // Common buttons / labels
  common: {
    open: string;
    readMore: string;
    pray: string;
    share: string;
    save: string;
    cancel: string;
    next: string;
    previous: string;
    back: string;
    close: string;
  };
};

const STRINGS: Record<LocaleCode, UIStrings> = {
  en: {
    nav: { today: "Today", bible: "Bible", practices: "Practices", pray: "Pray", me: "Me", resources: "Resources", search: "Search", start: "Start", language: "Language", grow: "Grow", library: "Library", together: "Together", explore: "Explore", menu: "Menu", saved: "Saved", jump: "Search or jump to…" },
    footer: {
      dayOne: "Day one", growAndGo: "Grow & go",
      gospel: "The Gospel", bible: "The Bible", readingPlans: "Reading plans",
      scriptureMemory: "Scripture memory", witness: "Witness",
      today: "Today", secretPlace: "My Secret Place", journey: "Discipleship Journey",
      resources: "Resources", topical: "Topical Scripture", creeds: "Historic creeds",
      glossary: "Theological glossary", disciplines: "Spiritual disciplines",
      sermonLibrary: "Sermon library", atlas: "Bible atlas", timeline: "Biblical timeline",
      kids: "Bible stories for kids", family: "The Family Altar",
      persecuted: "The persecuted Church", christianYear: "The Christian year",
      connect: "One Body (local church)", jesusInScripture: "Jesus throughout the Scriptures",
      sixEmphases: "Six emphases on key passages", search: "Search", roadmap: "Roadmap",
      about: "About", whatWeBelieve: "What we believe", privacy: "Privacy",
      newBeliever: "Just said yes?",
    },
    common: { open: "Open", readMore: "Read more", pray: "Pray", share: "Share", save: "Save", cancel: "Cancel", next: "Next", previous: "Previous", back: "Back", close: "Close" },
  },

  es: {
    nav: { today: "Hoy", bible: "Biblia", practices: "Prácticas", pray: "Orar", me: "Yo", resources: "Recursos", search: "Buscar", start: "Comenzar", language: "Idioma", grow: "Crecer", library: "Biblioteca", together: "Juntos", explore: "Explorar", menu: "Menú", saved: "Guardados", jump: "Buscar o ir a…" },
    footer: {
      dayOne: "Primer día", growAndGo: "Crece y ve",
      gospel: "El Evangelio", bible: "La Biblia", readingPlans: "Planes de lectura",
      scriptureMemory: "Memorizar la Escritura", witness: "Testimonios",
      today: "Hoy", secretPlace: "Mi Lugar Secreto", journey: "Camino del discipulado",
      resources: "Recursos", topical: "Escritura por temas", creeds: "Credos históricos",
      glossary: "Glosario teológico", disciplines: "Disciplinas espirituales",
      sermonLibrary: "Biblioteca de sermones", atlas: "Atlas bíblico", timeline: "Cronología bíblica",
      kids: "Historias bíblicas para niños", family: "El Altar Familiar",
      persecuted: "La Iglesia perseguida", christianYear: "El año cristiano",
      connect: "Un solo Cuerpo (iglesia local)", jesusInScripture: "Jesús en todas las Escrituras",
      sixEmphases: "Seis énfasis en pasajes clave", search: "Buscar", roadmap: "Hoja de ruta",
      about: "Acerca de", whatWeBelieve: "Lo que creemos", privacy: "Privacidad",
      newBeliever: "¿Acabas de decir que sí?",
    },
    common: { open: "Abrir", readMore: "Leer más", pray: "Orar", share: "Compartir", save: "Guardar", cancel: "Cancelar", next: "Siguiente", previous: "Anterior", back: "Atrás", close: "Cerrar" },
  },

  pt: {
    nav: { today: "Hoje", bible: "Bíblia", practices: "Práticas", pray: "Orar", me: "Eu", resources: "Recursos", search: "Buscar", start: "Começar", language: "Idioma", grow: "Crescer", library: "Biblioteca", together: "Juntos", explore: "Explorar", menu: "Menu", saved: "Salvos", jump: "Buscar ou ir para…" },
    footer: {
      dayOne: "Primeiro dia", growAndGo: "Cresça e vá",
      gospel: "O Evangelho", bible: "A Bíblia", readingPlans: "Planos de leitura",
      scriptureMemory: "Memorização da Escritura", witness: "Testemunho",
      today: "Hoje", secretPlace: "Meu Lugar Secreto", journey: "Jornada de discipulado",
      resources: "Recursos", topical: "Escritura por tema", creeds: "Credos históricos",
      glossary: "Glossário teológico", disciplines: "Disciplinas espirituais",
      sermonLibrary: "Biblioteca de sermões", atlas: "Atlas bíblico", timeline: "Cronologia bíblica",
      kids: "Histórias bíblicas para crianças", family: "O Altar Familiar",
      persecuted: "A Igreja perseguida", christianYear: "O ano cristão",
      connect: "Um só Corpo (igreja local)", jesusInScripture: "Jesus em todas as Escrituras",
      sixEmphases: "Seis ênfases em passagens-chave", search: "Buscar", roadmap: "Roteiro",
      about: "Sobre", whatWeBelieve: "O que cremos", privacy: "Privacidade",
      newBeliever: "Acabou de dizer sim?",
    },
    common: { open: "Abrir", readMore: "Ler mais", pray: "Orar", share: "Compartilhar", save: "Salvar", cancel: "Cancelar", next: "Próximo", previous: "Anterior", back: "Voltar", close: "Fechar" },
  },

  fr: {
    nav: { today: "Aujourd'hui", bible: "Bible", practices: "Pratiques", pray: "Prier", me: "Moi", resources: "Ressources", search: "Rechercher", start: "Commencer", language: "Langue", grow: "Grandir", library: "Bibliothèque", together: "Ensemble", explore: "Explorer", menu: "Menu", saved: "Enregistrés", jump: "Rechercher ou aller à…" },
    footer: {
      dayOne: "Premier jour", growAndGo: "Grandir et être envoyé",
      gospel: "L'Évangile", bible: "La Bible", readingPlans: "Plans de lecture",
      scriptureMemory: "Mémorisation des Écritures", witness: "Témoignage",
      today: "Aujourd'hui", secretPlace: "Mon Lieu secret", journey: "Parcours de disciple",
      resources: "Ressources", topical: "Les Écritures par thème", creeds: "Credos historiques",
      glossary: "Glossaire théologique", disciplines: "Disciplines spirituelles",
      sermonLibrary: "Bibliothèque de sermons", atlas: "Atlas biblique", timeline: "Chronologie biblique",
      kids: "Histoires bibliques pour enfants", family: "L'Autel familial",
      persecuted: "L'Église persécutée", christianYear: "L'année chrétienne",
      connect: "Un seul Corps (église locale)", jesusInScripture: "Jésus dans toutes les Écritures",
      sixEmphases: "Six accents sur des passages clés", search: "Rechercher", roadmap: "Feuille de route",
      about: "À propos", whatWeBelieve: "Ce que nous croyons", privacy: "Confidentialité",
      newBeliever: "Tu viens de dire oui ?",
    },
    common: { open: "Ouvrir", readMore: "Lire la suite", pray: "Prier", share: "Partager", save: "Enregistrer", cancel: "Annuler", next: "Suivant", previous: "Précédent", back: "Retour", close: "Fermer" },
  },

  sw: {
    nav: { today: "Leo", bible: "Biblia", practices: "Mazoezi", pray: "Omba", me: "Mimi", resources: "Nyenzo", search: "Tafuta", start: "Anza", language: "Lugha", grow: "Kukua", library: "Maktaba", together: "Pamoja", explore: "Gundua", menu: "Menyu", saved: "Vilivyohifadhiwa", jump: "Tafuta au nenda…" },
    footer: {
      dayOne: "Siku ya kwanza", growAndGo: "Kukua na kwenda",
      gospel: "Injili", bible: "Biblia", readingPlans: "Mipango ya kusoma",
      scriptureMemory: "Kukariri Maandiko", witness: "Kushuhudia",
      today: "Leo", secretPlace: "Mahali Pangu pa Siri", journey: "Safari ya Uanafunzi",
      resources: "Nyenzo", topical: "Maandiko kwa mada", creeds: "Kanuni za Imani za kihistoria",
      glossary: "Kamusi ya teolojia", disciplines: "Nidhamu za kiroho",
      sermonLibrary: "Maktaba ya mahubiri", atlas: "Atlasi ya Biblia", timeline: "Mfuatano wa matukio ya Biblia",
      kids: "Hadithi za Biblia kwa watoto", family: "Madhabahu ya Familia",
      persecuted: "Kanisa linaloteswa", christianYear: "Mwaka wa Kikristo",
      connect: "Mwili Mmoja (kanisa la mahali ulipo)", jesusInScripture: "Yesu katika Maandiko yote",
      sixEmphases: "Misisitizo sita katika vifungu muhimu", search: "Tafuta", roadmap: "Ramani ya maendeleo",
      about: "Kuhusu sisi", whatWeBelieve: "Tunachoamini", privacy: "Faragha",
      newBeliever: "Umempokea Yesu hivi punde?",
    },
    common: { open: "Fungua", readMore: "Soma zaidi", pray: "Omba", share: "Shiriki", save: "Hifadhi", cancel: "Ghairi", next: "Inayofuata", previous: "Iliyotangulia", back: "Rudi", close: "Funga" },
  },

  hi: {
    nav: { today: "आज", bible: "बाइबल", practices: "अभ्यास", pray: "प्रार्थना", me: "मेरा पन्ना", resources: "संसाधन", search: "खोजें", start: "शुरू करें", language: "भाषा", grow: "बढ़ें", library: "पुस्तकालय", together: "साथ में", explore: "अन्वेषण", menu: "मेनू", saved: "सहेजे गए", jump: "खोजें या सीधे जाएँ…" },
    footer: {
      dayOne: "पहला दिन", growAndGo: "बढ़ें और जाएँ",
      gospel: "सुसमाचार", bible: "बाइबल", readingPlans: "पठन योजनाएँ",
      scriptureMemory: "वचन कंठस्थ करना", witness: "गवाही",
      today: "आज", secretPlace: "मेरा गुप्त स्थान", journey: "शिष्यता की यात्रा",
      resources: "संसाधन", topical: "विषयवार पवित्रशास्त्र", creeds: "ऐतिहासिक विश्वास-वचन",
      glossary: "धर्मशास्त्रीय शब्दावली", disciplines: "आत्मिक अनुशासन",
      sermonLibrary: "उपदेश संग्रह", atlas: "बाइबल एटलस", timeline: "बाइबल का कालक्रम",
      kids: "बच्चों के लिए बाइबल कहानियाँ", family: "पारिवारिक वेदी",
      persecuted: "सताई जा रही कलीसिया", christianYear: "मसीही वर्ष",
      connect: "एक देह (स्थानीय कलीसिया)", jesusInScripture: "पूरे पवित्रशास्त्र में यीशु",
      sixEmphases: "प्रमुख अंशों पर छह दृष्टिकोण", search: "खोजें", roadmap: "रोडमैप",
      about: "हमारे बारे में", whatWeBelieve: "हमारा विश्वास", privacy: "गोपनीयता",
      newBeliever: "क्या आपने अभी-अभी हाँ कहा है?",
    },
    common: { open: "खोलें", readMore: "और पढ़ें", pray: "प्रार्थना करें", share: "साझा करें", save: "सहेजें", cancel: "रद्द करें", next: "अगला", previous: "पिछला", back: "वापस", close: "बंद करें" },
  },

  ar: {
    nav: { today: "اليوم", bible: "الكتاب المقدس", practices: "الممارسات", pray: "الصلاة", me: "صفحتي", resources: "الموارد", search: "بحث", start: "ابدأ", language: "اللغة", grow: "النمو", library: "المكتبة", together: "معًا", explore: "استكشف", menu: "القائمة", saved: "المحفوظات", jump: "ابحث أو انتقل إلى…" },
    footer: {
      dayOne: "اليوم الأول", growAndGo: "النمو والانطلاق",
      gospel: "الإنجيل", bible: "الكتاب المقدس", readingPlans: "خطط القراءة",
      scriptureMemory: "حفظ آيات الكتاب المقدس", witness: "الشهادة",
      today: "اليوم", secretPlace: "مكاني السري", journey: "رحلة التلمذة",
      resources: "الموارد", topical: "آيات حسب الموضوع", creeds: "قوانين الإيمان التاريخية",
      glossary: "معجم المصطلحات اللاهوتية", disciplines: "التدريبات الروحية",
      sermonLibrary: "مكتبة العظات", atlas: "أطلس الكتاب المقدس", timeline: "الخط الزمني للكتاب المقدس",
      kids: "قصص الكتاب المقدس للأطفال", family: "المذبح العائلي",
      persecuted: "الكنيسة المضطهَدة", christianYear: "السنة الكنسية",
      connect: "جسد واحد (الكنيسة المحلية)", jesusInScripture: "يسوع في الكتاب المقدس كله",
      sixEmphases: "ستة محاور في نصوص رئيسية", search: "البحث", roadmap: "خارطة الطريق",
      about: "من نحن", whatWeBelieve: "ما نؤمن به", privacy: "الخصوصية",
      newBeliever: "هل قبلت يسوع للتو؟",
    },
    common: { open: "افتح", readMore: "اقرأ المزيد", pray: "صلِّ", share: "شارك", save: "احفظ", cancel: "إلغاء", next: "التالي", previous: "السابق", back: "رجوع", close: "إغلاق" },
  },

  zh: {
    nav: { today: "今日", bible: "圣经", practices: "操练", pray: "祷告", me: "我的", resources: "资源", search: "搜索", start: "开始", language: "语言", grow: "成长", library: "书库", together: "同行", explore: "探索", menu: "菜单", saved: "收藏", jump: "搜索或跳转…" },
    footer: {
      dayOne: "第一天", growAndGo: "成长与前行",
      gospel: "福音", bible: "圣经", readingPlans: "读经计划",
      scriptureMemory: "背诵经文", witness: "见证",
      today: "今日", secretPlace: "我的密室", journey: "门徒之旅",
      resources: "资源", topical: "主题经文", creeds: "历代信经",
      glossary: "神学词汇", disciplines: "属灵操练",
      sermonLibrary: "讲道集", atlas: "圣经地图", timeline: "圣经年表",
      kids: "儿童圣经故事", family: "家庭祭坛",
      persecuted: "受逼迫的教会", christianYear: "教会年历",
      connect: "一个身体（本地教会）", jesusInScripture: "全本圣经中的耶稣",
      sixEmphases: "关键经文的六个重点", search: "搜索", roadmap: "路线图",
      about: "关于我们", whatWeBelieve: "我们的信仰", privacy: "隐私",
      newBeliever: "刚刚信主？",
    },
    common: { open: "打开", readMore: "阅读更多", pray: "祷告", share: "分享", save: "保存", cancel: "取消", next: "下一个", previous: "上一个", back: "返回", close: "关闭" },
  },
};

/** Returns the UI string dictionary for the given locale. */
export function uiFor(locale: LocaleCode | undefined | null): UIStrings {
  return STRINGS[locale ?? "en"] ?? STRINGS.en;
}

/** Locales whose text reads right-to-left. */
export const RTL_LOCALES: LocaleCode[] = ["ar"];

/** Human-readable native language names for the locale switcher. */
export const LOCALE_LABELS: Record<LocaleCode, { native: string; english: string; flag: string }> = {
  en: { native: "English", english: "English", flag: "🇬🇧" },
  es: { native: "Español", english: "Spanish", flag: "🇪🇸" },
  pt: { native: "Português", english: "Portuguese", flag: "🇧🇷" },
  fr: { native: "Français", english: "French", flag: "🇫🇷" },
  sw: { native: "Kiswahili", english: "Swahili", flag: "🇰🇪" },
  hi: { native: "हिन्दी", english: "Hindi", flag: "🇮🇳" },
  ar: { native: "العربية", english: "Arabic", flag: "🇸🇦" },
  zh: { native: "中文", english: "Chinese", flag: "🇨🇳" },
};
