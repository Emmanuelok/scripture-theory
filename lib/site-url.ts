/**
 * The site's public address, for canonical URLs, sitemaps, feeds and share
 * links. Set NEXT_PUBLIC_SITE_URL once a custom domain is live. On Railway,
 * the service's generated domain is used until then.
 */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.RAILWAY_PUBLIC_DOMAIN ? `https://${process.env.RAILWAY_PUBLIC_DOMAIN}` : "http://localhost:3000")
).replace(/\/$/, "");
