import { SocialIcon, fixSocialUrl, SOCIAL_PLATFORMS } from "./SocialLinksKit.jsx";
import React, { useContext, useEffect, useRef, useState } from "react";
import { PromptContext } from "../Editor.jsx";
import { createPortal } from "react-dom";
import {
  Palette, Search, User, ShoppingBag, ChevronDown, ChevronLeft, ChevronRight, Truck, Heart, Leaf,
  Sparkles, ArrowUp, MessageCircle, Phone, Instagram, Facebook, Menu, X, Plus, Trash2, ArrowRight, UserCircle,
} from "lucide-react";
import { addToCart } from "../utils/cartStore.js";
import { EditableImage, ImagePickerChip, DblEditable, ColorField } from "./templateEditKit.jsx";

/**
 * Zam Zam Sweets storefront — a close recreation of https://zamzamsweets.co.in/
 *
 *   ZamZamSiteHeader      rotating red announcement bar + sticky white header (logo left, nav right)
 *   ZamZamHeroBlock       full-width banner slideshow (desktop + mobile artwork)
 *   ZamZamProductsBlock   "New Arrivals" grid / "Our Best Sellers" carousel (hover image swap)
 *   ZamZamCollectionsBlock "Featured Collection" tiles
 *   ZamZamAboutBlock      looping brand video + "About us" panel
 *   ZamZamPromosBlock     3-banner slider (Shop Now / Explore Now / Grab Now)
 *   ZamZamSiteFooter      logo, link columns, socials, floating WhatsApp + back-to-top
 *
 * Every text and image is editable in the builder (double-click text, hover an image).
 */

/* ───────────────────────── palette & theme (defaults sampled from the live site) ───────────────────────── */
export const ZZ_DEFAULTS = {
  primary: "#ce0e2d",  // announcement bar, buttons, headings accents, cart badge
  ink: "#022a11",      // nav text + icons (very dark green)
  badge: "#d68641",    // "Trending" tag
  about: "#ce0e2d",    // "About us" panel
  footer: "#fff8e8",   // footer background
  accent: "#f8d456",   // logo yellow / footer stripe
  font: "outfit",
};
const ZZ_FONTS = {
  outfit: "'Outfit', 'Urbanist', 'Nunito Sans', system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif",
  serif: "'Playfair Display', Georgia, 'Times New Roman', serif",
  rounded: "'Fredoka', 'Baloo 2', 'Trebuchet MS', 'Segoe UI', sans-serif",
  sans: "'Inter', system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif",
};
const ZZ_PRESETS = [
  { name: "Zam Zam Red", primary: "#ce0e2d", ink: "#022a11", badge: "#d68641", about: "#ce0e2d", footer: "#fff8e8", accent: "#f8d456" },
  { name: "Saffron", primary: "#e07a10", ink: "#2b1a08", badge: "#7a3b00", about: "#b85f08", footer: "#fff3e0", accent: "#ffd27a" },
  { name: "Royal Maroon", primary: "#7b1e3a", ink: "#2a1018", badge: "#d4a017", about: "#5a1229", footer: "#fdf0f3", accent: "#d4a017" },
  { name: "Heritage Green", primary: "#0b7a4b", ink: "#0f2a1d", badge: "#d4a017", about: "#075c38", footer: "#fff7e8", accent: "#d4a017" },
  { name: "Chocolate", primary: "#5b3325", ink: "#2a1a12", badge: "#c9973a", about: "#3e2218", footer: "#f6ece4", accent: "#c9973a" },
  { name: "Navy Gold", primary: "#1e3a8a", ink: "#111827", badge: "#d4a017", about: "#14275e", footer: "#eef2ff", accent: "#d4a017" },
];
// Colours/fonts are read from CSS variables so the Theme panel can restyle every block live.
const ZZ = {
  red: "var(--zz-primary, #ce0e2d)",
  ink: "var(--zz-ink, #022a11)",
  badge: "var(--zz-badge, #d68641)",
  aboutBg: "var(--zz-about, #ce0e2d)",
  footerBg: "var(--zz-footer, #fff8e8)",
  gold: "var(--zz-accent, #f8d456)",
  cream: "#fdf2c1",      // banner glow behind the hero images
  whatsapp: "#25d366",
};
const FONT = `var(--zz-font, ${ZZ_FONTS.outfit})`;

export function useZamZamTheme(headerData) {
  const t = { ...ZZ_DEFAULTS, ...(headerData?.zzTheme || {}) };
  useEffect(() => {
    if (typeof document === "undefined") return undefined;
    const root = document.documentElement;
    const vars = {
      "--zz-primary": t.primary, "--zz-ink": t.ink, "--zz-badge": t.badge, "--zz-about": t.about,
      "--zz-footer": t.footer, "--zz-accent": t.accent, "--zz-font": ZZ_FONTS[t.font] || ZZ_FONTS.outfit,
    };
    Object.entries(vars).forEach(([k, v]) => root.style.setProperty(k, v));
    return () => Object.keys(vars).forEach((k) => root.style.removeProperty(k));
  }, [t.primary, t.ink, t.badge, t.about, t.footer, t.accent, t.font]);
  return t;
}

export function ZamZamThemePanel({ headerData = {}, onUpdateHeader, className = "" }) {
  const t = { ...ZZ_DEFAULTS, ...(headerData.zzTheme || {}) };
  const setTheme = (patch) => onUpdateHeader?.((prev) => ({ ...prev, zzTheme: { ...(prev.zzTheme || {}), ...patch } }));
  return (
    <div className={`space-y-3 ${className}`}>
      <div className="grid grid-cols-3 gap-2">
        {ZZ_PRESETS.map((pr) => (
          <button key={pr.name} type="button" title={pr.name}
            onClick={() => setTheme({ primary: pr.primary, ink: pr.ink, badge: pr.badge, about: pr.about, footer: pr.footer, accent: pr.accent })}
            className="flex flex-col items-center gap-1 text-[10.5px] text-gray-700 hover:opacity-80 text-center">
            <span className="w-full h-7 rounded border border-black/10 flex overflow-hidden">
              <span className="flex-1" style={{ background: pr.primary }} />
              <span className="flex-1" style={{ background: pr.accent }} />
              <span className="flex-1" style={{ background: pr.footer }} />
            </span>
            {pr.name}
          </button>
        ))}
      </div>
      <ColorField label="Main colour (top bar, buttons)" value={t.primary} onChange={(v) => setTheme({ primary: v })} />
      <ColorField label="Text & icons (nav)" value={t.ink} onChange={(v) => setTheme({ ink: v })} />
      <ColorField label="“Trending” tag" value={t.badge} onChange={(v) => setTheme({ badge: v })} />
      <ColorField label="About panel" value={t.about} onChange={(v) => setTheme({ about: v })} />
      <ColorField label="Footer background" value={t.footer} onChange={(v) => setTheme({ footer: v })} />
      <ColorField label="Accent (stripe, highlights)" value={t.accent} onChange={(v) => setTheme({ accent: v })} />
      <label className="flex items-center justify-between gap-3 text-[12px] text-[#1f1f1f]">
        <span>Font</span>
        <select value={t.font} onChange={(e) => setTheme({ font: e.target.value })} className="border border-black/20 rounded px-1.5 py-1 text-[12px] bg-white">
          <option value="outfit">Outfit (Zam Zam)</option>
          <option value="sans">Modern sans</option>
          <option value="serif">Elegant serif</option>
          <option value="rounded">Friendly rounded</option>
        </select>
      </label>
      <button type="button" onClick={() => onUpdateHeader?.((prev) => ({ ...prev, zzTheme: {} }))}
        className="w-full py-1.5 rounded-md border border-black/15 text-[12px] font-semibold text-[#1f1f1f] hover:bg-gray-50">
        Reset to Zam Zam colours
      </button>
    </div>
  );
}

export function ZamZamThemeButton({ headerData = {}, onUpdateHeader }) {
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
        style={{ background: "#ce0e2d" }}>
        <Palette className="w-3.5 h-3.5" /> Theme
      </button>
      {open && createPortal(
        <div ref={popRef} className="fixed z-[200] w-[290px] max-h-[75vh] overflow-y-auto bg-white rounded-xl shadow-2xl border border-black/10 p-4"
          style={{ top: pos.top, right: pos.right }}>
          <p className="text-[13px] font-bold text-[#1f1f1f] mb-3">Site colours & font</p>
          <ZamZamThemePanel headerData={headerData} onUpdateHeader={onUpdateHeader} />
        </div>,
        document.body
      )}
    </>
  );
}

/* ───────────────────────── real site assets ───────────────────────── */
const SITE = "https://zamzamsweets.co.in";
const FILE = (name, v, w = 1200) => `${SITE}/cdn/shop/files/${name}?v=${v}&width=${w}`;
const ZZ_LOGO = FILE("ZAM_ZAM.png", 1789105458, 600);
const ZZ_LOGO_FOOTER = FILE("ZAM_ZAM_01.png", 1789105566, 600);
const ZZ_VIDEO = `${SITE}/cdn/shop/videos/c/vp/d6a462fee0324b0ca7b423647c2cfbd4/d6a462fee0324b0ca7b423647c2cfbd4.HD-1080p-7.2Mbps-82259296.mp4?v=0`;
const ZZ_VIDEO_POSTER = FILE("preview_images/d6a462fee0324b0ca7b423647c2cfbd4.thumbnail.0000000000.jpg", 1776837147, 1600);

const DEFAULT_ANNOUNCE = [
  "Enjoy **Free Delivery** on orders 500 /- and above",
  "Get Flat10% offer on your first purchase. Use Code: WELCOME",
  "Shipping across India",
];
const DEFAULT_SHOP_MENU = ["Everyday Crunchies", "Family Snack Time", "Festive Favourites", "Tea-Time Bliss", "Grandma’s Treats"];

const DEFAULT_HERO = [
  { image: FILE("SK_box_-_Web.jpg", 1789739221, 2400), mobile: FILE("SK_box_-_mobile.jpg", 1789739221, 900) },
  { image: FILE("WhatsApp_Image_2026-09-16_at_10.50.21.jpg", 1789710432, 2400) },
  { image: FILE("grandma-web.png", 1789739222, 2400) },
];

const NEW_ITEMS = [
  { name: "GHEE MYSOREPAK", price: "From Rs. 279.00", image: FILE("Mysorepak_1.jpg", 1777114001, 800), alt: FILE("1_bac93554-35b1-4288-98b5-43440d0b2127.png", 1777114022, 800) },
  { name: "BOMBAY MIXTURE", price: "Rs. 176.00", image: FILE("BombayMixture2.jpg", 1756714116, 800), alt: FILE("BombayMixture3.jpg", 1757403341, 800) },
  { name: "CASHEW BISCUITS", price: "Rs. 221.00", image: FILE("CashewBiscuits1.png", 1781165656, 800), alt: FILE("CashewBiscuits5.jpg", 1765610797, 800) },
  { name: "PARTY GIFT BOX (MOTHI LADDU 40G, BOMBAYMIXTURE 40G)", price: "Rs. 68.00", image: FILE("SweetKaaram1.jpg", 1765368232, 800), alt: FILE("SweetKaaram2.jpg", 1765368232, 800) },
];
const BEST_ITEMS = [
  { name: "MOTHI LADDU", price: "From Rs. 235.00", image: FILE("Mothi_Laddu.png", 1781165806, 800), alt: FILE("ModhiLaddu4.jpg", 1765610707, 800) },
  { name: "PREMIUM KAJU KATLI", price: "Rs. 551.00", image: FILE("2_bab9c93c-dce4-4a81-8b31-6194aeb19060.png", 1777113932, 800), alt: FILE("3_0308cff3-d700-47aa-8ad5-9c822a08089f.png", 1777113940, 800) },
  { name: "MADRAS MIXTURE", price: "Rs. 176.00", image: FILE("WhatsAppImage2025-08-29at19.16.40_f94eaa63.jpg", 1765019760, 800), alt: FILE("WhatsAppImage2025-08-29at19.16.41_5aafce6c.jpg", 1756714423, 800) },
  { name: "POTATO FLAKES MIXTURE (SWEET)", price: "Rs. 235.00", image: FILE("PotatoFlakesMixture1.png", 1781165548, 800), alt: FILE("PotatoFlakesMixture2.jpg", 1765610769, 800) },
  { name: "ANDHRA MURUKKU", price: "Rs. 125.00", image: FILE("Andhra_Murukku.jpg", 1761643729, 800), alt: FILE("AndhraMurukku1_b45b7744-7e68-4aa5-aa37-30c13271b4cf.jpg", 1761643729, 800) },
];

// Collection photos aren't exposed on the homepage markup, so these use product shots — swap them in the editor.
const DEFAULT_TILES = [
  { title: "Everyday Crunchies", image: FILE("BombayMixture3.jpg", 1757403341, 700) },
  { title: "Family Snack Time", image: FILE("WhatsAppImage2025-08-29at19.16.41_5aafce6c.jpg", 1756714423, 700) },
  { title: "Festive Favourites", image: FILE("2_bab9c93c-dce4-4a81-8b31-6194aeb19060.png", 1777113932, 700) },
  { title: "Tea-Time Bliss", image: FILE("CashewBiscuits5.jpg", 1765610797, 700) },
  { title: "Grandma’s Treats", image: FILE("ModhiLaddu4.jpg", 1765610707, 700) },
];

const DEFAULT_PROMOS = [
  { image: FILE("THE_PERFECT_GIFT_WITH_SWEETNESS.jpg", 1777055085, 2400), cta: "Shop Now" },
  { image: FILE("CRISPY_SPICY_IRRESISTIBLE.jpg", 1777055151, 2400), cta: "Explore Now" },
  { image: FILE("AUTHENTIC_SWEETS_TIMLESS_TASTE.jpg", 1777055222, 2400), cta: "Grab Now" },
];

const DEFAULT_FOOTER_COLS = [
  { title: "Our Policies", links: ["Privacy Policy", "Shipping policy", "Return and Refund"] },
  { title: "Information", links: ["Our Outlets", "Track Your Order", "About us", "Contact us", "FAQ's", "Combos"] },
  { title: "Made For You", links: ["Customizable Packs", "Personalized Branding", "Bulk Orders", "Corporate Gifting", "Event Gifting"] },
];

/* ───────────────────────── styles & animations ───────────────────────── */
const CSS = `
@keyframes zz-slide{from{opacity:0;transform:translateY(60%)}to{opacity:1;transform:none}}
@keyframes zz-settle{from{transform:scale(1.06)}to{transform:scale(1)}}
@keyframes zz-float{0%,100%{transform:translateY(0)}50%{transform:translateY(-3px)}}
@keyframes zz-pulse{0%{box-shadow:0 0 0 0 rgba(37,211,102,.55)}70%{box-shadow:0 0 0 16px rgba(37,211,102,0)}100%{box-shadow:0 0 0 0 rgba(37,211,102,0)}}
@keyframes zz-pop{0%{transform:scale(.5)}60%{transform:scale(1.25)}100%{transform:scale(1)}}
@keyframes zz-drop{from{opacity:0;transform:translateY(-8px)}to{opacity:1;transform:none}}
.zz-root{font-family:${FONT}}
.zz-slide{animation:zz-slide .55s cubic-bezier(.22,.8,.3,1) both}
.zz-settle{animation:zz-settle 7s ease-out both}
.zz-float{animation:zz-float 2.4s ease-in-out infinite}
.zz-pop{animation:zz-pop .4s ease both}
.zz-reveal{opacity:0;transform:translateY(26px);transition:opacity .7s ease,transform .7s ease;transition-delay:var(--d,0ms)}
.zz-reveal.zz-in{opacity:1;transform:none}
.zz-nav{position:relative;white-space:nowrap}
.zz-nav:after{content:"";position:absolute;left:0;bottom:-6px;height:2px;width:0;background:${ZZ.red};transition:width .3s ease}
.zz-nav:hover:after,.zz-nav.zz-active:after{width:100%}
.zz-card .zz-main,.zz-card .zz-alt{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;transition:opacity .5s ease,transform .7s ease}
.zz-card .zz-alt{opacity:0}
.zz-card:hover .zz-alt{opacity:1;transform:scale(1.05)}
.zz-card:hover .zz-main{transform:scale(1.05)}
.zz-btn{transition:background .25s ease,color .25s ease,transform .2s ease,box-shadow .25s ease}
.zz-btn:hover{transform:translateY(-2px);box-shadow:0 8px 18px rgba(206,14,45,.25)}
.zz-tile img{transition:transform .8s ease}
.zz-tile:hover img{transform:scale(1.08)}
.zz-tile{transition:transform .35s ease,box-shadow .35s ease}
.zz-tile:hover{transform:translateY(-6px);box-shadow:0 16px 30px rgba(2,42,17,.18)}
.zz-track{display:flex;scroll-snap-type:x mandatory;overflow-x:auto;scroll-behavior:smooth;scrollbar-width:none}
.zz-track::-webkit-scrollbar{display:none}
.zz-track>*{scroll-snap-align:start}
@media (prefers-reduced-motion:reduce){.zz-reveal{opacity:1;transform:none;transition:none}.zz-settle,.zz-float,.zz-slide{animation:none}}
`;
const Styles = () => <style>{CSS}</style>;

function useZamZamFont() {
  useEffect(() => {
    if (typeof document === "undefined" || document.getElementById("zz-font")) return;
    const l = document.createElement("link");
    l.id = "zz-font";
    l.rel = "stylesheet";
    l.href = "https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700&family=Playfair+Display:wght@500;600;700&family=Fredoka:wght@400;500;600&family=Inter:wght@400;500;600&display=swap";
    document.head.appendChild(l);
  }, []);
}

/* ───────────────────────── helpers ───────────────────────── */
const patchBlock = (onUpdate) => (patch) => onUpdate?.(() => patch);
const patchList = (onUpdate, key, defaults) => (i, patch) =>
  onUpdate?.((cur) => ({ [key]: (cur[key]?.length ? cur[key] : defaults).map((it, k) => (k === i ? { ...it, ...patch } : it)) }));

// **bold** and *italic* inline markup so editable strings can keep the site's emphasis.
function rich(text = "") {
  return String(text).split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g).filter(Boolean).map((part, i) => {
    if (part.startsWith("**")) return <strong key={i} className="font-semibold">{part.slice(2, -2)}</strong>;
    if (part.startsWith("*")) return <em key={i}>{part.slice(1, -1)}</em>;
    return <React.Fragment key={i}>{part}</React.Fragment>;
  });
}

// Text you can double-click to edit; shows the **bold** / *italic* markup rendered until you start editing.
function RichEditable({ value, onChange, className = "", style }) {
  const [editing, setEditing] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    if (editing && ref.current) {
      ref.current.focus();
      const r = document.createRange(); r.selectNodeContents(ref.current);
      const sel = window.getSelection(); sel.removeAllRanges(); sel.addRange(r);
    }
  }, [editing]);
  return (
    <span ref={ref} contentEditable={editing} suppressContentEditableWarning style={style}
      title={editing ? undefined : "Double-click to edit · use **bold** for emphasis"}
      onDoubleClick={() => setEditing(true)}
      onBlur={(e) => { if (editing) { setEditing(false); onChange(e.currentTarget.textContent); } }}
      onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); e.currentTarget.blur(); } }}
      className={`${className} ${editing ? "outline-none bg-white/20 rounded px-1 cursor-text" : "cursor-pointer"}`}>
      {editing ? value : rich(value)}
    </span>
  );
}

function useSlider(enabled, count, ms) {
  const [i, setI] = useState(0);
  const [tick, setTick] = useState(0);
  useEffect(() => {
    if (!enabled || count < 2) return undefined;
    const t = setInterval(() => setI((x) => (x + 1) % count), ms);
    return () => clearInterval(t);
  }, [enabled, count, ms, tick]);
  const go = (n) => { setI(((n % count) + count) % count); setTick((x) => x + 1); };
  return [i, go];
}

function Reveal({ previewMode, delay = 0, className = "", children }) {
  const ref = useRef(null);
  const [seen, setSeen] = useState(!previewMode);
  useEffect(() => {
    if (!previewMode) { setSeen(true); return undefined; }
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") { setSeen(true); return undefined; }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSeen(true); io.disconnect(); } }, { threshold: 0.12 });
    io.observe(el);
    return () => io.disconnect();
  }, [previewMode]);
  return <div ref={ref} style={{ "--d": `${delay}ms` }} className={`zz-reveal ${seen ? "zz-in" : ""} ${className}`}>{children}</div>;
}

const SectionTitle = ({ value, onChange, previewMode }) => (
  <Reveal previewMode={previewMode}>
    <DblEditable tag="h2" value={value} onChange={onChange} previewMode={previewMode}
      className="block text-center text-[26px] sm:text-[34px] font-semibold tracking-tight mb-8 sm:mb-10" style={{ color: ZZ.ink }} />
  </Reveal>
);

const ArrowBtn = ({ dir, onClick, className = "" }) => (
  <button type="button" aria-label={dir === "l" ? "Previous slide" : "Next slide"} onClick={onClick}
    className={`w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-white/90 hover:bg-white shadow-md flex items-center justify-center transition-all hover:scale-110 ${className}`} style={{ color: ZZ.ink }}>
    {dir === "l" ? <ChevronLeft size={20} /> : <ChevronRight size={20} />}
  </button>
);

/* ───────────────────────── header (announcement bar + nav) ───────────────────────── */
export function ZamZamSiteHeader({
  logo, siteName = "Zam Zam Sweets", pages = [], currentPageId, onSelectPage,
  cartCount = 0, onOpenCart, previewMode, headerData = {}, onUpdateHeader,
}) {
  useZamZamFont();
  useZamZamTheme(headerData);
  const msgs = headerData.zzAnnounce?.length ? headerData.zzAnnounce : DEFAULT_ANNOUNCE;
  const shopMenu = headerData.zzShopMenu?.length ? headerData.zzShopMenu : DEFAULT_SHOP_MENU;
  const navLabels = headerData.navLabels || {};
  const [ai, setAi] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [q, setQ] = useState("");
  const [acctOpen, setAcctOpen] = useState(false);
  const [acctPos, setAcctPos] = useState({ top: 80, right: 8 });
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const acctBtnRef = useRef(null);

  useEffect(() => {
    if (!previewMode) return undefined;
    const t = setInterval(() => setAi((x) => (x + 1) % msgs.length), 4000);
    return () => clearInterval(t);
  }, [previewMode, msgs.length]);

  const home = pages[0];
  const navPages = pages.length > 1 ? pages.slice(1) : [];
  const setMsg = (i, v) => onUpdateHeader?.({ zzAnnounce: msgs.map((m, j) => (j === i ? v : m)) });
  const setNavLabel = (id, v) => onUpdateHeader?.((prev) => ({ ...prev, navLabels: { ...(prev.navLabels || {}), [id]: String(v || "").trim() } }));
  const go = (p) => { onSelectPage?.(p.id); setMobileOpen(false); setMenuOpen(false); };
  const logoSrc = headerData.zzLogo || logo || ZZ_LOGO;
  const current = msgs[ai % msgs.length] || "";
  const labelOf = (p) => String(navLabels[p.id] || p.name).replace(/^\u27E6\{[\s\S]*?\}\u27E7/, "");
  const results = q.trim() ? navPages.filter((p) => labelOf(p).toLowerCase().includes(q.trim().toLowerCase())) : [];
  const closeSearch = () => { setSearchOpen(false); setQ(""); };
  const runSearch = () => {
    const hit = results[0] || navPages.find((p) => /shop|product|all/i.test(p.name));
    if (hit) go(hit);
    closeSearch();
  };
  const openAcct = () => {
    if (acctBtnRef.current) {
      const r = acctBtnRef.current.getBoundingClientRect();
      setAcctPos({ top: r.bottom + 14, right: Math.max(8, window.innerWidth - r.right - 8) });
    }
    setSent(false);
    setAcctOpen(true);
    closeSearch();
  };
  const goNamed = (re) => { const hit = pages.find((p) => re.test(p.name)); if (hit) go(hit); setAcctOpen(false); };

  return (
    <header className="zz-root w-full sticky top-0 z-30 bg-white" style={{ fontFamily: FONT }}>
      <Styles />
      {/* announcement bar */}
      <div className="text-white text-[12px] h-[34px] overflow-hidden" style={{ background: ZZ.red }}>
        {previewMode ? (
          <div key={ai} className="zz-slide h-full flex items-center justify-center gap-2.5 px-4 text-center">
            {/shipping/i.test(current) && <Truck size={14} className="shrink-0" />}
            <span className="truncate">{rich(current)}</span>
          </div>
        ) : (
          <div className="h-full flex items-center justify-center gap-8 px-4">
            {msgs.map((m, i) => (
              <RichEditable key={i} value={m} onChange={(v) => setMsg(i, v)} className={`truncate min-w-0 ${i > 0 ? "hidden md:inline" : ""}`} />
            ))}
          </div>
        )}
      </div>

      {/* main bar */}
      <div className="border-b border-black/5 shadow-[0_1px_0_rgba(0,0,0,.03)]">
        <div className="max-w-[1900px] mx-auto px-4 sm:px-8 lg:px-9 h-[60px] sm:h-[68px] flex items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <button type="button" aria-label="Menu" className="lg:hidden p-1" style={{ color: ZZ.ink }} onClick={() => setMobileOpen((o) => !o)}>
              {mobileOpen ? <X size={26} /> : <Menu size={26} />}
            </button>
            <div className="h-[38px] sm:h-[46px] w-[110px] sm:w-[140px] cursor-pointer shrink-0" onClick={() => home && onSelectPage?.(home.id)}>
              <EditableImage src={logoSrc} alt={headerData.siteName || siteName} previewMode={previewMode}
                className="w-full h-full object-contain object-left" onChange={(v) => onUpdateHeader?.({ zzLogo: v })} />
            </div>
          </div>

          <div className="flex items-center gap-6 xl:gap-12 ml-auto min-w-0">
          <nav className="hidden lg:flex items-center gap-6 xl:gap-10 text-[14px] min-w-0 overflow-x-auto no-scrollbar py-1" style={{ color: ZZ.ink }}>
            {navPages.map((p) => {
              const label = navLabels[p.id] || p.name;
              const isShop = /^shop/i.test(p.name);
              const trending = /best/i.test(p.name);
              const active = currentPageId != null && p.id === currentPageId;
              return (
                <div key={p.id} className="relative shrink-0 whitespace-nowrap" onMouseEnter={() => isShop && setMenuOpen(true)} onMouseLeave={() => isShop && setMenuOpen(false)}>
                  {trending && (
                    <span className="zz-float absolute -top-[22px] -right-3 text-[10px] leading-none px-2 py-[4px] rounded-md text-white pointer-events-none" style={{ background: ZZ.badge }}>
                      Trending
                      <span className="absolute left-3 -bottom-1 w-2 h-2 rotate-45" style={{ background: ZZ.badge }} />
                    </span>
                  )}
                  <span className="inline-flex items-center gap-1.5">
                    <DblEditable value={label} onChange={(v) => setNavLabel(p.id, v)} previewMode={previewMode} onClick={() => go(p)}
                      className={`zz-nav inline-block ${active ? "zz-active" : ""}`} />
                    {isShop && <ChevronDown size={14} className={`transition-transform duration-300 ${menuOpen ? "rotate-180" : ""}`} />}
                  </span>
                  {isShop && (
                    <div className={`absolute left-0 top-full pt-5 z-40 transition-all duration-300 ${menuOpen ? "opacity-100 translate-y-0 pointer-events-auto" : "opacity-0 -translate-y-2 pointer-events-none"}`}>
                      <ul className="bg-white shadow-xl rounded-lg py-2 w-[240px] border border-black/5">
                        {shopMenu.map((m, k) => (
                          <li key={k} className="px-5 py-2 text-[14px] cursor-pointer hover:bg-[#fff3f4] hover:pl-7 transition-all" onClick={() => go(p)}>
                            <DblEditable value={m} previewMode={previewMode}
                              onChange={(v) => onUpdateHeader?.({ zzShopMenu: shopMenu.map((x, q) => (q === k ? v : x)) })} />
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              );
            })}
          </nav>

          <div className="flex items-center gap-5 sm:gap-6" style={{ color: ZZ.ink }}>
            <button type="button" aria-label="Search" onClick={() => { setSearchOpen((o) => !o); setAcctOpen(false); }} className="hover:scale-110 transition-transform"><Search size={22} strokeWidth={2.2} /></button>
            <button ref={acctBtnRef} type="button" aria-label="Account" onClick={openAcct} className="hover:scale-110 transition-transform"><User size={22} strokeWidth={2.2} /></button>
            <button type="button" aria-label="Cart" onClick={onOpenCart} className="relative hover:scale-110 transition-transform">
              <ShoppingBag size={22} strokeWidth={2.2} />
              {cartCount > 0 && (
                <span key={cartCount} className="zz-pop absolute -top-2 -right-2.5 min-w-[18px] h-[18px] px-1 rounded-full text-[11px] leading-[18px] text-center text-white" style={{ background: ZZ.red }}>{cartCount}</span>
              )}
            </button>
          </div>
          </div>
        </div>

        {/* search panel */}
        {searchOpen && (
          <div className="border-t border-black/5 bg-white px-4 sm:px-8 py-3" style={{ color: ZZ.ink }}>
            <div className="max-w-[720px] mx-auto">
              <div className="flex items-center gap-3 rounded-full border border-black/15 px-4 h-11">
                <Search size={18} />
                <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") runSearch(); if (e.key === "Escape") closeSearch(); }}
                  placeholder={headerData.zzSearchPh || "Search for sweets, snacks, gifts…"} className="flex-1 min-w-0 bg-transparent outline-none text-[14px]" />
                <button type="button" aria-label="Close search" onClick={closeSearch}><X size={18} /></button>
              </div>
              {results.length > 0 && (
                <ul className="mt-2 rounded-xl border border-black/10 overflow-hidden text-[14px]">
                  {results.map((p) => (
                    <li key={p.id} className="px-4 py-2.5 cursor-pointer hover:bg-[#fff3f4]" onClick={() => { go(p); closeSearch(); }}>{labelOf(p)}</li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        )}

        {/* account / sign-in popup */}
        {acctOpen && createPortal(
          <>
            <div className="fixed inset-0 z-[190]" onClick={() => setAcctOpen(false)} />
            <div className="fixed z-[200] w-[360px] max-w-[92vw] bg-white rounded-2xl shadow-2xl border border-black/10 p-5"
              style={{ top: acctPos.top, right: acctPos.right, fontFamily: FONT, color: ZZ.ink }}>
              <div className="flex items-center justify-between gap-3">
                <DblEditable value={headerData.zzSignTitle || "Sign in or create account"} previewMode={previewMode}
                  onChange={(v) => onUpdateHeader?.({ zzSignTitle: v })} className="text-[17px] font-semibold" />
                <button type="button" aria-label="Close" onClick={() => setAcctOpen(false)}
                  className="w-8 h-8 shrink-0 rounded-full bg-black/10 hover:bg-black/20 flex items-center justify-center"><X size={16} /></button>
              </div>
              {sent ? (
                <p className="mt-4 text-[14px]">Thanks! Check your inbox for the sign-in link.</p>
              ) : (
                <div className="mt-4 flex items-center rounded-xl border border-black/20 px-3 h-12 focus-within:border-black/50">
                  <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" placeholder="Email"
                    onKeyDown={(e) => { if (e.key === "Enter" && email.includes("@")) setSent(true); }}
                    className="flex-1 min-w-0 bg-transparent outline-none text-[14px]" />
                  <button type="button" aria-label="Continue" onClick={() => email.includes("@") && setSent(true)}><ArrowRight size={18} /></button>
                </div>
              )}
              <label className="mt-3 flex items-center gap-2 text-[12.5px]">
                <input type="checkbox" defaultChecked style={{ accentColor: ZZ.red }} />
                <DblEditable value={headerData.zzSignOpt || "Email me with news and offers"} previewMode={previewMode}
                  onChange={(v) => onUpdateHeader?.({ zzSignOpt: v })} />
              </label>
              <div className="mt-4 grid grid-cols-2 gap-3">
                <button type="button" onClick={() => goNamed(/order|track/i)} className="h-11 rounded-xl border border-black/15 hover:bg-black/5 flex items-center justify-center gap-2 text-[13.5px]">
                  <ShoppingBag size={15} />
                  <DblEditable value={headerData.zzOrdersLabel || "Orders"} previewMode={previewMode} onChange={(v) => onUpdateHeader?.({ zzOrdersLabel: v })} />
                </button>
                <button type="button" onClick={() => goNamed(/profile|account/i)} className="h-11 rounded-xl border border-black/15 hover:bg-black/5 flex items-center justify-center gap-2 text-[13.5px]">
                  <UserCircle size={15} />
                  <DblEditable value={headerData.zzProfileLabel || "Profile"} previewMode={previewMode} onChange={(v) => onUpdateHeader?.({ zzProfileLabel: v })} />
                </button>
              </div>
            </div>
          </>,
          document.body
        )}

        {/* mobile drawer */}
        <div className={`lg:hidden overflow-hidden transition-all duration-300 ${mobileOpen ? "max-h-[420px] border-t border-black/5" : "max-h-0"}`}>
          <ul className="px-6 py-3 text-[15px]" style={{ color: ZZ.ink }}>
            {navPages.map((p) => (
              <li key={p.id} className="py-2.5 flex items-center gap-2 cursor-pointer" onClick={() => go(p)}>
                {navLabels[p.id] || p.name}
                {/best/i.test(p.name) && <span className="text-[11px] px-2 py-0.5 rounded text-white" style={{ background: ZZ.badge }}>Trending</span>}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </header>
  );
}

/* ───────────────────────── hero banner slideshow ───────────────────────── */
export function ZamZamHeroBlock({ block, onUpdate, previewMode }) {
  useZamZamFont();
  const slides = block.slides?.length ? block.slides : DEFAULT_HERO;
  const updSlide = patchList(onUpdate, "slides", DEFAULT_HERO);
  const n = slides.length;
  const [i, go] = useSlider(previewMode, n, 5500);
  const cur = slides[i] || slides[0];
  const hexOr = (c, d) => (typeof c === "string" && /^#[0-9a-f]{6}$/i.test(c) ? c : d);
  // Picking a Background / Text colour turns the slide into the "photo left, copy right" layout.
  const styleSlide = (p) => updSlide(i, {
    split: true,
    title: cur.title ?? "Fresh from our kitchen",
    subtitle: cur.subtitle ?? "TRADITIONAL SWEETS & SNACKS",
    cta: cur.cta ?? "SHOP NOW",
    bg: cur.bg ?? "#f3cdb4",
    color: cur.color ?? "#8b3a1e",
    ...p,
  });
  const addSlide = () => {
    onUpdate?.((c) => ({ slides: [...(c.slides?.length ? c.slides : DEFAULT_HERO), { image: DEFAULT_HERO[0].image }] }));
    go(n);
  };
  const delSlide = () => {
    onUpdate?.((c) => ({ slides: (c.slides?.length ? c.slides : DEFAULT_HERO).filter((_, k) => k !== i) }));
    go(0);
  };
  return (
    <section className="zz-root group relative w-full overflow-hidden" style={{ background: ZZ.cream }}>
      <Styles />
      {!previewMode && (
        <div className="absolute top-3 left-3 z-20 flex flex-wrap items-center gap-x-3 gap-y-1 bg-white/90 rounded-md px-2 py-1 shadow text-[11px] text-[#1f1f1f]">
          <ImagePickerChip label="Photo" current={cur.image} onChange={(v) => updSlide(i, { image: v })} />
          <label className="flex items-center gap-1">Background
            <input type="color" value={hexOr(cur.bg, "#f3cdb4")} onInput={(e) => styleSlide({ bg: e.target.value })} onChange={(e) => styleSlide({ bg: e.target.value })} className="w-7 h-5 p-0 border border-black/20 rounded cursor-pointer" />
          </label>
          <label className="flex items-center gap-1">Text
            <input type="color" value={hexOr(cur.color, "#8b3a1e")} onInput={(e) => styleSlide({ color: e.target.value })} onChange={(e) => styleSlide({ color: e.target.value })} className="w-7 h-5 p-0 border border-black/20 rounded cursor-pointer" />
          </label>
          <button type="button" title="Add slide" onClick={addSlide} className="w-6 h-6 rounded bg-black/10 hover:bg-black/20 flex items-center justify-center"><Plus className="w-3.5 h-3.5" /></button>
          {n > 1 && (
            <button type="button" title="Delete this slide" onClick={delSlide} className="w-6 h-6 rounded bg-black/10 hover:bg-black/20 flex items-center justify-center"><Trash2 className="w-3.5 h-3.5" /></button>
          )}
        </div>
      )}
      <div className="grid">
        {slides.map((s, k) => {
          const on = k === i;
          return (
            <div key={k} className="[grid-area:1/1] transition-opacity duration-[900ms] ease-in-out"
              style={{ opacity: on ? 1 : 0, zIndex: on ? 2 : 1, pointerEvents: on ? "auto" : "none" }}>
              <div key={on ? `on-${i}` : `off-${k}`} className={on && previewMode ? "zz-settle origin-center" : ""}>
                {s.split ? (
                  <div className="relative w-full overflow-hidden aspect-[16/9] sm:aspect-[2.45/1]" style={{ background: s.bg || "#f3cdb4" }}>
                    <div className="absolute inset-y-0 left-0 w-[62%] bg-cover bg-center"
                      style={{ backgroundImage: `url(${s.image})`, WebkitMaskImage: "linear-gradient(to right,#000 78%,transparent 100%)", maskImage: "linear-gradient(to right,#000 78%,transparent 100%)" }} />
                    <div className="absolute inset-y-0 right-0 w-[48%] pr-[4%] flex flex-col items-end justify-center text-right gap-2 sm:gap-4">
                      <DblEditable tag="h3" value={s.title} onChange={(v) => updSlide(k, { title: v })} previewMode={previewMode}
                        className="text-[clamp(20px,3.6vw,54px)] leading-[1.08] font-semibold max-w-[92%]" style={{ color: s.color, fontFamily: FONT, textShadow: "0 2px 0 rgba(255,255,255,0.55)" }} />
                      <DblEditable tag="p" value={s.subtitle} onChange={(v) => updSlide(k, { subtitle: v })} previewMode={previewMode}
                        className="text-[clamp(11px,1.7vw,26px)] tracking-wide leading-tight max-w-[80%]" style={{ color: s.color, fontFamily: FONT }} />
                      <span className="mt-1 sm:mt-6 rounded-full bg-white px-[clamp(16px,3vw,52px)] py-[clamp(6px,1.1vw,16px)] text-[clamp(12px,2vw,30px)] font-semibold border-2"
                        style={{ color: s.color, borderColor: s.color, fontFamily: FONT }}>
                        <DblEditable value={s.cta} onChange={(v) => updSlide(k, { cta: v })} previewMode={previewMode} />
                      </span>
                    </div>
                  </div>
                ) : previewMode ? (
                  <picture>
                    {s.mobile && <source media="(max-width: 767px)" srcSet={s.mobile} />}
                    <img src={s.image} alt={`Zam Zam Sweets banner ${k + 1}`} className="w-full h-auto block" loading={k === 0 ? "eager" : "lazy"} />
                  </picture>
                ) : (
                  <EditableImage src={s.image} alt={`Banner ${k + 1}`} previewMode={false} className="w-full h-auto block"
                    onChange={(v) => updSlide(k, { image: v })} />
                )}
              </div>
            </div>
          );
        })}
      </div>
      {n > 1 && (
        <>
          <ArrowBtn dir="l" onClick={() => go(i - 1)} className="absolute z-10 left-3 sm:left-5 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100" />
          <ArrowBtn dir="r" onClick={() => go(i + 1)} className="absolute z-10 right-3 sm:right-5 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100" />
          <div className="absolute z-10 bottom-3 sm:bottom-5 left-1/2 -translate-x-1/2 flex gap-2 px-3 py-1.5 rounded-full bg-black/25 backdrop-blur-sm">
            {slides.map((_, k) => (
              <button key={k} type="button" aria-label={`Slide ${k + 1}`} onClick={() => go(k)}
                className={`h-2 rounded-full transition-all duration-500 ${k === i ? "w-6 bg-white" : "w-2 bg-white/60 hover:bg-white/90"}`} />
            ))}
          </div>
        </>
      )}
    </section>
  );
}

/* ───────────────────────── products: New Arrivals grid / Best Sellers carousel ───────────────────────── */
export function ZamZamProductsBlock({ block, onUpdate, previewMode, siteId }) {
  useZamZamFont();
  const best = block.variant === "best";
  const defaults = best ? BEST_ITEMS : NEW_ITEMS;
  const items = block.items?.length ? block.items : defaults;
  const title = block.title ?? (best ? "Our Best Sellers" : "New Arrivals");
  const upd = patchList(onUpdate, "items", defaults);
  const set = patchBlock(onUpdate);
  const setLbl = (k) => (v) => onUpdate?.((c) => ({ labels: { ...(c.labels || {}), [k]: v } }));
  const trackRef = useRef(null);
  const [added, setAdded] = useState(null);
  const scrollBy = (dir) => { const el = trackRef.current; if (el) el.scrollBy({ left: dir * el.clientWidth * 0.8, behavior: "smooth" }); };

  const add = (p, i) => {
    addToCart(siteId || "zam-zam-sweets", {
      id: `zz-${best ? "best" : "new"}-${i}-${p.name}`, name: p.name, price: String(p.price).replace(/^From\s+/i, ""), image: p.image,
    });
    setAdded(i);
    setTimeout(() => setAdded((a) => (a === i ? null : a)), 1400);
  };

  const card = (p, i, cls = "") => (
    <div key={i} className={`zz-card ${cls}`}>
      <div className="relative aspect-square overflow-hidden rounded-xl" style={{ background: "#faf3e3" }}>
        {previewMode ? (
          <>
            <img src={p.image} alt={p.name} loading="lazy" className="zz-main" />
            {p.alt && <img src={p.alt} alt="" loading="lazy" className="zz-alt" />}
          </>
        ) : (
          <EditableImage src={p.image} alt={p.name} previewMode={false} onChange={(v) => upd(i, { image: v })} />
        )}
      </div>
      <DblEditable tag="div" value={p.name} previewMode={previewMode} onChange={(v) => upd(i, { name: v })}
        className="mt-4 text-[14px] sm:text-[15px] font-medium tracking-wide leading-snug line-clamp-2 min-h-[2.6em]" style={{ color: ZZ.ink }} />
      <DblEditable tag="div" value={p.price} previewMode={previewMode} onChange={(v) => upd(i, { price: v })}
        className="mt-1 text-[14px] sm:text-[15px]" style={{ color: ZZ.ink, opacity: 0.8 }} />
      <button type="button" onClick={() => previewMode && add(p, i)}
        className="zz-btn mt-3 w-full py-2.5 rounded-lg text-[14px] font-medium border"
        style={added === i ? { background: ZZ.ink, color: "#fff", borderColor: ZZ.ink } : { color: ZZ.red, borderColor: ZZ.red, background: "transparent" }}
        onMouseEnter={(e) => { if (added !== i) { e.currentTarget.style.background = ZZ.red; e.currentTarget.style.color = "#fff"; } }}
        onMouseLeave={(e) => { if (added !== i) { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = ZZ.red; } }}>
        {added === i
          ? <DblEditable value={block.labels?.added ?? "Added ✓"} previewMode={previewMode} onChange={setLbl("added")} />
          : <DblEditable value={block.labels?.cart ?? "Add to cart"} previewMode={previewMode} onChange={setLbl("cart")} />}
      </button>
    </div>
  );

  return (
    <section className="zz-root w-full bg-white px-4 sm:px-8 lg:px-12 py-12 sm:py-16 overflow-hidden" style={{ fontFamily: FONT }}>
      <Styles />
      <SectionTitle value={title} onChange={(v) => set({ title: v })} previewMode={previewMode} />
      {best ? (
        <div className="relative max-w-[1500px] mx-auto">
          <div ref={trackRef} className="zz-track gap-4 sm:gap-5">
            {items.map((p, i) => card(p, i, "shrink-0 w-[calc(50%-8px)] md:w-[calc(33.333%-14px)] lg:w-[calc(25%-15px)]"))}
          </div>
          {items.length > 4 && (
            <>
              <ArrowBtn dir="l" onClick={() => scrollBy(-1)} className="absolute -left-1 sm:-left-3 top-[34%] border border-black/5" />
              <ArrowBtn dir="r" onClick={() => scrollBy(1)} className="absolute -right-1 sm:-right-3 top-[34%] border border-black/5" />
            </>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 max-w-[1500px] mx-auto">
          {items.map((p, i) => (
            <Reveal key={i} previewMode={previewMode} delay={i * 110}>{card(p, i)}</Reveal>
          ))}
        </div>
      )}
    </section>
  );
}

/* ───────────────────────── featured collections ───────────────────────── */
export function ZamZamCollectionsBlock({ block, onUpdate, previewMode }) {
  useZamZamFont();
  const tiles = block.tiles?.length ? block.tiles : DEFAULT_TILES;
  const upd = patchList(onUpdate, "tiles", DEFAULT_TILES);
  const set = patchBlock(onUpdate);
  return (
    <section className="zz-root w-full px-4 sm:px-8 lg:px-12 py-12 sm:py-16" style={{ fontFamily: FONT, background: "#fffaf0" }}>
      <Styles />
      <SectionTitle value={block.title ?? "Featured Collection"} onChange={(v) => set({ title: v })} previewMode={previewMode} />
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 sm:gap-5 max-w-[1500px] mx-auto">
        {tiles.map((t, i) => (
          <Reveal key={i} previewMode={previewMode} delay={i * 90}>
            <div className="zz-tile relative aspect-[4/5] rounded-2xl overflow-hidden cursor-pointer bg-[#f1e6d2]">
              <EditableImage src={t.image} alt={t.title} previewMode={previewMode} onChange={(v) => upd(i, { image: v })} />
              <div className="absolute inset-x-0 bottom-0 h-1/2 pointer-events-none" style={{ background: "linear-gradient(to top, rgba(2,42,17,.78), transparent)" }} />
              <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5 text-white">
                <DblEditable tag="div" value={t.title} previewMode={previewMode} onChange={(v) => upd(i, { title: v })} className="text-[17px] sm:text-[20px] font-semibold leading-tight" />
                <span className="mt-1 inline-flex items-center gap-1 text-[13px] opacity-90">Shop now <ChevronRight size={14} /></span>
              </div>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

/* ───────────────────────── about: looping video + brand panel ───────────────────────── */
export function ZamZamAboutBlock({ block, onUpdate, previewMode }) {
  useZamZamFont();
  const b = {
    title: "About us",
    body: "We believe that tradition tastes best when it's made with love and shared with pride. Our journey began with a simple goal, to deliver premium quality sweets, snacks that bring people together. From time-honored recipes to modern packaging, everything we create *reflects purity, authenticity, and joy*.",
    perks: ["Handcrafted with Tradition", "Premium Quality Ingredients", "Freshness Guaranteed"],
    cta: "Know More",
    videoUrl: ZZ_VIDEO,
    poster: ZZ_VIDEO_POSTER,
    ...block,
  };
  const set = patchBlock(onUpdate);
  const icons = [Sparkles, Leaf, Heart];
  const requestPrompt = useContext(PromptContext);
  const changeVideo = async () => {
    const u = await requestPrompt("Paste video URL (.mp4)", b.videoUrl);
    if (u && String(u).trim()) set({ videoUrl: String(u).trim() });
  };
  return (
    <section className="zz-root w-full bg-white px-4 sm:px-8 lg:px-12 py-10 sm:py-14" style={{ fontFamily: FONT }}>
      <Styles />
      <Reveal previewMode={previewMode}>
        <div className="max-w-[1500px] mx-auto grid lg:grid-cols-5 rounded-3xl overflow-hidden shadow-[0_18px_40px_rgba(206,14,45,.15)]">
          <div className="lg:col-span-3 relative min-h-[260px] sm:min-h-[380px] bg-black">
            <video key={b.videoUrl} src={b.videoUrl} poster={b.poster} autoPlay muted loop playsInline preload="metadata" className="absolute inset-0 w-full h-full object-cover" />
            {!previewMode && (
              <button type="button" onClick={changeVideo} className="absolute top-3 left-3 z-10 px-3 py-1.5 rounded-md bg-white/90 hover:bg-white text-[12px] font-semibold text-[#1f1f1f]">Change video URL</button>
            )}
          </div>
          <div className="lg:col-span-2 text-white p-8 sm:p-12 flex flex-col justify-center" style={{ background: ZZ.aboutBg }}>
            <DblEditable tag="h3" value={b.title} previewMode={previewMode} onChange={(v) => set({ title: v })} className="block text-[32px] sm:text-[40px] font-semibold mb-4" />
            {previewMode
              ? <p className="text-[15px] sm:text-[16px] leading-relaxed opacity-95">{rich(b.body)}</p>
              : <DblEditable tag="p" value={b.body} previewMode={false} onChange={(v) => set({ body: v })} className="block text-[15px] sm:text-[16px] leading-relaxed opacity-95" />}
            <ul className="mt-6 space-y-3">
              {b.perks.map((p, i) => {
                const Icon = icons[i % icons.length];
                return (
                  <li key={i} className="flex items-center gap-3 text-[15px]">
                    <span className="w-9 h-9 rounded-full bg-white/15 flex items-center justify-center shrink-0"><Icon size={18} /></span>
                    <DblEditable value={p} previewMode={previewMode} onChange={(v) => set({ perks: b.perks.map((x, q) => (q === i ? v : x)) })} />
                  </li>
                );
              })}
            </ul>
            <div>
              <DblEditable tag="span" value={b.cta} previewMode={previewMode} onChange={(v) => set({ cta: v })}
                className="zz-btn mt-7 inline-block px-7 py-3 rounded-lg bg-white text-[14px] font-semibold" style={{ color: ZZ.red }} />
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  );
}

/* ───────────────────────── promo banner slider ───────────────────────── */
export function ZamZamPromosBlock({ block, onUpdate, previewMode }) {
  useZamZamFont();
  const promos = block.promos?.length ? block.promos : DEFAULT_PROMOS;
  const upd = patchList(onUpdate, "promos", DEFAULT_PROMOS);
  const n = promos.length;
  const [i, go] = useSlider(previewMode, n, 5000);
  return (
    <section className="zz-root w-full bg-white px-4 sm:px-8 lg:px-12 py-10 sm:py-14" style={{ fontFamily: FONT }}>
      <Styles />
      <Reveal previewMode={previewMode}>
        <div className="group relative max-w-[1500px] mx-auto rounded-3xl overflow-hidden">
          <div className="flex transition-transform duration-[800ms] ease-[cubic-bezier(.65,0,.35,1)]" style={{ transform: `translateX(-${i * 100}%)` }}>
            {promos.map((p, k) => (
              <div key={k} className="relative w-full shrink-0">
                <EditableImage src={p.image} alt={`Banner ${k + 1}`} previewMode={previewMode} className="w-full h-auto block" onChange={(v) => upd(k, { image: v })} />
                <div className="absolute left-5 sm:left-12 bottom-5 sm:bottom-10">
                  <DblEditable tag="span" value={p.cta} previewMode={previewMode} onChange={(v) => upd(k, { cta: v })}
                    className="zz-btn inline-block px-6 sm:px-9 py-2.5 sm:py-3.5 rounded-lg text-white text-[14px] sm:text-[16px] font-semibold" style={{ background: ZZ.red }} />
                </div>
              </div>
            ))}
          </div>
          {n > 1 && (
            <>
              <ArrowBtn dir="l" onClick={() => go(i - 1)} className="absolute left-3 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100" />
              <ArrowBtn dir="r" onClick={() => go(i + 1)} className="absolute right-3 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100" />
              <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-2">
                {promos.map((_, k) => (
                  <button key={k} type="button" aria-label={`Banner ${k + 1}`} onClick={() => go(k)}
                    className={`h-2 rounded-full transition-all duration-500 ${k === i ? "w-6 bg-white" : "w-2 bg-white/60"}`} />
                ))}
              </div>
            </>
          )}
        </div>
      </Reveal>
    </section>
  );
}

/* ───────────────────────── footer + floating buttons ───────────────────────── */
export function ZamZamSiteFooter({ siteName = "Zam Zam Sweets", previewMode, headerData = {}, onUpdateHeader }) {
  useZamZamFont();
  useZamZamTheme(headerData);
  const cols = headerData.zzFooterCols?.length ? headerData.zzFooterCols : DEFAULT_FOOTER_COLS;
  const setCol = (ci, patch) => onUpdateHeader?.({ zzFooterCols: cols.map((c, j) => (j === ci ? { ...c, ...patch } : c)) });
  const brand = headerData.siteName || siteName;
  const [showTop, setShowTop] = useState(false);
  useEffect(() => {
    if (!previewMode) return undefined;
    const onScroll = () => setShowTop(window.scrollY > 300);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [previewMode]);

  const ed = (key, def, className, style, tag = "span") => (
    <DblEditable tag={tag} value={headerData[key] || def} previewMode={previewMode} onChange={(v) => onUpdateHeader?.({ [key]: v })} className={className} style={style} />
  );
  const wa = headerData.zzWhatsapp || "";
  const floatCls = previewMode ? "fixed right-4 sm:right-6 z-50" : "absolute right-4 z-20";
  const requestPrompt = useContext(PromptContext);
  const onWhatsApp = async (e) => {
    if (previewMode) return;
    e.preventDefault();
    const n = await requestPrompt("WhatsApp number with country code (e.g. 919876543210)", wa);
    if (n !== null && n !== undefined) onUpdateHeader?.({ zzWhatsapp: String(n).replace(/[^0-9]/g, "") });
  };

  return (
    <footer className="zz-root w-full relative" style={{ background: ZZ.footerBg, color: ZZ.ink, fontFamily: FONT }}>
      <Styles />
      <div className="h-1.5 w-full" style={{ background: `linear-gradient(90deg, ${ZZ.red}, ${ZZ.gold}, ${ZZ.red})` }} />
      <div className="max-w-[1500px] mx-auto px-4 sm:px-8 lg:px-12 pt-12 pb-8">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-x-6 gap-y-10">
          <div className="col-span-2 md:col-span-1">
            <div className="h-[64px] w-[190px]">
              <EditableImage src={headerData.zzFooterLogo || ZZ_LOGO_FOOTER} alt={brand} previewMode={previewMode}
                className="w-full h-full object-contain object-left" onChange={(v) => onUpdateHeader?.({ zzFooterLogo: v })} />
            </div>
            {ed("zzFooterTagline", "We believe sweets are more than just desserts, they’re emotions wrapped in sweetness.", "block mt-4 text-[14px] leading-relaxed opacity-85 max-w-[260px]", undefined, "p")}
          </div>
          {cols.map((c, ci) => (
            <div key={ci}>
              <DblEditable tag="p" value={c.title} previewMode={previewMode} onChange={(v) => setCol(ci, { title: v })} className="block text-[16px] font-semibold mb-4" style={{ color: ZZ.red }} />
              <ul className="space-y-2.5">
                {c.links.map((l, li) => (
                  <li key={li} className="text-[14px] opacity-85 hover:opacity-100 hover:translate-x-1 transition-all">
                    <DblEditable value={l} previewMode={previewMode} onChange={(v) => setCol(ci, { links: c.links.map((x, k) => (k === li ? String(v).trim() || x : x)) })} />
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <div>
            {ed("zzFindUs", "Find us on", "block text-[16px] font-semibold mb-4", { color: ZZ.red }, "p")}
            <ul className="space-y-3 text-[14px]">
              <li onClick={() => previewMode && window.open(fixSocialUrl("instagram", headerData.socialUrls?.instagram ?? SOCIAL_PLATFORMS.instagram.home), "_blank", "noopener,noreferrer")} className="flex items-center gap-2.5 hover:translate-x-1 transition-transform cursor-pointer"><SocialIcon platform="instagram" size={18} headerData={headerData} onUpdateHeader={onUpdateHeader} previewMode={previewMode} />{ed("zzInsta", "Instagram")}</li>
              <li onClick={() => previewMode && window.open(fixSocialUrl("facebook", headerData.socialUrls?.facebook ?? SOCIAL_PLATFORMS.facebook.home), "_blank", "noopener,noreferrer")} className="flex items-center gap-2.5 hover:translate-x-1 transition-transform cursor-pointer"><SocialIcon platform="facebook" size={18} headerData={headerData} onUpdateHeader={onUpdateHeader} previewMode={previewMode} />{ed("zzFacebook", "Facebook")}</li>
            </ul>
          </div>
        </div>
        <div className="mt-10 pt-5 border-t flex items-center justify-center text-[13px] opacity-80" style={{ borderColor: "rgba(2,42,17,.15)" }}>
          {ed("zzCopyright", `© ${new Date().getFullYear()}, ${brand}.`)}
        </div>
      </div>

      <a href={`https://wa.me/${wa}`} target="_blank" rel="noreferrer" aria-label="WhatsApp" onClick={onWhatsApp}
        className={`${floatCls} bottom-5 w-[58px] h-[58px] rounded-full flex items-center justify-center border-[3px] border-white shadow-lg hover:scale-110 transition-transform`}
        style={{ background: ZZ.whatsapp, animation: "zz-pulse 2s infinite" }}>
        <span className="relative flex items-center justify-center text-white">
          <MessageCircle size={32} fill="white" strokeWidth={0} />
          <Phone size={14} className="absolute" style={{ color: ZZ.whatsapp }} fill={ZZ.whatsapp} strokeWidth={1.5} />
        </span>
      </a>
      <button type="button" aria-label="Back to top" onClick={() => previewMode && window.scrollTo({ top: 0, behavior: "smooth" })}
        className={`${floatCls} bottom-24 w-11 h-11 rounded-full text-white flex items-center justify-center shadow-lg transition-all duration-300 hover:scale-110 ${previewMode && !showTop ? "opacity-0 translate-y-3 pointer-events-none" : "opacity-100"}`}
        style={{ background: ZZ.ink }}>
        <ArrowUp size={20} />
      </button>
    </footer>
  );
}