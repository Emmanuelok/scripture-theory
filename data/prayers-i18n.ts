import type { LocaleCode } from "@/data/gospel-i18n";

export type PrayerLocale = {
  pageEyebrow: string;
  pageTitle: string;
  pageIntro: string;
  modes: { lords: string; acts: string; world: string };
  lords: {
    headingScripture: string;
    headingScriptureRef: string;
    headingTagline: string;
    prayNowLabel: string;
    lines: { phrase: string; meditation: string; prompt: string }[];
  };
  acts: {
    intro: string;
    movements: {
      letter: string;
      word: string;
      body: string;
      scripture: string;
      reference: string;
    }[];
  };
  closing: {
    quote: string;
    ref: string;
  };
};

const en: PrayerLocale = {
  pageEyebrow: "Pray",
  pageTitle: "Talk to the Father, the way Jesus taught.",
  pageIntro:
    "You do not need a special voice, a special place, or fancy words. You need a Father, and you have one. Here you can walk through the prayer Jesus gave us, pray with a simple ancient pattern, or pray for a different region of the world each day.",
  modes: { lords: "The Lord's Prayer", acts: "A · C · T · S", world: "Pray for the world" },
  lords: {
    headingScripture: "\"Pray then like this...\" — Jesus",
    headingScriptureRef: "Matthew 6:9–13",
    headingTagline:
      "He did more than tell us to pray; He taught us how. Walk through it slowly, one line at a time, and let it become your own.",
    prayNowLabel: "Pray now:",
    lines: [
      { phrase: "Our Father in heaven,", meditation: "We are not orphans. The God who made the universe is your Father. Prayer begins with belonging to Him rather than with demands.", prompt: "Tell God He is your Father. Thank Him that you are not alone today." },
      { phrase: "hallowed be your name.", meditation: "His glory comes before our needs. May His name be honored in the earth, in our city, and in our own life today.", prompt: "Name one place in your life where God is not yet honored. Ask Him to be honored there." },
      { phrase: "Your kingdom come,", meditation: "We are asking for the King's rule to come into our home, our work, our nation, and our heart.", prompt: "Pray for one situation where evil seems to be winning. Ask the King to come." },
      { phrase: "your will be done, on earth as it is in heaven.", meditation: "Heaven is where God's will is done freely and joyfully. We are praying that earth would look more like heaven today.", prompt: "Surrender one thing you have been trying to control. Say: Your will, not mine." },
      { phrase: "Give us this day our daily bread.", meditation: "We ask for today's bread, not next year's. Trust is rebuilt one day at a time.", prompt: "Ask the Father for what you actually need today, whether that is food, work, wisdom, courage, or joy." },
      { phrase: "And forgive us our debts,", meditation: "Bring your sins into the light. He already knows them; He longs to forgive them.", prompt: "Name your sins to God specifically. Receive His mercy through Jesus." },
      { phrase: "as we also have forgiven our debtors.", meditation: "Forgiveness is the air the forgiven breathe. Refusing to forgive blocks our own lungs.", prompt: "Who do you need to forgive today? Begin, even if it is only a single sentence." },
      { phrase: "And lead us not into temptation,", meditation: "We are weak, and we need a Father who steers us away from the places where we fall.", prompt: "Name one temptation you face this week. Ask the Father to lead you around it." },
      { phrase: "but deliver us from evil.", meditation: "There is a real enemy. We are not strong enough on our own, and we don't have to be.", prompt: "Ask Jesus, the Stronger One, for deliverance in the places where you have felt powerless." },
      { phrase: "For yours is the kingdom and the power and the glory, forever. Amen.", meditation: "We end where we began, with Him. The kingdom, the power, and the glory are not ours, and that is good news.", prompt: "Close in praise. Tell Him He is enough." },
    ],
  },
  acts: {
    intro:
      "This simple, ancient pattern helps anyone give their prayer some shape: Adoration, Confession, Thanksgiving, and Supplication.",
    movements: [
      { letter: "A", word: "Adoration", body: "Begin by telling God who He is and praising Him for it. Thanking Him for what He has done for you comes later.", scripture: "Holy, holy, holy is the Lord of hosts; the whole earth is full of his glory!", reference: "Isaiah 6:3" },
      { letter: "C", word: "Confession", body: "Name your sins, and be specific. He is faithful and just to forgive. That comes from His character, not from anything you have achieved.", scripture: "If we confess our sins, he is faithful and just to forgive us our sins and to cleanse us from all unrighteousness.", reference: "1 John 1:9" },
      { letter: "T", word: "Thanksgiving", body: "Now count the gifts: today's, this week's, and this season's. Gratitude reorders the soul.", scripture: "Give thanks in all circumstances; for this is the will of God in Christ Jesus for you.", reference: "1 Thessalonians 5:18" },
      { letter: "S", word: "Supplication", body: "Now ask for yourself, for your people, and for the nations. The Father invites your requests.", scripture: "Do not be anxious about anything, but in everything by prayer and supplication with thanksgiving let your requests be made known to God.", reference: "Philippians 4:6" },
    ],
  },
  closing: { quote: "Lord, teach us to pray.", ref: "Luke 11:1" },
};

const es: PrayerLocale = {
  pageEyebrow: "Orar",
  pageTitle: "Habla con el Padre, como Jesús nos enseñó.",
  pageIntro:
    "No necesitas una voz especial, un lugar especial ni palabras rebuscadas. Necesitas un Padre, y lo tienes. Aquí puedes recorrer la oración que Jesús nos dio, orar siguiendo un modelo antiguo y sencillo o interceder cada día por una región distinta del mundo.",
  modes: { lords: "El Padrenuestro", acts: "A · C · A · S", world: "Ora por el mundo" },
  lords: {
    headingScripture: "\"Oren así...\" — Jesús",
    headingScriptureRef: "Mateo 6:9–13",
    headingTagline:
      "Él hizo más que pedirnos que oráramos: nos enseñó a hacerlo. Recórrela despacio, línea a línea, y deja que llegue a ser tuya.",
    prayNowLabel: "Ora ahora:",
    lines: [
      { phrase: "Padre nuestro que estás en los cielos,", meditation: "No somos huérfanos. El Dios que hizo el universo es tu Padre. La oración empieza por pertenecerle, no por exigirle.", prompt: "Dile a Dios que Él es tu Padre. Dale gracias porque hoy no estás solo." },
      { phrase: "santificado sea tu nombre.", meditation: "Su gloria va antes que nuestras necesidades. Que Su nombre sea honrado en la tierra, en nuestra ciudad y hoy en nuestra propia vida.", prompt: "Piensa en un área de tu vida donde Dios aún no es honrado. Pídele que lo sea allí." },
      { phrase: "Venga tu reino,", meditation: "Pedimos que el reinado del Rey llegue a nuestro hogar, a nuestro trabajo, a nuestra nación y a nuestro corazón.", prompt: "Ora por una situación en la que el mal parece estar ganando. Pide que venga el Rey." },
      { phrase: "hágase tu voluntad, en la tierra como en el cielo.", meditation: "El cielo es el lugar donde la voluntad de Dios se hace con libertad y gozo. Oramos para que hoy la tierra se parezca más al cielo.", prompt: "Entrega a Dios algo que has intentado controlar. Dile: Tu voluntad, no la mía." },
      { phrase: "Danos hoy nuestro pan de cada día.", meditation: "Pedimos el pan de hoy, no el del año que viene. La confianza se reconstruye día a día.", prompt: "Pide al Padre lo que de verdad necesitas hoy, ya sea comida, trabajo, sabiduría, valor o gozo." },
      { phrase: "Y perdona nuestras deudas,", meditation: "Saca tus pecados a la luz. Él ya los conoce y anhela perdonarlos.", prompt: "Confiesa a Dios tus pecados de forma concreta. Recibe Su misericordia por medio de Jesús." },
      { phrase: "como también nosotros perdonamos a nuestros deudores.", meditation: "El perdón es el aire que respiran los perdonados. Negarnos a perdonar nos asfixia a nosotros mismos.", prompt: "¿A quién necesitas perdonar hoy? Empieza, aunque sea con una sola frase." },
      { phrase: "Y no nos metas en tentación,", meditation: "Somos débiles y necesitamos un Padre que nos aparte de los lugares donde caemos.", prompt: "Piensa en una tentación que enfrentas esta semana. Pídele al Padre que te lleve lejos de ella." },
      { phrase: "mas líbranos del mal.", meditation: "Hay un enemigo real. No somos lo bastante fuertes por nosotros mismos, y no tenemos por qué serlo.", prompt: "Pídele a Jesús, el Más Fuerte, que te libre allí donde te has sentido impotente." },
      { phrase: "Porque tuyo es el reino, el poder y la gloria, por los siglos. Amén.", meditation: "Terminamos donde empezamos, con Él. El reino, el poder y la gloria no son nuestros, y esa es una buena noticia.", prompt: "Termina alabándolo. Dile que Él te basta." },
    ],
  },
  acts: {
    intro:
      "Este modelo antiguo y sencillo ayuda a cualquiera a dar forma a su oración: Adoración, Confesión, Acción de gracias y Súplica.",
    movements: [
      { letter: "A", word: "Adoración", body: "Comienza diciéndole a Dios quién es Él y alabándolo por ello. Darle gracias por lo que ha hecho por ti viene después.", scripture: "Santo, santo, santo, Jehová de los ejércitos; toda la tierra está llena de su gloria.", reference: "Isaías 6:3" },
      { letter: "C", word: "Confesión", body: "Llama a tus pecados por su nombre y sé concreto. Él es fiel y justo para perdonar. Eso nace de Su carácter, no de algo que tú hayas logrado.", scripture: "Si confesamos nuestros pecados, él es fiel y justo para perdonar nuestros pecados, y limpiarnos de toda maldad.", reference: "1 Juan 1:9" },
      { letter: "A", word: "Acción de gracias", body: "Ahora cuenta tus bendiciones: las de hoy, las de esta semana y las de esta etapa de tu vida. La gratitud pone en orden el alma.", scripture: "Dad gracias en todo, porque ésta es la voluntad de Dios para con vosotros en Cristo Jesús.", reference: "1 Tesalonicenses 5:18" },
      { letter: "S", word: "Súplica", body: "Ahora pide por ti, por los tuyos y por las naciones. El Padre te invita a presentarle tus peticiones.", scripture: "Por nada estéis afanosos, sino sean conocidas vuestras peticiones delante de Dios en toda oración y ruego, con acción de gracias.", reference: "Filipenses 4:6" },
    ],
  },
  closing: { quote: "Señor, enséñanos a orar.", ref: "Lucas 11:1" },
};

const pt: PrayerLocale = {
  pageEyebrow: "Orar",
  pageTitle: "Fale com o Pai, do jeito que Jesus ensinou.",
  pageIntro:
    "Você não precisa de uma voz especial, de um lugar especial nem de palavras rebuscadas. Você precisa de um Pai, e você tem um. Aqui você pode acompanhar passo a passo a oração que Jesus nos deu, orar com um modelo antigo e simples ou orar por uma região diferente do mundo a cada dia.",
  modes: { lords: "Pai-Nosso", acts: "A · C · A · S", world: "Ore pelo mundo" },
  lords: {
    headingScripture: "\"Orai assim...\" — Jesus",
    headingScriptureRef: "Mateus 6:9–13",
    headingTagline:
      "Ele fez mais do que nos dizer para orar; Ele nos ensinou como. Vá devagar, uma linha de cada vez, e deixe que essa oração se torne sua.",
    prayNowLabel: "Ore agora:",
    lines: [
      { phrase: "Pai nosso, que estás nos céus,", meditation: "Não somos órfãos. O Deus que fez o universo é o seu Pai. Começamos a oração sabendo que pertencemos a Ele, e não fazendo exigências.", prompt: "Diga a Deus que Ele é o seu Pai. Agradeça a Ele porque hoje você não está sozinho." },
      { phrase: "santificado seja o teu nome.", meditation: "A Sua glória vem antes das nossas necessidades. Que o Seu nome seja honrado na terra, na nossa cidade e na nossa própria vida hoje.", prompt: "Pense em uma área da sua vida em que Deus ainda não é honrado. Peça que Ele seja honrado ali." },
      { phrase: "Venha o teu reino,", meditation: "Estamos pedindo que o governo do Rei chegue ao nosso lar, ao nosso trabalho, à nossa nação e ao nosso coração.", prompt: "Ore por uma situação em que o mal parece estar vencendo. Peça que o Rei venha." },
      { phrase: "seja feita a tua vontade, assim na terra como no céu.", meditation: "O céu é onde a vontade de Deus é feita com liberdade e alegria. Estamos orando para que a terra se pareça mais com o céu hoje.", prompt: "Entregue a Deus algo que você vem tentando controlar. Diga: a Tua vontade, não a minha." },
      { phrase: "O pão nosso de cada dia nos dá hoje.", meditation: "Pedimos o pão de hoje, não o do próximo ano. A confiança é reconstruída um dia de cada vez.", prompt: "Peça ao Pai aquilo de que você realmente precisa hoje, seja comida, trabalho, sabedoria, coragem ou alegria." },
      { phrase: "E perdoa-nos as nossas dívidas,", meditation: "Traga os seus pecados à luz. Ele já os conhece; Ele anseia perdoá-los.", prompt: "Confesse a Deus os seus pecados de forma específica. Receba a Sua misericórdia por meio de Jesus." },
      { phrase: "assim como nós perdoamos aos nossos devedores.", meditation: "O perdão é o ar que os perdoados respiram. Recusar-se a perdoar entope os nossos próprios pulmões.", prompt: "A quem você precisa perdoar hoje? Comece, mesmo que seja com uma única frase." },
      { phrase: "E não nos induzas à tentação,", meditation: "Somos fracos e precisamos de um Pai que nos afaste dos lugares onde caímos.", prompt: "Identifique uma tentação que você está enfrentando nesta semana. Peça ao Pai que leve você por outro caminho." },
      { phrase: "mas livra-nos do mal.", meditation: "Há um inimigo real. Não somos fortes o bastante sozinhos, e não precisamos ser.", prompt: "Peça a Jesus, o Mais Forte, livramento naquilo em que você tem se sentido sem forças." },
      { phrase: "Porque teu é o reino, o poder e a glória, para sempre. Amém.", meditation: "Terminamos onde começamos, com Ele. O reino, o poder e a glória não são nossos, e isso é uma boa notícia.", prompt: "Termine com louvor. Diga a Ele que Ele basta." },
    ],
  },
  acts: {
    intro:
      "Este modelo antigo e simples ajuda qualquer pessoa a dar forma à sua oração: Adoração, Confissão, Ação de graças e Súplica.",
    movements: [
      { letter: "A", word: "Adoração", body: "Comece dizendo a Deus quem Ele é e louvando-O por isso. Agradecer pelo que Ele fez por você vem depois.", scripture: "Santo, santo, santo é o Senhor dos exércitos; toda a terra está cheia da sua glória.", reference: "Isaías 6:3" },
      { letter: "C", word: "Confissão", body: "Chame os seus pecados pelo nome e seja específico. Ele é fiel e justo para perdoar. Isso vem do caráter Dele, e não de algo que você tenha conquistado.", scripture: "Se confessarmos os nossos pecados, ele é fiel e justo para nos perdoar os pecados e nos purificar de toda injustiça.", reference: "1 João 1:9" },
      { letter: "A", word: "Ação de graças", body: "Agora conte as dádivas: as de hoje, as desta semana e as desta fase da vida. A gratidão põe a alma em ordem.", scripture: "Em tudo dai graças, porque esta é a vontade de Deus em Cristo Jesus para convosco.", reference: "1 Tessalonicenses 5:18" },
      { letter: "S", word: "Súplica", body: "Agora peça por você, pelo seu povo e pelas nações. O Pai convida você a pedir.", scripture: "Não andeis ansiosos por coisa alguma; antes em tudo sejam os vossos pedidos conhecidos diante de Deus pela oração e súplica com ações de graças.", reference: "Filipenses 4:6" },
    ],
  },
  closing: { quote: "Senhor, ensina-nos a orar.", ref: "Lucas 11:1" },
};

const fr: PrayerLocale = {
  pageEyebrow: "Prier",
  pageTitle: "Parle au Père, comme Jésus l'a enseigné.",
  pageIntro:
    "Tu n'as pas besoin d'une voix particulière, d'un lieu particulier ni de belles formules. Tu as besoin d'un Père, et tu en as un. Ici, tu peux parcourir la prière que Jésus nous a donnée, prier à l'aide d'un modèle ancien et simple, ou prier chaque jour pour une région différente du monde.",
  modes: { lords: "Le Notre Père", acts: "A · C · R · S", world: "Prier pour le monde" },
  lords: {
    headingScripture: "« Voici donc comment vous devez prier... » — Jésus",
    headingScriptureRef: "Matthieu 6:9–13",
    headingTagline:
      "Il ne s'est pas contenté de nous dire de prier : Il nous a appris à le faire. Parcours cette prière lentement, ligne après ligne, et laisse-la devenir la tienne.",
    prayNowLabel: "Prie maintenant :",
    lines: [
      { phrase: "Notre Père qui es aux cieux,", meditation: "Nous ne sommes pas orphelins. Le Dieu qui a fait l'univers est ton Père. Prier, c'est d'abord Lui appartenir, avant de Lui réclamer quoi que ce soit.", prompt: "Dis à Dieu qu'Il est ton Père. Remercie-Le : aujourd'hui, tu n'es pas seul." },
      { phrase: "que ton nom soit sanctifié.", meditation: "Sa gloire passe avant nos besoins. Que Son nom soit honoré sur la terre, dans notre ville et dans notre propre vie aujourd'hui.", prompt: "Nomme un domaine de ta vie où Dieu n'est pas encore honoré. Demande qu'Il y soit honoré." },
      { phrase: "Que ton règne vienne,", meditation: "Nous demandons que le règne du Roi vienne dans notre foyer, notre travail, notre nation et notre cœur.", prompt: "Prie pour une situation où le mal semble l'emporter. Demande au Roi de venir." },
      { phrase: "que ta volonté soit faite sur la terre comme au ciel.", meditation: "Le ciel est le lieu où la volonté de Dieu s'accomplit librement et joyeusement. Nous prions pour que la terre ressemble un peu plus au ciel aujourd'hui.", prompt: "Abandonne-Lui une chose que tu essaies de maîtriser. Dis-Lui : « Ta volonté, pas la mienne. »" },
      { phrase: "Donne-nous aujourd'hui notre pain de ce jour.", meditation: "Nous demandons le pain d'aujourd'hui, pas celui de l'an prochain. La confiance se reconstruit jour après jour.", prompt: "Demande au Père ce dont tu as vraiment besoin aujourd'hui, que ce soit de la nourriture, du travail, de la sagesse, du courage ou de la joie." },
      { phrase: "Pardonne-nous nos offenses,", meditation: "Apporte tes péchés à la lumière. Il les connaît déjà, et Il ne demande qu'à les pardonner.", prompt: "Confesse tes péchés à Dieu en les nommant précisément. Reçois Sa miséricorde par Jésus." },
      { phrase: "comme nous pardonnons aussi à ceux qui nous ont offensés.", meditation: "Le pardon est l'air que respirent ceux qui ont été pardonnés. Refuser de pardonner, c'est s'obstruer soi-même les poumons.", prompt: "À qui dois-tu pardonner aujourd'hui ? Commence, ne serait-ce que par une seule phrase." },
      { phrase: "Ne nous induis pas en tentation,", meditation: "Nous sommes faibles, et nous avons besoin d'un Père qui nous éloigne des lieux où nous tombons.", prompt: "Nomme une tentation à laquelle tu fais face cette semaine. Demande au Père de te conduire loin d'elle." },
      { phrase: "mais délivre-nous du mal.", meditation: "Il y a un véritable ennemi. Nous ne sommes pas assez forts par nous-mêmes, et nous n'avons pas à l'être.", prompt: "Demande à Jésus, le Plus Fort, de te délivrer là où tu t'es senti impuissant." },
      { phrase: "Car c'est à toi qu'appartiennent le règne, la puissance et la gloire, à jamais. Amen.", meditation: "Nous finissons là où nous avons commencé : avec Lui. Le règne, la puissance et la gloire ne sont pas à nous, et c'est une bonne nouvelle.", prompt: "Termine par la louange. Dis-Lui qu'Il te suffit." },
    ],
  },
  acts: {
    intro:
      "Ce modèle ancien et simple aide chacun à donner forme à sa prière : Adoration, Confession, Reconnaissance et Supplication.",
    movements: [
      { letter: "A", word: "Adoration", body: "Commence par dire à Dieu qui Il est, et loue-Le pour cela. Tu Le remercieras ensuite pour ce qu'Il a fait pour toi.", scripture: "Saint, saint, saint est l'Éternel des armées ! toute la terre est pleine de sa gloire !", reference: "Ésaïe 6:3" },
      { letter: "C", word: "Confession", body: "Nomme tes péchés, et sois précis. Il est fidèle et juste pour pardonner. Cela tient à Son caractère, et non à un quelconque mérite de ta part.", scripture: "Si nous confessons nos péchés, il est fidèle et juste pour nous les pardonner, et pour nous purifier de toute iniquité.", reference: "1 Jean 1:9" },
      { letter: "R", word: "Reconnaissance", body: "Compte maintenant les bienfaits reçus : ceux d'aujourd'hui, de cette semaine et de cette saison. La reconnaissance remet de l'ordre dans l'âme.", scripture: "Rendez grâces en toutes choses, car c'est à votre égard la volonté de Dieu en Jésus-Christ.", reference: "1 Thessaloniciens 5:18" },
      { letter: "S", word: "Supplication", body: "Maintenant, présente tes demandes pour toi-même, pour les tiens et pour les nations. Le Père t'y invite.", scripture: "Ne vous inquiétez de rien ; mais en toute chose faites connaître vos besoins à Dieu par des prières et des supplications, avec des actions de grâces.", reference: "Philippiens 4:6" },
    ],
  },
  closing: { quote: "Seigneur, enseigne-nous à prier.", ref: "Luc 11:1" },
};

const sw: PrayerLocale = {
  pageEyebrow: "Omba",
  pageTitle: "Zungumza na Baba, kama Yesu alivyofundisha.",
  pageIntro:
    "Huhitaji sauti maalum, mahali maalum, wala maneno ya kifasaha. Unahitaji Baba, na unaye. Hapa unaweza kupitia sala ambayo Yesu alitupa, kuomba kwa kufuata mpangilio rahisi wa kale, au kuombea eneo tofauti la dunia kila siku.",
  modes: { lords: "Sala ya Bwana", acts: "A · K · S · M", world: "Iombee dunia" },
  lords: {
    headingScripture: "\"Basi ninyi salini hivi...\" — Yesu",
    headingScriptureRef: "Mathayo 6:9–13",
    headingTagline:
      "Hakutuambia tu tuombe, bali alitufundisha jinsi ya kuomba. Ipitie polepole, mstari mmoja baada ya mwingine, na uifanye kuwa sala yako mwenyewe.",
    prayNowLabel: "Omba sasa:",
    lines: [
      { phrase: "Baba yetu uliye mbinguni,", meditation: "Sisi si yatima. Mungu aliyeumba ulimwengu ni Baba yako. Maombi huanza kwa kutambua kwamba sisi ni wake, si kwa kuleta madai.", prompt: "Mwambie Mungu kwamba Yeye ni Baba yako. Mshukuru kwa kuwa leo hauko peke yako." },
      { phrase: "jina lako litukuzwe.", meditation: "Utukufu wake hutangulia mahitaji yetu. Jina lake litukuzwe duniani, katika mji wetu, na katika maisha yetu leo.", prompt: "Taja sehemu moja ya maisha yako ambapo Mungu bado hajatukuzwa. Mwombe atukuzwe huko." },
      { phrase: "Ufalme wako uje,", meditation: "Tunaomba utawala wa Mfalme uje nyumbani kwetu, kazini kwetu, katika taifa letu na mioyoni mwetu.", prompt: "Ombea hali moja ambapo uovu unaonekana kushinda. Mwombe Mfalme aje." },
      { phrase: "mapenzi yako yatimizwe, hapa duniani kama huko mbinguni.", meditation: "Mbinguni ndiko mapenzi ya Mungu yanakotimizwa kwa hiari na kwa furaha. Tunaomba kwamba leo dunia ifanane zaidi na mbinguni.", prompt: "Achilia jambo moja ambalo umekuwa ukijaribu kulidhibiti. Sema: Mapenzi yako, si yangu." },
      { phrase: "Utupe leo riziki yetu ya kila siku.", meditation: "Tunaomba mkate wa leo, si wa mwaka ujao. Imani yetu kwake hujengwa upya siku moja baada ya nyingine.", prompt: "Mwombe Baba kile unachohitaji kweli leo, iwe ni chakula, kazi, hekima, ujasiri au furaha." },
      { phrase: "Utusamehe deni zetu,", meditation: "Leta dhambi zako nuruni. Tayari anazijua, na anatamani kuzisamehe.", prompt: "Mtajie Mungu dhambi zako waziwazi. Pokea rehema yake kwa njia ya Yesu." },
      { phrase: "kama sisi tunavyowasamehe wadeni wetu.", meditation: "Msamaha ni hewa wanayoivuta wale waliosamehewa. Kukataa kusamehe ni kuziba mapafu yetu wenyewe.", prompt: "Ni nani unayehitaji kumsamehe leo? Anza, hata kama ni kwa sentensi moja tu." },
      { phrase: "Usitutie majaribuni,", meditation: "Sisi ni dhaifu, na tunamhitaji Baba anayetuongoza mbali na mahali tunapoanguka.", prompt: "Taja jaribu moja unalokabiliana nalo wiki hii. Mwombe Baba akuongoze mbali nalo." },
      { phrase: "lakini utuokoe na yule mwovu.", meditation: "Kuna adui halisi. Hatuna nguvu za kutosha peke yetu, na hatuhitaji kuwa nazo.", prompt: "Mwombe Yesu, Yeye aliye na nguvu zaidi, akuokoe pale ulipojiona huna nguvu." },
      { phrase: "Kwa kuwa ufalme ni wako, na nguvu, na utukufu, milele. Amina.", meditation: "Tunamalizia pale tulipoanzia, pamoja Naye. Ufalme, nguvu na utukufu si vyetu, na hiyo ni habari njema.", prompt: "Maliza kwa kumsifu. Mwambie kwamba Yeye anatosha." },
    ],
  },
  acts: {
    intro:
      "Mpangilio huu rahisi wa kale humsaidia mtu yeyote kuyapa maombi yake muundo: Abudu, Kiri, Shukuru na Maombi.",
    movements: [
      { letter: "A", word: "Abudu", body: "Anza kwa kumwambia Mungu Yeye ni nani na kumsifu kwa hilo. Kumshukuru kwa yale aliyokutendea kunakuja baadaye.", scripture: "Mtakatifu, mtakatifu, mtakatifu, Bwana wa majeshi; dunia yote imejaa utukufu wake.", reference: "Isaya 6:3" },
      { letter: "K", word: "Kiri", body: "Taja dhambi zako, tena kwa uwazi. Yeye ni mwaminifu na wa haki kusamehe. Hilo linatokana na tabia yake, wala si kutokana na jambo lolote ulilofanikisha.", scripture: "Tukiziungama dhambi zetu, Yeye ni mwaminifu na wa haki hata atuondolee dhambi zetu, na kutusafisha na udhalimu wote.", reference: "1 Yohana 1:9" },
      { letter: "S", word: "Shukuru", body: "Sasa hesabu zawadi alizokupa: za leo, za wiki hii na za kipindi hiki. Shukrani huipanga upya nafsi.", scripture: "Shukuruni kwa kila jambo; maana hayo ni mapenzi ya Mungu kwenu katika Kristo Yesu.", reference: "1 Wathesalonike 5:18" },
      { letter: "M", word: "Maombi", body: "Sasa omba kwa ajili yako, ya watu wako na ya mataifa. Baba anakukaribisha umwambie haja zako.", scripture: "Msijisumbue kwa neno lo lote; bali katika kila neno kwa kusali na kuomba pamoja na kushukuru, haja zenu na zijulikane na Mungu.", reference: "Wafilipi 4:6" },
    ],
  },
  closing: { quote: "Bwana, tufundishe kuomba.", ref: "Luka 11:1" },
};

const hi: PrayerLocale = {
  pageEyebrow: "प्रार्थना",
  pageTitle: "पिता से वैसे ही बात करें जैसे यीशु ने सिखाया।",
  pageIntro:
    "आपको किसी ख़ास आवाज़, ख़ास जगह या भारी-भरकम शब्दों की ज़रूरत नहीं है। आपको एक पिता की ज़रूरत है, और वह आपके पास है। यहाँ आप यीशु की सिखाई प्रार्थना पर एक-एक पंक्ति करके मनन कर सकते हैं, एक सरल और प्राचीन ढाँचे के सहारे प्रार्थना कर सकते हैं, या हर दिन दुनिया के किसी अलग क्षेत्र को प्रार्थना में याद कर सकते हैं।",
  modes: { lords: "प्रभु की प्रार्थना", acts: "आ · प · ध · वि", world: "संसार के लिए प्रार्थना" },
  lords: {
    headingScripture: "\"तुम इस रीति से प्रार्थना किया करो...\" — यीशु",
    headingScriptureRef: "मत्ती 6:9–13",
    headingTagline:
      "उसने हमें सिर्फ़ प्रार्थना करने को नहीं कहा, प्रार्थना करना सिखाया भी। इसमें धीरे-धीरे, एक-एक पंक्ति पर रुकते हुए आगे बढ़ें, और इसे अपनी प्रार्थना बन जाने दें।",
    prayNowLabel: "अभी प्रार्थना करें:",
    lines: [
      { phrase: "हे हमारे पिता, तू जो स्वर्ग में है,", meditation: "हम अनाथ नहीं हैं। जिस परमेश्वर ने ब्रह्मांड बनाया, वह आपका पिता है। प्रार्थना की शुरुआत माँगों से नहीं, इस बात से होती है कि हम उसके हैं।", prompt: "परमेश्वर से कहें कि वह आपका पिता है। उसे धन्यवाद दें कि आज आप अकेले नहीं हैं।" },
      { phrase: "तेरा नाम पवित्र माना जाए।", meditation: "हमारी ज़रूरतों से पहले उसकी महिमा आती है। उसका नाम पृथ्वी पर, हमारे नगर में और आज हमारे अपने जीवन में आदर पाए।", prompt: "अपने जीवन के किसी एक ऐसे हिस्से का नाम लें जहाँ अब तक परमेश्वर का आदर नहीं होता। प्रार्थना करें कि वहाँ भी उसका आदर हो।" },
      { phrase: "तेरा राज्य आए,", meditation: "हम माँग रहे हैं कि राजा का राज्य हमारे घर, हमारे काम, हमारे राष्ट्र और हमारे हृदय में आए।", prompt: "किसी ऐसी परिस्थिति के लिए प्रार्थना करें जहाँ बुराई जीतती दिख रही है। राजा से कहें कि वह वहाँ आए।" },
      { phrase: "तेरी इच्छा जैसी स्वर्ग में पूरी होती है, वैसे ही पृथ्वी पर भी हो।", meditation: "स्वर्ग वह स्थान है जहाँ परमेश्वर की इच्छा खुले मन से और आनंद के साथ पूरी होती है। हम प्रार्थना कर रहे हैं कि आज पृथ्वी भी कुछ और स्वर्ग जैसी हो जाए।", prompt: "कोई एक बात उसे सौंप दें जिसे आप अपने नियंत्रण में रखने की कोशिश करते रहे हैं। कहें: तेरी इच्छा, मेरी नहीं।" },
      { phrase: "हमारी प्रतिदिन की रोटी आज हमें दे।", meditation: "हम आज की रोटी माँगते हैं, अगले साल की नहीं। भरोसा एक-एक दिन करके फिर से बनता है।", prompt: "पिता से वह माँगें जिसकी आपको आज सचमुच ज़रूरत है, चाहे वह भोजन हो, काम, बुद्धि, साहस या आनंद।" },
      { phrase: "और जैसे हम अपने अपराधियों को क्षमा करते हैं,", meditation: "जिन्हें क्षमा मिली है, उनके लिए क्षमा ही वह हवा है जिसमें वे साँस लेते हैं। क्षमा करने से इनकार करना अपनी ही साँस रोक लेने जैसा है।", prompt: "आज आपको किसे क्षमा करना है? शुरुआत करें, चाहे वह एक ही वाक्य से क्यों न हो।" },
      { phrase: "वैसे ही तू भी हमारे अपराध हमें क्षमा कर।", meditation: "अपने पापों को उजाले में ले आएँ। वह उन्हें पहले से जानता है, और उन्हें क्षमा करने के लिए तरसता है।", prompt: "अपने पापों को नाम लेकर परमेश्वर के सामने मान लें। यीशु के द्वारा उसकी दया ग्रहण करें।" },
      { phrase: "और हमें परीक्षा में न ला,", meditation: "हम कमज़ोर हैं, और हमें ऐसे पिता की ज़रूरत है जो हमें उन जगहों से दूर ले जाए जहाँ हम गिर जाते हैं।", prompt: "इस सप्ताह आपके सामने आने वाली किसी एक परीक्षा का नाम लें। पिता से कहें कि वह आपको उससे बचाकर निकाल ले जाए।" },
      { phrase: "परन्तु बुराई से बचा।", meditation: "शत्रु सचमुच मौजूद है। हम अपने बल पर पर्याप्त बलवान नहीं हैं, और हमें ऐसा होने की ज़रूरत भी नहीं है।", prompt: "यीशु से, जो उस शत्रु से बढ़कर बलवंत है, उन बातों में छुटकारा माँगें जिनमें आपने ख़ुद को बेबस पाया है।" },
      { phrase: "क्योंकि राज्य और पराक्रम और महिमा सदा तेरे ही हैं। आमीन।", meditation: "हम वहीं समाप्त करते हैं जहाँ से शुरू किया था, उसी के साथ। राज्य, पराक्रम और महिमा हमारे नहीं हैं, और यह अच्छी ख़बर है।", prompt: "स्तुति के साथ समाप्त करें। उससे कहें कि वही आपके लिए काफ़ी है।" },
    ],
  },
  acts: {
    intro:
      "यह सरल और प्राचीन ढाँचा किसी को भी अपनी प्रार्थना को एक रूप देने में मदद करता है: आराधना, पाप-स्वीकार, धन्यवाद और विनती।",
    movements: [
      { letter: "आ", word: "आराधना", body: "शुरुआत परमेश्वर को यह बताकर करें कि वह कौन है, और इसके लिए उसकी स्तुति करें। उसने आपके लिए जो किया है, उसका धन्यवाद बाद में आता है।", scripture: "पवित्र, पवित्र, पवित्र है सेनाओं का यहोवा, सारी पृथ्वी उसकी महिमा से परिपूर्ण है।", reference: "यशायाह 6:3" },
      { letter: "प", word: "पाप-स्वीकार", body: "अपने पापों को नाम लेकर, साफ़-साफ़ मान लें। वह क्षमा करने में विश्वासयोग्य और धर्मी है। यह उसके स्वभाव से आता है, आपकी किसी उपलब्धि से नहीं।", scripture: "यदि हम अपने पापों को मान लें, तो वह हमारे पापों को क्षमा करने और हमें सब अधर्म से शुद्ध करने में विश्वासयोग्य और धर्मी है।", reference: "1 यूहन्ना 1:9" },
      { letter: "ध", word: "धन्यवाद", body: "अब उसके दिए उपहार गिनें: आज के, इस सप्ताह के और जीवन के इस दौर के। कृतज्ञता आत्मा को फिर से सही क्रम में ले आती है।", scripture: "हर बात में धन्यवाद करो; क्योंकि तुम्हारे लिये मसीह यीशु में परमेश्वर की यही इच्छा है।", reference: "1 थिस्सलुनीकियों 5:18" },
      { letter: "वि", word: "विनती", body: "अब अपने लिए, अपने लोगों के लिए और राष्ट्रों के लिए माँगें। पिता चाहता है कि आप उससे माँगें।", scripture: "किसी भी बात की चिन्ता मत करो: परन्तु हर एक बात में तुम्हारे निवेदन, प्रार्थना और बिनती के द्वारा धन्यवाद के साथ परमेश्वर के सम्मुख उपस्थित किए जाएँ।", reference: "फिलिप्पियों 4:6" },
    ],
  },
  closing: { quote: "हे प्रभु, हमें प्रार्थना करना सिखा।", ref: "लूका 11:1" },
};

const ar: PrayerLocale = {
  pageEyebrow: "الصلاة",
  pageTitle: "تحدَّث إلى الآب كما علَّمنا يسوع.",
  pageIntro:
    "لست بحاجة إلى صوت خاص أو مكان خاص أو كلمات منمَّقة. ما تحتاج إليه هو آب، ولك آب. هنا يمكنك أن تتأمل خطوة خطوة في الصلاة التي أعطانا إياها يسوع، أو أن تصلي متّبعًا نمطًا قديمًا بسيطًا، أو أن تصلي كل يوم من أجل منطقة مختلفة من العالم.",
  modes: { lords: "الصلاة الربية", acts: "س · ا · ش · ط", world: "الصلاة لأجل العالم" },
  lords: {
    headingScripture: "«فصلوا أنتم هكذا...» — يسوع",
    headingScriptureRef: "متى ٦:٩–١٣",
    headingTagline:
      "لم يكتفِ يسوع بأن يطلب منا أن نصلي، بل علَّمنا كيف نصلي. تمهَّل فيها سطرًا بعد سطر، ودعها تصير صلاتك أنت.",
    prayNowLabel: "صلِّ الآن:",
    lines: [
      { phrase: "أبانا الذي في السماوات،", meditation: "لسنا أيتامًا. الإله الذي صنع الكون هو أبوك. والصلاة تبدأ بالانتماء إليه، لا بالمطالب.", prompt: "قل لله إنه أبوك. اشكره لأنك لست وحدك اليوم." },
      { phrase: "ليتقدَّس اسمك.", meditation: "مجده يأتي قبل احتياجاتنا. ليتمجَّد اسمه في الأرض، وفي مدينتنا، وفي حياتنا نحن اليوم.", prompt: "اذكر جانبًا من حياتك لا يُكرَّم فيه الله بعد، واطلب منه أن يُكرَّم فيه." },
      { phrase: "ليأتِ ملكوتك،", meditation: "نحن نطلب أن يمتد مُلك الملك إلى بيتنا وعملنا وأمتنا وقلبنا.", prompt: "صلِّ من أجل موقف يبدو فيه أن الشر ينتصر، واطلب من الملك أن يأتي." },
      { phrase: "لتكن مشيئتك كما في السماء كذلك على الأرض.", meditation: "في السماء تُعمَل مشيئة الله بحرية وفرح، ونحن نصلي أن تصير الأرض اليوم أشبه بالسماء.", prompt: "سلِّم لله أمرًا كنت تحاول أن تسيطر عليه، وقل: مشيئتك أنت، لا مشيئتي." },
      { phrase: "خبزنا كفافنا أعطنا اليوم.", meditation: "نطلب خبز اليوم، لا خبز السنة القادمة. والثقة تُبنى من جديد يومًا بعد يوم.", prompt: "اطلب من الآب ما تحتاج إليه فعلًا اليوم، سواء كان طعامًا أو عملًا أو حكمة أو شجاعة أو فرحًا." },
      { phrase: "واغفر لنا ذنوبنا،", meditation: "أخرِج خطاياك إلى النور. فهو يعرفها من قبل، ويتوق إلى أن يغفرها.", prompt: "اذكر خطاياك أمام الله واحدة واحدة، واقبل رحمته في يسوع." },
      { phrase: "كما نغفر نحن أيضًا للمذنبين إلينا.", meditation: "الغفران هو الهواء الذي يتنفسه المغفور لهم، وحين نرفض أن نغفر نسدُّ رئاتنا نحن.", prompt: "من تحتاج أن تغفر له اليوم؟ ابدأ، ولو بجملة واحدة." },
      { phrase: "ولا تُدخلنا في تجربة،", meditation: "نحن ضعفاء، ونحتاج إلى آب يُبعدنا عن الأماكن التي نسقط فيها.", prompt: "اذكر تجربة تواجهها هذا الأسبوع. اطلب من الآب أن يقودك بعيدًا عنها." },
      { phrase: "لكن نجِّنا من الشرير.", meditation: "هناك عدوٌّ حقيقي. لسنا أقوياء بما يكفي وحدنا، ولا حاجة بنا إلى أن نكون كذلك.", prompt: "اطلب من يسوع، الأقوى، أن ينجيك في المواضع التي شعرت فيها بالعجز." },
      { phrase: "لأن لك الملك والقوة والمجد، إلى الأبد. آمين.", meditation: "نختم حيث بدأنا، معه هو. فالملك والقوة والمجد ليست لنا، وهذا خبر سار.", prompt: "اختم بالتسبيح. قل له إنه يكفيك." },
    ],
  },
  acts: {
    intro:
      "هذا النمط القديم البسيط يساعد أي إنسان على أن يعطي صلاته شكلًا واضحًا: السجود، والاعتراف، والشكر، والطلب.",
    movements: [
      { letter: "س", word: "السجود", body: "ابدأ بأن تقول لله من هو، وسبِّحه على ذلك. أما شكره على ما صنعه لك فيأتي لاحقًا.", scripture: "قدوس، قدوس، قدوس رب الجنود، مجده ملء كل الأرض.", reference: "إشعياء ٦:٣" },
      { letter: "ا", word: "الاعتراف", body: "اذكر خطاياك بالتحديد. هو أمين وعادل ليغفر، وهذا نابع من طبيعته هو، لا من أي شيء أنجزته أنت.", scripture: "إن اعترفنا بخطايانا فهو أمين وعادل، حتى يغفر لنا خطايانا ويطهرنا من كل إثم.", reference: "١ يوحنا ١:٩" },
      { letter: "ش", word: "الشكر", body: "والآن عُدَّ العطايا التي نلتها اليوم، وفي هذا الأسبوع، وفي هذه المرحلة من حياتك. فالشكر يعيد ترتيب النفس.", scripture: "اشكروا في كل شيء، لأن هذه هي مشيئة الله في المسيح يسوع من جهتكم.", reference: "١ تسالونيكي ٥:١٨" },
      { letter: "ط", word: "الطلب", body: "والآن اطلب لنفسك ولشعبك وللأمم، فالآب يدعوك إلى أن تقدِّم إليه طلباتك.", scripture: "لا تهتموا بشيء، بل في كل شيء بالصلاة والدعاء مع الشكر، لتُعلَم طلباتكم لدى الله.", reference: "فيلبي ٤:٦" },
    ],
  },
  closing: { quote: "يا رب، علِّمنا أن نصلي.", ref: "لوقا ١١:١" },
};

const zh: PrayerLocale = {
  pageEyebrow: "祷告",
  pageTitle: "照着耶稣所教导的，与天父说话。",
  pageIntro:
    "你不需要特别的声音、特别的地方，也不需要华丽的辞藻。你需要的是一位父亲，而你已经有了。在这里，你可以逐句走过耶稣赐给我们的祷告，用一个简单而古老的模式来祷告，或者每天为世界上一个不同的地区祷告。",
  modes: { lords: "主祷文", acts: "敬 · 认 · 谢 · 求", world: "为世界祷告" },
  lords: {
    headingScripture: "「所以,你们祷告要这样说……」 —— 耶稣",
    headingScriptureRef: "马太福音 6:9–13",
    headingTagline:
      "祂不只吩咐我们祷告，还教导我们怎样祷告。慢慢地、一句一句地走过这篇祷文，让它成为你自己的祷告。",
    prayNowLabel: "现在就祷告：",
    lines: [
      { phrase: "我们在天上的父,", meditation: "我们不是孤儿。创造宇宙的神就是你的天父。祷告的起点是归属于祂，而不是向祂索取。", prompt: "告诉神，祂是你的天父。感谢祂，今天你并不孤单。" },
      { phrase: "愿人都尊你的名为圣。", meditation: "祂的荣耀先于我们的需要。愿祂的名在全地、在我们的城市、也在我们今天的生命中被尊为圣。", prompt: "说出你生活中还没有尊崇神的一个方面，求祂在那里得着尊崇。" },
      { phrase: "愿你的国降临,", meditation: "我们是在求王的治理临到我们的家庭、工作和国家，也临到我们的心。", prompt: "为一个邪恶似乎占了上风的处境祷告，求王降临。" },
      { phrase: "愿你的旨意行在地上,如同行在天上。", meditation: "在天上，神的旨意被甘心乐意地遵行。我们祷告，愿今天的地上更像天上。", prompt: "把一件你一直想掌控的事交托给神。对祂说：“愿祢的旨意成就，不要照我的意思。”" },
      { phrase: "我们日用的饮食,今日赐给我们。", meditation: "我们求的是今天的饮食，不是明年的。信靠是一天一天重新建立起来的。", prompt: "向天父求你今天真正需要的，无论是食物、工作、智慧、勇气还是喜乐。" },
      { phrase: "免我们的债,", meditation: "把你的罪带到光中。祂早已知道，也渴望赦免。", prompt: "向神具体地说出你的罪，借着耶稣领受祂的怜悯。" },
      { phrase: "如同我们免了人的债。", meditation: "饶恕是蒙了赦免的人所呼吸的空气。不肯饶恕人，就是堵住自己的肺。", prompt: "今天你需要饶恕谁？开始吧，哪怕只是一句话。" },
      { phrase: "不叫我们遇见试探,", meditation: "我们是软弱的，需要一位父亲带领我们避开那些会让我们跌倒的地方。", prompt: "说出你这周面对的一个试探，求天父带你绕过它。" },
      { phrase: "救我们脱离凶恶。", meditation: "仇敌是真实存在的。单靠自己，我们不够刚强，而我们也不必单靠自己。", prompt: "在你曾感到无能为力的地方，求那位更强大的耶稣施行拯救。" },
      { phrase: "因为国度、权柄、荣耀,全是你的,直到永远。阿们。", meditation: "我们以祂开始，也以祂结束。国度、权柄、荣耀都不属于我们，这正是好消息。", prompt: "以赞美作结束。告诉祂，有祂就够了。" },
    ],
  },
  acts: {
    intro:
      "这个简单而古老的模式，能帮助任何人让祷告有条理：敬拜、认罪、感谢和祈求。",
    movements: [
      { letter: "敬", word: "敬拜", body: "先告诉神祂是谁，并为此赞美祂。为祂替你所做的事献上感谢，可以留到后面。", scripture: "圣哉、圣哉、圣哉,万军之耶和华;祂的荣光充满全地。", reference: "以赛亚书 6:3" },
      { letter: "认", word: "认罪", body: "说出你的罪，而且要具体。祂是信实的、公义的，必要赦免。这出于祂的本性，并不是因为你做成了什么。", scripture: "我们若认自己的罪,神是信实的,是公义的,必要赦免我们的罪,洗净我们一切的不义。", reference: "约翰一书 1:9" },
      { letter: "谢", word: "感谢", body: "接着数算神的恩典：今天的、这一周的、这段日子的。感恩会把我们的心重新摆正。", scripture: "凡事谢恩;因为这是神在基督耶稣里向你们所定的旨意。", reference: "帖撒罗尼迦前书 5:18" },
      { letter: "求", word: "祈求", body: "然后为自己、为你身边的人、也为列国祈求。天父邀请你把所求的告诉祂。", scripture: "应当一无挂虑,只要凡事借着祷告、祈求和感谢,将你们所要的告诉神。", reference: "腓立比书 4:6" },
    ],
  },
  closing: { quote: "求主教导我们祷告。", ref: "路加福音 11:1" },
};

export const prayerLocales: Record<LocaleCode, PrayerLocale> = {
  en, es, pt, fr, sw, hi, ar, zh,
};
