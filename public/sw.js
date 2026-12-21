// Rap Gospel service worker: fast repeat visits and offline reading of the public site.
// - Build assets, fonts, logos: cache first (file names are versioned by Next).
// - Images (covers, artist photos): cache first, capped.
// - Public catalogue API (hub): stale-while-revalidate, so pages show instantly and refresh in the background.
// - Pages: network first with a short timeout, cached copy when offline.
// Never cached: non-GET requests, signed-in API routes, Next API routes (auth).
const VERSION = "rg-v1";
const STATIC = `${VERSION}-static`;
const IMAGES = `${VERSION}-images`;
const API = `${VERSION}-api`;
const PAGES = `${VERSION}-pages`;
const MAX_IMAGES = 300;
const PAGE_TIMEOUT_MS = 3500;
const PRIVATE_API = /^\/api\/v1\/(dashboard|me|auth|cart|purchases|checkout|player|sales|conversations|account)/;

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(PAGES).then((cache) => cache.add("/")).catch(() => undefined));
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((key) => !key.startsWith(VERSION)).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  );
});

async function cacheFirst(request, cacheName, maxEntries) {
  const cache = await caches.open(cacheName);
  const hit = await cache.match(request);
  if (hit) return hit;
  const response = await fetch(request);
  if (response.ok || response.type === "opaque") {
    await cache.put(request, response.clone());
    if (maxEntries) {
      const keys = await cache.keys();
      if (keys.length > maxEntries) await Promise.all(keys.slice(0, keys.length - maxEntries).map((key) => cache.delete(key)));
    }
  }
  return response;
}

async function staleWhileRevalidate(event, cacheName) {
  const cache = await caches.open(cacheName);
  const hit = await cache.match(event.request);
  const refresh = fetch(event.request)
    .then(async (response) => {
      if (response.ok) await cache.put(event.request, response.clone());
      return response;
    })
    .catch(() => hit);
  if (hit) {
    event.waitUntil(refresh);
    return hit;
  }
  return refresh.then((response) => response || Response.error());
}

async function networkFirst(request, cacheName) {
  const cache = await caches.open(cacheName);
  try {
    const response = await Promise.race([
      fetch(request),
      new Promise((_, reject) => setTimeout(() => reject(new Error("timeout")), PAGE_TIMEOUT_MS)),
    ]);
    if (response.ok) await cache.put(request, response.clone());
    return response;
  } catch {
    const hit = await cache.match(request);
    if (hit) return hit;
    if (request.mode === "navigate") {
      const home = await cache.match("/");
      if (home) return home;
    }
    return Response.error();
  }
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  if (request.destination === "audio" || request.destination === "video") return; // players read by pieces: the cache cannot hold those
  const url = new URL(request.url);
  const sameOrigin = url.origin === self.location.origin;

  if (sameOrigin && (url.pathname.startsWith("/_next/static/") || url.pathname.startsWith("/brand/") || url.pathname.startsWith("/logo/"))) {
    event.respondWith(cacheFirst(request, STATIC));
    return;
  }

  if (request.destination === "image" || url.hostname === "i.scdn.co" || url.pathname.startsWith("/_next/image")) {
    event.respondWith(cacheFirst(request, IMAGES, MAX_IMAGES));
    return;
  }

  if (!sameOrigin && url.pathname.startsWith("/api/v1/") && !PRIVATE_API.test(url.pathname)) {
    event.respondWith(staleWhileRevalidate(event, API));
    return;
  }

  if (sameOrigin && !url.pathname.startsWith("/api/")) {
    event.respondWith(networkFirst(request, PAGES));
  }
});
