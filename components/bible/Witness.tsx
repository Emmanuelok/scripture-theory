import Link from "next/link";
import { Arch } from "@/components/ui/Glass";
import { getBook } from "@/data/bible/canon";
import { FIRST_HEARERS } from "@/data/first-hearers";
import { voiceWindow } from "@/components/bible/voice-window";
import { referenceHref } from "@/lib/reference";
import { nested } from "@/lib/quote";
import { witnessOf } from "@/lib/server/bible/voices";

const count = (n: number) => `${n.toLocaleString("en")} ${n === 1 ? "verse" : "verses"}`;

/** Who says a verse, who else is heard beside it, and what the book says of itself. */
export default async function Witness({ book, chapter, verse }: { book: string; chapter: number; verse: number }) {
  const { says, near, perhaps, aloud } = await witnessOf(book, chapter, verse);
  const own = FIRST_HEARERS[book];
  const name = getBook(book)?.name;
  return (
    <div className="witness">
      {says.slice(0, 2).map((v) => (
        <Link key={v.slug} href={`/bible/voices/${v.slug}`} className="witness-voice">
          <Arch name={voiceWindow(v)} />
          <span className="min-w-0">
            <span className="block text-[15px] text-white/80">{says.length > 1 ? "One who speaks here" : "Who says it"}</span>
            <span className="block font-display text-3xl leading-tight text-white md:text-4xl">{v.name}</span>
            {perhaps && <span className="mt-1 block text-[15px] text-white/80">Readers differ on whether the speech runs this far.</span>}
            <span className="mt-1 block text-[15px] text-[rgb(var(--gold))]">Read all {count(v.verses)}</span>
          </span>
        </Link>
      ))}
      {!says.length && (
        <div className="witness-voice">
          <span><span className="block text-[15px] text-white/80">Who says it</span><span className="block font-display text-3xl leading-tight text-white">{aloud ? "The book doesn’t say" : `The one who wrote ${name}`}</span></span>
        </div>
      )}
      <div className="witness-more">
        {near.length > 0 && (
          <div>
            <h3 className="font-sans text-[15px] font-medium tracking-normal text-white/80">Heard close by</h3>
            <p className="mt-1.5 flex flex-wrap gap-x-5 gap-y-1">{near.map((v) => <Link key={v.slug} href={`/bible/voices/${v.slug}`} className="link-underline text-xl text-white">{v.name}</Link>)}</p>
          </div>
        )}
        {own && (
          <div>
            <h3 className="font-sans text-[15px] font-medium tracking-normal text-white/80">How {name} names itself</h3>
            <p className="mt-1.5 font-serif text-xl leading-snug text-white">“{nested(own.words)}”</p>
            <Link href={referenceHref(own.reference) ?? "/bible"} className="link-underline mt-1 inline-block text-[15px] text-[rgb(var(--gold))]">{own.reference}</Link>
          </div>
        )}
      </div>
    </div>
  );
}
