import { SocialIcon, fixSocialUrl, SOCIAL_PLATFORMS } from "./SocialLinksKit.jsx";
import React, { useEffect, useRef, useState } from "react";
import { Search, User, ShoppingCart, ChevronRight, ChevronLeft, Plus, Trash2, Facebook, Instagram, Phone } from "lucide-react";
import { addToCart } from "../utils/cartStore.js";
import { EditableImage, ImagePickerChip, DblEditable } from "./templateEditKit.jsx";

/**
 * Big Cup Café storefront — recreation of https://www.bigcup.in/
 *
 *   BigCupSiteHeader     tan bar: logo left, HOME / OUR STORY / SHOP / LEARN / CONTACT + account, search, cart
 *   BigCupHeroBlock      full-bleed slideshow with the "Bean to brew magic" badge and white overlay copy
 *   BigCupCatalogBlock   "Catalog" — Coffee / Spices tiles
 *   BigCupBestsellersBlock  "Bestsellers" product row
 *   BigCupLocationBlock  night-café photo with the Google Map card
 *   BigCupSiteFooter     dark brown footer: logo + policies, Shop online, Address, Subscribe
 *
 * Every text and image is editable in the builder (double-click text, hover an image).
 */

const SITE = "https://www.bigcup.in";
const CDN = "https://cdn.shopify.com/s/files/1/0068/8894/7785/files";
const BC = {
  tan: "#b07d45",
  brown: "#3b1a0d",
  heading: "#8b4a22",
  teal: "#3d7a74",
  bg: "#f6f6f6",
  ink: "#3b1a0d",
};
const BC_LOGO = `${SITE}/cdn/shop/files/BC_logo_copy_2_731e90f8-2e8c-4b50-9514-d455a091d950.png?v=1710891584`;
const BC_MAP = "https://www.google.com/maps/embed?pb=!1m14!1m8!1m3!1d31170.261747408636!2d75.753567!3d12.430874!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3ba5007bec604101:0x28865346184042ed!2sBig Cup Cafe!5e0!3m2!1sen!2sus!4v1711085348640!5m2!1sen!2sus";

const HEAD_FONT = "'Paytone One', 'Baloo 2', 'Trebuchet MS', sans-serif";
const BODY_FONT = "'Poppins', 'Segoe UI', system-ui, sans-serif";
const HERO_FONT = "'Nunito', 'Poppins', system-ui, sans-serif";

const DEFAULT_SLIDES = [
  { image: "/bigcup-hero.jpg", title: "From crop to cup, **Big Cup Café** has been the expert name trusted by coffee aficionados.", color: "#ffffff", plain: true },
  { image: `${CDN}/BC_1.webp?v=1757323470&width=2048`, title: "**Get Free Shipping* on all Orders**", color: "#ffffff" },
  { image: `${CDN}/BC_8b734cad-6d8a-4d10-a24a-cb6c9698eb26.png?v=1716805275&width=2048`, title: "**From planters to growers and brewers, Big Cup Café is powered by seven generations of coffee legacy**", color: "#ffffff" },
];
const DEFAULT_TILES = [
  { title: "Coffee", image: "https://images.unsplash.com/photo-1447933601403-0c6688de566e?auto=format&fit=crop&w=1000&q=80" },
  { title: "Spices", image: "https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=1000&q=80" },
];
const DEFAULT_BEST = [
  { name: "Kiln Dried Green Cardamom - 100g", price: "Rs. 500.00", image: `${SITE}/cdn/shop/products/kiln-dried-green-cardamom.jpg?v=1552747254` },
  { name: "Sun Dried Black Pepper - 100g", price: "Rs. 200.00", image: `${SITE}/cdn/shop/products/sun-dried-black-pepper.jpg?v=1552747542` },
  { name: "Sun Dried Cinnamon - 100g", price: "Rs. 200.00", image: `${SITE}/cdn/shop/products/sun-dried-cinnamon.jpg?v=1552747492` },
];
const DEFAULT_POLICIES = ["Privacy Policy", "Return Policy", "Cancellation", "Partner With Us", "Join Our Team"];
const DEFAULT_SHOP = ["Products", "Subscription", "Starter Kits", "Equipment & Merchandise"];
const DEFAULT_ADDRESS = ["Flagship Café & Roastery,", "Sampigekatte,", "Madikeri - Mysore Road,", "Madikeri - 571201, India."];

/* ───────────────────────── helpers ───────────────────────── */
function useBigCupFonts() {
  useEffect(() => {
    if (document.getElementById("bc-fonts")) return;
    const l = document.createElement("link");
    l.id = "bc-fonts";
    l.rel = "stylesheet";
    l.href = "https://fonts.googleapis.com/css2?family=Paytone+One&family=Poppins:wght@400;500;600;700&family=Nunito:wght@300;400;600;800&display=swap";
    document.head.appendChild(l);
  }, []);
}

const patchList = (onUpdate, key, defaults) => (i, patch) =>
  onUpdate?.((cur) => ({ [key]: (cur[key]?.length ? cur[key] : defaults).map((it, k) => (k === i ? { ...it, ...patch } : it)) }));

function rich(text = "") {
  return String(text).split(/(\*\*[^*]+\*\*)/g).filter(Boolean).map((part, i) =>
    part.startsWith("**") && part.endsWith("**")
      ? <strong key={i} className="font-extrabold">{part.slice(2, -2)}</strong>
      : <React.Fragment key={i}>{part}</React.Fragment>
  );
}

function RichEditable({ value, onChange, previewMode, className = "", style }) {
  const [editing, setEditing] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    if (editing && ref.current) {
      ref.current.focus();
      const r = document.createRange(); r.selectNodeContents(ref.current);
      const sel = window.getSelection(); sel.removeAllRanges(); sel.addRange(r);
    }
  }, [editing]);
  if (previewMode) return <h2 className={className} style={style}>{rich(value)}</h2>;
  return (
    <h2 ref={ref} contentEditable={editing} suppressContentEditableWarning style={style}
      title={editing ? undefined : "Double-click to edit · **bold** for emphasis"}
      onDoubleClick={() => setEditing(true)}
      onBlur={(e) => { if (editing) { setEditing(false); onChange(e.currentTarget.textContent); } }}
      onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); e.currentTarget.blur(); } }}
      className={`${className} ${editing ? "outline-none bg-white/10 rounded cursor-text" : "cursor-pointer"}`}>
      {editing ? value : rich(value)}
    </h2>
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

const PageTitle = ({ children, onChange, previewMode, color = BC.heading }) => (
  <DblEditable tag="h2" value={children} onChange={onChange} previewMode={previewMode}
    className="block text-center text-[30px] sm:text-[38px] leading-tight" style={{ color, fontFamily: HEAD_FONT }} />
);

/* ───────────────────────── header ───────────────────────── */
export function BigCupSiteHeader({
  logo, siteName = "Big Cup Café", pages = [], currentPageId, onSelectPage,
  cartCount = 0, onOpenCart, previewMode, headerData = {}, onUpdateHeader,
}) {
  useBigCupFonts();
  const navLabels = headerData.navLabels || {};
  const setNavLabel = (id, v) => onUpdateHeader?.((prev) => ({ ...prev, navLabels: { ...(prev.navLabels || {}), [id]: String(v || "").trim() } }));
  const [searchOpen, setSearchOpen] = useState(false);
  const home = pages[0];
  const logoSrc = headerData.bcLogo || BC_LOGO;
  return (
    <header className="w-full sticky top-0 z-30" style={{ background: BC.tan, fontFamily: BODY_FONT }}>
      <div className="max-w-[1900px] mx-auto px-4 sm:px-8 h-[56px] sm:h-[64px] flex items-center justify-between gap-6">
        <div className="h-[34px] sm:h-[44px] w-[84px] sm:w-[104px] cursor-pointer shrink-0" onClick={() => home && onSelectPage?.(home.id)}>
          <EditableImage src={logoSrc} alt={headerData.siteName || siteName} previewMode={previewMode}
            className="w-full h-full object-contain object-left" onChange={(v) => onUpdateHeader?.({ bcLogo: v })} />
        </div>
        <div className="flex items-center gap-4 sm:gap-8 text-white min-w-0">
          <nav className="hidden md:flex items-center gap-5 lg:gap-8 text-[12px] font-bold tracking-wider uppercase min-w-0 overflow-x-auto no-scrollbar py-1">
            {pages.map((p) => {
              const active = currentPageId != null && p.id === currentPageId;
              return (
                <span key={p.id} className="relative pb-1 shrink-0 whitespace-nowrap" style={{ borderBottom: active ? "2px solid #fff" : "2px solid transparent" }}>
                  <DblEditable value={navLabels[p.id] || p.name} onChange={(v) => setNavLabel(p.id, v)} previewMode={previewMode}
                    onClick={() => onSelectPage?.(p.id)} className="inline-block hover:opacity-80 transition-opacity" />
                </span>
              );
            })}
          </nav>
          <div className="flex items-center gap-4 shrink-0">
            <User size={17} fill="currentColor" />
            <button type="button" aria-label="Search" onClick={() => setSearchOpen((o) => !o)}><Search size={17} strokeWidth={3} /></button>
            <button type="button" aria-label="Cart" onClick={onOpenCart} className="relative">
              <ShoppingCart size={17} fill="currentColor" />
              {cartCount > 0 && <span className="absolute -top-2 -right-2 text-[10px] leading-none bg-white rounded-full px-1.5 py-0.5 font-bold" style={{ color: BC.tan }}>{cartCount}</span>}
            </button>
          </div>
        </div>
      </div>
      {searchOpen && (
        <div className="px-4 py-3 flex justify-center" style={{ background: "#f4f4f4" }}>
          <div className="flex w-full max-w-[420px]">
            <input placeholder="Search our store" className="flex-1 px-3 py-2 text-[13px] italic bg-transparent outline-none" style={{ color: "#555" }} />
            <button type="button" aria-label="Search" className="px-3 bg-[#1c1d1d] text-white"><Search size={14} /></button>
          </div>
        </div>
      )}
    </header>
  );
}

/* ───────────────────────── hero slideshow ───────────────────────── */
function BeanBadge() {
  return (
    <svg viewBox="0 0 200 200" className="w-[110px] sm:w-[150px] lg:w-[190px] text-white" aria-hidden="true">
      <defs><path id="bc-circ" d="M100,100 m-78,0 a78,78 0 1,1 156,0 a78,78 0 1,1 -156,0" /></defs>
      <text fill="currentColor" fontSize="15.5" fontWeight="700" letterSpacing="2.4" style={{ fontFamily: HERO_FONT }}>
        <textPath href="#bc-circ">BEAN TO BREW MAGIC. BEAN TO BREW MAGIC. BEAN TO BREW MAGIC.</textPath>
      </text>
      <path d="M104 52c-16 4-22 16-12 26 8 8 10 14 2 22-10 10-6 24 8 30 14 6 22-4 14-16-6-8-4-14 4-20 12-10 4-30-16-42z" fill="currentColor" />
      <path d="M96 128c-12 8-10 22 6 26 14 3 22-6 16-16" fill="none" stroke="currentColor" strokeWidth="6" strokeLinecap="round" />
    </svg>
  );
}

export function BigCupHeroBlock({ block, onUpdate, previewMode }) {
  useBigCupFonts();
  const slides = block.slides?.length ? block.slides : DEFAULT_SLIDES;
  const upd = patchList(onUpdate, "slides", DEFAULT_SLIDES);
  const n = slides.length;
  const [i, go] = useSlider(previewMode, n, 6000);
  const cur = slides[i] || slides[0];
  const hexOr = (c, d) => (typeof c === "string" && /^#[0-9a-f]{6}$/i.test(c) ? c : d);
  const addSlide = () => { onUpdate?.((c) => ({ slides: [...(c.slides?.length ? c.slides : DEFAULT_SLIDES), { ...DEFAULT_SLIDES[0], title: "New slide" }] })); go(n); };
  const delSlide = () => { onUpdate?.((c) => ({ slides: (c.slides?.length ? c.slides : DEFAULT_SLIDES).filter((_, k) => k !== i) })); go(0); };

  return (
    <section className="group relative w-full overflow-hidden bg-black" style={{ fontFamily: HERO_FONT }}>
      {!previewMode && (
        <div className="absolute top-3 left-3 z-30 flex flex-wrap items-center gap-x-3 gap-y-1 bg-white/90 rounded-md px-2 py-1 shadow text-[11px] text-[#1f1f1f]">
          <ImagePickerChip label="Photo" current={cur.image} onChange={(v) => upd(i, { image: v })} />
          <label className="flex items-center gap-1 cursor-pointer"><input type="checkbox" checked={!cur.plain} onChange={(e) => upd(i, { plain: !e.target.checked })} />Text overlay</label>
          <label className="flex items-center gap-1">Text
            <input type="color" value={hexOr(cur.color, "#ffffff")} onInput={(e) => upd(i, { color: e.target.value })} onChange={(e) => upd(i, { color: e.target.value })} className="w-7 h-5 p-0 border border-black/20 rounded cursor-pointer" />
          </label>
          <button type="button" title="Add slide" onClick={addSlide} className="w-6 h-6 rounded bg-black/10 hover:bg-black/20 flex items-center justify-center"><Plus className="w-3.5 h-3.5" /></button>
          {n > 1 && <button type="button" title="Delete this slide" onClick={delSlide} className="w-6 h-6 rounded bg-black/10 hover:bg-black/20 flex items-center justify-center"><Trash2 className="w-3.5 h-3.5" /></button>}
        </div>
      )}
      <div className="grid">
        {slides.map((s, k) => {
          const on = k === i;
          return (
            <div key={k} className="[grid-area:1/1] relative transition-opacity duration-700 ease-in-out min-h-[300px] sm:min-h-[460px] lg:min-h-[560px]"
              style={{ opacity: on ? 1 : 0, zIndex: on ? 2 : 1, pointerEvents: on ? "auto" : "none" }}>
              <div className="absolute inset-0">
                <EditableImage src={s.image} alt={`Big Cup Café banner ${k + 1}`} previewMode={previewMode}
                  className="w-full h-full object-cover" onChange={(v) => upd(k, { image: v })} />
              </div>
              <div className="absolute inset-0 pointer-events-none bg-gradient-to-t from-black/45 via-transparent to-transparent" />
              {!s.plain && <div className="absolute left-5 sm:left-12 top-[22%] pointer-events-none"><BeanBadge /></div>}
              {!s.plain && (
                <div className="absolute left-5 sm:left-8 bottom-5 sm:bottom-9 max-w-[88%] sm:max-w-[620px]">
                  <RichEditable value={s.title} previewMode={previewMode} onChange={(v) => upd(k, { title: v })}
                    className="text-[clamp(22px,3.3vw,44px)] leading-[1.1] font-light" style={{ color: s.color || "#fff", textShadow: "0 2px 12px rgba(0,0,0,.35)" }} />
                </div>
              )}
            </div>
          );
        })}
      </div>
      {n > 1 && (
        <>
          <button type="button" aria-label="Next slide" onClick={() => go(i + 1)}
            className="absolute z-10 right-4 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/45 hover:bg-black/70 text-white flex items-center justify-center"><ChevronRight size={18} /></button>
          <button type="button" aria-label="Previous slide" onClick={() => go(i - 1)}
            className="absolute z-10 left-4 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/45 hover:bg-black/70 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"><ChevronLeft size={18} /></button>
        </>
      )}
    </section>
  );
}

/* ───────────────────────── catalog ───────────────────────── */
export function BigCupCatalogBlock({ block, onUpdate, previewMode }) {
  useBigCupFonts();
  const tiles = block.tiles?.length ? block.tiles : DEFAULT_TILES;
  const upd = patchList(onUpdate, "tiles", DEFAULT_TILES);
  return (
    <section className="w-full py-10 sm:py-14 px-4 sm:px-8" style={{ background: BC.bg, fontFamily: BODY_FONT }}>
      <PageTitle previewMode={previewMode} onChange={(v) => onUpdate?.(() => ({ title: v }))}>{block.title || "Catalog"}</PageTitle>
      <div className="mt-8 max-w-[1250px] mx-auto grid grid-cols-1 sm:grid-cols-2 gap-6 sm:gap-10">
        {tiles.map((t, k) => (
          <div key={k} className="text-center">
            <DblEditable tag="h3" value={t.title} previewMode={previewMode} onChange={(v) => upd(k, { title: v })}
              className="block mb-3 text-[22px] sm:text-[26px]" style={{ color: BC.heading, fontFamily: HEAD_FONT }} />
            <div className="aspect-[4/3] overflow-hidden">
              <EditableImage src={t.image} alt={t.title} previewMode={previewMode} className="w-full h-full object-cover" onChange={(v) => upd(k, { image: v })} />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ───────────────────────── bestsellers ───────────────────────── */
export function BigCupBestsellersBlock({ block, onUpdate, previewMode, siteId = "big-cup-cafe" }) {
  useBigCupFonts();
  const items = block.items?.length ? block.items : DEFAULT_BEST;
  const upd = patchList(onUpdate, "items", DEFAULT_BEST);
  const setLbl = (k) => (v) => onUpdate?.((c) => ({ labels: { ...(c.labels || {}), [k]: v } }));
  return (
    <section className="w-full py-8 sm:py-12 px-4 sm:px-8" style={{ background: BC.bg, fontFamily: BODY_FONT }}>
      <PageTitle previewMode={previewMode} onChange={(v) => onUpdate?.(() => ({ title: v }))}>{block.title || "Bestsellers"}</PageTitle>
      <div className="mt-8 max-w-[1250px] mx-auto grid grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
        {items.map((p, k) => (
          <div key={k} className="group/p">
            <div className="aspect-square bg-black overflow-hidden relative">
              <EditableImage src={p.image} alt={p.name} previewMode={previewMode} className="w-full h-full object-contain" onChange={(v) => upd(k, { image: v })} />
              <button type="button" onClick={() => previewMode && addToCart(siteId, { id: `bc-${k}-${p.name}`, name: p.name, price: String(p.price), image: p.image })}
                className="absolute inset-x-0 bottom-0 py-2 text-[12px] font-semibold text-white opacity-0 group-hover/p:opacity-100 transition-opacity" style={{ background: BC.tan }}>
                <DblEditable value={block.labels?.cart ?? "ADD TO CART"} previewMode={previewMode} onChange={setLbl("cart")} />
              </button>
            </div>
            <DblEditable tag="h3" value={p.name} previewMode={previewMode} onChange={(v) => upd(k, { name: v })}
              className="block mt-3 text-[14px] sm:text-[15px] font-semibold" style={{ color: BC.ink }} />
            <DblEditable tag="p" value={p.price} previewMode={previewMode} onChange={(v) => upd(k, { price: v })}
              className="block mt-1 text-[14px]" style={{ color: BC.heading }} />
          </div>
        ))}
      </div>
    </section>
  );
}

/* ───────────────────────── location (night café photo + map) ───────────────────────── */
export function BigCupLocationBlock({ block, onUpdate, previewMode }) {
  useBigCupFonts();
  const img = block.image || "https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=2000&q=80";
  return (
    <section className="relative w-full overflow-hidden" style={{ minHeight: 420 }}>
      <div className="absolute inset-0">
        <EditableImage src={img} alt="Big Cup Café, Coorg" previewMode={previewMode} className="w-full h-full object-cover" onChange={(v) => onUpdate?.(() => ({ image: v }))} />
      </div>
      <div className="absolute inset-0 bg-black/55 pointer-events-none" />
      <div className="relative z-10 max-w-[1500px] mx-auto px-4 sm:px-8 py-10 flex justify-end">
        <iframe title="Big Cup Café location" src={block.mapSrc || BC_MAP} loading="lazy" referrerPolicy="no-referrer-when-downgrade"
          className="w-full sm:w-[56%] h-[340px] sm:h-[420px] border-0" allowFullScreen />
      </div>
    </section>
  );
}

/* ───────────────────────── footer ───────────────────────── */
export function BigCupSiteFooter({ siteName = "Big Cup Café", previewMode, headerData = {}, onUpdateHeader }) {
  useBigCupFonts();
  const brand = headerData.siteName || siteName;
  const list = (key, def) => (headerData[key]?.length ? headerData[key] : def);
  const setItem = (key, def, i, v) => onUpdateHeader?.({ [key]: list(key, def).map((x, k) => (k === i ? String(v).trim() || x : x)) });
  const ed = (key, def, className, style, tag = "span") => (
    <DblEditable tag={tag} value={headerData[key] || def} previewMode={previewMode} onChange={(v) => onUpdateHeader?.({ [key]: v })} className={className} style={style} />
  );
  const head = "block mb-3 text-[15px] uppercase tracking-wide";
  const link = "text-[12.5px] font-bold leading-relaxed";
  return (
    <footer className="w-full text-white" style={{ background: BC.brown, fontFamily: HEAD_FONT }}>
      <div className="max-w-[1500px] mx-auto px-4 sm:px-10 pt-10 pb-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-10 gap-y-10">
        <div>
          <div className="h-[58px] w-[110px] mb-3">
            <EditableImage src={headerData.bcFooterLogo || BC_LOGO} alt={brand} previewMode={previewMode} className="w-full h-full object-contain object-left" onChange={(v) => onUpdateHeader?.({ bcFooterLogo: v })} />
          </div>
          <ul className="space-y-1.5">
            {list("bcPolicies", DEFAULT_POLICIES).map((l, k) => (
              <li key={k} className={link}><DblEditable value={l} previewMode={previewMode} onChange={(v) => setItem("bcPolicies", DEFAULT_POLICIES, k, v)} /></li>
            ))}
          </ul>
          <div className="flex gap-3 mt-5">
            <SocialIcon platform="facebook" size={13} headerData={headerData} onUpdateHeader={onUpdateHeader} previewMode={previewMode} className="w-7 h-7 rounded-full flex items-center justify-center" style={{ background: "rgba(255,255,255,.12)" }} />
            <SocialIcon platform="instagram" size={13} headerData={headerData} onUpdateHeader={onUpdateHeader} previewMode={previewMode} className="w-7 h-7 rounded-full flex items-center justify-center" style={{ background: "rgba(255,255,255,.12)" }} />
          </div>
        </div>
        <div>
          {ed("bcShopTitle", "Shop Online", head, undefined, "p")}
          <ul className="space-y-1.5">
            {list("bcShopLinks", DEFAULT_SHOP).map((l, k) => (
              <li key={k} className={link}><DblEditable value={l} previewMode={previewMode} onChange={(v) => setItem("bcShopLinks", DEFAULT_SHOP, k, v)} /></li>
            ))}
          </ul>
        </div>
        <div>
          {ed("bcAddressTitle", "Address", head, undefined, "p")}
          <ul className="space-y-0.5">
            {list("bcAddress", DEFAULT_ADDRESS).map((l, k) => (
              <li key={k} className={link}><DblEditable value={l} previewMode={previewMode} onChange={(v) => setItem("bcAddress", DEFAULT_ADDRESS, k, v)} /></li>
            ))}
          </ul>
          <p className={`${link} mt-4 flex items-center gap-1.5`}><Phone size={13} />{ed("bcPhone", "+91 94481 06100")}</p>
        </div>
        <div>
          {ed("bcSubTitle", "Subscribe to our news", head, undefined, "p")}
          <div className="flex max-w-[360px]">
            <input placeholder="Your Email" className="flex-1 min-w-0 px-3 py-2 text-[13px] bg-transparent border outline-none placeholder:text-white/30" style={{ borderColor: "rgba(255,255,255,.25)", fontFamily: BODY_FONT }} />
            <button type="button" className="px-4 text-[12px] font-bold bg-white" style={{ color: BC.brown }}>SUBMIT</button>
          </div>
        </div>
      </div>
      <div className="border-t text-center text-[11.5px] py-3 px-4 font-bold leading-relaxed" style={{ borderColor: "rgba(255,255,255,.25)" }}>
        {ed("bcCopyright", `Copyright © ${new Date().getFullYear()}, ${brand}. All rights reserved.`, "block")}
        {ed("bcCredit", "Design & Development : BYT", "block")}
      </div>
    </footer>
  );
}