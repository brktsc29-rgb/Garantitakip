/**
 * Garanti Takip Service Worker.
 *
 * Güvenlik kuralları:
 *  - /api/* istekleri ASLA cache'lenmez (kullanıcı verisi, oturum durumu).
 *  - Supabase Storage'dan gelen imzalı belge görselleri ASLA cache'lenmez
 *    (spec §27 "Hassas belge görsellerini kontrolsüz şekilde uzun süreli
 *    cache'leme"). Yalnızca aynı origin'deki statik varlıklar (ikon,
 *    manifest, offline sayfası) cache'lenir.
 */
const CACHE_NAME = "garanti-takip-static-v1";
const OFFLINE_URL = "/offline.html";
const PRECACHE_URLS = ["/offline.html", "/manifest.webmanifest", "/icons/icon.svg", "/icons/icon-192.png", "/icons/icon-512.png"];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(PRECACHE_URLS)).then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  );
});

function isSameOrigin(url) {
  return new URL(url).origin === self.location.origin;
}

self.addEventListener("fetch", (event) => {
  const { request } = event;

  if (request.method !== "GET") return;
  if (!isSameOrigin(request.url)) return; // Supabase Storage / API dış origin istekleri dokunulmaz
  if (new URL(request.url).pathname.startsWith("/api/")) return; // Kullanıcı verisi asla cache'lenmez

  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request).catch(() => caches.match(OFFLINE_URL).then((res) => res ?? Response.error())),
    );
    return;
  }

  if (PRECACHE_URLS.some((path) => request.url.endsWith(path))) {
    event.respondWith(caches.match(request).then((cached) => cached ?? fetch(request)));
  }
});
