import type { LocaleCode } from "@/data/gospel-i18n";

export type LocalizedDay = {
  reference: string;
  title: string;
  meditation: string;
};

export type ReadingPlanI18n = {
  name: string;
  tagline: string;
  description: string;
  days: Record<number, LocalizedDay>;
};

type Catalog = Partial<Record<LocaleCode, Partial<Record<string, ReadingPlanI18n>>>>;

const johnEs: ReadingPlanI18n = {
  name: "Juan en 30 días",
  tagline: "Conoce a Jesús a través de los ojos de su amigo más cercano.",
  description:
    "Si nunca has leído la Biblia, o si quieres volver a encontrarte con Jesús, empieza aquí. Leerás un capítulo o una escena breve cada día, durante 30 días.",
  days: {
    1: { reference: "Juan 1:1–18", title: "El Verbo se hizo carne", meditation: "Jesús es el Verbo eterno, ahora hecho carne entre nosotros. Detente en el v. 14: Dios se mudó a nuestro barrio." },
    2: { reference: "Juan 1:19–51", title: "Vengan y vean", meditation: "Fíjate en cómo llama Jesús. En lugar de convencer a la gente con argumentos, la invita a venir y ver." },
    3: { reference: "Juan 2", title: "El agua hecha vino; la purificación del templo", meditation: "La primera señal es alegría en una boda; el segundo acto, celo por la casa de su Padre." },
    4: { reference: "Juan 3", title: "Os es necesario nacer de nuevo", meditation: "El nuevo nacimiento es un regalo del Espíritu. Juan 3:16 forma parte de esta conversación sobre nacer de lo alto." },
    5: { reference: "Juan 4", title: "La mujer junto al pozo", meditation: "Jesús cruza barreras de género, etnia y moral para dar Agua Viva, y lo sigue haciendo." },
    6: { reference: "Juan 5", title: "Sanidad en sábado", meditation: "Jesús y el Padre están obrando para dar vida, incluso en el día de descanso." },
    7: { reference: "Juan 6:1–40", title: "El pan de vida", meditation: "Alimenta a 5.000 personas y luego declara: Yo soy el Pan de Vida. Él te sostiene día a día." },
    8: { reference: "Juan 6:41–71", title: "Señor, ¿a quién iremos?", meditation: "Muchos se vuelven atrás, pero la confesión de Pedro es adoración sincera: ¿a quién más iríamos?" },
    9: { reference: "Juan 7", title: "El que tenga sed, venga", meditation: "En la gran fiesta, Jesús se pone en pie y grita una invitación, y sigue gritándola." },
    10: { reference: "Juan 8:1–30", title: "Yo tampoco te condeno", meditation: "Gracia y verdad se encuentran en Jesús: ni la condena ni la deja en su pecado." },
    11: { reference: "Juan 8:31–59", title: "La verdad os hará libres", meditation: "Ser su discípulo es permanecer en su palabra, y la libertad viene de conocer la verdad." },
    12: { reference: "Juan 9", title: "Antes era ciego", meditation: "Un hombre entero, en cuerpo y alma, se encuentra con Jesús, ve y adora." },
    13: { reference: "Juan 10", title: "El Buen Pastor", meditation: "Conoce a los suyos, da su vida libremente y reúne a otras ovejas en un solo rebaño." },
    14: { reference: "Juan 11", title: "Yo soy la resurrección y la vida", meditation: "Jesús llora con María y después llama al muerto a salir de la tumba. La muerte no tiene la última palabra." },
    15: { reference: "Juan 12", title: "Si el grano no cae a tierra", meditation: "La cruz es gloria, y el camino hacia el fruto pasa por la muerte: la suya, y la nuestra con Él." },
    16: { reference: "Juan 13", title: "Los amó hasta el fin", meditation: "Les lava los pies y les da un mandamiento nuevo: amaos como yo os he amado." },
    17: { reference: "Juan 14", title: "Yo soy el camino", meditation: "Va a prepararte un lugar. Es el único camino al Padre, y envía al Espíritu." },
    18: { reference: "Juan 15", title: "Permaneced en mí", meditation: "Separados de Él nada podemos hacer, pero unidos a Él damos fruto. Sobre esto descansa toda la vida cristiana." },
    19: { reference: "Juan 16", title: "El Espíritu os guiará", meditation: "No nos deja solos. El Espíritu estará con nosotros, y en nosotros, para siempre." },
    20: { reference: "Juan 17", title: "Su oración por nosotros", meditation: "Lee despacio su propia oración. Jesús ora por la unidad, y ora también por ti (v. 20)." },
    21: { reference: "Juan 18:1–27", title: "Arresto y negación", meditation: "Va por su propia voluntad mientras Pedro lo niega, y aun aquí es Jesús quien manda." },
    22: { reference: "Juan 18:28–19:16", title: "Ante Pilato", meditation: "La verdad comparece encadenada ante el poder, pero es el poder el que titubea y la verdad la que salva." },
    23: { reference: "Juan 19:17–42", title: "Consumado es", meditation: "El Cordero de Dios es levantado, y la obra de nuestra salvación queda completa." },
    24: { reference: "Juan 20:1–18", title: "María, ha resucitado", meditation: "La llama por su nombre, y también a ti te llama por tu nombre. La tumba está vacía." },
    25: { reference: "Juan 20:19–31", title: "Paz a vosotros", meditation: "Jesús sale al encuentro de la duda con sus heridas y con los brazos abiertos, y Tomás responde: Señor mío y Dios mío." },
    26: { reference: "Juan 21:1–14", title: "Desayuno en la orilla", meditation: "Cocina pescado para sus amigos. El Rey resucitado también es amigo." },
    27: { reference: "Juan 21:15–25", title: "¿Me amas? Apacienta mis ovejas", meditation: "Jesús restaura a Pedro y le confía una misión: el amor se demuestra apacentando su rebaño." },
    28: { reference: "Juan 1 de nuevo", title: "Léelo otra vez, de un tirón", meditation: "Ahora toda la introducción suena distinta. Escúchala de nuevo." },
    29: { reference: "Tu capítulo favorito", title: "Vuelve a donde te encontró", meditation: "Dedica el tiempo a meditar, orar y escribir lo que Él te ha dicho." },
    30: { reference: "Juan 17 + 20", title: "Su oración y su resurrección", meditation: "Termina donde terminaron los discípulos, en la oración de Jesús y ante la tumba vacía." },
  },
};

const johnPt: ReadingPlanI18n = {
  name: "João em 30 dias",
  tagline: "Conheça Jesus pelos olhos do amigo mais próximo Dele.",
  description:
    "Se você nunca leu a Bíblia, ou se quer reencontrar Jesus, comece por aqui. Você vai ler um capítulo curto ou uma cena por dia, durante 30 dias.",
  days: {
    1: { reference: "João 1:1–18", title: "O Verbo se fez carne", meditation: "Jesus é o Verbo eterno, agora feito carne entre nós. Demore-se no v. 14: Deus veio morar na nossa vizinhança." },
    2: { reference: "João 1:19–51", title: "Venham e vejam", meditation: "Repare como Jesus chama. Em vez de convencer as pessoas com argumentos, Ele as convida a vir e ver." },
    3: { reference: "João 2", title: "Água em vinho; a purificação do templo", meditation: "O primeiro sinal é alegria num casamento; o segundo gesto é um amor ardente pela casa do Seu Pai." },
    4: { reference: "João 3", title: "Importa-vos nascer de novo", meditation: "O novo nascimento é dom do Espírito. João 3:16 faz parte desta conversa sobre nascer do alto." },
    5: { reference: "João 4", title: "A mulher junto ao poço", meditation: "Jesus ultrapassa barreiras de gênero, étnicas e morais para dar a Água Viva, e continua fazendo isso." },
    6: { reference: "João 5", title: "Cura no sábado", meditation: "Jesus e o Pai estão trabalhando para dar vida, até mesmo no dia de descanso." },
    7: { reference: "João 6:1–40", title: "O pão da vida", meditation: "Ele alimenta 5.000 pessoas e então declara: Eu sou o Pão da Vida. Ele sustenta você dia após dia." },
    8: { reference: "João 6:41–71", title: "Senhor, para quem iremos?", meditation: "Muitos voltam atrás, mas a confissão de Pedro é adoração sincera: para onde mais iríamos?" },
    9: { reference: "João 7", title: "Quem tem sede, venha", meditation: "Na grande festa, Jesus se levanta e proclama em alta voz um convite, que Ele continua a fazer até hoje." },
    10: { reference: "João 8:1–30", title: "Nem eu te condeno", meditation: "Graça e verdade se encontram em Jesus: Ele não a condena, nem a deixa no pecado." },
    11: { reference: "João 8:31–59", title: "A verdade vos libertará", meditation: "Ser discípulo de Jesus é permanecer na palavra Dele, e a liberdade vem de conhecer a verdade." },
    12: { reference: "João 9", title: "Antes eu era cego", meditation: "Um homem inteiro, de corpo e alma, encontra Jesus, vê e adora." },
    13: { reference: "João 10", title: "O Bom Pastor", meditation: "Ele conhece os Seus, dá a vida por vontade própria e reúne outras ovelhas em um só rebanho." },
    14: { reference: "João 11", title: "Eu sou a ressurreição e a vida", meditation: "Jesus chora com Maria e depois chama o morto para fora. A morte não tem a última palavra." },
    15: { reference: "João 12", title: "Se o grão de trigo não cair", meditation: "A cruz é glória, e o caminho para o fruto passa pela morte: a morte Dele, e a nossa com Ele." },
    16: { reference: "João 13", title: "Amou-os até o fim", meditation: "Ele lava os pés deles e dá um novo mandamento: amem como eu os amei." },
    17: { reference: "João 14", title: "Eu sou o caminho", meditation: "Ele vai preparar um lugar para você. Ele é o único caminho para o Pai e envia o Espírito." },
    18: { reference: "João 15", title: "Permaneçam em mim", meditation: "Sem Ele nada podemos fazer, mas, unidos a Ele, damos fruto. Toda a vida cristã se apoia nisso." },
    19: { reference: "João 16", title: "O Espírito vos guiará", meditation: "Ele não nos deixa sozinhos. O Espírito estará conosco, e em nós, para sempre." },
    20: { reference: "João 17", title: "A oração de Jesus por nós", meditation: "Leia devagar a oração do próprio Jesus. Ele ora pela unidade e ora por você (v. 20)." },
    21: { reference: "João 18:1–27", title: "Prisão e negação", meditation: "Ele vai de boa vontade enquanto Pedro O nega, e, mesmo aqui, Jesus está no comando." },
    22: { reference: "João 18:28–19:16", title: "Diante de Pilatos", meditation: "A verdade se apresenta acorrentada diante do poder, mas é o poder que vacila e a verdade que salva." },
    23: { reference: "João 19:17–42", title: "Está consumado", meditation: "O Cordeiro de Deus é levantado, e a obra da nossa salvação está completa." },
    24: { reference: "João 20:1–18", title: "Maria, Ele ressuscitou", meditation: "Ele a chama pelo nome, e também chama você pelo nome. O túmulo está vazio." },
    25: { reference: "João 20:19–31", title: "Paz seja convosco", meditation: "Jesus enfrenta a dúvida mostrando as Suas feridas e acolhendo Tomé, que responde: Senhor meu e Deus meu." },
    26: { reference: "João 21:1–14", title: "Café da manhã na praia", meditation: "Ele prepara peixe para os amigos. O Rei ressuscitado também é um amigo." },
    27: { reference: "João 21:15–25", title: "Você me ama? Apascente as minhas ovelhas", meditation: "Jesus restaura Pedro e lhe confia uma missão: o amor se mostra em apascentar o rebanho Dele." },
    28: { reference: "João 1 de novo", title: "Leia de novo, tudo de uma vez", meditation: "Agora toda a introdução soa diferente. Escute mais uma vez." },
    29: { reference: "Seu capítulo favorito", title: "Volte ao lugar onde Ele veio ao seu encontro", meditation: "Passe esse tempo meditando, orando e anotando o que Ele disse." },
    30: { reference: "João 17 + 20", title: "A oração e a ressurreição de Jesus", meditation: "Termine onde os discípulos terminaram, na oração de Jesus e no túmulo vazio." },
  },
};

const johnFr: ReadingPlanI18n = {
  name: "Jean en 30 jours",
  tagline: "Rencontre Jésus à travers le regard de son ami le plus proche.",
  description:
    "Si tu n'as jamais lu la Bible, ou si tu veux rencontrer Jésus de nouveau, commence ici. Tu liras un court chapitre ou une scène par jour, pendant 30 jours.",
  days: {
    1: { reference: "Jean 1:1–18", title: "La Parole faite chair", meditation: "Jésus est la Parole éternelle, qui s'est faite chair parmi nous. Attarde-toi sur le v. 14 : Dieu est venu s'installer dans notre quartier." },
    2: { reference: "Jean 1:19–51", title: "Venez et voyez", meditation: "Remarque la manière dont Jésus appelle. Plutôt que de chercher à convaincre par des arguments, il invite les gens à venir et à voir." },
    3: { reference: "Jean 2", title: "L'eau changée en vin ; le temple purifié", meditation: "Le premier signe apporte la joie à un mariage ; le geste suivant révèle un zèle brûlant pour la maison de son Père." },
    4: { reference: "Jean 3", title: "Il vous faut naître de nouveau", meditation: "La nouvelle naissance est un don de l'Esprit. Jean 3:16 s'inscrit dans cette conversation sur la naissance d'en haut." },
    5: { reference: "Jean 4", title: "La femme au puits", meditation: "Jésus franchit les barrières de genre, d'ethnie et de morale pour donner l'Eau vive, et il le fait encore aujourd'hui." },
    6: { reference: "Jean 5", title: "Guérison le jour du sabbat", meditation: "Jésus et le Père sont à l'œuvre pour donner la vie, même le jour du repos." },
    7: { reference: "Jean 6:1–40", title: "Le pain de vie", meditation: "Il nourrit 5 000 personnes, puis déclare : « Je suis le Pain de Vie. » Jour après jour, il te soutient." },
    8: { reference: "Jean 6:41–71", title: "Seigneur, à qui irions-nous ?", meditation: "Beaucoup s'en vont, mais la confession de Pierre est une adoration sincère : vers qui d'autre irions-nous ?" },
    9: { reference: "Jean 7", title: "Si quelqu'un a soif, qu'il vienne", meditation: "Pendant la grande fête, Jésus se lève et lance à pleine voix une invitation qu'il fait encore entendre aujourd'hui." },
    10: { reference: "Jean 8:1–30", title: "Moi non plus je ne te condamne pas", meditation: "Grâce et vérité se rencontrent en Jésus : il ne la condamne pas, et il ne la laisse pas non plus dans son péché." },
    11: { reference: "Jean 8:31–59", title: "La vérité vous rendra libres", meditation: "Être son disciple, c'est demeurer dans sa parole, et la liberté vient de la connaissance de la vérité." },
    12: { reference: "Jean 9", title: "J'étais aveugle ; maintenant je vois", meditation: "Un homme tout entier, corps et âme, rencontre Jésus, recouvre la vue et l'adore." },
    13: { reference: "Jean 10", title: "Le Bon Berger", meditation: "Il connaît les siens, il donne librement sa vie, et il rassemble d'autres brebis en un seul troupeau." },
    14: { reference: "Jean 11", title: "Je suis la résurrection et la vie", meditation: "Jésus pleure avec Marie, puis appelle le mort hors du tombeau. La mort n'a pas le dernier mot." },
    15: { reference: "Jean 12", title: "Si le grain ne meurt", meditation: "La croix, c'est la gloire, et le chemin qui mène au fruit passe par la mort : la sienne, et la nôtre avec lui." },
    16: { reference: "Jean 13", title: "Il les aima jusqu'à la fin", meditation: "Il leur lave les pieds et leur donne un commandement nouveau : aimez comme je vous ai aimés." },
    17: { reference: "Jean 14", title: "Je suis le chemin", meditation: "Il va te préparer une place. Il est le seul chemin vers le Père, et il envoie l'Esprit." },
    18: { reference: "Jean 15", title: "Demeurez en moi", meditation: "Sans lui, nous ne pouvons rien faire, mais unis à lui, nous portons du fruit. Toute la vie chrétienne repose sur cela." },
    19: { reference: "Jean 16", title: "L'Esprit vous conduira", meditation: "Il ne nous laisse pas seuls. L'Esprit sera avec nous, et en nous, pour toujours." },
    20: { reference: "Jean 17", title: "Sa prière pour nous", meditation: "Lis lentement sa propre prière. Il prie pour l'unité, et il prie pour toi (v. 20)." },
    21: { reference: "Jean 18:1–27", title: "Arrestation et reniement", meditation: "Il s'avance de son plein gré tandis que Pierre le renie, et même là, c'est Jésus qui garde la maîtrise." },
    22: { reference: "Jean 18:28–19:16", title: "Devant Pilate", meditation: "La vérité se tient enchaînée devant le pouvoir, et pourtant c'est le pouvoir qui flanche et la vérité qui sauve." },
    23: { reference: "Jean 19:17–42", title: "Tout est accompli", meditation: "L'Agneau de Dieu est élevé, et l'œuvre de notre salut est accomplie." },
    24: { reference: "Jean 20:1–18", title: "Marie, il est ressuscité", meditation: "Il l'appelle par son nom, et il t'appelle toi aussi par ton nom. Le tombeau est vide." },
    25: { reference: "Jean 20:19–31", title: "La paix soit avec vous", meditation: "Jésus répond au doute en montrant ses plaies et en accueillant Thomas, qui lui dit : « Mon Seigneur et mon Dieu ! »" },
    26: { reference: "Jean 21:1–14", title: "Petit-déjeuner sur le rivage", meditation: "Il fait griller du poisson pour ses amis. Le Roi ressuscité est aussi un ami." },
    27: { reference: "Jean 21:15–25", title: "M'aimes-tu ? Pais mes brebis", meditation: "Jésus rétablit Pierre et lui confie une mission : l'amour se montre en prenant soin de son troupeau." },
    28: { reference: "Jean 1 à nouveau", title: "Relis-le encore une fois, d'une traite", meditation: "À présent, toute l'introduction sonne autrement. Écoute-la de nouveau." },
    29: { reference: "Ton chapitre préféré", title: "Reviens là où il t'a rencontré", meditation: "Prends ce temps pour méditer, prier et écrire ce qu'il t'a dit." },
    30: { reference: "Jean 17 + 20", title: "Sa prière et sa résurrection", meditation: "Termine là où les disciples ont terminé, avec la prière de Jésus et le tombeau vide." },
  },
};

const johnSw: ReadingPlanI18n = {
  name: "Yohana katika siku 30",
  tagline: "Mfahamu Yesu kama alivyoonekana machoni pa rafiki yake wa karibu zaidi.",
  description:
    "Kama hujawahi kusoma Biblia, au unataka kukutana na Yesu upya, anza hapa. Utasoma sura moja fupi au tukio moja kila siku kwa siku 30.",
  days: {
    1: { reference: "Yohana 1:1–18", title: "Neno alifanyika mwili", meditation: "Yesu ndiye Neno wa milele, aliyefanyika mwili akakaa kati yetu. Tafakari mstari wa 14 kwa utulivu: Mungu alikuja kuishi mtaani kwetu." },
    2: { reference: "Yohana 1:19–51", title: "Njoo uone", meditation: "Angalia jinsi Yesu anavyowaita watu. Haanzi kwa kubishana nao, bali anawakaribisha waje waone." },
    3: { reference: "Yohana 2", title: "Maji yanakuwa divai; hekalu linasafishwa", meditation: "Ishara ya kwanza ni furaha katika harusi; tendo la pili ni upendo motomoto kwa nyumba ya Baba yake." },
    4: { reference: "Yohana 3", title: "Yawapasa kuzaliwa mara ya pili", meditation: "Kuzaliwa upya ni zawadi ya Roho. Yohana 3:16 imo ndani ya mazungumzo haya kuhusu kuzaliwa kutoka juu." },
    5: { reference: "Yohana 4", title: "Mwanamke kisimani", meditation: "Yesu anavuka mipaka ya jinsia, kabila na maadili ili atoe Maji ya Uzima, na hata leo bado anafanya hivyo." },
    6: { reference: "Yohana 5", title: "Uponyaji siku ya Sabato", meditation: "Yesu na Baba wanafanya kazi ya kutoa uzima, hata katika siku ya mapumziko." },
    7: { reference: "Yohana 6:1–40", title: "Mkate wa uzima", meditation: "Anawalisha watu 5,000, kisha anatangaza: Mimi ni Mkate wa Uzima. Yeye hukutegemeza siku baada ya siku." },
    8: { reference: "Yohana 6:41–71", title: "Bwana, twende kwa nani?", meditation: "Wengi wanarudi nyuma, lakini ungamo la Petro ni ibada ya dhati: tungeenda wapi kwingine?" },
    9: { reference: "Yohana 7", title: "Mtu yeyote akiwa na kiu, na aje", meditation: "Katika sikukuu ile kubwa, Yesu anasimama na kupaza sauti akiwaalika watu, na hadi leo bado anautoa mwaliko huo kwa sauti kuu." },
    10: { reference: "Yohana 8:1–30", title: "Wala mimi sikuhukumu", meditation: "Neema na kweli zinakutana ndani ya Yesu: hamhukumu mwanamke huyu, wala hamwachi katika dhambi yake." },
    11: { reference: "Yohana 8:31–59", title: "Kweli itawaweka huru", meditation: "Kuwa mwanafunzi wake ni kudumu katika neno lake, na uhuru unatokana na kuijua kweli." },
    12: { reference: "Yohana 9", title: "Zamani nilikuwa kipofu", meditation: "Mtu huyu anakutana na Yesu kwa ukamilifu wake, mwili na nafsi, anapata kuona, kisha anamwabudu." },
    13: { reference: "Yohana 10", title: "Mchungaji Mwema", meditation: "Anawajua walio wake, anautoa uhai wake kwa hiari, na anawakusanya kondoo wengine ili wawe kundi moja." },
    14: { reference: "Yohana 11", title: "Mimi ndimi ufufuo na uzima", meditation: "Yesu analia pamoja na Mariamu, kisha anamwita aliyekufa atoke kaburini. Mauti haina neno la mwisho." },
    15: { reference: "Yohana 12", title: "Chembe ya ngano isipoanguka", meditation: "Msalaba ni utukufu, na njia ya kuzaa matunda inapita katika kifo: kifo chake, na chetu pamoja Naye." },
    16: { reference: "Yohana 13", title: "Aliwapenda hadi mwisho", meditation: "Anawaosha miguu, kisha anawapa amri mpya: pendaneni kama nilivyowapenda ninyi." },
    17: { reference: "Yohana 14", title: "Mimi ndimi njia", meditation: "Anaenda kukuandalia mahali. Yeye ndiye njia pekee ya kumfikia Baba, naye anamtuma Roho." },
    18: { reference: "Yohana 15", title: "Kaeni ndani yangu", meditation: "Bila Yeye hatuwezi kufanya neno lolote, lakini tukiunganishwa Naye tunazaa matunda. Maisha yote ya Kikristo yamesimama juu ya ukweli huu." },
    19: { reference: "Yohana 16", title: "Roho atakuongoza", meditation: "Yeye hatuachi peke yetu. Roho atakuwa pamoja nasi, na ndani yetu, milele." },
    20: { reference: "Yohana 17", title: "Sala yake kwa ajili yetu", meditation: "Soma sala yake mwenyewe polepole. Anaombea umoja, na anakuombea wewe pia (mst. 20)." },
    21: { reference: "Yohana 18:1–27", title: "Kukamatwa na kukanwa", meditation: "Anakwenda kwa hiari huku Petro akimkana, na hata hapa Yesu ndiye mwenye mamlaka." },
    22: { reference: "Yohana 18:28–19:16", title: "Mbele ya Pilato", meditation: "Kweli imesimama ikiwa imefungwa mbele ya mamlaka, lakini mamlaka ndiyo yanayoyumba, na kweli ndiyo inayookoa." },
    23: { reference: "Yohana 19:17–42", title: "Imekwisha", meditation: "Mwana-Kondoo wa Mungu anainuliwa, na kazi ya wokovu wetu imekamilika." },
    24: { reference: "Yohana 20:1–18", title: "Mariamu, Amefufuka", meditation: "Anamwita kwa jina lake, na wewe pia anakuita kwa jina lako. Kaburi liko tupu." },
    25: { reference: "Yohana 20:19–31", title: "Amani iwe nanyi", meditation: "Yesu anayakabili mashaka ya Tomaso kwa kumwonyesha majeraha yake na kumkaribisha, naye Tomaso anajibu: Bwana wangu na Mungu wangu!" },
    26: { reference: "Yohana 21:1–14", title: "Kifungua kinywa ufuoni", meditation: "Anawapikia rafiki zake samaki. Mfalme aliyefufuka pia ni rafiki." },
    27: { reference: "Yohana 21:15–25", title: "Wanipenda? Lisha kondoo zangu", meditation: "Yesu anamrejesha Petro na kumpa agizo: upendo unaonekana katika kulilisha kundi lake." },
    28: { reference: "Yohana 1 tena", title: "Isome tena yote kwa mkupuo mmoja", meditation: "Sasa utangulizi wote unasikika tofauti. Usikilize tena." },
    29: { reference: "Sura uipendayo zaidi", title: "Rudi mahali alipokutana nawe", meditation: "Tumia muda huu kutafakari, kuomba na kuandika yale aliyokuambia." },
    30: { reference: "Yohana 17 + 20", title: "Sala yake na ufufuo wake", meditation: "Maliza pale wanafunzi walipomalizia, katika sala ya Yesu na kaburi tupu." },
  },
};

const johnHi: ReadingPlanI18n = {
  name: "30 दिनों में यूहन्ना",
  tagline: "यीशु को उसके सबसे क़रीबी मित्र के नज़रिए से जानें।",
  description:
    "अगर आपने कभी बाइबल नहीं पढ़ी है, या आप यीशु से फिर से मिलना चाहते हैं, तो यहीं से शुरू करें। आप 30 दिनों तक हर दिन एक छोटा अध्याय या एक दृश्य पढ़ेंगे।",
  days: {
    1: { reference: "यूहन्ना 1:1–18", title: "वचन देहधारी हुआ", meditation: "यीशु अनादि वचन है, जो देहधारी होकर हमारे बीच आया। पद 14 पर कुछ देर ठहरें: परमेश्वर हमारे पड़ोस में रहने आ गया।" },
    2: { reference: "यूहन्ना 1:19–51", title: "आओ और देखो", meditation: "ध्यान दें कि यीशु लोगों को कैसे बुलाता है। वह तर्क करके उन्हें मनाने के बजाय उन्हें आकर देखने का न्योता देता है।" },
    3: { reference: "यूहन्ना 2", title: "जल से दाख़रस; मंदिर का शुद्धिकरण", meditation: "पहला चिन्ह एक विवाह में आनंद लाता है; दूसरे काम में अपने पिता के घर के लिए उसका प्रबल प्रेम दिखता है।" },
    4: { reference: "यूहन्ना 3", title: "तुम्हें नये सिरे से जन्म लेना अवश्य है", meditation: "नया जन्म आत्मा का दान है। यूहन्ना 3:16 ऊपर से जन्म लेने के बारे में इसी बातचीत के बीच आता है।" },
    5: { reference: "यूहन्ना 4", title: "कुएँ पर मिली स्त्री", meditation: "यीशु स्त्री-पुरुष, जाति और नैतिकता की सीमाएँ पार करके जीवन का जल देता है, और आज भी ऐसा ही करता है।" },
    6: { reference: "यूहन्ना 5", title: "सब्त के दिन चंगाई", meditation: "यीशु और पिता विश्राम के दिन भी जीवन देने का काम कर रहे हैं।" },
    7: { reference: "यूहन्ना 6:1–40", title: "जीवन की रोटी", meditation: "वह 5,000 लोगों को खिलाता है और फिर घोषणा करता है: जीवन की रोटी मैं हूँ। वही दिन-प्रतिदिन आपको सँभालता है।" },
    8: { reference: "यूहन्ना 6:41–71", title: "प्रभु, हम किस के पास जाएँ?", meditation: "बहुत से लोग लौट जाते हैं, पर पतरस का अंगीकार सच्चे मन की आराधना है: हम और कहाँ जाएँ?" },
    9: { reference: "यूहन्ना 7", title: "जो प्यासा हो, मेरे पास आए", meditation: "बड़े पर्व के समय यीशु खड़ा होकर ऊँचे शब्द से न्योता देता है, और वह आज भी पुकार रहा है।" },
    10: { reference: "यूहन्ना 8:1–30", title: "मैं भी तुझे दोषी नहीं ठहराता", meditation: "अनुग्रह और सच्चाई यीशु में मिलते हैं: वह न तो उस स्त्री को दोषी ठहराता है, न उसे उसके पाप में छोड़ देता है।" },
    11: { reference: "यूहन्ना 8:31–59", title: "सत्य तुम्हें स्वतंत्र करेगा", meditation: "उसका शिष्य होने का अर्थ है उसके वचन में बने रहना, और स्वतंत्रता सत्य को जानने से आती है।" },
    12: { reference: "यूहन्ना 9", title: "एक समय मैं अंधा था", meditation: "देह और आत्मा समेत एक पूरा मनुष्य यीशु से मिलता है, देखने लगता है और उसकी आराधना करता है।" },
    13: { reference: "यूहन्ना 10", title: "अच्छा चरवाहा", meditation: "वह अपनी भेड़ों को जानता है, अपनी इच्छा से अपना प्राण देता है, और दूसरी भेड़ों को भी इकट्ठा करके एक झुंड बनाता है।" },
    14: { reference: "यूहन्ना 11", title: "पुनरुत्थान और जीवन मैं ही हूँ", meditation: "यीशु मरियम के साथ रोता है, फिर मरे हुए को कब्र से बाहर बुलाता है। अंतिम शब्द मृत्यु का नहीं है।" },
    15: { reference: "यूहन्ना 12", title: "जब तक गेहूँ का दाना मिट्टी में पड़कर मर न जाए", meditation: "क्रूस ही महिमा है, और फल तक पहुँचने का मार्ग मृत्यु से होकर जाता है: उसकी मृत्यु से, और उसके साथ हमारी मृत्यु से।" },
    16: { reference: "यूहन्ना 13", title: "उसने उन्हें अंत तक प्रेम किया", meditation: "वह उनके पाँव धोता है और एक नई आज्ञा देता है: जैसा मैंने तुमसे प्रेम रखा है, वैसा ही तुम भी एक-दूसरे से प्रेम रखो।" },
    17: { reference: "यूहन्ना 14", title: "मार्ग मैं ही हूँ", meditation: "वह आपके लिए जगह तैयार करने जा रहा है। पिता तक पहुँचने का एकमात्र मार्ग वही है, और वह आत्मा को भेज रहा है।" },
    18: { reference: "यूहन्ना 15", title: "मुझ में बने रहो", meditation: "उससे अलग होकर हम कुछ नहीं कर सकते, पर उससे जुड़े रहकर हम फल लाते हैं। पूरा मसीही जीवन इसी बात पर टिका है।" },
    19: { reference: "यूहन्ना 16", title: "आत्मा तुम्हें मार्गदर्शन देगा", meditation: "वह हमें अकेला नहीं छोड़ता। आत्मा सदा हमारे साथ, और हमारे भीतर, रहेगा।" },
    20: { reference: "यूहन्ना 17", title: "हमारे लिए उसकी प्रार्थना", meditation: "उसकी अपनी प्रार्थना धीरे-धीरे पढ़ें। वह एकता के लिए प्रार्थना करता है, और आपके लिए भी प्रार्थना करता है (पद 20)।" },
    21: { reference: "यूहन्ना 18:1–27", title: "गिरफ़्तारी और इनकार", meditation: "वह अपनी इच्छा से उनके साथ चला जाता है, जबकि पतरस उसका इनकार करता है। यहाँ भी बागडोर यीशु के ही हाथ में है।" },
    22: { reference: "यूहन्ना 18:28–19:16", title: "पीलातुस के सामने", meditation: "सत्य ज़ंजीरों में बँधा हुआ सत्ता के सामने खड़ा है, फिर भी सत्ता ही डगमगाती है, और उद्धार सत्य ही देता है।" },
    23: { reference: "यूहन्ना 19:17–42", title: "पूरा हुआ", meditation: "परमेश्वर का मेम्ना ऊँचे पर उठाया गया है, और हमारे उद्धार का काम पूरा हो गया है।" },
    24: { reference: "यूहन्ना 20:1–18", title: "मरियम, वह जी उठा है", meditation: "वह उसे नाम लेकर बुलाता है, और आपको भी नाम लेकर बुलाता है। कब्र ख़ाली है।" },
    25: { reference: "यूहन्ना 20:19–31", title: "तुम्हें शान्ति मिले", meditation: "यीशु संदेह के सामने अपने घाव दिखाता है और खुले मन से स्वागत करता है, और थोमा उत्तर देता है: हे मेरे प्रभु, हे मेरे परमेश्वर!" },
    26: { reference: "यूहन्ना 21:1–14", title: "किनारे पर नाश्ता", meditation: "वह अपने मित्रों के लिए मछली पकाता है। जी उठा राजा एक मित्र भी है।" },
    27: { reference: "यूहन्ना 21:15–25", title: "क्या तू मुझ से प्रेम रखता है? मेरी भेड़ों को चरा", meditation: "यीशु पतरस को फिर से अपनाकर उसे एक ज़िम्मेदारी सौंपता है: प्रेम उसकी भेड़ों को चराने में दिखाई देता है।" },
    28: { reference: "यूहन्ना 1 फिर से", title: "एक ही बैठक में फिर पढ़ें", meditation: "अब पूरी प्रस्तावना अलग सुनाई देती है। इसे एक बार फिर सुनें।" },
    29: { reference: "अपना पसंदीदा अध्याय", title: "जहाँ वह आपसे मिला, वहीं लौटें", meditation: "यह समय मनन करने, प्रार्थना करने और जो उसने कहा है उसे लिखने में बिताएँ।" },
    30: { reference: "यूहन्ना 17 + 20", title: "उसकी प्रार्थना और उसका जी उठना", meditation: "चेलों की तरह आप भी यीशु की प्रार्थना और ख़ाली कब्र पर समाप्त करें।" },
  },
};

const johnAr: ReadingPlanI18n = {
  name: "يوحنا في ٣٠ يومًا",
  tagline: "تعرَّف إلى يسوع كما رآه أقرب أصدقائه.",
  description:
    "إن لم تكن قد قرأت الكتاب المقدس من قبل، أو كنت تريد أن تلتقي بيسوع من جديد، فابدأ من هنا. ستقرأ كل يوم أصحاحًا قصيرًا أو مشهدًا واحدًا، على مدى ٣٠ يومًا.",
  days: {
    1: { reference: "يوحنا ١:١–١٨", title: "والكلمة صار جسدًا", meditation: "يسوع هو الكلمة الأزلي، وقد صار جسدًا وحلَّ بيننا. توقَّف عند الآية ١٤: لقد جاء الله ليسكن في حيِّنا." },
    2: { reference: "يوحنا ١:١٩–٥١", title: "تعالوا وانظروا", meditation: "لاحظ كيف يدعو يسوع الناس: لا يجادلهم ليقنعهم، بل يدعوهم أن يأتوا وينظروا." },
    3: { reference: "يوحنا ٢", title: "تحويل الماء إلى خمر؛ تطهير الهيكل", meditation: "أولى آياته فرحٌ في عرس، وعمله التالي محبة غيورة على بيت أبيه." },
    4: { reference: "يوحنا ٣", title: "ينبغي أن تولدوا من فوق", meditation: "الولادة الجديدة عطية من الروح. وآية يوحنا ٣:١٦ تأتي في سياق هذا الحديث عن الولادة من فوق." },
    5: { reference: "يوحنا ٤", title: "المرأة عند البئر", meditation: "يتخطّى يسوع حواجز الجنس والعِرق والأخلاق ليعطي الماء الحي، وما زال يفعل ذلك." },
    6: { reference: "يوحنا ٥", title: "شفاء يوم السبت", meditation: "يسوع والآب يعملان ليهبا الحياة، حتى في يوم الراحة." },
    7: { reference: "يوحنا ٦:١–٤٠", title: "خبز الحياة", meditation: "يُشبع خمسة آلاف ثم يعلن: أنا هو خبز الحياة. وهو يسندك يومًا بعد يوم." },
    8: { reference: "يوحنا ٦:٤١–٧١", title: "يا رب، إلى من نذهب؟", meditation: "كثيرون يرجعون إلى الوراء، لكن اعتراف بطرس عبادة صادقة: إلى أين نذهب من دونه؟" },
    9: { reference: "يوحنا ٧", title: "إن عطش أحد فليأتِ", meditation: "في العيد الكبير يقف يسوع ويطلق دعوته بصوت عالٍ، وما زال يطلقها." },
    10: { reference: "يوحنا ٨:١–٣٠", title: "ولا أنا أدينك", meditation: "النعمة والحق يلتقيان في يسوع: لا يدينها، ولا يتركها في خطيتها." },
    11: { reference: "يوحنا ٨:٣١–٥٩", title: "الحق يحرركم", meditation: "أن تكون تلميذًا له يعني أن تثبت في كلامه، والحرية تأتي من معرفة الحق." },
    12: { reference: "يوحنا ٩", title: "كنت أعمى ثم أبصرت", meditation: "إنسان بكامله، جسدًا ونفسًا، يلتقي يسوع، فيبصر ويسجد له." },
    13: { reference: "يوحنا ١٠", title: "الراعي الصالح", meditation: "يعرف خاصته، ويبذل نفسه باختياره، ويجمع خرافًا أُخَر في رعية واحدة." },
    14: { reference: "يوحنا ١١", title: "أنا هو القيامة والحياة", meditation: "يبكي يسوع مع مريم، ثم ينادي الميت ليخرج من القبر. ليست للموت الكلمة الأخيرة." },
    15: { reference: "يوحنا ١٢", title: "إن لم تقع حبة الحنطة في الأرض", meditation: "الصليب مجد، والطريق إلى الثمر يمر بالموت: موته هو، وموتنا نحن معه." },
    16: { reference: "يوحنا ١٣", title: "أحبهم إلى المنتهى", meditation: "يغسل أرجل تلاميذه ويعطيهم وصية جديدة: أحبوا بعضكم بعضًا كما أحببتكم." },
    17: { reference: "يوحنا ١٤", title: "أنا هو الطريق", meditation: "إنه ماضٍ ليعدَّ لك مكانًا. وهو الطريق الوحيد إلى الآب، وهو يرسل الروح." },
    18: { reference: "يوحنا ١٥", title: "اثبتوا فيَّ", meditation: "بدونه لا نقدر أن نفعل شيئًا، أما إذا اتحدنا به فنأتي بثمر. وعلى هذا تقوم الحياة المسيحية كلها." },
    19: { reference: "يوحنا ١٦", title: "الروح يرشدكم", meditation: "لا يتركنا وحدنا. فالروح سيكون معنا وفينا إلى الأبد." },
    20: { reference: "يوحنا ١٧", title: "صلاته من أجلنا", meditation: "اقرأ صلاته بتأنٍّ. إنه يصلي من أجل الوحدة، ويصلي من أجلك أنت (الآية ٢٠)." },
    21: { reference: "يوحنا ١٨:١–٢٧", title: "القبض والإنكار", meditation: "يمضي يسوع بإرادته بينما ينكره بطرس، وحتى هنا يبقى يسوع هو صاحب الأمر." },
    22: { reference: "يوحنا ١٨:٢٨–١٩:١٦", title: "أمام بيلاطس", meditation: "يقف الحق مقيَّدًا أمام السلطة، لكن السلطة هي التي ترتبك، والحق هو الذي يخلِّص." },
    23: { reference: "يوحنا ١٩:١٧–٤٢", title: "قد أُكمل", meditation: "حمل الله يُرفَع، وعمل خلاصنا قد اكتمل." },
    24: { reference: "يوحنا ٢٠:١–١٨", title: "يا مريم، لقد قام", meditation: "يناديها باسمها، ويناديك أنت أيضًا باسمك. والقبر فارغ." },
    25: { reference: "يوحنا ٢٠:١٩–٣١", title: "سلام لكم", meditation: "يقابل يسوع الشك بجراحه وبالترحاب، فيجيبه توما: ربي وإلهي." },
    26: { reference: "يوحنا ٢١:١–١٤", title: "إفطار على الشاطئ", meditation: "يطهو السمك لأصدقائه. فالملك القائم من الأموات صديق أيضًا." },
    27: { reference: "يوحنا ٢١:١٥–٢٥", title: "أتحبني؟ ارعَ خرافي", meditation: "يُقيم يسوع بطرس من سقطته ويكلِّفه بمهمة: المحبة تظهر في رعاية خرافه." },
    28: { reference: "يوحنا ١ مرة أخرى", title: "اقرأه مرة أخرى في جلسة واحدة", meditation: "الآن يبدو وقع المقدمة كلها مختلفًا. فاسمعها من جديد." },
    29: { reference: "أصحاحك المفضل", title: "ارجع إلى المكان الذي قابلك فيه", meditation: "اقضِ الوقت في التأمل والصلاة وتدوين ما قاله لك." },
    30: { reference: "يوحنا ١٧ + ٢٠", title: "صلاته وقيامته", meditation: "اختم حيث ختم التلاميذ: عند صلاة يسوع والقبر الفارغ." },
  },
};

const johnZh: ReadingPlanI18n = {
  name: "30 天读约翰福音",
  tagline: "从祂最亲密的朋友眼中认识耶稣。",
  description:
    "如果你从没读过圣经，或者想重新认识耶稣，就从这里开始。接下来的 30 天，你每天读简短的一章或一段经文。",
  days: {
    1: { reference: "约翰福音 1:1–18", title: "道成了肉身", meditation: "耶稣是永恒的道，如今成了肉身，住在我们中间。在第 14 节多停留一会儿：神搬来和我们做邻居了。" },
    2: { reference: "约翰福音 1:19–51", title: "你来看", meditation: "留意耶稣怎样呼召人。祂没有靠辩论把人拉进来，而是邀请他们来看看。" },
    3: { reference: "约翰福音 2", title: "水变酒；洁净圣殿", meditation: "第一个神迹是婚宴上的喜乐；第二件事是祂对父家炽热的爱。" },
    4: { reference: "约翰福音 3", title: "你们必须重生", meditation: "重生是圣灵所赐的恩典。约翰福音 3:16 就出现在这段关于“从上头生”的对话里。" },
    5: { reference: "约翰福音 4", title: "井旁的妇人", meditation: "耶稣跨越性别、种族和道德的界线，把活水赐给人，今天祂仍然这样做。" },
    6: { reference: "约翰福音 5", title: "安息日的医治", meditation: "耶稣和父一直在做工，赐人生命，即使在安息日也是如此。" },
    7: { reference: "约翰福音 6:1–40", title: "生命的粮", meditation: "祂喂饱了五千人，然后宣告：我就是生命的粮。祂天天扶持你。" },
    8: { reference: "约翰福音 6:41–71", title: "主啊,我们还归从谁呢?", meditation: "许多人退去了，彼得的认信却是真诚的敬拜：我们还能到哪里去呢？" },
    9: { reference: "约翰福音 7", title: "人若渴了,就到我这里来", meditation: "在节期最大的日子，耶稣站着高声发出邀请，今天祂仍然这样呼喊。" },
    10: { reference: "约翰福音 8:1–30", title: "我也不定你的罪", meditation: "恩典与真理在耶稣身上相遇：祂既不定她的罪，也不任凭她留在罪中。" },
    11: { reference: "约翰福音 8:31–59", title: "真理必叫你们得以自由", meditation: "作祂的门徒，就是常在祂的道里，而自由是从认识真理而来的。" },
    12: { reference: "约翰福音 9", title: "从前我是瞎眼的", meditation: "这个人的身体和灵魂都遇见了耶稣：他看见了，也敬拜了祂。" },
    13: { reference: "约翰福音 10", title: "好牧人", meditation: "祂认识自己的羊，甘心舍命，又把另外的羊聚成一群。" },
    14: { reference: "约翰福音 11", title: "复活在我,生命也在我", meditation: "耶稣与马利亚一同哭泣，然后呼叫死人出来。死亡没有最后的决定权。" },
    15: { reference: "约翰福音 12", title: "一粒麦子若不落在地里", meditation: "十字架就是荣耀，结果子的路要经过死亡：祂的死，以及我们与祂同死。" },
    16: { reference: "约翰福音 13", title: "祂爱他们到底", meditation: "祂为门徒洗脚，又赐下一条新命令：我怎样爱你们，你们也要怎样相爱。" },
    17: { reference: "约翰福音 14", title: "我就是道路", meditation: "祂去为你预备地方。祂是到父那里去的唯一道路，祂也要差圣灵来。" },
    18: { reference: "约翰福音 15", title: "你们要常在我里面", meditation: "离了祂，我们就不能做什么；与祂连结，就能结出果子。整个基督徒的生命都建立在这一点上。" },
    19: { reference: "约翰福音 16", title: "圣灵要引导你们", meditation: "祂没有撇下我们不管。圣灵要与我们同在，也要住在我们里面，直到永远。" },
    20: { reference: "约翰福音 17", title: "祂为我们的祷告", meditation: "慢慢读祂自己的祷告。祂为合一祷告，也为你祷告（第 20 节）。" },
    21: { reference: "约翰福音 18:1–27", title: "被捕与不认", meditation: "祂甘心前往，彼得却不认祂；即使在这时，掌控局面的仍是耶稣。" },
    22: { reference: "约翰福音 18:28–19:16", title: "在彼拉多面前", meditation: "真理戴着锁链站在权势面前，然而先退缩的是权势，施行拯救的是真理。" },
    23: { reference: "约翰福音 19:17–42", title: "成了", meditation: "神的羔羊被举起来，拯救我们的工作已经完成了。" },
    24: { reference: "约翰福音 20:1–18", title: "马利亚，祂复活了", meditation: "祂叫着她的名字，也叫着你的名字。坟墓是空的。" },
    25: { reference: "约翰福音 20:19–31", title: "愿你们平安", meditation: "耶稣用祂的伤痕和接纳来回应怀疑，多马就回答说：“我的主！我的神！”" },
    26: { reference: "约翰福音 21:1–14", title: "海边的早餐", meditation: "祂为朋友们烤鱼。这位复活的君王也是一位朋友。" },
    27: { reference: "约翰福音 21:15–25", title: "你爱我吗?喂养我的羊", meditation: "耶稣挽回了彼得，又把使命交托给他：爱要在喂养祂的羊群中显明出来。" },
    28: { reference: "约翰福音 1 再读一次", title: "一口气再读一遍", meditation: "现在再读，整段序言听起来已经不一样了。再听一次吧。" },
    29: { reference: "你最爱的一章", title: "回到祂遇见你的地方", meditation: "用这段时间默想、祷告，并写下祂对你说过的话。" },
    30: { reference: "约翰福音 17 + 20", title: "祂的祷告与祂的复活", meditation: "像当年的门徒一样，以耶稣的祷告和空坟墓作结。" },
  },
};

export const readingsCatalog: Catalog = {
  es: { john: johnEs },
  pt: { john: johnPt },
  fr: { john: johnFr },
  sw: { john: johnSw },
  hi: { john: johnHi },
  ar: { john: johnAr },
  zh: { john: johnZh },
};

export function localizedPlan(locale: LocaleCode, planId: string) {
  return readingsCatalog[locale]?.[planId];
}

export function localizedDay(locale: LocaleCode, planId: string, dayNum: number) {
  return readingsCatalog[locale]?.[planId]?.days[dayNum];
}
