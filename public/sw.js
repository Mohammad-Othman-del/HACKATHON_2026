// Service worker: makes the app open and play stories without internet.
const CACHE = "ocs-v2";
const MEDIA_CACHE = "ocs-media";
const CACHEABLE_HOSTS = new Set(["fonts.googleapis.com", "fonts.gstatic.com"]);

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE);
      await cache.addAll(["/", "/manifest.webmanifest", "/icon.svg"]);
      // find the built JS/CSS files named in index.html and save them too
      const html = await (await fetch("/")).text();
      const assets = [...html.matchAll(/(?:src|href)="(\/assets\/[^"]+)"/g)].map((m) => m[1]);
      await cache.addAll(assets);
      self.skipWaiting();
    })()
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keep = [CACHE, MEDIA_CACHE];
      for (const key of await caches.keys()) if (!keep.includes(key)) await caches.delete(key);
      await self.clients.claim();
    })()
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  const url = new URL(req.url);
  if (req.method !== "GET" || url.pathname.startsWith("/api/")) return;

  // Skip third-party map tiles and routing requests so cache storage stays bounded
  const isSameOrigin = url.origin === self.location.origin;
  if (!isSameOrigin && !CACHEABLE_HOSTS.has(url.hostname)) return;

  // Page loads (including a scanned QR link): try the network, fall back to the saved app
  if (req.mode === "navigate") {
    event.respondWith(fetch(req).catch(() => caches.match("/")));
    return;
  }

  // Same-origin media and app assets: serve cached copy immediately, refresh in background
  event.respondWith(
    (async () => {
      const mediaHit = await caches.open(MEDIA_CACHE).then((c) => c.match(req));
      if (mediaHit) return mediaHit;

      const cached = await caches.match(req);
      const refresh = fetch(req)
        .then(async (res) => {
          if (res.ok || res.type === "opaque") {
            const cache = await caches.open(CACHE);
            cache.put(req, res.clone());
          }
          return res;
        })
        .catch(() => cached);
      return cached || refresh;
    })()
  );
});
