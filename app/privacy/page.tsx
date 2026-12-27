import { PageHero } from "@/components/ui/Tile";
import Link from "next/link";
import quotations from "@/data/quotes/app.json";
import { nested, quotesFrom } from "@/lib/quote";

// Scripture, cut from our own Bible files (see lib/quote.ts).
const bible = quotesFrom(quotations);

export const metadata = {
  title: "Privacy — ScriptureID",
  description: "What ScriptureID keeps on your device, what an account stores, and what we never collect.",
};

export default function PrivacyPage() {
  return (
    <section className="page mx-auto max-w-3xl px-5">
      <PageHero
        title="Privacy"
        intro="We have no ads and no trackers, and we sell no data. This page says what we keep and why."
      />

      <div className="mt-10 space-y-8 text-ink-700 leading-relaxed">
        <section>
          <h2 className="font-serif text-2xl text-ink-900 mb-3">The short version</h2>
          <ul className="space-y-2 list-disc pl-5">
            <li>
              <strong>Your private content stays on your device.</strong> Journal entries, prayer lists, gratitudes,
              Bible highlights, bookmarks, notes, your discipleship tracker, your prayer-for-the-nations log, and your
              reading progress all live in your browser's local storage. If you sign in and turn on sync, a copy of some
              of them (the kinds you leave ticked on the Account page) is kept in your account. Your Secret Place, Bible
              highlights and reading progress stay on your device even then.
            </li>
            <li>
              <strong>Your voice stays on your device.</strong> When you record yourself while reading in two languages or making a Bible to leave to someone, the recording is kept in this browser and never sent to us. It goes only into a file you make
              and hand over yourself.
            </li>
            <li>
              <strong>A Bible you leave to someone is locked on your device.</strong> The file is made in your
              browser and locked with the words you choose. We never see the file or the words, so we can&apos;t open it
              or recover it for anyone.
            </li>
            <li>
              <strong>Clearing your browser data clears your content</strong>, apart from anything sync has copied to
              your account. That is the trade-off of true on-device privacy. We offer "Export as text" inside My Secret
              Place so you can back things up to a file you control.
            </li>
            <li>
              <strong>Accounts are optional.</strong> Every page can be read without one. To make one you choose a name
              and a passphrase, and that is all we ask for, with a tick to say you&apos;re 16 or over. Sync stays off
              until you turn it on. You can clear what sync has saved, or delete your account with everything you
              posted, at any time from the{" "}
              <Link href="/account" className="text-flame-700 hover:underline">
                Account page
              </Link>
              .
            </li>
            <li>
              <strong>No advertising trackers.</strong> That means no Facebook pixel, no Google Analytics, and no
              behavioral retargeting.
            </li>
          </ul>
        </section>

        <section>
          <h2 className="font-serif text-2xl text-ink-900 mb-3">What leaves your device</h2>
          <p>
            Here is everything that touches a server when you use this site, and every outside service involved. The
            site and its database are hosted by Railway. As with any website, the host sees your internet address and
            the pages you ask for, and may keep a log of them.
          </p>
          <ul className="space-y-3 list-disc pl-5 mt-3">
            <li>
              <strong>Bible chapter requests.</strong> When you open a chapter, your browser asks our server for the
              text, and our server reads it from its own copy. Nobody else is asked. Two Bibles are different: for the
              Bible in Basic English our server fetches the chapter from{" "}
              <a href="https://bible-api.com" rel="noopener" target="_blank" className="text-flame-700 hover:underline">
                bible-api.com
              </a>
              , a public Bible API, or for the ESV from Crossway&apos;s service at api.esv.org when that is switched on.
              They see our server asking for a chapter, not you.
            </li>
            <li>
              <strong>Listening to Scripture.</strong> Recorded chapters play from storage run by Cloudflare, which sees
              your internet address and the chapter. If you use the reading voice that is made on your own device, your
              browser first downloads it from huggingface.co. The words it reads aren&apos;t sent anywhere.
            </li>
            <li>
              <strong>Reading together in many languages.</strong> When someone leads a shared reading, our server holds its code and
              the verse it has reached until the reading ends, or for twelve hours at most. It counts how many phones
              follow, and in which Bibles, only while they are connected. No names are asked for and no words can be
              sent.
            </li>
            <li>
              <strong>News on the globe.</strong> On <Link href="/pray/live" className="text-flame-700 hover:underline">Pray for the world</Link>,
              our server fetches the headlines and alerts from BBC News, Al Jazeera, NPR, UN News, International
              Christian Concern, Morning Star News, Mission Network News, the World Health Organization and the Global
              Disaster Alert and Coordination System. They do not learn who you are. If you open a report, you go to
              that news site.
            </li>
            <li>
              <strong>&ldquo;I prayed&rdquo;.</strong> When you press it for a country or a situation, our server adds one
              to that day&apos;s number. It does not store who pressed it. The number is deleted after thirty days.
            </li>
            <li>
              <strong>Church finder.</strong> The place and tradition you search for go to our server, which looks them
              up with OpenStreetMap&apos;s services (Nominatim, and Overpass at overpass-api.de, overpass.kumi.systems
              and overpass.private.coffee). They see the search coming from our server, not from you. We don&apos;t save
              it with your name.
            </li>
            <li>
              <strong>Flags.</strong> Our server fetches the drawings of country flags from flagcdn.com or
              cdn.jsdelivr.net. Your browser downloads them from our server.
            </li>
            <li>
              <strong>Your account, if you make one.</strong> We keep the name you chose, your passphrase and recovery
              key in a scrambled form we can&apos;t turn back, the fact and time that you said you are 16 or over, and
              when you signed in on each device. To stop people guessing passphrases or flooding the forms, we count
              tries for up to an hour against a scrambled form of the internet address, and clear old counts as new ones
              come in. We don&apos;t keep your internet address or browser details with your account. If you choose to
              sign in by email instead, we keep your email address, and the link is sent through Resend, an email
              delivery service. If you use Google, Google tells us your name, email address and profile picture. Both
              appear only when the site has them set up.
            </li>
            <li>
              <strong>Sync, if you turn it on.</strong> Everyday records are saved to your account as they are, so the
              people who run this site could read them. The most private kinds (the people you pray for or disciple,
              forgiveness, examens, healing, listening prayer, marriage and parenting) stay off until you tick each one,
              and are locked on your device before they are sent, with a key made from your recovery key. We can see
              that a locked record exists and roughly how long it is, but not what it says.
            </li>
            <li>
              <strong>Things you choose to post.</strong> Prayer requests, testimonies, prayers in a course group and
              your entry on the Wall of Yeses are stored in our database so others can see them. Each stays tied to your
              account there, so that you can change or delete it, and nobody else on the site can see whose it is unless
              you show your name. People who moderate the site read posts before or after they show, and a log keeps
              what each moderator decided. If you report a post, the moderators see your reason but not your name.
            </li>
            <li>
              <strong>A yes without your name.</strong> If you ask to be counted on the Wall of Yeses without being
              shown, we add one to a number and keep nothing else about you: no name, country, prayer, time or account.
            </li>
            <li>
              <strong>Churches and introductions.</strong> If you claim your church, an administrator reads what you
              send to check it. If you ask to meet a pastor, what you write can be read by pastors we have checked for
              that city, and by nobody else on the site.
            </li>
            <li>
              <strong>Testimonies.</strong> An editor reads each one before it appears. Your city and how to reach you
              are seen only by an editor and you, and are never sent to other readers.
            </li>
            <li>
              <strong>Feedback.</strong> Messages sent through the{" "}
              <Link href="/feedback" className="text-flame-700 hover:underline">
                feedback form
              </Link>{" "}
              are stored for the team to read. We see an email address only if you ask for a reply.
            </li>
            <li>
              <strong>Help lines.</strong> On pages where people write about hard things, your own device looks for
              words that suggest danger and shows help lines. The check isn&apos;t sent, saved or counted. If you then
              post those words publicly, our server checks the post too, so that a moderator reads it sooner.
            </li>
          </ul>
        </section>

        <section>
          <h2 className="font-serif text-2xl text-ink-900 mb-3">Cookies</h2>
          <p>
            We do not set tracking cookies. The site uses{" "}
            <code className="text-xs bg-ink-100 dark:bg-ink-100/30 px-1.5 py-0.5 rounded">localStorage</code> (an
            on-device key/value store, not a cookie) to remember your theme, your translation preference, your reading
            prefs, and your private content. None of that is sent to us unless you sign in and turn on sync, and the
            Secret Place is never sent. If you sign in, we set one cookie that keeps you signed in. It holds a random
            key and nothing else, and it is removed when you sign out.
          </p>
        </section>

        <section>
          <h2 className="font-serif text-2xl text-ink-900 mb-3">Children</h2>
          <p>
            This site is for readers of any age, including children reading with a parent or guardian. Everything that
            stays on the device works without an account. Accounts, and with them anything that others can read, are for
            people aged 16 and over. We ask people to confirm that and don&apos;t ask for a birthday. If you find that a
            child has an account or has posted something, please report it and we will remove it.
          </p>
        </section>

        <section>
          <h2 className="font-serif text-2xl text-ink-900 mb-3">Why we do it this way</h2>
          <p>
            Jesus said, &ldquo;{nested(bible("Matthew 6:6 | But when … is unseen"))}&rdquo; (Matthew 6:6) The secret place is sacred. We
            refuse to be the company that monetizes your tears, your confessions, or your prayer list. Your walk with
            the Lord is between you and Him alone.
          </p>
        </section>

        <section>
          <h2 className="font-serif text-2xl text-ink-900 mb-3">Our promises about accounts</h2>
          <p>
            Before there was any way to store your data on a server, we promised it would be done on these terms, and
            the promises stand:
          </p>
          <ul className="space-y-2 list-disc pl-5 mt-3">
            <li>
              Accounts are strictly opt-in. Every page can be read without one, and we ask you to sign in only for
              things others will see or to sync.
            </li>
            <li>
              Signing in doesn&apos;t turn on sync. It stays off until you switch it on, and you can switch it off
              again.
            </li>
            <li>
              Your Secret Place (journal, confessions, private prayers) does not sync, and there is no switch for it.
            </li>
            <li>
              We can&apos;t open an account for anyone. If you lose both your passphrase and your recovery key, it
              can&apos;t be brought back.
            </li>
            <li>
              You can export your Secret Place to a file at any time, and delete your account from the Account page.
            </li>
          </ul>
        </section>

        <section>
          <h2 className="font-serif text-2xl text-ink-900 mb-3">Questions, concerns, corrections</h2>
          <p>
            If anything in this commitment is unclear, or you spot something on the site that contradicts it,{" "}
            <Link href="/feedback" className="text-flame-700 underline underline-offset-2">
              tell us through the feedback page
            </Link>
            . A person on the team reads every message, and we will fix it.
          </p>
        </section>
      </div>

      <p className="mt-12 text-xs text-ink-400 italic">
        Last reviewed in December 2026, when accounts stopped needing an email address and private records began to be
        locked before they sync.
      </p>
    </section>
  );
}
