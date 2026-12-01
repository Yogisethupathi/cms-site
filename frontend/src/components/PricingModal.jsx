import React, { useEffect, useRef, useState } from "react";
import { motion, useSpring } from "framer-motion";
import { ArrowRight, Check, Radio, X } from "lucide-react";
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs) {
  return twMerge(clsx(inputs));
}

const EASE = [0.16, 1, 0.3, 1];

/* ------------------------------------------------------------------ */
/* Face: one glossy side of the card. backface-hidden so only the      */
/* forward-facing side is ever visible during the flip.                */
/* ------------------------------------------------------------------ */

function Face({ children, back = false, className }) {
  return (
    <div
      style={{
        backfaceVisibility: "hidden",
        WebkitBackfaceVisibility: "hidden",
        transform: back ? "rotateY(180deg)" : undefined,
      }}
      className={cn(
        "absolute inset-0 flex flex-col overflow-hidden rounded-[26px] border border-white/15 bg-[#0f1422]",
        "shadow-[inset_0_1px_0_rgba(255,255,255,0.12),0_24px_60px_-20px_rgba(0,0,0,0.95)]",
        className
      )}
    >
      {/* bright top edge (the glossy rim) */}
      <div className="pointer-events-none absolute inset-x-7 top-0 h-px bg-gradient-to-r from-transparent via-white/70 to-transparent" />
      
      {/* soft ambient bloom behind the content */}
      <div
        className={cn(
          "pointer-events-none absolute -top-20 left-1/2 h-44 w-44 -translate-x-1/2 rounded-full blur-3xl",
          back ? "bg-indigo-500/25" : "bg-[#7c6cff]/25"
        )}
      />

      {/* slow travelling sheen, keeps the surface alive at rest */}
      <motion.div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "linear-gradient(115deg, transparent 32%, rgba(255,255,255,0.08) 46%, transparent 62%)",
        }}
        animate={{ x: ["-130%", "130%"] }}
        transition={{
          duration: 7,
          ease: "easeInOut",
          repeat: Infinity,
          repeatDelay: 1.6,
        }}
      />
      <div className="relative z-10 flex h-full flex-col p-6">{children}</div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* CardFlip: reusable 3D flip primitive with pointer-tracked tilt.     */
/* ------------------------------------------------------------------ */

export function CardFlip({ front, back, flipped, className }) {
  const ref = useRef(null);
  const [hovered, setHovered] = useState(false);
  const active = hovered || Boolean(flipped);

  const tiltX = useSpring(0, { stiffness: 140, damping: 16 });
  const tiltY = useSpring(0, { stiffness: 140, damping: 16 });

  function onMouseMove(e) {
    const rect = ref.current?.getBoundingClientRect();
    if (!rect) return;
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    tiltY.set(px * 9);
    tiltX.set(-py * 9);
  }

  function onMouseLeave() {
    tiltX.set(0);
    tiltY.set(0);
    setHovered(false);
  }

  return (
    <div
      ref={ref}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={onMouseLeave}
      onMouseMove={onMouseMove}
      className={cn("group relative cursor-pointer select-none", className)}
      style={{ perspective: 1600 }}
    >
      {/* ambient glow that lifts when the card is engaged */}
      <motion.div
        aria-hidden
        className="pointer-events-none absolute -inset-6 rounded-[34px] bg-[#7c6cff]/20 blur-2xl"
        animate={{ opacity: active ? 0.85 : 0.35 }}
        transition={{ duration: 0.6, ease: EASE }}
      />

      {/* tilt layer */}
      <motion.div
        className="relative h-full w-full"
        style={{
          transformStyle: "preserve-3d",
          rotateX: tiltX,
          rotateY: tiltY,
        }}
      >
        {/* flip layer */}
        <motion.div
          className="relative h-full w-full"
          style={{ transformStyle: "preserve-3d" }}
          animate={{ rotateY: active ? 180 : 0 }}
          transition={{ duration: 0.85, ease: EASE }}
        >
          <Face>{front}</Face>
          <Face back>{back}</Face>
        </motion.div>
      </motion.div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Card Faces (From readme specification)                             */
/* ------------------------------------------------------------------ */

const BARS = [46, 70, 58, 92, 64, 82, 52];
const PEAK = BARS.indexOf(Math.max(...BARS));

const FEATURES = [
  "Centralized admin panel for seamless website management",
  "Integrated customer support for exceptional service",
  "Customizable themes tailored to your brand identity",
  "Powerful publishing tools to manage your entire website",
];

function FrontFace() {
  return (
    <>
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-[#a594fd]">
            <Radio size={17} strokeWidth={1.75} />
          </div>
          <span className="text-[11px] font-medium uppercase tracking-[0.22em] text-zinc-400">
            Realtime Websites
          </span>
        </div>
      </div>

      <div className="mt-6">
        <h3 className="text-2xl font-semibold tracking-tight text-white">
          sites
        </h3>
        <p className="mt-1.5 text-sm leading-relaxed text-zinc-400">
          See every signup, event, and orders the moment it lands.
        </p>
      </div>

      {/* deterministic mini chart, gently breathing */}
      <div className="mt-auto flex h-16 items-end gap-2">
        {BARS.map((h, i) => (
          <motion.div
            key={i}
            className={cn(
              "flex-1 origin-bottom rounded-t-[3px]",
              i === PEAK
                ? "bg-gradient-to-t from-[#7c6cff]/40 to-[#a594fd]"
                : "bg-white/15"
            )}
            style={{ height: `${h}%` }}
            animate={{ scaleY: [1, 0.64, 1] }}
            transition={{
              duration: 2.6,
              ease: "easeInOut",
              repeat: Infinity,
              delay: i * 0.16,
            }}
          />
        ))}
      </div>

      <div className="mt-5 flex items-end justify-between border-t border-white/10 pt-4">
        <div className="flex items-baseline gap-1">
          <span className="text-xl font-semibold text-white">₹3000</span>
          <span className="text-xs text-zinc-400">/ Product</span>
        </div>
        <div className="flex items-center gap-1.5 text-xs font-medium text-zinc-400 group-hover:text-white transition-colors">
          Hover to flip
          <ArrowRight size={13} strokeWidth={2} />
        </div>
      </div>
    </>
  );
}

function BackFace({ onAction }) {
  return (
    <>
      <div>
        <h3 className="text-lg font-semibold tracking-tight text-white">
          Inside Product and serveries
        </h3>
        <p className="mt-1 text-xs text-zinc-400">
          Everything you need to run your business
        </p>
      </div>

      <div className="mt-5 flex flex-col gap-3">
        {FEATURES.map((f) => (
          <div key={f} className="flex items-start gap-2.5">
            <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#7c6cff]/20 text-[#a594fd]">
              <Check size={11} strokeWidth={2.5} />
            </span>
            <span className="text-[13px] leading-snug text-zinc-300">{f}</span>
          </div>
        ))}
      </div>

      <button
        type="button"
        onClick={onAction}
        className="mt-auto flex w-full items-center justify-center gap-2 rounded-xl bg-[#7c6cff] px-4 py-2.5 text-sm font-semibold text-white shadow-[0_10px_30px_-10px_rgba(124,108,255,0.7)] transition-all duration-200 hover:bg-[#6854ff] active:scale-[0.98] cursor-pointer"
      >
        <span>Start yor first digital experience</span>
        <ArrowRight size={15} strokeWidth={2.25} />
      </button>
      <p className="mt-2.5 text-center text-[11px] text-zinc-400">
        No card required. Cancel anytime.
      </p>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* PricingModal: Modal Popup displaying the interactive 3D Card       */
/* ------------------------------------------------------------------ */

export default function PricingModal({ isOpen, onClose, onSelectPlan }) {
  const [flipped, setFlipped] = useState(false);

  useEffect(() => {
    if (!isOpen) return;

    // Gentle auto-flip loop so user sees both sides
    const id = setInterval(() => {
      setFlipped((f) => !f);
    }, 3800);

    const handleKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      clearInterval(id);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        onClick={onClose}
        className="fixed inset-0 bg-slate-950/75 backdrop-blur-md animate-in fade-in duration-200"
      />

      {/* Modal Dialog Card Container */}
      <div className="relative z-10 flex flex-col items-center animate-in zoom-in-95 fade-in duration-200">
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          className="absolute -top-12 right-0 sm:-right-4 w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-all cursor-pointer backdrop-blur-md shadow-lg"
          aria-label="Close"
        >
          <X className="w-4 h-4" />
        </button>

        {/* 3D Interactive Card from Readme */}
        <CardFlip
          flipped={flipped}
          className="h-[430px] w-[320px] sm:w-[350px]"
          front={<FrontFace />}
          back={
            <BackFace
              onAction={() => {
                if (onSelectPlan) onSelectPlan();
                onClose();
              }}
            />
          }
        />


      </div>
    </div>
  );
}

