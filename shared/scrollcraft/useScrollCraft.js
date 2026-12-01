import { useEffect, useCallback } from "react";
import { useSmoothScroll } from "./useSmoothScroll.js";

/**
 * useScrollCraft: Clean, robust hook for Lenis Smooth Scroll on React dashboards.
 * Ensures smooth window scrolling while guaranteeing zero elements are hidden,
 * removed, or suppressed by animations on page reload or tab switching.
 *
 * @param {Object} options - Configuration options
 * @param {boolean} options.enableProgressIndicator - Render a subtle progress indicator
 * @param {any} options.activeView - Dependency to trigger re-scan / Lenis resize (e.g. activeTab)
 */
export function useScrollCraft({
  enableProgressIndicator = true,
  activeView = null,
  scrollOptions = {},
} = {}) {
  const { lenis, scrollTo, progress } = useSmoothScroll(scrollOptions);

  // Safe refresh that makes sure any sc elements are instantly fully visible
  const refresh = useCallback(() => {
    if (typeof window === "undefined") return;

    // Ensure all sc-in or sc-letters elements are permanently visible
    const inElements = document.querySelectorAll("[data-sc-in]:not(.sc-in)");
    inElements.forEach((el) => {
      el.classList.add("sc-in");
      Array.from(el.children).forEach((child) => child.classList.add("sc-in"));
    });

    if (lenis && typeof lenis.resize === "function") {
      lenis.resize();
    }
  }, [lenis]);

  // Initial mount refresh
  useEffect(() => {
    refresh();
    const timer = setTimeout(refresh, 100);
    return () => clearTimeout(timer);
  }, [refresh]);

  // Re-calculate layout when active view/tab changes
  useEffect(() => {
    const timer = setTimeout(() => {
      refresh();
      if (lenis && typeof lenis.resize === "function") {
        lenis.resize();
      }
    }, 80);
    return () => clearTimeout(timer);
  }, [activeView, refresh, lenis]);

  return {
    lenis,
    scrollTo,
    progress,
    refresh,
  };
}

export default useScrollCraft;
