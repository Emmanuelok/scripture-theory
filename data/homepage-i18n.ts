import type { LocaleCode } from "@/data/gospel-i18n";

export type HomeHero = {
  badge: string;
  h1Lead: string;
  h1Name: string;
  h1Trail: string;
  subtitle: string;
  body: string;
  ctaGospel: string;
  ctaWord: string;
  ctaPray: string;
  ctaStart: string;
  sidebarLabel: string;
  sidebarQuote: string;
  sidebarRef: string;
  sidebarNote: string;
};

export const homeHero: Record<LocaleCode, HomeHero> = {
  en: {
    badge: "For every believer · Student · Professional · Parent · Pastor · Seeker",
    h1Lead: "Deeper intimacy with",
    h1Name: "JESUS",
    h1Trail: ".",
    subtitle: "Keep JESUS at the center as you read the Word, pray for the nations, and find a local church to call home.",
    body: "We hope Scripture Theory becomes a place you keep coming back to. You'll find the whole Bible in fourteen trusted public-domain translations, a line-by-line walk through the Lord's Prayer, a nation of the world to pray for by name each day, and a discipleship path that leads into a local church. It's made for laypeople, students, professionals, parents, pastors, and seekers, not only for specialists, and we've kept it free of noise.",
    ctaGospel: "Read the Gospel →",
    ctaWord: "Open the Bible",
    ctaPray: "Pray for the nations",
    ctaStart: "Personalize for me",
    sidebarLabel: "The ONE Gospel, in one breath",
    sidebarQuote: "Christ died for our sins. He was buried. He rose on the third day. He was seen. He is alive. He is Lord.",
    sidebarRef: "1 Corinthians 15:3–8",
    sidebarNote: "For two thousand years, Christians from every nation, language, and tradition have lived and died for this Gospel. There is no other, and there never has been.",
  },
  es: {
    badge: "Para todo creyente · Estudiantes · Profesionales · Padres · Pastores · Quienes buscan",
    h1Lead: "Una intimidad más profunda con",
    h1Name: "JESÚS",
    h1Trail: ".",
    subtitle: "Mantén a JESÚS en el centro mientras lees la Palabra, oras por las naciones y encuentras una iglesia local que sea tu hogar.",
    body: "Esperamos que Scripture Theory llegue a ser un lugar al que vuelvas una y otra vez. Aquí encontrarás la Biblia completa en catorce traducciones fiables de dominio público, un recorrido línea a línea por el Padrenuestro, el nombre de una nación del mundo por la que orar cada día y un camino de discipulado que lleva a una iglesia local. Está pensado para laicos, estudiantes, profesionales, padres, pastores y personas que buscan a Dios, no solo para especialistas, y lo hemos mantenido libre de ruido.",
    ctaGospel: "Lee el Evangelio →",
    ctaWord: "Abre la Biblia",
    ctaPray: "Ora por las naciones",
    ctaStart: "Personalízalo para mí",
    sidebarLabel: "El ÚNICO Evangelio, de un solo aliento",
    sidebarQuote: "Cristo murió por nuestros pecados. Fue sepultado. Resucitó al tercer día. Fue visto. Está vivo. Es Señor.",
    sidebarRef: "1 Corintios 15:3–8",
    sidebarNote: "Durante dos mil años, cristianos de toda nación, lengua y tradición han vivido y muerto por este Evangelio. No hay otro, y nunca lo ha habido.",
  },
  pt: {
    badge: "Para todos os cristãos · Estudantes · Profissionais · Pais · Pastores · Quem busca a Deus",
    h1Lead: "Uma intimidade mais profunda com",
    h1Name: "JESUS",
    h1Trail: ".",
    subtitle: "Mantenha JESUS no centro ao ler a Palavra, orar pelas nações e encontrar uma igreja local para chamar de sua.",
    body: "Esperamos que Scripture Theory seja um lugar para onde você sempre volte. Aqui você encontra a Bíblia inteira em quatorze traduções confiáveis de domínio público, um guia para orar o Pai-Nosso linha por linha, uma nação do mundo para você mencionar pelo nome em oração a cada dia e um caminho de discipulado que leva a uma igreja local. A plataforma foi feita para leigos, estudantes, profissionais, pais, pastores e quem está buscando a Deus, não só para especialistas, e fizemos questão de mantê-la livre de distrações.",
    ctaGospel: "Leia o Evangelho →",
    ctaWord: "Abra a Bíblia",
    ctaPray: "Ore pelas nações",
    ctaStart: "Personalize para mim",
    sidebarLabel: "O ÚNICO Evangelho, em um só fôlego",
    sidebarQuote: "Cristo morreu pelos nossos pecados. Foi sepultado. Ressuscitou ao terceiro dia. Foi visto. Ele vive. Ele é Senhor.",
    sidebarRef: "1 Coríntios 15:3–8",
    sidebarNote: "Ao longo de dois mil anos, cristãos de toda nação, língua e tradição viveram e morreram por este Evangelho. Não há outro, e nunca houve.",
  },
  fr: {
    badge: "Pour tous les croyants · Étudiants · Professionnels · Parents · Pasteurs · Chercheurs de Dieu",
    h1Lead: "Une intimité plus profonde avec",
    h1Name: "JÉSUS",
    h1Trail: ".",
    subtitle: "Garde JÉSUS au centre pendant que tu lis la Parole, que tu pries pour les nations et que tu trouves une église locale où te sentir chez toi.",
    body: "Nous espérons que Scripture Theory deviendra un lieu où tu reviendras souvent. Tu y trouveras la Bible entière dans quatorze traductions éprouvées du domaine public, le Notre Père médité ligne par ligne, chaque jour une nation du monde à porter nommément dans la prière, et un parcours de disciple qui conduit à une église locale. Le site s'adresse aux laïcs, aux étudiants, aux professionnels, aux parents, aux pasteurs et à ceux qui cherchent Dieu, pas seulement aux spécialistes, et nous avons tenu à le garder à l'abri du bruit.",
    ctaGospel: "Lis l'Évangile →",
    ctaWord: "Ouvre la Bible",
    ctaPray: "Prie pour les nations",
    ctaStart: "Personnaliser pour moi",
    sidebarLabel: "L'UNIQUE Évangile, d'un seul souffle",
    sidebarQuote: "Christ est mort pour nos péchés. Il a été enseveli. Il est ressuscité le troisième jour. Il a été vu. Il est vivant. Il est Seigneur.",
    sidebarRef: "1 Corinthiens 15:3–8",
    sidebarNote: "Depuis deux mille ans, des chrétiens de toute nation, de toute langue et de toute tradition vivent et meurent pour cet Évangile. Il n'y en a pas d'autre, et il n'y en a jamais eu.",
  },
  sw: {
    badge: "Kwa kila muumini · Wanafunzi · Wataalamu · Wazazi · Wachungaji · Wanaomtafuta Mungu",
    h1Lead: "Ukaribu wa ndani zaidi na",
    h1Name: "YESU",
    h1Trail: ".",
    subtitle: "Mweke YESU katikati unaposoma Neno, unapoyaombea mataifa na unapotafuta kanisa karibu nawe litakalokuwa nyumbani kwako.",
    body: "Tunatumaini Scripture Theory itakuwa mahali utakaporudi tena na tena. Hapa utapata Biblia nzima katika tafsiri kumi na nne za kuaminika zisizo na hakimiliki, mwongozo wa kupitia Sala ya Bwana mstari kwa mstari, taifa moja la dunia la kuliombea kwa jina kila siku, na njia ya uanafunzi inayokuongoza hadi kwenye kanisa la mahali ulipo. Imeandaliwa kwa ajili ya waumini wa kawaida, wanafunzi, wataalamu, wazazi, wachungaji na wanaomtafuta Mungu, si kwa ajili ya wasomi peke yao, na tumeiweka mbali na kelele.",
    ctaGospel: "Soma Injili →",
    ctaWord: "Fungua Biblia",
    ctaPray: "Yaombee mataifa",
    ctaStart: "Iandae kwa ajili yangu",
    sidebarLabel: "Injili MOJA kwa ufupi",
    sidebarQuote: "Kristo alikufa kwa ajili ya dhambi zetu. Akazikwa. Akafufuka siku ya tatu. Akaonekana. Yu hai. Yeye ni Bwana.",
    sidebarRef: "1 Wakorintho 15:3–8",
    sidebarNote: "Kwa miaka elfu mbili, Wakristo wa kila taifa, lugha na mapokeo wameishi na kufa kwa ajili ya Injili hii. Hakuna nyingine, na haijawahi kuwepo nyingine.",
  },
  hi: {
    badge: "हर विश्वासी के लिए · विद्यार्थी · पेशेवर · माता-पिता · पास्टर · खोजी",
    h1Lead: "और गहरी घनिष्ठता",
    h1Name: "यीशु",
    h1Trail: "के साथ।",
    subtitle: "यीशु को केंद्र में रखकर वचन पढ़ें, राष्ट्रों के लिए प्रार्थना करें और ऐसी स्थानीय कलीसिया ढूँढ़ें जिसे आप अपना घर कह सकें।",
    body: "हमारी आशा है कि Scripture Theory आपके लिए ऐसी जगह बने जहाँ आप बार-बार लौटना चाहें। यहाँ आपको चौदह भरोसेमंद, कॉपीराइट-मुक्त अनुवादों में पूरी बाइबल, प्रभु की प्रार्थना पर पंक्ति-दर-पंक्ति मनन, हर दिन नाम लेकर प्रार्थना करने के लिए संसार का एक राष्ट्र, और शिष्यता का ऐसा मार्ग मिलेगा जो आपको किसी स्थानीय कलीसिया तक ले जाता है। यह आम विश्वासियों, विद्यार्थियों, पेशेवरों, माता-पिता, पास्टरों और सत्य के खोजियों के लिए बनाया गया है, केवल विशेषज्ञों के लिए नहीं, और हमने इसे शोर-शराबे से दूर रखा है।",
    ctaGospel: "सुसमाचार पढ़ें →",
    ctaWord: "बाइबल खोलें",
    ctaPray: "राष्ट्रों के लिए प्रार्थना करें",
    ctaStart: "मेरे अनुसार ढालें",
    sidebarLabel: "एकमात्र सुसमाचार, एक साँस में",
    sidebarQuote: "मसीह हमारे पापों के लिए मरा। गाड़ा गया। तीसरे दिन जी उठा। देखा गया। वह जीवित है। वह प्रभु है।",
    sidebarRef: "1 कुरिन्थियों 15:3–8",
    sidebarNote: "दो हज़ार वर्षों से हर राष्ट्र, भाषा और परंपरा के मसीही इसी सुसमाचार के लिए जीते और मरते आए हैं। इसके सिवा कोई दूसरा सुसमाचार नहीं है, और न कभी था।",
  },
  ar: {
    badge: "لكل مؤمن · طلاب · مهنيون · آباء وأمهات · رعاة · باحثون عن الله",
    h1Lead: "علاقة أعمق وأقرب مع",
    h1Name: "يسوع",
    h1Trail: ".",
    subtitle: "اجعل يسوع محور كل شيء وأنت تقرأ الكلمة، وتصلي من أجل الأمم، وتجد كنيسة محلية تكون لك بيتًا.",
    body: "نرجو أن تصبح منصة Scripture Theory مكانًا تعود إليه مرة بعد مرة. ستجد هنا الكتاب المقدس كاملًا في أربع عشرة ترجمة موثوقة من الملكية العامة، ودليلًا يأخذك في الصلاة الربية سطرًا سطرًا، وأمة من أمم العالم تذكرها باسمها في صلاتك كل يوم، ومسار تلمذة يقودك إلى كنيسة محلية. أعددناها لعامة المؤمنين والطلاب وأصحاب المهن والآباء والأمهات والرعاة والباحثين عن الله، لا للمتخصصين وحدهم، وحرصنا على أن تبقى بعيدة عن الضجيج.",
    ctaGospel: "اقرأ الإنجيل ←",
    ctaWord: "افتح الكتاب المقدس",
    ctaPray: "صلِّ من أجل الأمم",
    ctaStart: "خصِّصه لي",
    sidebarLabel: "الإنجيل الواحد، في نَفَس واحد",
    sidebarQuote: "المسيح مات من أجل خطايانا. دُفن. قام في اليوم الثالث. رُئي. هو حيٌّ. هو الرب.",
    sidebarRef: "١ كورنثوس ١٥:٣–٨",
    sidebarNote: "على مدى ألفي عام، عاش مسيحيون من كل أمة ولغة وتقليد من أجل هذا الإنجيل وماتوا في سبيله. ليس هناك إنجيل غيره، ولم يكن هناك غيره قط.",
  },
  zh: {
    badge: "面向每一位信徒 · 学生 · 职场人士 · 父母 · 牧者 · 慕道友",
    h1Lead: "更深地亲近",
    h1Name: "耶稣",
    h1Trail: "。",
    subtitle: "当你读神的话语、为列国祷告、寻找一间能称为家的本地教会时，始终以耶稣为中心。",
    body: "我们希望 Scripture Theory 成为你会常常回来的地方。在这里，你可以用十四种值得信赖的公有领域译本阅读整本圣经，跟着导读逐句走过主祷文，每天按名为世上的一个国家祷告，还可以沿着一条门徒之路，走进一间本地教会。这里是为普通信徒、学生、职场人士、父母、牧者和慕道友预备的，不只是给专业人士用的；我们也尽量让它远离杂音。",
    ctaGospel: "阅读福音 →",
    ctaWord: "打开圣经",
    ctaPray: "为列国祷告",
    ctaStart: "为我量身定制",
    sidebarLabel: "唯一的福音，一口气说完",
    sidebarQuote: "基督为我们的罪死了。被埋葬了。第三天复活了。被人看见了。祂活着。祂是主。",
    sidebarRef: "哥林多前书 15:3–8",
    sidebarNote: "两千年来，来自各个国家、语言和传统的基督徒，都为这福音而活，也为它而死。除此以外没有别的福音，从来也没有过。",
  },
};
