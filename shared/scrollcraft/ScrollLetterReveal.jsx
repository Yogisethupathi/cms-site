import React, { useEffect, useRef, useState, useMemo } from "react";

/**
 * ScrollLetterReveal: Kinetic Text & Heading Reveal Component
 * Smoothly animates headings and subheadings into view with clean, masked word/character transitions.
 * Ensures 100% fail-safe visibility so text is never permanently hidden or missing.
 *
 * @param {string} text - The text string to animate
 * @param {string} as - HTML element tag ('h1'|'h2'|'h3'|'h4'|'span'|'div'|'p')
 * @param {string} className - Additional styling classes
 * @param {number} staggerMs - Delay between consecutive words/letters (default: 22ms)
 * @param {number} delayMs - Initial delay before animation begins (default: 0ms)
 * @param {boolean} hoverEffect - Subtle tactile micro-wave on hover
 * @param {"words"|"chars"} mode - Animation unit mode (default: "words" for smooth reading flow)
 */
export default function ScrollLetterReveal({
  text = "",
  as: Component = "span",
  className = "",
  children,
  staggerMs = 22,
  delayMs = 0,
  hoverEffect = true,
  mode = "words",
  style = {},
  ...props
}) {
  const containerRef = useRef(null);
  const [animating, setAnimating] = useState(false);
  const rawText = text || (typeof children === "string" ? children : "");

  // Pre-split tokens into words or characters
  const tokens = useMemo(() => {
    if (!rawText || typeof rawText !== "string") return [];

    if (mode === "chars") {
      let idx = 0;
      return rawText.split(" ").map((word, wIdx) => ({
        word,
        chars: Array.from(word).map((char) => ({ char, idx: idx++ })),
        wIdx,
      }));
    }

    // Default to words: elegant, fluid, natural reading cadence
    return rawText.split(" ").map((word, idx) => ({ word, idx }));
  }, [rawText, mode]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof window === "undefined") return;

    if (!("IntersectionObserver" in window)) {
      setAnimating(true);
      return;
    }

    let isDone = false;
    const trigger = () => {
      if (!isDone) {
        isDone = true;
        setAnimating(true);
      }
    };

    // Check if already in initial viewport on mount
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight && rect.bottom >= 0) {
      const initTimer = setTimeout(trigger, 50);
      return () => clearTimeout(initTimer);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !isDone) {
            trigger();
            observer.unobserve(el);
          }
        });
      },
      { threshold: 0.05, rootMargin: "0px 0px 40px 0px" }
    );

    observer.observe(el);

    return () => {
      observer.disconnect();
    };
  }, [rawText]);

  if (!rawText) {
    return (
      <Component className={className} {...props}>
        {children}
      </Component>
    );
  }

  return (
    <Component
      ref={containerRef}
      className={`sc-reveal-wrap ${animating ? "sc-animating" : "sc-waiting"} ${
        hoverEffect ? "sc-hover-wave" : ""
      } ${className}`}
      style={{
        ...style,
        "--text-delay": `${delayMs}ms`,
        "--text-stagger": `${staggerMs}ms`,
      }}
      aria-label={rawText}
      {...props}
    >
      {mode === "chars"
        ? tokens.map(({ word, chars, wIdx }) => (
            <React.Fragment key={`w-${wIdx}-${word}`}>
              <span className="sc-reveal-word-wrap inline-block whitespace-nowrap">
                {chars.map(({ char, idx }) => (
                  <span key={`c-${idx}-${char}`} className="sc-reveal-mask">
                    <span
                      className="sc-reveal-char"
                      style={{ "--text-idx": idx }}
                    >
                      {char}
                    </span>
                  </span>
                ))}
              </span>
              {wIdx < tokens.length - 1 && <span>&nbsp;</span>}
            </React.Fragment>
          ))
        : tokens.map(({ word, idx }) => (
            <React.Fragment key={`w-${idx}-${word}`}>
              <span className="sc-reveal-mask">
                <span
                  className="sc-reveal-word"
                  style={{ "--text-idx": idx }}
                >
                  {word}
                </span>
              </span>
              {idx < tokens.length - 1 && <span>&nbsp;</span>}
            </React.Fragment>
          ))}
    </Component>
  );
}
