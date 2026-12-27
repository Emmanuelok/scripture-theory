// ScriptureID — service worker
//
// Offline support so the persecuted Church, the global south, and anyone on
// a spotty connection can still open today's chapter, the Daily Office,
// the Lord's Prayer, and their own data.
//
// Strategy:
//   - HTML navigations: network-first → cache → offline fallback
//   - Bible API: cache-first, revalidate in background — but only the text the
//     server marks as ours to keep (X-May-Keep: 1). A Bible read live under its
//     publisher's licence (the ESV) or with unsettled rights (BBE) is never stored.
//   - Audio API: cache-first, opaque-safe (so MP3 plays offline once heard)
//   - Static assets: cache-first
//   - Scripture search: network only (results are per-query — never cached)
//   - Books a reader chose to "keep offline": their own cache, which
//     survives version bumps and is consulted whenever the network fails
//   - Everything else (cross-origin, POST): pass through

const VERSION = "v6";
const CORE_CACHE = `st-core-${VERSION}`;
const PAGE_CACHE = `st-pages-${VERSION}`;
const BIBLE_CACHE = `st-bible-${VERSION}`;
const STATIC_CACHE = `st-static-${VERSION}`;
// Written by the page (lib/offline-books.ts), not by this worker. Unversioned
// on purpose: a reader's kept books must outlive a deploy.
const KEPT_CACHE = "st-kept-books";
// Small bookkeeping shared with the page (lib/verse-reminder.ts): the date
// the verse of the day was last shown. Unversioned for the same reason.
const META_CACHE = "st-meta";
const VERSE_SYNC_TAG = "st-verse-of-the-day";
const VERSE_LAST_SHOWN = "/__st/verse-last-shown";

// Pre-cache the routes most likely to be needed offline.
const CORE_URLS = [
  "/",
  "/today",
  "/bible",
  "/gospel",
  "/pray",
  "/hours",
  "/me",
  "/secret-place",
  "/explore",
  "/search",
  "/saved",
  "/grow",
  "/together",
  "/resources",
  "/practices",
  "/offline",
  "/icon.svg",
  "/icons/icon-192.png",
  "/manifest.webmanifest",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CORE_CACHE);
      // Pre-cache opportunistically — failures here must not block install.
      await Promise.allSettled(CORE_URLS.map((u) => cache.add(u)));
      await precacheAssets(cache).catch(() => {});
      await self.skipWaiting();
    })()
  );
});

// A page is only as good as the scripts and styles it names. Every page we keep
// is kept with its own, or it would open offline, or after an update, ask for a
// file that is gone, and fall over.
async function keepAssetsOf(res) {
  const html = await res.text();
  const names = new Set(html.match(/\/_next\/static\/[^"'\\\s)]+/g) || []);
  const statics = await caches.open(STATIC_CACHE);
  await Promise.allSettled(
    [...names].map(async (u) => {
      if (!(await statics.match(u))) await statics.add(u);
    })
  );
}
async function precacheAssets(core) {
  for (const u of CORE_URLS) {
    if (/\.\w+$/.test(u)) continue;
    const res = await core.match(u);
    if (res) await keepAssetsOf(res);
  }
}

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      const live = new Set([CORE_CACHE, PAGE_CACHE, BIBLE_CACHE, STATIC_CACHE, KEPT_CACHE, META_CACHE]);
      await Promise.all(keys.filter((k) => !live.has(k)).map((k) => caches.delete(k)));
      await self.clients.claim();
    })()
  );
});

function isNavigation(req) {
  return req.mode === "navigate" || (req.method === "GET" && req.headers.get("accept")?.includes("text/html"));
}

function isBibleSearch(url) {
  return url.pathname === "/api/bible/search";
}

function isBibleApi(url) {
  return url.pathname.startsWith("/api/bible/") && !isBibleSearch(url);
}

function isStaticAsset(url) {
  return (
    url.pathname.startsWith("/_next/static/") ||
    url.pathname.startsWith("/_next/image") ||
    url.pathname === "/icon.svg" ||
    url.pathname === "/manifest.webmanifest" ||
    url.pathname.endsWith(".svg") ||
    url.pathname.endsWith(".png") ||
    url.pathname.endsWith(".woff2") ||
    url.pathname.endsWith(".woff") ||
    url.pathname.endsWith(".ttf") ||
    url.pathname.endsWith(".css") ||
    url.pathname.endsWith(".js")
  );
}

async function networkFirst(req, cacheName) {
  const cache = await caches.open(cacheName);
  try {
    const fresh = await fetch(req);
    if (fresh && fresh.ok && req.method === "GET") {
      cache.put(req, fresh.clone()).catch(() => {});
      if (req.mode === "navigate") keepAssetsOf(fresh.clone()).catch(() => {});
    }
    return fresh;
  } catch {
    const cached = await cache.match(req);
    if (cached) return cached;
    // Any other cache: the pre-cached core routes, or a book kept offline.
    const anywhere = await caches.match(req);
    if (anywhere) return anywhere;
    // For navigations, fall back to /offline
    if (isNavigation(req)) {
      const offline = await cache.match("/offline") || await (await caches.open(CORE_CACHE)).match("/offline");
      if (offline) return offline;
    }
    return new Response("You're offline, and this page hasn't been saved on this device yet.", {
      status: 503,
      headers: { "Content-Type": "text/plain" },
    });
  }
}

// The newest few hundred answers: enough for whole books, not for ever.
const BIBLE_KEEP = 600;
async function trim(cache) {
  const keys = await cache.keys();
  await Promise.all(keys.slice(0, Math.max(0, keys.length - BIBLE_KEEP)).map((k) => cache.delete(k)));
}
function mayKeep(res) {
  return Boolean(res && res.ok && res.headers.get("X-May-Keep") === "1");
}
async function bibleFirst(req) {
  const cache = await caches.open(BIBLE_CACHE);
  const cached = await cache.match(req);
  const store = (res) => {
    if (mayKeep(res)) cache.put(req, res.clone()).then(() => trim(cache)).catch(() => {});
    return res;
  };
  if (cached) {
    fetch(req)
      .then((res) => (res && res.ok && !mayKeep(res) ? cache.delete(req) : store(res)))
      .catch(() => {});
    return cached;
  }
  try {
    return store(await fetch(req));
  } catch {
    const anywhere = await caches.match(req);
    if (anywhere) return anywhere;
    return new Response("You're offline.", { status: 503 });
  }
}

async function cacheFirst(req, cacheName) {
  const cache = await caches.open(cacheName);
  const cached = await cache.match(req);
  if (cached) {
    // Revalidate in the background (stale-while-revalidate)
    fetch(req)
      .then((r) => {
        if (r && r.ok) cache.put(req, r.clone()).catch(() => {});
      })
      .catch(() => {});
    return cached;
  }
  try {
    const fresh = await fetch(req);
    if (fresh && (fresh.ok || fresh.type === "opaque")) {
      cache.put(req, fresh.clone()).catch(() => {});
    }
    return fresh;
  } catch {
    // A kept book carries its own copy of the scripts and styles it needs.
    const anywhere = await caches.match(req);
    if (anywhere) return anywhere;
    return new Response("You're offline.", { status: 503 });
  }
}

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;

  const url = new URL(req.url);

  // Only handle same-origin requests
  if (url.origin !== self.location.origin) return;

  // Search results are per-query: let them go straight to the network so the
  // cache never fills with one entry per search. The page handles offline.
  if (isBibleSearch(url)) return;

  if (isBibleApi(url)) {
    event.respondWith(bibleFirst(req));
    return;
  }
  if (isStaticAsset(url)) {
    event.respondWith(cacheFirst(req, STATIC_CACHE));
    return;
  }
  if (isNavigation(req)) {
    event.respondWith(networkFirst(req, PAGE_CACHE));
    return;
  }
  // Default: try network, fall back to cache
  event.respondWith(networkFirst(req, PAGE_CACHE));
});

// Listen for an explicit "skip waiting" trigger from the page
self.addEventListener("message", (event) => {
  if (event.data === "skipWaiting") self.skipWaiting();
});

// ─── Verse of the day ─────────────────────────────────────────────
// Only registered when the reader turns the daily verse on (installed
// app, Chromium). The browser decides when to wake us, about once a day.
async function showVerseOfTheDay() {
  const res = await fetch("/api/verse-of-the-day", { cache: "no-store" });
  if (!res.ok) return;
  const v = await res.json();
  const meta = await caches.open(META_CACHE);
  const last = await meta.match(VERSE_LAST_SHOWN);
  if (last && (await last.text()) === v.date) return;
  await self.registration.showNotification(`Verse of the day · ${v.ref}`, {
    body: v.text,
    tag: VERSE_SYNC_TAG,
    icon: "/icons/icon-192.png",
    data: { url: v.url },
  });
  await meta.put(VERSE_LAST_SHOWN, new Response(v.date));
}

self.addEventListener("periodicsync", (event) => {
  if (event.tag === VERSE_SYNC_TAG) event.waitUntil(showVerseOfTheDay().catch(() => {}));
});

// Tapping any of our notifications opens the page it points to, reusing
// an open window when there is one.
self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const raw = event.notification.data && event.notification.data.url;
  const target = new URL(typeof raw === "string" ? raw : "/today", self.location.origin);
  if (target.origin !== self.location.origin) return;
  event.waitUntil(
    (async () => {
      const windows = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
      const open = windows.find((c) => "focus" in c);
      if (open) {
        await open.focus();
        // navigate() only works on windows this worker controls.
        const moved = "navigate" in open ? await open.navigate(target.href).catch(() => null) : null;
        if (moved) return;
      }
      await self.clients.openWindow(target.href);
    })()
  );
});
