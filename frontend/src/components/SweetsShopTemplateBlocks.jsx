import { SocialIcon, fixSocialUrl, SOCIAL_PLATFORMS } from "./SocialLinksKit.jsx";
import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Search, ShoppingCart, ChevronLeft, ChevronRight, Palette, Plus, Trash2, Image as ImageIcon, Instagram, Facebook } from "lucide-react";
import { addToCart } from "../utils/cartStore.js";
import { EditableImage, ImagePickerChip, DblEditable, StyledEditable, EditableRate, QuickAddProductModal, plainNumber, ColorField, readResized } from "./templateEditKit.jsx";

/**
 * Sweets & Snacks Shop template (original design, inspired by the layout of online
 * traditional-sweets stores):
 *   1. Rotating announcement bar + header (nav, centred logo, search, cart)
 *   2. Full-width hero banner slider
 *   3. "New Arrivals" / "Best Sellers" product rows
 *   4. "Featured Collection" tiles
 *   5. About section (photo + 3 promises + button)
 *   6. Promo banner strip
 *   7. Four-column footer
 * Every text and image is editable; colours & fonts come from the Theme panel.
 */

const GREEN = "var(--sw-primary, #0b7a4b)";
const DARK = "var(--sw-dark, #075c38)";
const TINT = "var(--sw-tint, #fff7e8)";
const GOLD = "var(--sw-accent, #d4a017)";
const INK = "var(--sw-ink, #1f1f1f)";
const FONT = "var(--theme-font, 'Figtree', 'Inter', system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif)";
const DISPLAY = "var(--sw-display, 'Playfair Display', Georgia, 'Times New Roman', serif)";

const IMG = (id, w = 800) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=75`;
const PH = {
  sweets: "photo-1599785209707-a456fc1337bb",
  box: "photo-1563729784474-d77dbb933a9e",
  bake: "photo-1509440159596-0249088772ff",
  choc: "photo-1578985545062-69928b1d9587",
  cookie: "photo-1499636136210-6f4ee915583e",
  brownie: "photo-1606313564200-e75d5e30476c",
  pastry: "photo-1555507036-ab1f4038808a",
  cream: "photo-1587314168485-3236d6710814",
};

/* ───────────── helpers ───────────── */

const Editable = StyledEditable;

const useUpdater = (block, onUpdate) => ({ set: (patch) => onUpdate?.((b) => ({ ...b, ...patch })) });

const SectionTitle = ({ children, onChange, previewMode, color = INK }) => (
  <div className="flex items-center justify-center gap-4 mb-7">
    <span className="hidden sm:block w-12 h-px" style={{ background: GOLD }} />
    <Editable tag="h2" value={children} onChange={onChange} previewMode={previewMode}
      className="text-[24px] sm:text-[32px] font-bold text-center" style={{ color, fontFamily: DISPLAY }} />
    <span className="hidden sm:block w-12 h-px" style={{ background: GOLD }} />
  </div>
);

/* ───────────── theme (colours & font) ───────────── */

const SW_DEFAULTS = { primary: "#0b7a4b", dark: "#075c38", tint: "#fff7e8", accent: "#d4a017", ink: "#1f1f1f", font: "serif" };
const SW_FONTS = {
  serif: "'Playfair Display', Georgia, 'Times New Roman', serif",
  sans: "'Figtree', 'Inter', system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif",
  rounded: "'Fredoka', 'Baloo 2', 'Trebuchet MS', 'Segoe UI', sans-serif",
  script: "'Brush Script MT', 'Segoe Script', 'Lucida Handwriting', cursive",
};
const SW_PRESETS = [
  { name: "Heritage Green", primary: "#0b7a4b", dark: "#075c38", tint: "#fff7e8", accent: "#d4a017", ink: "#1f1f1f" },
  { name: "Saffron", primary: "#e07a10", dark: "#b85f08", tint: "#fff3e0", accent: "#7a3b00", ink: "#2b1a08" },
  { name: "Royal Maroon", primary: "#7b1e3a", dark: "#5a1229", tint: "#fdf0f3", accent: "#d4a017", ink: "#2a1018" },
  { name: "Chocolate", primary: "#5b3325", dark: "#3e2218", tint: "#f6ece4", accent: "#c9973a", ink: "#2a1a12" },
  { name: "Navy Gold", primary: "#1e3a8a", dark: "#14275e", tint: "#eef2ff", accent: "#d4a017", ink: "#111827" },
  { name: "Rose", primary: "#c2185b", dark: "#8e1144", tint: "#fde8f0", accent: "#d4a017", ink: "#2a1020" },
];

const useSweetsTheme = (headerData) => {
  const t = { ...SW_DEFAULTS, ...(headerData?.swTheme || {}) };
  useEffect(() => {
    if (typeof document === "undefined") return undefined;
    const root = document.documentElement;
    const vars = {
      "--sw-primary": t.primary, "--sw-dark": t.dark, "--sw-tint": t.tint,
      "--sw-accent": t.accent, "--sw-ink": t.ink, "--sw-display": SW_FONTS[t.font] || SW_FONTS.serif,
    };
    Object.entries(vars).forEach(([k, v]) => root.style.setProperty(k, v));
    return () => Object.keys(vars).forEach((k) => root.style.removeProperty(k));
  }, [t.primary, t.dark, t.tint, t.accent, t.ink, t.font]);
  return t;
};

export function SweetsThemePanel({ headerData = {}, onUpdateHeader, className = "" }) {
  const t = { ...SW_DEFAULTS, ...(headerData.swTheme || {}) };
  const setTheme = (patch) => onUpdateHeader?.((prev) => ({ ...prev, swTheme: { ...(prev.swTheme || {}), ...patch } }));
  return (
    <div className={`space-y-3 ${className}`}>
      <div className="grid grid-cols-3 gap-2">
        {SW_PRESETS.map((pr) => (
          <button key={pr.name} type="button" title={pr.name}
            onClick={() => setTheme({ primary: pr.primary, dark: pr.dark, tint: pr.tint, accent: pr.accent, ink: pr.ink })}
            className="flex flex-col items-center gap-1 text-[10.5px] text-gray-700 hover:opacity-80 text-center">
            <span className="w-full h-7 rounded border border-black/10 flex overflow-hidden">
              <span className="flex-1" style={{ background: pr.primary }} />
              <span className="flex-1" style={{ background: pr.accent }} />
              <span className="flex-1" style={{ background: pr.tint }} />
            </span>
            {pr.name}
          </button>
        ))}
      </div>
      <ColorField label="Main colour (header, buttons)" value={t.primary} onChange={(v) => setTheme({ primary: v })} />
      <ColorField label="Dark shade (footer, top bar)" value={t.dark} onChange={(v) => setTheme({ dark: v })} />
      <ColorField label="Section background" value={t.tint} onChange={(v) => setTheme({ tint: v })} />
      <ColorField label="Accent (lines, highlights)" value={t.accent} onChange={(v) => setTheme({ accent: v })} />
      <ColorField label="Text colour" value={t.ink} onChange={(v) => setTheme({ ink: v })} />
      <label className="flex items-center justify-between gap-3 text-[12px] text-[#1f1f1f]">
        <span>Heading font</span>
        <select value={t.font} onChange={(e) => setTheme({ font: e.target.value })} className="border border-black/20 rounded px-1.5 py-1 text-[12px] bg-white">
          <option value="serif">Elegant serif</option>
          <option value="sans">Modern sans</option>
          <option value="rounded">Friendly rounded</option>
          <option value="script">Handwritten</option>
        </select>
      </label>
      <button type="button" onClick={() => onUpdateHeader?.((prev) => ({ ...prev, swTheme: {} }))}
        className="w-full py-1.5 rounded-md border border-black/15 text-[12px] font-semibold text-[#1f1f1f] hover:bg-gray-50">
        Reset to default
      </button>
    </div>
  );
}

export function SweetsThemeButton({ headerData = {}, onUpdateHeader }) {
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
    return () => { document.removeEventListener("mousedown", onDown); window.removeEventListener("resize", close); };
  }, [open]);
  return (
    <>
      <button ref={btnRef} type="button" onClick={toggle} title="Site colours & font"
        className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold text-white shadow-sm hover:brightness-110 active:scale-95 transition"
        style={{ background: GREEN }}>
        <Palette className="w-3.5 h-3.5" /> Theme
      </button>
      {open && createPortal(
        <div ref={popRef} className="fixed z-[200] w-[290px] max-h-[75vh] overflow-y-auto bg-white rounded-xl shadow-2xl border border-black/10 p-4"
          style={{ top: pos.top, right: pos.right, fontFamily: FONT }}>
          <p className="text-[13px] font-bold text-[#1f1f1f] mb-3">Site colours & font</p>
          <SweetsThemePanel headerData={headerData} onUpdateHeader={onUpdateHeader} />
        </div>,
        document.body
      )}
    </>
  );
}

/* ───────────── 1. HEADER ───────────── */

const DEFAULT_ANNOUNCE = [
  "Enjoy FREE delivery on orders ₹500 and above",
  "Flat 10% off on your first order. Use code: WELCOME",
  "Shipping across India",
];

export function SweetsSiteHeader({
  logo, siteName = "Heritage Sweets", pages = [], currentPageId, onSelectPage,
  cartCount = 0, onOpenCart, previewMode, headerData = {}, onUpdateHeader,
}) {
  useSweetsTheme(headerData);
  const logoRef = useRef(null);
  const [ai, setAi] = useState(0);
  const msgs = headerData.swAnnounce?.length ? headerData.swAnnounce : DEFAULT_ANNOUNCE;
  useEffect(() => {
    if (!previewMode) return undefined;
    const t = setInterval(() => setAi((i) => (i + 1) % msgs.length), 4000);
    return () => clearInterval(t);
  }, [previewMode, msgs.length]);
  const setMsg = (i, v) => onUpdateHeader?.({ swAnnounce: msgs.map((m, j) => (j === i ? v : m)) });

  const brand = headerData.siteName || siteName;
  const logoSrc = headerData.swLogo || logo;
  const navLabels = headerData.navLabels || {};
  const navItems = pages.map((p) => ({ id: p.id, label: p.name }));
  const setNavLabel = (id, v) => onUpdateHeader?.((prev) => ({ ...prev, navLabels: { ...(prev.navLabels || {}), [id]: String(v || "").trim() } }));

  return (
    <header className="w-full sticky top-0 z-30 bg-white shadow-sm" style={{ fontFamily: FONT }}>
      <div style={{ background: DARK }} className="text-white text-[12.5px]">
        <div className="max-w-[1400px] mx-auto px-4 h-[34px] flex items-center justify-center gap-6 overflow-hidden">
          {previewMode ? (
            <span className="truncate">{msgs[ai % msgs.length]}</span>
          ) : (
            msgs.map((m, i) => (
              <Editable key={i} value={m} onChange={(v) => setMsg(i, v)} previewMode={false} className={`truncate ${i > 0 ? "hidden md:inline" : ""}`} />
            ))
          )}
        </div>
      </div>

      <div className="max-w-[1400px] mx-auto px-4 sm:px-[4%] h-[72px] grid grid-cols-[1fr_auto_1fr] items-center gap-4">
        <nav className="hidden lg:flex items-center gap-6 overflow-x-auto whitespace-nowrap [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {navItems.map((item) => {
            const active = currentPageId != null && item.id === currentPageId;
            return (
              <DblEditable key={item.id} value={navLabels[item.id] || item.label} onChange={(v) => setNavLabel(item.id, v)}
                previewMode={previewMode} onClick={() => onSelectPage?.(item.id)}
                className="text-[14px] hover:opacity-70 transition-opacity"
                style={{ color: active ? GREEN : INK, fontWeight: active ? 700 : 500 }} />
            );
          })}
        </nav>
        <div className="lg:hidden" />

        <div className="flex items-center justify-center gap-1.5">
          <div className="cursor-pointer" onClick={(e) => { if (e.target.isContentEditable) return; const h = pages.find((p) => String(p.name).toLowerCase() === "home") || pages[0]; if (h) onSelectPage?.(h.id); }}>
            {logoSrc ? (
              <img src={logoSrc} alt={brand} className="h-12 object-contain" />
            ) : (
              <DblEditable value={brand} onChange={(v) => onUpdateHeader?.({ siteName: v })} previewMode={previewMode}
                className="text-[26px] sm:text-[30px] font-bold tracking-tight" style={{ color: GREEN, fontFamily: DISPLAY }} />
            )}
          </div>
          {!previewMode && (
            <>
              <button type="button" title="Upload logo image" onClick={() => logoRef.current?.click()}
                className="w-6 h-6 rounded bg-black/10 hover:bg-black/20 flex items-center justify-center"><ImageIcon className="w-3.5 h-3.5" /></button>
              {headerData.swLogo && (
                <button type="button" title="Use text logo" onClick={() => onUpdateHeader?.({ swLogo: "" })}
                  className="w-6 h-6 rounded bg-black/10 hover:bg-black/20 flex items-center justify-center text-[13px] leading-none">×</button>
              )}
              <input ref={logoRef} type="file" accept="image/*" className="hidden"
                onChange={async (e) => {
                  const f = e.target.files?.[0];
                  e.target.value = "";
                  if (f) { try { onUpdateHeader?.({ swLogo: await readResized(f, 500) }); } catch { /* ignore */ } }
                }} />
            </>
          )}
        </div>

        <div className="flex items-center justify-end gap-4" style={{ color: INK }}>
          <span className="flex items-center gap-1.5 text-[13px]">
            <Search className="w-5 h-5" />
            <Editable value={headerData.searchLabel || "Search"} onChange={(v) => onUpdateHeader?.({ searchLabel: v })} previewMode={previewMode} className="hidden sm:inline" />
          </span>
          <div role="button" tabIndex={0} className="relative flex items-center gap-1.5 text-[13px] cursor-pointer"
            onClick={(e) => { if (e.target.isContentEditable) return; onOpenCart?.(); }}>
            <ShoppingCart className="w-5 h-5" />
            <DblEditable value={headerData.cartLabel || "Cart"} onChange={(v) => onUpdateHeader?.({ cartLabel: v })} previewMode={previewMode} className="hidden sm:inline" />
            <span className="min-w-[18px] h-[18px] px-1 rounded-full text-white text-[10px] font-bold flex items-center justify-center" style={{ background: GREEN }}>{cartCount}</span>
          </div>
        </div>
      </div>

      {/* mobile nav */}
      <nav className="lg:hidden border-t border-black/5 flex items-center gap-5 px-4 h-[40px] overflow-x-auto whitespace-nowrap [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {navItems.map((item) => (
          <DblEditable key={item.id} value={navLabels[item.id] || item.label} onChange={(v) => setNavLabel(item.id, v)}
            previewMode={previewMode} onClick={() => onSelectPage?.(item.id)} className="text-[13px] font-medium" style={{ color: INK }} />
        ))}
      </nav>
    </header>
  );
}

/* ───────────── 2. HERO SLIDER ───────────── */

const DEFAULT_SLIDES = [
  { image: IMG(PH.box, 1800), kicker: "Handmade with tradition", title: "The Perfect Gift, Wrapped In Sweetness", cta: "Shop Now" },
  { image: IMG(PH.sweets, 1800), kicker: "Fresh every morning", title: "Authentic Sweets, Timeless Taste", cta: "Explore Now" },
  { image: IMG(PH.bake, 1800), kicker: "Crispy · Spicy · Irresistible", title: "Snacks For Every Tea Time", cta: "Grab Now" },
];

export function SweetsHeroBlock({ block, onUpdate, previewMode }) {
  const slides = block.slides?.length ? block.slides : DEFAULT_SLIDES;
  const [idx, setIdx] = useState(0);
  const { set } = useUpdater(block, onUpdate);
  const setSlide = (i, p) => set({ slides: slides.map((s, j) => (j === i ? { ...s, ...p } : s)) });
  useEffect(() => {
    if (!previewMode || slides.length < 2) return undefined;
    const t = setInterval(() => setIdx((i) => (i + 1) % slides.length), 5000);
    return () => clearInterval(t);
  }, [previewMode, slides.length]);
  const i0 = Math.min(idx, slides.length - 1);
  const s = slides[i0];
  return (
    <section className="w-full relative bg-black" style={{ fontFamily: FONT }}>
      <div className="relative w-full h-[260px] sm:h-[420px] lg:h-[520px] overflow-hidden">
        <EditableImage src={s.image} alt={s.title} onChange={(v) => setSlide(i0, { image: v })} previewMode={previewMode} />
        <div className="absolute inset-0 bg-gradient-to-r from-black/65 via-black/25 to-transparent pointer-events-none" />
        <div className="absolute inset-y-0 left-0 w-full sm:w-[60%] px-6 sm:px-[7%] flex flex-col justify-center gap-3 text-white">
          <Editable tag="p" value={s.kicker} onChange={(v) => setSlide(i0, { kicker: v })} previewMode={previewMode}
            className="text-[12px] sm:text-[14px] tracking-[0.18em] uppercase" style={{ color: GOLD }} />
          <Editable tag="h2" value={s.title} onChange={(v) => setSlide(i0, { title: v })} previewMode={previewMode}
            className="text-[26px] sm:text-[44px] leading-[1.1] font-bold max-w-[560px]" style={{ fontFamily: DISPLAY }} />
          <button type="button" className="self-start mt-2 px-7 py-2.5 text-[14px] font-semibold text-white rounded-sm hover:brightness-110" style={{ background: GREEN }}>
            <Editable value={s.cta} onChange={(v) => setSlide(i0, { cta: v })} previewMode={previewMode} />
          </button>
        </div>
        {slides.length > 1 && (
          <>
            <button type="button" aria-label="Previous slide" onClick={() => setIdx((i) => (i - 1 + slides.length) % slides.length)}
              className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/80 hover:bg-white flex items-center justify-center shadow z-20"><ChevronLeft className="w-5 h-5" /></button>
            <button type="button" aria-label="Next slide" onClick={() => setIdx((i) => (i + 1) % slides.length)}
              className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/80 hover:bg-white flex items-center justify-center shadow z-20"><ChevronRight className="w-5 h-5" /></button>
          </>
        )}
        <div className="absolute bottom-3 left-0 right-0 flex justify-center gap-2 z-20">
          {slides.map((_, i) => (
            <button key={i} type="button" aria-label={`Slide ${i + 1}`} onClick={() => setIdx(i)} className="h-2.5 rounded-full transition-all"
              style={{ width: i === i0 ? 24 : 10, background: i === i0 ? "#fff" : "rgba(255,255,255,0.55)" }} />
          ))}
        </div>
        {!previewMode && (
          <div className="absolute top-3 left-3 z-30 flex items-center gap-2 bg-white/90 rounded-md px-2 py-1 shadow text-[11px] text-[#1f1f1f]">
            <ImagePickerChip current={s.image} onChange={(v) => setSlide(i0, { image: v })} label="Banner photo" />
            <button type="button" title="Add slide" onClick={() => { set({ slides: [...slides, { ...DEFAULT_SLIDES[0], title: "New offer", kicker: "Tell people about it" }] }); setIdx(slides.length); }}
              className="w-6 h-6 rounded bg-black/10 hover:bg-black/20 flex items-center justify-center"><Plus className="w-3.5 h-3.5" /></button>
            {slides.length > 1 && (
              <button type="button" title="Delete this slide" onClick={() => { set({ slides: slides.filter((_, j) => j !== i0) }); setIdx(0); }}
                className="w-6 h-6 rounded bg-black/10 hover:bg-black/20 flex items-center justify-center"><Trash2 className="w-3.5 h-3.5" /></button>
            )}
          </div>
        )}
      </div>
    </section>
  );
}

/* ───────────── 3. PRODUCT ROW (New Arrivals / Best Sellers) ───────────── */

const mk = (name, price, img, extra = {}) => ({ name, price, image: IMG(PH[img], 600), ...extra });
const NEW_ITEMS = [
  mk("Ghee Mysore Pak", 279, "sweets", { from: true }),
  mk("Bombay Mixture", 176, "bake"),
  mk("Cashew Biscuits", 221, "cookie"),
  mk("Party Gift Box (Laddu & Mixture)", 68, "box"),
];
const BEST_ITEMS = [
  mk("Mothi Laddu 250 g", 235, "sweets", { from: true }),
  mk("Premium Kaju Katli", 551, "box"),
  mk("Madras Mixture", 176, "bake"),
  mk("Sweet Potato Flakes Mixture", 235, "cookie"),
  mk("Andhra Murukku", 125, "bake"),
];

export function SweetsProductsBlock({ block, onUpdate, previewMode, siteId }) {
  const isBest = block.variant === "best";
  const items = block.items?.length ? block.items : isBest ? BEST_ITEMS : NEW_ITEMS;
  const { set } = useUpdater(block, onUpdate);
  const [addOpen, setAddOpen] = useState(false);
  const setItem = (i, p) => set({ items: items.map((x, j) => (j === i ? { ...x, ...p } : x)) });
  const setLbl = (k) => (v) => onUpdate?.((c) => ({ labels: { ...(c.labels || {}), [k]: v } }));
  const add = (it, i) => {
    addToCart(siteId || "sweets-shop", { id: `sweets-${block.variant || "new"}-${i}-${it.name}`, name: it.name, price: `Rs. ${plainNumber(it.price)}`, image: it.image });
    if (typeof window !== "undefined") window.dispatchEvent(new CustomEvent("site_cart_notification", { detail: { message: `${it.name} added to cart` } }));
  };
  return (
    <section className="w-full px-4 sm:px-[5%] py-10" style={{ background: isBest ? TINT : "#fff", fontFamily: FONT }}>
      <SectionTitle onChange={(v) => set({ title: v })} previewMode={previewMode}>{block.title || (isBest ? "Our Best Sellers" : "New Arrivals")}</SectionTitle>
      <div className="max-w-[1300px] mx-auto flex gap-5 overflow-x-auto pb-3 snap-x [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:grid sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 sm:overflow-visible">
        {items.map((it, i) => (
          <article key={i} className="relative shrink-0 w-[220px] sm:w-auto snap-start flex flex-col">
            {!previewMode && items.length > 1 && (
              <button type="button" title="Delete product" onClick={() => set({ items: items.filter((_, j) => j !== i) })}
                className="absolute top-2 right-2 z-20 w-6 h-6 rounded-full bg-white/95 shadow flex items-center justify-center text-rose-600"><Trash2 className="w-3 h-3" /></button>
            )}
            <div className="aspect-square rounded-lg overflow-hidden bg-gray-100"><EditableImage src={it.image} alt={it.name} onChange={(v) => setItem(i, { image: v })} previewMode={previewMode} /></div>
            <Editable tag="h3" value={it.name} onChange={(v) => setItem(i, { name: v })} previewMode={previewMode}
              className="mt-3 text-[14px] font-semibold uppercase tracking-wide leading-snug" style={{ color: INK }} />
            <p className="text-[14px] mt-1 flex items-baseline gap-1 flex-wrap" style={{ color: INK }}>
              {it.from ? <span>From</span> : null}
              <EditableRate
                value={it.price}
                styledValue={it.priceStyled}
                prefix="Rs. "
                formatCommas={false}
                onChange={(num, styled) => setItem(i, { price: num, priceStyled: styled })}
                previewMode={previewMode}
                tooltip="Click to edit rate / price"
                className="text-[14px]"
              />
              <span>.00</span>
            </p>
            <button type="button" onClick={() => previewMode && add(it, i)}
              className="mt-3 w-full py-2 text-[13px] font-semibold border-2 rounded-sm hover:text-white transition-colors"
              style={{ borderColor: GREEN, color: GREEN }}
              onMouseEnter={(e) => { e.currentTarget.style.background = GREEN; e.currentTarget.style.color = "#fff"; }}
              onMouseLeave={(e) => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = GREEN; }}>
              <DblEditable value={block.labels?.cart ?? "Add to cart"} previewMode={previewMode} onChange={setLbl("cart")} />
            </button>
          </article>
        ))}
        {!previewMode && (
          <button type="button" onClick={() => setAddOpen(true)}
            className="shrink-0 w-[220px] sm:w-auto min-h-[220px] rounded-lg border-2 border-dashed border-black/20 flex flex-col items-center justify-center gap-1 text-[13px] text-gray-600 hover:bg-black/5 cursor-pointer"
            title="Add a new product">
            <Plus className="w-5 h-5" /> Add product
          </button>
        )}
      </div>
      <QuickAddProductModal
        isOpen={addOpen}
        onClose={() => setAddOpen(false)}
        defaultName="Assorted Festival Mithai Box"
        defaultRate={249}
        defaultOldRate={0}
        defaultImage={IMG(PH.sweets, 600)}
        currencyPrefix="Rs."
        accentColor={GREEN}
        onAdd={(prod) => set({ items: [...items, { name: prod.name, price: prod.price, image: prod.image }] })}
      />
      <div className="flex justify-center mt-6">
        <button type="button" className="px-8 py-2.5 text-[13px] font-semibold text-white rounded-sm" style={{ background: GREEN }}>
          <Editable value={block.viewAll || "View all"} onChange={(v) => set({ viewAll: v })} previewMode={previewMode} />
        </button>
      </div>
    </section>
  );
}

/* ───────────── 4. FEATURED COLLECTION ───────────── */

const DEFAULT_COLLECTIONS = [
  { name: "Everyday Crunchies", image: IMG(PH.bake, 500) },
  { name: "Family Snack Time", image: IMG(PH.cookie, 500) },
  { name: "Festive Favourites", image: IMG(PH.box, 500) },
  { name: "Tea-Time Bliss", image: IMG(PH.pastry, 500) },
  { name: "Grandma’s Treats", image: IMG(PH.sweets, 500) },
];

export function SweetsCollectionsBlock({ block, onUpdate, previewMode }) {
  const tiles = block.tiles?.length ? block.tiles : DEFAULT_COLLECTIONS;
  const { set } = useUpdater(block, onUpdate);
  const setTile = (i, p) => set({ tiles: tiles.map((t, j) => (j === i ? { ...t, ...p } : t)) });
  return (
    <section className="w-full px-4 sm:px-[5%] py-10 bg-white" style={{ fontFamily: FONT }}>
      <SectionTitle onChange={(v) => set({ title: v })} previewMode={previewMode}>{block.title || "Featured Collection"}</SectionTitle>
      <div className="max-w-[1300px] mx-auto grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        {tiles.map((t, i) => (
          <div key={i} className="relative group">
            {!previewMode && tiles.length > 1 && (
              <button type="button" title="Delete" onClick={() => set({ tiles: tiles.filter((_, j) => j !== i) })}
                className="absolute top-2 right-2 z-20 w-6 h-6 rounded-full bg-white/95 shadow flex items-center justify-center text-rose-600"><Trash2 className="w-3 h-3" /></button>
            )}
            <div className="aspect-[3/4] rounded-lg overflow-hidden bg-gray-100 relative">
              <EditableImage src={t.image} alt={t.name} onChange={(v) => setTile(i, { image: v })} previewMode={previewMode} />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-3 pointer-events-none">
                <span className="text-white text-[14px] font-semibold">{t.name}</span>
              </div>
            </div>
            {!previewMode && (
              <Editable tag="p" value={t.name} onChange={(v) => setTile(i, { name: v })} previewMode={false} className="mt-2 text-[12px] text-gray-600 text-center" />
            )}
          </div>
        ))}
        {!previewMode && (
          <button type="button" onClick={() => set({ tiles: [...tiles, { name: "New collection", image: IMG(PH.sweets, 500) }] })}
            className="aspect-[3/4] rounded-lg border-2 border-dashed border-black/20 flex flex-col items-center justify-center gap-1 text-[13px] text-gray-600 hover:bg-black/5">
            <Plus className="w-5 h-5" /> Add collection
          </button>
        )}
      </div>
    </section>
  );
}

/* ───────────── 5. ABOUT ───────────── */

export function SweetsAboutBlock({ block, onUpdate, previewMode }) {
  const points = block.points?.length ? block.points : ["Handcrafted with Tradition", "Premium Quality Ingredients", "Freshness Guaranteed"];
  const { set } = useUpdater(block, onUpdate);
  return (
    <section className="w-full px-4 sm:px-[5%] py-12" style={{ background: TINT, fontFamily: FONT }}>
      <div className="max-w-[1200px] mx-auto grid md:grid-cols-2 gap-8 md:gap-12 items-center">
        <div className="aspect-[4/3] md:aspect-square max-h-[520px] rounded-xl overflow-hidden shadow-lg">
          <EditableImage src={block.image || IMG(PH.box, 1000)} alt="About us" onChange={(v) => set({ image: v })} previewMode={previewMode} />
        </div>
        <div>
          <Editable tag="h2" value={block.title || "About us"} onChange={(v) => set({ title: v })} previewMode={previewMode}
            className="block text-[28px] sm:text-[38px] font-bold" style={{ color: GREEN, fontFamily: DISPLAY }} />
          <Editable tag="p" previewMode={previewMode} onChange={(v) => set({ text: v })}
            value={block.text || "We believe that tradition tastes best when it is made with love and shared with pride. Our journey began with a simple goal: to deliver premium quality sweets and snacks that bring people together. From time-honoured recipes to modern packaging, everything we create reflects purity, authenticity and joy."}
            className="block mt-4 text-[15px] leading-relaxed text-gray-700" />
          <ul className="mt-5 space-y-2">
            {points.map((p, i) => (
              <li key={i} className="flex items-center gap-2.5 text-[15px] font-medium" style={{ color: INK }}>
                <span className="w-5 h-5 rounded-full text-white text-[11px] flex items-center justify-center shrink-0" style={{ background: GREEN }}>✓</span>
                <Editable value={p} onChange={(v) => set({ points: points.map((x, j) => (j === i ? v : x)) })} previewMode={previewMode} />
              </li>
            ))}
          </ul>
          <button type="button" className="mt-6 px-8 py-2.5 text-[13px] font-semibold text-white rounded-sm" style={{ background: GREEN }}>
            <Editable value={block.cta || "Know More"} onChange={(v) => set({ cta: v })} previewMode={previewMode} />
          </button>
        </div>
      </div>
    </section>
  );
}

/* ───────────── 6. PROMO BANNERS ───────────── */

const DEFAULT_BANNERS = [
  { image: IMG(PH.box, 900), cta: "Shop Now" },
  { image: IMG(PH.bake, 900), cta: "Explore Now" },
  { image: IMG(PH.sweets, 900), cta: "Grab Now" },
];

export function SweetsBannersBlock({ block, onUpdate, previewMode }) {
  const items = block.items?.length ? block.items : DEFAULT_BANNERS;
  const { set } = useUpdater(block, onUpdate);
  const setItem = (i, p) => set({ items: items.map((x, j) => (j === i ? { ...x, ...p } : x)) });
  return (
    <section className="w-full px-4 sm:px-[5%] py-10 bg-white" style={{ fontFamily: FONT }}>
      <div className="max-w-[1300px] mx-auto grid grid-cols-1 md:grid-cols-3 gap-5">
        {items.map((b, i) => (
          <div key={i} className="relative rounded-xl overflow-hidden aspect-[4/3] bg-gray-100">
            {!previewMode && items.length > 1 && (
              <button type="button" title="Delete banner" onClick={() => set({ items: items.filter((_, j) => j !== i) })}
                className="absolute top-2 right-2 z-20 w-6 h-6 rounded-full bg-white/95 shadow flex items-center justify-center text-rose-600"><Trash2 className="w-3 h-3" /></button>
            )}
            <EditableImage src={b.image} onChange={(v) => setItem(i, { image: v })} previewMode={previewMode} />
            <div className="absolute inset-x-0 bottom-4 flex justify-center pointer-events-none">
              <span className="pointer-events-auto px-6 py-2 text-[13px] font-semibold text-white rounded-sm" style={{ background: GREEN }}>
                <Editable value={b.cta} onChange={(v) => setItem(i, { cta: v })} previewMode={previewMode} />
              </span>
            </div>
          </div>
        ))}
        {!previewMode && (
          <button type="button" onClick={() => set({ items: [...items, { image: IMG(PH.box, 900), cta: "Shop Now" }] })}
            className="aspect-[4/3] rounded-xl border-2 border-dashed border-black/20 flex flex-col items-center justify-center gap-1 text-[13px] text-gray-600 hover:bg-black/5">
            <Plus className="w-5 h-5" /> Add banner
          </button>
        )}
      </div>
    </section>
  );
}

/* ───────────── 7. FOOTER ───────────── */

const DEFAULT_FOOTER_COLS = [
  { title: "Our Policies", links: ["Privacy Policy", "Shipping Policy", "Return and Refund"] },
  { title: "Information", links: ["Our Outlets", "Track Your Order", "About Us", "Contact Us", "FAQs", "Combos"] },
  { title: "Made For You", links: ["Customizable Packs", "Personalized Branding", "Bulk Orders", "Corporate Gifting", "Event Gifting"] },
];

export function SweetsSiteFooter({ siteName = "Heritage Sweets", previewMode, headerData = {}, onUpdateHeader }) {
  const cols = headerData.footerCols?.length ? headerData.footerCols : DEFAULT_FOOTER_COLS;
  const setCol = (ci, patch) => onUpdateHeader?.({ footerCols: cols.map((c, j) => (j === ci ? { ...c, ...patch } : c)) });
  const setLink = (ci, li, v) => setCol(ci, { links: cols[ci].links.map((l, k) => (k === li ? String(v).trim() || l : l)) });
  const brand = headerData.siteName || siteName;
  const ed = (key, def, className, style, tag) => (
    <Editable tag={tag || "span"} value={headerData[key] || def} onChange={(v) => onUpdateHeader?.({ [key]: v })} previewMode={previewMode} className={className} style={style} />
  );
  return (
    <footer style={{ background: DARK, fontFamily: FONT }} className="text-white">
      <div className="max-w-[1300px] mx-auto px-4 sm:px-[5%] py-12 grid grid-cols-2 md:grid-cols-5 gap-8">
        <div className="col-span-2 md:col-span-1">
          <p className="text-[26px] font-bold" style={{ fontFamily: DISPLAY }}>{brand}</p>
          {ed("footerTagline", "We believe sweets are more than just desserts, they’re emotions wrapped in sweetness.", "block text-[13px] mt-3 opacity-90 leading-relaxed", undefined, "p")}
        </div>
        {cols.map((c, ci) => (
          <div key={ci}>
            <Editable tag="p" value={c.title} onChange={(v) => setCol(ci, { title: v })} previewMode={previewMode} className="text-[14px] font-bold mb-3" style={{ color: GOLD }} />
            <ul className="space-y-2">
              {c.links.map((l, li) => (
                <li key={li} className="text-[13px] opacity-90 hover:opacity-100">
                  {previewMode ? <a href="#" onClick={(e) => e.preventDefault()}>{l}</a> : <Editable value={l} onChange={(v) => setLink(ci, li, v)} previewMode={false} />}
                </li>
              ))}
            </ul>
          </div>
        ))}
        <div>
          {ed("findUsLabel", "Find us on", "block text-[14px] font-bold mb-3", { color: GOLD }, "p")}
          <ul className="space-y-2 text-[13px]">
            <li onClick={() => previewMode && window.open(fixSocialUrl("instagram", headerData.socialUrls?.instagram ?? SOCIAL_PLATFORMS.instagram.home), "_blank", "noopener,noreferrer")} className="flex items-center gap-2 cursor-pointer"><SocialIcon platform="instagram" size={16} headerData={headerData} onUpdateHeader={onUpdateHeader} previewMode={previewMode} />{ed("instaLabel", "Instagram")}</li>
            <li onClick={() => previewMode && window.open(fixSocialUrl("facebook", headerData.socialUrls?.facebook ?? SOCIAL_PLATFORMS.facebook.home), "_blank", "noopener,noreferrer")} className="flex items-center gap-2 cursor-pointer"><SocialIcon platform="facebook" size={16} headerData={headerData} onUpdateHeader={onUpdateHeader} previewMode={previewMode} />{ed("fbLabel", "Facebook")}</li>
          </ul>
        </div>
      </div>
      <div className="text-center text-[12px] py-4 border-t border-white/15 opacity-90">
        © {new Date().getFullYear()}, {brand}. {ed("copyrightText", "All rights reserved.")}
      </div>
    </footer>
  );
}