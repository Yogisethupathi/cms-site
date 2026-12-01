import { useEffect, useRef, useState, useCallback } from "react";
import Lenis from "./lenis.js";

/**
 * useSmoothScroll: React Hook for silky-smooth Lenis scrolling
 * Automatically attaches Lenis to the window or specified container, handles rAF,
 * syncs with navigation and scroll progress, and gracefully cleans up.
 *
 * @param {Object} options - Lenis configuration overrides
 * @returns {Object} { lenis: Lenis|null, scrollTo: Function, progress: number }
 */
export function useSmoothScroll(options = {}) {
  const lenisRef = useRef(null);
  const [scrollProgress, setScrollProgress] = useState(0);

  const scrollTo = useCallback((target, opts = {}) => {
    if (lenisRef.current) {
      lenisRef.current.scrollTo(target, {
        duration: 1.0,
        ...opts,
      });
    } else if (typeof window !== "undefined") {
      window.scrollTo({
        top: typeof target === "number" ? target : 0,
        behavior: "smooth",
      });
    }
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;

    // Check if user prefers reduced motion
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    // Initialize Lenis
    const lenis = new Lenis({
      duration: prefersReducedMotion ? 0.1 : 1.1,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: !prefersReducedMotion,
      syncTouch: false,
      autoRaf: true,
      anchors: true,
      allowNestedScroll: true,
      respectReducedMotion: true,
      prevent: (node) => {
        if (!node || typeof node.closest !== "function") return false;
        // Don't intercept modals, overlays, or elements marked with data-lenis-prevent
        return (
          node.closest("[data-lenis-prevent]") !== null ||
          node.closest(".lenis-prevent") !== null ||
          node.closest('[role="dialog"]') !== null
        );
      },
      ...options,
    });

    lenisRef.current = lenis;
    window.__lenis = lenis;

    // Update scroll progress & CSS custom properties for scroll animations
    const handleScroll = (e) => {
      const scrollY = e.scroll || window.scrollY || 0;
      const docHeight =
        (document.documentElement.scrollHeight || document.body.scrollHeight) -
        window.innerHeight;
      const progress = docHeight > 0 ? Math.min(Math.max(scrollY / docHeight, 0), 1) : 0;
      
      setScrollProgress(progress);
      document.documentElement.style.setProperty(
        "--sc-scroll-progress",
        progress.toFixed(4)
      );

      // Update top progress bar if it exists
      const bar = document.querySelector(".sc-scroll-indicator");
      if (bar) {
        bar.style.transform = `scaleX(${progress})`;
      }
    };

    lenis.on("scroll", handleScroll);

    // Initial check
    handleScroll({ scroll: window.scrollY || 0 });

    return () => {
      lenis.off("scroll", handleScroll);
      lenis.destroy();
      lenisRef.current = null;
      if (window.__lenis === lenis) {
        delete window.__lenis;
      }
    };
  }, [options.wrapper]);

  return {
    lenis: lenisRef.current,
    scrollTo,
    progress: scrollProgress,
  };
}

export default useSmoothScroll;
