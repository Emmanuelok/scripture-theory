"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useProfile } from "@/lib/profile";
import { slotKey } from "@/lib/slots";
import type { ReadingPlan } from "@/data/readings";
import { Icon } from "@/components/bible/icons";
import { Glyph } from "@/components/ui/Glyph";
import { PageHero } from "@/components/ui/Tile";
import { Page } from "@/components/ui/kit";

const PROGRESS_BASE = "scripture-theory-progress";
const PREVIEW_DELAY_MS = 450;

export default function PlanCertificate({ plan }: { plan: ReadingPlan }) {
  const { profile } = useProfile();
  const [daysDone, setDaysDone] = useState<number[]>([]);
  const [mounted, setMounted] = useState(false);

  // Read progress from per-slot localStorage (same store used by /read)
  useEffect(() => {
    if (typeof window === "undefined") return;
    setMounted(true);
    try {
      const raw = window.localStorage.getItem(slotKey(PROGRESS_BASE));
      if (raw) {
        const parsed = JSON.parse(raw) as Record<string, number[]>;
        setDaysDone(parsed[plan.id] ?? []);
      }
    } catch {}
  }, [plan.id]);

  const isComplete = daysDone.length >= plan.totalDays;
  const certifiedName = (profile.course?.certifiedName ?? profile.name ?? "").trim();
  const [name, setName] = useState<string>(certifiedName);
  useEffect(() => {
    if (mounted && certifiedName && !name) setName(certifiedName);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mounted, certifiedName]);

  const safeName = name.replace(/[<>]/g, "").slice(0, 60).trim();
  // The preview is an image rendered on the server; wait for a pause in typing
  // before asking for a new one.
  const [previewName, setPreviewName] = useState(safeName);
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    const t = window.setTimeout(() => setPreviewName(safeName), PREVIEW_DELAY_MS);
    return () => window.clearTimeout(t);
  }, [safeName]);

  const urlFor = (n: string) => {
    const params = new URLSearchParams();
    if (n) params.set("name", n);
    return `/api/plan-cert/${plan.id}${params.toString() ? `?${params.toString()}` : ""}`;
  };
  const previewUrl = urlFor(previewName);
  const certUrl = urlFor(safeName);
  const percent = Math.round((Math.min(daysDone.length, plan.totalDays) / plan.totalDays) * 100);

  return (
    <Page width="narrow">
      <PageHero
        eyebrow={`Reading plan · ${plan.totalDays} days`}
        title={isComplete ? "You walked the whole plan." : "You're almost there."}
        intro={
          isComplete
            ? `You finished ${plan.name}. Here is your certificate to print, save or give to someone who walked it with you.`
            : `You've read ${daysDone.length} of ${plan.totalDays} days of ${plan.name}. The certificate is yours when you finish, but you can preview it now.`
        }
      />

      {mounted && !isComplete && (
        <div className="card mt-8 flex flex-wrap items-center gap-x-5 gap-y-3 p-4 md:p-5">
          <div className="min-w-[12rem] flex-1">
            <div className="tabular text-sm text-ink-700">
              {daysDone.length} of {plan.totalDays} days read
            </div>
            <div
              className="mt-2 h-2 overflow-hidden rounded-full bg-ink-100"
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={plan.totalDays}
              aria-valuenow={daysDone.length}
              aria-label={`${plan.name} progress`}
            >
              <div className="h-full rounded-full bg-flame-500" style={{ width: `${percent}%` }} />
            </div>
          </div>
          <Link href={`/read?plan=${plan.id}`} className="btn btn-primary min-h-[2.75rem]">
            Continue the plan
          </Link>
        </div>
      )}

      {/* Preview */}
      <div className="card-subtle mt-6 p-3 md:p-4">
        <div
          className={`relative aspect-[1600/1100] w-full overflow-hidden rounded-2xl bg-ink-100 ${
            loaded && previewName === safeName ? "" : "skeleton"
          }`}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            key={previewUrl}
            src={previewUrl}
            alt={`${plan.name} certificate preview`}
            onLoad={() => setLoaded(true)}
            onError={() => setLoaded(true)}
            className="absolute inset-0 h-full w-full object-cover"
          />
        </div>
      </div>

      {/* Name field */}
      <div className="card mt-6 p-5">
        <label
          htmlFor="cert-name"
          className="block text-[11px] font-medium uppercase tracking-[0.16em] text-ink-600"
        >
          Your name (written on the certificate)
        </label>
        <input
          id="cert-name"
          type="text"
          value={name}
          onChange={(e) => {
            setLoaded(false);
            setName(e.target.value);
          }}
          placeholder="e.g. Anna O."
          maxLength={60}
          autoComplete="name"
          className="input mt-2 text-[16px]"
        />
        <p className="mt-2 text-xs text-ink-500">
          We use your name only to draw the certificate. Leave it blank for a generic certificate, and the preview updates as you type.
        </p>
      </div>

      {/* Actions */}
      <div className="mt-6 flex flex-wrap gap-2">
        <a href={certUrl} download={`${plan.id}-certificate.png`} className="btn btn-primary min-h-[2.75rem]">
          <Glyph id="download" size={16} />
          Download PNG
        </a>
        <a
          href={certUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn-outline min-h-[2.75rem]"
        >
          Open full size
          <Icon id="expand" size={15} />
        </a>
      </div>

      {!isComplete && mounted && (
        <p className="mt-6 text-center text-xs text-ink-500">
          You can preview and download the certificate at any time, though it means most once you&apos;ve
          actually walked all {plan.totalDays} days.
        </p>
      )}
    </Page>
  );
}
