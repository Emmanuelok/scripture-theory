"use client";

import { useState } from "react";
import { copyText } from "@/components/library/CopyLinkButton";
import { Card, TickBox } from "@/components/account/ui";

/**
 * Shows a new recovery key, the only time it can be shown: the server keeps a
 * hash of something made from it, and this page keeps nothing once it closes.
 */
export default function RecoveryKeyCard({ recoveryKey, title, note, onDone }: { recoveryKey: string; title: string; note?: string; onDone: () => void }) {
  const [saved, setSaved] = useState(false);
  const [copied, setCopied] = useState(false);
  return (
    <Card>
      <h2 className="font-serif text-2xl text-ink-900">{title}</h2>
      <p className="mt-2 text-sm leading-relaxed text-ink-700">
        This is your recovery key. If you forget your passphrase, it is the only way back into your account, because we
        have no email address for you. We can&apos;t show it again, and we don&apos;t keep it.
      </p>
      <p
        className="mt-5 select-all break-words rounded-2xl border border-ink-300 bg-card-subtle p-4 text-center font-mono text-xl leading-loose tracking-wider text-ink-900"
        aria-label={`Recovery key: ${Array.from(recoveryKey.replace(/-/g, "")).join(" ")}`}
      >
        {recoveryKey}
      </p>
      <ul className="mt-4 space-y-1.5 text-sm leading-relaxed text-ink-700">
        <li>Write it on paper and keep it somewhere safe, away from this phone or computer.</li>
        <li>Anyone who has it and knows your name here can open your account, so don&apos;t send it to anyone. We&apos;ll never ask you for it.</li>
        <li>If it would be dangerous for someone to find it, keep it where they won&apos;t look, and don&apos;t write what it&apos;s for.</li>
      </ul>
      {note && <p className="mt-4 text-sm leading-relaxed text-ink-800">{note}</p>}
      <div className="mt-5">
        <button
          type="button"
          onClick={async () => setCopied(await copyText(recoveryKey))}
          className="btn btn-outline btn-sm min-h-[40px]"
        >
          {copied ? "Copied" : "Copy it"}
        </button>
      </div>
      <div className="mt-5">
        <TickBox checked={saved} onChange={setSaved}>
          I&apos;ve written down my recovery key.
        </TickBox>
      </div>
      <button type="button" disabled={!saved} onClick={onDone} className="btn btn-primary mt-4 disabled:opacity-50">
        Go to my account
      </button>
    </Card>
  );
}
