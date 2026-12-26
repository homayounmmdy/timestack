const CACHE_NAME = "timestack-v2";

const ASSETS_TO_CACHE = [
  "./",
  "./index.html",
  "./styles.css",
  "./mobile.css",
  "./scripts.js",
  "./mobile.js",
  "./app.webmanifest",
  "./images/icons/android-chrome-192x192.png",
  "./images/icons/android-chrome-512x512.png",
  "./images/icons/maskable_icon.png",
  "./install.js",
  "./images/favicon.ico",
  "./images/icons/favicon-16x16.png",
  "./images/icons/favicon-32x32.png",
  "./images/icons/apple-touch-icon.png",
];

// Install → cache files
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(ASSETS_TO_CACHE);
    }),
  );
  self.skipWaiting();
});

// Activate → clean old caches
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys.map((key) => {
          if (key !== CACHE_NAME) {
            return caches.delete(key);
          }
        }),
      ),
    ),
  );
  self.clients.claim();
});

// Fetch → network first (so updates arrive), cache as offline fallback
self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  event.respondWith(
    fetch(event.request)
      .then((res) => {
        const copy = res.clone();
        caches.open(CACHE_NAME).then((c) => c.put(event.request, copy));
        return res;
      })
      .catch(() => caches.match(event.request).then((r) => r || caches.match("./index.html"))),
  );
});
