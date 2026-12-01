import React, { useState, useEffect } from "react";

const WORDS = [
  "stay organised",
  "build faster",
  "scale effortlessly",
  "manage everything",
];

/**
 * KineticRotatingWord
 * Smooth, fail-safe kinetic rotating text animation.
 * Defaults immediately to "stay organised" with high contrast and zero clipping.
 */
export default function KineticRotatingWord({ className = "" }) {
  const [index, setIndex] = useState(0);
  const [animState, setAnimState] = useState("entered"); // "entered" | "exiting" | "entering"

  useEffect(() => {
    const interval = setInterval(() => {
      setAnimState("exiting");
      setTimeout(() => {
        setIndex((prev) => (prev + 1) % WORDS.length);
        setAnimState("entering");
        setTimeout(() => {
          setAnimState("entered");
        }, 300);
      }, 250);
    }, 3400);

    return () => clearInterval(interval);
  }, []);

  let transformClass = "translate-y-0 opacity-100 blur-0 scale-100";
  if (animState === "exiting") {
    transformClass = "-translate-y-4 opacity-0 blur-[2px] scale-98";
  } else if (animState === "entering") {
    transformClass = "translate-y-4 opacity-0 blur-[2px] scale-98";
  }

  return (
    <span
      className={`inline-block relative overflow-visible align-baseline select-none ${className}`}
      aria-label={WORDS[index]}
    >
      <span
        className={`inline-block transition-all duration-300 ease-out font-black text-slate-950 ${transformClass}`}
      >
        {WORDS[index]}
      </span>
    </span>
  );
}

