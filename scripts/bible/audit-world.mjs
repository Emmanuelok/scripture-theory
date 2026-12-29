// Pre-release network check. Reads public edition metadata and the opening
// chapter of each edition. Never logs verse text or reads user information.
import { setTimeout as sleep } from "node:timers/promises";

const ao = "https://bible.helloao.org/api";
const gb = "https://api.getbible.net/v2";
const review = new Set(["abc_wbt","abt_map","abt_wos","acr_ibs","adt_bsa","aeb_ubs","aeb_wbt","alw_wtw","amn_ana","amn_nai","aoj_fil","aqk_lis","asg_tsc","asj_wbt","bao_ntw","bcf_png","bkw_wbt","bsw_etw","bsw_ltw","buj_twf","bvw_sco","bwc_twf","bwd_wbt","byr_wag","bzj_wbt","car_wbt","cdz_bcs","ceb_ocb","cme_ntw","cmn_cbs","cmn_cbt","cnq_wbt","csy_skb","cth_bcf","cug_wbt","dhg_dol","dhn_twf","djj_wbt","dnv_twf","dwr_ltw","dwu_wbt","eka_lis","ekk_bib","eng_bar","eng_e2t","eng_glw","eng_ojb","eng_t4t","fin_bib","gax_twf","gaz_ebi","gbl_bey","gdf_tsc","gel_wbt","gge_wbt","ghn_ibm","gia_bsa","glw_llu","gmv_etw","gmv_ltw","gof_etw","gof_ltw","gqa_liz","gue_wbt","guf_wbt","gup_kwb","gyl_twf","gyz_sco","hch_wb2","hil_bib","hlt_thb","hne_twf","hre_bth","hru_bcs","hrv_bib","hrw_wbt","hwo_tsc","ibd_wbt","idc_sco","ikz_wbt","isl_316","iyx_wbt","jay_wbt","jnj_etw","jnj_ltw","kan_irv","kdc_014","kdl_ldt","khj_lis","kij_png","klg_wbt","kmh_min","knv_ara","knv_png","krh_itd","kux_wbt","kwo_wbt","lag_wbt","ldb_wbt","lga_sco","lit_bbi","lth_wbt","lyn_twf","mar_cbi","mdy_bse","mey_pbt","mfm_sco","mfo_lis","mfx_ewf","mfx_ltw","mgj_lis","mkw_wbt","mri_2012","mri_bsn","mxm_wbt","mzq_sco","ncf_wbt","nck_wbt","ncr_wbt","nko_ntw","nld_gbv","nmx_png","npi_ncb","nrz_nar","nww_twf","omw_aat","omw_veq","oyd_etw","oyd_ltw","pdo_sco","pga_pbt","plj_tsc","pll_twf","por_onbv","prf_wbt","pub_twf","puu_sco","rhg_ctw","rhg_sco","rif_ati","rif_lti","rif_tti","rki_twf","rmb_wbt","rwo_kar","rwo_raw","san_col","san_kan","sav_wbt","sce_rsp","shr_buk","six_pbt","slk_bib","snp_lam","spa_onbv","srp_onspc","srp_onstl","stw_wbt","sur_itd","swh_onmm","tap_twf","tav_wbt","tbg_nor","tbx_wbt","tel_otsa","tiw_mwb","tuc_oov","tuc_tua","tur_obt","tvn_twf","tyx_wbt","ubu_and","ubu_kal","ubu_nop","urd_gvm","urd_oucv","uri_sil","utr_sco","wbq_bcs","wed_top","wja_sco","wlg_wbt","wol_mbs","xbi_wam","xbi_yan","xsn_liz","yaf_tsc","ydd_afi","yer_lis","yij_wbt","ymp_sil","yns_tsc","yss_yam","yss_yaw","zaj_ppb","zak_wbt","zbu_tsc","zin_wbt","zlu_tsc","ztp_wbt"]);
const extra = "akjv aleppo basque bibelselskap calo che1860 chiunl codex csielizabeth danish danish1819 danish1871 easternarmenian elberfelder esperanto finnish1776 gaelic giovanni gothic japbungo japdenmo japkougo japraguet judson karoli korean livretr luther1545 mal1910 manxgaelic martin norsmb peshitta pohnold polgdanska potawatomi pyharaamattu1933 riveduta rv1858 sahidic sse statenvertaling swahili swedish swekarlxii swekarlxii1873 tausug textusreceptus tpikjpb ukranian ukrogienko westernarmenian westcotthort weymouth wycliffe".split(" ");

async function load(url, html = false) {
  for (let pass = 0; ; pass++) {
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(11000) });
      if (!res.ok) throw Error(String(res.status));
      return await (html ? res.text() : res.json());
    } catch (error) {
      if (pass || error.message === "404") throw error;
      await sleep(650);
    }
  }
}

async function credits(row) {
  const key = new URL(row.website).searchParams.get("id");
  if (!key || !/^[\w-]+$/.test(key)) return;
  const html = await load("https://ebible.org/" + key + "/copr.htm", true);
  const notice = html.replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, "").replace(/<[^>]*>/g," ").replace(/\s+/g," ");
  const credit = /(?:copyright|©|&copy;).{0,230}/i.exec(notice)?.[0] || "";
  const terms = /creativecommons.org\/(?:licenses|publicdomain)\/([a-z-]+\/[.\d]+)/i.exec(html)?.[1] || (/public domain/i.test(notice) ? "PD" : "");
  console.log("NOTICE", JSON.stringify([row.id,terms,credit.split(/you may|this translation|this work|creative commons/i)[0].trim()]));
}
async function inspect(row) {
  const {id} = row;
  if (!/^[\w-]+$/.test(id)) throw Error("id");
  if (review.has(id)) await credits(row).catch(() => {});
  const root = ao + "/" + id;
  const {translation, books} = await load(root + "/books.json");
  if (translation.id !== id || !books?.length) throw Error("index");
  const first = books.find(b => b.totalNumberOfVerses);
  if (!first) throw Error("empty");
  const data = await load(root + "/" + first.id + "/" + first.firstChapterNumber + ".json");
  if (data.translation.id !== id || data.book.id !== first.id ||
    !data.chapter.content.some(line => line.type === "verse" && line.content.some(s => (typeof s === "string" ? s : s.text)?.trim()))) throw Error("chapter");
  if (books.some(b => b.lastChapterNumber - b.firstChapterNumber + 1 !== b.numberOfChapters || !b.totalNumberOfVerses)) console.log("SPARSE", id);
  if ([66,27,39].includes(books.length) && (new Set(books.map(b => b.id)).size !== books.length || books.some(b => b.firstChapterNumber !== 1) || !["GEN","MAT"].includes(books[0].id) || !["MAL","REV"].includes(books.at(-1).id))) console.log("SCOPE",id);
}
async function inspectExtra(id) {
  const root = gb + "/" + id;
  const bible = await load(root + ".json");
  if (bible.abbreviation !== id) throw Error("id");
  const books = Object.values(bible.books);
  const chapters = books.flatMap(b => Object.values(b.chapters));
  const verses = chapters.flatMap(c => Object.values(c.verses));
  if (!verses[0]?.text?.trim()) throw Error("empty");
  console.log("ADDITIONAL",JSON.stringify([id,books.length,chapters.length,verses.length,books[0].nr,books.at(-1).nr,Object.keys(books[0]),Object.keys(chapters[0]),Object.keys(verses[0])]));
}
export async function audit() {
  const {translations} = await load(ao + "/available_translations.json");
  console.log("INVENTORY",translations.length);
  const queue = [...translations.filter(t => t.license), ...extra];
  const total = queue.length;
  let failed = 0;
  await Promise.all(Array.from({length: 8}, async () => {
    while (queue.length) {
      const t = queue.shift();
      try {
        if (typeof t === "string") await inspectExtra(t);
        else await inspect(t);
      } catch (err) {
        failed++;
        console.log("CHECK", t.id || t, String(err.message).slice(0,65));
      }
      if (failed > 70) throw Error("Source unavailable");
      await sleep(90);
    }
  }));
  console.log("AUDITED",total, "READABLE", total - failed, "FAILED",failed);
}
