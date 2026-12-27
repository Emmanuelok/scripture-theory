import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { closePools, freshDatabase, hasTestDb, migrate, ownerQuery } from "./helpers";
import { newRecoveryKey, recoveryProof } from "@/lib/recovery-key";

const ORIGIN = "http://localhost:3000";
const PASS = "three brown goats";

type Auth = NonNullable<ReturnType<(typeof import("@/lib/server/auth"))["getAuth"]>>;

/** A browser: one address, one cookie jar, talking to the real handler. */
class Browser {
  jar = new Map<string, string>();
  constructor(
    private auth: Auth,
    public ip = `10.0.${Math.floor(Math.random() * 250)}.${Math.floor(Math.random() * 250)}`
  ) {}
  get cookie() {
    return [...this.jar].map(([k, v]) => `${k}=${v}`).join("; ");
  }
  async send(path: string, body?: unknown, headers: Record<string, string> = {}) {
    const res = await this.auth.handler(
      new Request(`${ORIGIN}/api/auth${path}`, {
        method: body === undefined ? "GET" : "POST",
        headers: { origin: ORIGIN, "x-forwarded-for": this.ip, cookie: this.cookie, "content-type": "application/json", ...headers },
        body: body === undefined ? undefined : JSON.stringify(body),
      })
    );
    for (const c of res.headers.getSetCookie()) {
      const [pair] = c.split(";");
      const at = pair.indexOf("=");
      if (/max-age=0/i.test(c) || !pair.slice(at + 1)) this.jar.delete(pair.slice(0, at));
      else this.jar.set(pair.slice(0, at), pair.slice(at + 1));
    }
    const json = await res.json().catch(() => null);
    return { status: res.status, json, code: json?.code as string | undefined, message: json?.message as string | undefined };
  }
  async signUp(handle: string, extra: Record<string, unknown> = {}) {
    const key = newRecoveryKey();
    const r = await this.send("/handle/sign-up", {
      handle, passphrase: PASS, over16: true, recoveryProof: await recoveryProof(key), ...extra,
    });
    return { ...r, key };
  }
  signIn(username: string, password = PASS) {
    return this.send("/sign-in/username", { username, password });
  }
  async me() {
    return (await this.send("/get-session")).json as { user: Record<string, unknown>; session: Record<string, unknown> } | null;
  }
}

describe.skipIf(!hasTestDb)("Accounts with no email address", () => {
  let url = "";
  let auth: Auth;

  beforeAll(async () => {
    process.env.BETTER_AUTH_SECRET = "test-secret-that-is-long-enough-for-tests";
    process.env.BETTER_AUTH_URL = ORIGIN;
    process.env.GOOGLE_CLIENT_ID = "test";
    process.env.GOOGLE_CLIENT_SECRET = "test";
    delete process.env.SIGNUP_MODE;
    delete process.env.RESEND_API_KEY;
    url = await freshDatabase("accounts", { ADMIN_HANDLES: "Shepherd, Elder", ADMIN_CLAIM_CODE: "river-stone-lamp-olive" });
    vi.spyOn(console, "warn").mockImplementation(() => {});
    auth = (await import("@/lib/server/auth")).getAuth()!;
  }, 120_000);
  beforeEach(async () => {
    await ownerQuery(url, "delete from identity.rate_limit");
  });
  afterAll(async () => {
    await closePools();
    delete process.env.GOOGLE_CLIENT_ID;
    delete process.env.GOOGLE_CLIENT_SECRET;
    delete process.env.SIGNUP_MODE;
  });

  it("makes an account from a name and a passphrase, signs it in, and never shows an address", async () => {
    const b = new Browser(auth);
    const r = await b.signUp("Ama.K");
    expect(r.status).toBe(200);
    expect(r.json).toEqual({ ok: true, handle: "Ama.K", admin: false });
    const me = await b.me();
    expect(me?.user).toMatchObject({ username: "ama.k", displayUsername: "Ama.K", emailVerified: false });
    expect(String(me?.user.email)).toMatch(/^[0-9a-f-]{36}@no-email\.invalid$/);

    const [row] = await ownerQuery(
      url,
      `select u.email, a."password" as hash, k.hash as key_hash, c.confirmed_at, s."ipAddress" as ip, s."userAgent" as ua
         from identity."user" u join identity."account" a on a."userId" = u.id
         join identity.recovery_key k on k.user_id = u.id join identity.age_confirmation c on c.user_id = u.id
         join identity."session" s on s."userId" = u.id where u.username = 'ama.k'`
    );
    expect(row.hash).not.toContain(PASS);
    expect(row.key_hash).not.toContain(await recoveryProof(r.key));
    expect(row.confirmed_at).toBeTruthy();
    expect(row.ip).toBeNull();
    expect(row.ua).toBeNull();
    const cols = await ownerQuery(url, "select column_name from information_schema.columns where table_name = 'age_confirmation'");
    expect(cols.map((c) => c.column_name).sort()).toEqual(["confirmed_at", "user_id"]);
  });

  it("signs in whatever the capitals or width of the letters, and refuses the wrong passphrase", async () => {
    for (const name of ["ama.k", "AMA.K", "ａｍａ.ｋ"]) expect((await new Browser(auth).signIn(name)).status).toBe(200);
    const wrong = await new Browser(auth).signIn("ama.k", "three brown goat");
    const unknown = await new Browser(auth).signIn("nobody.here", PASS);
    expect(wrong.status).toBe(401);
    expect(unknown.status).toBe(401);
    expect(wrong.json).toEqual(unknown.json);
  });

  it("keeps one name for one person across spellings, and accepts any alphabet", async () => {
    for (const name of ["AMA.K", "ａｍａ.k"]) {
      const r = await new Browser(auth).signUp(name);
      expect([r.status, r.code]).toEqual([400, "NAME_TAKEN"]);
    }
    expect((await new Browser(auth).signUp("José")).status).toBe(200);
    expect((await new Browser(auth).signUp("JOSE\u0301")).code).toBe("NAME_TAKEN");
    for (const name of ["ይስሐቅ", "مريم", "प्रिया", "陈美玲", "Мария"]) expect((await new Browser(auth).signUp(name)).status, name).toBe(200);
  });

  it("refuses reserved names, look-alikes and weak passphrases", async () => {
    for (const name of ["admin", "Moderator", "scriptureid", "Jesus", "G0D", "аdmin", "ama_moderator", "ab", "a b c", "0244123456", "x".repeat(31)]) {
      const r = await new Browser(auth).signUp(name);
      expect(r.status, name).toBe(400);
    }
    expect((await new Browser(auth).signUp("jesus.garcia")).status).toBe(200);
    for (const passphrase of ["short one", "password123", "Jesus Is Lord", "1234567890", "kwabena.one", "aaaaaaaaaaaa", ""]) {
      expect((await new Browser(auth).signUp("kwabena.one", { passphrase })).code, passphrase).toBe("BAD_PASSPHRASE");
    }
    expect((await new Browser(auth).signUp("kwabena.one", { over16: false })).code).toBe("AGE");
    expect((await new Browser(auth).signUp("kwabena.one", { recoveryProof: "abc" })).code).toBe("NO_RECOVERY_KEY");
    expect(await ownerQuery(url, "select 1 from identity.\"user\" where username = 'kwabena.one'")).toEqual([]);
  });

  it("closes every other way to set an address, a name or a passphrase", async () => {
    const b = new Browser(auth);
    await b.signUp("closed.doors");
    for (const [path, body] of [
      ["/sign-up/email", { email: "victim@gmail.com", password: PASS, name: "x" }],
      ["/sign-up/email/", { email: "victim@gmail.com", password: PASS, name: "x" }],
      ["/sign-in/email", { email: "victim@gmail.com", password: PASS }],
      ["/is-username-available", { username: "ama.k" }],
      ["/update-user", { username: "admin" }],
      ["/change-email", { newEmail: "victim@gmail.com" }],
      ["/change-password", { currentPassword: PASS, newPassword: "short", revokeOtherSessions: false }],
      ["/link-social", { provider: "google" }],
      ["/request-password-reset", { email: "x@y.z" }],
      ["/send-verification-email", { email: "x@y.z" }],
    ] as const) {
      expect((await b.send(path, body)).status, path).toBe(404);
    }
    expect((await b.send("/list-sessions")).status).toBe(404);
    expect(await ownerQuery(url, `select 1 from identity."user" where email = 'victim@gmail.com'`)).toEqual([]);
  });

  it("never links Google to a placeholder address or one nobody proved", async () => {
    const { handleOAuthUserInfo } = await import("better-auth/oauth2");
    const ctx = await auth.$context;
    const google = (email: string, emailVerified: boolean, sub: string) =>
      handleOAuthUserInfo({ context: ctx, path: "/callback/google", redirect: () => new Error("redirect") } as never, {
        userInfo: { id: sub, email, emailVerified, name: "G" } as never,
        account: { providerId: "google", accountId: sub } as never,
        callbackURL: "/",
      } as never);
    // Someone planted a row with the victim's address, unproved.
    await ownerQuery(url, `insert into identity."user" (name, email, "emailVerified") values ('trap', 'victim@gmail.com', false)`);
    expect((await google("victim@gmail.com", true, "g-1")).error).toBe("account not linked");
    // A placeholder address, even if a provider were to claim it.
    const [{ email }] = await ownerQuery(url, `select email from identity."user" where username = 'ama.k'`);
    expect((await google(email, true, "g-2")).error).toBe("account not linked");
    // An address proved here, but not by the provider.
    await ownerQuery(url, `insert into identity."user" (name, email, "emailVerified") values ('real', 'real@gmail.com', true)`);
    expect((await google("real@gmail.com", false, "g-3")).error).toBe("account not linked");
    expect(await ownerQuery(url, `select 1 from identity."account" where "providerId" = 'google'`)).toEqual([]);
    // Proved on both sides: linked.
    expect((await google("real@gmail.com", true, "g-4")).error).toBeNull();
  });

  it("doesn't send or honour an email link for a placeholder address", async () => {
    const [{ email }] = await ownerQuery(url, `select email from identity."user" where username = 'ama.k'`);
    const r = await new Browser(auth).send("/sign-in/magic-link", { email, callbackURL: "/account" });
    expect(r.status).toBe(400);
  });

  // ── Recovery ────────────────────────────────────────────────

  it("lets the recovery key set a new passphrase, once, and ends every other session", async () => {
    const first = new Browser(auth);
    const { key } = await first.signUp("Esi");
    const second = new Browser(auth);
    await second.signIn("esi");
    expect(await second.me()).not.toBeNull();

    const newKey = newRecoveryKey();
    const body = {
      handle: "ESI",
      recoveryProof: await recoveryProof(key.toLowerCase().replace(/-/g, " ")),
      newPassphrase: "seven tall palm trees",
      newRecoveryProof: await recoveryProof(newKey),
    };
    const phone = new Browser(auth);
    expect((await phone.send("/handle/recover", body)).status).toBe(200);
    expect((await phone.me())?.user.username).toBe("esi");
    expect(await first.me()).toBeNull();
    expect(await second.me()).toBeNull();
    expect((await new Browser(auth).signIn("esi")).status).toBe(401);
    expect((await new Browser(auth).signIn("esi", "seven tall palm trees")).status).toBe(200);

    // The old key is spent; the new one works.
    expect((await new Browser(auth).send("/handle/recover", body)).code).toBe("NO_MATCH");
    const again = await new Browser(auth).send("/handle/recover", {
      ...body, recoveryProof: await recoveryProof(newKey), newRecoveryProof: await recoveryProof(newRecoveryKey()), newPassphrase: "another good passphrase",
    });
    expect(again.status).toBe(200);
  });

  it("answers the same for a name that doesn't exist as for a wrong key", async () => {
    const body = {
      recoveryProof: await recoveryProof(newRecoveryKey()),
      newPassphrase: "seven tall palm trees",
      newRecoveryProof: await recoveryProof(newRecoveryKey()),
    };
    const wrong = await new Browser(auth).send("/handle/recover", { ...body, handle: "esi" });
    const unknown = await new Browser(auth).send("/handle/recover", { ...body, handle: "no.such.person" });
    const nothing = await new Browser(auth).send("/handle/recover", { ...body, handle: "esi", recoveryProof: undefined });
    expect(wrong.status).toBe(401);
    expect([unknown.status, unknown.json]).toEqual([wrong.status, wrong.json]);
    expect([nothing.status, nothing.json]).toEqual([wrong.status, wrong.json]);
    // An email or Google account has no recovery key, and says no more than that.
    expect((await new Browser(auth).send("/handle/recover", { ...body, handle: "real@gmail.com" })).json).toEqual(wrong.json);
  });

  it("spends a recovery key only once when two requests race", async () => {
    const { key } = await new Browser(auth).signUp("racer");
    const go = async (p: string) =>
      new Browser(auth).send("/handle/recover", {
        handle: "racer", recoveryProof: await recoveryProof(key), newPassphrase: p, newRecoveryProof: await recoveryProof(newRecoveryKey()),
      });
    const both = await Promise.all([go("first passphrase wins"), go("second passphrase wins")]);
    expect(both.map((r) => r.status).sort()).toEqual([200, 401]);
  });

  it("makes a new recovery key only for someone who enters the passphrase again", async () => {
    const b = new Browser(auth);
    const { key } = await b.signUp("kofi.two");
    const next = newRecoveryKey();
    const proof = await recoveryProof(next);
    expect((await b.send("/handle/recovery-key", { passphrase: "wrong passphrase", recoveryProof: proof })).code).toBe("WRONG_PASSPHRASE");
    expect((await new Browser(auth).send("/handle/recovery-key", { passphrase: PASS, recoveryProof: proof })).status).toBe(401);
    expect((await b.send("/handle/recovery-key", { passphrase: PASS, recoveryProof: proof })).status).toBe(200);
    const use = async (k: string) =>
      new Browser(auth).send("/handle/recover", {
        handle: "kofi.two", recoveryProof: await recoveryProof(k), newPassphrase: "a brand new passphrase", newRecoveryProof: await recoveryProof(newRecoveryKey()),
      });
    expect((await use(key)).code).toBe("NO_MATCH");
    expect((await use(next)).status).toBe(200);
  });

  it("won't replace the key that opens locked records without saying so", async () => {
    const b = new Browser(auth);
    await b.signUp("locked.one");
    const [{ id }] = await ownerQuery(url, `select id from identity."user" where username = 'locked.one'`);
    const wrapped = `v1.${"A".repeat(16)}.${"B".repeat(64)}`;
    await ownerQuery(url, "insert into public.sync_keys (user_id, wrapped) values ($1, $2)", [id, wrapped]);
    await ownerQuery(url, `insert into public.profiles (user_id, locked) values ($1, '{"healing":{"iv":"x","ct":"y"}}')`, [id]);
    const proof = await recoveryProof(newRecoveryKey());
    expect((await b.send("/handle/recovery-key", { passphrase: PASS, recoveryProof: proof })).code).toBe("LOCKED_RECORDS");
    const rewrapped = `v1.${"C".repeat(16)}.${"D".repeat(64)}`;
    expect((await b.send("/handle/recovery-key", { passphrase: PASS, recoveryProof: proof, wrappedKey: rewrapped })).status).toBe(200);
    expect((await ownerQuery(url, "select wrapped from public.sync_keys where user_id = $1", [id]))[0].wrapped).toBe(rewrapped);
    expect((await b.send("/handle/recovery-key", { passphrase: PASS, recoveryProof: proof, clearLocked: true })).status).toBe(200);
    expect(await ownerQuery(url, "select 1 from public.sync_keys where user_id = $1", [id])).toEqual([]);
    expect((await ownerQuery(url, "select locked from public.profiles where user_id = $1", [id]))[0].locked).toEqual({});
  });

  // ── Passphrase, sessions, deletion ──────────────────────────

  it("changes the passphrase and signs the other devices out", async () => {
    const a = new Browser(auth);
    await a.signUp("yaa");
    const b = new Browser(auth);
    await b.signIn("yaa");
    expect((await a.send("/handle/passphrase", { current: "nope nope nope", next: "four quiet rivers" })).code).toBe("WRONG_PASSPHRASE");
    expect((await a.send("/handle/passphrase", { current: PASS, next: "password123" })).code).toBe("BAD_PASSPHRASE");
    expect((await a.send("/handle/passphrase", { current: PASS, next: "four quiet rivers" })).status).toBe(200);
    expect(await a.me()).not.toBeNull();
    expect(await b.me()).toBeNull();
    expect((await new Browser(auth).signIn("yaa")).status).toBe(401);
    expect((await new Browser(auth).signIn("yaa", "four quiet rivers")).status).toBe(200);
  });

  it("lists sessions without their tokens, ends one, ends the rest, and signs out everywhere", async () => {
    const a = new Browser(auth);
    await a.signUp("abena");
    const others = [new Browser(auth), new Browser(auth), new Browser(auth)];
    for (const o of others) await o.signIn("abena");
    const list = (await a.send("/handle/sessions")).json.sessions as { id: string; current: boolean }[];
    expect(list).toHaveLength(4);
    expect(list.filter((s) => s.current)).toHaveLength(1);
    const tokens = await ownerQuery(url, `select "token" from identity."session"`);
    for (const t of tokens) expect(JSON.stringify(list)).not.toContain(t.token);

    // Somebody else's session can't be ended.
    const stranger = new Browser(auth);
    await stranger.signUp("stranger.one");
    expect((await stranger.send("/handle/sessions/end", { id: list[0].id })).json).toEqual({ ok: true, ended: 0 });

    const target = list.find((s) => !s.current)!;
    expect((await a.send("/handle/sessions/end", { id: target.id })).json.ended).toBe(1);
    expect((await Promise.all(others.map((o) => o.me()))).filter(Boolean)).toHaveLength(2);
    expect((await a.send("/handle/sessions/end", {})).json.ended).toBe(2);
    expect(await a.me()).not.toBeNull();
    await others[0].signIn("abena");
    expect((await a.send("/handle/sign-out-everywhere", {})).status).toBe(200);
    expect(await a.me()).toBeNull();
    expect(await others[0].me()).toBeNull();
    expect(await stranger.me()).not.toBeNull();
  });

  it("deletes an account only with its passphrase, and frees the name", async () => {
    const b = new Browser(auth);
    await b.signUp("going.home");
    expect((await b.send("/delete-user", {})).code).toBe("PASSPHRASE_NEEDED");
    expect((await b.send("/delete-user", { password: "wrong wrong wrong" })).status).toBe(400);
    expect((await b.send("/delete-user", { password: PASS })).status).toBe(200);
    expect(await b.me()).toBeNull();
    expect((await new Browser(auth).signUp("going.home")).status).toBe(200);
  });

  // ── Limits ──────────────────────────────────────────────────

  it("limits guesses, keeps count across a restart, and stores no address or name", async () => {
    await new Browser(auth).signUp("target.one");
    const guesser = new Browser(auth, "203.0.113.77");
    let refused = 0;
    for (let i = 0; i < 12; i++) if ((await guesser.signIn("target.one", `wrong guess ${i}`)).status === 429) refused++;
    expect(refused).toBe(2);
    // The right passphrase is refused too while the limit stands, from that address only.
    expect((await guesser.signIn("target.one")).status).toBe(429);
    expect((await new Browser(auth, "203.0.113.78").signIn("target.one")).status).toBe(200);

    const rows = await ownerQuery(url, "select key from identity.rate_limit");
    expect(rows.length).toBeGreaterThan(0);
    for (const r of rows) {
      expect(r.key).toMatch(/^[0-9a-f]{64}$/);
    }
    const dump = JSON.stringify(await ownerQuery(url, "select * from identity.rate_limit"));
    expect(dump).not.toMatch(/203\.0\.113|target\.one/);

    // A new process has a new pool and empty memory, and still refuses.
    vi.resetModules();
    await closePools();
    const fresh = (await import("@/lib/server/auth")).getAuth()!;
    expect((await new Browser(fresh, "203.0.113.77").signIn("target.one")).status).toBe(429);
    auth = fresh;
  });

  it("stops guesses at one name spread over many addresses", async () => {
    await new Browser(auth).signUp("spread.out");
    const { take } = await import("@/lib/server/limits");
    for (let i = 0; i < 60; i++) await take("sign-in:name", "spread.out", 60, 900);
    expect((await new Browser(auth, "198.51.100.9").signIn("spread.out")).status).toBe(429);
  });

  it("limits recovery tries and sign-ups from one address", async () => {
    const b = new Browser(auth, "203.0.113.90");
    const body = { handle: "x.y.z", newPassphrase: PASS, recoveryProof: "", newRecoveryProof: await recoveryProof(newRecoveryKey()) };
    const codes: number[] = [];
    for (let i = 0; i < 7; i++) codes.push((await b.send("/handle/recover", body)).status);
    expect(codes.slice(0, 5)).toEqual([401, 401, 401, 401, 401]);
    expect(codes.slice(5)).toEqual([429, 429]);
  });

  it("deletes old counters", async () => {
    const { take, purgeRateLimits } = await import("@/lib/server/limits");
    await take("old", "someone", 5, 60);
    await ownerQuery(url, "update identity.rate_limit set expires_at = now() - interval '1 second'");
    expect(await purgeRateLimits(true)).toBeGreaterThan(0);
    expect(await ownerQuery(url, "select 1 from identity.rate_limit")).toEqual([]);
  });

  // ── Invitations ─────────────────────────────────────────────

  it("in invite mode, needs a working code and spends it", async () => {
    process.env.SIGNUP_MODE = "invite";
    await ownerQuery(url, `insert into public.invite_codes (code, max_uses, expires_at, revoked_at) values
      ('ACDEFGHJK2', 2, null, null), ('ACDEFGHJK3', 1, now() - interval '1 day', null), ('ACDEFGHJK4', 1, null, now())`);
    const go = (handle: string, inviteCode?: string) => new Browser(auth).signUp(handle, { inviteCode });
    expect((await go("guest.one")).code).toBe("INVITE_NEEDED");
    expect((await go("guest.one", "nonsense")).code).toBe("INVITE_NEEDED");
    expect((await go("guest.one", "ACDEFGHJK3")).code).toBe("INVITE_NEEDED");
    expect((await go("guest.one", "ACDEFGHJK4")).code).toBe("INVITE_NEEDED");
    expect((await go("guest.one", "acdef ghjkz")).status).toBe(200); // read aloud: Z is written for 2
    // A sign-up that fails gives its place back.
    expect((await go("Guest.One", "ACDEFGHJK2")).code).toBe("NAME_TAKEN");
    expect((await go("guest.two", "ACDEFGHJK2")).status).toBe(200);
    expect((await go("guest.three", "ACDEFGHJK2")).code).toBe("INVITE_NEEDED");
    delete process.env.SIGNUP_MODE;
    expect((await new Browser(auth).signUp("guest.four")).status).toBe(200);
  });

  // ── The first administrator ─────────────────────────────────

  const isAdmin = async (b: Browser) => {
    const me = await b.me();
    const { isAdmin } = await import("@/lib/server/data/first-batch");
    return isAdmin({ id: String(me!.user.id), email: null });
  };

  it("lets nobody take a name set aside for an admin without the code", async () => {
    const stranger = new Browser(auth);
    const r = await stranger.signUp("shepherd");
    const taken = await stranger.signUp("ama.k");
    expect([r.status, r.json]).toEqual([taken.status, taken.json]);
    expect((await stranger.signUp("SHEPHERD", { adminCode: "river-stone-lamp-olives" })).code).toBe("NAME_TAKEN");
    // The code opens only the names that were set aside.
    const other = new Browser(auth);
    expect((await other.signUp("not.listed", { adminCode: "river-stone-lamp-olive" })).json.admin).toBe(false);
    expect(await isAdmin(other)).toBe(false);
  });

  it("makes the set-aside name an admin with the code, once", async () => {
    process.env.SIGNUP_MODE = "invite"; // The operator needs no invitation.
    const b = new Browser(auth);
    const r = await b.signUp("Shepherd", { adminCode: " river-stone-lamp-olive " });
    delete process.env.SIGNUP_MODE;
    expect(r.json).toEqual({ ok: true, handle: "Shepherd", admin: true });
    expect(await isAdmin(b)).toBe(true);
    expect((await b.send("/handle/status")).json).toMatchObject({ role: "admin", canClaimAdmin: false, hasRecoveryKey: true });

    // Deleting that account doesn't leave the name open to anyone with the old code.
    await b.send("/delete-user", { password: PASS });
    migrate(url, { ADMIN_HANDLES: "Shepherd, Elder", ADMIN_CLAIM_CODE: "river-stone-lamp-olive" });
    expect((await new Browser(auth).signUp("shepherd", { adminCode: "river-stone-lamp-olive" })).code).toBe("NAME_TAKEN");
  });

  it("gives a stranger who already had the name nothing when it is listed later", async () => {
    const stranger = new Browser(auth);
    await stranger.signUp("watchman");
    migrate(url, { ADMIN_HANDLES: "watchman", ADMIN_CLAIM_CODE: "a-different-long-code" });
    expect(await isAdmin(stranger)).toBe(false);
    expect((await stranger.send("/handle/claim-admin", { code: "guess" })).code).toBe("WRONG_CODE");
    expect(await isAdmin(stranger)).toBe(false);
    expect((await stranger.send("/handle/claim-admin", { code: "a-different-long-code" })).status).toBe(200);
    expect(await isAdmin(stranger)).toBe(true);
  });

  it("disarms the code when the variables are removed, and ignores a short one", async () => {
    migrate(url, { ADMIN_HANDLES: "elder", ADMIN_CLAIM_CODE: "a-good-long-enough-code" });
    migrate(url);
    expect((await new Browser(auth).signUp("elder", { adminCode: "a-good-long-enough-code" })).code).toBe("NAME_TAKEN");
    migrate(url, { ADMIN_HANDLES: "elder", ADMIN_CLAIM_CODE: "short" });
    expect((await new Browser(auth).signUp("elder", { adminCode: "short" })).code).toBe("NAME_TAKEN");
    const stored = JSON.stringify(await ownerQuery(url, "select * from identity.admin_handles"));
    expect(stored).not.toContain("code\":\"a-good");
  });

  it("limits tries at the admin code", async () => {
    migrate(url, { ADMIN_HANDLES: "elder", ADMIN_CLAIM_CODE: "a-good-long-enough-code" });
    const b = new Browser(auth, "203.0.113.200");
    for (let i = 0; i < 5; i++) await b.signUp("elder", { adminCode: `guess number ${i}` });
    expect((await b.signUp("elder", { adminCode: "a-good-long-enough-code" })).status).toBe(429);
  });

  // ── Who the server says is asking ───────────────────────────

  it("passes an address to the database only when it was proved", async () => {
    vi.doMock("next/headers", () => ({ headers: async () => new Headers({ cookie: current }) }));
    let current = "";
    const { currentActor } = await import("@/lib/server/session");
    const b = new Browser(auth);
    await b.signUp("quiet.one");
    current = b.cookie;
    const actor = await currentActor();
    expect(actor).toEqual({ id: expect.any(String), email: null });
    // Even if an unproved row carried an admin's address, it wouldn't count.
    await ownerQuery(url, `update identity."user" set email = 'admin@example.test' where username = 'quiet.one'`);
    expect(await currentActor()).toEqual({ id: actor!.id, email: null });
    vi.doUnmock("next/headers");
  });

  it("asks people who came by email or Google to confirm their age", async () => {
    const b = new Browser(auth);
    await b.signUp("ageless");
    await ownerQuery(url, `delete from identity.age_confirmation where user_id = (select id from identity."user" where username = 'ageless')`);
    expect((await b.send("/handle/status")).json.ageConfirmed).toBe(false);
    expect((await b.send("/handle/confirm-age", { over16: "yes" })).code).toBe("AGE");
    expect((await b.send("/handle/confirm-age", { over16: true })).status).toBe(200);
    expect((await b.send("/handle/status")).json.ageConfirmed).toBe(true);
  });
});
