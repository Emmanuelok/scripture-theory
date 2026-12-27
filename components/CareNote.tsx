"use client";

import { useEffect, useId, useState } from "react";
import { FIND_A_HELPLINE, HELP, guessHelpCountry } from "@/data/help-lines";
import { noticeCrisis, type Concern } from "@/lib/crisis-words";

/**
 * People to call. A quiet line on the pages where hard things get written,
 * which opens by itself when what is being typed has clear words of suicide,
 * self-harm, abuse or danger in it.
 *
 * The words are looked at here, in the browser. Nothing is sent, saved,
 * counted or remembered, not even the country someone picks.
 */
export default function CareNote({
  text = "",
  onlyWhenNoticed = false,
  className = "",
}: {
  /** What is being typed right now. */
  text?: string;
  /** Show nothing until the words call for it. */
  onlyWhenNoticed?: boolean;
  className?: string;
}) {
  const [concern, setConcern] = useState<Concern | null>(null);
  const [open, setOpen] = useState(false);
  const [code, setCode] = useState("");
  const selectId = useId();

  useEffect(() => {
    let zone = "";
    try {
      zone = Intl.DateTimeFormat().resolvedOptions().timeZone ?? "";
    } catch {}
    setCode(guessHelpCountry(zone, navigator.languages ?? [])?.code ?? "");
  }, []);

  // Wait for a pause in the typing. Once it has appeared it stays for this
  // visit: taking it away because a sentence was deleted would be unkind.
  useEffect(() => {
    if (!text.trim()) return;
    const t = setTimeout(() => {
      const found = noticeCrisis(text);
      if (found) {
        setConcern((c) => c ?? found);
        setOpen(true);
      }
    }, 500);
    return () => clearTimeout(t);
  }, [text]);

  if (onlyWhenNoticed && !concern) return null;

  const country = HELP.find((c) => c.code === code);

  return (
    <aside aria-label="Help lines" className={`print:hidden ${className}`}>
      <div role="status" aria-live="polite">
        {concern && (
          <div className="rounded-t-2xl border border-b-0 border-flame-500/60 bg-flame-50 p-4 md:p-5">
            <p className="font-serif text-xl leading-snug text-ink-900">
              {concern === "life" ? "Please don't carry this on your own." : "What is happening to you matters."}
            </p>
            <p className="mt-2 text-sm leading-relaxed text-ink-800">
              {concern === "life"
                ? "Keep praying, and please also talk to a person today: someone you trust, or one of the people below. They talk with people about exactly this."
                : "If someone is hurting you, it isn't your fault. You can keep praying and still ask for help. The people below can help you think through what to do next."}
            </p>
          </div>
        )}
      </div>
      <details
        open={open}
        onToggle={(e) => setOpen((e.currentTarget as HTMLDetailsElement).open)}
        className={`border border-ink-200 bg-card px-4 py-3 text-sm md:px-5 ${concern ? "rounded-b-2xl" : "rounded-2xl"}`}
      >
        <summary className="cursor-pointer font-medium text-ink-900">
          {concern ? "People you can reach now" : "Need to talk to someone, or not safe right now?"}
        </summary>
        <div className="pb-2 pt-3">
          <label htmlFor={selectId} className="text-xs text-ink-600">
            Where are you?
          </label>
          <select id={selectId} value={code} onChange={(e) => setCode(e.target.value)} className="input mt-1 text-base">
            <option value="">Somewhere else</option>
            {HELP.map((c) => (
              <option key={c.code} value={c.code}>
                {c.name}
              </option>
            ))}
          </select>
          {country ? (
            <>
              <p className="mt-4 leading-relaxed text-ink-800">
                In danger right now? Call{" "}
                <a href={`tel:${country.emergency.dial}`} className="link-underline font-medium text-flame-700">
                  {country.emergency.number}
                </a>
                .
              </p>
              <ul className="mt-3 divide-y divide-ink-200">
                {country.lines.map((l) => (
                  <li key={l.name} className="py-3">
                    <div className="text-ink-900">{l.name}</div>
                    <div className="text-xs leading-relaxed text-ink-600">{l.about}</div>
                    <div className="mt-1">
                      {l.dial ? (
                        <a href={`tel:${l.dial}`} className="link-underline text-base font-medium text-flame-700">
                          {l.number}
                        </a>
                      ) : (
                        <span className="text-base font-medium text-ink-900">{l.number}</span>
                      )}
                      {l.also && <span className="text-ink-700"> {l.also}</span>}
                      {l.hours && <span className="block text-xs text-ink-500">{l.hours}</span>}
                    </div>
                  </li>
                ))}
              </ul>
              <p className="mt-2 text-xs leading-relaxed text-ink-600">
                More, and other countries:{" "}
                <a href={FIND_A_HELPLINE} target="_blank" rel="noopener noreferrer" className="link-underline text-flame-700">
                  findahelpline.com
                </a>
                .
              </p>
            </>
          ) : (
            <p className="mt-4 leading-relaxed text-ink-800">
              In danger right now? Call your local emergency number. For a help line where you live, go to{" "}
              <a href={FIND_A_HELPLINE} target="_blank" rel="noopener noreferrer" className="link-underline font-medium text-flame-700">
                findahelpline.com
              </a>
              .
            </p>
          )}
          <p className="mt-3 text-xs leading-relaxed text-ink-500">
            Each service has its own rules about privacy, and you can ask about them when you call. A call may show in this
            phone&apos;s history. {concern && "This opened because of words on this page. The check happens on this device, and we aren't told."}
          </p>
        </div>
      </details>
    </aside>
  );
}
