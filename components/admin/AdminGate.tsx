"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth";
import { isAdminAction } from "@/lib/server/actions/first-batch";
import { isModeratorAction } from "@/lib/server/actions/safety";

/**
 * Shows its children only to admins, or to admins and moderators. The check
 * runs on the server (public.is_admin(), public.is_moderator()), and every
 * action checks again in the database, so this gate is about a clear page,
 * not security.
 */
export default function AdminGate({ children, moderators = false }: { children: React.ReactNode; moderators?: boolean }) {
  const { configured, ready, user } = useAuth();
  const [allowed, setAllowed] = useState<boolean | null>(null);
  const userId = user?.id;

  useEffect(() => {
    if (!ready || !userId) return;
    let cancelled = false;
    (moderators ? isModeratorAction() : isAdminAction())
      .then((ok) => !cancelled && setAllowed(ok))
      .catch(() => !cancelled && setAllowed(false));
    return () => {
      cancelled = true;
    };
  }, [ready, userId, moderators]);

  if (!configured) {
    return <Notice title="Accounts aren't switched on yet">Admin tools appear once the database and sign-in are set up.</Notice>;
  }
  if (!ready || (user && allowed === null)) return <Notice title="Checking your access…" />;
  if (!user) {
    return (
      <Notice title="Please sign in">
        These pages are for the people who look after this site. <Link href="/account" className="underline">Sign in</Link> first.
      </Notice>
    );
  }
  if (!allowed) {
    return (
      <Notice title="This page is for the people who look after this site">
        You&apos;re signed in as {user.label}, which doesn&apos;t have {moderators ? "a moderator's or an administrator's" : "an administrator's"} role.
      </Notice>
    );
  }
  return <>{children}</>;
}

function Notice({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className="card p-6 md:p-8">
      <h2 className="font-serif text-2xl text-ink-900">{title}</h2>
      {children && <p className="mt-2 text-sm leading-relaxed text-ink-700">{children}</p>}
    </div>
  );
}
