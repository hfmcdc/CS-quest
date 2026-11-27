/* Quest MC service worker: tiny, dependency-free speed layer.
 *  - /_next/static/*  hashed, immutable          -> cache-first
 *  - other same-origin images/fonts              -> stale-while-revalidate
 *  - pages, API calls, Next.js RSC/prefetch      -> NEVER cached here. Every page request goes to the server,
 *    so the access gate (middleware) and a blocked account are enforced on every load, never bypassed by an offline copy. */
const VERSION = "qmc-v3";
const STATIC = `${VERSION}-static`;
const MAX_STATIC = 120;

self.addEventListener("install", (e) => { e.waitUntil(self.skipWaiting()); });
self.addEventListener("activate", (e) => {
  // Drops every older cache, including the v2 page cache that held offline copies of the app.
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => !k.startsWith(VERSION)).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

async function trim(name, max) {
  const cache = await caches.open(name);
  const keys = await cache.keys();
  for (let i = 0; i < keys.length - max; i++) await cache.delete(keys[i]);
}

async function cacheFirst(req) {
  const cache = await caches.open(STATIC);
  const hit = await cache.match(req);
  if (hit) return hit;
  const res = await fetch(req);
  if (res.ok) { cache.put(req, res.clone()); trim(STATIC, MAX_STATIC); }
  return res;
}

async function staleWhileRevalidate(req) {
  const cache = await caches.open(STATIC);
  const hit = await cache.match(req);
  const net = fetch(req).then((res) => { if (res.ok) cache.put(req, res.clone()); return res; }).catch(() => hit);
  return hit || net;
}

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith("/api/") || url.pathname.startsWith("/auth/")) return;
  if (req.headers.get("RSC") || url.searchParams.has("_rsc")) return;
  if (url.pathname.startsWith("/_next/static/")) return e.respondWith(cacheFirst(req));
  if (/\.(?:woff2?|png|jpe?g|svg|ico|webp|avif)$/i.test(url.pathname)) return e.respondWith(staleWhileRevalidate(req));
});
