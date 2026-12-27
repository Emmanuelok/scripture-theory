"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Icon } from "@/components/bible/icons";
import Logo from "@/components/Logo";
import { mayAsk, saveVisits, useInstall, visitToday } from "@/lib/install";

const HOW = <>Tap <b className="font-semibold">Share</b> in Safari, then <b className="font-semibold">Add to Home Screen</b>.</>;

/** The one time it is offered: see lib/install.ts for when. */
export default function InstallPrompt() {
  const path = usePathname() ?? "/";
  const { way, install } = useInstall();
  const [show, setShow] = useState(false);
  useEffect(() => {
    setShow(false);
    const v = visitToday();
    if (!way || !mayAsk(v, path)) return;
    const t = window.setTimeout(() => { saveVisits({ ...v, asked: new Date().toISOString() }); setShow(true); }, 6000);
    return () => window.clearTimeout(t);
    // a page is counted once, when it opens
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [path]);
  if (!show || !way) return null;
  return (
    <aside aria-label="Keep ScriptureID on your home screen" className="install-once nave" data-theme="dark">
      <Logo size={48} title="" />
      <p className="min-w-0 flex-1 text-white">
        <span className="block font-display text-xl leading-tight">Keep it on your home screen</span>
        <span className="mt-0.5 block text-[15px] text-white/85">{way === "share" ? HOW : "It opens full screen, with or without a connection."}</span>
      </p>
      {way === "press" && <button type="button" className="btn btn-primary btn-sm min-h-[2.75rem]" onClick={() => { setShow(false); void install(); }}>Add it</button>}
      <button type="button" className="stage-btn" onClick={() => setShow(false)}><Icon id="close" size={20} /><span className="sr-only">Not now</span></button>
    </aside>
  );
}

/** Always there on /me, where nobody has to be interrupted. */
export function InstallCard() {
  const { way, install } = useInstall();
  if (!way) return null;
  return (
    <section className="card flex flex-wrap items-center gap-5 p-5 md:p-6">
      <Logo size={56} title="" />
      <div className="min-w-0 flex-1 basis-60">
        <h2 className="font-display text-2xl text-ink-900">On your home screen</h2>
        <p className="mt-1 text-ink-700">{way === "share" ? HOW : "It opens full screen, with or without a connection."}</p>
      </div>
      {way === "press" && <button type="button" className="btn btn-primary" onClick={() => void install()}>Add it</button>}
    </section>
  );
}
