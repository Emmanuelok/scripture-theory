import Link from "next/link";
import quotations from "@/data/quotes/app.json";
import { quotesFrom } from "@/lib/quote";

// Scripture, cut from our own Bible files (see lib/quote.ts).
const bible = quotesFrom(quotations);


export const metadata = {
  title: "Privacy commitment — Scripture Theory",
  description:
    "Your walk with Jesus is not our data. Scripture Theory keeps your journal, prayers and notes on your device. Accounts are optional, and your Secret Place never leaves your device.",
};

export default function PrivacyPage() {
  return (
    <section className="mx-auto max-w-3xl px-5 pt-12 pb-24">
      <span className="text-xs uppercase tracking-widest text-flame-700">Privacy</span>
      <h1 className="font-serif text-4xl md:text-5xl mt-2 text-ink-900 leading-tight">
        Your walk with Jesus is not our data.
      </h1>
      <p className="mt-5 text-ink-700 leading-relaxed">
        Most apps that say "free" mean "we will sell your attention, your behavior, or both."
        Scripture Theory is not one of those. We do not run ads, sell data, or build profiles on
        you, and we do not even ask for your email unless you choose to send us one. Everything
        below is written in plain English, without legal trickery.
      </p>

      <div className="mt-10 space-y-8 text-ink-700 leading-relaxed">
        <section>
          <h2 className="font-serif text-2xl text-ink-900 mb-3">The short version</h2>
          <ul className="space-y-2 list-disc pl-5">
            <li>
              <strong>Your private content stays on your device.</strong> Journal entries,
              prayer lists, gratitudes, Bible highlights, bookmarks, notes, your discipleship
              tracker, your prayer-for-the-nations log, and your reading progress all live in
              your browser's local storage. If you sign in and turn on sync, a copy of some of
              them (your prayer list, saved pages, discipleship path and the others listed on the
              Account page) is kept in your account. Your Secret Place, Bible highlights and
              reading progress stay on your device even then.
            </li>
            <li>
              <strong>Clearing your browser data clears your content</strong>, apart from anything
              sync has copied to your account. That is the trade-off of true on-device privacy. We offer "Export as text" inside My Secret Place so you
              can back things up to a file you control.
            </li>
            <li>
              <strong>Accounts are optional.</strong> Every page works without one. If you sign in,
              we keep your email address, and sync stays off until you turn it on. You can clear
              what sync has saved, or delete your account, at any time from the <Link href="/account" className="text-flame-700 hover:underline">Account page</Link>.
            </li>
            <li>
              <strong>No advertising trackers.</strong> That means no Facebook pixel, no Google
              Analytics, and no behavioral retargeting.
            </li>
          </ul>
        </section>

        <section>
          <h2 className="font-serif text-2xl text-ink-900 mb-3">What technically does leave your device</h2>
          <p>
            Here is everything that touches a server when you use this site:
          </p>
          <ul className="space-y-3 list-disc pl-5 mt-3">
            <li>
              <strong>Bible chapter requests.</strong> When you open a chapter, your browser asks our server
              for the text, and our server reads it from its own copy. Nobody else is asked. Two Bibles are
              different: for the Bible in Basic English our server fetches the chapter from{" "}
              <a
                href="https://bible-api.com"
                rel="noopener"
                target="_blank"
                className="text-flame-700 hover:underline"
              >
                bible-api.com
              </a>
              , and for the ESV, where we offer it, from its publisher, Crossway. They see a request from our
              server, not from you. Standard HTTP request logs (IP, timestamp, URL) may exist on the platform
              that hosts the site (currently Railway). We do not aggregate or share these.
            </li>
            <li>
              <strong>World map data.</strong> The realistic world map on{" "}
              <Link href="/pray/live" className="text-flame-700 hover:underline">/pray/live</Link>{" "}
              is rendered from a Natural Earth TopoJSON file we proxy. Your browser downloads it
              from our server.
            </li>
            <li>
              <strong>Church finder.</strong> When you use the church finder, your search terms
              (city/region + tradition) are sent to OpenStreetMap's Overpass API so it can return
              real church locations near you. We do not associate the search with you.
            </li>
            <li>
              <strong>Flags.</strong> Country flag images are pulled from
              flagcdn.com / jsdelivr (with an emoji fallback).
            </li>
            <li>
              <strong>Your account, if you make one.</strong> Your email address, and anything sync
              copies if you turn it on, are stored in our database, which runs on Railway alongside the
              site. Sign-in links are sent through Resend, an email delivery service. If you sign in
              with Google, Google tells us your name, email address and profile picture. We don&apos;t
              store your IP address or browser details with your sign-in.
            </li>
            <li>
              <strong>Things you choose to post.</strong> Prayer requests on the Prayer Wall, prayers
              in a course group and your name on the Wall of Yeses are stored in our database so
              others can see them. You can post to the Prayer Wall without your name.
            </li>
            <li>
              <strong>Church claims and testimonies.</strong> If you claim your church or share a
              testimony, you are deliberately sending us that information. It is stored for the team
              to review (or emailed to us if the database isn&apos;t available), and we use it only to
              follow up. Testimonies appear publicly only after an editor approves them.
            </li>
            <li>
              <strong>Feedback.</strong> Messages sent through the{" "}
              <Link href="/feedback" className="text-flame-700 hover:underline">feedback form</Link>{" "}
              are stored for the team to read. We see an email address only if you ask for a reply.
            </li>
          </ul>
        </section>

        <section>
          <h2 className="font-serif text-2xl text-ink-900 mb-3">Cookies</h2>
          <p>
            We do not set tracking cookies. The site uses{" "}
            <code className="text-xs bg-ink-100 dark:bg-ink-100/30 px-1.5 py-0.5 rounded">localStorage</code>{" "}
            (an on-device key/value store, not a cookie) to remember your theme, your translation
            preference, your reading prefs, and your private content. None of that is sent to us
            unless you sign in and turn on sync, and the Secret Place is never sent. If you sign in, we set one cookie that keeps
            you signed in. It holds a random key and nothing else, and it is removed when you sign
            out.
          </p>
        </section>

        <section>
          <h2 className="font-serif text-2xl text-ink-900 mb-3">Children</h2>
          <p>
            Scripture Theory is appropriate for readers of any age, including children reading
            with a parent or guardian. Children can use every page without an account, and we do
            not knowingly collect personal information from children.
          </p>
        </section>

        <section>
          <h2 className="font-serif text-2xl text-ink-900 mb-3">Why we do it this way</h2>
          <p>
            Jesus said, "{bible("Matthew 6:6 | But when … is unseen")}" (Matthew 6:6) The secret place is
            sacred. We refuse to be the company that monetizes your tears, your confessions, or
            your prayer list. Your walk with the Lord is between you and Him alone.
          </p>
        </section>

        <section>
          <h2 className="font-serif text-2xl text-ink-900 mb-3">Our promises about accounts</h2>
          <p>
            Before Scripture Theory offered any way to store your data on a server, we promised it
            would be done on these terms. Accounts are now open to our first testers, and the
            promises stand:
          </p>
          <ul className="space-y-2 list-disc pl-5 mt-3">
            <li>Accounts are strictly opt-in. Nothing asks you to sign in, and every page works without one.</li>
            <li>Signing in doesn&apos;t turn on sync. It stays off until you switch it on, and you can switch it off again.</li>
            <li>
              Your Secret Place (journal, confessions, private prayers) does not sync, because we
              can&apos;t yet encrypt it so that only you can read it. We won&apos;t offer to sync it until
              we can.
            </li>
            <li>This page was updated before accounts opened to anyone.</li>
            <li>
              You can export your Secret Place to a file at any time, and delete your account from
              the Account page.
            </li>
          </ul>
        </section>

        <section>
          <h2 className="font-serif text-2xl text-ink-900 mb-3">Questions, concerns, corrections</h2>
          <p>
            If anything in this commitment is unclear, or you spot something on the site that
            contradicts it,{" "}
            <Link href="/feedback" className="text-flame-700 underline underline-offset-2">
              tell us through the feedback page
            </Link>
            . A person on the team reads every message, and we will fix it.
          </p>
        </section>
      </div>

      <p className="mt-12 text-xs text-ink-400 italic">
        Last reviewed in December 2026, when the site moved to its own servers and sync became
        something you turn on yourself.
      </p>
    </section>
  );
}
