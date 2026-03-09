const CACHE_NAME = "quiet-drift-v5";
const OFFLINE_ASSETS = [
  "/",
  "/manifest.webmanifest",
  "/icons/app-icon.svg",
  "/audio/rain.ogg",
  "/audio/waves.ogg",
  "/audio/wind.ogg",
  "/audio/forest.ogg",
  "/audio/fireplace.ogg",
  "/audio/white-noise.ogg",
  "/audio/cafe.ogg",
  "/audio/thunder.ogg",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(OFFLINE_ASSETS)),
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))),
    ),
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") {
    return;
  }

  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) {
    return;
  }

  // Always prefer network for HTML/navigation to avoid hydration mismatch from stale pages.
  if (event.request.mode === "navigate") {
    event.respondWith(
      fetch(event.request).catch(() => caches.match("/") || Response.error()),
    );
    return;
  }

  const isPrecachedAsset =
    OFFLINE_ASSETS.includes(url.pathname) || url.pathname.startsWith("/audio/");

  if (!isPrecachedAsset) {
    event.respondWith(fetch(event.request));
    return;
  }

  event.respondWith(
    caches.match(event.request).then((cached) => {
      if (cached) {
        return cached;
      }

      return fetch(event.request)
        .then((response) => {
          if (!response.ok) {
            return response;
          }

          const cloned = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, cloned));
          return response;
        })
        .catch(() => caches.match("/"));
    }),
  );
});
