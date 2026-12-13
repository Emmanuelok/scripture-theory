"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth";
import { isAdminAction } from "@/lib/server/actions/first-batch";

/**
 * Shows its children only to admins. The check runs on the server against
 * the admin allowlist (public.is_admin()), and every admin action checks
 * again in the database, so this gate is about a clear page, not security.
 */
export default function AdminGate({ children }: { children: React.ReactNode }) {
  const { configured, ready, user } = useAuth();
  const [admin, setAdmin] = useState<boolean | null>(null);

  useEffect(() => {
    if (!ready || !user) return;
    let cancelled = false;
    isAdminAction().then((ok) => !cancelled && setAdmin(ok)).catch(() => !cancelled && setAdmin(false));
    return () => {
      cancelled = true;
    };
  }, [ready, user]);

  if (!configured) {
    return <Notice title="Accounts aren't switched on yet">Admin tools appear once the database and sign-in are set up.</Notice>;
  }
  if (!ready || (user && admin === null)) return <Notice title="Checking your access…" />;
  if (!user) {
    return (
      <Notice title="Please sign in">
        Admin tools are for maintainers. <Link href="/account" className="underline">Sign in</Link> with an address on the admin list.
      </Notice>
    );
  }
  if (!admin) {
    return <Notice title="This page is for maintainers">You&apos;re signed in as {user.email}, which isn&apos;t on the admin list.</Notice>;
  }
  return <>{children}</>;
}

function Notice({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className="rounded-3xl border border-ink-200 bg-card p-6 md:p-8">
      <h2 className="font-serif text-2xl text-ink-900">{title}</h2>
      {children && <p className="mt-2 text-sm leading-relaxed text-ink-700">{children}</p>}
    </div>
  );
}
