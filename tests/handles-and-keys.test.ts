import { describe, expect, it } from "vitest";
import { checkHandle, handleKey, isPlaceholderEmail, isReservedHandle, passphraseProblem } from "@/lib/handles";
import { formatInviteCode, normalizeInviteCode } from "@/lib/invite-code";
import { isRecoveryProof, newRecoveryKey, normalizeRecoveryKey, recoveryLockBytes, recoveryProof } from "@/lib/recovery-key";
import { newVaultKey, open, seal, unwrapVaultKey, wrapVaultKey } from "@/lib/vault";

describe("Names people choose", () => {
  it.each(["ama", "Kwame.A", "Ọlá_9", "José", "מרים", "Анна", "ምሕረት", "小明明", "محمد", "a-b", "Ñandú"])("allows %s", (n) =>
    expect(checkHandle(n)).toMatchObject({ ok: true })
  );
  it.each([
    "", "ab", "x".repeat(31), "has space", "semi;colon", "<script>", ".dot", "dash-", "ama@example", "a\u200Bma", "ama\u202E",
    "0244123456", "аma", null, 42, { a: 1 },
  ])("refuses %j", (n) => expect(checkHandle(n as string).ok).toBe(false));

  it("treats spellings that look the same as the same name", () => {
    expect(handleKey(" AMA ")).toBe(handleKey("ama"));
    expect(handleKey("Jose\u0301")).toBe(handleKey("JOSÉ"));
    expect(handleKey("ａｍａ")).toBe("ama");
  });

  it.each(["admin", "Admin", "adm1n", "the-moderator", "admin2", "ama_admin", "support", "ScriptureID", "scripture.identity", "jesus", "J.e.s.u.s", "god", "root", "аdmin"])(
    "keeps %s back",
    (n) => expect(isReservedHandle(n)).toBe(true)
  );
  it.each(["jesus.garcia", "godfred", "modupe", "christabel", "adminah", "pastor.kofi", "supportive"])("doesn't keep %s back", (n) =>
    expect(isReservedHandle(n)).toBe(false)
  );

  it("recognises the placeholder address in any spelling", () => {
    for (const e of ["x@no-email.invalid", "X@NO-EMAIL.INVALID", " x@no-email.invalid. ", "x@sub.no-email.invalid"]) expect(isPlaceholderEmail(e)).toBe(true);
    for (const e of ["x@example.com", "no-email.invalid@example.com", null, ""]) expect(isPlaceholderEmail(e)).toBe(false);
  });
});

describe("Passphrases", () => {
  it.each([undefined, "", "short", "password123", "Password-123", "1234567890", "aaaaaaaaaaaa", "Jesus is Lord", "ababababab"])("refuses %j", (p) =>
    expect(passphraseProblem(p, "ama")).toBeTruthy()
  );
  it("refuses one that is the person's name, with or without extras", () => {
    expect(passphraseProblem("Kwame.Asante", "kwame.asante")).toMatch(/same as your name/);
    expect(passphraseProblem("kwameasante99", "kwame.asante")).toMatch(/same as your name/);
  });
  it.each(["three quiet green boats", "tɛtɛ kwaakwaa ba", "correct river 7 lamp"])("allows %s", (p) => expect(passphraseProblem(p, "ama")).toBeNull());
});

describe("Recovery keys", () => {
  it("are random, grouped and free of letters that look alike", () => {
    const made = new Set(Array.from({ length: 200 }, newRecoveryKey));
    expect(made.size).toBe(200);
    for (const k of made) expect(k).toMatch(/^([2-9ACDEFGHJKMNPQRTVWXY]{4}-){6}[2-9ACDEFGHJKMNPQRTVWXY]{4}$/);
    // 27 symbols, 28 places: more than 128 bits.
    expect(28 * Math.log2(27)).toBeGreaterThan(128);
  });
  it("read the same however they are typed, and reject what isn't one", () => {
    const k = newRecoveryKey();
    const plain = k.replace(/-/g, "");
    for (const typed of [k, plain, k.toLowerCase(), ` ${plain.match(/.{1,3}/g)!.join(" ")} `]) expect(normalizeRecoveryKey(typed)).toBe(plain);
    expect(normalizeRecoveryKey(`2${plain.slice(1)}`)).toBe(normalizeRecoveryKey(`Z${plain.slice(1)}`));
    for (const bad of ["", plain.slice(1), `${plain}A`, plain.replace(/.$/, "0"), null, 7]) expect(normalizeRecoveryKey(bad)).toBeNull();
  });
  it("send the server a proof that isn't the key and isn't what locks the records", async () => {
    const k = newRecoveryKey();
    const proof = (await recoveryProof(k))!;
    expect(isRecoveryProof(proof)).toBe(true);
    expect(await recoveryProof(k.toLowerCase())).toBe(proof);
    const lock = Buffer.from((await recoveryLockBytes(k))!).toString("hex");
    expect(lock).toHaveLength(64);
    expect(lock).not.toBe(proof);
    expect(await recoveryProof("not a key")).toBeNull();
  });
});

describe("Locking private records on the device", () => {
  it("opens only with the right key, for the right account and the right kind", async () => {
    const key = newVaultKey();
    const box = await seal(key, "user-1", "forgiveness", [{ who: "J.M." }]);
    expect(JSON.stringify(box)).not.toContain("J.M.");
    expect(await open(key, "user-1", "forgiveness", box)).toEqual([{ who: "J.M." }]);
    expect(await open(newVaultKey(), "user-1", "forgiveness", box)).toBeNull();
    expect(await open(key, "user-2", "forgiveness", box)).toBeNull();
    expect(await open(key, "user-1", "healing", box)).toBeNull();
    const changed = { ...box, ct: (box.ct[0] === "A" ? "B" : "A") + box.ct.slice(1) };
    expect(await open(key, "user-1", "forgiveness", changed)).toBeNull();
    // Locking the same thing twice doesn't look the same.
    expect((await seal(key, "user-1", "forgiveness", [{ who: "J.M." }])).ct).not.toBe(box.ct);
  });
  it("wraps the key with the recovery key, in the form the database accepts", async () => {
    const key = newVaultKey();
    const recovery = newRecoveryKey();
    const wrapped = (await wrapVaultKey(key, recovery, "user-1"))!;
    expect(wrapped).toMatch(/^v1\.[A-Za-z0-9_-]{16}\.[A-Za-z0-9_-]{64}$/);
    expect(await unwrapVaultKey(wrapped, recovery, "user-1")).toBe(key);
    expect(await unwrapVaultKey(wrapped, newRecoveryKey(), "user-1")).toBeNull();
    expect(await unwrapVaultKey(wrapped, recovery, "user-2")).toBeNull();
    expect(await wrapVaultKey(key, "not a key", "user-1")).toBeNull();
  });
});

describe("Invitation codes", () => {
  it("are read however they are typed", () => {
    expect(formatInviteCode("7KQM4XTAPR")).toBe("7KQM4-XTAPR");
    for (const t of ["7KQM4-XTAPR", "7kqm4 xtapr", " 7KQM4XTAPR "]) expect(normalizeInviteCode(t)).toBe("7KQM4XTAPR");
    for (const t of ["7KQM4", "", null, "7KQM4XTAP0", "7KQM4XTAPRR"]) expect(normalizeInviteCode(t)).toBeNull();
  });
});
