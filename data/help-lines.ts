/* ──────────────────────────────────────────────────────────────────
   Help lines — people to call when prayer alone isn't enough.

   Every number was read on the page named in `source` on the date in
   `checked`. That page belongs to the service itself, to the government, or
   to the network the service is a member of. A number we couldn't confirm
   that way isn't here. Check them all again at least twice a year, and take
   out any that no longer match.
────────────────────────────────────────────────────────────────── */

export type HelpLine = {
  name: string;
  /** What it's for, in a few words. */
  about: string;
  /** As people read it. */
  number: string;
  /** What the phone dials. Left out when the number is only for texts. */
  dial?: string;
  /** Any other way to reach them. */
  also?: string;
  /** Only what the source says. */
  hours?: string;
  source: string;
};

export type HelpCountry = {
  code: string;
  name: string;
  emergency: { number: string; dial: string; source: string };
  /** The first is for anyone who is suicidal or in distress. */
  lines: HelpLine[];
  zones: string[];
};

/** The day every number below was read on its source page. */
export const CHECKED = "2026-12-27";

/** For every other country. */
export const FIND_A_HELPLINE = "https://findahelpline.com/";

export const HELP: HelpCountry[] = [
  {
    code: "GH",
    name: "Ghana",
    zones: ["Africa/Accra"],
    emergency: { number: "112", dial: "112", source: "https://nas.gov.gh/faq.php" },
    lines: [
      { name: "Mental Health Authority", about: "When you're in distress or thinking about suicide", number: "0800 678 678", dial: "0800678678", hours: "Free to call", source: "https://mhaghana.com/support-funding/" },
      { name: "Orange Support Centre", about: "When someone is hurting you, at home or anywhere", number: "0800 111 222", dial: "0800111222", hours: "Free to call", source: "https://www.mogcsp.gov.gh/market-sensitization/" },
    ],
  },
  {
    code: "NG",
    name: "Nigeria",
    zones: ["Africa/Lagos"],
    emergency: { number: "112", dial: "112", source: "https://ncc.gov.ng/media-centre/press-releases/covid-19-nccs-112-national-emergency-number-offers-succour-nigerians" },
    lines: [
      { name: "SURPIN", about: "When you're in distress or thinking about suicide", number: "0800 078 7746", dial: "08000787746", hours: "Free to call, day and night", source: "https://lifeline-international.com/member/nigeria-surpin/" },
      { name: "Mentally Aware Nigeria", about: "When you need someone to talk to", number: "0809 111 6264", dial: "08091116264", also: "or 0811 168 0686", source: "https://mentallyaware.org/resource-centre/" },
      { name: "NAPTIP", about: "Trafficking, and violence at home or anywhere", number: "627", dial: "627", hours: "Free to call", source: "https://naptip.gov.ng/contact-us/" },
    ],
  },
  {
    code: "KE",
    name: "Kenya",
    zones: ["Africa/Nairobi"],
    emergency: { number: "999 or 112", dial: "999", source: "https://nationalpolice.go.ke/sites/default/files/2025-01/NPS%20Service%20Standards.pdf" },
    lines: [
      { name: "Befrienders Kenya", about: "When you're in distress or thinking about suicide", number: "0722 178 177", dial: "+254722178177", source: "https://befrienders.org/find-support-now/befrienders-kenya/" },
      { name: "National GBV Helpline", about: "When someone is hurting you, at home or anywhere", number: "1195", dial: "1195", hours: "Free to call, day and night", source: "https://migecah.go.ke/gbv-prevention-and-response" },
      { name: "Childline Kenya", about: "For children, and anyone worried about one", number: "116", dial: "116", source: "https://childlinekenya.co.ke/contact-us.html" },
    ],
  },
  {
    code: "ZA",
    name: "South Africa",
    zones: ["Africa/Johannesburg"],
    emergency: { number: "10111", dial: "10111", source: "https://www.saps.gov.za/services/cc_10111.php" },
    lines: [
      { name: "Suicide Crisis Helpline (SADAG)", about: "When you're in distress or thinking about suicide", number: "0800 567 567", dial: "0800567567", hours: "Free to call, day and night", source: "https://sadag.org/" },
      { name: "Gender-Based Violence Command Centre", about: "When someone is hurting you, at home or anywhere", number: "0800 428 428", dial: "0800428428", also: "or dial *120*7867#", hours: "Day and night", source: "https://www.gov.za/about-government/government-call-centres-and-help-lines" },
      { name: "Childline", about: "For children, and anyone worried about one", number: "116", dial: "116", source: "https://www.gov.za/about-government/government-call-centres-and-help-lines" },
    ],
  },
  {
    code: "GB",
    name: "United Kingdom",
    zones: ["Europe/London"],
    emergency: { number: "999", dial: "999", source: "https://www.gov.uk/guidance/domestic-abuse-how-to-get-help" },
    lines: [
      { name: "Samaritans", about: "Whatever you're going through", number: "116 123", dial: "116123", hours: "Free to call, day and night", source: "https://samaritans.org/how-we-can-help/contact-samaritan/talk-us-phone/" },
      { name: "National Domestic Abuse Helpline (England)", about: "When someone at home is hurting or controlling you", number: "0808 2000 247", dial: "08082000247", hours: "Free to call, day and night", source: "https://www.nationaldahelpline.org.uk/contact-us/" },
      { name: "Domestic abuse helpline (Scotland)", about: "Abuse at home, and forced marriage", number: "0800 027 1234", dial: "08000271234", source: "https://www.gov.uk/guidance/domestic-abuse-how-to-get-help" },
      { name: "Live Fear Free (Wales)", about: "Abuse at home, and sexual violence", number: "0808 80 10 100", dial: "08088010100", hours: "Day and night", source: "https://www.gov.uk/guidance/domestic-abuse-how-to-get-help" },
      { name: "Domestic and Sexual Abuse Helpline (Northern Ireland)", about: "Abuse at home, and sexual violence", number: "0808 802 1414", dial: "08088021414", source: "https://www.gov.uk/guidance/domestic-abuse-how-to-get-help" },
      { name: "Childline", about: "For children and young people", number: "0800 1111", dial: "08001111", hours: "Free to call, day and night", source: "https://www.childline.org.uk/get-support/contacting-childline/" },
    ],
  },
  {
    code: "IE",
    name: "Ireland",
    zones: ["Europe/Dublin"],
    emergency: { number: "112 or 999", dial: "112", source: "https://www2.hse.ie/mental-health/services-support/get-urgent-help/" },
    lines: [
      { name: "Samaritans", about: "Whatever you're going through", number: "116 123", dial: "116123", hours: "Free to call", source: "https://www2.hse.ie/mental-health/services-support/get-urgent-help/" },
      { name: "Text About It", about: "When it's easier to text", number: "Text HELLO to 50808", hours: "Free to text", source: "https://www2.hse.ie/mental-health/services-support/get-urgent-help/" },
      { name: "Women's Aid", about: "When someone at home is hurting or controlling you", number: "1800 341 900", dial: "1800341900", hours: "Free to call, day and night", source: "https://www.womensaid.ie/about-us/contact-us/" },
      { name: "Childline", about: "For children and young people", number: "1800 66 66 66", dial: "1800666666", hours: "Free to call", source: "https://www2.hse.ie/mental-health/services-support/get-urgent-help/" },
    ],
  },
  {
    code: "US",
    name: "United States",
    zones: ["America/New_York", "America/Chicago", "America/Denver", "America/Phoenix", "America/Los_Angeles", "America/Anchorage", "America/Detroit", "America/Boise", "America/Juneau", "America/Indiana", "America/Kentucky", "America/North_Dakota", "Pacific/Honolulu"],
    emergency: { number: "911", dial: "911", source: "https://www.samhsa.gov/find-support/in-crisis" },
    lines: [
      { name: "988 Suicide & Crisis Lifeline", about: "When you're in distress or thinking about suicide", number: "988", dial: "988", also: "or text 988", hours: "Free, day and night", source: "https://988lifeline.org/get-help/" },
      { name: "National Domestic Violence Hotline", about: "When someone close to you is hurting or controlling you", number: "800 799 7233", dial: "18007997233", also: "or text START to 88788", hours: "Day and night", source: "https://www.thehotline.org/get-help/" },
      { name: "Childhelp", about: "When a child is being hurt", number: "800 422 4453", dial: "18004224453", also: "or text GO to the same number", source: "https://childhelphotline.org/contact-us/" },
    ],
  },
  {
    code: "CA",
    name: "Canada",
    zones: ["America/Toronto", "America/Vancouver", "America/Edmonton", "America/Winnipeg", "America/Halifax", "America/St_Johns", "America/Regina", "America/Moncton", "America/Whitehorse", "America/Yellowknife", "America/Iqaluit", "America/Glace_Bay", "America/Swift_Current", "America/Montreal", "America/Goose_Bay"],
    emergency: { number: "911", dial: "911", source: "https://www.canada.ca/en/public-health/services/mental-health-services/mental-health-get-help.html" },
    lines: [
      { name: "9-8-8 Suicide Crisis Helpline", about: "When you're thinking about suicide, or worried about someone", number: "988", dial: "988", also: "or text 988", hours: "Day and night", source: "https://988.ca/about" },
      { name: "Hope for Wellness", about: "For First Nations, Inuit and Métis people", number: "1 855 242 3310", dial: "18552423310", hours: "Free to call", source: "https://www.canada.ca/en/public-health/services/mental-health-services/mental-health-get-help.html" },
      { name: "Kids Help Phone", about: "For children and young people", number: "1 800 668 6868", dial: "18006686868", also: "or text CONNECT to 686868", hours: "Free to call", source: "https://www.canada.ca/en/public-health/services/mental-health-services/mental-health-get-help.html" },
    ],
  },
  {
    code: "AU",
    name: "Australia",
    zones: ["Australia/"],
    emergency: { number: "000", dial: "000", source: "https://1800respect.org.au/" },
    lines: [
      { name: "Lifeline", about: "When you're in distress or thinking about suicide", number: "13 11 14", dial: "131114", also: "or text 0477 13 11 14", hours: "Day and night", source: "https://www.lifeline.org.au/131114" },
      { name: "1800RESPECT", about: "Abuse at home, and sexual violence", number: "1800 737 732", dial: "1800737732", also: "or text 0458 737 732", hours: "Day and night", source: "https://1800respect.org.au/" },
      { name: "Kids Helpline", about: "For children and young people", number: "1800 55 1800", dial: "1800551800", hours: "Free to call, day and night", source: "https://www.kidshelpline.com.au/get-help/phone-counselling/" },
    ],
  },
  {
    code: "IN",
    name: "India",
    zones: ["Asia/Kolkata", "Asia/Calcutta"],
    emergency: { number: "112", dial: "112", source: "https://www.ncw.gov.in/other-useful-helplines" },
    lines: [
      { name: "Tele MANAS", about: "When you're in distress or thinking about suicide", number: "14416", dial: "14416", also: "or 1800 89 14416", hours: "Free to call, day and night", source: "https://dghs.mohfw.gov.in/national-mental-health-programme.php" },
      { name: "Women Helpline", about: "For women facing violence, at home or anywhere", number: "181", dial: "181", hours: "Day and night", source: "https://www.pib.gov.in/PressReleasePage.aspx?PRID=2116557" },
      { name: "Childline", about: "For children, and anyone worried about one", number: "1098", dial: "1098", hours: "Free to call, day and night", source: "https://www.ncw.gov.in/other-useful-helplines" },
    ],
  },
  {
    code: "PH",
    name: "Philippines",
    zones: ["Asia/Manila"],
    emergency: { number: "911", dial: "911", source: "https://ehotlines.e.gov.ph/" },
    lines: [
      { name: "NCMH Crisis Hotline", about: "When you're in distress or thinking about suicide", number: "1553", dial: "1553", also: "or 1800 1888 1553, or 0917 899 8727", hours: "Day and night", source: "https://pia.gov.ph/news/luzon/doh-mental-health-programs-crisis-hotlines-available-this-undas/" },
      { name: "Police Women and Children Protection Center", about: "When someone is hurting you or a child", number: "0919 777 7377", dial: "+639197777377", hours: "Day and night", source: "https://iacvawc.gov.ph/national-directory-for-vaw-services/" },
    ],
  },
  {
    code: "BR",
    name: "Brazil",
    zones: ["America/Sao_Paulo", "America/Bahia", "America/Fortaleza", "America/Recife", "America/Manaus", "America/Belem", "America/Cuiaba", "America/Campo_Grande", "America/Porto_Velho", "America/Boa_Vista", "America/Maceio", "America/Araguaina", "America/Santarem", "America/Rio_Branco", "America/Noronha"],
    emergency: { number: "192 (ambulance) or 190 (police)", dial: "192", source: "https://www.gov.br/saude/pt-br/assuntos/saude-de-a-a-z/s/suicidio-prevencao" },
    lines: [
      { name: "CVV", about: "When you're in distress or thinking about suicide", number: "188", dial: "188", hours: "Free to call, day and night", source: "https://cvv.org.br/" },
      { name: "Ligue 180", about: "For women facing violence, at home or anywhere", number: "180", dial: "180", hours: "Free to call, day and night", source: "https://www.gov.br/mulheres/pt-br/ligue180" },
    ],
  },
];

/** The country this device's own clock and language settings suggest. Nothing is looked up or sent. */
export function guessHelpCountry(zone: string, languages: readonly string[]): HelpCountry | undefined {
  const byZone = HELP.find((c) => c.zones.some((z) => zone === z || zone.startsWith(z.endsWith("/") ? z : `${z}/`)));
  if (byZone) return byZone;
  // A time zone we know nothing about says "somewhere else". Only fall back
  // to the language's region when the device gives no zone at all.
  if (zone && zone !== "UTC") return undefined;
  for (const tag of languages) {
    const region = tag.split("-").find((p, i) => i > 0 && /^[A-Z]{2}$/i.test(p));
    const hit = region && HELP.find((c) => c.code === region.toUpperCase());
    if (hit) return hit;
  }
  return undefined;
}
