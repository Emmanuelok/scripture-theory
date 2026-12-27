import "server-only";
import { Pool } from "pg";
import { betterAuth } from "better-auth";
import { APIError } from "better-auth/api";
import { magicLink } from "better-auth/plugins/magic-link";
import { username } from "better-auth/plugins/username";
import { nextCookies } from "better-auth/next-js";
import { asSystem } from "@/lib/server/db";
import { take } from "@/lib/server/limits";
import { SIGN_UP_PATH, handleAccounts } from "@/lib/server/handle-accounts";
import { checkHandle, handleKey, isPlaceholderEmail, PASSPHRASE_MAX, PASSPHRASE_MIN } from "@/lib/handles";
import { emailConfigured, sendEmail, simpleEmailHtml } from "@/lib/server/email";
import { authConfigured, devLinks, googleReady, inviteOnly, siteUrl } from "@/lib/server/auth-config";

export { authConfigured, inviteOnly, signInMethods, siteUrl } from "@/lib/server/auth-config";

/**
 * Sign-in (Better Auth, stored in our own Postgres).
 *
 * The main way in needs no outside service at all: a name the person
 * chooses and a passphrase, with a recovery key instead of an email reset
 * (lib/server/handle-accounts.ts). Two more switch on when their settings
 * exist:
 *   - email link: RESEND_API_KEY + EMAIL_FROM (a verified Resend domain)
 *   - Google:     GOOGLE_CLIENT_ID + GOOGLE_CLIENT_SECRET
 * Sign-in as a whole needs DATABASE_URL and BETTER_AUTH_SECRET. Without
 * them the site keeps working on-device and hides every sign-in button.
 *
 * Privacy: no IP addresses or browser details are stored with sessions.
 * Limits on tries are kept in Postgres under a keyed hash of the address
 * (lib/server/limits.ts), never the address itself, and expire on their own.
 *
 * SIGNUP_MODE=invite limits new accounts to people with an invitation code,
 * to addresses on the invite list (both managed at /admin/people) and to
 * admins. SIGNUP_MODE=open, or leaving it unset, lets anyone sign up.
 *
 * Nobody can take over an account by getting to an address first:
 *   - accounts made with a passphrase hold a random placeholder address, and
 *     there is no way to put a real one there (the email sign-up, sign-in,
 *     change-email and link-account paths are all switched off below);
 *   - Google is linked to an existing account only when Google says the
 *     address is verified and that account proved the same address before.
 */

declare global {
  var __stAuthPool: Pool | undefined;
}

const NOT_INVITED =
  "New accounts are by invitation for now, and this email address isn't on the list yet. You can ask for an invitation below.";

/**
 * Paths Better Auth offers that this site must not. Each would let someone
 * set an address nobody has proved, skip the passphrase rules, find out
 * which names exist, or read session tokens from a script.
 */
export const DISABLED_PATHS = [
  "/sign-up/email",
  "/sign-in/email",
  "/is-username-available",
  "/update-user",
  "/update-session",
  "/change-password",
  "/change-email",
  "/verify-password",
  "/request-password-reset",
  "/reset-password",
  "/send-verification-email",
  "/verify-email",
  "/list-sessions",
  "/revoke-session",
  "/link-social",
  "/unlink-account",
  "/list-accounts",
  "/account-info",
  "/get-access-token",
  "/refresh-token",
  "/delete-user/callback",
];

/** May this address create a new account right now? */
async function mayCreateAccount(email: string): Promise<boolean> {
  if (!inviteOnly()) return true;
  const e = email.trim().toLowerCase();
  const rows = await asSystem((q) =>
    q<{ ok: boolean }>(
      `select exists(select 1 from public.admin_emails where email = $1)
           or exists(select 1 from public.beta_invites where email = $1) as ok`,
      [e]
    )
  );
  return Boolean(rows[0]?.ok);
}

async function accountExists(email: string): Promise<boolean> {
  const rows = await asSystem((q) =>
    q<{ ok: boolean }>(`select exists(select 1 from identity."user" where lower(email) = $1) as ok`, [
      email.trim().toLowerCase(),
    ])
  );
  return Boolean(rows[0]?.ok);
}

// At most three sign-in emails per address in ten minutes, whoever asks,
// so nobody can flood someone else's inbox.
async function allowLinkTo(email: string): Promise<boolean> {
  return (await take("sign-in-link", email.trim().toLowerCase(), 3, 10 * 60)).ok;
}

async function sendWelcome(email: string) {
  if (!emailConfigured()) return;
  const url = siteUrl();
  const paragraphs = [
    "Thank you for joining Scripture Theory. Your account keeps your reading, prayers and notes in step across your devices, and lets you pray with others on the Prayer Wall and walk the course with a group.",
    "If you're not sure where to begin, the Today page has a reading, a verse to carry with you and a nation to pray for. Nothing is tracked for show, and nothing you write in your Secret Place leaves your device unless you choose to sync it.",
    "If something doesn't work or could be clearer, there's a feedback link at the bottom of every page. We read every message.",
  ];
  await sendEmail({
    to: email,
    subject: "Welcome to Scripture Theory",
    text: `${paragraphs.join("\n\n")}\n\nOpen Today: ${url}/today\n`,
    html: simpleEmailHtml({ heading: "Welcome to Scripture Theory", paragraphs, buttonLabel: "Open Today", buttonUrl: `${url}/today` }),
  });
}

function buildAuth() {
  if (!globalThis.__stAuthPool) {
    globalThis.__stAuthPool = new Pool({
      connectionString: process.env.DATABASE_URL,
      // Better Auth's tables live in the `identity` schema (db/migrations/0010).
      options: "-c search_path=identity",
      max: Number(process.env.PG_AUTH_POOL_MAX || 5),
      idleTimeoutMillis: 30_000,
      connectionTimeoutMillis: 10_000,
    });
  }
  const base = siteUrl();

  return betterAuth({
    appName: "Scripture Theory",
    baseURL: base,
    secret: process.env.BETTER_AUTH_SECRET,
    database: globalThis.__stAuthPool,
    trustedOrigins: [base],
    session: {
      expiresIn: 60 * 60 * 24 * 60, // 60 days
      updateAge: 60 * 60 * 24, // refresh the expiry at most once a day
      // No cookie cache: ending a session, or using a recovery key, must
      // take effect at once, not up to five minutes later.
      cookieCache: { enabled: false },
    },
    account: {
      accountLinking: {
        enabled: true,
        // No provider is trusted by name: Google must say the address is
        // verified, and the account here must have proved it as well.
        trustedProviders: [],
        requireLocalEmailVerified: true,
        allowDifferentEmails: false,
      },
    },
    // Only the username plugin's sign-in uses this. Better Auth's own email
    // sign-up and sign-in are in DISABLED_PATHS.
    emailAndPassword: {
      enabled: true,
      minPasswordLength: PASSPHRASE_MIN,
      maxPasswordLength: PASSPHRASE_MAX,
    },
    disabledPaths: DISABLED_PATHS,
    // People can delete their own account from /account. It takes the
    // passphrase, or for email and Google accounts a session less than a day old.
    user: { deleteUser: { enabled: true } },
    socialProviders: googleReady()
      ? {
          google: {
            clientId: process.env.GOOGLE_CLIENT_ID!,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
            prompt: "select_account",
          },
        }
      : {},
    advanced: {
      cookiePrefix: "st",
      database: { generateId: "uuid" },
      // The IP address is used to limit tries and is never stored: the
      // session hook below blanks it, and limits.ts keeps only a keyed hash.
      // On Railway the edge sets X-Real-IP to the visitor's address, which a
      // client can't forge the way it can X-Forwarded-For.
      ...(process.env.RAILWAY_ENVIRONMENT_NAME ? { ipAddress: { ipAddressHeaders: ["x-real-ip"] } } : {}),
    },
    rateLimit: {
      enabled: true,
      window: 60,
      max: 60,
      // Per network address. A church, a school or a phone company can put
      // hundreds of people behind one address, so these allow for that; the
      // limits per name in handle-accounts.ts do the finer work.
      customRules: {
        "/get-session": false,
        "/sign-out": false,
        "/sign-in/magic-link": { window: 60, max: 3 },
        "/sign-in/username": { window: 60, max: 20 },
        [SIGN_UP_PATH]: { window: 60 * 60, max: 30 },
        "/handle/recover": { window: 60, max: 5 },
      },
      customStorage: {
        // Better Auth's own key holds the address in the clear, so it is
        // hashed by take() before anything is written.
        async consume(key: string, rule: { window: number; max: number }) {
          const r = await take("auth-path", key, rule.max, rule.window);
          return r.ok ? { allowed: true, retryAfter: null } : { allowed: false, retryAfter: r.retryAfterSec };
        },
      },
    },
    databaseHooks: {
      user: {
        create: {
          before: async (user, context) => {
            // The handle sign-up has done its own checks (invitation code,
            // reserved names). Nothing else may create a placeholder address.
            if (context?.path === SIGN_UP_PATH && isPlaceholderEmail(user.email)) return { data: user };
            if (isPlaceholderEmail(user.email) || !user.emailVerified) {
              throw new APIError("FORBIDDEN", { message: "Please verify your email address with your provider first." });
            }
            if (!(await mayCreateAccount(user.email))) {
              throw new APIError("FORBIDDEN", { message: NOT_INVITED });
            }
            return { data: { ...user, email: user.email.trim().toLowerCase() } };
          },
          after: async (user) => {
            if (isPlaceholderEmail(user.email)) return;
            await asSystem((q) =>
              q("update public.beta_invites set accepted_at = now() where email = $1 and accepted_at is null", [
                user.email.toLowerCase(),
              ])
            ).catch(() => {});
            sendWelcome(user.email).catch(() => {});
          },
        },
      },
      session: {
        create: {
          before: async (session) => ({ data: { ...session, ipAddress: null, userAgent: null } }),
        },
      },
    },
    plugins: [
      username({
        // Length and characters are checked in lib/handles.ts, which counts
        // letters rather than UTF-16 units and allows every alphabet.
        minUsernameLength: 1,
        maxUsernameLength: 200,
        usernameNormalization: handleKey,
        usernameValidator: (name) => checkHandle(name, { allowReserved: true }).ok,
      }),
      handleAccounts(),
      magicLink({
        expiresIn: 15 * 60,
        storeToken: "hashed",
        sendMagicLink: async ({ email, url }) => {
          if (isPlaceholderEmail(email) || !(emailConfigured() || devLinks())) {
            throw new APIError("BAD_REQUEST", { message: "Email sign-in isn't available. Please sign in with your name and passphrase." });
          }
          if (!(await allowLinkTo(email))) {
            throw new APIError("TOO_MANY_REQUESTS", {
              message: "We've sent several links to this address already. Please check your inbox, or try again in a few minutes.",
            });
          }
          if (!(await accountExists(email)) && !(await mayCreateAccount(email))) {
            throw new APIError("FORBIDDEN", { message: NOT_INVITED });
          }
          if (devLinks() && !emailConfigured()) {
            console.log(`[auth] sign-in link for ${email}: ${url}`);
            return;
          }
          const paragraphs = [
            "Use the button below to sign in to Scripture Theory. The link works once and expires in 15 minutes.",
            "If you didn't ask to sign in, you can ignore this email. Nobody can use it without access to your inbox.",
          ];
          const res = await sendEmail({
            to: email,
            subject: "Your sign-in link for Scripture Theory",
            text: `${paragraphs[0]}\n\n${url}\n\n${paragraphs[1]}\n`,
            html: simpleEmailHtml({ heading: "Sign in to Scripture Theory", paragraphs, buttonLabel: "Sign in", buttonUrl: url }),
          });
          if (!res.ok) throw new APIError("BAD_GATEWAY", { message: res.error ?? "We couldn't send the email." });
        },
      }),
      // Must stay last: lets server actions set sign-in cookies.
      nextCookies(),
    ],
  });
}

type Auth = ReturnType<typeof buildAuth>;
let cached: Auth | null = null;

/** The Better Auth instance, or null when sign-in isn't configured. */
export function getAuth(): Auth | null {
  if (!authConfigured()) return null;
  cached ??= buildAuth();
  return cached;
}
