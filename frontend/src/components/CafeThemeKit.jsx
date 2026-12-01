import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Palette, Plus, Trash2 } from "lucide-react";
import { ColorField, ImagePickerChip } from "./templateEditKit.jsx";

/**
 * Shared live-theme kit for the Openhouse and Bayleaf templates (same idea as the bakery
 * templates' "Theme" button): colours are stored in headerData[storeKey] and pushed to
 * CSS variables on <html>, so every block re-colours instantly.
 */

export const OPENHOUSE_THEME = {
  storeKey: "ohTheme",
  brand: "Openhouse",
  title: "Openhouse colours & font",
  defaults: { main: "#2a2e37", deep: "#22252c", accent: "#d9ad62", ink: "#1f2128", font: "serif" },
  vars: { main: "--oh-slate", deep: "--oh-deep", accent: "--oh-gold", ink: "--oh-ink" },
  fontVar: "--oh-head",
  fonts: {
    serif: "'Cormorant Garamond', 'Playfair Display', Georgia, serif",
    display: "'Playfair Display', Georgia, serif",
    sans: "'Josefin Sans', 'Segoe UI', system-ui, sans-serif",
    script: "'Mrs Saint Delafield', 'Great Vibes', cursive",
  },
  fontLabels: { serif: "Elegant serif", display: "Classic display", sans: "Modern sans", script: "Handwritten" },
  labels: { main: "Header & footer colour", deep: "Footer / form shade", accent: "Accent (buttons, lines)", ink: "Headline text" },
  presets: [
    { name: "Midnight", main: "#2a2e37", deep: "#22252c", accent: "#d9ad62", ink: "#1f2128" },
    { name: "Forest", main: "#1f3a2e", deep: "#162a21", accent: "#e0b95f", ink: "#12261d" },
    { name: "Burgundy", main: "#4a1f2c", deep: "#38171f", accent: "#e8c07a", ink: "#2c1018" },
    { name: "Navy", main: "#1b2a4a", deep: "#132038", accent: "#f0c36a", ink: "#0f1a30" },
    { name: "Charcoal Rose", main: "#2f2b2e", deep: "#252224", accent: "#e59db0", ink: "#231f21" },
    { name: "Teal", main: "#0f4c4f", deep: "#0a3638", accent: "#f2c46d", ink: "#0a2b2d" },
  ],
};

export const BAYLEAF_THEME = {
  storeKey: "blTheme",
  brand: "Bayleaf",
  title: "Bayleaf colours & font",
  defaults: { main: "#2f5d3a", deep: "#232323", accent: "#e58fb0", ink: "#1d1d1d", cream: "#f4f1ea", font: "serif" },
  vars: { main: "--bl-green", deep: "--bl-dark", accent: "--bl-pink", ink: "--bl-ink", cream: "--bl-cream" },
  fontVar: "--bl-head",
  fonts: {
    serif: "'Cormorant Garamond', Georgia, serif",
    display: "'Playfair Display', Georgia, serif",
    sans: "'Mukta', 'Segoe UI', system-ui, sans-serif",
    script: "'Dancing Script', 'Brush Script MT', cursive",
  },
  fontLabels: { serif: "Elegant serif", display: "Classic display", sans: "Modern sans", script: "Handwritten" },
  labels: { main: "Main colour (nav, buttons)", deep: "Footer colour", accent: "Accent (script text, buttons)", ink: "Headline text", cream: "Soft background" },
  presets: [
    { name: "Classic", main: "#2f5d3a", deep: "#232323", accent: "#e58fb0", ink: "#1d1d1d", cream: "#f4f1ea" },
    { name: "Ocean", main: "#1d4e6b", deep: "#14232e", accent: "#f2a65a", ink: "#14232e", cream: "#eef4f7" },
    { name: "Sunset", main: "#9c3d2a", deep: "#2b1a16", accent: "#f2b84b", ink: "#2b1a16", cream: "#fbf1e6" },
    { name: "Lavender", main: "#5b3f8c", deep: "#231b33", accent: "#e58fc8", ink: "#231b33", cream: "#f3eefb" },
    { name: "Olive", main: "#5a6b2b", deep: "#222616", accent: "#d98c5f", ink: "#222616", cream: "#f3f3e6" },
    { name: "Mono", main: "#333333", deep: "#111111", accent: "#c9a24a", ink: "#111111", cream: "#f2f2f2" },
  ],
};

export const GRAND_THEME = {
  storeKey: "ghTheme",
  brand: "hotel",
  title: "Hotel colours & font",
  defaults: { main: "#b08f3a", deep: "#111111", accent: "#b08f3a", ink: "#2b2b2b", cream: "#f3f3f3", font: "serif" },
  vars: { main: "--gh-gold", deep: "--gh-dark", ink: "--gh-ink", cream: "--gh-soft" },
  fontVar: "--gh-head",
  fonts: {
    serif: "'Cinzel', 'Cormorant Garamond', Georgia, serif",
    display: "'Playfair Display', Georgia, serif",
    sans: "'Inter', 'Segoe UI', system-ui, sans-serif",
    script: "'Dancing Script', 'Brush Script MT', cursive",
  },
  fontLabels: { serif: "Classic caps", display: "Playfair display", sans: "Modern sans", script: "Handwritten" },
  labels: { main: "Accent (nav, buttons)", deep: "Footer / dark sections", ink: "Headline text", cream: "Soft background" },
  presets: [
    { name: "Gold", main: "#b08f3a", deep: "#111111", ink: "#2b2b2b", cream: "#f3f3f3" },
    { name: "Emerald", main: "#1f7a5c", deep: "#0e1b17", ink: "#16241f", cream: "#eef5f1" },
    { name: "Ruby", main: "#a3283d", deep: "#1c0f13", ink: "#2a1519", cream: "#f7eef0" },
    { name: "Sapphire", main: "#2a5aa7", deep: "#0d1424", ink: "#141c30", cream: "#eef2f9" },
    { name: "Copper", main: "#b36a3c", deep: "#1a120d", ink: "#2b1d14", cream: "#f8f1ea" },
    { name: "Slate", main: "#5b6770", deep: "#14181b", ink: "#20262a", cream: "#f1f3f4" },
  ],
};

export const DENTAL_THEME = {
  storeKey: "dnTheme",
  brand: "dental",
  title: "Dental colours & font",
  defaults: { main: "#2f7de1", deep: "#0b2a55", accent: "#2f7de1", ink: "#1b2a41", cream: "#eef4fc", font: "display" },
  vars: { main: "--cs-main", deep: "--cs-deep", ink: "--cs-ink", cream: "--cs-soft" },
  fontVar: "--cs-head",
  fonts: {
    display: "'Plus Jakarta Sans', 'Inter', system-ui, sans-serif",
    sans: "'Inter', 'Segoe UI', system-ui, sans-serif",
    serif: "'Playfair Display', Georgia, serif",
  },
  fontLabels: { display: "Modern rounded", sans: "Clean sans", serif: "Classic serif" },
  labels: { main: "Brand colour (buttons, links)", deep: "Dark panels / gradient", ink: "Headline text", cream: "Soft background" },
  presets: [
    { name: "Dental Blue", main: "#2f7de1", deep: "#0b2a55", ink: "#1b2a41", cream: "#eef4fc" },
    { name: "Mint", main: "#1aa58a", deep: "#08342c", ink: "#12302b", cream: "#eaf8f4" },
    { name: "Teal", main: "#0b7a75", deep: "#062f33", ink: "#12303a", cream: "#eef7f6" },
    { name: "Violet", main: "#6b4fc4", deep: "#1b1233", ink: "#221a3a", cream: "#f3effc" },
    { name: "Coral", main: "#e2574c", deep: "#3a1512", ink: "#2b1a18", cream: "#fdf0ee" },
    { name: "Navy", main: "#24408e", deep: "#0b1330", ink: "#151d3a", cream: "#eef0f9" },
  ],
};

export const CARE_THEME = {
  storeKey: "csTheme",
  brand: "hospital",
  title: "Hospital colours & font",
  defaults: { main: "#0b7a75", deep: "#062f33", accent: "#0b7a75", ink: "#12303a", cream: "#eef7f6", font: "display" },
  vars: { main: "--cs-main", deep: "--cs-deep", ink: "--cs-ink", cream: "--cs-soft" },
  fontVar: "--cs-head",
  fonts: {
    display: "'Plus Jakarta Sans', 'Inter', system-ui, sans-serif",
    sans: "'Inter', 'Segoe UI', system-ui, sans-serif",
    serif: "'Playfair Display', Georgia, serif",
  },
  fontLabels: { display: "Modern rounded", sans: "Clean sans", serif: "Classic serif" },
  labels: { main: "Brand colour (buttons, links)", deep: "Footer / dark sections", ink: "Headline text", cream: "Soft background" },
  presets: [
    { name: "Teal", main: "#0b7a75", deep: "#062f33", ink: "#12303a", cream: "#eef7f6" },
    { name: "Medical Blue", main: "#1f6fd1", deep: "#0a1f3d", ink: "#12263f", cream: "#eef4fc" },
    { name: "Heart Red", main: "#c62839", deep: "#2a0f14", ink: "#2a1519", cream: "#fbeff1" },
    { name: "Green", main: "#2f8f4e", deep: "#0f2a19", ink: "#16291d", cream: "#eef7f0" },
    { name: "Violet", main: "#6b4fc4", deep: "#1b1233", ink: "#221a3a", cream: "#f3effc" },
    { name: "Navy", main: "#24408e", deep: "#0b1330", ink: "#151d3a", cream: "#eef0f9" },
  ],
};

export const ATELIER_THEME = {
  storeKey: "atTheme",
  brand: "restaurant",
  title: "Restaurant colours & font",
  defaults: { main: "#a9a9a9", deep: "#000000", ink: "#151515", cream: "#e4e4e6", accent: "#5f5f5f", font: "serif" },
  vars: { main: "--at-btn", deep: "--at-dark", ink: "--at-ink", cream: "--at-soft", accent: "--at-mid" },
  fontVar: "--at-head",
  fonts: {
    serif: "'Cormorant Garamond', Georgia, serif",
    display: "'Playfair Display', Georgia, serif",
    sans: "'Montserrat', 'Segoe UI', system-ui, sans-serif",
    script: "'Dancing Script', 'Brush Script MT', cursive",
  },
  fontLabels: { serif: "Elegant serif", display: "Playfair display", sans: "Modern sans", script: "Handwritten" },
  labels: { main: "Button colour", deep: "Black sections", ink: "Headline text", cream: "Soft grey panels", accent: "Dark grey section" },
  presets: [
    { name: "Mono", main: "#a9a9a9", deep: "#000000", ink: "#151515", cream: "#e4e4e6", accent: "#5f5f5f" },
    { name: "Wine", main: "#8a3b52", deep: "#1a0b10", ink: "#2a1219", cream: "#f1e4e8", accent: "#6e2f42" },
    { name: "Forest", main: "#4f7a63", deep: "#0b1510", ink: "#16241d", cream: "#e3ece6", accent: "#355645" },
    { name: "Navy", main: "#5470a8", deep: "#080d1a", ink: "#121a2e", cream: "#e4e9f3", accent: "#33477a" },
    { name: "Sand", main: "#b79b6b", deep: "#17120a", ink: "#2b2214", cream: "#efe8da", accent: "#7d6a46" },
    { name: "Rose", main: "#c78a96", deep: "#1c0f12", ink: "#2d1a1f", cream: "#f3e6e9", accent: "#8f5a66" },
  ],
};

const lumaOf = (hex) => {
  const m = /^#?([0-9a-f]{6})$/i.exec(String(hex || ""));
  if (!m) return 0;
  const n = parseInt(m[1], 16);
  return (0.299 * ((n >> 16) & 255) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255;
};


/* ───────────── one-colour theming: pick a single brand colour and the whole palette follows ───────────── */
const hexToHsl = (hex) => {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex || "");
  const n = parseInt(m ? m[1] : "808080", 16);
  const r = ((n >> 16) & 255) / 255, g = ((n >> 8) & 255) / 255, b = (n & 255) / 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn;
  let h = 0;
  if (d) {
    if (mx === r) h = ((g - b) / d) % 6; else if (mx === g) h = (b - r) / d + 2; else h = (r - g) / d + 4;
    h = (h * 60 + 360) % 360;
  }
  const l = (mx + mn) / 2;
  const sat = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));
  return { h, s: sat * 100, l: l * 100 };
};
const hslToHex = (h, s, l) => {
  h = ((h % 360) + 360) % 360; s = Math.max(0, Math.min(100, s)) / 100; l = Math.max(0, Math.min(100, l)) / 100;
  const k = (n) => (n + h / 30) % 12, a = s * Math.min(l, 1 - l);
  const f = (n) => Math.round(255 * (l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1))))).toString(16).padStart(2, "0");
  return `#${f(0)}${f(8)}${f(4)}`;
};
export function brandPalette(storeKey, hex) {
  const { h, s } = hexToHsl(hex);
  const mk = (hh, ss, ll) => hslToHex(hh, ss, ll);
  switch (storeKey) {
    case "ohTheme": return { main: hex, deep: mk(h, Math.min(s, 40), Math.max(hexToHsl(hex).l - 8, 6)), accent: mk(h, Math.max(s, 60), 68), ink: mk(h, Math.min(s, 30), 14) };
    case "blTheme": return { main: hex, deep: mk(h, Math.min(s, 15), 14), accent: mk(h + 150, 65, 72), ink: mk(h, Math.min(s, 25), 12), cream: mk(h, Math.min(s, 40), 95) };
    case "ghTheme": return { main: hex, deep: mk(h, Math.min(s, 25), 7), ink: mk(h, Math.min(s, 20), 16), cream: mk(h, Math.min(s, 30), 95) };
    case "dnTheme": return { main: hex, deep: mk(h, Math.min(s, 70), 18), ink: mk(h, Math.min(s, 35), 17), cream: mk(h, Math.min(s, 70), 96) };
    case "csTheme": return { main: hex, deep: mk(h, Math.min(s, 55), 12), ink: mk(h, Math.min(s, 35), 17), cream: mk(h, Math.min(s, 40), 95) };
    case "atTheme": return { main: hex, deep: mk(h, Math.min(s, 15), 4), ink: mk(h, Math.min(s, 20), 10), cream: mk(h, Math.min(s, 20), 90), accent: mk(h, Math.min(s, 14), 38) };
    default: return { main: hex };
  }
}

/** Pushes the stored theme to CSS variables on <html>. Call from the header component. */
export function useCafeTheme(cfg, headerData) {
  const t = { ...cfg.defaults, ...(headerData?.[cfg.storeKey] || {}) };
  useEffect(() => {
    if (typeof document === "undefined") return undefined;
    const root = document.documentElement;
    const vars = {};
    Object.entries(cfg.vars).forEach(([k, cssVar]) => { vars[cssVar] = t[k]; });
    vars[cfg.fontVar] = cfg.fonts[t.font] || cfg.fonts.serif;
    Object.entries(vars).forEach(([k, v]) => root.style.setProperty(k, v));
    return () => Object.keys(vars).forEach((k) => root.style.removeProperty(k));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [JSON.stringify(t)]);
  return t;
}

export function CafeThemePanel({ cfg, headerData = {}, onUpdateHeader, className = "" }) {
  const t = { ...cfg.defaults, ...(headerData[cfg.storeKey] || {}) };
  const setTheme = (patch) => onUpdateHeader?.((prev) => ({ ...prev, [cfg.storeKey]: { ...(prev[cfg.storeKey] || {}), ...patch } }));
  const keys = Object.keys(cfg.vars);
  return (
    <div className={`space-y-3 ${className}`}>
      <div className="rounded-xl border border-black/10 bg-gray-50 p-2.5">
        <ColorField label="One colour for the whole site" value={t.brand || t.main} onChange={(v) => setTheme({ ...brandPalette(cfg.storeKey, v), brand: v })} />
        <p className="mt-1 text-[10.5px] text-gray-500">Pick one colour and the header, buttons, headings and footer follow. Fine-tune below.</p>
      </div>
      <div className="grid grid-cols-3 gap-2">
        {cfg.presets.map((pr) => {
          const { name, ...vals } = pr;
          return (
            <button key={name} type="button" title={name} onClick={() => setTheme({ ...vals, brand: vals.main })}
              className="flex flex-col items-center gap-1 text-[10.5px] text-gray-700 hover:opacity-80 text-center">
              <span className="w-full h-10 rounded-lg border border-black/10 flex overflow-hidden shadow-sm">
                <span className="flex-1" style={{ background: pr.main }} />
                <span className="flex-1" style={{ background: pr.deep }} />
                <span className="flex-1" style={{ background: pr.accent }} />
              </span>
              {name}
            </button>
          );
        })}
      </div>
      {keys.map((k) => (
        <ColorField key={k} label={cfg.labels[k]} value={t[k]} onChange={(v) => setTheme({ [k]: v })} />
      ))}
      <label className="flex items-center justify-between gap-3 text-[12px] text-[#1f1f1f]">
        <span>Font</span>
        <select value={t.font} onChange={(e) => setTheme({ font: e.target.value })} className="border border-black/20 rounded px-1.5 py-1 text-[12px] bg-white">
          {Object.keys(cfg.fonts).map((f) => <option key={f} value={f}>{cfg.fontLabels[f]}</option>)}
        </select>
      </label>
      <button type="button" onClick={() => onUpdateHeader?.((prev) => ({ ...prev, [cfg.storeKey]: {} }))}
        className="w-full py-1.5 rounded-md border border-black/15 text-[12px] font-semibold text-[#1f1f1f] hover:bg-gray-50">
        Reset to {cfg.brand || "default"} colours
      </button>
    </div>
  );
}

/** "Theme" button for the editor's top bar (same spot as the bakery templates). */
export function CafeThemeButton({ cfg, headerData = {}, onUpdateHeader }) {
  const [open, setOpen] = useState(false);
  const btnBg = (headerData[cfg.storeKey] || {}).main || cfg.defaults.main;
  const btnFg = lumaOf(btnBg) > 0.6 ? "#1f1f1f" : "#ffffff";
  const [pos, setPos] = useState({ top: 0, right: 8 });
  const btnRef = useRef(null);
  const popRef = useRef(null);
  const toggle = () => {
    if (!open && btnRef.current) {
      const r = btnRef.current.getBoundingClientRect();
      setPos({ top: r.bottom + 6, right: Math.max(8, window.innerWidth - r.right) });
    }
    setOpen((o) => !o);
  };
  useEffect(() => {
    if (!open) return undefined;
    const onDown = (e) => {
      if (popRef.current?.contains(e.target) || btnRef.current?.contains(e.target)) return;
      setOpen(false);
    };
    const close = () => setOpen(false);
    document.addEventListener("mousedown", onDown);
    window.addEventListener("resize", close);
    return () => {
      document.removeEventListener("mousedown", onDown);
      window.removeEventListener("resize", close);
    };
  }, [open]);
  return (
    <>
      <button ref={btnRef} type="button" onClick={toggle} title="Site colours & font"
        className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold shadow-sm hover:brightness-110 active:scale-95 transition"
        style={{ background: btnBg, color: btnFg }}>
        <Palette className="w-3.5 h-3.5" /> Theme
      </button>
      {open && createPortal(
        <div ref={popRef} className="fixed z-[200] w-[290px] max-h-[75vh] overflow-y-auto bg-white rounded-xl shadow-2xl border border-black/10 p-4"
          style={{ top: pos.top, right: pos.right }}>
          <p className="text-[13px] font-bold text-[#1f1f1f] mb-3">Site colours & font</p>
          <CafeThemePanel cfg={cfg} headerData={headerData} onUpdateHeader={onUpdateHeader} />
        </div>,
        document.body
      )}
    </>
  );
}

/** Small add / remove controls shown only while editing (not in preview). */
export function ListAdd({ onClick, label = "Add", previewMode, className = "" }) {
  if (previewMode) return null;
  return (
    <button type="button" onClick={onClick}
      className={`px-3 py-1.5 rounded-md text-[12px] font-semibold bg-black/80 text-white hover:bg-black ${className}`}>
      + {label}
    </button>
  );
}
export function RemoveChip({ onClick, previewMode, title = "Remove" }) {
  if (previewMode) return null;
  return (
    <button type="button" title={title} onClick={(e) => { e.stopPropagation(); onClick?.(); }}
      className="absolute top-1.5 right-1.5 z-20 w-6 h-6 rounded-full bg-red-600 text-white text-[14px] leading-none flex items-center justify-center opacity-0 group-hover/item:opacity-100 shadow">
      ×
    </button>
  );
}

/* ───────────────────────── hero slides + toolbar (Photo · Background · Text · + · delete) ───────────────────────── */
export const hexOr = (c, d) => (typeof c === "string" && /^#[0-9a-f]{6}$/i.test(c) ? c : d);

export function useHeroSlides(block, onUpdate, previewMode, fallbackImage, ms = 5500) {
  const base = (c) => (c.slides?.length ? c.slides : [{ image: c.image || fallbackImage }]);
  const slides = base(block);
  const n = slides.length;
  const [i, setI] = useState(0);
  useEffect(() => {
    if (!previewMode || n < 2) return undefined;
    const t = setInterval(() => setI((x) => (x + 1) % n), ms);
    return () => clearInterval(t);
  }, [previewMode, n, ms]);
  const idx = Math.min(i, n - 1);
  const cur = slides[idx] || slides[0];
  const patchSlide = (p) => onUpdate?.((c) => ({ slides: base(c).map((s, k) => (k === idx ? { ...s, ...p } : s)) }));
  const add = () => { onUpdate?.((c) => ({ slides: [...base(c), { image: fallbackImage }] })); setI(n); };
  const del = () => { onUpdate?.((c) => ({ slides: base(c).filter((_, k) => k !== idx) })); setI(0); };
  return { slides, n, i: idx, setI, cur, patchSlide, add, del };
}

export function HeroToolbar({ hs, previewMode, defaults = { bg: "#000000", color: "#ffffff" } }) {
  if (previewMode) return null;
  const { cur, n } = hs;
  return (
    <div className="absolute top-3 left-3 z-20 flex flex-wrap items-center gap-x-3 gap-y-1 bg-white/95 rounded-xl px-3 py-1.5 shadow-lg text-[11px] text-[#1f1f1f]" style={{ fontFamily: "Inter, system-ui, sans-serif" }}>
      <ImagePickerChip label="Photo" current={cur.image} onChange={(v) => hs.patchSlide({ image: v })} />
      <label className="flex items-center gap-1">Background
        <input type="color" value={hexOr(cur.bg, defaults.bg)} onInput={(e) => hs.patchSlide({ bg: e.target.value })} onChange={(e) => hs.patchSlide({ bg: e.target.value })} className="w-7 h-5 p-0 border border-black/20 rounded cursor-pointer" />
      </label>
      <label className="flex items-center gap-1">Text
        <input type="color" value={hexOr(cur.color, defaults.color)} onInput={(e) => hs.patchSlide({ color: e.target.value })} onChange={(e) => hs.patchSlide({ color: e.target.value })} className="w-7 h-5 p-0 border border-black/20 rounded cursor-pointer" />
      </label>
      <button type="button" title="Add slide" onClick={hs.add} className="w-6 h-6 rounded bg-black/10 hover:bg-black/20 flex items-center justify-center"><Plus className="w-3.5 h-3.5" /></button>
      {n > 1 && (
        <button type="button" title="Delete this slide" onClick={hs.del} className="w-6 h-6 rounded bg-black/10 hover:bg-black/20 flex items-center justify-center"><Trash2 className="w-3.5 h-3.5" /></button>
      )}
    </div>
  );
}

export function HeroDots({ hs }) {
  if (hs.n < 2) return null;
  return (
    <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-20 flex gap-2">
      {hs.slides.map((_, k) => (
        <button key={k} type="button" aria-label={`Slide ${k + 1}`} onClick={() => hs.setI(k)}
          className="w-2.5 h-2.5 rounded-full border border-white" style={{ background: k === hs.i ? "#fff" : "transparent" }} />
      ))}
    </div>
  );
}