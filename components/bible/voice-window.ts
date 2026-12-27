import { getBook } from "@/data/bible/canon";
import { picturesFor } from "@/lib/pictures";

/** Windows for the voices heard most; the rest take the picture of the place where they first speak. */
const OWN: Record<string, string> = {
  god: "burning-bush", jesus: "jesus", moses: "tablets", job: "whirlwind", david: "sling", jeremiah: "potter", peter: "rock-key", paul: "chain", jacob: "stars",
  "king-solomon": "temple", joshua: "jericho", "king-saul": "crown", saul: "crown", samuel: "lamp-stand", joseph: "coat", daniel: "lion", elisha: "chariot", isaiah: "coal", ezekiel: "wheels",
  stephen: "laurel", wisdom: "tower", abraham: "stars", elijah: "altar", "angel-of-the-lord": "sun-wings", balaam: "stars", "john-the-baptist": "jordan",
  gabriel: "lilies", deborah: "palms", nehemiah: "rebuilt", gideon: "torch-jar", ruth: "wheat", boaz: "wheat", naomi: "home-road", hannah: "tears", jonah: "great-fish",
  "mary-jesus-mother": "lilies", nathan: "crown", "the-holy-spirit": "pentecost", esther: "sceptre", "queen-esther": "sceptre", rahab: "bound", noah: "ark", adam: "creation", eve: "creation",
  serpent: "shattered", satan: "shattered", pilate: "crown", john: "seven-words", isaac: "altar", rebekah: "jar", aaron: "robe",
};
export function voiceWindow(v: { slug: string; name: string; first: { book: string; chapter: number; verse: number } }): string {
  return OWN[v.slug] ?? picturesFor({ title: v.name, reference: `${getBook(v.first.book)?.name} ${v.first.chapter}:${v.first.verse}` })[0];
}
