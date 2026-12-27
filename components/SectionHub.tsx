import { nested } from "@/lib/quote";
import Link from "next/link";
import { PageHero } from "@/components/ui/Tile";
import { LinkCard, NightPanel, Page, Reveal, ScriptureBand, Section } from "@/components/ui/kit";
import { Glyph } from "@/components/ui/Glyph";
import { getSection, type NavItem, type SectionId } from "@/lib/site-map";

/* ──────────────────────────────────────────────────────────────────
   SectionHub — a room's front door, generated from the site map.

   Used for the rooms that had no hub of their own (Grow, Together):
   an opening, three "start here" doors, then every page in the room
   grouped the same way the menus group them.
────────────────────────────────────────────────────────────────── */

export default function SectionHub({
  id,
  title,
  titleAccent,
  intro,
  scripture,
  scriptureRef,
  start,
  closing,
}: {
  id: SectionId;
  title: string;
  titleAccent: string;
  intro: string;
  scripture: string;
  scriptureRef: string;
  /** Three doors for someone who doesn't know where to begin. */
  start: { href: string; label: string; when: string }[];
  closing: { text: string; reference: string };
}) {
  const section = getSection(id);
  const find = (href: string): NavItem | undefined =>
    section.groups.flatMap((g) => g.items).find((i) => i.href === href);

  return (
    <Page>
      <PageHero
        eyebrow={section.title}
        title={title}
        titleAccent={titleAccent}
        intro={intro}
        scripture={scripture}
        scriptureRef={scriptureRef}
        aside={
          <NightPanel>
            <div className="text-[13px] font-medium text-[rgb(var(--gold-bright))]">
              Not sure where to begin?
            </div>
            <ol className="mt-5 space-y-2">
              {start.map((door, i) => {
                const item = find(door.href);
                return (
                  <li key={door.href}>
                    <Link
                      href={door.href}
                      className="group flex items-center gap-4 rounded-2xl border border-white/10 bg-white/[0.04] p-4 transition-colors duration-200 hover:border-white/25 hover:bg-white/10"
                    >
                      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-white/10 text-[rgb(var(--gold-bright))]">
                        {item ? (
                          <Glyph id={item.glyph} size={19} strokeWidth={1.6} />
                        ) : (
                          <span className="font-serif text-lg">{i + 1}</span>
                        )}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-xs text-white/60">{door.when}</span>
                        <span className="mt-0.5 block font-serif text-lg leading-snug text-white">{door.label}</span>
                      </span>
                      <span aria-hidden className="text-white/40 transition-transform duration-200 group-hover:translate-x-1 group-hover:text-white">
                        →
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ol>
          </NightPanel>
        }
      />

      {section.groups.map((group) => (
        <Section key={group.id} eyebrow={section.title} title={group.title} id={group.id}>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {group.items.map((item, i) => (
              <Reveal key={item.href} delay={Math.min(i, 5) * 50}>
                <LinkCard
                  href={item.href}
                  title={item.title}
                  desc={item.desc}
                  glyph={item.glyph}
                  badge={item.badge}
                  className="h-full"
                />
              </Reveal>
            ))}
          </div>
        </Section>
      ))}

      <ScriptureBand text={<>&ldquo;{nested(closing.text)}&rdquo;</>} reference={closing.reference} />
    </Page>
  );
}
