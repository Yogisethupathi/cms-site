/**
 * Reusable Service Worker Registration Helper
 * Safe, scoped registration with automatic lifecycle tracking.
 */
export function registerServiceWorker(swPath = "/sw.js", scope = "/") {
  if (typeof window === "undefined" || !("serviceWorker" in navigator)) {
    return;
  }

  // In development mode, bypass SW and clean up any registered service workers or stale caches
  // to avoid Vite HMR breakage and 504 Outdated Optimize Dep collisions.
  if (import.meta.env.DEV) {
    navigator.serviceWorker.getRegistrations().then((registrations) => {
      for (const registration of registrations) {
        registration.unregister().catch(() => {});
      }
    }).catch(() => {});
    if ("caches" in window) {
      caches.keys().then((names) => {
        for (const name of names) {
          caches.delete(name).catch(() => {});
        }
      }).catch(() => {});
    }
    return;
  }

  const register = () => {
    navigator.serviceWorker
      .register(swPath, { scope })
      .then((registration) => {
        registration.addEventListener("updatefound", () => {
          const installingWorker = registration.installing;
          if (installingWorker) {
            installingWorker.addEventListener("statechange", () => {
              if (
                installingWorker.state === "installed" &&
                navigator.serviceWorker.controller
              ) {
                console.log("[PWA-Offline] Application shell cached for offline resilience.");
              }
            });
          }
        });
      })
      .catch((error) => {
        console.warn("[PWA-Offline] Service worker registration error:", error);
      });
  };

  if (document.readyState === "complete") {
    register();
  } else {
    window.addEventListener("load", register);
  }
}

export default registerServiceWorker;
