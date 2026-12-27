import type { Kind } from "@/lib/world-news";

/* A prayer to begin with, one for each kind of need. Written with the help of AI, and marked so where it is shown.
   They pray for people and never take a side: no leader, party or army is named. */

const the = (c: string) => (/^(United|Netherlands|Philippines|Gambia|Bahamas|Maldives|Comoros|Seychelles|Solomon|Central African|Democratic|Dominican Republic|Czech Republic|Cayman|Cook|Falkland|Faroe|Marshall|Northern Mariana|British|US |U\.S\.|Republic|Isle|Turks|Channel)/.test(c) ? `the ${c}` : c);
const PRAYERS: Record<Kind, (c: string) => string> = {
  persecution: (c) => `Lord Jesus, be with every Christian in ${c} who is threatened, beaten or in prison because of Your name. Give them courage and strength. Protect their families. Change the hearts of the people who hurt them. Amen.`,
  war: (c) => `Father, have mercy on ${c}. Bring peace where there is fighting, and keep it from spreading. Protect the children, the old and everyone who cannot leave. Comfort the people who have lost someone. Give leaders the courage to make peace. Amen.`,
  leaders: (c) => `Lord, give the leaders of ${c} wisdom and honesty. Help them to care for the poor and to do what is right. Keep the people safe from violence. Let Your Church there be free to serve You. Amen.`,
  famine: (c) => `Father, please feed the hungry in ${c} today. Let food reach every child who needs it. Send rain where the ground is dry. Show me how I can help. Amen.`,
  disease: (c) => `Lord Jesus, heal the people who are sick in ${c}. Give strength to the nurses, the doctors and the families who care for them. Stop this disease from spreading, and send the medicine that is needed. Comfort everyone who has lost someone. Amen.`,
  disaster: (c) => `God, please help the people of ${c}. Find those who are trapped or missing. Give strength to the rescuers. Provide shelter, food and clean water. Comfort everyone who has lost a home or someone they love. Amen.`,
  loss: (c) => `Father, please comfort everyone in ${c} who has lost someone. Heal the people who are injured, and guide the doctors who treat them. Let Your Church there be close to the families who grieve. Amen.`,
  trafficking: (c) => `Lord, please protect the children and the women of ${c}. Rescue those who have been taken, sold or hurt. Guide the people who search for them. Bring justice, and heal those who have come home. Amen.`,
  refugees: (c) => `Lord Jesus, You were a refugee as a child. Please protect everyone who has had to leave home in ${c}. Give them food, shelter and people who are kind to them. Help them to live in safety again. Amen.`,
  israel: () => `Lord, we pray for the peace of Jerusalem. Protect Israeli and Palestinian families. Bring the captives home. Comfort everyone who mourns. End the violence, and let many people come to know Jesus. Amen.`,
  gospel: (c) => `Lord, thank You for what You are doing in ${c}. Help more people there to hear the Gospel and believe. Strengthen the Christians who share it, and raise up more workers. Amen.`,
};
/** Where the general prayer would not fit what happened. */
const FITTING: Record<string, (c: string) => string> = {
  "war-tension": (c) => `Father, please keep ${c} from war. Give the leaders on every side calm and wise minds. Help them to talk to each other. Protect the people who live there, and take away their fear. Amen.`,
  "disaster-heat": (c) => `God, please help the people of ${c} in this heat. Protect the old, the babies and the sick. Give everyone clean water and a cool place to rest. Comfort those who have lost someone, and send cooler weather. Amen.`,
  "persec-church-attack": (c) => `Lord Jesus, be with Your churches in ${c}. Comfort the people who have lost their place of worship. Keep them safe when they meet. Help them to build again, and change the hearts of the people who did this. Amen.`,
  "famine-drought": (c) => `Father, please send rain to ${c}. Help the farmers and their families. Give clean water and food to everyone who needs it. Show me how I can help. Amen.`,
};
export const prayerOf = (kind: Kind, country: string, fits = "") => (FITTING[fits] ?? PRAYERS[kind])(the(country));
