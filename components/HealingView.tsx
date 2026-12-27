"use client";

import { useState } from "react";
import Link from "next/link";
import { useProfile, type HealingRequest } from "@/lib/profile";
import { toast } from "@/lib/shell";
import CareNote from "@/components/CareNote";
import { usePracticeBegin, scrollToPractice } from "@/components/practice/PracticeBegin";
import { Field, KeptNote } from "@/components/practice/parts";
import { EmptyState } from "@/components/ui/kit";

function newId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

const JOURNAL = "healing-journal";

const STATUS_LABEL: Record<HealingRequest["status"], string> = {
  praying: "Still praying",
  improving: "Improving",
  answered: "Answered, thanks be to God",
  released: "Released into His hands",
};

export default function HealingView() {
  const { profile, update, mounted } = useProfile();
  const requests = profile.healing ?? [];
  const [adding, setAdding] = useState(false);
  const [who, setWho] = useState("");
  const [forWhat, setForWhat] = useState("");
  const [typing, setTyping] = useState("");

  // "Begin" in the page header goes straight to the journal with the form open.
  usePracticeBegin(() => {
    setAdding(true);
    scrollToPractice(JOURNAL);
  });

  if (!mounted) return <div className="skeleton h-64 !rounded-3xl" aria-busy="true" />;

  function add() {
    if (!who.trim() || !forWhat.trim()) return;
    const r: HealingRequest = {
      id: newId(),
      who: who.trim(),
      forWhat: forWhat.trim(),
      startedAt: new Date().toISOString(),
      status: "praying",
    };
    update({ healing: [r, ...requests] });
    setWho("");
    setForWhat("");
    setAdding(false);
    toast("Added to your healing journal");
  }

  function patchOne(id: string, patch: Partial<HealingRequest>) {
    update({ healing: requests.map((r) => (r.id === id ? { ...r, ...patch } : r)) });
  }

  function deleteOne(id: string) {
    if (typeof window !== "undefined" && window.confirm("Delete this prayer record?")) {
      update({ healing: requests.filter((r) => r.id !== id) });
    }
  }

  function appendUpdate(id: string, note: string) {
    const r = requests.find((x) => x.id === id);
    if (!r) return;
    patchOne(id, {
      updates: [{ at: new Date().toISOString(), note }, ...(r.updates ?? [])],
    });
  }

  return (
    <div className="space-y-10">
      <section className="surface-night relative overflow-hidden rounded-[2rem] border p-6 shadow-lift md:p-10">
        <span aria-hidden className="night-wash" />
        <div className="relative">
          <div className="text-[11px] font-medium uppercase tracking-[0.2em] text-[rgb(var(--gold-bright))]">
            James 5:14-16
          </div>
          <h2 className="mt-2 font-serif text-3xl leading-tight text-white md:text-4xl">
            "Is anyone among you sick?"
          </h2>
          <p className="mt-4 max-w-3xl font-serif text-lg leading-relaxed text-white/85">
            "Let him call for the elders of the church, and let them pray over him, anointing him
            with oil in the name of the Lord. And the prayer of faith will save the sick, and the
            Lord will raise him up. And if he has committed sins, he will be forgiven. Confess your
            trespasses to one another, and pray for one another, that you may be healed."
          </p>
        </div>
      </section>

      <Section title="Before you pray" eyebrow="One">
        <ul className="space-y-3 text-ink-800 leading-relaxed">
          <li><strong>Confession.</strong> James pairs healing with confession. Bring sin into the light first (1 John 1:9). Not all illness has a moral cause, but unconfessed sin can hinder prayer (1 Pet 3:7).</li>
          <li><strong>Forgive.</strong> Walk the <Link href="/forgive" className="link-underline text-flame-700">forgiveness path</Link> if bitterness is alive. Jesus tied healing to forgiveness (Matt 9:2-6).</li>
          <li><strong>Call the elders.</strong> Don't pray alone if you can help it, because healing prayer is something the church does together and in person. Ask your local pastors or two mature believers to come.</li>
          <li><strong>Anoint with oil.</strong> Use plain olive oil, a small dab on the forehead. The oil is a sign, not magic, and it shows outwardly what the Spirit is doing.</li>
        </ul>
      </Section>

      <Section title="The prayer of faith" eyebrow="Two">
        <p className="card p-6 font-serif text-lg italic leading-relaxed text-ink-800 md:p-8 md:text-xl md:leading-relaxed">
          Lord Jesus, You are the same yesterday, today, and forever (Heb 13:8). By Your stripes
          we are healed (Isa 53:5). You bore our sicknesses and carried our sorrows. We come now
          for ____ — for healing of body, of soul, of relationship, of mind. We anoint with oil
          in Your name. Stretch out Your hand to touch and restore. We trust You with the outcome,
          whether by sudden miracle, by the slow gift of medicine, or by Your perfect "no" that
          we will not understand until we see You face to face. Whatever You do, we will love You.
          In Your name, amen.
        </p>
      </Section>

      <Section title="When God says 'wait' or 'no'" eyebrow="Three">
        <ul className="space-y-3 text-ink-800 leading-relaxed text-sm">
          <li>Paul prayed three times for the thorn to be removed. The answer was: <em>"My grace is sufficient for you, for My strength is made perfect in weakness"</em> (2 Cor 12:7-10). Paul stopped asking, but he did not stop trusting.</li>
          <li>Not every "no" means a hidden sin. Some of this remains a mystery, and some of God's most beloved have not yet been healed.</li>
          <li>Continue medical care. Doctors, surgeons, and medication are also gifts of God's providence (Col 4:14, "Luke the beloved physician"). Faith and medicine are not enemies.</li>
          <li>Whatever the outcome, the deepest healing is to know God Himself. <em>"This is eternal life: that they may know You."</em> (John 17:3)</li>
        </ul>
      </Section>

      <section id={JOURNAL} tabIndex={-1} className="card scroll-mt-24 p-6 outline-none md:p-8">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <div className="eyebrow">Healing journal</div>
            <h2 className="mt-1 font-serif text-3xl text-ink-900">Whom are we praying for?</h2>
          </div>
          <button
            type="button"
            onClick={() => setAdding((v) => !v)}
            aria-expanded={adding}
            className={adding ? "btn btn-outline" : "btn btn-primary"}
          >
            {adding ? "Cancel" : "+ Add a request"}
          </button>
        </div>
        <KeptNote className="mt-3">
          Names and notes stay on this device. You can choose to sync them, and then they&apos;re locked before they leave it.
        </KeptNote>

        {adding && (
          <form
            className="mt-6 space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              add();
            }}
          >
            <Field label="Who" htmlFor="heal-who">
              <input
                id="heal-who"
                value={who}
                onChange={(e) => setWho(e.target.value)}
                placeholder="My mother · Myself · J.M."
                autoComplete="off"
                autoFocus
                className="input"
              />
            </Field>
            <Field label="For what" htmlFor="heal-what">
              <textarea
                id="heal-what"
                value={forWhat}
                onChange={(e) => setForWhat(e.target.value)}
                rows={3}
                placeholder="Cancer in the lymph nodes · depression · marriage healing · chronic pain…"
                className="input"
              />
            </Field>
            <button type="submit" disabled={!who.trim() || !forWhat.trim()} className="btn btn-primary">
              Begin praying
            </button>
          </form>
        )}
        <CareNote text={`${forWhat}\n${typing}`} className="mt-6" />

        {requests.length > 0 ? (
          <ul className="mt-6 space-y-3">
            {requests.map((r) => (
              <RequestCard
                key={r.id}
                r={r}
                onPatch={(p) => patchOne(r.id, p)}
                onDelete={() => deleteOne(r.id)}
                onUpdate={(note) => appendUpdate(r.id, note)}
                onTyping={setTyping}
              />
            ))}
          </ul>
        ) : (
          !adding && (
            <div className="mt-6">
              <EmptyState glyph="heal" title="No one here yet.">
                Add the first person you are praying for. You can note what changes over time.
              </EmptyState>
            </div>
          )
        )}
      </section>
    </div>
  );
}

function Section({
  title,
  eyebrow,
  children,
}: {
  title: string;
  eyebrow: string;
  children: React.ReactNode;
}) {
  return (
    <section className="reveal">
      <div className="eyebrow">Step {eyebrow}</div>
      <h2 className="mt-1 font-serif text-3xl text-ink-900">{title}</h2>
      <div className="mt-4 max-w-prose">{children}</div>
    </section>
  );
}

function RequestCard({
  r,
  onPatch,
  onDelete,
  onUpdate,
  onTyping,
}: {
  r: HealingRequest;
  onPatch: (p: Partial<HealingRequest>) => void;
  onDelete: () => void;
  onUpdate: (note: string) => void;
  onTyping: (note: string) => void;
}) {
  const [note, setNote] = useState("");
  const [adding, setAdding] = useState(false);
  return (
    <li className="rounded-2xl border border-ink-200 bg-card-subtle p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="font-serif text-lg text-ink-900">{r.who}</div>
          <div className="mt-0.5 text-sm leading-relaxed text-ink-700">{r.forWhat}</div>
          <div className="mt-1 text-xs text-ink-500">
            Began {new Date(r.startedAt).toLocaleDateString()}
          </div>
        </div>
        <label className="block">
          <span className="sr-only">Status for {r.who}</span>
          <select
            value={r.status}
            onChange={(e) => onPatch({ status: e.target.value as HealingRequest["status"] })}
            className="input !w-auto !rounded-full !py-2 !pl-4 !pr-8 text-xs"
          >
            {(Object.keys(STATUS_LABEL) as HealingRequest["status"][]).map((k) => (
              <option key={k} value={k}>
                {STATUS_LABEL[k]}
              </option>
            ))}
          </select>
        </label>
      </div>

      {r.updates && r.updates.length > 0 && (
        <ul className="mt-3 space-y-1.5 border-l border-ink-200 pl-3 text-xs leading-relaxed text-ink-600">
          {r.updates.map((u, i) => (
            <li key={i}>
              <span className="text-flame-700">{new Date(u.at).toLocaleDateString()}:</span> {u.note}
            </li>
          ))}
        </ul>
      )}

      <div className="mt-3 flex flex-wrap items-center gap-2">
        {!adding ? (
          <button type="button" onClick={() => setAdding(true)} className="btn btn-ghost btn-sm -ml-2 text-flame-700">
            + Add update
          </button>
        ) : (
          <form
            className="flex w-full flex-wrap gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              if (note.trim()) {
                onUpdate(note.trim());
                setNote("");
                setAdding(false);
              }
            }}
          >
            <label className="min-w-0 flex-1 basis-56">
              <span className="sr-only">Update for {r.who}</span>
              <input
                value={note}
                onChange={(e) => {
                  setNote(e.target.value);
                  onTyping(e.target.value);
                }}
                placeholder="What changed? What did God show you?"
                autoFocus
                className="input !py-2 text-sm"
              />
            </label>
            <button type="submit" className="btn btn-primary btn-sm">
              Save
            </button>
            <button type="button" onClick={() => setAdding(false)} className="btn btn-ghost btn-sm">
              Cancel
            </button>
          </form>
        )}
        <button type="button" onClick={onDelete} className="btn btn-ghost btn-sm -mr-2 ml-auto text-ink-500">
          Delete
        </button>
      </div>
    </li>
  );
}
