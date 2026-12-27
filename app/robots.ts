import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site-url";

const BASE = SITE_URL;

export default function robots(): MetadataRoute.Robots {
  // A working copy of the site must never turn up in a search.
  if (process.env.SITE_COPY === "1") return { rules: [{ userAgent: "*", disallow: "/" }] };
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: [
          // Personal / device-local surfaces we deliberately do not index.
          // Anchor with $ so this blocks only /me — a bare "/me" prefix also
          // blocked /memory (which the sitemap promotes).
          "/me$",
          "/account",
          // Bookmarks and history live on the reader's device.
          "/saved",
          "/bible/my",
          "/api/",
          // Verse card images aren't pages.
          "/api/verse-card/",
          // Course exam / certificate stay private to the user.
          "/course/exam",
          "/course/certificate",
          // Admin surfaces — never indexed.
          "/admin/",
        ],
      },
    ],
    sitemap: `${BASE}/sitemap.xml`,
  };
}
