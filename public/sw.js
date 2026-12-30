/* ANITO: Gabi ng Aswang — offline service worker.
 *
 * Strategy
 *  - App shell ("/", manifest, icons): precached on install, network-first for
 *    navigations with an offline fallback to the cached shell.
 *  - Hashed Next.js bundles + fonts (/_next/static/...): cache-first, kept in
 *    the runtime cache.
 *  - Art, audio and icons: cache-first from the asset cache. After activation
 *    the worker reads /precache-manifest.json and warms every listed file in
 *    the background so the whole game (all screens, heroes, bestiary cards,
 *    voices) works offline after one online visit.
 *  - Updates never swap silently: the page shows a "new version ready" notice
 *    and sends SKIP_WAITING when the player chooses to reload.
 */
const VERSION = "anito-v2";
const SHELL_CACHE = `${VERSION}-shell`;
const RUNTIME_CACHE = `${VERSION}-runtime`;
const ASSET_CACHE = `${VERSION}-assets`;
const ASSET_MARKER = "/__anito_asset_version__";

const CORE_SHELL = [
  "/",
  "/manifest.webmanifest",
  "/icons/icon-192.png",
  "/icons/icon-512.png",
  "/icons/maskable-512.png",
  "/icons/apple-touch-icon.png",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(SHELL_CACHE);
      await Promise.allSettled(
        CORE_SHELL.map((url) =>
          cache.add(new Request(url, { cache: "reload" })),
        ),
      );
    })(),
  );
});

async function warmAssets(force = false) {
  let manifest;
  try {
    const res = await fetch("/precache-manifest.json", { cache: "no-store" });
    if (!res.ok) return;
    manifest = await res.json();
  } catch {
    return;
  }
  if (!manifest || !Array.isArray(manifest.files)) return;
  const cache = await caches.open(ASSET_CACHE);
  const marker = await cache.match(ASSET_MARKER);
  const prev = marker ? await marker.text() : "";
  if (!force && prev === manifest.version) return;

  const queue = manifest.files.slice();
  const CONCURRENCY = 8;
  async function worker() {
    while (queue.length > 0) {
      const url = queue.shift();
      try {
        const existing = await cache.match(url);
        if (existing) continue;
        const res = await fetch(url);
        if (res && res.ok) await cache.put(url, res);
      } catch {
        /* a missing file must never break the rest of the warm-up */
      }
    }
  }
  await Promise.all(
    Array.from({ length: CONCURRENCY }, () => worker()),
  );
  try {
    await cache.put(ASSET_MARKER, new Response(manifest.version));
  } catch {
    /* ignore marker write issues */
  }
}

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      const keep = new Set([SHELL_CACHE, RUNTIME_CACHE, ASSET_CACHE]);
      await Promise.all(
        keys
          .filter((k) => k.startsWith("anito-") && !keep.has(k))
          .map((k) => caches.delete(k)),
      );
      await self.clients.claim();
    })(),
  );
  // Warm all art / audio in the background without blocking activation.
  event.waitUntil(warmAssets());
});

self.addEventListener("message", (event) => {
  const data = event.data || {};
  if (data.type === "SKIP_WAITING") {
    self.skipWaiting();
  } else if (data.type === "WARM_CACHE") {
    event.waitUntil(warmAssets(true));
  }
});

function isAssetPath(pathname) {
  return (
    pathname.startsWith("/art/") ||
    pathname.startsWith("/audio/") ||
    pathname.startsWith("/icons/")
  );
}

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  let url;
  try {
    url = new URL(req.url);
  } catch {
    return;
  }
  if (url.origin !== self.location.origin) return;
  // Never intercept the service worker itself or the precache list.
  if (url.pathname === "/sw.js" || url.pathname === "/precache-manifest.json") {
    return;
  }

  // Navigations: network-first, falling back to the cached app shell offline.
  if (req.mode === "navigate") {
    event.respondWith(
      (async () => {
        try {
          const fresh = await fetch(req);
          if (fresh && fresh.ok) {
            const cache = await caches.open(RUNTIME_CACHE);
            cache.put("/", fresh.clone()).catch(() => {});
          }
          return fresh;
        } catch {
          const shell =
            (await caches.match("/", { cacheName: SHELL_CACHE })) ||
            (await caches.match("/"));
          if (shell) return shell;
          return new Response(
            "<!doctype html><meta charset=utf-8><title>ANITO — Offline</title><body style=\"background:#04100d;color:#f4ead2;font-family:sans-serif;display:grid;place-items:center;height:100vh;margin:0\"><p>ANITO is not cached yet. Reconnect once to install the offline copy.</p></body>",
            { status: 503, headers: { "Content-Type": "text/html; charset=utf-8" } },
          );
        }
      })(),
    );
    return;
  }

  // Art, audio, icons: cache-first.
  if (isAssetPath(url.pathname)) {
    event.respondWith(
      (async () => {
        const cached =
          (await caches.match(req, { cacheName: ASSET_CACHE })) ||
          (await caches.match(req));
        if (cached) return cached;
        try {
          const res = await fetch(req);
          if (res && res.ok) {
            const cache = await caches.open(ASSET_CACHE);
            cache.put(req, res.clone()).catch(() => {});
          }
          return res;
        } catch {
          return new Response("", { status: 504 });
        }
      })(),
    );
    return;
  }

  // Build output (hashed JS/CSS/fonts): cache-first, fetched once then reused.
  if (url.pathname.startsWith("/_next/static/")) {
    event.respondWith(
      (async () => {
        const cached =
          (await caches.match(req, { cacheName: RUNTIME_CACHE })) ||
          (await caches.match(req));
        if (cached) return cached;
        const res = await fetch(req);
        if (res && res.ok) {
          const cache = await caches.open(RUNTIME_CACHE);
          cache.put(req, res.clone()).catch(() => {});
        }
        return res;
      })(),
    );
    return;
  }

  // Everything else same-origin (manifest, RSC payloads, etc.): network-first
  // with cache fallback.
  event.respondWith(
    (async () => {
      try {
        const res = await fetch(req);
        if (res && res.ok && url.pathname === "/manifest.webmanifest") {
          const cache = await caches.open(ASSET_CACHE);
          cache.put(req, res.clone()).catch(() => {});
        }
        return res;
      } catch {
        const cached = await caches.match(req);
        return cached || new Response("", { status: 504 });
      }
    })(),
  );
});
