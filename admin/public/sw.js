/**
 * Service Worker: Admin Panel
 * Cache Scope: http://localhost:5174/
 */
const CACHE_NAME = "cms-admin-v1";
const SCOPE_PATH = new URL("./", self.location).pathname;
const OFFLINE_URL = `${SCOPE_PATH}offline.html`;

const PRECACHE_ASSETS = [
  SCOPE_PATH,
  OFFLINE_URL,
];

// Install: Pre-cache app shell and standalone offline page
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(PRECACHE_ASSETS).catch((err) => {
        console.warn("[SW-Admin] Pre-cache warning:", err);
      });
    }).then(() => self.skipWaiting())
  );
});

// Activate: Purge older cache generations and claim clients immediately
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.map((key) => {
          if (key !== CACHE_NAME) {
            return caches.delete(key);
          }
        })
      );
    }).then(() => self.clients.claim())
  );
});

// Fetch: Defensive multi-tiered caching & offline routing
self.addEventListener("fetch", (event) => {
  const request = event.request;
  const url = new URL(request.url);

  // Only intercept GET requests
  if (request.method !== "GET") return;

  // Bypass all Vite dev server internals, hot-reloading, and dependency optimization requests
  if (
    url.pathname.includes("@vite") ||
    url.pathname.includes("@fs") ||
    url.pathname.includes("@id") ||
    url.pathname.includes("/node_modules/") ||
    url.pathname.includes(".vite") ||
    url.searchParams.has("v") ||
    url.searchParams.has("t") ||
    url.searchParams.has("import")
  ) {
    return;
  }

  // Bypass and do NOT cache sensitive backend APIs
  if (url.pathname.startsWith("/api/")) {
    event.respondWith(
      fetch(request).catch(() => {
        return new Response(
          JSON.stringify({
            success: false,
            offline: true,
            message: "Network connection unavailable",
          }),
          {
            status: 503,
            headers: { "Content-Type": "application/json" },
          }
        );
      })
    );
    return;
  }

  // 1. Navigation Requests (HTML document loading / reload)
  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then((networkResponse) => {
          if (networkResponse && networkResponse.status === 200) {
            const clone1 = networkResponse.clone();
            const clone2 = networkResponse.clone();
            caches.open(CACHE_NAME).then((cache) => {
              cache.put(request, clone1);
              cache.put(SCOPE_PATH, clone2);
            }).catch(() => {});
          }
          return networkResponse;
        })
        .catch(async () => {
          // A. Try cached page for current URL
          const cachedMatch = await caches.match(request);
          if (cachedMatch) return cachedMatch;

          // B. Try cached SPA App Shell (scope root)
          const rootMatch = await caches.match(SCOPE_PATH);
          if (rootMatch) return rootMatch;

          // C. Return pre-cached standalone Apollo 8 offline.html
          const offlineFallback = await caches.match(OFFLINE_URL);
          if (offlineFallback) return offlineFallback;

          return new Response("Offline", { status: 503, statusText: "Offline" });
        })
    );
    return;
  }

  // 2. Static Assets (Scripts, Styles, Fonts, Images)
  const isStaticAsset =
    url.pathname.startsWith("/assets/") ||
    url.pathname.startsWith("/audio/") ||
    url.pathname.endsWith(".js") ||
    url.pathname.endsWith(".css") ||
    url.pathname.endsWith(".woff2") ||
    url.pathname.endsWith(".woff") ||
    url.pathname.endsWith(".ttf") ||
    url.pathname.endsWith(".svg") ||
    url.pathname.endsWith(".png") ||
    url.pathname.endsWith(".webp") ||
    url.pathname.endsWith(".jpg") ||
    url.pathname.endsWith(".wav") ||
    url.pathname.endsWith(".mp3") ||
    url.pathname.endsWith(".ogg");

  if (isStaticAsset) {
    event.respondWith(
      caches.match(request).then((cachedResponse) => {
        const fetchPromise = fetch(request)
          .then((networkResponse) => {
            if (networkResponse && networkResponse.status === 200) {
              const clone = networkResponse.clone();
              caches.open(CACHE_NAME).then((cache) => cache.put(request, clone));
            }
            return networkResponse;
          })
          .catch(() => {
            return cachedResponse || new Response("", { status: 404, statusText: "Not Found Offline" });
          });

        return cachedResponse || fetchPromise;
      })
    );
    return;
  }

  // 3. Default fallback for other GET requests
  event.respondWith(
    caches.match(request).then((cached) => {
      return cached || fetch(request).catch(() => caches.match(OFFLINE_URL));
    })
  );
});
