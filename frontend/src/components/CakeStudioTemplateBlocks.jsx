import React, { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Search, MapPin, ShoppingCart, User, Truck, Heart, Star, ChevronDown, Palette, Image as ImageIcon, Plus, Trash2, Package, ShoppingBag, Phone, Mail, Gift, Cake, Store, Home, Clock, Bell, Navigation, UserCircle } from "lucide-react";
import { addToCart } from "../utils/cartStore.js";
import { DblEditable, StyledEditable, EditableRate, QuickAddProductModal, plainNumber } from "./templateEditKit.jsx";

/**
 * Cake & Dessert Studio template (original design, inspired by the layout of
 * online cake-delivery storefronts):
 *   1. Red header: logo, deliver-to, search, track / cart / login + nav row with dropdown menus
 *   2. Auto-rotating promo banner
 *   3. "What will you wish for?" round category tiles
 *   4. Product grid with sort + filter chips + pagination
 *   5. Footer
 * All text is editable in the builder, same pattern as the other template blocks.
 */

const RED = "var(--cs-primary, #d8001f)";
const RED_DARK = "var(--cs-dark, #b30019)";
const PINK_BG = "var(--cs-tint, #fdebee)";
const INK = "var(--cs-ink, #1f1f1f)";
const FONT = "'Figtree', 'Inter', system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif";
const DISPLAY = "var(--cs-display, 'Playfair Display', Georgia, 'Times New Roman', serif)";

const IMG = (id, w = 700) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=75`;
const PH = {
  choc: "photo-1578985545062-69928b1d9587",
  fruit: "photo-1565958011703-44f9829ba187",
  cream: "photo-1587314168485-3236d6710814",
  brownie: "photo-1606313564200-e75d5e30476c",
  bread: "photo-1509440159596-0249088772ff",
  pastry: "photo-1555507036-ab1f4038808a",
};

/* ───────────── helpers ───────────── */

const Editable = StyledEditable;

const FALLBACK_IMG = `https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=600&q=75`;
const imgFallback = (e) => {
  if (e.currentTarget.dataset.fb) return;
  e.currentTarget.dataset.fb = "1";
  e.currentTarget.src = FALLBACK_IMG;
};

const useUpdater = (block, onUpdate) => {
  const set = (patch) => onUpdate?.((b) => ({ ...b, ...patch }));
  return { set };
};


/* ───────────── editable header icons ───────────── */

const HEADER_ICONS = {
  truck: Truck, package: Package, cart: ShoppingCart, bag: ShoppingBag, user: User, usercircle: UserCircle,
  heart: Heart, star: Star, phone: Phone, mail: Mail, gift: Gift, cake: Cake, store: Store, home: Home,
  clock: Clock, bell: Bell, pin: MapPin, nav: Navigation,
};

/** An icon you can swap while editing: click it to pick another icon or upload your own image. */
function HeaderIcon({ value, fallback, onChange, previewMode, className = "w-5 h-5" }) {
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState({ top: 0, left: 8 });
  const btnRef = useRef(null);
  const popRef = useRef(null);
  const fileRef = useRef(null);
  const key = value || fallback;
  const isImg = typeof key === "string" && /^(data:|https?:)/.test(key);
  const Cmp = HEADER_ICONS[key] || HEADER_ICONS[fallback] || Star;
  useEffect(() => {
    if (!open) return undefined;
    const onDown = (e) => {
      if (popRef.current?.contains(e.target) || btnRef.current?.contains(e.target)) return;
      setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [open]);
  const removed = key === "none";
  const body = removed
    ? (previewMode ? null : <span className={`${className} rounded border border-dashed border-white/70 flex items-center justify-center text-[10px] leading-none opacity-80`}>+</span>)
    : isImg ? <img src={key} alt="" className={`${className} object-contain`} /> : <Cmp className={className} />;
  if (previewMode || !onChange) return body ? <span className="inline-flex items-center justify-center w-6 h-6 shrink-0">{body}</span> : null;
  const toggle = (e) => {
    e.stopPropagation();
    e.preventDefault();
    if (!open && btnRef.current) {
      const r = btnRef.current.getBoundingClientRect();
      setPos({ top: r.bottom + 8, left: Math.min(Math.max(8, r.left - 100), window.innerWidth - 248) });
    }
    setOpen((o) => !o);
  };
  return (
    <>
      <span ref={btnRef} role="button" title={removed ? "Click to add an icon" : "Click to change or remove this icon"} onClick={toggle}
        className="inline-flex items-center justify-center w-6 h-6 shrink-0 cursor-pointer rounded hover:bg-white/25 ring-0 hover:ring-1 ring-white/60">
        {body}
      </span>
      {open && createPortal(
        <div ref={popRef} className="fixed z-[200] w-[240px] bg-white text-[#1f1f1f] rounded-xl shadow-2xl border border-black/10 p-3"
          style={{ top: pos.top, left: pos.left }} onClick={(e) => e.stopPropagation()}>
          <p className="text-[12px] font-bold mb-2">Choose an icon</p>
          <div className="grid grid-cols-6 gap-1.5">
            {Object.entries(HEADER_ICONS).map(([k, I]) => (
              <button key={k} type="button" title={k} onClick={() => { onChange(k); setOpen(false); }}
                className={`h-8 rounded-md flex items-center justify-center hover:bg-gray-100 ${key === k ? "bg-gray-200" : ""}`}>
                <I className="w-4 h-4" />
              </button>
            ))}
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <button type="button" onClick={() => fileRef.current?.click()} className="py-1.5 rounded-md bg-black/10 hover:bg-black/20 text-[12px] font-semibold">Upload image</button>
            <button type="button" onClick={() => { onChange(""); setOpen(false); }} className="py-1.5 rounded-md border border-black/15 hover:bg-gray-50 text-[12px] font-semibold">Reset</button>
            <button type="button" onClick={() => { onChange("none"); setOpen(false); }} className="col-span-2 py-1.5 rounded-md border border-red-200 text-red-600 hover:bg-red-50 text-[12px] font-semibold flex items-center justify-center gap-1.5">
              <Trash2 className="w-3.5 h-3.5" /> Remove this icon
            </button>
          </div>
          <input ref={fileRef} type="file" accept="image/*" className="hidden"
            onChange={async (e) => {
              const f = e.target.files?.[0];
              e.target.value = "";
              if (!f) return;
              try { onChange(await readResized(f, 160)); setOpen(false); } catch { /* ignore */ }
            }} />
        </div>,
        document.body
      )}
    </>
  );
}

/* ───────────── editing helpers: images, colours, theme ───────────── */

const readResized = (file, max = 1200) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = reject;
    reader.onload = () => {
      if (!/^image\/(png|jpe?g|webp)/.test(file.type)) return resolve(reader.result);
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, max / Math.max(img.width, img.height));
        const c = document.createElement("canvas");
        c.width = Math.round(img.width * scale);
        c.height = Math.round(img.height * scale);
        c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
        resolve(c.toDataURL(file.type === "image/png" ? "image/png" : "image/jpeg", 0.85));
      };
      img.onerror = () => resolve(reader.result);
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });

/** Image that can be replaced in the builder (upload a file or paste a URL). Plain <img> in preview mode. */
const EditableImage = ({ src, alt = "", className = "w-full h-full object-cover", onChange, previewMode }) => {
  const [hover, setHover] = useState(false);
  const fileRef = useRef(null);
  const editable = !previewMode && !!onChange;
  return (
    <div className="relative w-full h-full" onMouseEnter={() => editable && setHover(true)} onMouseLeave={() => setHover(false)}>
      <img key={src} src={src} alt={alt} loading="lazy" onError={imgFallback} className={className} />
      {editable && hover && (
        <div className="absolute inset-0 bg-black/50 flex flex-col items-center justify-center gap-2 z-10">
          <button type="button" onClick={(e) => { e.stopPropagation(); fileRef.current?.click(); }}
            className="px-3 py-1.5 rounded-md bg-white text-[12px] font-semibold text-[#1f1f1f] hover:bg-gray-100">
            Upload image
          </button>
          <button type="button"
            onClick={(e) => {
              e.stopPropagation();
              const url = window.prompt("Paste image URL", src && !String(src).startsWith("data:") ? src : "");
              if (url && url.trim()) onChange(url.trim());
            }}
            className="px-3 py-1.5 rounded-md bg-white/90 text-[12px] font-semibold text-[#1f1f1f] hover:bg-white">
            Paste URL
          </button>
          <input ref={fileRef} type="file" accept="image/*" className="hidden"
            onChange={async (e) => {
              const f = e.target.files?.[0];
              e.target.value = "";
              if (!f) return;
              try { onChange(await readResized(f)); } catch { /* ignore */ }
            }} />
        </div>
      )}
    </div>
  );
};

const ColorField = ({ label, value, onChange }) => (
  <label className="flex items-center justify-between gap-3 text-[12px] text-[#1f1f1f]">
    <span>{label}</span>
    <input type="color" value={value} onInput={(e) => onChange(e.target.value)} onChange={(e) => onChange(e.target.value)} className="w-9 h-6 p-0 border border-black/20 rounded cursor-pointer bg-transparent" />
  </label>
);

const THEME_DEFAULTS = { primary: "#d8001f", dark: "#b30019", tint: "#fdebee", ink: "#1f1f1f", font: "serif" };
const THEME_FONTS = {
  serif: "'Playfair Display', Georgia, 'Times New Roman', serif",
  sans: "'Figtree', 'Inter', system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif",
  rounded: "'Fredoka', 'Baloo 2', 'Trebuchet MS', 'Segoe UI', sans-serif",
  script: "'Brush Script MT', 'Segoe Script', 'Lucida Handwriting', cursive",
};
const THEME_PRESETS = [
  { name: "Bakery Red", primary: "#d8001f", dark: "#b30019", tint: "#fdebee", ink: "#1f1f1f" },
  { name: "Chocolate", primary: "#5b3325", dark: "#3e2218", tint: "#f6ece4", ink: "#2a1a12" },
  { name: "Berry", primary: "#a8155f", dark: "#7d0f47", tint: "#fbe8f1", ink: "#1f1f1f" },
  { name: "Mint", primary: "#1f8f6f", dark: "#146a51", tint: "#e6f5ef", ink: "#16302a" },
  { name: "Royal Blue", primary: "#1e4fd8", dark: "#1738a0", tint: "#e8eefc", ink: "#111827" },
  { name: "Sunny", primary: "#d97706", dark: "#b45309", tint: "#fef3c7", ink: "#3b2a0a" },
];

const useCakeTheme = (headerData) => {
  const theme = { ...THEME_DEFAULTS, ...(headerData?.cakeTheme || {}) };
  useEffect(() => {
    if (typeof document === "undefined") return undefined;
    const root = document.documentElement;
    const vars = {
      "--cs-primary": theme.primary,
      "--cs-dark": theme.dark,
      "--cs-tint": theme.tint,
      "--cs-ink": theme.ink,
      "--cs-display": THEME_FONTS[theme.font] || THEME_FONTS.serif,
    };
    Object.entries(vars).forEach(([k, v]) => root.style.setProperty(k, v));
    return () => Object.keys(vars).forEach((k) => root.style.removeProperty(k));
  }, [theme.primary, theme.dark, theme.tint, theme.ink, theme.font]);
  return theme;
};

/** Clickable text: a single click runs onClick (open / navigate); double-click switches it to typing mode. */

/** Colour + font controls. Used in the editor's Themes tab and in the header's Theme popover. */
export function CakeStudioThemePanel({ headerData = {}, onUpdateHeader, className = "" }) {
  const theme = { ...THEME_DEFAULTS, ...(headerData.cakeTheme || {}) };
  const setTheme = (patch) => onUpdateHeader?.((prev) => ({ ...prev, cakeTheme: { ...(prev.cakeTheme || {}), ...patch } }));
  return (
    <div className={`space-y-3 ${className}`}>
      <div className="grid grid-cols-3 gap-2">
        {THEME_PRESETS.map((pr) => (
          <button key={pr.name} type="button" title={pr.name}
            onClick={() => setTheme({ primary: pr.primary, dark: pr.dark, tint: pr.tint, ink: pr.ink })}
            className="flex flex-col items-center gap-1 text-[10.5px] text-gray-700 hover:opacity-80">
            <span className="w-full h-7 rounded border border-black/10 flex overflow-hidden">
              <span className="flex-1" style={{ background: pr.primary }} />
              <span className="flex-1" style={{ background: pr.dark }} />
              <span className="flex-1" style={{ background: pr.tint }} />
            </span>
            {pr.name}
          </button>
        ))}
      </div>
      <ColorField label="Main colour (header, buttons)" value={theme.primary} onChange={(v) => setTheme({ primary: v })} />
      <ColorField label="Dark shade (footer bar)" value={theme.dark} onChange={(v) => setTheme({ dark: v })} />
      <ColorField label="Section background" value={theme.tint} onChange={(v) => setTheme({ tint: v })} />
      <ColorField label="Text colour" value={theme.ink} onChange={(v) => setTheme({ ink: v })} />
      <label className="flex items-center justify-between gap-3 text-[12px] text-[#1f1f1f]">
        <span>Heading font</span>
        <select value={theme.font} onChange={(e) => setTheme({ font: e.target.value })} className="border border-black/20 rounded px-1.5 py-1 text-[12px] bg-white">
          <option value="serif">Elegant serif</option>
          <option value="sans">Modern sans</option>
          <option value="rounded">Friendly rounded</option>
          <option value="script">Handwritten</option>
        </select>
      </label>
      <button type="button" onClick={() => onUpdateHeader?.((prev) => ({ ...prev, cakeTheme: {} }))}
        className="w-full py-1.5 rounded-md border border-black/15 text-[12px] font-semibold text-[#1f1f1f] hover:bg-gray-50">
        Reset to default
      </button>
    </div>
  );
}

/** "Theme" button meant for the editor's top bar. Opens the colour / font panel in a floating popover. */
export function CakeStudioThemeButton({ headerData = {}, onUpdateHeader }) {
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
      <button
        ref={btnRef}
        type="button"
        onClick={toggle}
        title="Site colours & font"
        className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold text-white shadow-sm hover:brightness-110 active:scale-95 transition"
        style={{ background: RED }}
      >
        <Palette className="w-3.5 h-3.5" /> Theme
      </button>
      {open &&
        createPortal(
          <div
            ref={popRef}
            className="fixed z-[200] w-[280px] max-h-[75vh] overflow-y-auto bg-white rounded-xl shadow-2xl border border-black/10 p-4"
            style={{ top: pos.top, right: pos.right, fontFamily: FONT }}
          >
            <p className="text-[13px] font-bold text-[#1f1f1f] mb-3">Site colours & font</p>
            <CakeStudioThemePanel headerData={headerData} onUpdateHeader={onUpdateHeader} />
          </div>,
          document.body
        )}
    </>
  );
}

/* ───────────── 1. HEADER ───────────── */

/* Where each menu entry leads: a page (matched by name) plus an optional filter chip / heading. */
let pendingNav = null;
const NAV_EVENT = "cakestudio_nav";

const CAKE_CHIPS = ["Birthday", "Anniversary", "Bento", "Theme", "Photo", "Eggless"];
const DESSERT_CHIPS = ["Brownies", "Jar Cake", "Cup Cake", "Pastries", "Cookies"];

const DESSERT_MAP = {
  "All Desserts": null, "Jar Cakes": "Jar Cake", Pastries: "Pastries", "Cheese Cakes": "Pastries",
  "Cup Cakes": "Cup Cake", Brownies: "Brownies", Cookies: "Cookies",
};
const CAKE_MAP = {
  Cakes: null, Bento: "Bento", "All Bento": "Bento", Cute: "Bento", Love: "Bento", Meme: "Bento", "3D Bento": "Bento",
  Horoscope: "Bento", "Theme Cakes": "Theme", Birthday: "Birthday", "Birthday Cakes": "Birthday",
  "Half Birthday Cakes": "Birthday", "1st Birthday Cakes": "Birthday", "18th Birthday Cakes": "Birthday",
  "25th Birthday Cakes": "Birthday", "50th Birthday Cakes": "Birthday", "Baby Birthday": "Birthday",
  Anniversary: "Anniversary", "Bride To Be": "Anniversary", "Photo Cakes": "Photo", "Customized Cakes": "Photo",
};

export function resolveCakeNav(label) {
  const clean = String(label || "");
  if (clean in DESSERT_MAP) return { page: "Desserts", chip: DESSERT_MAP[clean], heading: clean === "All Desserts" ? "Buy Desserts" : `Buy ${clean}` };
  if (["Bakery Basket", "Cakes & Flowers", "Make Your Own Hamper", "Assorted Pastry Box", "Gift Hampers", "Desserts & Hampers"].includes(clean))
    return { page: "Desserts", chip: null, heading: clean === "Desserts & Hampers" ? "Buy Desserts" : clean };
  if (clean in CAKE_MAP) return { page: "Cakes", chip: CAKE_MAP[clean], heading: clean === "Cakes" ? "Buy Cakes" : clean };
  if (clean === "Occasions" || clean === "Occasion") return { page: "Cakes", chip: null, heading: "Cakes For Every Occasion" };
  if (clean === "Savoury") return { page: "Desserts", chip: "Pastries", heading: "Savoury & Pastries" };
  if (clean === "By Relationship" || /^Cakes For /.test(clean) || ["Mom", "Boyfriend", "Brother", "Husband", "Wife", "Friend", "Girlfriend", "Sister"].includes(clean))
    return { page: "Cakes", chip: null, heading: /^Cakes For /.test(clean) ? clean : `Cakes For ${clean === "By Relationship" ? "Your Loved Ones" : clean}` };
  if (clean === "60 Minutes Delivery") return { page: "Cakes", chip: null, heading: "60 Minutes Delivery" };
  return { page: "Cakes", chip: null, heading: clean };
}

export const CAKESTUDIO_MENUS = [
  { label: "Cakes" },
  {
    label: "Bento",
    cols: [
      { title: "Trending Bento", items: ["All Bento", "Cute", "Love", "Meme", "3D Bento", "Horoscope", "60 Minutes Delivery"] },
      { title: "Occasion", items: ["Birthday", "Anniversary", "Baby Birthday", "Bride To Be"] },
      { title: "Relationship", items: ["Mom", "Boyfriend", "Brother", "Husband", "Wife", "Friend", "Girlfriend", "Sister"] },
    ],
  },
  { label: "Theme Cakes" },
  {
    label: "By Relationship",
    cols: [
      { title: "For Him", items: ["Cakes For Husband", "Cakes For Boyfriend", "Cakes For Father", "Cakes For Brother", "Cakes For Son"] },
      { title: "For Her", items: ["Cakes For Wife", "Cakes For Mother", "Cakes For Girlfriend", "Cakes For Sister", "Cakes For Daughter"] },
    ],
  },
  {
    label: "Desserts & Hampers",
    cols: [
      { title: "Desserts", items: ["All Desserts", "Jar Cakes", "Pastries", "Cheese Cakes", "Cup Cakes", "Brownies", "Cookies"] },
      { title: "Hampers", items: ["Bakery Basket", "Cakes & Flowers", "Make Your Own Hamper", "Assorted Pastry Box", "Gift Hampers"] },
    ],
  },
  {
    label: "Birthday",
    cols: [{ title: "", items: ["Birthday Cakes", "Photo Cakes", "Half Birthday Cakes", "1st Birthday Cakes", "18th Birthday Cakes", "25th Birthday Cakes", "50th Birthday Cakes"] }],
  },
  { label: "Anniversary" },
  { label: "Customized Cakes" },
  { label: "View More", cols: [{ title: "", items: ["Occasions", "Savoury"] }] },
];

export function CakeStudioSiteHeader({
  logo,
  siteName = "Sugar & Bloom",
  pages = [],
  onSelectPage,
  cartCount = 0,
  onOpenCart,
  previewMode,
  headerData = {},
  onUpdateHeader,
}) {
  const [open, setOpen] = useState(null);
  const navRef = useRef(null);
  const openMenu = (m, el) => {
    const navBox = navRef.current?.getBoundingClientRect();
    const box = el?.getBoundingClientRect();
    let left = box && navBox ? box.left - navBox.left : 0;
    const maxLeft = Math.max(0, (navBox?.width || 0) - 340);
    left = Math.max(0, Math.min(left, maxLeft));
    setOpen({ label: m.label, cols: m.cols, left });
  };
  const navigateTo = (label) => {
    const t = resolveCakeNav(label);
    setOpen(null);
    const target = pages.find((pg) => String(pg.name || "").toLowerCase() === t.page.toLowerCase());
    pendingNav = { chip: t.chip, heading: t.heading };
    if (typeof window !== "undefined") window.dispatchEvent(new CustomEvent(NAV_EVENT, { detail: pendingNav }));
    if (target) onSelectPage?.(target.id);
    if (typeof window !== "undefined") {
      setTimeout(() => document.getElementById("cakestudio-products")?.scrollIntoView({ behavior: "smooth", block: "start" }), 120);
    }
  };
  const goHome = () => {
    const home = pages.find((pg) => String(pg.name || "").toLowerCase() === "home") || pages[0];
    if (home) onSelectPage?.(home.id);
  };
  const theme = useCakeTheme(headerData);
  const logoRef = useRef(null);
  const brand = headerData.siteName || siteName;
  const logoSrc = headerData.cakeLogo || logo;
  const labels = headerData.navLabels || {};
  const L = (orig) => labels[orig] || orig;
  const setLabel = (orig, v) => {
    const val = String(v || "").trim();
    onUpdateHeader?.((prev) => ({ ...prev, navLabels: { ...(prev.navLabels || {}), [orig]: val || orig } }));
  };
  const setTheme = (patch) => onUpdateHeader?.((prev) => ({ ...prev, cakeTheme: { ...(prev.cakeTheme || {}), ...patch } }));
  const city = headerData.city || "Delivering To";
  const placeholder = headerData.searchPlaceholder || "Search For Cakes, Occasion, Flavour And More...";

  return (
    <header className="w-full sticky top-0 z-30" style={{ fontFamily: FONT }}>
      <div style={{ background: RED }} className="text-white">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-[5%] h-[64px] flex items-center gap-3 sm:gap-5">
          <div className="shrink-0 flex items-center gap-1.5">
            <div className="cursor-pointer" onClick={(e) => { if (e.target.isContentEditable) return; goHome(); }}>
              {logoSrc ? (
                <img src={logoSrc} alt={brand} className="h-10 object-contain" />
              ) : (
                <DblEditable
                  tag="span"
                  value={brand}
                  onChange={(v) => onUpdateHeader?.({ siteName: v })}
                  previewMode={previewMode}
                  className="text-[26px] font-extrabold italic tracking-tight"
                  style={{ fontFamily: DISPLAY }}
                />
              )}
            </div>
            {!previewMode && (
              <>
                <button type="button" title="Upload logo image" onClick={() => logoRef.current?.click()}
                  className="w-6 h-6 rounded bg-white/20 hover:bg-white/35 flex items-center justify-center">
                  <ImageIcon className="w-3.5 h-3.5" />
                </button>
                {headerData.cakeLogo && (
                  <button type="button" title="Go back to text logo" onClick={() => onUpdateHeader?.({ cakeLogo: "" })}
                    className="w-6 h-6 rounded bg-white/20 hover:bg-white/35 flex items-center justify-center text-[13px] leading-none">×</button>
                )}
                <input ref={logoRef} type="file" accept="image/*" className="hidden"
                  onChange={async (e) => {
                    const f = e.target.files?.[0];
                    e.target.value = "";
                    if (f) { try { onUpdateHeader?.({ cakeLogo: await readResized(f, 500) }); } catch { /* ignore */ } }
                  }} />
              </>
            )}
          </div>
          <div className="hidden lg:flex items-center gap-1 text-[13px] shrink-0">
            <HeaderIcon value={headerData.cityIcon} fallback="pin" onChange={(v) => onUpdateHeader?.({ cityIcon: v })} previewMode={previewMode} className="w-3.5 h-3.5" />
            <Editable value={city} onChange={(v) => onUpdateHeader?.({ city: v })} previewMode={previewMode} style={{ color: "#ffffff" }} />
            <ChevronDown className="w-3.5 h-3.5" />
          </div>
          <div className="flex-1 min-w-0 max-w-[520px] mx-auto">
            <div className="bg-white rounded-md h-9 flex items-center px-3 gap-2 text-gray-500 text-[12.5px] overflow-hidden">
              <Search className="w-4 h-4 shrink-0" />
              <Editable
                value={placeholder}
                onChange={(v) => onUpdateHeader?.({ searchPlaceholder: v })}
                previewMode={previewMode}
                className="truncate min-w-0 flex-1"
              />
            </div>
          </div>
          <div className="flex items-start gap-1 sm:gap-3 shrink-0 text-[11px] leading-4">
            <span className="hidden sm:flex flex-col items-center justify-start gap-0.5 w-[72px] text-center whitespace-nowrap">
              <HeaderIcon value={headerData.trackIcon} fallback="truck" onChange={(v) => onUpdateHeader?.({ trackIcon: v })} previewMode={previewMode} />
              <Editable value={headerData.trackLabel || "Track Order"} onChange={(v) => onUpdateHeader?.({ trackLabel: v })} previewMode={previewMode} className="block leading-4" style={{ color: "#ffffff" }} />
            </span>
            <div
              role="button"
              tabIndex={0}
              onClick={(e) => { if (!previewMode && e.target.isContentEditable) return; onOpenCart?.(); }}
              className="relative flex flex-col items-center justify-start gap-0.5 w-[56px] text-center whitespace-nowrap cursor-pointer"
            >
              <HeaderIcon value={headerData.cartIcon} fallback="cart" onChange={(v) => onUpdateHeader?.({ cartIcon: v })} previewMode={previewMode} />
              <DblEditable value={headerData.cartLabel || "Cart"} onChange={(v) => onUpdateHeader?.({ cartLabel: v })} previewMode={previewMode} className="block leading-4" style={{ color: "#ffffff" }} />
              {cartCount > 0 && (
                <span className="absolute -top-1.5 -right-2 bg-white text-[10px] font-bold rounded-full w-4 h-4 flex items-center justify-center" style={{ color: RED }}>
                  {cartCount}
                </span>
              )}
            </div>
            <span className="flex flex-col items-center justify-start gap-0.5 w-[84px] text-center whitespace-nowrap">
              <HeaderIcon value={headerData.loginIcon} fallback="user" onChange={(v) => onUpdateHeader?.({ loginIcon: v })} previewMode={previewMode} />
              <Editable value={headerData.loginLabel || "Login/Signup"} onChange={(v) => onUpdateHeader?.({ loginLabel: v })} previewMode={previewMode} className="block leading-4" style={{ color: "#ffffff" }} />
            </span>
          </div>
        </div>
      </div>

      {/* Nav row with dropdown menus (panel is rendered outside the scroll row so it is never clipped) */}
      <nav ref={navRef} className="bg-white border-b border-black/10 shadow-sm relative" onMouseLeave={() => setOpen(null)}>
        <ul className="max-w-[1400px] mx-auto px-4 sm:px-[4%] h-[40px] flex items-center gap-4 sm:gap-5 lg:justify-between overflow-x-auto whitespace-nowrap [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {CAKESTUDIO_MENUS.map((m) => (
            <li
              key={m.label}
              className="h-full flex items-center shrink-0"
              onMouseEnter={(e) => (m.cols ? openMenu(m, e.currentTarget) : setOpen(null))}
            >
              <DblEditable
                value={L(m.label)}
                onChange={(v) => setLabel(m.label, v)}
                previewMode={previewMode}
                onClick={(e) => {
                  if (!m.cols) { navigateTo(m.label); return; }
                  if (open?.label === m.label) { navigateTo(m.label); return; }
                  openMenu(m, e.currentTarget.parentElement);
                }}
                className="text-[12.5px] font-medium cursor-pointer transition-colors"
                style={{ color: open?.label === m.label ? RED : INK }}
              />
            </li>
          ))}
        </ul>
        {open && (
          <div
            className="absolute top-full z-50 bg-[#fff1ec] rounded-b-lg shadow-lg p-4 flex gap-8 min-w-[200px] max-w-[92vw]"
            style={{ left: open.left }}
          >
            {open.cols.map((c, i) => (
              <div key={i} className="min-w-[130px]">
                {c.title && (
                  <Editable tag="p" value={L(c.title)} onChange={(v) => setLabel(c.title, v)} previewMode={previewMode}
                    className="text-[12px] font-bold mb-2" style={{ color: INK }} />
                )}
                <ul className="space-y-1.5">
                  {c.items.map((it) => (
                    <li key={it}>
                      <DblEditable
                        value={L(it)}
                        onChange={(v) => setLabel(it, v)}
                        previewMode={previewMode}
                        onClick={() => navigateTo(it)}
                        className="text-[12px] text-gray-700 hover:underline"
                      />
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}
      </nav>
    </header>
  );
}

/* ───────────── 2. HERO BANNER ───────────── */

const DEFAULT_SLIDES = [
  { kicker: "Never stop wishing", title: "Classic Cakes", cta: "ORDER NOW", image: IMG(PH.choc, 1400), bg: "#f7d9de" },
  { kicker: "Crafted like fine art", title: "Gourmet Collection", cta: "ORDER NOW", image: IMG(PH.pastry, 1400), bg: "#e7c9a5" },
  { kicker: "Add a touch of wonder", title: "Theme Cakes", cta: "ORDER NOW", image: IMG(PH.fruit, 1400), bg: "#cfe8d6" },
];

export function CakeStudioHeroBlock({ block, onUpdate, previewMode }) {
  const slides = block.slides?.length ? block.slides : DEFAULT_SLIDES;
  const [idx, setIdx] = useState(0);
  const { set } = useUpdater(block, onUpdate);
  const setSlide = (i, p) => set({ slides: slides.map((s, j) => (j === i ? { ...s, ...p } : s)) });

  useEffect(() => {
    if (!previewMode) return undefined;
    const t = setInterval(() => setIdx((i) => (i + 1) % slides.length), 4500);
    return () => clearInterval(t);
  }, [previewMode, slides.length]);

  const s = slides[idx] || slides[0];
  return (
    <section className="w-full relative overflow-hidden" style={{ background: s.bg, fontFamily: FONT }}>
      {!previewMode && (
        <div className="absolute top-3 left-3 z-20 flex items-center gap-2 bg-white/90 rounded-md px-2 py-1 shadow text-[11px] text-[#1f1f1f]">
          <label className="flex items-center gap-1.5">
            Banner colour
            <input type="color" value={s.bg} onInput={(e) => setSlide(idx, { bg: e.target.value })} onChange={(e) => setSlide(idx, { bg: e.target.value })} className="w-7 h-5 p-0 border border-black/20 rounded cursor-pointer" />
          </label>
          <button type="button" title="Add slide" onClick={() => { set({ slides: [...slides, { ...DEFAULT_SLIDES[0], kicker: "New offer", title: "New Collection" }] }); setIdx(slides.length); }}
            className="w-6 h-6 rounded bg-black/10 hover:bg-black/20 flex items-center justify-center"><Plus className="w-3.5 h-3.5" /></button>
          {slides.length > 1 && (
            <button type="button" title="Delete this slide" onClick={() => { set({ slides: slides.filter((_, j) => j !== idx) }); setIdx(0); }}
              className="w-6 h-6 rounded bg-black/10 hover:bg-black/20 flex items-center justify-center"><Trash2 className="w-3.5 h-3.5" /></button>
          )}
        </div>
      )}
      <div className="max-w-[1400px] mx-auto grid md:grid-cols-2 items-center min-h-[300px] sm:min-h-[380px]">
        <div className="px-6 sm:px-[8%] py-10 text-center md:text-left order-2 md:order-1">
          <Editable
            tag="h2"
            value={s.kicker}
            onChange={(v) => setSlide(idx, { kicker: v })}
            previewMode={previewMode}
            className="text-[30px] sm:text-[46px] font-bold italic leading-tight"
            style={{ color: RED_DARK, fontFamily: DISPLAY }}
          />
          <Editable
            tag="p"
            value={s.title}
            onChange={(v) => setSlide(idx, { title: v })}
            previewMode={previewMode}
            className="text-[20px] sm:text-[28px] font-semibold uppercase tracking-wide mt-1"
            style={{ color: INK }}
          />
          <button type="button" className="mt-6 px-8 py-2.5 text-white text-[14px] font-semibold rounded-sm hover:brightness-110" style={{ background: RED }}>
            <Editable value={s.cta} onChange={(v) => setSlide(idx, { cta: v })} previewMode={previewMode} />
          </button>
        </div>
        <div className="order-1 md:order-2 h-[220px] md:h-[380px]">
          <EditableImage src={s.image} alt={s.title} onChange={(v) => setSlide(idx, { image: v })} previewMode={previewMode} />
        </div>
      </div>
      <div className="absolute bottom-3 left-0 right-0 flex justify-center gap-2">
        {slides.map((_, i) => (
          <button
            key={i}
            type="button"
            aria-label={`Slide ${i + 1}`}
            onClick={() => setIdx(i)}
            className="w-2.5 h-2.5 rounded-full transition-colors"
            style={{ background: i === idx ? RED : "rgba(0,0,0,0.25)" }}
          />
        ))}
      </div>
    </section>
  );
}

/* ───────────── 3. CATEGORY TILES ───────────── */

const DEFAULT_TILES = [
  { name: "CLASSIC", image: IMG(PH.choc, 500) },
  { name: "BENTO", image: IMG(PH.cream, 500) },
  { name: "KIDS", image: IMG(PH.fruit, 500) },
  { name: "DESSERTS", image: IMG(PH.pastry, 500) },
  { name: "GOURMET", image: IMG(PH.brownie, 500) },
];

export function CakeStudioCategoriesBlock({ block, onUpdate, previewMode }) {
  const tiles = block.tiles?.length ? block.tiles : DEFAULT_TILES;
  const { set } = useUpdater(block, onUpdate);
  const setTile = (i, p) => set({ tiles: tiles.map((t, j) => (j === i ? { ...t, ...p } : t)) });
  return (
    <section className="w-full px-4 sm:px-[6%] py-10" style={{ background: PINK_BG, fontFamily: FONT }}>
      <Editable
        tag="h2"
        value={block.title || "What will you wish for?"}
        onChange={(v) => set({ title: v })}
        previewMode={previewMode}
        className="block text-center text-[22px] sm:text-[28px] font-semibold mb-8"
        style={{ color: INK, fontFamily: DISPLAY }}
      />
      <div className="max-w-[1180px] mx-auto grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 sm:gap-6">
        {tiles.map((t, i) => (
          <div key={i} className="group cursor-pointer text-center">
            <div className="aspect-[4/5] rounded-2xl overflow-hidden bg-white shadow-sm group-hover:shadow-lg transition-shadow">
              <EditableImage src={t.image} alt={t.name} onChange={(v) => setTile(i, { image: v })} previewMode={previewMode} />
            </div>
            <Editable
              tag="p"
              value={t.name}
              onChange={(v) => setTile(i, { name: v })}
              previewMode={previewMode}
              className="pt-3 text-[14px] font-semibold tracking-wider"
              style={{ color: INK }}
            />
          </div>
        ))}
      </div>
    </section>
  );
}

/* ───────────── 4. PRODUCT GRID ───────────── */

const mk = (name, price, cat, img, extra = {}) => ({ name, price, cat, image: IMG(PH[img], 600), rating: 4.8, reviews: 40, ...extra });
const DEFAULT_PRODUCTS = [
  mk("Classic Chocolate Truffle Pastry", 99, "Pastries", "choc", { badge: "Bestseller", reviews: 210 }),
  mk("Assorted Pastry Box", 199, "Pastries", "pastry", { reviews: 64 }),
  mk("Chocolate Mud Jar Cake", 139, "Jar Cake", "brownie", { reviews: 88 }),
  mk("Choco Mousse Verrine Cup", 209, "Jar Cake", "cream", { badge: "No Added Sugar" }),
  mk("Tropical Pineapple Cupcake", 79, "Cup Cake", "fruit", { reviews: 36 }),
  mk("Assorted Cupcake Indulgence Box", 169, "Cup Cake", "pastry", { reviews: 51 }),
  mk("Blueberry Muffin", 99, "Cup Cake", "bread", { reviews: 23 }),
  mk("Fudge Brownie", 89, "Brownies", "brownie", { badge: "Bestseller", reviews: 320 }),
  mk("Walnut Brownie Slab", 249, "Brownies", "brownie", { reviews: 47 }),
  mk("Red Velvet Jar Cake", 139, "Jar Cake", "cream", { badge: "Bestseller", reviews: 190 }),
  mk("Strawberry Milk Chocolate Pastry", 109, "Pastries", "fruit", { reviews: 52 }),
  mk("Eggless Biscoff Cheesecake Jar", 279, "Jar Cake", "cream", { reviews: 91 }),
  mk("Basque Cheesecake Slice", 209, "Pastries", "pastry", { badge: "New Arrival", rating: 4.5 }),
  mk("Chocolate Chip Cookie", 59, "Cookies", "bread", { reviews: 74 }),
  mk("Oatmeal Raisin Cookie", 59, "Cookies", "bread", { reviews: 33 }),
  mk("Double Chocolate Muffin", 99, "Cup Cake", "brownie", { reviews: 61 }),
];
const DEFAULT_CAKES = [
  mk("Belgian Chocolate Truffle Cake", 549, "Birthday", "choc", { badge: "Bestseller", reviews: 880 }),
  mk("Fresh Fruit Gateau", 649, "Birthday", "fruit", { reviews: 240 }),
  mk("Butterscotch Crunch Cake", 529, "Birthday", "cream", { reviews: 310 }),
  mk("Pineapple Cream Cake", 549, "Birthday", "fruit", { reviews: 180 }),
  mk("Heart Bento Cake", 399, "Bento", "cream", { badge: "Trending", reviews: 95 }),
  mk("Mini Love Bento Cake", 449, "Bento", "choc", { reviews: 61 }),
  mk("Cute Bear Bento Cake", 429, "Bento", "pastry", { reviews: 44 }),
  mk("Rose Anniversary Cake", 799, "Anniversary", "cream", { badge: "Bestseller", reviews: 150 }),
  mk("Red Velvet Anniversary Cake", 749, "Anniversary", "choc", { reviews: 132 }),
  mk("Golden Years Cake", 899, "Anniversary", "pastry", { reviews: 40 }),
  mk("Unicorn Theme Cake", 1299, "Theme", "cream", { reviews: 72 }),
  mk("Cartoon Theme Cake", 1399, "Theme", "fruit", { reviews: 58 }),
  mk("Football Theme Cake", 1469, "Theme", "choc", { reviews: 22 }),
  mk("Photo Print Chocolate Cake", 999, "Photo", "choc", { badge: "Custom", reviews: 84 }),
  mk("Photo Print Vanilla Cake", 949, "Photo", "cream", { reviews: 39 }),
  mk("Eggless Choco Chip Cake", 599, "Eggless", "choc", { reviews: 101 }),
];
const CHIPS = DESSERT_CHIPS;
const PAGE_SIZE = 8;

export function CakeStudioProductsBlock({ block, onUpdate, previewMode, siteId }) {
  const isCakes = block.variant === "cakes" || (!block.variant && /cake/i.test(block.title || ""));
  const products = block.products?.length ? block.products : isCakes ? DEFAULT_CAKES : DEFAULT_PRODUCTS;
  const chipList = isCakes ? CAKE_CHIPS : DESSERT_CHIPS;
  const { set } = useUpdater(block, onUpdate);
  const [sort, setSort] = useState("popular");
  const [chip, setChip] = useState(() => (pendingNav && chipList.includes(pendingNav.chip) ? pendingNav.chip : null));
  const [heading, setHeading] = useState(() => (pendingNav ? pendingNav.heading : null));
  useEffect(() => { pendingNav = null; }, []);
  useEffect(() => {
    const h = (e) => {
      const d = e.detail || {};
      setChip(chipList.includes(d.chip) ? d.chip : null);
      setHeading(d.heading || null);
      setPage(1);
      pendingNav = null;
    };
    window.addEventListener(NAV_EVENT, h);
    return () => window.removeEventListener(NAV_EVENT, h);
  }, [isCakes]);
  const [page, setPage] = useState(1);
  const [sortOpen, setSortOpen] = useState(false);
  const [addModalOpen, setAddModalOpen] = useState(false);

  const list = useMemo(() => {
    let l = products.map((p, i) => ({ ...p, _i: i })).filter((p) => !chip || p.cat === chip);
    if (sort === "low") l = [...l].sort((a, b) => a.price - b.price);
    if (sort === "high") l = [...l].sort((a, b) => b.price - a.price);
    if (sort === "rating") l = [...l].sort((a, b) => b.rating - a.rating);
    return l;
  }, [products, chip, sort]);

  const pages = Math.max(1, Math.ceil(list.length / PAGE_SIZE));
  const cur = Math.min(page, pages);
  const shown = list.slice((cur - 1) * PAGE_SIZE, cur * PAGE_SIZE);

  const setProduct = (i, p) => set({ products: products.map((x, j) => (j === i ? { ...x, ...p } : x)) });

  const handleAdd = (p) => {
    addToCart(siteId || "cake-studio", {
      id: `cakestudio-${p._i}-${p.name}`,
      name: p.name,
      price: `₹${p.price}`,
      image: p.image,
    });
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("site_cart_notification", { detail: { message: `${p.name} added to cart` } }));
    }
  };

  const SORTS = [["popular", "Popularity"], ["low", "Price: Low to High"], ["high", "Price: High to Low"], ["rating", "Top Rated"]];

  return (
    <section id="cakestudio-products" className="w-full px-4 sm:px-[6%] py-10" style={{ background: PINK_BG, fontFamily: FONT }}>
      <Editable
        tag="h2"
        value={heading || block.title || "Buy Desserts"}
        onChange={(v) => { setHeading(null); set({ title: v }); }}
        previewMode={previewMode}
        className="block text-center text-[24px] sm:text-[30px] font-bold mb-6"
        style={{ color: RED, fontFamily: DISPLAY }}
      />

      {/* sort + chips */}
      <div className="max-w-[1180px] mx-auto flex items-center gap-2 sm:gap-3 flex-wrap mb-6">
        <div className="relative">
          <button type="button" onClick={() => setSortOpen((o) => !o)} className="px-4 py-1.5 text-[13px] bg-white border border-black/15 rounded-md flex items-center gap-1.5">
            Sort <ChevronDown className="w-3.5 h-3.5" />
          </button>
          {sortOpen && (
            <ul className="absolute left-0 top-full mt-1 bg-white border border-black/10 rounded-md shadow-lg z-20 w-[180px] py-1">
              {SORTS.map(([k, l]) => (
                <li key={k}>
                  <button
                    type="button"
                    onClick={() => { setSort(k); setSortOpen(false); setPage(1); }}
                    className="w-full text-left px-3 py-1.5 text-[13px] hover:bg-gray-50"
                    style={{ color: sort === k ? RED : INK, fontWeight: sort === k ? 600 : 400 }}
                  >
                    {l}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
        {chipList.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => { setChip(chip === c ? null : c); setPage(1); }}
            className="px-4 py-1.5 text-[13px] rounded-md border transition-colors"
            style={chip === c ? { background: "#fff", borderColor: RED, color: RED } : { background: "#fff", borderColor: "rgba(0,0,0,0.15)", color: INK }}
          >
            {c}{chip === c ? " ×" : ""}
          </button>
        ))}
        {!previewMode && (
          <button
            type="button"
            onClick={() => setAddModalOpen(true)}
            className="ml-auto inline-flex items-center gap-1.5 px-4 py-1.5 text-[13px] font-bold rounded-md text-white shadow-xs hover:brightness-110 cursor-pointer"
            style={{ background: RED }}
            title="Add a new product"
          >
            <Plus className="w-4 h-4" /> Add Product
          </button>
        )}
      </div>

      {/* grid */}
      <div className="max-w-[1180px] mx-auto grid grid-cols-2 lg:grid-cols-4 gap-x-4 sm:gap-x-6 gap-y-8">
        {shown.map((p) => (
          <article key={p._i} className="relative flex flex-col">
            {!previewMode && products.length > 1 && (
              <button
                type="button"
                title="Delete product"
                onClick={() => set({ products: products.filter((_, j) => j !== p._i) })}
                className="absolute top-2 right-2 z-20 w-6 h-6 rounded-full bg-white/95 shadow flex items-center justify-center text-rose-600 hover:bg-rose-50 cursor-pointer"
              >
                <Trash2 className="w-3 h-3" />
              </button>
            )}
            <div className="relative aspect-square rounded-lg overflow-hidden bg-white">
              <EditableImage src={p.image} alt={p.name} onChange={(v) => setProduct(p._i, { image: v })} previewMode={previewMode} />
              <span className="absolute top-2 left-2 pointer-events-none w-4 h-4 bg-white border border-green-600 flex items-center justify-center">
                <span className="w-2 h-2 rounded-full bg-green-600" />
              </span>
              {p.badge && (
                <span className="absolute bottom-0 left-0 text-[10px] font-bold px-2 py-0.5 rounded-tr-md" style={{ background: "#f7c948", color: INK }}>
                  {p.badge}
                </span>
              )}
            </div>
            <Editable
              tag="h4"
              value={p.name}
              onChange={(v) => setProduct(p._i, { name: v })}
              previewMode={previewMode}
              className="text-[13.5px] font-semibold mt-2 leading-snug"
              style={{ color: INK }}
            />
            <div className="flex items-center justify-between mt-1">
              <EditableRate
                value={p.price}
                styledValue={p.priceStyled}
                onChange={(num, styled) => setProduct(p._i, { price: num, priceStyled: styled })}
                previewMode={previewMode}
                tooltip="Click to edit rate / price"
                className="text-[14px] font-bold"
                style={{ color: INK }}
              />
              <Heart className="w-4 h-4 text-gray-500" />
            </div>
            <div className="flex items-center justify-between mt-1">
              <span className="text-[12px] text-gray-600 flex items-center gap-1">
                <Star className="w-3 h-3 fill-current" style={{ color: "#f5a623" }} />
                <Editable
                  value={p.ratingStyled ?? String(p.rating)}
                  onChange={(v) => setProduct(p._i, { rating: plainNumber(v) || 4.8, ratingStyled: v })}
                  previewMode={previewMode}
                  title={!previewMode ? "Click to edit rating" : undefined}
                />
                <span>({p.reviews} Reviews)</span>
              </span>
              <button type="button" onClick={() => handleAdd(p)} className="text-[12px] font-semibold px-3 py-1 rounded text-white hover:brightness-110 active:scale-95 transition" style={{ background: RED }}>
                Add
              </button>
            </div>
          </article>
        ))}
        {!previewMode && (
          <button
            type="button"
            onClick={() => setAddModalOpen(true)}
            className="min-h-[240px] rounded-lg border-2 border-dashed border-black/20 flex flex-col items-center justify-center gap-2 text-xs font-semibold text-gray-600 hover:bg-white/60 transition-colors cursor-pointer"
            title="Add new product"
          >
            <Plus className="w-6 h-6" style={{ color: RED }} />
            <span>Add Product</span>
          </button>
        )}
        {shown.length === 0 && <p className="col-span-full text-center text-gray-500 py-10">No items in this category yet.</p>}
      </div>

      {/* pagination */}
      {pages > 1 && (
        <div className="flex justify-center gap-2 mt-10">
          {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => setPage(n)}
              className="w-8 h-8 text-[13px] rounded border"
              style={n === cur ? { background: "#fff", borderColor: RED, color: RED, fontWeight: 700 } : { background: "#fff", borderColor: "rgba(0,0,0,0.15)", color: INK }}
            >
              {n}
            </button>
          ))}
        </div>
      )}

      <QuickAddProductModal
        isOpen={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        showCategory
        categories={chipList}
        defaultCategory={chip || chipList[0]}
        defaultName={isCakes ? "Signature Belgian Chocolate Cake" : "Artisan Strawberry Pastry Box"}
        defaultRate={599}
        defaultOldRate={0}
        defaultRating={4.9}
        defaultImage={IMG(PH.choc, 600)}
        accentColor={RED}
        onAdd={(prod) => set({ products: [...products, { name: prod.name, price: prod.price, cat: prod.cat, rating: prod.rating, reviews: prod.reviews || 12, image: prod.image }] })}
      />
    </section>
  );
}

/* ───────────── 4b. BESTSELLERS CAROUSEL ───────────── */

const DEFAULT_BEST = [
  mk("Rich Chocolate Truffle Cake", 549, "Cakes", "choc", { reviews: 880 }),
  mk("Tropical Fruit Almond Cake", 649, "Cakes", "fruit", { reviews: 240 }),
  mk("Butterscotch Crunch Cake", 529, "Cakes", "cream", { rating: 5, reviews: 31 }),
  mk("Whipped Cream Pineapple Cake", 549, "Cakes", "fruit", { reviews: 180 }),
  mk("Choco Chip Truffle Cake", 549, "Cakes", "choc", { reviews: 160 }),
  mk("Classic Vanilla Cake", 499, "Cakes", "cream", { reviews: 120 }),
];

export function CakeStudioBestsellersBlock({ block, onUpdate, previewMode, siteId }) {
  const items = block.items?.length ? block.items : DEFAULT_BEST;
  const { set } = useUpdater(block, onUpdate);
  const [addBestOpen, setAddBestOpen] = useState(false);
  const setItem = (i, p) => set({ items: items.map((x, j) => (j === i ? { ...x, ...p } : x)) });
  const add = (p, i) => {
    addToCart(siteId || "cake-studio", { id: `cakestudio-best-${i}-${p.name}`, name: p.name, price: `₹${plainNumber(p.price)}`, image: p.image });
    if (typeof window !== "undefined") window.dispatchEvent(new CustomEvent("site_cart_notification", { detail: { message: `${p.name} added to cart` } }));
  };
  return (
    <section className="w-full px-4 sm:px-[6%] py-10 bg-white" style={{ fontFamily: FONT }}>
      <Editable tag="h2" value={block.title || "Loved Across The Country"} onChange={(v) => set({ title: v })} previewMode={previewMode}
        className="block text-center text-[24px] sm:text-[30px] font-bold" style={{ color: INK, fontFamily: DISPLAY }} />
      <Editable tag="p" value={block.subtitle || "Bestsellers from across the country"} onChange={(v) => set({ subtitle: v })} previewMode={previewMode}
        className="block text-center text-[14px] text-gray-500 mt-1 mb-6" />
      <div className="max-w-[1280px] mx-auto flex gap-4 overflow-x-auto pb-3 snap-x [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {items.map((p, i) => (
          <article key={i} className="relative shrink-0 w-[190px] sm:w-[220px] snap-start">
            {!previewMode && items.length > 1 && (
              <button
                type="button"
                title="Delete product"
                onClick={() => set({ items: items.filter((_, j) => j !== i) })}
                className="absolute top-2 right-2 z-20 w-6 h-6 rounded-full bg-white/95 shadow flex items-center justify-center text-rose-600 hover:bg-rose-50 cursor-pointer"
              >
                <Trash2 className="w-3 h-3" />
              </button>
            )}
            <div className="aspect-square rounded-xl overflow-hidden" style={{ background: PINK_BG }}>
              <EditableImage src={p.image} alt={p.name} onChange={(v) => setItem(i, { image: v })} previewMode={previewMode} />
            </div>
            <Editable tag="h4" value={p.name} onChange={(v) => setItem(i, { name: v })} previewMode={previewMode}
              className="text-[13px] font-semibold mt-2 leading-snug" style={{ color: INK }} />
            <div className="flex items-center justify-between mt-1">
              <EditableRate
                value={p.price}
                styledValue={p.priceStyled}
                onChange={(num, styled) => setItem(i, { price: num, priceStyled: styled })}
                previewMode={previewMode}
                tooltip="Click to edit rate / price"
                className="text-[14px] font-bold"
              />
              <button type="button" onClick={() => add(p, i)} className="text-[12px] font-semibold px-3 py-1 rounded text-white hover:brightness-110" style={{ background: RED }}>Add</button>
            </div>
            <span className="text-[12px] text-gray-600 flex items-center gap-1 mt-1">
              <Star className="w-3 h-3 fill-current" style={{ color: "#f5a623" }} />
              <Editable
                value={p.ratingStyled ?? String(p.rating)}
                onChange={(v) => setItem(i, { rating: plainNumber(v) || 4.8, ratingStyled: v })}
                previewMode={previewMode}
                title={!previewMode ? "Click to edit rating" : undefined}
              />
              <span>({p.reviews} Reviews)</span>
            </span>
          </article>
        ))}
        {!previewMode && (
          <button
            type="button"
            onClick={() => setAddBestOpen(true)}
            className="shrink-0 w-[190px] sm:w-[220px] min-h-[240px] rounded-xl border-2 border-dashed border-black/20 flex flex-col items-center justify-center gap-2 text-xs font-semibold text-gray-600 hover:bg-black/5 cursor-pointer"
            title="Add bestseller product"
          >
            <Plus className="w-6 h-6" style={{ color: RED }} />
            <span>Add Product</span>
          </button>
        )}
      </div>
      <QuickAddProductModal
        isOpen={addBestOpen}
        onClose={() => setAddBestOpen(false)}
        defaultName="Ferrero Hazelnut Celebration Cake"
        defaultRate={699}
        defaultOldRate={0}
        defaultRating={4.9}
        defaultImage={IMG(PH.choc, 600)}
        accentColor={RED}
        onAdd={(prod) => set({ items: [...items, { name: prod.name, price: prod.price, cat: "Cakes", rating: prod.rating, reviews: 18, image: prod.image }] })}
      />
      <p className="text-center mt-4 text-[13px] font-semibold underline cursor-pointer" style={{ color: RED }}>VIEW ALL</p>
    </section>
  );
}

/* ───────────── 4c. TRUST STRIP ───────────── */

const DEFAULT_TRUST = [
  { title: "ON-TIME DELIVERY", desc: "Because no one likes late surprises." },
  { title: "500+ DESIGNS", desc: "Wishes come in all shapes and sizes." },
  { title: "TRUSTED BY THOUSANDS", desc: "Orders you can count on." },
  { title: "BAKED FRESH", desc: "Spreading smiles, one slice at a time." },
];

export function CakeStudioTrustBlock({ block, onUpdate, previewMode }) {
  const items = block.items?.length ? block.items : DEFAULT_TRUST;
  const { set } = useUpdater(block, onUpdate);
  const setItem = (i, p) => set({ items: items.map((x, j) => (j === i ? { ...x, ...p } : x)) });
  return (
    <section className="w-full px-4 sm:px-[6%] py-8" style={{ background: PINK_BG, fontFamily: FONT }}>
      <div className="max-w-[1100px] mx-auto grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
        {items.map((t, i) => (
          <div key={i}>
            <Editable tag="p" value={t.title} onChange={(v) => setItem(i, { title: v })} previewMode={previewMode} className="text-[13px] font-bold tracking-wide" style={{ color: RED }} />
            <Editable tag="p" value={t.desc} onChange={(v) => setItem(i, { desc: v })} previewMode={previewMode} className="text-[12px] text-gray-600 mt-1" />
          </div>
        ))}
      </div>
    </section>
  );
}

/* ───────────── 4d. PROMO BANNER ───────────── */

export function CakeStudioPromoBlock({ block, onUpdate, previewMode }) {
  const { set } = useUpdater(block, onUpdate);
  return (
    <section className="w-full px-4 sm:px-[6%] py-10 bg-white" style={{ fontFamily: FONT }}>
      <div className="relative max-w-[1000px] mx-auto text-center rounded-[28px] px-6 py-10 border-4"
        style={{ background: block.bg || "#fbc9d3", borderColor: block.border || "#d9b44a" }}>
        {!previewMode && (
          <div className="absolute top-2 right-3 flex items-center gap-2 bg-white/90 rounded px-2 py-1 text-[11px] text-[#1f1f1f] shadow">
            <label className="flex items-center gap-1">Fill <input type="color" value={block.bg || "#fbc9d3"} onInput={(e) => set({ bg: e.target.value })} onChange={(e) => set({ bg: e.target.value })} className="w-6 h-5 p-0 border border-black/20 rounded cursor-pointer" /></label>
            <label className="flex items-center gap-1">Border <input type="color" value={block.border || "#d9b44a"} onInput={(e) => set({ border: e.target.value })} onChange={(e) => set({ border: e.target.value })} className="w-6 h-5 p-0 border border-black/20 rounded cursor-pointer" /></label>
          </div>
        )}
        <Editable tag="h3" value={block.title || "The Golden Coupon"} onChange={(v) => set({ title: v })} previewMode={previewMode}
          className="block text-[30px] sm:text-[44px] font-bold italic" style={{ color: RED, fontFamily: DISPLAY }} />
        <Editable tag="p" value={block.text || "Add 3 reminders in your account. Win offers worth Rs. 750"} onChange={(v) => set({ text: v })} previewMode={previewMode}
          className="block text-[15px] mt-2" style={{ color: INK }} />
        <button type="button" className="mt-5 px-8 py-2.5 text-white text-[14px] font-semibold rounded-sm" style={{ background: RED }}>
          <Editable value={block.cta || "UNLOCK NOW"} onChange={(v) => set({ cta: v })} previewMode={previewMode} />
        </button>
      </div>
    </section>
  );
}

/* ───────────── 4e. REELS / SOCIAL STRIP ───────────── */

const DEFAULT_REELS = [PH.choc, PH.brownie, PH.fruit, PH.pastry, PH.cream, PH.bread, PH.choc].map((id) => IMG(id, 400));

export function CakeStudioReelsBlock({ block, onUpdate, previewMode }) {
  const images = block.images?.length ? block.images : DEFAULT_REELS;
  const { set } = useUpdater(block, onUpdate);
  return (
    <section className="w-full py-8 bg-white" style={{ fontFamily: FONT }}>
      <Editable tag="h2" value={block.title || "Fresh From Our Kitchen"} onChange={(v) => set({ title: v })} previewMode={previewMode}
        className="block text-center text-[22px] sm:text-[26px] font-bold mb-5" style={{ color: INK, fontFamily: DISPLAY }} />
      <div className="flex gap-3 overflow-x-auto px-4 sm:px-[6%] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {images.map((src, i) => (
          <div key={i} className="shrink-0 w-[130px] sm:w-[160px] aspect-[9/14] rounded-xl overflow-hidden">
            <EditableImage src={src} onChange={(v) => set({ images: images.map((x, j) => (j === i ? v : x)) })} previewMode={previewMode} />
          </div>
        ))}
        {!previewMode && (
          <button type="button" title="Add photo" onClick={() => set({ images: [...images, IMG(PH.choc, 400)] })}
            className="shrink-0 w-[130px] sm:w-[160px] aspect-[9/14] rounded-xl border-2 border-dashed border-black/20 flex flex-col items-center justify-center gap-1 text-[12px] text-gray-500 hover:bg-black/5">
            <Plus className="w-5 h-5" /> Add photo
          </button>
        )}
      </div>
    </section>
  );
}

/* ───────────── 5. FOOTER ───────────── */

export function CakeStudioSiteFooter({ siteName = "Sugar & Bloom", previewMode, headerData = {}, onUpdateHeader }) {
  const [seoOpen, setSeoOpen] = useState(false);
  const cols = [
    { t: "Company", l: ["About Us", "Careers", "Blog", "Contact Us"] },
    { t: "Cakes", l: ["Birthday Cakes", "Anniversary Cakes", "Photo Cakes", "Theme Cakes"] },
    { t: "Desserts", l: ["Jar Cakes", "Pastries", "Brownies", "Cookies"] },
    { t: "Help", l: ["Track Order", "Delivery Info", "FAQs", "Terms & Privacy"] },
  ];
  return (
    <>
    <div style={{ background: PINK_BG, fontFamily: FONT }} className="border-t border-black/5">
      <button type="button" onClick={() => setSeoOpen((o) => !o)} className="w-full max-w-[1100px] mx-auto flex items-center justify-center gap-3 py-4 text-[14px] font-semibold" style={{ color: INK }}>
        {siteName} – Your Trusted Online Bakery For Every Celebration
        <ChevronDown className={`w-4 h-4 transition-transform ${seoOpen ? "rotate-180" : ""}`} />
      </button>
      {seoOpen && (
        <p className="max-w-[1000px] mx-auto px-4 pb-6 text-[13px] text-gray-600 leading-relaxed">
          Order fresh cakes, jar desserts, brownies and gift hampers online for birthdays, anniversaries and every moment in between, with same-day and midnight delivery.
        </p>
      )}
    </div>
    <footer style={{ background: RED, fontFamily: FONT }} className="text-white">
      <div className="max-w-[1180px] mx-auto px-4 sm:px-[5%] py-10 grid grid-cols-2 md:grid-cols-5 gap-8">
        <div className="col-span-2 md:col-span-1">
          <p className="text-[24px] font-extrabold italic" style={{ fontFamily: DISPLAY }}>{siteName}</p>
          <Editable tag="p" value={headerData.footerTagline || "Freshly baked cakes & desserts, delivered on time."} onChange={(v) => onUpdateHeader?.({ footerTagline: v })} previewMode={previewMode} className="block text-[12.5px] mt-2 opacity-90" />
        </div>
        {cols.map((c) => (
          <div key={c.t}>
            <p className="text-[13px] font-bold mb-3">{c.t}</p>
            <ul className="space-y-1.5">
              {c.l.map((x) => <li key={x} className="text-[12.5px] opacity-90 hover:opacity-100 cursor-pointer">{x}</li>)}
            </ul>
          </div>
        ))}
      </div>
      <div className="text-center text-[12px] py-3 border-t border-white/20" style={{ background: RED_DARK }}>
        © {new Date().getFullYear()} {siteName}. All rights reserved.
      </div>
    </footer>
    </>
  );
}