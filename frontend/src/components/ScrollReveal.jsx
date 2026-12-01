import React, { useEffect, useRef, useState } from "react";

/**
 * Universal Scroll Reveal Component
 * Inspired by Voltix / Electronics Store layout interactions.
 * Smoothly glides elements into view using a cubic-bezier ease curve and IntersectionObserver.
 */
export default function ScrollReveal({
  children,
  delay = 0,
  className = "",
  direction = "up", // "up" | "left" | "right" | "scale" | "none"
  forceVisible = false,
  threshold = 0.08,
  rootMargin = "0px 0px -30px 0px",
  containerRef = null,
}) {
  const ref = useRef(null);
  const [revealed, setRevealed] = useState(forceVisible);

  useEffect(() => {
    if (forceVisible) {
      setRevealed(true);
      return;
    }

    const el = ref.current;
    if (!el) return;

    if (typeof IntersectionObserver === "undefined") {
      setRevealed(true);
      return;
    }

    const isScrollable = (node) => {
      if (!node) return false;
      const hasOverflow = node.scrollHeight > node.clientHeight + 10;
      if (!hasOverflow) return false;
      const overflowY = window.getComputedStyle(node).overflowY;
      return overflowY === "auto" || overflowY === "scroll";
    };

    const rootElement = isScrollable(containerRef?.current) ? containerRef.current : null;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setRevealed(true);
          observer.disconnect();
        }
      },
      {
        root: rootElement,
        rootMargin,
        threshold,
      }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [forceVisible, containerRef, rootMargin, threshold]);

  const dirClass =
    direction === "left"
      ? "ev-reveal-left"
      : direction === "right"
      ? "ev-reveal-right"
      : direction === "scale"
      ? "ev-reveal-scale"
      : direction === "none"
      ? ""
      : "ev-reveal";

  return (
    <div
      ref={ref}
      className={`${dirClass} ${revealed || forceVisible ? "ev-in" : ""} ${className}`}
      style={delay ? { transitionDelay: `${delay}ms` } : undefined}
    >
      {children}
    </div>
  );
}

export { ScrollReveal, ScrollReveal as Reveal };
