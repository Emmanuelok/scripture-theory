import { translations } from "@/data/bible/translations";
import { verseInEveryBible, type VerseIn } from "@/lib/server/bible/chapter";

/** One verse in every Bible we hold, gathered by language: English first, then the rest of the world. */
export default async function EveryTongue({ book, chapter, verse }: { book: string; chapter: number; verse: number }) {
  const rows = (await verseInEveryBible(book, chapter, verse)).filter((r) => r.id !== "BSB" && r.t && !r.gap);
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
        {rows.length + 1} Bibles in {groups.length} languages, each one made by people and printed as its makers gave it.
      </p>
      <Tongue group={first} />
      <details className="group mt-2">
        <summary className="btn btn-outline mt-4 inline-flex group-open:hidden">
          Show it in {rest.length} more languages
        </summary>
        <div>
          {rest.map((g) => (
            <Tongue key={g.language} group={g} />
          ))}
        </div>
      </details>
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
              <p className="mt-1 text-[14px] text-ink-600">
                {t.nameEn}, {t.year}
                {r.from && <>. Printed there at {r.from.chapter}:{r.from.verse}</>}
              </p>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
