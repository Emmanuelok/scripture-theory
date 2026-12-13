import "server-only";
import { Pool } from "pg";
import { betterAuth } from "better-auth";
import { APIError } from "better-auth/api";
import { magicLink } from "better-auth/plugins/magic-link";
import { nextCookies } from "better-auth/next-js";
import { asSystem } from "@/lib/server/db";
import { emailConfigured, sendEmail, simpleEmailHtml } from "@/lib/server/email";
import { authConfigured, devLinks, googleReady, inviteOnly, siteUrl } from "@/lib/server/auth-config";

export { authConfigured, inviteOnly, signInMethods, siteUrl } from "@/lib/server/auth-config";

/**
 * Sign-in for Scripture Theory (Better Auth, stored in our own Postgres).
 *
 * Methods switch on when their settings exist:
 *   - email link: RESEND_API_KEY + EMAIL_FROM (a verified Resend domain)
 *   - Google:     GOOGLE_CLIENT_ID + GOOGLE_CLIENT_SECRET
 * Sign-in as a whole needs DATABASE_URL and BETTER_AUTH_SECRET. Without
 * them the site keeps working on-device and hides every sign-in button.
 *
 * Privacy: no IP addresses or browser details are stored with sessions.
 * (The IP is read in memory to rate-limit sign-in requests, then dropped.)
 *
 * SIGNUP_MODE=invite limits new accounts to addresses on the invite list
 * (managed at /admin/people) and to admins. Anything else lets anyone sign up.
 */

declare global {
  var __stAuthPool: Pool | undefined;
}

const NOT_INVITED =
  "Scripture Theory is open to invited testers for now, and this email address isn't on the list yet. You can ask for an invitation below.";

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
// so nobody can flood someone else's inbox. Kept in memory only.
const LINK_WINDOW_MS = 10 * 60 * 1000;
const recentLinks = new Map<string, number[]>();
function allowLinkTo(email: string): boolean {
  const key = email.trim().toLowerCase();
  const now = Date.now();
  const recent = (recentLinks.get(key) || []).filter((t) => now - t < LINK_WINDOW_MS);
  if (recent.length >= 3) return false;
  recent.push(now);
  recentLinks.set(key, recent);
  if (recentLinks.size > 5000) {
    for (const [k, v] of recentLinks) if (!v.some((t) => now - t < LINK_WINDOW_MS)) recentLinks.delete(k);
  }
  return true;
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
      cookieCache: { enabled: true, maxAge: 5 * 60 },
    },
    account: {
      accountLinking: { enabled: true, trustedProviders: ["google"] },
    },
    // People can delete their own account from /account. The session must be
    // less than a day old; otherwise they're asked to sign in again first.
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
      // The IP address is used in memory to rate-limit sign-in requests and
      // is never stored: the session hook below blanks it before saving.
      // On Railway the edge sets X-Real-IP to the visitor's address, which a
      // client can't forge the way it can X-Forwarded-For.
      ...(process.env.RAILWAY_ENVIRONMENT_NAME ? { ipAddress: { ipAddressHeaders: ["x-real-ip"] } } : {}),
    },
    rateLimit: {
      enabled: true,
      window: 60,
      max: 60,
      customRules: { "/sign-in/magic-link": { window: 60, max: 3 } },
    },
    databaseHooks: {
      user: {
        create: {
          before: async (user) => {
            if (!(await mayCreateAccount(user.email))) {
              throw new APIError("FORBIDDEN", { message: NOT_INVITED });
            }
            return { data: { ...user, email: user.email.trim().toLowerCase() } };
          },
          after: async (user) => {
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
      magicLink({
        expiresIn: 15 * 60,
        sendMagicLink: async ({ email, url }) => {
          if (!allowLinkTo(email)) {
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
