import { translations } from "@/data/bible/translations";
import { verseInEveryBible, type VerseIn } from "@/lib/server/bible/chapter";

/** One verse in every Bible we hold, gathered by language: English first, then the rest of the world. */
export default async function EveryTongue({ book, chapter, verse }: { book: string; chapter: number; verse: number }) {
  // A joined verse can have words at a different number. Keep its printed
  // location below the text, and skip editions with no text for this verse.
  const available = (await verseInEveryBible(book, chapter, verse)).filter((r) => r.t && (!r.gap || r.from));
  const rows = available.filter((r) => r.id !== "BSB");
  // Match scripts/facts.mjs, while keeping the two Twi groups easy to find.
  const languages = new Set(available.map((r) => translations[r.id].language.split(" (")[0]));
  const groups: { language: string; native: string; rows: VerseIn[] }[] = [];
  for (const r of rows) {
    const t = translations[r.id];
    const g = groups.find((x) => x.language === t.language);
    if (g) g.rows.push(r);
    else groups.push({ language: t.language, native: t.languageNative, rows: [r] });
  }
  if (!groups.length) return null;
  const [first, ...rest] = groups;
  return (
    <div>
      <p className="max-w-2xl text-[15px] leading-relaxed text-ink-600">
        {available.length} Bibles in {languages.size} {languages.size === 1 ? "language" : "languages"} include this verse.
      </p>
      <Tongue group={first} />
      {rest.length > 0 && <details className="group mt-2">
        <summary className="btn btn-outline mt-4 inline-flex group-open:hidden">
          Show the other translations
        </summary>
        <div>
          {rest.map((g) => (
            <Tongue key={g.language} group={g} />
          ))}
        </div>
      </details>}
    </div>
  );
}

function Tongue({ group }: { group: { language: string; native: string; rows: VerseIn[] } }) {
  return (
    <section aria-label={group.language} className="mt-6 border-t border-ink-200 pt-5 md:grid md:grid-cols-[10rem_minmax(0,1fr)] md:gap-8">
      <h3 className="text-xl leading-tight text-ink-900">
        {group.language}
        {group.native !== group.language && <span className="mt-1 block text-[15px] text-ink-600">{group.native}</span>}
      </h3>
      <ul className="mt-3 space-y-5 md:mt-0">
        {group.rows.map((r) => {
          const t = translations[r.id];
          return (
            <li key={r.id}>
              <p lang={t.iso} dir={t.dir} className="font-serif text-[1.2rem] leading-relaxed text-ink-900">
                {r.t}
              </p>
              <p className="mt-1 text-sm text-ink-600">
                {t.nameEn}{!t.nameEn.toLowerCase().includes(String(t.year).toLowerCase()) && `, ${t.year}`}
                {r.from && <>. Printed there at {r.from.chapter}:{r.from.verse}</>}
              </p>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
