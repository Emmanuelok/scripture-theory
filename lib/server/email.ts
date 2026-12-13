import "server-only";
import { fetchWithTimeout } from "@/lib/fetch-timeout";

/**
 * Outgoing email through Resend's HTTPS API. Railway blocks outbound SMTP on
 * its Hobby plan, so mail goes out over HTTPS instead.
 *
 * Needs RESEND_API_KEY and a sender (EMAIL_FROM, or INTAKE_FROM as a
 * fallback) on a domain verified in Resend.
 */

export function emailFrom(): string | null {
  return (process.env.EMAIL_FROM || process.env.INTAKE_FROM || "").trim() || null;
}

export function emailConfigured(): boolean {
  return Boolean(process.env.RESEND_API_KEY && emailFrom());
}

export type Email = { to: string; subject: string; text: string; html?: string };

export async function sendEmail(mail: Email): Promise<{ ok: boolean; error?: string }> {
  const apiKey = process.env.RESEND_API_KEY;
  const from = emailFrom();
  if (!apiKey || !from) return { ok: false, error: "Email isn't set up yet." };
  try {
    const res = await fetchWithTimeout("https://api.resend.com/emails", {
      method: "POST",
      timeoutMs: 10_000,
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from, to: [mail.to], subject: mail.subject, text: mail.text, html: mail.html }),
    });
    if (!res.ok) {
      console.error("[email] Resend returned", res.status);
      return { ok: false, error: "We couldn't send the email. Please try again in a minute." };
    }
    return { ok: true };
  } catch (err) {
    console.error("[email] send failed:", err instanceof Error ? err.message : err);
    return { ok: false, error: "We couldn't send the email. Please try again in a minute." };
  }
}

const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

/** A plain, readable email: one short message and one button. */
export function simpleEmailHtml(opts: { heading: string; paragraphs: string[]; buttonLabel?: string; buttonUrl?: string; footer?: string }): string {
  const p = opts.paragraphs
    .map((t) => `<p style="margin:0 0 16px;font-size:16px;line-height:1.6;color:#2b2a27">${esc(t)}</p>`)
    .join("");
  const button =
    opts.buttonUrl && opts.buttonLabel
      ? `<p style="margin:24px 0"><a href="${esc(opts.buttonUrl)}" style="display:inline-block;background:#1f3a5f;color:#ffffff;text-decoration:none;padding:12px 20px;border-radius:8px;font-size:16px">${esc(opts.buttonLabel)}</a></p>`
      : "";
  const footer = opts.footer
    ? `<p style="margin:32px 0 0;font-size:13px;line-height:1.5;color:#6b6860">${esc(opts.footer)}</p>`
    : "";
  return `<!doctype html><html><body style="margin:0;padding:24px;background:#faf8f3;font-family:Georgia,'Times New Roman',serif"><div style="max-width:520px;margin:0 auto;background:#ffffff;border-radius:12px;padding:32px"><h1 style="margin:0 0 20px;font-size:22px;font-weight:normal;color:#1c1b19">${esc(opts.heading)}</h1>${p}${button}${footer}</div></body></html>`;
}
