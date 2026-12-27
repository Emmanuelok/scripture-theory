/**
 * The site's public address, for canonical URLs, sitemaps, feeds and share
 * links. Set NEXT_PUBLIC_SITE_URL once a custom domain is live. On Railway,
 * the service's generated domain is used until then.
 */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.RAILWAY_PUBLIC_DOMAIN ? `https://${process.env.RAILWAY_PUBLIC_DOMAIN}` : "http://localhost:3000")
).replace(/\/$/, "");

/** The address as people read it, for pictures and share text: "example.org". */
export const SITE_HOST = SITE_URL.replace(/^https?:\/\//, "");

/** How our server introduces itself to the free services it asks (OpenStreetMap, the news feeds). */
export const SERVICE_AGENT = `ScriptureID/1.0 (+${SITE_URL})`;
