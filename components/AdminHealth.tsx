import Link from "next/link";
import type { AdminHealth as Result, AdminHealthReport, MigrationStatus } from "@/lib/server/data/health";

/**
 * The admin health page. Rendered on the server from the result of
 * adminHealth() (lib/server/data/health.ts), which checks public.is_admin()
 * in the database before it reads anything. Visitors and people who aren't
 * on the admin list only ever receive one of the short notices below.
 */
export default function AdminHealth({ result }: { result: Result }) {
  switch (result.state) {
    case "setup":
      return (
        <Notice title="Sign-in isn't set up yet">
          This page opens once sign-in works and you&apos;re signed in as an administrator. Set{" "}
          <Code>DATABASE_URL</Code> and <Code>BETTER_AUTH_SECRET</Code> on the web service, choose the name you&apos;ll
          sign in with in <Code>ADMIN_HANDLES</Code>, set a one-time <Code>ADMIN_CLAIM_CODE</Code>, and let the
          migrations run. Until then,{" "}
          <HealthLink /> shows which services are connected.
        </Notice>
      );
    case "signed_out":
      return (
        <Notice title="Please sign in">
          This page is for maintainers.{" "}
          <Link href="/account" className="underline">Sign in</Link> as an administrator.
        </Notice>
      );
    case "unavailable":
      return (
        <Notice title="The database isn't answering">
          Signing in and the admin check both need the database, so this page can&apos;t open until it&apos;s back. Try
          again in a minute. <HealthLink /> shows whether it&apos;s
          reachable.
        </Notice>
      );
    case "not_admin":
      return (
        <Notice title="This page is for maintainers">
          {result.email ? (
            <>
              You&apos;re signed in as <span className="font-medium text-ink-900">{result.email}</span>, which
              isn&apos;t on the admin list.
            </>
          ) : (
            "You're signed in, but your account isn't on the admin list."
          )}
        </Notice>
      );
    case "ok":
      return <Report report={result.report} />;
  }
}

function Report({ report }: { report: AdminHealthReport }) {
  const { counts } = report;
  const waiting =
    (counts.pendingTestimonies ?? 0) +
    (counts.waitingPrayers ?? 0) +
    (counts.waitingYeses ?? 0) +
    (counts.waitingGroupPrayers ?? 0) +
    (counts.openReports ?? 0) +
    (counts.waitingChurches ?? 0);

  return (
    <div className="space-y-8">
      <div
        className={`rounded-3xl border p-5 md:p-6 ${
          waiting === 0 ? "border-emerald-300 bg-emerald-50" : "border-flame-300 bg-flame-50/70"
        }`}
      >
        <div className="text-sm text-flame-700">
          {waiting === 0 ? "All clear" : "Needs your attention"}
        </div>
        <p className="mt-1 font-serif text-2xl md:text-3xl text-ink-900 leading-snug">
          {waiting === 0 ? (
            <>Nothing is waiting for review.</>
          ) : (
            <>
              <span className="text-flame-700">{waiting}</span> item{waiting === 1 ? "" : "s"} waiting for review.
            </>
          )}
        </p>
      </div>

      <section>
        <h2 className="text-sm text-flame-700">Queues</h2>
        <ul className="mt-3 grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          <QueueCard
            href="/admin/testimonies"
            title="Testimonies"
            primary={counts.pendingTestimonies}
            primaryLabel="pending"
            secondary={counts.publishedTestimonies}
            secondaryLabel="published"
          />
          <QueueCard
            href="/admin/yeses"
            title="Wall of Yeses"
            primary={counts.waitingYeses}
            primaryLabel="waiting"
            secondary={counts.totalYeses}
            secondaryLabel={`total, ${counts.hiddenYeses ?? "—"} hidden`}
          />
          <QueueCard
            href="/admin/prayers"
            title="Prayer Wall"
            primary={counts.waitingPrayers}
            primaryLabel="waiting"
            secondary={counts.openPrayers}
            secondaryLabel={`open, ${counts.flaggedPrayers ?? "—"} reported, ${counts.hiddenPrayers ?? "—"} hidden`}
          />
          <QueueCard
            href="/admin/moderation"
            title="Group prayers"
            primary={counts.waitingGroupPrayers}
            primaryLabel="waiting"
          />
          <QueueCard href="/admin/moderation" title="Reports" primary={counts.openReports} primaryLabel="not answered yet" />
          <QueueCard
            href="/admin/churches"
            title="Churches"
            primary={counts.waitingChurches}
            primaryLabel="asking to be verified"
          />
        </ul>
      </section>

      <SetupPanel report={report} />

      <MigrationsPanel migrations={report.migrations} />

      <p className="text-xs text-ink-500 leading-relaxed">
        Counts refresh when you reload this page. A dash in place of a number means that table couldn&apos;t be read,
        usually because a migration hasn&apos;t run. <Link href="/admin" className="underline">Back to /admin</Link>.
      </p>
    </div>
  );
}

function QueueCard({
  href,
  title,
  primary,
  primaryLabel,
  secondary,
  secondaryLabel,
}: {
  href: string;
  title: string;
  primary: number | null;
  primaryLabel: string;
  secondary?: number | null;
  secondaryLabel?: string;
}) {
  const busy = (primary ?? 0) > 0;
  return (
    <li>
      <Link
        href={href}
        className={`block rounded-3xl border p-5 transition-colors ${
          busy ? "border-flame-400 bg-flame-50 hover:border-flame-600" : "border-ink-200 bg-card hover:border-ink-900"
        }`}
      >
        <div className="text-sm text-flame-700">{title}</div>
        <div className="mt-2 font-serif text-4xl leading-none text-ink-900">
          {primary === null ? "—" : primary.toLocaleString()}
        </div>
        <div className="text-xs text-ink-600 mt-1">{primaryLabel}</div>
        {secondaryLabel && (
          <div className="mt-4 text-[13px] text-ink-500">
            {secondary == null ? "—" : secondary.toLocaleString()} {secondaryLabel}
          </div>
        )}
      </Link>
    </li>
  );
}

// ── Setup ─────────────────────────────────────────────────────────

type Tone = "ok" | "warn" | "off" | "info";
type Row = { title: string; keys: string[]; tone: Tone; note: React.ReactNode };

const isLocal = (url: string) => /^https?:\/\/(localhost|127\.0\.0\.1)(:|\/|$)/.test(url);

function setupRows(r: AdminHealthReport): Row[] {
  const s = r.services;
  const m = r.migrations;
  const rows: Row[] = [];

  rows.push({
    title: "Database",
    keys: ["DATABASE_URL"],
    tone: !m || m.pending.length > 0 || m.applied.length === 0 ? "warn" : "ok",
    note: !m
      ? "Connected, but the list of applied migrations couldn't be read."
      : m.pending.length > 0
        ? `Connected, but ${m.pending.length} migration${m.pending.length === 1 ? " hasn't" : "s haven't"} run yet. See the list below.`
        : m.applied.length === 0
          ? "Connected, but no migrations have run yet."
          : m.filesChecked
            ? "Connected, and every migration has run."
            : "Connected.",
  });

  rows.push({
    title: "Sign-in",
    keys: ["DATABASE_URL", "BETTER_AUTH_SECRET"],
    tone: !s.signIn ? "warn" : isLocal(r.signInUrl) ? "warn" : "ok",
    note: isLocal(r.signInUrl) ? (
      <>
        Sign-in links point to {r.signInUrl}, which only works on your own computer. Set{" "}
        <Code>NEXT_PUBLIC_SITE_URL</Code> (or <Code>BETTER_AUTH_URL</Code>) to the site&apos;s public address.
      </>
    ) : (
      <>
        Anyone can sign in with a name and a passphrase, with no email service. Emailed sign-in links and the Google
        redirect, where they&apos;re set up, use {r.signInUrl}.
      </>
    ),
  });

  rows.push({
    title: "Administrator by name",
    keys: ["ADMIN_HANDLES", "ADMIN_CLAIM_CODE"],
    tone: s.adminClaim ? "info" : "off",
    note: s.adminClaim ? (
      <>
        Set. Each name listed there can be claimed once with the code, at the next deploy or since the last one. Delete{" "}
        <Code>ADMIN_CLAIM_CODE</Code> once everyone has claimed theirs.
      </>
    ) : (
      "Not waiting for anyone. Set both to let a new administrator claim a name with the one-time code."
    ),
  });

  let emailNote: React.ReactNode;
  if (s.email) {
    emailNote = <>Sending as {r.emailFrom}.</>;
  } else {
    emailNote = (
      <>
        {r.emailFrom ? (
          <>
            <Code>RESEND_API_KEY</Code> isn&apos;t set, so no email goes out.
          </>
        ) : (
          <>
            Not set up. Email needs both <Code>RESEND_API_KEY</Code> and <Code>EMAIL_FROM</Code>, an address on a
            domain verified in Resend.
          </>
        )}{" "}
        {r.devLinks
          ? "For now, sign-in links are printed in the server log (AUTH_DEV_LOG_LINKS=1), which only works in development."
          : "This one is optional: people sign in with a name and a passphrase. Until it's set, sign-in links and the invitation, welcome and intake emails aren't sent."}
      </>
    );
  }
  rows.push({ title: "Email", keys: ["RESEND_API_KEY", "EMAIL_FROM"], tone: s.email ? "ok" : "off", note: emailNote });

  rows.push({
    title: "Google sign-in",
    keys: ["GOOGLE_CLIENT_ID", "GOOGLE_CLIENT_SECRET"],
    tone: s.google ? "ok" : "off",
    note: s.google ? (
      <>
        The Continue with Google button is shown. The redirect address registered with Google must be{" "}
        {r.signInUrl}/api/auth/callback/google.
      </>
    ) : (
      "Not set, so the Google button is hidden. This one is optional."
    ),
  });

  rows.push({
    title: "Sign-ups",
    keys: ["SIGNUP_MODE"],
    tone: "info",
    note: s.inviteOnly ? (
      <>
        By invitation. A new account needs an invitation code, or an email address on the list, both at{" "}
        <Link href="/admin/people" className="underline">/admin/people</Link>. Administrators are always let in.
      </>
    ) : (
      <>
        Open, so anyone can create an account. Set it to <Code>invite</Code> to ask for an invitation code or an
        invited address.
      </>
    ),
  });

  rows.push({
    title: "ESV",
    keys: ["ESV_API_KEY"],
    tone: s.esv ? "ok" : "off",
    note: s.esv
      ? "The ESV is available in the reader."
      : "Not set, so the ESV isn't available in the reader. The other translations work without it.",
  });

  rows.push({
    title: "Site address",
    keys: ["NEXT_PUBLIC_SITE_URL"],
    tone: r.siteUrl ? "ok" : r.railwayDomain ? "off" : "warn",
    note: r.siteUrl
      ? `Sitemaps, feeds and share links use ${r.siteUrl}.`
      : r.railwayDomain
        ? `Not set, so sitemaps, feeds and share links use the Railway address, https://${r.railwayDomain}. Set it once your own domain is live.`
        : "Not set, so sitemaps, feeds and share links point to http://localhost:3000.",
  });

  rows.push({
    title: "Give once",
    keys: ["NEXT_PUBLIC_GIVE_ONCE_URL"],
    tone: s.giveOnce ? "ok" : "off",
    note: s.giveOnce
      ? "The Give once button on /give is shown."
      : "Not set, so the Give once button on /give is hidden. Any payment page works, such as a Stripe Payment Link or a Ko-fi page.",
  });

  rows.push({
    title: "Give monthly",
    keys: ["NEXT_PUBLIC_GIVE_MONTHLY_URL"],
    tone: s.giveMonthly ? "ok" : "off",
    note: s.giveMonthly
      ? "The Give monthly button on /give is shown."
      : "Not set, so the Give monthly button on /give is hidden.",
  });

  return rows;
}

const BADGE: Record<Tone, { cls: string; mark: string; label: string }> = {
  ok: { cls: "bg-emerald-600", mark: "✓", label: "set up" },
  warn: { cls: "bg-amber-500", mark: "!", label: "needs attention" },
  off: { cls: "bg-ink-300", mark: "·", label: "not set" },
  info: { cls: "bg-ink-400", mark: "i", label: "setting" },
};

function SetupPanel({ report }: { report: AdminHealthReport }) {
  return (
    <section>
      <h2 className="text-sm text-flame-700">Setup</h2>
      <p className="mt-1 text-xs text-ink-500">
        Read from the server&apos;s environment variables (the web service&apos;s Variables tab on Railway).
        Secret values are never shown.
      </p>
      <ul className="mt-3 space-y-2">
        {setupRows(report).map((r) => (
          <li key={r.title} className="flex items-start gap-3 rounded-2xl border border-ink-200 bg-card p-3 md:p-4">
            <span
              className={`mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[13px] font-bold text-ink-50 ${BADGE[r.tone].cls}`}
              aria-label={BADGE[r.tone].label}
              title={BADGE[r.tone].label}
            >
              {BADGE[r.tone].mark}
            </span>
            <div className="min-w-0">
              <div className="text-sm font-medium text-ink-900">
                {r.title}{" "}
                <span className="font-normal text-ink-500">
                  {r.keys.map((k, i) => (
                    <span key={k}>
                      {i > 0 && " + "}
                      <code className="text-xs font-mono text-ink-700 break-all">{k}</code>
                    </span>
                  ))}
                </span>
              </div>
              <p className="mt-0.5 text-xs text-ink-600 leading-relaxed">{r.note}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

// ── Migrations ────────────────────────────────────────────────────

const when = (iso: string) => `${iso.slice(0, 10)} ${iso.slice(11, 16)} UTC`;

function MigrationsPanel({ migrations: m }: { migrations: MigrationStatus | null }) {
  return (
    <section>
      <h2 className="text-sm text-flame-700">Database migrations</h2>
      {!m ? (
        <p className="mt-3 text-sm text-ink-700">The list of applied migrations couldn&apos;t be read.</p>
      ) : (
        <div className="mt-3 space-y-3">
          {m.pending.length > 0 && (
            <div className="rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900 leading-relaxed">
              <p>
                Not applied yet: <FileList names={m.pending} />.
              </p>
              <p className="mt-1">
                Migrations run before each deploy, through the web service&apos;s pre-deploy command (
                <Code>node scripts/db-migrate.mjs</Code>). To run them by hand, use <Code>npm run db:migrate</Code>{" "}
                with <Code>DATABASE_URL</Code> pointing at this database.
              </p>
            </div>
          )}
          {m.changed.length > 0 && (
            <div className="rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900 leading-relaxed">
              <p>
                Edited after they ran: <FileList names={m.changed} />.
              </p>
              <p className="mt-1">
                A file that has already run is never run again, so the edit hasn&apos;t reached the database. Put the
                change in a new migration file instead.
              </p>
            </div>
          )}
          {!m.filesChecked && (
            <p className="text-xs text-ink-600">
              The files in <Code>db/migrations</Code> couldn&apos;t be read on this server, so only the applied list is
              shown.
            </p>
          )}
          <details className="rounded-2xl border border-ink-200 bg-card p-3 md:p-4">
            <summary className="cursor-pointer text-sm text-ink-800">
              {m.applied.length === 0
                ? "No migrations have run on this database."
                : `${m.applied.length} applied${m.pending.length === 0 && m.filesChecked ? ", none waiting" : ""}`}
            </summary>
            {m.applied.length > 0 && (
              <ul className="mt-3 space-y-1">
                {m.applied.map((a) => (
                  <li key={a.name} className="flex flex-wrap justify-between gap-x-4 text-xs">
                    <code className="font-mono text-ink-800 break-all">{a.name}</code>
                    <span className="text-ink-500 tabular-nums">{when(a.appliedAt)}</span>
                  </li>
                ))}
              </ul>
            )}
          </details>
        </div>
      )}
    </section>
  );
}

function FileList({ names }: { names: string[] }) {
  return (
    <>
      {names.map((n, i) => (
        <span key={n}>
          {i > 0 && ", "}
          <Code>{n}</Code>
        </span>
      ))}
    </>
  );
}

// ── Shared ────────────────────────────────────────────────────────

function Code({ children }: { children: React.ReactNode }) {
  return <code className="rounded bg-ink-100 px-1.5 py-0.5 text-xs font-mono">{children}</code>;
}

function Notice({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className="rounded-3xl border border-ink-200 bg-card p-6 md:p-8">
      <h2 className="font-serif text-2xl text-ink-900">{title}</h2>
      {children && <p className="mt-2 text-sm leading-relaxed text-ink-700">{children}</p>}
    </div>
  );
}

/** Not a page of the site but an answer from the server, so it is opened the plain way. */
function HealthLink() {
  // eslint-disable-next-line @next/next/no-html-link-for-pages
  return <a href="/api/health" className="underline">/api/health</a>;
}
