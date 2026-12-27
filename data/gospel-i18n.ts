import type { GospelMovement } from "@/data/gospel";
import quotations from "@/data/quotes/data-gospel-i18n.json";
import { quotesFrom } from "@/lib/quote";

// Scripture, cut from our own Bible files (see lib/quote.ts).
const bible = quotesFrom(quotations);


export type LocaleCode = "en" | "es" | "pt" | "fr" | "sw" | "hi" | "ar" | "zh";

export type GospelLocaleContent = {
  meta: {
    pageEyebrow: string;
    pageTitle: string;
    pageIntro: string;
    languageName: string;
    nativeName: string;
    dir: "ltr" | "rtl";
  };
  movements: GospelMovement[];
  prayer: {
    eyebrow: string;
    heading: string;
    intro: string;
    body: string;
  };
  next: {
    heading: string;
    steps: { title: string; body: string }[];
  };
  cta: {
    readJohn: string;
    learnPray: string;
    findChurch: string;
  };
};

export const locales: Record<LocaleCode, GospelLocaleContent> = {
  en: {
    meta: {
      pageEyebrow: "The Gospel",
      pageTitle: "The best news the world has ever heard.",
      pageIntro:
        "There is only one Gospel. For two thousand years, Christians from every nation, language, and tradition have lived and died for the same simple, life-giving truth about Jesus. Here it is in four short movements.",
      languageName: "English",
      nativeName: "English",
      dir: "ltr",
    },
    movements: [
      {
        number: "01",
        title: "God",
        subtitle: "The God who made you is good, and He loves you.",
        scripture:
          bible("Genesis 1:1-31 | In the … the earth || And God looked … very good"),
        reference: "Genesis 1:1, 31",
        body: "Before anything else, there is God — the Father, the Son, and the Holy Spirit — who has always existed in perfect love. He made the universe, and He made you. You were created on purpose, by Someone who is good. You were never meant to live for yourself or by yourself. You were made for Him.",
        echoes: ["Psalm 139:13–14", "Acts 17:24–28", "1 John 4:8"],
      },
      {
        number: "02",
        title: "Our sin",
        subtitle: "Something went wrong, both in the world and in us.",
        scripture:
          `${bible("Romans 3:23 | ^for all … of God")}… ${bible("Romans 6:23 | For the wages of sin is death")}`,
        reference: "Romans 3:23; 6:23",
        body: "From the beginning, humanity has chosen to live as if we were God instead of trusting Him. The Bible calls this sin, and it is a broken relationship rather than just bad behavior. Sin separates us from God, breaks our communion with one another, and ends in death. We cannot fix it by trying harder or being more religious. We need to be rescued.",
        echoes: ["Genesis 3:1–13", "Isaiah 59:1–2", "Ephesians 2:1–3"],
      },
      {
        number: "03",
        title: "Jesus",
        subtitle: "He came, died, and rose again, and He is Lord.",
        scripture:
          bible("1 Corinthians 15:3-5"),
        reference: "1 Corinthians 15:3–5",
        body: "God did not leave us in our sin. The eternal Son of God became a man, Jesus of Nazareth. He lived the life we should have lived, and He died on a Roman cross in our place, for our sins. He was buried, and on the third day He rose from the dead, conquering death itself. He is now King of kings, and one day He will return. This is the ONE Gospel, and there is no other.",
        echoes: ["John 1:14; 3:16", "Romans 5:6–8", "1 Peter 3:18"],
      },
      {
        number: "04",
        title: "Your response",
        subtitle: "Turn from sin, trust Jesus, follow Him, and belong to His people.",
        scripture:
          bible("Romans 10:9"),
        reference: "Romans 10:9",
        body: "The Gospel asks for a response: turn from sin, trust Jesus, receive His Spirit, be baptized, follow Him, and belong to His people, the Church. This is not a one-time decision but a whole life, and it begins the moment you say yes to Him.",
        echoes: ["Mark 1:14–15", "Acts 2:38–39", "John 1:12–13"],
      },
    ],
    prayer: {
      eyebrow: "A prayer of response",
      heading: "Talk to Jesus right now.",
      intro:
        "If you have never said yes to Jesus, or if you want to say it again today, here are simple words you can pray. There is nothing magic about the words. Jesus hears the heart behind them.",
      body: `Jesus,
I have lived for myself.
I have sinned, and I cannot save myself.
I believe You died for me and rose again.
Today I turn from my sin and turn to You.
Be my Lord. Be my Savior. Be my friend.
Send Your Spirit. Make me new.
I belong to You now. Lead me, and I will follow.
Amen.`,
    },
    next: {
      heading: "If you prayed that prayer, or would like to, here are four things to do this week.",
      steps: [
        { title: "Tell someone today", body: "Tell one Christian friend you said yes to Jesus. If you don't know one, write to a pastor near you. The Christian life is not lived alone." },
        { title: "Open the Word", body: "Begin with the Gospel of John. We have a 30-day plan ready for you. Read a chapter a day and let Jesus introduce Himself." },
        { title: "Find a local church", body: "Baptism, the Lord's Supper, and life with God's people happen in a local church. We can help you find one and meet a pastor in person." },
        { title: "Begin to pray", body: "Talk to God as a Father, because that is what He is. Use the Lord's Prayer as your guide, and our walk-through will help you start." },
      ],
    },
    cta: {
      readJohn: "Start the John 30-day plan",
      learnPray: "Learn to pray",
      findChurch: "Find a local church",
    },
  },

  es: {
    meta: {
      pageEyebrow: "El Evangelio",
      pageTitle: "La mejor noticia que el mundo haya escuchado jamás.",
      pageIntro:
        "Hay un solo Evangelio. Durante dos mil años, cristianos de toda nación, lengua y tradición han vivido y muerto por la misma verdad sencilla y vivificante acerca de Jesús. Aquí la tienes, en cuatro movimientos breves.",
      languageName: "Spanish",
      nativeName: "Español",
      dir: "ltr",
    },
    movements: [
      {
        number: "01",
        title: "Dios",
        subtitle: "El Dios que te creó es bueno y te ama.",
        scripture:
          `${bible("Genesis 1:1 RVR1909 ~")}… ${bible("Genesis 1:31 RVR1909 | Y vió Dios … gran manera")}`,
        reference: "Génesis 1:1, 31 (RVR1909)",
        body: "Antes de todo lo demás está Dios, que ha existido siempre en perfecto amor como Padre, Hijo y Espíritu Santo. Él hizo el universo y te hizo a ti. Fuiste creado con un propósito, por Alguien que es bueno. Nunca fue Su plan que vivieras para ti mismo ni a solas. Fuiste hecho para Él.",
        echoes: ["Salmo 139:13–14", "Hechos 17:24–28", "1 Juan 4:8"],
      },
      {
        number: "02",
        title: "Nuestro pecado",
        subtitle: "Algo salió mal, tanto en el mundo como en nosotros.",
        scripture:
          `${bible("Romans 3:23 RVR1909")}… ${bible("Romans 6:23 RVR1909 | Porque la paga del pecado es muerte")}`,
        reference: "Romanos 3:23; 6:23 (RVR1909)",
        body: "Desde el principio, la humanidad ha escogido vivir como si fuéramos Dios en lugar de confiar en Él. La Biblia llama a esto pecado, y es una relación rota, no solo una mala conducta. El pecado nos separa de Dios, quiebra nuestra comunión unos con otros y termina en muerte. No podemos arreglarlo esforzándonos más ni siendo más religiosos. Necesitamos ser rescatados.",
        echoes: ["Génesis 3:1–13", "Isaías 59:1–2", "Efesios 2:1–3"],
      },
      {
        number: "03",
        title: "Jesús",
        subtitle: "Vino, murió y resucitó, y Él es el Señor.",
        scripture:
          bible("1 Corinthians 15:3-5 RVR1909"),
        reference: "1 Corintios 15:3–5 (RVR1909)",
        body: "Dios no nos dejó en nuestro pecado. El Hijo eterno de Dios se hizo hombre: Jesús de Nazaret. Vivió la vida que nosotros debíamos haber vivido, y murió en una cruz romana en nuestro lugar, por nuestros pecados. Fue sepultado, y al tercer día resucitó de entre los muertos, venciendo a la muerte misma. Ahora es Rey de reyes, y un día volverá. Este es el ÚNICO Evangelio, y no hay otro.",
        echoes: ["Juan 1:14; 3:16", "Romanos 5:6–8", "1 Pedro 3:18"],
      },
      {
        number: "04",
        title: "Tu respuesta",
        subtitle: "Apártate del pecado, confía en Jesús, síguelo y forma parte de Su pueblo.",
        scripture:
          bible("Romans 10:9 RVR1909"),
        reference: "Romanos 10:9 (RVR1909)",
        body: "El Evangelio pide una respuesta: apártate del pecado, confía en Jesús, recibe Su Espíritu, bautízate, síguelo y forma parte de Su pueblo, la Iglesia. No se trata de una decisión de un solo día, sino de toda una vida, y comienza en el momento en que le dices que sí.",
        echoes: ["Marcos 1:14–15", "Hechos 2:38–39", "Juan 1:12–13"],
      },
    ],
    prayer: {
      eyebrow: "Una oración de respuesta",
      heading: "Habla con Jesús ahora mismo.",
      intro:
        "Si nunca le has dicho que sí a Jesús, o si quieres volver a decírselo hoy, aquí tienes unas palabras sencillas que puedes orar. No hay nada mágico en ellas. Jesús escucha el corazón que hay detrás.",
      body: `Jesús,
he vivido para mí mismo.
He pecado, y no puedo salvarme.
Creo que moriste por mí y resucitaste.
Hoy me aparto de mi pecado y me vuelvo a Ti.
Sé mi Señor. Sé mi Salvador. Sé mi amigo.
Envía Tu Espíritu. Hazme nuevo.
Ahora te pertenezco. Guíame, y te seguiré.
Amén.`,
    },
    next: {
      heading: "Si hiciste esta oración, o te gustaría hacerla, aquí tienes cuatro cosas que hacer esta semana.",
      steps: [
        { title: "Díselo a alguien hoy", body: "Cuéntale a un amigo cristiano que has dicho que sí a Jesús. Si no conoces a ninguno, escribe a un pastor de tu zona. La vida cristiana no se vive a solas." },
        { title: "Abre la Palabra", body: "Empieza por el Evangelio de Juan. Tenemos un plan de 30 días preparado para ti. Lee un capítulo al día y deja que Jesús mismo se dé a conocer." },
        { title: "Encuentra una iglesia local", body: "El bautismo, la Cena del Señor y la vida con el pueblo de Dios se viven en una iglesia local. Podemos ayudarte a encontrar una y a conocer a un pastor en persona." },
        { title: "Comienza a orar", body: "Habla con Dios como con un Padre, porque eso es lo que Él es. Toma el Padrenuestro como guía, y nuestro recorrido te ayudará a dar los primeros pasos." },
      ],
    },
    cta: {
      readJohn: "Comienza el plan Juan en 30 días",
      learnPray: "Aprende a orar",
      findChurch: "Encuentra una iglesia local",
    },
  },

  pt: {
    meta: {
      pageEyebrow: "O Evangelho",
      pageTitle: "A melhor notícia que o mundo já ouviu.",
      pageIntro:
        "Há um só Evangelho. Ao longo de dois mil anos, cristãos de toda nação, língua e tradição viveram e morreram pela mesma verdade simples e vivificante acerca de Jesus. Você a encontra aqui em quatro breves movimentos.",
      languageName: "Portuguese",
      nativeName: "Português",
      dir: "ltr",
    },
    movements: [
      {
        number: "01",
        title: "Deus",
        subtitle: "O Deus que fez você é bom e ama você.",
        scripture:
          `${bible("Genesis 1:1 NBV ~")}… ${bible("Genesis 1:31 NBV | E Deus viu … muito bom")}`,
        reference: "Gênesis 1:1, 31 (NBV)",
        body: "Antes de tudo, há Deus — o Pai, o Filho e o Espírito Santo — que sempre existiu em amor perfeito. Ele fez o universo, e fez você. Você foi criado com propósito, por Alguém que é bom. Você nunca foi feito para viver só para si, nem sozinho. Você foi feito para Ele.",
        echoes: ["Salmo 139:13–14", "Atos 17:24–28", "1 João 4:8"],
      },
      {
        number: "02",
        title: "Nosso pecado",
        subtitle: "Algo deu errado, tanto no mundo quanto em nós.",
        scripture:
          `${bible("Romans 3:23 NBV")}… ${bible("Romans 6:23 NBV | Pois o salário do pecado é a morte")}`,
        reference: "Romanos 3:23; 6:23 (NBV)",
        body: "Desde o início, a humanidade escolheu viver como se fôssemos Deus, em vez de confiar Nele. A Bíblia chama isso de pecado, que é um relacionamento quebrado, e não apenas mau comportamento. O pecado nos separa de Deus, rompe a nossa comunhão uns com os outros e termina em morte. Não podemos consertar isso nos esforçando mais nem sendo mais religiosos. Precisamos ser resgatados.",
        echoes: ["Gênesis 3:1–13", "Isaías 59:1–2", "Efésios 2:1–3"],
      },
      {
        number: "03",
        title: "Jesus",
        subtitle: "Ele veio, morreu e ressuscitou, e Ele é Senhor.",
        scripture:
          bible("1 Corinthians 15:3-5 NBV"),
        reference: "1 Coríntios 15:3–5 (NBV)",
        body: "Deus não nos deixou em nosso pecado. O Filho eterno de Deus se tornou homem, Jesus de Nazaré. Ele viveu a vida que nós deveríamos ter vivido e morreu numa cruz romana em nosso lugar, pelos nossos pecados. Foi sepultado e, ao terceiro dia, ressuscitou dos mortos, vencendo a própria morte. Agora Ele é o Rei dos reis, e um dia voltará. Este é o ÚNICO Evangelho, e não há outro.",
        echoes: ["João 1:14; 3:16", "Romanos 5:6–8", "1 Pedro 3:18"],
      },
      {
        number: "04",
        title: "Sua resposta",
        subtitle: "Afaste-se do pecado, confie em Jesus, siga-O e faça parte do Seu povo.",
        scripture:
          bible("Romans 10:9 NBV"),
        reference: "Romanos 10:9 (NBV)",
        body: "O Evangelho pede uma resposta: afaste-se do pecado, confie em Jesus, receba o Seu Espírito, seja batizado, siga-O e faça parte do Seu povo, a Igreja. Não se trata de uma decisão tomada uma única vez, mas de uma vida inteira, que começa no momento em que você diz sim a Ele.",
        echoes: ["Marcos 1:14–15", "Atos 2:38–39", "João 1:12–13"],
      },
    ],
    prayer: {
      eyebrow: "Uma oração de resposta",
      heading: "Fale com Jesus agora mesmo.",
      intro:
        "Se você nunca disse sim a Jesus, ou se quer dizer isso de novo hoje, aqui estão palavras simples para você orar. Não há nada de mágico nessas palavras. Jesus ouve o coração por trás delas.",
      body: `Jesus,
eu tenho vivido para mim mesmo.
Eu pequei e não consigo me salvar.
Eu creio que Você morreu por mim e ressuscitou.
Hoje me afasto do meu pecado e me volto para Você.
Seja meu Senhor. Seja meu Salvador. Seja meu amigo.
Envie o Seu Espírito. Faça-me novo.
Eu Te pertenço. Conduza-me, e eu seguirei.
Amém.`,
    },
    next: {
      heading: "Se você fez essa oração, ou gostaria de fazê-la, aqui estão quatro passos para dar nesta semana.",
      steps: [
        { title: "Conte a alguém hoje", body: "Diga a um amigo cristão que você disse sim a Jesus. Se não conhece nenhum, escreva a um pastor perto de você. Ninguém vive a vida cristã sozinho." },
        { title: "Abra a Palavra", body: "Comece pelo Evangelho de João. Temos um plano de 30 dias pronto para você. Leia um capítulo por dia e deixe Jesus se apresentar." },
        { title: "Encontre uma igreja local", body: "O batismo, a Ceia do Senhor e a vida com o povo de Deus acontecem numa igreja local. Podemos ajudar você a encontrar uma e a conhecer um pastor pessoalmente." },
        { title: "Comece a orar", body: "Fale com Deus como quem fala com um Pai, porque é isso que Ele é. Use o Pai-Nosso como guia, e o nosso passo a passo vai ajudar você a começar." },
      ],
    },
    cta: {
      readJohn: "Começar o plano João em 30 dias",
      learnPray: "Aprender a orar",
      findChurch: "Encontrar uma igreja local",
    },
  },

  fr: {
    meta: {
      pageEyebrow: "L'Évangile",
      pageTitle: "La meilleure nouvelle que le monde ait jamais entendue.",
      pageIntro:
        "Il n'y a qu'un seul Évangile. Depuis deux mille ans, des chrétiens de toute nation, de toute langue et de toute tradition vivent et meurent pour la même vérité, simple et vivifiante, au sujet de Jésus. La voici, en quatre temps.",
      languageName: "French",
      nativeName: "Français",
      dir: "ltr",
    },
    movements: [
      {
        number: "01",
        title: "Dieu",
        subtitle: "Le Dieu qui t'a créé est bon, et il t'aime.",
        scripture:
          `${bible("Genesis 1:1 LSG ~")}… ${bible("Genesis 1:31 LSG | Dieu vit … très bon")}`,
        reference: "Genèse 1:1, 31 (LSG)",
        body: "Avant toute chose, il y a Dieu — le Père, le Fils et le Saint-Esprit — qui a toujours existé dans un amour parfait. Il a créé l'univers, et il t'a créé. Tu as été voulu par Quelqu'un qui est bon. Tu n'as jamais été destiné à vivre pour toi-même, ni seul. Tu as été fait pour Lui.",
        echoes: ["Psaume 139:13–14", "Actes 17:24–28", "1 Jean 4:8"],
      },
      {
        number: "02",
        title: "Notre péché",
        subtitle: "Quelque chose a mal tourné, dans le monde comme en nous.",
        scripture:
          `${bible("Romans 3:23 LSG")}… ${bible("Romans 6:23 LSG | Car le salaire du péché, c’est la mort")}`,
        reference: "Romains 3:23 ; 6:23 (LSG)",
        body: "Dès le commencement, l'humanité a choisi de vivre comme si elle était Dieu au lieu de Lui faire confiance. La Bible appelle cela le péché : plus qu'une mauvaise conduite, c'est une relation brisée. Le péché nous sépare de Dieu, brise notre communion les uns avec les autres et conduit à la mort. Nous ne pouvons pas y remédier en faisant plus d'efforts ou en étant plus religieux. Nous avons besoin d'être sauvés.",
        echoes: ["Genèse 3:1–13", "Ésaïe 59:1–2", "Éphésiens 2:1–3"],
      },
      {
        number: "03",
        title: "Jésus",
        subtitle: "Il est venu, il est mort et ressuscité, et il est Seigneur.",
        scripture:
          bible("1 Corinthians 15:3-5 LSG"),
        reference: "1 Corinthiens 15:3–5 (LSG)",
        body: "Dieu ne nous a pas laissés dans notre péché. Le Fils éternel de Dieu est devenu homme en la personne de Jésus de Nazareth. Il a vécu la vie que nous aurions dû vivre, et il est mort sur une croix romaine, à notre place, pour nos péchés. Il a été enseveli, et le troisième jour il est ressuscité d'entre les morts, vainqueur de la mort elle-même. Il est maintenant Roi des rois, et un jour il reviendra. C'est l'UNIQUE Évangile, et il n'y en a pas d'autre.",
        echoes: ["Jean 1:14 ; 3:16", "Romains 5:6–8", "1 Pierre 3:18"],
      },
      {
        number: "04",
        title: "Ta réponse",
        subtitle: "Détourne-toi du péché, mets ta confiance en Jésus, suis-le et fais partie de son peuple.",
        scripture:
          bible("Romans 10:9 LSG"),
        reference: "Romains 10:9 (LSG)",
        body: "L'Évangile appelle une réponse : détourne-toi du péché, mets ta confiance en Jésus, reçois son Esprit, sois baptisé, suis-le et fais partie de son peuple, l'Église. Il ne s'agit pas d'une décision ponctuelle mais de toute une vie, et elle commence au moment où tu lui dis oui.",
        echoes: ["Marc 1:14–15", "Actes 2:38–39", "Jean 1:12–13"],
      },
    ],
    prayer: {
      eyebrow: "Une prière de réponse",
      heading: "Parle à Jésus maintenant.",
      intro:
        "Si tu n'as jamais dit oui à Jésus, ou si tu veux le lui redire aujourd'hui, voici quelques mots simples pour prier. Ces mots n'ont rien de magique : Jésus entend le cœur qui les prononce.",
      body: `Jésus,
j'ai vécu pour moi-même.
J'ai péché, et je ne peux pas me sauver.
Je crois que tu es mort pour moi et que tu es ressuscité.
Aujourd'hui je me détourne de mon péché et je me tourne vers toi.
Sois mon Seigneur. Sois mon Sauveur. Sois mon ami.
Envoie ton Esprit. Fais-moi nouveau.
Je t'appartiens. Conduis-moi, et je te suivrai.
Amen.`,
    },
    next: {
      heading: "Si tu as fait cette prière, ou si tu aimerais la faire, voici quatre étapes pour cette semaine.",
      steps: [
        { title: "Dis-le à quelqu'un aujourd'hui", body: "Confie à un ami chrétien que tu as dit oui à Jésus. Si tu n'en connais aucun, écris à un pasteur près de chez toi. La vie chrétienne ne se vit pas seul." },
        { title: "Ouvre la Parole", body: "Commence par l'Évangile de Jean. Un plan de 30 jours t'attend. Lis un chapitre par jour et laisse Jésus se présenter à toi." },
        { title: "Trouve une église locale", body: "Le baptême, la Sainte-Cène et la vie avec le peuple de Dieu se vivent dans une église locale. Nous pouvons t'aider à en trouver une et à rencontrer un pasteur en personne." },
        { title: "Commence à prier", body: "Parle à Dieu comme à un Père, car c'est ce qu'il est. Prends le Notre Père pour guide ; notre parcours t'aidera à commencer." },
      ],
    },
    cta: {
      readJohn: "Commencer le plan Jean en 30 jours",
      learnPray: "Apprendre à prier",
      findChurch: "Trouver une église locale",
    },
  },

  sw: {
    meta: {
      pageEyebrow: "Injili",
      pageTitle: "Habari njema kuliko zote ambazo ulimwengu umewahi kusikia.",
      pageIntro:
        "Kuna Injili moja tu. Kwa miaka elfu mbili, Wakristo wa kila taifa, lugha na mapokeo wameishi na kufa kwa ajili ya ukweli ule ule rahisi unaoleta uzima kuhusu Yesu. Hii hapa, katika sehemu nne fupi.",
      languageName: "Swahili",
      nativeName: "Kiswahili",
      dir: "ltr",
    },
    movements: [
      {
        number: "01",
        title: "Mungu",
        subtitle: "Mungu aliyekuumba ni mwema, naye anakupenda.",
        scripture:
          `${bible("Genesis 1:1 NENO ~")}… ${bible("Genesis 1:31 NENO | Mungu akaona … vizuri sana")}`,
        reference: "Mwanzo 1:1, 31 (NENO)",
        body: "Kabla ya kitu kingine chochote, yupo Mungu, yaani Baba, Mwana na Roho Mtakatifu, ambaye amekuwepo daima katika upendo mkamilifu. Yeye ndiye aliyeuumba ulimwengu, na ndiye aliyekuumba wewe. Uliumbwa kwa makusudi na Yeye aliye mwema. Hukuumbwa ili uishi kwa ajili yako mwenyewe wala peke yako. Uliumbwa kwa ajili Yake.",
        echoes: ["Zaburi 139:13–14", "Matendo 17:24–28", "1 Yohana 4:8"],
      },
      {
        number: "02",
        title: "Dhambi yetu",
        subtitle: "Kuna kitu kiliharibika, ulimwenguni na ndani yetu pia.",
        scripture:
          `${bible("Romans 3:23 NENO")}… ${bible("Romans 6:23 NENO | Kwa maana mshahara wa dhambi ni mauti")}`,
        reference: "Warumi 3:23; 6:23 (NENO)",
        body: "Tangu mwanzo, sisi wanadamu tumechagua kuishi kana kwamba sisi ni Mungu badala ya kumtumaini Yeye. Biblia inaita hali hii dhambi, nayo ni uhusiano uliovunjika, si tabia mbaya peke yake. Dhambi inatutenganisha na Mungu, inavunja ushirika wetu sisi kwa sisi, na mwisho wake ni mauti. Hatuwezi kulirekebisha hili kwa kujitahidi zaidi au kwa kuzidisha mambo ya dini. Tunahitaji kuokolewa.",
        echoes: ["Mwanzo 3:1–13", "Isaya 59:1–2", "Waefeso 2:1–3"],
      },
      {
        number: "03",
        title: "Yesu",
        subtitle: "Alikuja, akafa, akafufuka, naye ni Bwana.",
        scripture:
          bible("1 Corinthians 15:3-5 NENO"),
        reference: "1 Wakorintho 15:3–5 (NENO)",
        body: "Mungu hakutuacha katika dhambi zetu. Mwana wa milele wa Mungu alifanyika mwanadamu, Yesu wa Nazareti. Aliishi maisha tuliyopaswa kuishi sisi, kisha akafa juu ya msalaba wa Kirumi mahali petu, kwa ajili ya dhambi zetu. Alizikwa, na siku ya tatu akafufuka kutoka kwa wafu, akaishinda mauti yenyewe. Sasa Yeye ni Mfalme wa wafalme, na siku moja atarudi. Hii ndiyo Injili MOJA, wala hakuna nyingine.",
        echoes: ["Yohana 1:14; 3:16", "Warumi 5:6–8", "1 Petro 3:18"],
      },
      {
        number: "04",
        title: "Mwitikio wako",
        subtitle: "Geuka uache dhambi, mwamini Yesu, umfuate, na uwe sehemu ya watu wake.",
        scripture:
          bible("Romans 10:9 NENO"),
        reference: "Warumi 10:9 (NENO)",
        body: "Injili inakuita uitikie: geuka uache dhambi, mwamini Yesu, mpokee Roho wake, ubatizwe, umfuate, na uwe sehemu ya watu wake, yaani Kanisa. Huu si uamuzi wa mara moja tu bali ni maisha yote, nayo huanza pale unaposema ndiyo Kwake.",
        echoes: ["Marko 1:14–15", "Matendo 2:38–39", "Yohana 1:12–13"],
      },
    ],
    prayer: {
      eyebrow: "Sala ya kuitikia",
      heading: "Zungumza na Yesu sasa hivi.",
      intro:
        "Kama hujawahi kusema ndiyo kwa Yesu, au kama unataka kusema hivyo tena leo, haya hapa ni maneno rahisi unayoweza kutumia kuomba. Maneno yenyewe hayana nguvu yoyote ya ajabu. Yesu husikia moyo unaoyasema.",
      body: `Yesu,
nimeishi kwa ajili yangu mwenyewe.
Nimefanya dhambi, na siwezi kujiokoa mwenyewe.
Naamini ulikufa kwa ajili yangu na ukafufuka.
Leo nageuka kutoka kwa dhambi yangu, na ninakugeukia Wewe.
Uwe Bwana wangu. Uwe Mwokozi wangu. Uwe rafiki yangu.
Tuma Roho wako. Unifanye mpya.
Mimi ni wako sasa. Niongoze, nami nitafuata.
Amina.`,
    },
    next: {
      heading: "Kama umeomba sala hiyo, au ungependa kuiomba, haya ni mambo manne ya kufanya wiki hii.",
      steps: [
        { title: "Mwambie mtu leo", body: "Mwambie rafiki mmoja Mkristo kwamba umesema ndiyo kwa Yesu. Kama humjui yeyote, mwandikie mchungaji aliye karibu nawe. Hakuna anayeishi maisha ya Kikristo peke yake." },
        { title: "Fungua Neno", body: "Anza na Injili ya Yohana. Tumekuandalia mpango wa siku 30. Soma sura moja kila siku, na umwache Yesu ajitambulishe Mwenyewe." },
        { title: "Tafuta kanisa karibu nawe", body: "Ubatizo, Meza ya Bwana na maisha pamoja na watu wa Mungu hufanyika katika kanisa la mahali ulipo. Tunaweza kukusaidia kulipata na kukutana na mchungaji ana kwa ana." },
        { title: "Anza kuomba", body: "Zungumza na Mungu kama Baba, kwa sababu ndivyo alivyo. Tumia Sala ya Bwana ikuongoze, na maelezo yetu ya mstari kwa mstari yatakusaidia kuanza." },
      ],
    },
    cta: {
      readJohn: "Anza mpango wa Yohana wa siku 30",
      learnPray: "Jifunze kuomba",
      findChurch: "Tafuta kanisa karibu nawe",
    },
  },

  hi: {
    meta: {
      pageEyebrow: "सुसमाचार",
      pageTitle: "दुनिया ने आज तक इससे अच्छी ख़बर नहीं सुनी।",
      pageIntro:
        "सुसमाचार केवल एक ही है। दो हज़ार वर्षों से हर राष्ट्र, भाषा और परंपरा के मसीही यीशु के बारे में इसी सरल और जीवन देने वाले सत्य के लिए जीते और मरते आए हैं। यहाँ वह चार छोटे भागों में दिया गया है।",
      languageName: "Hindi",
      nativeName: "हिन्दी",
      dir: "ltr",
    },
    movements: [
      {
        number: "०१",
        title: "परमेश्वर",
        subtitle: "जिस परमेश्वर ने आपको बनाया, वह भला है और आपसे प्रेम करता है।",
        scripture:
          `${bible("Genesis 1:1 HCV ~")}… ${bible("Genesis 1:31 HCV | परमेश्वर ने अपनी … अच्छी थी")}`,
        reference: "उत्पत्ति 1:1, 31 (HCV)",
        body: "किसी भी चीज़ से पहले परमेश्वर है, जो पिता, पुत्र और पवित्र आत्मा है और अनादि काल से सिद्ध प्रेम में विद्यमान है। उसी ने ब्रह्मांड को बनाया, और उसी ने आपको भी बनाया। आपको एक उद्देश्य से रचा गया है, और रचने वाला भला है। आपको कभी भी केवल अपने लिए या अकेले जीने के लिए नहीं बनाया गया था। आप उसी के लिए बनाए गए हैं।",
        echoes: ["भजन संहिता 139:13–14", "प्रेरितों के काम 17:24–28", "1 यूहन्ना 4:8"],
      },
      {
        number: "०२",
        title: "हमारा पाप",
        subtitle: "कुछ बिगड़ गया है, संसार में भी और हमारे भीतर भी।",
        scripture:
          `${bible("Romans 3:23 HCV")}… ${bible("Romans 6:23 HCV | क्योंकि पाप की मज़दूरी मृत्यु है")}`,
        reference: "रोमियों 3:23; 6:23 (HCV)",
        body: "आरंभ से ही मनुष्य जाति ने परमेश्वर पर भरोसा करने के बजाय ऐसे जीना चुना है मानो हम ही परमेश्वर हों। बाइबल इसे पाप कहती है, और यह बुरे व्यवहार से कहीं बढ़कर एक टूटा हुआ रिश्ता है। पाप हमें परमेश्वर से अलग करता है, आपस में हमारी संगति को तोड़ता है, और उसका अंत मृत्यु है। हम ज़्यादा कोशिश करके या ज़्यादा धार्मिक बनकर इसे ठीक नहीं कर सकते। हमें बचाए जाने की ज़रूरत है।",
        echoes: ["उत्पत्ति 3:1–13", "यशायाह 59:1–2", "इफिसियों 2:1–3"],
      },
      {
        number: "०३",
        title: "यीशु",
        subtitle: "वह आया, मरा और फिर जी उठा, और वही प्रभु है।",
        scripture:
          bible("1 Corinthians 15:3-5 HCV"),
        reference: "1 कुरिन्थियों 15:3–5 (HCV)",
        body: "परमेश्वर ने हमें हमारे पाप में नहीं छोड़ा। परमेश्वर का अनादि पुत्र नासरत के यीशु के रूप में मनुष्य बना। उसने वह जीवन जिया जो हमें जीना चाहिए था, और हमारे बदले, हमारे पापों के लिए रोमी क्रूस पर अपनी जान दे दी। उसे गाड़ा गया, और तीसरे दिन वह मृत्यु पर विजय पाकर मरे हुओं में से जी उठा। अब वह राजाओं का राजा है, और एक दिन वह लौटकर आएगा। यही एकमात्र सुसमाचार है, और इसके सिवा कोई दूसरा नहीं।",
        echoes: ["यूहन्ना 1:14; 3:16", "रोमियों 5:6–8", "1 पतरस 3:18"],
      },
      {
        number: "०४",
        title: "आपका उत्तर",
        subtitle: "पाप से मुड़ें, यीशु पर भरोसा करें, उसके पीछे चलें और उसके लोगों का हिस्सा बनें।",
        scripture:
          bible("Romans 10:9 HCV"),
        reference: "रोमियों 10:9 (HCV)",
        body: "सुसमाचार आपसे उत्तर माँगता है: पाप से मुड़ें, यीशु पर भरोसा करें, उसके आत्मा को ग्रहण करें, बपतिस्मा लें, उसके पीछे चलें और उसके लोगों का, यानी कलीसिया का, हिस्सा बनें। यह केवल एक बार का निर्णय नहीं, पूरा जीवन है, जो उसी क्षण शुरू हो जाता है जब आप उसे हाँ कहते हैं।",
        echoes: ["मरकुस 1:14–15", "प्रेरितों के काम 2:38–39", "यूहन्ना 1:12–13"],
      },
    ],
    prayer: {
      eyebrow: "उत्तर में एक प्रार्थना",
      heading: "अभी यीशु से बात करें।",
      intro:
        "अगर आपने कभी यीशु को हाँ नहीं कहा है, या आज फिर से कहना चाहते हैं, तो ये सरल शब्द हैं जिनसे आप प्रार्थना कर सकते हैं। इन शब्दों में कोई जादू नहीं है। यीशु उस मन की बात सुनता है जिससे ये शब्द निकलते हैं।",
      body: `यीशु,
मैं अपने लिए जीता रहा हूँ।
मैंने पाप किया है, और मैं स्वयं को नहीं बचा सकता।
मैं विश्वास करता हूँ कि तू मेरे लिए मरा और जी उठा।
आज मैं अपने पाप से मुड़ता हूँ और तेरी ओर मुड़ता हूँ।
तू मेरा प्रभु बन। तू मेरा उद्धारकर्ता बन। तू मेरा मित्र बन।
अपना आत्मा भेज। मुझे नया बना।
मैं अब तेरा हूँ। मेरी अगुवाई कर, और मैं पीछे चलूँगा।
आमीन।`,
    },
    next: {
      heading: "अगर आपने यह प्रार्थना की है, या करना चाहते हैं, तो इस सप्ताह ये चार काम करें।",
      steps: [
        { title: "आज किसी को बताएँ", body: "किसी एक मसीही मित्र को बताएँ कि आपने यीशु को हाँ कहा है। अगर आप किसी मसीही को नहीं जानते, तो अपने आस-पास के किसी पास्टर को लिखें। मसीही जीवन अकेले नहीं जिया जाता।" },
        { title: "वचन खोलें", body: "यूहन्ना रचित सुसमाचार से शुरू करें। आपके लिए हमारे पास 30 दिन की योजना तैयार है। हर दिन एक अध्याय पढ़ें और यीशु को स्वयं अपना परिचय देने दें।" },
        { title: "कोई स्थानीय कलीसिया खोजें", body: "बपतिस्मा, प्रभु-भोज और परमेश्वर के लोगों के साथ जीवन, ये सब स्थानीय कलीसिया में होते हैं। हम आपको कलीसिया ढूँढ़ने और किसी पास्टर से आमने-सामने मिलने में मदद कर सकते हैं।" },
        { title: "प्रार्थना शुरू करें", body: "परमेश्वर से पिता की तरह बात करें, क्योंकि वह पिता ही है। प्रभु की प्रार्थना को अपनी प्रार्थना का आधार बनाएँ, और उस पर हमारा पंक्ति-दर-पंक्ति मनन आपको शुरुआत करने में मदद करेगा।" },
      ],
    },
    cta: {
      readJohn: "यूहन्ना की 30 दिन की योजना शुरू करें",
      learnPray: "प्रार्थना करना सीखें",
      findChurch: "स्थानीय कलीसिया खोजें",
    },
  },

  ar: {
    meta: {
      pageEyebrow: "الإنجيل",
      pageTitle: "أعظم خبر سار سمعه العالم على الإطلاق.",
      pageIntro:
        "هناك إنجيل واحد فقط. على مدى ألفي عام، عاش مسيحيون من كل أمة ولغة وتقليد وماتوا من أجل الحق البسيط نفسه عن يسوع، وهو حق يهب الحياة. وها هو أمامك في أربعة أجزاء قصيرة.",
      languageName: "Arabic",
      nativeName: "العربية",
      dir: "rtl",
    },
    movements: [
      {
        number: "٠١",
        title: "الله",
        subtitle: "الله الذي خلقك صالح، وهو يحبك.",
        scripture:
          `${bible("Genesis 1:1 SVD ~")}… ${bible("Genesis 1:31 SVD | وَرَأَى ٱللهُ … هُوَ حَسَنٌ جِدًّا")}`,
        reference: "تكوين ١:١، ٣١ (SVD)",
        body: "قبل كل شيء يوجد الله، الآب والابن والروح القدس، الكائن منذ الأزل في محبة كاملة. هو خلق الكون، وهو خلقك أنت. لقد خُلقتَ عن قصد، وخالقك صالح. لم تُخلق قط لتعيش لنفسك أو وحدك، بل خُلقتَ له.",
        echoes: ["مزمور ١٣٩:١٣–١٤", "أعمال ١٧:٢٤–٢٨", "١ يوحنا ٤:٨"],
      },
      {
        number: "٠٢",
        title: "خطيتنا",
        subtitle: "ثمة خلل أصاب العالم، وأصابنا نحن أيضًا.",
        scripture:
          `${bible("Romans 3:23 SVD")}… ${bible("Romans 6:23 SVD | لِأَنَّ أُجْرَةَ ٱلْخَطِيَّةِ هِيَ مَوْتٌ")}`,
        reference: "رومية ٣:٢٣؛ ٦:٢٣ (SVD)",
        body: "منذ البداية اختار الإنسان أن يعيش كأنه هو الله، بدلًا من أن يتكل عليه. والكتاب المقدس يسمي هذا خطية، وهي علاقة مكسورة، لا مجرد سلوك سيئ. الخطية تفصلنا عن الله، وتحطم شركتنا بعضنا مع بعض، ونهايتها الموت. ولا نقدر أن نصلح ذلك بمزيد من الجهد أو بمزيد من التديّن. نحن بحاجة إلى من ينقذنا.",
        echoes: ["تكوين ٣:١–١٣", "إشعياء ٥٩:١–٢", "أفسس ٢:١–٣"],
      },
      {
        number: "٠٣",
        title: "يسوع",
        subtitle: "جاء ومات وقام، وهو الرب.",
        scripture:
          bible("1 Corinthians 15:3-5 SVD"),
        reference: "١ كورنثوس ١٥:٣–٥ (SVD)",
        body: "لم يتركنا الله في خطيتنا. فابن الله الأزلي صار إنسانًا، هو يسوع الناصري. عاش الحياة التي كان ينبغي أن نعيشها، ومات على صليب روماني عوضًا عنا، من أجل خطايانا. ودُفن، وفي اليوم الثالث قام من بين الأموات وغلب الموت نفسه. وهو الآن ملك الملوك، وسيعود يومًا ما. هذا هو الإنجيل الواحد، ولا إنجيل غيره.",
        echoes: ["يوحنا ١:١٤؛ ٣:١٦", "رومية ٥:٦–٨", "١ بطرس ٣:١٨"],
      },
      {
        number: "٠٤",
        title: "استجابتك",
        subtitle: "تُب عن الخطية، وثق بيسوع، واتبعه، وانضم إلى شعبه.",
        scripture:
          bible("Romans 10:9 SVD"),
        reference: "رومية ١٠:٩ (SVD)",
        body: "الإنجيل يطلب منك استجابة: أن تتوب عن الخطية، وتثق بيسوع، وتقبل روحه، وتعتمد، وتتبعه، وتنضم إلى شعبه، أي الكنيسة. وهذا ليس قرارًا لمرة واحدة، بل حياة كاملة تبدأ في اللحظة التي تقول له فيها: نعم.",
        echoes: ["مرقس ١:١٤–١٥", "أعمال ٢:٣٨–٣٩", "يوحنا ١:١٢–١٣"],
      },
    ],
    prayer: {
      eyebrow: "صلاة استجابة",
      heading: "تكلَّم مع يسوع الآن.",
      intro:
        "إن لم تكن قد قلت نعم ليسوع من قبل، أو كنت تريد أن تقولها من جديد اليوم، فهذه كلمات بسيطة تستطيع أن تصلي بها. ليس في الكلمات نفسها سحر، فيسوع يسمع القلب الذي وراءها.",
      body: `يا يسوع،
عشتُ لنفسي.
أخطأتُ، ولا أقدر أن أُخلِّص نفسي.
أؤمن أنك متَّ من أجلي وقمت.
اليوم أتوب عن خطيتي وأرجع إليك.
كنْ ربي. كنْ مخلصي. كنْ صديقي.
أرسل روحك. اجعلني جديدًا.
أنا لكَ الآن. قُدْني، وأنا أتبعك.
آمين.`,
    },
    next: {
      heading: "إن صليت هذه الصلاة، أو كنت ترغب في ذلك، فإليك أربعة أمور تفعلها هذا الأسبوع.",
      steps: [
        { title: "أخبر أحدًا اليوم", body: "أخبر صديقًا مسيحيًا واحدًا أنك قلت نعم ليسوع. وإن لم يكن لك صديق مسيحي، فاكتب إلى راعٍ قريب منك. فالحياة المسيحية لا يعيشها المرء وحده." },
        { title: "افتح الكلمة", body: "ابدأ بإنجيل يوحنا، فقد أعددنا لك خطة لثلاثين يومًا. اقرأ أصحاحًا كل يوم، ودع يسوع يعرِّفك بنفسه." },
        { title: "ابحث عن كنيسة محلية", body: "المعمودية والعشاء الرباني والحياة مع شعب الله مكانها الكنيسة المحلية. ويمكننا أن نساعدك على إيجاد كنيسة، وعلى أن تلتقي براعٍ وجهًا لوجه." },
        { title: "ابدأ بالصلاة", body: "كلِّم الله كأب، لأنه أبوك فعلًا. اجعل الصلاة الربية مرشدك، وسيساعدك شرحنا لها خطوة خطوة على أن تبدأ." },
      ],
    },
    cta: {
      readJohn: "ابدأ خطة يوحنا في ٣٠ يومًا",
      learnPray: "تعلَّم كيف تصلي",
      findChurch: "ابحث عن كنيسة محلية",
    },
  },

  zh: {
    meta: {
      pageEyebrow: "福音",
      pageTitle: "世人所听过的最好的消息。",
      pageIntro:
        "福音只有一个。两千年来，来自各个国家、语言和传统的基督徒，都为同一个关于耶稣的真理而活，也为它而死；这真理简单，却能赐人生命。下面分四个简短的部分把它讲出来。",
      languageName: "Mandarin Chinese",
      nativeName: "中文",
      dir: "ltr",
    },
    movements: [
      {
        number: "01",
        title: "神",
        subtitle: "造你的神是良善的，祂也爱你。",
        scripture:
          `${bible("Genesis 1:1 CUV ~")}… ${bible("Genesis 1:31 CUV | 神看着一切所造的都甚好")}`,
        reference: "创世记 1:1, 31 (CUV)",
        body: "在万有之先，神已经存在。圣父、圣子、圣灵从亘古就活在完全的爱里。祂创造了宇宙，也创造了你。你被造是出于祂的心意，而造你的那一位是良善的。你本来就不是要为自己而活，也不是要独自活着；你是为祂而造的。",
        echoes: ["诗篇 139:13–14", "使徒行传 17:24–28", "约翰一书 4:8"],
      },
      {
        number: "02",
        title: "我们的罪",
        subtitle: "世界出了问题，我们里面也出了问题。",
        scripture:
          `${bible("Romans 3:23 CUV")}… ${bible("Romans 6:23 CUV | 因为罪的工价乃是死")}`,
        reference: "罗马书 3:23;6:23 (CUV)",
        body: "从起初，人类就选择活得好像自己是神，而不去信靠祂。圣经把这称为罪。罪不只是不好的行为，更是一段破裂的关系。罪使我们与神隔绝，破坏我们彼此之间的相交，最终带来死亡。我们无法靠更加努力或更热心宗教来修补它。我们需要被拯救。",
        echoes: ["创世记 3:1–13", "以赛亚书 59:1–2", "以弗所书 2:1–3"],
      },
      {
        number: "03",
        title: "耶稣",
        subtitle: "祂来到世上，受死又复活，祂是主。",
        scripture:
          bible("1 Corinthians 15:3-5 CUV"),
        reference: "哥林多前书 15:3–5 (CUV)",
        body: "神没有任凭我们留在罪中。神永恒的儿子成了人，就是拿撒勒人耶稣。祂活出了我们本该活出的生命，又在罗马人的十字架上代替我们、为我们的罪而死。祂被埋葬，第三天从死里复活，连死亡也被祂胜过了。如今祂是万王之王，有一天祂还要再来。这就是唯一的福音，除此以外，再没有别的福音。",
        echoes: ["约翰福音 1:14;3:16", "罗马书 5:6–8", "彼得前书 3:18"],
      },
      {
        number: "04",
        title: "你的回应",
        subtitle: "转离罪，信靠耶稣，跟随祂，并归入祂的子民。",
        scripture:
          bible("Romans 10:9 CUV"),
        reference: "罗马书 10:9 (CUV)",
        body: "福音需要你作出回应：转离罪，信靠耶稣，领受祂的圣灵，受洗，跟随祂，并归入祂的子民，也就是教会。这不是一次性的决定，而是一生的事；从你向祂说“愿意”的那一刻起，它就开始了。",
        echoes: ["马可福音 1:14–15", "使徒行传 2:38–39", "约翰福音 1:12–13"],
      },
    ],
    prayer: {
      eyebrow: "回应的祷告",
      heading: "现在就和耶稣说话。",
      intro:
        "如果你从未向耶稣说过“愿意”，或者今天想再说一次，可以用下面这些简单的话来祷告。这些话本身没有什么魔力，耶稣听的是话语背后的心。",
      body: `耶稣，
我一直为自己而活。
我犯了罪，我无法拯救自己。
我相信祢为我而死，又复活了。
今天我转离我的罪，转向祢。
求祢作我的主。作我的救主。作我的朋友。
差遣祢的圣灵。使我成为新人。
我现在属于祢。引领我，我必跟随。
阿们。`,
    },
    next: {
      heading: "如果你做了这个祷告，或者想要这样祷告，这一周可以做下面四件事。",
      steps: [
        { title: "今天就告诉一个人", body: "告诉一位基督徒朋友，你已经向耶稣说了“愿意”。如果你还不认识基督徒，就写信给附近的一位牧者。基督徒的生活不是一个人过的。" },
        { title: "打开圣经", body: "从约翰福音开始。我们已经为你准备好一个 30 天的计划。每天读一章，让耶稣亲自向你介绍祂自己。" },
        { title: "找一间本地教会", body: "洗礼、圣餐，以及与神的子民一同生活，都是在本地教会里发生的。我们可以帮你找到一间教会，并当面认识一位牧者。" },
        { title: "开始祷告", body: "像对父亲说话那样和神说话，因为祂正是你的天父。用主祷文作为引导，我们准备的逐句默想会帮助你开始。" },
      ],
    },
    cta: {
      readJohn: "开始约翰福音 30 天计划",
      learnPray: "学习祷告",
      findChurch: "寻找本地教会",
    },
  },
};

export const localeOrder: LocaleCode[] = ["en", "es", "pt", "fr", "sw", "hi", "ar", "zh"];
