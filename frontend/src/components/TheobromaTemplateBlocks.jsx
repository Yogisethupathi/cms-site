import React, { useEffect, useRef, useState } from "react";
import {
  Search,
  Mic,
  MapPin,
  Phone,
  ShoppingCart,
  ChevronUp,
  ChevronLeft,
  ChevronRight,
  Percent,
  Calendar,
  Clock,
  User,
  X,
  CheckCircle2,
  Sparkles,
  Palette,
  Plus,
  Trash2,
  Upload,
  Crop,
} from "lucide-react";
import { createPortal } from "react-dom";
import { addToCart } from "../utils/cartStore.js";
import ToolkitImage, { AddPictureCard } from "./ToolkitImage.jsx";
import ToolkitText from "./ToolkitText.jsx";
import { ColorField, EditableImage, readResized } from "./templateEditKit.jsx";
import LogoCropModal from "./LogoCropModal.jsx";

/**
 * Theobroma Patisserie template — visual clone of the reference recording:
 *   1. Mint announcement bar + header (logo, search, deliver-to, order type, track/login/cart) + nav row
 *   2. Full-width rounded hero carousel with dots
 *   3. "Our Products" category grid
 *   4. "Promos" carousel
 *   5. Product range row ("Cheesecake Range") with Add + buttons
 *   6. Pink loyalty banner ("From Cravings to Savings!")
 *   7. Testimonials
 *   8. Mint footer with link column, store list and "Powered by" bar
 *
 * Every text field is editable in the builder with full visual toolkit (alignment, color picker, scaling, delete, lock/unlock).
 */

const MINT = "var(--tb-primary, #b2e0d0)";
const MINT_DARK = "var(--tb-dark, #a5cfc4)";
const MINT_SOFT = "var(--tb-soft, #e8f3ee)";
const BROWN = "var(--tb-accent, #8b3a1e)";
const PINK = "var(--tb-pink, #f2bfc0)";

const FONT_STACK = "'Figtree', 'Inter', system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif";
const DISPLAY_STACK = "var(--tb-display, 'Fredoka', 'Baloo 2', 'Trebuchet MS', 'Segoe UI', sans-serif)";

/* ───────────────────────── THEME (colours & font) ───────────────────────── */

export const TB_DEFAULTS = { primary: "#b2e0d0", dark: "#a5cfc4", soft: "#e8f3ee", accent: "#8b3a1e", pink: "#f2bfc0", font: "rounded" };
export const TB_FONTS = {
  rounded: "'Fredoka', 'Baloo 2', 'Trebuchet MS', 'Segoe UI', sans-serif",
  serif: "'Playfair Display', Georgia, 'Times New Roman', serif",
  sans: "'Figtree', 'Inter', system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif",
  script: "'Brush Script MT', 'Segoe Script', 'Lucida Handwriting', cursive",
};
export const TB_PRESETS = [
  { name: "Mint", primary: "#b2e0d0", dark: "#a5cfc4", soft: "#e8f3ee", accent: "#8b3a1e", pink: "#f2bfc0" },
  { name: "Lavender", primary: "#d9c8f0", dark: "#c4aee6", soft: "#f3eefb", accent: "#5b2a86", pink: "#f2bfe0" },
  { name: "Peach", primary: "#f9d5b8", dark: "#f0c09a", soft: "#fdf1e7", accent: "#8b3a1e", pink: "#f2bfc0" },
  { name: "Sky", primary: "#bfe0f5", dark: "#a4cfe9", soft: "#eaf5fb", accent: "#1e4f7a", pink: "#f5c6d0" },
  { name: "Rose", primary: "#f5c2cc", dark: "#e9a9b6", soft: "#fdeef1", accent: "#8a1f45", pink: "#f7d9a8" },
  { name: "Sage", primary: "#c7d8b6", dark: "#b0c69b", soft: "#f0f5ea", accent: "#4a3b20", pink: "#f2bfc0" },
];

export const useTheobromaTheme = (headerData) => {
  const t = { ...TB_DEFAULTS, ...(headerData?.tbTheme || {}) };
  useEffect(() => {
    if (typeof document === "undefined") return undefined;
    const root = document.documentElement;
    const vars = {
      "--tb-primary": t.primary,
      "--tb-dark": t.dark,
      "--tb-soft": t.soft,
      "--tb-accent": t.accent,
      "--tb-pink": t.pink,
      "--tb-display": TB_FONTS[t.font] || TB_FONTS.rounded,
    };
    Object.entries(vars).forEach(([k, v]) => root.style.setProperty(k, v));
    return () => Object.keys(vars).forEach((k) => root.style.removeProperty(k));
  }, [t.primary, t.dark, t.soft, t.accent, t.pink, t.font]);
  return t;
};

/** Colour + font controls (used in the editor's Themes tab and the top-bar Theme popover). */
export function TheobromaThemePanel({ headerData = {}, onUpdateHeader, className = "" }) {
  const t = { ...TB_DEFAULTS, ...(headerData.tbTheme || {}) };
  const setTheme = (patch) => onUpdateHeader?.((prev) => ({ ...prev, tbTheme: { ...(prev.tbTheme || {}), ...patch } }));
  return (
    <div className={`space-y-3 ${className}`}>
      <div className="grid grid-cols-3 gap-2">
        {TB_PRESETS.map((pr) => (
          <button key={pr.name} type="button" title={pr.name}
            onClick={() => setTheme({ primary: pr.primary, dark: pr.dark, soft: pr.soft, accent: pr.accent, pink: pr.pink })}
            className="flex flex-col items-center gap-1 text-[10.5px] text-gray-700 hover:opacity-80">
            <span className="w-full h-7 rounded border border-black/10 flex overflow-hidden">
              <span className="flex-1" style={{ background: pr.primary }} />
              <span className="flex-1" style={{ background: pr.pink }} />
              <span className="flex-1" style={{ background: pr.accent }} />
            </span>
            {pr.name}
          </button>
        ))}
      </div>
      <ColorField label="Main colour (header, buttons, footer)" value={t.primary} onChange={(v) => setTheme({ primary: v })} />
      <ColorField label="Top bar shade" value={t.dark} onChange={(v) => setTheme({ dark: v })} />
      <ColorField label="Section background" value={t.soft} onChange={(v) => setTheme({ soft: v })} />
      <ColorField label="Accent (headlines, borders)" value={t.accent} onChange={(v) => setTheme({ accent: v })} />
      <ColorField label="Highlight (logo box, banner)" value={t.pink} onChange={(v) => setTheme({ pink: v })} />
      <label className="flex items-center justify-between gap-3 text-[12px] text-[#1f1f1f]">
        <span>Heading font</span>
        <select value={t.font} onChange={(e) => setTheme({ font: e.target.value })} className="border border-black/20 rounded px-1.5 py-1 text-[12px] bg-white">
          <option value="rounded">Friendly rounded</option>
          <option value="serif">Elegant serif</option>
          <option value="sans">Modern sans</option>
          <option value="script">Handwritten</option>
        </select>
      </label>
      <button type="button" onClick={() => onUpdateHeader?.((prev) => ({ ...prev, tbTheme: {} }))}
        className="w-full py-1.5 rounded-md border border-black/15 text-[12px] font-semibold text-[#1f1f1f] hover:bg-gray-50">
        Reset to default
      </button>
    </div>
  );
}

/** "Theme" button for the editor's top bar; opens the panel in a floating popover. */
export function TheobromaThemeButton({ headerData = {}, onUpdateHeader }) {
  const [open, setOpen] = useState(false);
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
        className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold text-[#1f1f1f] shadow-sm hover:brightness-95 active:scale-95 transition border border-black/10"
        style={{ background: "#b2e0d0" }}>
        <Palette className="w-3.5 h-3.5" /> Theme
      </button>
      {open && createPortal(
        <div ref={popRef} className="fixed z-[200] w-[290px] max-h-[75vh] overflow-y-auto bg-white rounded-xl shadow-2xl border border-black/10 p-4"
          style={{ top: pos.top, right: pos.right, fontFamily: FONT_STACK }}>
          <p className="text-[13px] font-bold text-[#1f1f1f] mb-3">Site colours & font</p>
          <TheobromaThemePanel headerData={headerData} onUpdateHeader={onUpdateHeader} />
        </div>,
        document.body
      )}
    </>
  );
}

/* ───────────────────────── shared helpers ───────────────────────── */

const Editable = ({
  tag = "span",
  value,
  onChange,
  previewMode,
  className = "",
  style = {},
  label = "Text",
  singleLine = false,
  id,
}) => {
  return (
    <ToolkitText
      id={id}
      tag={tag}
      value={value}
      onChange={onChange}
      previewMode={previewMode}
      className={className}
      style={style}
      label={label}
      singleLine={singleLine}
    />
  );
};

const SectionTitle = ({ children, onChange, previewMode, color = "#1f1f1f" }) => (
  <div className="flex items-center justify-center gap-4 sm:gap-5 mb-6 sm:mb-8">
    <span className="hidden xs:block w-8 sm:w-14 h-px" style={{ background: color }} />
    <Editable
      tag="h2"
      value={children}
      onChange={onChange}
      previewMode={previewMode}
      className="text-xl sm:text-[26px] tracking-wide font-normal text-center"
      style={{ color, fontFamily: FONT_STACK, letterSpacing: "0.04em" }}
    />
    <span className="hidden xs:block w-8 sm:w-14 h-px" style={{ background: color }} />
  </div>
);

const useUpdater = (block, onUpdate) => {
  const set = (patch) => onUpdate?.((b) => ({ ...b, ...patch }));
  const setIn = (key, idx, patch) =>
    onUpdate?.((b) => ({
      ...b,
      [key]: (b[key] || []).map((it, i) => (i === idx ? { ...it, ...patch } : it)),
    }));
  return { set, setIn };
};

/* ───────────────────────── 1. HEADER ───────────────────────── */

export const THEOBROMA_NAV = ["Home", "About Us", "Products", "Order Now", "Contact", "Speciality Cakes", "Blogs"];

export function TheobromaSiteHeader({
  logo,
  siteName = "Theobroma",
  pages = [],
  currentPageId,
  onSelectPage,
  cartCount = 0,
  onOpenCart,
  onOpenBooking,
  previewMode,
  headerData = {},
  onUpdateHeader,
}) {
  useTheobromaTheme(headerData);
  const [cropSrc, setCropSrc] = useState(null);
  const fileInputRef = useRef(null);
  const effectiveLogo = headerData?.tbLogo || headerData?.logo || logo;
  const announcement = headerData.announcement || "Upto Rs. 200 OFF on the First Order. T&C apply";
  const phone = headerData.phone || "8182881881";
  const navItems = pages.length ? pages.map((p) => ({ id: p.id, label: p.name })) : THEOBROMA_NAV.map((n) => ({ id: n, label: n }));

  return (
    <header className="w-full sticky top-0 z-30 shadow-sm overflow-hidden" style={{ fontFamily: FONT_STACK }}>
      {/* Announcement bar */}
      <div style={{ background: MINT_DARK }} className="text-[13px] text-[#1f1f1f] w-full">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-[6%] h-[38px] flex items-center justify-between gap-4 overflow-hidden">
          <Editable
            value={announcement}
            onChange={(v) => onUpdateHeader?.({ announcement: v })}
            previewMode={previewMode}
            className="truncate font-normal min-w-0 flex-1"
          />
          <div className="hidden sm:flex items-center gap-5 shrink-0">
            <span className="flex items-center gap-1.5 whitespace-nowrap">
              <MapPin className="w-3.5 h-3.5 shrink-0" /> Our stores
            </span>
            <span className="flex items-center gap-1.5 whitespace-nowrap">
              <Phone className="w-3.5 h-3.5 shrink-0" />
              <Editable value={phone} onChange={(v) => onUpdateHeader?.({ phone: v })} previewMode={previewMode} />
            </span>
          </div>
        </div>
      </div>

      {/* Main bar */}
      <div style={{ background: MINT }} className="border-b border-black/5 w-full">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-[6%] py-2.5 flex items-center gap-3 sm:gap-4 flex-wrap md:flex-nowrap">
          {/* Logo Area */}
          <div className="shrink-0 flex items-center justify-center h-[70px] w-[208px] max-w-[46vw] relative group/logo px-2 rounded-xl transition-all" style={{ background: PINK }}>
            {effectiveLogo ? (
              <div className="relative flex items-center justify-center w-full h-full">
                <img
                  src={effectiveLogo}
                  alt={siteName}
                  className="max-h-[62px] max-w-[190px] object-contain drop-shadow-xs"
                />
                {!previewMode && (
                  <div className="absolute inset-0 bg-black/60 opacity-0 group-hover/logo:opacity-100 transition-opacity rounded-lg flex items-center justify-center gap-1.5 z-10 p-1">
                    <button
                      type="button"
                      onClick={() => setCropSrc(effectiveLogo)}
                      className="px-2 py-1 rounded-md bg-white hover:bg-slate-100 text-slate-800 text-[11px] font-bold shadow-xs flex items-center gap-1 cursor-pointer active:scale-95 transition-all"
                      title="Crop your logo (circle, rounded, or sharp)"
                    >
                      <Crop className="w-3 h-3 text-blue-600" />
                      <span>Crop</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="px-2 py-1 rounded-md bg-white hover:bg-slate-100 text-slate-800 text-[11px] font-bold shadow-xs flex items-center gap-1 cursor-pointer active:scale-95 transition-all"
                      title="Upload and crop new logo"
                    >
                      <Upload className="w-3 h-3 text-purple-600" />
                      <span>Change</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onUpdateHeader?.({ logo: "", tbLogo: "" })}
                      className="p-1 rounded-md bg-red-600 hover:bg-red-700 text-white shadow-xs cursor-pointer active:scale-95 transition-all"
                      title="Remove logo"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div
                className="relative group/brand flex items-center justify-center w-full h-full cursor-pointer"
                onClick={() => !previewMode && fileInputRef.current?.click()}
                title={previewMode ? undefined : "Click to upload and crop brand logo"}
              >
                <span
                  className="text-white text-[34px] leading-none select-none"
                  style={{ fontFamily: "'Brush Script MT', 'Segoe Script', cursive", textShadow: "1px 1px 0 #c98a8c" }}
                >
                  theobroma
                </span>
                {!previewMode && (
                  <div className="absolute inset-0 bg-black/55 opacity-0 group-hover/brand:opacity-100 transition-opacity rounded-lg flex items-center justify-center gap-1.5 text-white text-[11px] font-bold shadow-xs">
                    <Upload className="w-3.5 h-3.5 text-pink-200" />
                    <span>+ Upload Logo</span>
                  </div>
                )}
              </div>
            )}
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={async (e) => {
              const file = e.target.files?.[0];
              e.target.value = "";
              if (!file) return;
              try {
                const dataUrl = await readResized(file, 1200);
                setCropSrc(dataUrl);
              } catch {
                const reader = new FileReader();
                reader.onload = (ev) => setCropSrc(ev.target?.result);
                reader.readAsDataURL(file);
              }
            }}
          />

          {cropSrc && (
            <LogoCropModal
              src={cropSrc}
              onClose={() => setCropSrc(null)}
              onApply={(url) => {
                onUpdateHeader?.({ logo: url, tbLogo: url });
                setCropSrc(null);
              }}
            />
          )}

          {/* Search */}
          <div className="flex-1 min-w-0 order-last md:order-none w-full md:w-auto">
            <div className="bg-white rounded-xl h-[55px] flex items-center px-4 gap-3">
              <Search className="w-4 h-4 text-gray-400 shrink-0" />
              <input
                type="text"
                placeholder="Search for items, collections or pages"
                className="flex-1 min-w-0 bg-transparent outline-none text-[15px] text-gray-700 placeholder:text-gray-400"
              />
              <Mic className="w-4 h-4 shrink-0" style={{ color: MINT }} />
            </div>
          </div>

          {/* Booking & Cart */}
          <div className="flex items-center gap-2.5 shrink-0 ml-auto md:ml-0">
            {onOpenBooking && (
              <button
                type="button"
                onClick={onOpenBooking}
                className="hidden sm:inline-flex items-center gap-2 h-[55px] px-4 rounded-xl border border-black/15 bg-white text-[#1f1f1f] text-[14px] font-semibold hover:bg-black/5 transition-colors cursor-pointer shadow-xs whitespace-nowrap"
              >
                <Calendar className="w-4 h-4 text-[#8b3a1e]" />
                <span>Book Table / Event</span>
              </button>
            )}
            <button
              type="button"
              onClick={onOpenCart}
              className="flex items-center gap-2 h-[55px] px-5 rounded-xl bg-black text-white text-[15px] font-semibold hover:bg-neutral-800 transition-colors cursor-pointer whitespace-nowrap"
            >
              <ShoppingCart className="w-[18px] h-[18px]" /> Cart
              {cartCount > 0 && (
                <span className="ml-0.5 min-w-[20px] h-5 px-1.5 rounded-full bg-white text-black text-[11px] font-bold flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Nav row */}
        <nav className="border-t border-black/5 w-full overflow-hidden">
          <ul className="max-w-[1400px] mx-auto px-4 h-[54px] flex items-center justify-start sm:justify-center gap-4 sm:gap-9 overflow-x-auto whitespace-nowrap no-scrollbar">
            {navItems.map((item) => {
              const active = currentPageId != null && item.id === currentPageId;
              return (
                <li key={item.id} className="shrink-0">
                  <button
                    type="button"
                    onClick={() => onSelectPage?.(item.id)}
                    className={`text-[15px] text-[#1f1f1f] hover:opacity-70 transition-opacity ${active ? "font-semibold" : "font-medium"}`}
                  >
                    {item.label}
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>
    </header>
  );
}

/* ───────────────────────── 2. HERO CAROUSEL ───────────────────────── */

const DEFAULT_SLIDES = [
  {
    image: "https://images.unsplash.com/photo-1481391319762-47dff72954d9?auto=format&fit=crop&w=1800&q=80",
    bg: "linear-gradient(135deg,#f7dcc6 0%,#f3cdb4 100%)",
    title: "So many ways to fall for chocolate!",
    subtitle: "OUR NEW CHOCOLATE RANGE IS NOW LIVE",
    cta: "ORDER NOW",
    color: BROWN,
    ctaBorder: BROWN,
  },
  {
    image: "https://images.unsplash.com/photo-1533134242443-d4fd215305ad?auto=format&fit=crop&w=1800&q=80",
    bg: "linear-gradient(135deg,#a9d3c1 0%,#8fc3ac 100%)",
    title: "Slice into endless Cheesecake delight!",
    subtitle: "PICK FROM OUR SWEET TREATS",
    cta: "ORDER NOW",
    color: "#ffffff",
    ctaBorder: "#b8963f",
    ctaText: "#a8842f",
  },
];

export function TheobromaHeroCarouselBlock({ block, onUpdate, previewMode }) {
  const slides = block.slides?.length ? block.slides : DEFAULT_SLIDES;
  const [idx, setIdx] = useState(0);
  const timer = useRef(null);
  const { setIn } = useUpdater(block, onUpdate);

  useEffect(() => {
    if (!previewMode || slides.length < 2) return undefined;
    timer.current = setInterval(() => setIdx((i) => (i + 1) % slides.length), 5000);
    return () => clearInterval(timer.current);
  }, [previewMode, slides.length]);

  const s = slides[idx] || slides[0];
  const patch = (p) => {
    if (!block.slides?.length) onUpdate?.((b) => ({ ...b, slides: DEFAULT_SLIDES.map((d, i) => (i === idx ? { ...d, ...p } : d)) }));
    else setIn("slides", idx, p);
  };

  const addSlide = () => {
    const newSlide = {
      image: "https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=1800&q=80",
      bg: "linear-gradient(135deg,#f7dcc6 0%,#f3cdb4 100%)",
      title: "Fresh Handcrafted Treats Every Day",
      subtitle: "EXPLORE OUR SIGNATURE RANGE",
      cta: "ORDER NOW",
      color: BROWN,
      ctaBorder: BROWN,
    };
    const curSlides = block.slides?.length ? block.slides : DEFAULT_SLIDES;
    onUpdate?.((b) => ({ ...b, slides: [...curSlides, newSlide] }));
    setIdx(curSlides.length);
  };

  return (
    <section className="w-full bg-white px-3 sm:px-[14px] pt-6 pb-3 overflow-hidden" style={{ fontFamily: FONT_STACK }}>
      <div
        className="relative w-full overflow-hidden rounded-[18px] aspect-[16/9] sm:aspect-[2.45/1]"
        style={{ background: s.bg }}
      >
        {/* photo on the left ~60% */}
        <div
          className="absolute inset-y-0 left-0 w-[62%] overflow-hidden"
          style={{
            WebkitMaskImage: "linear-gradient(to right,#000 78%,transparent 100%)",
            maskImage: "linear-gradient(to right,#000 78%,transparent 100%)",
          }}
        >
          <ToolkitImage
            src={s.image}
            alt={s.title || "Slide Image"}
            previewMode={previewMode}
            onImageChange={(url) => patch({ image: url })}
            onRemove={slides.length > 1 ? () => {
              const next = slides.filter((_, i) => i !== idx);
              onUpdate?.((b) => ({ ...b, slides: next }));
              setIdx(Math.max(0, idx - 1));
            } : undefined}
            className="w-full h-full object-cover"
          />
        </div>

        {/* copy on the right */}
        <div className="absolute inset-y-0 right-0 w-[48%] pr-[4%] flex flex-col items-end justify-center text-right gap-2 sm:gap-4 pointer-events-none">
          <div className="pointer-events-auto flex flex-col items-end gap-2 sm:gap-4">
            <Editable
              tag="h3"
              value={s.title}
              onChange={(v) => patch({ title: v })}
              previewMode={previewMode}
              className="text-[clamp(20px,3.6vw,54px)] leading-[1.08] font-semibold max-w-[92%]"
              style={{ color: s.color, fontFamily: DISPLAY_STACK, textShadow: "0 2px 0 rgba(255,255,255,0.55)" }}
            />
            <Editable
              tag="p"
              value={s.subtitle}
              onChange={(v) => patch({ subtitle: v })}
              previewMode={previewMode}
              className="text-[clamp(11px,1.7vw,26px)] tracking-wide leading-tight max-w-[80%]"
              style={{ color: s.color, fontFamily: DISPLAY_STACK }}
            />
            <button
              type="button"
              onClick={() => document.getElementById("theobroma-range")?.scrollIntoView({ behavior: "smooth" })}
              className="mt-1 sm:mt-6 rounded-full bg-white px-[clamp(16px,3vw,52px)] py-[clamp(6px,1.1vw,16px)] text-[clamp(12px,2vw,30px)] font-semibold border-2 hover:scale-[1.03] transition-transform"
              style={{ color: s.ctaText || BROWN, borderColor: s.ctaBorder || BROWN, fontFamily: DISPLAY_STACK }}
            >
              <Editable value={s.cta} onChange={(v) => patch({ cta: v })} previewMode={previewMode} />
            </button>
          </div>
        </div>

        {slides.length > 1 && !previewMode && (
          <>
            <button
              type="button"
              onClick={() => setIdx((i) => (i - 1 + slides.length) % slides.length)}
              className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/80 hover:bg-white flex items-center justify-center shadow"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => setIdx((i) => (i + 1) % slides.length)}
              className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/80 hover:bg-white flex items-center justify-center shadow"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </>
        )}
      </div>

      {/* dots */}
      <div className="flex items-center justify-center gap-2 mt-4">
        {slides.map((_, i) => (
          <button
            key={i}
            type="button"
            aria-label={`Slide ${i + 1}`}
            onClick={() => setIdx(i)}
            className="h-2.5 rounded-full transition-all"
            style={{ width: i === idx ? 26 : 10, background: i === idx ? MINT : "#c9ced3" }}
          />
        ))}
        {!previewMode && (
          <button
            type="button"
            onClick={addSlide}
            className="ml-3 text-[12px] px-2.5 py-0.5 rounded-full bg-[#8b3a1e] text-white font-medium hover:opacity-90 shadow-sm transition"
          >
            + Add Slide
          </button>
        )}
      </div>
    </section>
  );
}

/* ───────────────────────── 3. OUR PRODUCTS GRID ───────────────────────── */

const DEFAULT_CATEGORIES = [
  { name: "Combos", image: "https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=700&q=75" },
  { name: "Cakes", image: "https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=700&q=75" },
  { name: "Pastries", image: "https://images.unsplash.com/photo-1586985289688-ca3cf47d3e6e?auto=format&fit=crop&w=700&q=75" },
  { name: "Brownies", image: "https://images.unsplash.com/photo-1564355808539-22fda35bed7e?auto=format&fit=crop&w=700&q=75" },
  { name: "Cheesecakes", image: "https://images.unsplash.com/photo-1533134242443-d4fd215305ad?auto=format&fit=crop&w=700&q=75" },
  { name: "Savouries", image: "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=700&q=75" },
  { name: "Cookies", image: "https://images.unsplash.com/photo-1499636136210-6f4ee915583e?auto=format&fit=crop&w=700&q=75" },
  { name: "Desserts", image: "https://images.unsplash.com/photo-1551024506-0bccd828d307?auto=format&fit=crop&w=700&q=75" },
];

export function TheobromaProductsBlock({ block, onUpdate, previewMode }) {
  const cats = block.categories?.length ? block.categories : DEFAULT_CATEGORIES;
  const { set } = useUpdater(block, onUpdate);
  const setCat = (i, p) => set({ categories: cats.map((c, j) => (j === i ? { ...c, ...p } : c)) });
  const removeCat = (i) => set({ categories: cats.filter((_, j) => j !== i) });
  const addCat = (preset) => {
    const newCat = {
      name: preset?.label || "New Category",
      image: preset?.url || "https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=700&q=75",
    };
    set({ categories: [...cats, newCat] });
  };

  return (
    <section className="w-full px-4 sm:px-[6%] py-10 sm:py-12 overflow-hidden" style={{ background: MINT_SOFT, fontFamily: FONT_STACK }}>
      <SectionTitle previewMode={previewMode} onChange={(v) => set({ title: v })}>
        {block.title || "Our Products"}
      </SectionTitle>
      <div className="max-w-[1180px] mx-auto grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-7">
        {cats.map((c, i) => (
          <div key={i} className="bg-white rounded-2xl p-3 shadow-[0_2px_10px_rgba(0,0,0,0.05)] hover:shadow-lg transition-shadow relative group">
            {!previewMode && cats.length > 1 && (
              <button
                type="button"
                title="Delete category"
                onClick={(e) => {
                  e.stopPropagation();
                  removeCat(i);
                }}
                className="absolute top-2 right-2 z-20 w-6 h-6 rounded-full bg-white/95 shadow-md flex items-center justify-center text-rose-600 hover:bg-rose-50 transition cursor-pointer"
              >
                <Trash2 className="w-3 h-3" />
              </button>
            )}
            <div className="aspect-[1/1] rounded-xl overflow-hidden bg-gray-100 relative">
              <EditableImage
                src={c.image}
                alt={c.name}
                previewMode={previewMode}
                onChange={(url) => setCat(i, { image: url })}
                className="w-full h-full object-cover"
              />
            </div>
            <Editable
              tag="p"
              value={c.name}
              onChange={(v) => setCat(i, { name: v })}
              previewMode={previewMode}
              className="text-center text-[15px] font-medium text-[#1f1f1f] pt-3 pb-1"
            />
          </div>
        ))}
        {!previewMode && (
          <AddPictureCard
            onAdd={addCat}
            label="Add Category"
            previewMode={previewMode}
            className="min-h-[200px]"
          />
        )}
      </div>
      <div className="flex justify-center mt-8">
        <button type="button" className="px-10 py-3 rounded-xl text-[15px] font-semibold text-[#1f1f1f]" style={{ background: MINT }}>
          View All
        </button>
      </div>
    </section>
  );
}

/* ───────────────────────── 4. PROMOS ───────────────────────── */

const DEFAULT_PROMOS = [
  { amount: "Rs.125 OFF", cond: "ON ORDERS ABOVE ₹1000", code: "NEW125" },
  { amount: "Rs.200 OFF", cond: "ON ORDERS ABOVE ₹1500", code: "NEW200" },
  { amount: "Rs.40 OFF", cond: "ON ORDERS ABOVE ₹500", code: "THB40" },
];

export function TheobromaPromosBlock({ block, onUpdate, previewMode }) {
  const promos = block.promos?.length ? block.promos : DEFAULT_PROMOS;
  const { set } = useUpdater(block, onUpdate);
  const setPromo = (i, p) => set({ promos: promos.map((c, j) => (j === i ? { ...c, ...p } : c)) });

  return (
    <section className="w-full px-4 sm:px-[5%] py-10 overflow-hidden" style={{ background: MINT_SOFT, fontFamily: FONT_STACK }}>
      <SectionTitle previewMode={previewMode} onChange={(v) => set({ title: v })}>
        {block.title || "Promos"}
      </SectionTitle>
      <div className="max-w-[1400px] mx-auto grid grid-cols-1 md:grid-cols-3 gap-5">
        {promos.map((p, i) => (
          <div
            key={i}
            className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-white to-[#f3f8f6] px-7 py-5 shadow-[0_4px_14px_rgba(0,0,0,0.06)]"
          >
            <Percent
              className="absolute -right-3 -bottom-4 w-28 h-28 rotate-[-8deg]"
              style={{ color: MINT }}
              strokeWidth={2.4}
            />
            <Editable
              tag="h4"
              value={p.amount}
              onChange={(v) => setPromo(i, { amount: v })}
              previewMode={previewMode}
              className="text-[28px] font-bold text-[#1f1f1f] leading-tight"
            />
            <Editable
              tag="p"
              value={p.cond}
              onChange={(v) => setPromo(i, { cond: v })}
              previewMode={previewMode}
              className="text-[14px] text-[#1f1f1f] mt-0.5"
            />
            <div
              className="inline-flex items-center gap-1 mt-3 px-4 py-1 rounded-full border-2 text-[13px] font-semibold"
              style={{ borderColor: MINT, color: "#7fc3ab" }}
            >
              Use Code&nbsp;
              <Editable value={p.code} onChange={(v) => setPromo(i, { code: v })} previewMode={previewMode} />
            </div>
          </div>
        ))}
      </div>
      <div className="flex items-center justify-center gap-2 mt-5">
        {Array.from({ length: 9 }).map((_, i) => (
          <span key={i} className="w-2.5 h-2.5 rounded-full" style={{ background: i === 3 ? MINT : "#c9ced3" }} />
        ))}
      </div>
    </section>
  );
}

/* ───────────────────────── 5. PRODUCT RANGE ("Cheesecake Range") ───────────────────────── */

const DEFAULT_RANGE_ITEMS = [
  { name: "Blueberry Cheesecake [500g]", price: 850, veg: true, image: "https://images.unsplash.com/photo-1533134242443-d4fd215305ad?auto=format&fit=crop&w=600&q=75" },
  { name: "Blueberry Cheesecake Jar", price: 195, veg: true, image: "https://images.unsplash.com/photo-1488477181946-6428a0291777?auto=format&fit=crop&w=600&q=75" },
  { name: "Lotus Biscoff Bento Cheesecake [320g]", price: 595, veg: true, image: "https://images.unsplash.com/photo-1565958011703-44f9829ba187?auto=format&fit=crop&w=600&q=75" },
  { name: "Lotus Biscoff Cheesecake Tub [200g]", price: 375, veg: true, image: "https://images.unsplash.com/photo-1551024506-0bccd828d307?auto=format&fit=crop&w=600&q=75" },
  { name: "New York Style Baked Cheesecake [500g]", price: 725, veg: false, image: "https://images.unsplash.com/photo-1524351199678-941a58a3df50?auto=format&fit=crop&w=600&q=75" },
];
const DEFAULT_RANGE_SIDE = "https://images.unsplash.com/photo-1488477181946-6428a0291777?auto=format&fit=crop&w=600&q=75";

const VegMark = ({ veg }) => (
  <span
    className="inline-flex items-center justify-center w-[18px] h-[18px] rounded-[3px] border-2 bg-white"
    style={{ borderColor: veg ? "#1aa54b" : "#c62828" }}
  >
    {veg ? (
      <span className="w-2 h-2 rounded-full" style={{ background: "#1aa54b" }} />
    ) : (
      <span
        className="w-0 h-0"
        style={{ borderLeft: "4px solid transparent", borderRight: "4px solid transparent", borderBottom: "7px solid #c62828" }}
      />
    )}
  </span>
);

export function TheobromaRangeBlock({ block, onUpdate, previewMode, siteId }) {
  const items = block.items?.length ? block.items : DEFAULT_RANGE_ITEMS;
  const scroller = useRef(null);
  const { set } = useUpdater(block, onUpdate);
  const setItem = (i, p) => set({ items: items.map((c, j) => (j === i ? { ...c, ...p } : c)) });
  const removeItem = (i) => set({ items: items.filter((_, j) => j !== i) });
  const addItem = (preset) => {
    const newItem = {
      name: preset?.label || "New Cheesecake",
      price: 495,
      veg: true,
      image: preset?.url || "https://images.unsplash.com/photo-1533134242443-d4fd215305ad?auto=format&fit=crop&w=600&q=75",
    };
    set({ items: [...items, newItem] });
  };

  const handleAdd = (it, i) => {
    addToCart(siteId || "theobroma", {
      id: `theobroma-range-${i}-${it.name}`,
      name: it.name,
      price: `₹${it.price}`,
      numericPrice: Number(it.price) || 0,
      desc: "",
      image: it.image,
      qty: 1,
    });
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("site_cart_notification", { detail: { message: `${it.name} added to cart` } }));
    }
  };

  return (
    <section id="theobroma-range" className="w-full px-4 sm:px-[6%] py-10 overflow-hidden" style={{ background: MINT_SOFT, fontFamily: FONT_STACK }}>
      <SectionTitle previewMode={previewMode} onChange={(v) => set({ title: v })}>
        {block.title || "Cheesecake Range"}
      </SectionTitle>

      <div className="max-w-[1400px] mx-auto w-full min-w-0 overflow-hidden relative">
        <div ref={scroller} className="flex gap-4 overflow-x-auto pb-3 snap-x [scrollbar-width:none] [&::-webkit-scrollbar]:hidden items-stretch w-full">
          {/* tall feature photo with matching card box */}
          {((block.sideImage === undefined ? DEFAULT_RANGE_SIDE : block.sideImage) || !previewMode) && (
            <div className="hidden sm:block shrink-0 w-[198px] snap-start bg-white rounded-2xl p-[10px] shadow-[0_2px_10px_rgba(0,0,0,0.05)] relative group flex flex-col">
              <div className="w-full h-full rounded-xl overflow-hidden bg-gray-100 relative flex-1 min-h-0">
                <EditableImage
                  src={block.sideImage === undefined ? DEFAULT_RANGE_SIDE : block.sideImage}
                  alt="Special Range"
                  previewMode={previewMode}
                  onChange={(url) => set({ sideImage: url })}
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          )}

          {items.map((it, i) => (
            <article
              key={i}
              className="shrink-0 w-[198px] snap-start bg-white rounded-2xl p-[10px] flex flex-col shadow-[0_2px_10px_rgba(0,0,0,0.05)] relative group"
            >
              {!previewMode && items.length > 1 && (
                <button
                  type="button"
                  title="Delete item"
                  onClick={(e) => {
                    e.stopPropagation();
                    removeItem(i);
                  }}
                  className="absolute top-2 right-2 z-20 w-6 h-6 rounded-full bg-white/95 shadow-md flex items-center justify-center text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              )}
              <div className="aspect-square rounded-xl overflow-hidden bg-gray-100 relative">
                <EditableImage
                  src={it.image}
                  alt={it.name}
                  previewMode={previewMode}
                  onChange={(url) => setItem(i, { image: url })}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="mt-3">
                <VegMark veg={it.veg} />
              </div>
              <Editable
                tag="h4"
                value={it.name}
                onChange={(v) => setItem(i, { name: v })}
                previewMode={previewMode}
                className="text-[13.5px] font-bold text-[#1f1f1f] leading-snug mt-2 min-h-[38px]"
              />
              <div className="flex items-center justify-between mt-auto pt-6">
                <span className="text-[14.5px] font-bold text-[#1f1f1f]">
                  ₹
                  <Editable
                    value={String(it.price)}
                    onChange={(v) => setItem(i, { price: Number(String(v).replace(/[^\d.]/g, "")) || 0 })}
                    previewMode={previewMode}
                  />
                </span>
                <button
                  type="button"
                  onClick={() => handleAdd(it, i)}
                  className="px-4 py-2 rounded-xl text-[14px] font-semibold text-[#1f1f1f] hover:brightness-95 active:scale-95 transition"
                  style={{ background: MINT }}
                >
                  Add +
                </button>
              </div>
            </article>
          ))}
          {!previewMode && (
            <div className="shrink-0 w-[198px] snap-start flex">
              <AddPictureCard
                onAdd={addItem}
                label="Add Item"
                previewMode={previewMode}
                className="h-full min-h-[300px] w-full"
              />
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────── 6. LOYALTY BANNER ───────────────────────── */

export function TheobromaLoyaltyBlock({ block, onUpdate, previewMode }) {
  const { set } = useUpdater(block, onUpdate);
  return (
    <section className="w-full px-4 sm:px-[6%] py-7 overflow-hidden" style={{ background: MINT_SOFT, fontFamily: FONT_STACK }}>
      <div
        className="relative max-w-[1380px] mx-auto rounded-[20px] overflow-hidden flex flex-col md:flex-row shadow-[0_8px_18px_rgba(0,0,0,0.12)]"
        style={{ background: PINK }}
      >
        <div className="md:w-[42%] flex items-center justify-center px-6 py-8 relative">
          <span className="absolute left-[38%] top-6 text-[28px]" style={{ color: BROWN }}>✦</span>
          <Editable
            tag="h3"
            value={block.title || "From Cravings to Savings!"}
            onChange={(v) => set({ title: v })}
            previewMode={previewMode}
            className="text-[clamp(30px,4.2vw,58px)] leading-[1.02] font-semibold"
            style={{ color: BROWN, fontFamily: DISPLAY_STACK, textShadow: "0 2px 0 rgba(255,255,255,0.7)" }}
          />
        </div>
        <div
          className="flex-1 m-3 md:my-3 md:mr-3 md:ml-0 rounded-[18px] px-6 py-8 flex flex-col items-center justify-center text-center gap-5"
          style={{ background: "#fdeeec" }}
        >
          <Editable
            tag="p"
            value={block.text || "Earn brownie points every time you order and redeem them on your next order!"}
            onChange={(v) => set({ text: v })}
            previewMode={previewMode}
            className="text-[clamp(18px,2.2vw,30px)] leading-snug max-w-[620px]"
            style={{ color: BROWN, fontFamily: DISPLAY_STACK }}
          />
          <button
            type="button"
            className="px-8 py-2 rounded-full border-2 text-[clamp(16px,1.8vw,26px)] font-semibold"
            style={{ background: PINK, color: BROWN, borderColor: BROWN, fontFamily: DISPLAY_STACK }}
          >
            <Editable value={block.cta || "Start Earning"} onChange={(v) => set({ cta: v })} previewMode={previewMode} />
          </button>
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────── 7. TESTIMONIALS ───────────────────────── */

const DEFAULT_TESTIMONIALS = [
  { text: "The brownies are unreal — fudgy, rich and never too sweet. My go-to for every celebration.", name: "Ananya R." },
  { text: "Ordered a cheesecake at the last minute and it arrived fresh and perfectly packed. Loved it!", name: "Karthik S." },
  { text: "Best patisserie in town. The red velvet pastry is my weekly treat.", name: "Meera P." },
];

export function TheobromaTestimonialsBlock({ block, onUpdate, previewMode }) {
  const items = block.items?.length ? block.items : DEFAULT_TESTIMONIALS;
  const [idx, setIdx] = useState(0);
  const { set } = useUpdater(block, onUpdate);
  const cur = items[idx] || items[0];
  const setCur = (p) => set({ items: items.map((c, j) => (j === idx ? { ...c, ...p } : c)) });

  useEffect(() => {
    if (!previewMode || items.length < 2) return undefined;
    const t = setInterval(() => setIdx((i) => (i + 1) % items.length), 6000);
    return () => clearInterval(t);
  }, [previewMode, items.length]);

  return (
    <section className="w-full bg-white px-4 sm:px-[6%] py-10 overflow-hidden" style={{ fontFamily: FONT_STACK }}>
      <SectionTitle previewMode={previewMode} onChange={(v) => set({ title: v })}>
        {block.title || "Testimonials"}
      </SectionTitle>
      <div className="max-w-[985px] mx-auto rounded-2xl border border-gray-200 px-6 sm:px-14 py-9 text-center">
        <div className="text-[44px] leading-none font-serif italic mb-2" style={{ color: MINT }}>
          ”
        </div>
        <Editable
          tag="p"
          value={cur.text}
          onChange={(v) => setCur({ text: v })}
          previewMode={previewMode}
          className="text-[16px] sm:text-[18px] text-gray-700 leading-relaxed"
        />
        <Editable
          tag="p"
          value={`— ${cur.name}`}
          onChange={(v) => setCur({ name: v.replace(/^—\s*/, "") })}
          previewMode={previewMode}
          className="mt-4 text-[14px] font-semibold text-[#1f1f1f]"
        />
        <div className="flex items-center justify-center gap-2 mt-5">
          {items.map((_, i) => (
            <button
              key={i}
              type="button"
              aria-label={`Testimonial ${i + 1}`}
              onClick={() => setIdx(i)}
              className="w-2.5 h-2.5 rounded-full"
              style={{ background: i === idx ? MINT : "#c9ced3" }}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────── 8. FOOTER ───────────────────────── */

const FOOTER_LINKS = [
  "FAQ", "Careers", "CSR", "Nutritional Information", "Terms & Conditions", "Promo Codes",
  "Refund Policy", "Cookie Policy", "Sitemap", "Our Story", "Corporate Gifting",
];
const FOOTER_STORES = [
  "Agra", "Ahmedabad", "Ambala", "Amritsar", "Anand", "Bangalore", "BAREILLY", "Bengaluru", "Bhilai", "Bhopal",
  "Bilaspur", "Chandigarh", "Chennai", "Coimbatore", "Dehradun", "Dombivali", "Faridabad", "Gandhinagar",
  "Gautam Buddha Nagar", "Ghaziabad", "Goa", "Greater Noida", "Gurugram", "Haridwar", "Hosur", "Hyderabad",
  "Indore", "Jaipur", "Jalandhar", "Kanpur", "Karnal", "Kharar", "Lucknow", "Ludhiana", "Margoa", "Meerut",
  "Mohali", "Mumbai", "Mysuru", "Nagpur", "Nashik", "Navi Mumbai", "New Delhi", "Noida", "Panaji", "Panchkula",
  "Panipat", "Patiala", "Pondicherry", "Prayagraj", "Pune", "Raipur", "Rajkot", "Rohtak", "Surat", "Thane",
  "Tiruppur", "Udaipur", "Vadodara", "Varanasi", "Vijayawada", "Zirakpur",
];

export function TheobromaSiteFooter({ siteName = "Theobroma", previewMode }) {
  const [top, setTop] = useState(false);
  return (
    <footer className="w-full relative overflow-hidden" style={{ fontFamily: FONT_STACK }}>
      <div style={{ background: MINT }} className="px-6 sm:px-[4%] pt-10 pb-6 text-[#1f1f1f]">
        <div className="max-w-[1400px] mx-auto grid grid-cols-1 md:grid-cols-2 gap-10">
          <ul className="space-y-3 text-[14px]">
            {FOOTER_LINKS.map((l) => (
              <li key={l}>
                <a href="#" onClick={(e) => e.preventDefault()} className="hover:underline">
                  {l}
                </a>
              </li>
            ))}
          </ul>
          <div className="md:pl-[8%]">
            <p className="text-[14px] font-semibold mb-3">Follow us</p>
            <div className="flex items-center gap-3">
              <span className="w-6 h-6 rounded-full bg-black text-white text-[13px] font-bold flex items-center justify-center">f</span>
              <span className="w-6 h-6 rounded-md border-2 border-black flex items-center justify-center">
                <span className="w-2.5 h-2.5 rounded-full border-2 border-black" />
              </span>
            </div>
          </div>
        </div>

        <div className="max-w-[1400px] mx-auto mt-8 pt-5 border-t border-black/10 text-[13.5px] leading-7 break-words overflow-hidden">
          <strong>OUR STORES - </strong>
          {FOOTER_STORES.map((c, i) => (
            <React.Fragment key={c}>
              <a href="#" onClick={(e) => e.preventDefault()} className="hover:underline">
                {c}
              </a>
              {i < FOOTER_STORES.length - 1 && <span className="mx-1.5">|</span>}
            </React.Fragment>
          ))}
        </div>

        <details className="max-w-[1400px] mx-auto mt-5 pt-4 border-t border-black/10 text-[14px]">
          <summary className="cursor-pointer font-bold">About {siteName} Patisserie</summary>
          <Editable
            tag="p"
            value="Theobroma means 'Food of the Gods' in Greek. From our iconic fudge brownies to celebration cakes, cheesecakes and freshly baked savouries, everything is made with real butter and single-origin cocoa."
            onChange={() => {}}
            previewMode={previewMode}
            className="mt-3 text-[13.5px] leading-relaxed max-w-[900px]"
          />
        </details>
      </div>

      <div className="bg-white text-center py-4 text-[15px] font-medium text-[#1f1f1f] flex items-center justify-center gap-2 flex-wrap">
        Powered By
        <span className="text-[22px] font-extrabold tracking-tight" style={{ color: "#1c7a4d" }}>
          uEngage
        </span>
        <span className="inline-flex items-center justify-center w-4 h-4 rounded-full bg-black text-white text-[10px]">c</span>
        Copyright. All Rights Reserved
      </div>

      {/* scroll-to-top */}
      <button
        type="button"
        aria-label="Back to top"
        onClick={(e) => {
          const el = e.currentTarget.closest(".site-content-scroll");
          (el || window).scrollTo({ top: 0, behavior: "smooth" });
          setTop(!top);
        }}
        className="absolute right-6 -top-16 w-12 h-12 rounded-full bg-white shadow-lg flex items-center justify-center hover:scale-105 transition-transform"
      >
        <ChevronUp className="w-5 h-5" />
      </button>
    </footer>
  );
}

/* ───────────────────────── 9. THEOBROMA TABLE & EVENT BOOKING MODAL ───────────────────────── */

export function TheobromaTableBookingModal({
  isOpen,
  onClose,
  restaurantName = "Theobroma Patisserie",
  onConfirmBooking = () => {},
}) {
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    email: "",
    guests: "2 Guests",
    date: new Date().toISOString().split("T")[0],
    time: "4:00 PM",
    occasion: "High Tea / Birthday Celebration",
    notes: "Please arrange assorted fudge brownies and celebration dessert platter.",
  });
  const [submitted, setSubmitted] = useState(false);
  const [bookingRef, setBookingRef] = useState("");

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    const ref = `THB-${Math.floor(100000 + Math.random() * 900000)}`;
    setBookingRef(ref);
    setSubmitted(true);
    onConfirmBooking({ ...formData, bookingRef: ref, restaurantName });
  };

  const handleReset = () => {
    setSubmitted(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 overflow-y-auto animate-fade-in" style={{ fontFamily: FONT_STACK }}>
      <div className="relative w-full max-w-lg bg-white rounded-2xl shadow-2xl overflow-hidden border border-[#b2e0d0]/60 animate-scale-up">
        {/* Header */}
        <div className="p-6 text-[#1f1f1f] relative" style={{ background: MINT }}>
          <button
            onClick={onClose}
            className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/70 hover:bg-white flex items-center justify-center text-gray-800 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#8b3a1e] mb-1">
            <Sparkles className="w-4 h-4" /> Patisserie Table &amp; High Tea Booking
          </div>
          <h3 className="text-2xl font-bold">{restaurantName}</h3>
          <p className="text-xs text-gray-700 mt-1">Reserve private cafe table or order bespoke celebration dessert catering.</p>
        </div>

        {submitted ? (
          <div className="p-8 text-center space-y-4">
            <div className="w-16 h-16 rounded-full mx-auto flex items-center justify-center shadow-inner" style={{ background: "#e8f3ee", color: "#1c7a4d" }}>
              <CheckCircle2 className="w-10 h-10" />
            </div>
            <h4 className="text-xl font-bold text-gray-900">Reservation Confirmed!</h4>
            <p className="text-xs text-gray-600">
              Your table and dessert platter have been reserved. Confirmation sent to <strong>{formData.phone || formData.email}</strong>.
            </p>
            <div className="p-3.5 rounded-xl border border-dashed border-[#b2e0d0] text-sm text-[#8b3a1e] font-mono font-bold" style={{ background: MINT_SOFT }}>
              Booking Ref: {bookingRef}
            </div>
            <button
              onClick={handleReset}
              className="w-full py-3 rounded-xl text-white font-bold text-sm transition-all shadow-md cursor-pointer"
              style={{ background: BROWN }}
            >
              Done &amp; Return to Menu
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-[11px] font-bold uppercase text-gray-600 mb-1">Guest Name</label>
                <div className="relative">
                  <User className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
                  <input
                    type="text"
                    required
                    placeholder="Your Name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-gray-200 focus:outline-none focus:border-[#8b3a1e]"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[11px] font-bold uppercase text-gray-600 mb-1">Contact Phone</label>
                <div className="relative">
                  <Phone className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
                  <input
                    type="tel"
                    required
                    placeholder="Phone Number"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-gray-200 focus:outline-none focus:border-[#8b3a1e]"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              <div>
                <label className="block text-[11px] font-bold uppercase text-gray-600 mb-1">Guests</label>
                <select
                  value={formData.guests}
                  onChange={(e) => setFormData({ ...formData, guests: e.target.value })}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-gray-200 focus:outline-none focus:border-[#8b3a1e]"
                >
                  <option>1 Guest</option>
                  <option>2 Guests</option>
                  <option>4 Guests</option>
                  <option>6 Guests</option>
                  <option>8+ Guests (Party)</option>
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-bold uppercase text-gray-600 mb-1">Date</label>
                <input
                  type="date"
                  required
                  value={formData.date}
                  onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-gray-200 focus:outline-none focus:border-[#8b3a1e]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold uppercase text-gray-600 mb-1">Time Slot</label>
                <select
                  value={formData.time}
                  onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-gray-200 focus:outline-none focus:border-[#8b3a1e]"
                >
                  <option>11:00 AM</option>
                  <option>1:00 PM</option>
                  <option>4:00 PM (High Tea)</option>
                  <option>6:30 PM</option>
                  <option>8:30 PM</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase text-gray-600 mb-1">Occasion / Pre-Order Notes</label>
              <textarea
                rows={2}
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                placeholder="Mention cake preferences, eggless requirements, or birthday messages..."
                className="w-full p-2.5 text-xs rounded-xl border border-gray-200 focus:outline-none focus:border-[#8b3a1e]"
              />
            </div>

            <div className="pt-2 flex gap-3">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 py-2.5 rounded-xl border border-gray-200 text-xs font-semibold text-gray-600 hover:bg-gray-50 transition cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-1 py-2.5 rounded-xl text-white text-xs font-bold transition shadow-sm cursor-pointer"
                style={{ background: BROWN }}
              >
                Confirm Reservation ✓
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}