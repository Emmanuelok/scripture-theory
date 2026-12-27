import Link from "next/link";
import { PageHero, Tile } from "@/components/ui/Tile";
import { Glyph } from "@/components/ui/Glyph";
import CareNote from "@/components/CareNote";
import quotations from "@/data/quotes/app.json";
import { quotesFrom } from "@/lib/quote";
import { FACTS } from "@/lib/facts";

// Scripture, cut from our own Bible files (see lib/quote.ts).
const bible = quotesFrom(quotations);

export const metadata = {
  title: "Help — Scripture Theory",
  description:
    "Answers to the most common questions about Scripture Theory: how to install it, what's stored where, how to share a verse, how to find a church, and how to use the Path, the Secret Place, household sharing, and the Prayer Wall.",
};

type Q = { q: string; a: React.ReactNode };

const SECTIONS: { title: string; eyebrow: string; questions: Q[] }[] = [
  {
    eyebrow: "Getting started",
    title: "First questions",
    questions: [
      {
        q: "What is Scripture Theory?",
        a: (
          <>
            It's a JESUS-centered, inter-denominational platform for daily life with God. You can
            read the Bible in {FACTS.bibles} translations and {FACTS.bibleLanguages} languages, pray with the global Body, walk the
            discipleship Path, keep a Secret Place, and find a local church. We are not a
            denomination, we do not sell ads, and what you keep stays on your device unless you
            choose to send it or turn on sync.
          </>
        ),
      },
      {
        q: "Is it free?",
        a: (
          <>
            Yes, all of it, including the Bible, the Daily Office, the Secret Place, the Prayer
            Wall, the Path, and the church finder. There is no premium tier. If you want to support
            the work, see{" "}
            <Link href="/give" className="text-flame-700 hover:underline">
              /give
            </Link>
            .
          </>
        ),
      },
      {
        q: "Do I need an account?",
        a: (
          <>
            No. Almost everything works without one, and your reading, journal, prayers, fasts, and
            Path progress stay on this device. You need one to post where others can read, join a
            group, ask to meet a pastor, or claim a church. You choose a name and a passphrase, and
            we don&apos;t ask for an email address. Accounts are for people aged 16 and over. Sync is a
            separate switch, off until you turn it on. See{" "}
            <Link href="/account" className="text-flame-700 hover:underline">
              /account
            </Link>
            .
          </>
        ),
      },
      {
        q: "What if I forget my passphrase?",
        a: (
          <>
            Use the recovery key you were shown when you made your account. On{" "}
            <Link href="/account" className="text-flame-700 hover:underline">
              /account
            </Link>
            , choose &ldquo;I forgot my passphrase&rdquo;, and enter your name, the key and a new passphrase. You
            get a new key and every other device is signed out. We have no email address for you
            and keep no copy of the key, so without it nobody can open your account, not even us.
            If you still know your passphrase, you can make a new key on the same page.
          </>
        ),
      },
    ],
  },
  {
    eyebrow: "Install & offline",
    title: "Make it feel like an app",
    questions: [
      {
        q: "How do I install it on my phone or computer?",
        a: (
          <>
            On Android, Chrome or Edge, an Install banner appears the first time you visit on
            mobile, and installing takes one tap. In Safari on iPhone or iPad, tap the Share
            button, then "Add to Home Screen." It will open full-screen with its own icon and work
            offline.
          </>
        ),
      },
      {
        q: "Does it work offline?",
        a: (
          <>
            Yes, for any page you've already visited. Bible chapters you've opened are cached. If
            you lose signal mid-walk, the Secret Place, Daily Office, and any chapter you read this
            week are still there.
          </>
        ),
      },
    ],
  },
  {
    eyebrow: "Privacy",
    title: "What's stored where",
    questions: [
      {
        q: "What lives on my device versus your servers?",
        a: (
          <>
            <strong>Never leaves your device:</strong> the Secret Place (journal, confessions,
            prayers, and gratitudes), Bible highlights and notes, reading-plan progress, and your
            reading and display settings.{" "}
            <strong>Saved to your account only if you turn on sync:</strong> the everyday records you
            leave ticked there, such as your name, language, fasts, Path stages, course progress,
            memory verses and saved pages.{" "}
            <strong>Synced only if you tick them one by one:</strong> the people you pray for or
            disciple, forgiveness walks, examens, healing requests, listening prayer, and marriage and
            parenting notes. These are locked on your device first, so we can&apos;t read them. Sync
            stays off until you switch it on at /account, even when you're signed in.{" "}
            <strong>Sent only when you act:</strong> a Prayer Wall request, a testimony, a request to a
            pastor, joining a group, claiming a church, a yes on the Wall of Yeses, or feedback. Each
            sends just that item. Once you join a group, it can see which Foundations weeks you
            finish.{" "}
            <strong>Public:</strong> only what you choose to post publicly, such as a Prayer Wall
            request (without your name unless you add one), a testimony, or your name on the Wall of
            Yeses. If you ask to be counted there without being shown, we keep only the number.
          </>
        ),
      },
      {
        q: "Can I delete everything?",
        a: (
          <>
            Yes. On{" "}
            <Link href="/me" className="text-flame-700 hover:underline">
              /me
            </Link>{" "}
            there is an "Erase everything" button that wipes every walk on this device. Clearing what
            sync saved, or deleting your account with everything you posted, is on{" "}
            <Link href="/account" className="text-flame-700 hover:underline">
              /account
            </Link>
            .
          </>
        ),
      },
      {
        q: "How do I back my data up?",
        a: (
          <>
            On{" "}
            <Link href="/me" className="text-flame-700 hover:underline">
              /me
            </Link>{" "}
            there is a passphrase-encrypted backup. Download it, keep it wherever you like, and
            restore it on any device with the same passphrase.
          </>
        ),
      },
    ],
  },
  {
    eyebrow: "Bible reader",
    title: "Reading & sharing",
    questions: [
      {
        q: "How do I share a verse with a friend?",
        a: (
          <>
            Tap any verse in the Bible reader and a dialog opens with Highlight, Bookmark, Copy,
            Share text, Share as image, and Cross-references. The image is 1080×1080 and ready for
            any social platform. Each verse also has its own page (e.g. /verse/john/3/16) that you
            can text to someone directly.
          </>
        ),
      },
      {
        q: "Why so many translations?",
        a: (
          <>
            Because no single English translation captures everything, and most of the world doesn't
            read English. Every translation we keep is a named, published translation that is in the
            public domain or openly licensed by its makers. (Where the ESV is offered, it comes live
            from its publisher and is not kept.) We never machine-translate Scripture. See{" "}
            <Link href="/bible/translations" className="text-flame-700 hover:underline">
              /bible/translations
            </Link>
            .
          </>
        ),
      },
      {
        q: "Can I change the text size or fonts?",
        a: (
          <>
            Yes. In the Bible reader, the size controls are at the top (S / M / L / XL). For
            site-wide accessibility settings, such as a dyslexia-friendly font, high contrast,
            reduced motion, and link underlines that are always visible, see{" "}
            <Link href="/accessibility" className="text-flame-700 hover:underline">
              /accessibility
            </Link>
            .
          </>
        ),
      },
    ],
  },
  {
    eyebrow: "The Path",
    title: "Discipleship & pastor handoff",
    questions: [
      {
        q: "What's The Path?",
        a: (
          <>
            It's a twelve-stage path, grounded in Scripture, that runs from your first encounter
            with Jesus to discipling someone else (2 Tim 2:2). You mark each stage as you walk it. Stages 3
            (Confess & Baptize) and 7 (Belong) need a local pastor's hand, so you can ask to be
            introduced to one we have checked in your city, where there is one.
          </>
        ),
      },
      {
        q: "I'm a pastor. How do I receive newcomers?",
        a: (
          <>
            Sign in at{" "}
            <Link href="/account" className="text-flame-700 hover:underline">
              /account
            </Link>
            , then claim your church at{" "}
            <Link href="/connect/claim" className="text-flame-700 hover:underline">
              /connect/claim
            </Link>
            . An administrator checks that you serve there before anyone&apos;s request reaches you. After
            that, when someone in your city asks for an introduction, it appears on your dashboard at{" "}
            <Link href="/connect/dashboard" className="text-flame-700 hover:underline">
              /connect/dashboard
            </Link>
            .
          </>
        ),
      },
    ],
  },
  {
    eyebrow: "Household & sharing",
    title: "Several believers on one device",
    questions: [
      {
        q: "Can my family share one device?",
        a: (
          <>
            Yes. On{" "}
            <Link href="/me" className="text-flame-700 hover:underline">
              /me
            </Link>
            , tap the avatar in the top-right of the dark header, where it asks "Whose walk is
            this?" Each walk has its own profile, reading progress, and Bible marks, while the theme
            and language stay shared. There is no lock between them, so anyone holding the device can
            open any of them. Removing someone erases everything of theirs from the device.
          </>
        ),
      },
      {
        q: "Is the Prayer Wall safe?",
        a: (
          <>
            Anyone can read it, so please don&apos;t post anything that could identify you or someone else
            if that would be dangerous. Only people with an account can post, no name is shown unless
            you add one, and each person can post up to five requests a day. A moderator reads your
            first three before they show, and after that any that our checks notice. You can report a
            post or block its writer. Three reports take a post down until a moderator has looked.
            There are no private messages or replies.
          </>
        ),
      },
      {
        q: "What if I'm in danger, or can't go on?",
        a: (
          <>
            If you or someone else is in danger now, call your local emergency number. For someone to
            talk to, these are lines we have checked, and there are more at{" "}
            <a href="https://findahelpline.com/" target="_blank" rel="noopener noreferrer" className="text-flame-700 hover:underline">
              findahelpline.com
            </a>
            . Nobody here is on call, and we can&apos;t see what you write on your own device.
            <CareNote className="mt-3" />
          </>
        ),
      },
    ],
  },
  {
    eyebrow: "Trouble",
    title: "When something is off",
    questions: [
      {
        q: "What if something looks wrong, a verse seems mistranslated, or a feature is broken?",
        a: (
          <>
            Please tell us on the{" "}
            <Link href="/feedback" className="text-flame-700 hover:underline">
              feedback page
            </Link>
            . If a passage feels
            off, it might be the translation (some 1611 KJV phrasings are jarring to modern ears,
            for instance), so try switching to another one at the top of the chapter.
          </>
        ),
      },
      {
        q: "How do I find a specific Bible book or chapter?",
        a: (
          <>
            On{" "}
            <Link href="/bible" className="text-flame-700 hover:underline">
              /bible
            </Link>{" "}
            there's a "Find a book" search and grouped book lists (The Law, The Gospels, Paul's Letters,
            etc.). You can also type the reference into{" "}
            <Link href="/search" className="text-flame-700 hover:underline">
              /search
            </Link>
            , which understands references and searches the full text.
          </>
        ),
      },
    ],
  },
];

export default function HelpPage() {
  return (
    <section className="mx-auto max-w-4xl px-5 pt-12 pb-24">
      <PageHero
        eyebrow="Help"
        title="Answers to the questions"
        titleAccent="people ask most"
        intro="Here you'll find what the platform does and doesn't do, where your data lives, and how to use the parts most people miss."
      />

      {/* Quick links */}
      <div className="mt-10 grid sm:grid-cols-2 lg:grid-cols-3 gap-3 md:gap-4">
        <Tile
          href="/start"
          eyebrow="New here?"
          title="Begin"
          sub="Four short questions, then we meet you where you are."
          glyph={<Glyph id="door" size={48} />}
        />
        <Tile
          href="/new-believer"
          eyebrow="Just said yes to Jesus?"
          title="First 30 Days"
          sub="A daily pathway for new believers."
          glyph={<Glyph id="lamp" size={48} />}
        />
        <Tile
          href="/account"
          eyebrow="Optional"
          title="Sign in / sync"
          sub="A name and a passphrase, no email address. Sync stays off until you turn it on."
          glyph={<Glyph id="key" size={48} />}
        />
      </div>

      {/* FAQ sections */}
      <div className="mt-14 space-y-12">
        {SECTIONS.map((s) => (
          <section key={s.title}>
            <div className="border-b border-ink-200 pb-3 mb-5">
              <div className="text-[10px] uppercase tracking-[0.18em] text-flame-700">
                {s.eyebrow}
              </div>
              <h2 className="font-serif text-2xl md:text-3xl text-ink-900 mt-1">{s.title}</h2>
            </div>
            <div className="space-y-3">
              {s.questions.map((q, i) => (
                <details
                  key={q.q}
                  className="group rounded-2xl border border-ink-200 bg-card overflow-hidden"
                  open={i === 0}
                >
                  <summary className="cursor-pointer list-none p-5 flex items-baseline justify-between gap-3 hover:bg-card-subtle transition-colors">
                    <span className="font-serif text-ink-900">{q.q}</span>
                    <span className="text-flame-700 text-xl transition-transform group-open:rotate-45">
                      +
                    </span>
                  </summary>
                  <div className="px-5 pb-5 text-sm text-ink-700 leading-relaxed">{q.a}</div>
                </details>
              ))}
            </div>
          </section>
        ))}
      </div>

      <div className="mt-14 rounded-3xl bg-ink-900 text-ink-50 p-8 md:p-10 text-center relative overflow-hidden">
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-90"
          style={{
            background:
              "radial-gradient(60% 50% at 50% 0%, rgba(249,115,22,0.22), transparent 60%)",
          }}
        />
        <div className="relative">
          <p className="font-serif text-2xl md:text-3xl leading-snug italic">
            "{bible("James 1:5")}"
          </p>
          <p className="mt-2 text-ink-300">James 1:5</p>
        </div>
      </div>
    </section>
  );
}
