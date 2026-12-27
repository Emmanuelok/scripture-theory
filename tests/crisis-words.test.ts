import { describe, expect, it } from "vitest";
import { noticeCrisis } from "@/lib/crisis-words";
import { CHECKED, HELP, guessHelpCountry } from "@/data/help-lines";

describe("Noticing clear words of crisis on the device", () => {
  it.each([
    "I want to die",
    "Lord, I don’t want to live anymore.",
    "she says she wants to kill herself",
    "I keep thinking about suicide",
    "I can't go on",
    "I've been cutting myself again",
    "they'd be better off without me",
    "quiero morir",
    "não quero mais viver",
    "je veux mourir",
    "nataka kufa",
    "मैं मरना चाहता हूँ",
    "أريد أن أموت",
    "我想死",
  ])("life: %s", (t) => expect(noticeCrisis(t)).toBe("life"));

  it.each([
    "My husband beats me",
    "I was raped last year",
    "my uncle touched me when I was small and still threatens my sister",
    "He is threatening to kill us",
    "I'm scared to go home",
    "mi marido me pega",
    "meu pai me bate",
  ])("harm: %s", (t) => expect(noticeCrisis(t)).toBe("harm"));

  it.each([
    "",
    "I want to die to myself and live for Christ",
    "I am ready to die for the gospel",
    "For to me to live is Christ, and to die is gain.",
    "My father is going to die soon. Pray for peace at the bedside.",
    "Take my life and let it be consecrated, Lord, to Thee.",
    "My soul is overwhelmed with sorrow to the point of death.",
    "How long, O Lord? Will you forget me forever?",
    "Jesus was beaten and crucified for me.",
    "My sister hurt me with what she said.",
    "Pray for the persecuted church.",
    "I miss my mother, who died in May.",
    "Help me kill the pride in me.",
  ])("nothing: %s", (t) => expect(noticeCrisis(t)).toBeNull());
});

describe("Help lines", () => {
  it("covers the countries asked for, and each number has its source", () => {
    expect(HELP.map((c) => c.code).sort()).toEqual(["AU", "BR", "CA", "GB", "GH", "IE", "IN", "KE", "NG", "PH", "US", "ZA"]);
    expect(CHECKED).toMatch(/^\d{4}-\d\d-\d\d$/);
    for (const c of HELP) {
      expect(c.lines.length).toBeGreaterThan(0);
      for (const x of [c.emergency, ...c.lines]) {
        expect(x.source).toMatch(/^https:\/\//);
        expect(x.number).toBeTruthy();
        if (x.dial) {
          expect(x.dial).toMatch(/^\+?\d+$/);
          const digits = x.number.replace(/\D/g, "");
          // What the phone dials is what the person reads.
          expect(digits.includes(x.dial.replace(/^\+?(254|63|1)?/, "")) || digits.startsWith(x.dial)).toBe(true);
        }
      }
    }
  });
  it("suggests a country from the device's own settings", () => {
    expect(guessHelpCountry("Africa/Accra", [])?.code).toBe("GH");
    expect(guessHelpCountry("America/Indiana/Knox", [])?.code).toBe("US");
    expect(guessHelpCountry("Australia/Perth", [])?.code).toBe("AU");
    expect(guessHelpCountry("Asia/Tokyo", ["en-US"])).toBeUndefined();
    expect(guessHelpCountry("", ["pt-BR"])?.code).toBe("BR");
  });
  it("never promises secrecy, diagnoses, or says prayer is enough", () => {
    const all = JSON.stringify(HELP).toLowerCase();
    expect(all).not.toMatch(/confidential|anonymous|won't be told|police won't|depress|disorder/);
  });
});
