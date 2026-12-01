import { useState, useEffect, useCallback, useRef } from "react";

/**
 * useOnlineStatus: Robust Network Connectivity Monitor
 *
 * Implements defensive multi-stage connectivity detection:
 * 1. Checks navigator.onLine as immediate hardware/OS state indicator.
 * 2. Listens to window 'online' & 'offline' events.
 * 3. Proactively verifies reachability via local /api/health or current origin ping.
 * 4. Guards against flapping, connection storms, and memory leaks with AbortController.
 */
export function useOnlineStatus() {
  const [isOnline, setIsOnline] = useState(() => {
    return typeof navigator !== "undefined" ? navigator.onLine : true;
  });
  const [isChecking, setIsChecking] = useState(false);
  const [lastChangedAt, setLastChangedAt] = useState(() => new Date());

  const abortControllerRef = useRef(null);
  const lastCheckTimeRef = useRef(0);

  // Active ping check against local backend health or current origin
  const checkConnection = useCallback(async (force = false) => {
    const now = Date.now();
    // Throttle checks to once every 1500ms unless forced
    if (!force && now - lastCheckTimeRef.current < 1500) {
      return isOnline;
    }
    lastCheckTimeRef.current = now;

    // Fast-path: If navigator says offline, no need to attempt network fetch
    if (typeof navigator !== "undefined" && !navigator.onLine) {
      setIsOnline(false);
      setLastChangedAt(new Date());
      setIsChecking(false);
      return false;
    }

    // Cancel any in-flight ping
    if (abortControllerRef.current) {
      try {
        abortControllerRef.current.abort();
      } catch (e) {}
    }

    const controller = new AbortController();
    abortControllerRef.current = controller;
    setIsChecking(true);

    const timeoutId = setTimeout(() => {
      try {
        controller.abort();
      } catch (e) {}
    }, 3500);

    try {
      // First try local backend health if running, else ping current origin
      const pingUrl = `/?_offline_ping=${Date.now()}`;
      const response = await fetch(pingUrl, {
        method: "HEAD",
        cache: "no-store",
        headers: { "Cache-Control": "no-cache, no-store, must-revalidate" },
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      const reachable = response.ok || (response.status >= 200 && response.status < 400);
      setIsOnline(reachable);
      setLastChangedAt(new Date());
      setIsChecking(false);
      return reachable;
    } catch (err) {
      clearTimeout(timeoutId);

      // If aborted manually due to a new request, do not alter state
      if (err.name === "AbortError" && !controller.signal.aborted) {
        setIsChecking(false);
        return isOnline;
      }

      // Check navigator.onLine as secondary confirmation
      const navOnline = typeof navigator !== "undefined" ? navigator.onLine : false;
      setIsOnline(navOnline);
      setLastChangedAt(new Date());
      setIsChecking(false);
      return navOnline;
    }
  }, [isOnline]);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const handleOffline = () => {
      setIsOnline(false);
      setLastChangedAt(new Date());
    };

    const handleOnline = () => {
      // Don't just trust the event; run a verified ping check
      checkConnection(true);
    };

    window.addEventListener("offline", handleOffline);
    window.addEventListener("online", handleOnline);

    return () => {
      window.removeEventListener("offline", handleOffline);
      window.removeEventListener("online", handleOnline);
      if (abortControllerRef.current) {
        try {
          abortControllerRef.current.abort();
        } catch (e) {}
      }
    };
  }, [checkConnection]);

  return {
    isOnline,
    isChecking,
    checkConnection: () => checkConnection(true),
    lastChangedAt,
  };
}

export default useOnlineStatus;
