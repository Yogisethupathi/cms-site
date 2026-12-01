import React, { useEffect, useRef, useState } from "react";
import { Search, MapPin, ShoppingCart, Menu as MenuIcon, ChevronLeft, ChevronRight, ChevronDown, Star, Plus, Trash2, ShieldCheck, User } from "lucide-react";
import { addToCart } from "../utils/cartStore.js";
import { EditableRate, QuickAddProductModal, plainNumber, readResized } from "./templateEditKit.jsx";
import { Pic, Row, Reveal, EvStyles, EvEditable as Editable, evUseUpdater as useUpdater, evMoney as money, evPhoto as PHOTO, EV_PH as PH } from "./ElectroStoreTemplateBlocks.jsx";


/**
 * Electronics Marketplace template (original design, inspired by the layout of large
 * online marketplaces): navy header with location + category search + cart, secondary
 * nav strip, hero carousel that fades into the page, 4-up category cards with 2x2
 * thumbnails, scrolling product rows with ratings & discounts, and a multi-column footer.
 * All text and pictures are editable in the builder.
 */

const NAVY = "#131921";
const NAVY2 = "#232f3e";
const PAGE = "#e3e6e6";
const ORANGE = "#febd69";
const ORANGE_D = "#f3a847";
const INK = "var(--theme-text-color, #0f1111)";
const LINK = "#007185";
const FONT = "var(--theme-font, 'Inter', 'Segoe UI', Roboto, Arial, sans-serif)";

/* ───────────── HEADER ───────────── */

const NAV = ["Today's Deals", "Mobiles", "Laptops", "Televisions", "Audio", "Cameras", "Appliances", "Customer Service"];

export function MartSiteHeader({ logo, siteName = "kartly", pages = [], onSelectPage, cartCount = 0, onOpenCart, previewMode, headerData = {}, onUpdateHeader, onOpenUserPortal }) {
  const brand = headerData.siteName || siteName;
  const logoRef = useRef(null);
  const logoSrc = headerData.martLogo || logo;
  const setH = (patch) => onUpdateHeader?.(patch);
  const goHome = () => { const home = pages.find((pg) => String(pg.name || "").toLowerCase() === "home") || pages[0]; if (home) onSelectPage?.(home.id); };
  const goTo = (label) => { const t = pages.find((pg) => String(pg.name || "").toLowerCase() === String(label).toLowerCase()); if (t) onSelectPage?.(t.id); };

  const handleOpenUserPortal = () => {
    if (onOpenUserPortal) onOpenUserPortal();
    else if (typeof window !== "undefined") window.location.hash = "#store-user";
  };

  return (
    <header className="w-full sticky top-0 z-30 text-white" style={{ fontFamily: FONT }}>
      <EvStyles />
      <div className="px-3 sm:px-4 py-2 flex items-center gap-2 sm:gap-4" style={{ background: NAVY }}>
        <div className="shrink-0 flex items-center gap-2 cursor-pointer" onClick={(e) => { if (e.target.isContentEditable) return; goHome(); }}>
          {logoSrc ? <img src={logoSrc} alt={brand} className="h-8 object-contain" /> : (
            <span className="flex items-baseline">
              <Editable tag="span" value={brand} onChange={(v) => setH({ siteName: v })} previewMode={previewMode} className="text-[24px] sm:text-[28px] font-bold tracking-tight leading-none" style={{ color: "#fff" }} />
              <span className="ml-0.5 text-[12px]" style={{ color: ORANGE }}>.in</span>
            </span>
          )}
        </div>
        {!previewMode && (
          <>
            <button type="button" title="Upload logo image" onClick={() => logoRef.current?.click()} className="hidden sm:flex px-1.5 h-6 rounded bg-white/15 hover:bg-white/30 items-center text-[11px]">Logo</button>
            <input ref={logoRef} type="file" accept="image/*" className="hidden" onChange={async (e) => { const f = e.target.files?.[0]; e.target.value = ""; if (f) { try { setH({ martLogo: await readResized(f, 500) }); } catch { /* ignore */ } } }} />
          </>
        )}
        <div className="hidden md:flex items-end gap-1 shrink-0 leading-tight">
          <MapPin className="w-4 h-4 mb-0.5" />
          <span className="text-[11px]">
            <Editable value={headerData.martDeliver || "Delivering to your city"} onChange={(v) => setH({ martDeliver: v })} previewMode={previewMode} className="block" style={{ color: "#ccc" }} />
            <Editable value={headerData.martUpdate || "Update location"} onChange={(v) => setH({ martUpdate: v })} previewMode={previewMode} className="block text-[13px] font-bold" style={{ color: "#fff" }} />
          </span>
        </div>
        <div className="flex-1 min-w-0 flex h-10 rounded-md overflow-hidden focus-within:ring-2" style={{ "--tw-ring-color": ORANGE_D }}>
          <span className="hidden sm:flex items-center gap-1 px-3 text-[12px] bg-[#e6e6e6] text-[#555] border-r border-gray-300 shrink-0">All <ChevronDown className="w-3 h-3" /></span>
          <div className="flex-1 min-w-0 bg-white flex items-center px-3 text-[14px] text-gray-500">
            <Editable value={headerData.searchPlaceholder || "Search electronics, brands and more"} onChange={(v) => setH({ searchPlaceholder: v })} previewMode={previewMode} className="truncate" />
          </div>
          <button type="button" aria-label="Search" className="w-11 flex items-center justify-center shrink-0" style={{ background: ORANGE }}><Search className="w-5 h-5" style={{ color: NAVY }} /></button>
        </div>


        <div
          onClick={handleOpenUserPortal}
          className="hidden lg:block text-[11px] leading-tight shrink-0 cursor-pointer hover:opacity-90"
          title="View Customer Data & Account"
        >
          <span style={{ color: "#ccc" }}>Customer Portal</span>
          <span className="flex items-center gap-0.5 text-[13px] font-bold">Account &amp; Lists <ChevronDown className="w-3 h-3" /></span>
        </div>
        <div
          onClick={handleOpenUserPortal}
          className="hidden lg:block text-[11px] leading-tight shrink-0 cursor-pointer hover:opacity-90"
          title="View Customer Order History"
        >
          <span style={{ color: "#ccc" }}>Returns</span>
          <span className="block text-[13px] font-bold">&amp; Orders</span>
        </div>
        <button type="button" aria-label="Cart" onClick={() => onOpenCart?.()} className="relative flex items-end gap-1 shrink-0 hover:opacity-90">
          <span className="relative">
            <ShoppingCart className="w-7 h-7" />
            {cartCount > 0 && <span key={cartCount} className="absolute -top-1.5 left-3 text-[13px] font-bold" style={{ color: ORANGE, animation: "ev-pop .4s ease" }}>{cartCount}</span>}
          </span>
          <span className="hidden sm:inline text-[13px] font-bold">Cart</span>
        </button>
      </div>
      <nav className="flex items-center gap-4 sm:gap-5 px-3 sm:px-4 h-9 overflow-x-auto ev-noscroll text-[13px] whitespace-nowrap" style={{ background: NAVY2 }}>
        <button type="button" className="flex items-center gap-1 font-bold shrink-0"><MenuIcon className="w-5 h-5" />All</button>
        {NAV.map((n) => <button key={n} type="button" onClick={() => goTo(n)} className="shrink-0 hover:underline">{n}</button>)}
      </nav>


    </header>
  );
}

/* ───────────── HERO CAROUSEL (fades into page) ───────────── */

const SLIDE_MS = 5500;
const SLIDES = [
  { title: "Mega electronics sale", sub: "Up to 60% off on phones, laptops & audio", cta: "Shop the sale", image: PHOTO(PH.phone, 1100), c1: "#1d3557", c2: "#457b9d", kind: "phone" },
  { title: "Sound that moves you", sub: "Headphones & speakers from ₹999", cta: "Explore audio", image: PHOTO(PH.headphones, 1100), c1: "#3a0ca3", c2: "#7209b7", kind: "headphones" },
  { title: "Work & play on a laptop", sub: "No Cost EMI · Free delivery", cta: "Shop laptops", image: PHOTO(PH.laptop, 1100), c1: "#0b3d2e", c2: "#2d936c", kind: "laptop" },
];

export function MartHeroBlock({ block, onUpdate, previewMode }) {
  const slides = block.slides?.length ? block.slides : SLIDES;
  const { set } = useUpdater(onUpdate);
  const [idx, setIdx] = useState(0);
  const [paused, setPaused] = useState(false);
  const safe = Math.min(idx, slides.length - 1);
  const s = slides[safe];
  const setSlide = (i, p) => set({ slides: slides.map((x, j) => (j === i ? { ...x, ...p } : x)) });
  const go = (d) => setIdx((i) => (i + d + slides.length) % slides.length);
  useEffect(() => {
    if (!previewMode || paused) return undefined;
    const t = setTimeout(() => setIdx((i) => (i + 1) % slides.length), SLIDE_MS);
    return () => clearTimeout(t);
  }, [previewMode, paused, safe, slides.length]);
  return (
    <section className="w-full relative overflow-hidden" style={{ background: `linear-gradient(100deg, ${s.c1}, ${s.c2})`, fontFamily: FONT, transition: "background .7s" }} onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
      <EvStyles />
      {!previewMode && (
        <div className="absolute top-2 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2 bg-white/95 rounded-md px-2 py-1 shadow text-[11px] text-[#1f1f1f]">
          <label className="flex items-center gap-1">From <input type="color" value={s.c1} onInput={(e) => setSlide(safe, { c1: e.target.value })} onChange={(e) => setSlide(safe, { c1: e.target.value })} className="w-6 h-5 p-0 border rounded cursor-pointer" /></label>
          <label className="flex items-center gap-1">To <input type="color" value={s.c2} onInput={(e) => setSlide(safe, { c2: e.target.value })} onChange={(e) => setSlide(safe, { c2: e.target.value })} className="w-6 h-5 p-0 border rounded cursor-pointer" /></label>
          <button type="button" title="Add slide" onClick={() => { set({ slides: [...slides, { ...SLIDES[0], title: "New offer headline" }] }); setIdx(slides.length); }} className="w-6 h-6 rounded bg-black/10 hover:bg-black/20 flex items-center justify-center"><Plus className="w-3.5 h-3.5" /></button>
          {slides.length > 1 && <button type="button" title="Delete slide" onClick={() => { set({ slides: slides.filter((_, j) => j !== safe) }); setIdx(0); }} className="w-6 h-6 rounded bg-black/10 hover:bg-black/20 flex items-center justify-center"><Trash2 className="w-3.5 h-3.5" /></button>}
        </div>
      )}
      <div key={safe} className="max-w-[1500px] mx-auto px-6 sm:px-12 pt-8 pb-10 sm:pb-14 grid md:grid-cols-2 items-center gap-6 min-h-[280px] sm:min-h-[350px]">
        <div className="ev-slide text-white">
          <Editable tag="h2" value={s.title} onChange={(v) => setSlide(safe, { title: v })} previewMode={previewMode} className="block text-[28px] sm:text-[44px] font-bold leading-tight" style={{ color: "#fff" }} />
          <Editable tag="p" value={s.sub} onChange={(v) => setSlide(safe, { sub: v })} previewMode={previewMode} className="block mt-2 text-[15px] sm:text-[19px] opacity-90" style={{ color: "#fff" }} />
          <button type="button" className="ev-btn mt-5 px-6 py-2.5 rounded-full text-[14px] font-semibold" style={{ background: ORANGE, color: INK }}>
            <Editable value={s.cta} onChange={(v) => setSlide(safe, { cta: v })} previewMode={previewMode} style={{ color: INK }} />
          </button>
        </div>
        <div className="ev-slide-img h-[200px] sm:h-[280px] rounded-xl overflow-hidden bg-black/20"><Pic src={s.image} kind={s.kind} onChange={(v) => setSlide(safe, { image: v })} previewMode={previewMode} /></div>
      </div>
      <button type="button" aria-label="Previous slide" onClick={() => go(-1)} className="absolute left-0 top-[34%] -translate-y-1/2 z-10 w-12 h-24 text-white flex items-center justify-center hover:bg-black/20"><ChevronLeft className="w-9 h-9" /></button>
      <button type="button" aria-label="Next slide" onClick={() => go(1)} className="absolute right-0 top-[34%] -translate-y-1/2 z-10 w-12 h-24 text-white flex items-center justify-center hover:bg-black/20"><ChevronRight className="w-9 h-9" /></button>
      <div className="absolute inset-x-0 bottom-0 h-14 sm:h-20 pointer-events-none" style={{ background: `linear-gradient(to bottom, transparent, ${PAGE})` }} />
    </section>
  );
}

/* ───────────── CATEGORY CARDS (4-up, 2x2 thumbs) ───────────── */

const CARDS = [
  { title: "Headphones up to 60% off", link: "See all offers", tiles: [
    { label: "Over-ear", kind: "headphones", image: PHOTO(PH.headphones, 500) }, { label: "Earbuds", kind: "headphones", image: PHOTO(PH.earbuds, 500) },
    { label: "Speakers", kind: "speaker", image: PHOTO(PH.speaker, 500) }, { label: "Soundbars", kind: "soundbar", image: "" } ] },
  { title: "Phones & wearables", link: "Shop now", tiles: [
    { label: "Smartphones", kind: "phone", image: PHOTO(PH.phone, 500) }, { label: "Premium phones", kind: "phone", image: PHOTO(PH.phone2, 500) },
    { label: "Smartwatches", kind: "watch", image: PHOTO(PH.watch, 500) }, { label: "Cases & chargers", kind: "mouse", image: "" } ] },
  { title: "Laptops & computers", link: "Explore more", tiles: [
    { label: "Laptops", kind: "laptop", image: PHOTO(PH.laptop, 500) }, { label: "Monitors", kind: "tv", image: "" },
    { label: "Cameras", kind: "mouse", image: PHOTO(PH.camera, 500) }, { label: "Accessories", kind: "mouse", image: "" } ] },
  { title: "Home entertainment", link: "See more", tiles: [
    { label: "Smart TVs", kind: "tv", image: PHOTO(PH.tv, 500) }, { label: "Streaming", kind: "tv", image: "" },
    { label: "Projectors", kind: "tv", image: "" }, { label: "Home theatre", kind: "soundbar", image: "" } ] },
];

export function MartCardsBlock({ block, onUpdate, previewMode }) {
  const { set } = useUpdater(onUpdate);
  const cards = block.cards?.length ? block.cards : CARDS;
  const setC = (i, p) => set({ cards: cards.map((x, j) => (j === i ? { ...x, ...p } : x)) });
  const setT = (i, k, p) => setC(i, { tiles: cards[i].tiles.map((t, j) => (j === k ? { ...t, ...p } : t)) });
  return (
    <section className="w-full relative" style={{ background: PAGE, fontFamily: FONT, color: INK }}>
      <div className="max-w-[1500px] mx-auto px-3 sm:px-5 py-4 sm:py-6 relative z-10">
        <Reveal>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {cards.map((c, i) => (
              <div key={i} className="bg-white p-4 sm:p-5 rounded-xl shadow-xs hover:shadow-md transition-shadow flex flex-col justify-between" style={{ minHeight: 380 }}>
                <div>
                  <Editable tag="h3" value={c.title} onChange={(v) => setC(i, { title: v })} previewMode={previewMode} className="block text-[19px] sm:text-[21px] font-bold leading-tight mb-3" style={{ color: INK }} />
                  <div className="grid grid-cols-2 gap-3">
                    {c.tiles.map((t, k) => (
                      <div key={k} className="flex flex-col">
                        <div className="h-[110px] sm:h-[120px] bg-[#f3f3f3] rounded-lg overflow-hidden flex items-center justify-center">
                          <Pic src={t.image} kind={t.kind} onChange={(v) => setT(i, k, { image: v })} previewMode={previewMode} />
                        </div>
                        <Editable value={t.label} onChange={(v) => setT(i, k, { label: v })} previewMode={previewMode} className="mt-1.5 text-[12px] font-medium leading-tight truncate" style={{ color: INK }} />
                      </div>
                    ))}
                  </div>
                </div>
                <Editable value={c.link} onChange={(v) => setC(i, { link: v })} previewMode={previewMode} className="mt-3 text-[13px] font-semibold cursor-pointer hover:underline inline-block" style={{ color: LINK }} />
              </div>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* ───────────── PRODUCT ROWS ───────────── */

const ROW1 = [
  { name: "Wireless Over-Ear Headphones with Noise Cancelling", price: 4999, old: 9990, rating: 4.4, count: 12840, kind: "headphones", image: PHOTO(PH.headphones, 500) },
  { name: "Smartphone 128GB, 6.5\" AMOLED Display", price: 18999, old: 24999, rating: 4.3, count: 8211, kind: "phone", image: PHOTO(PH.phone2, 500) },
  { name: "14\" Thin & Light Laptop 16GB / 512GB SSD", price: 52990, old: 71990, rating: 4.5, count: 3102, kind: "laptop", image: PHOTO(PH.laptop, 500) },
  { name: "Smartwatch with Heart-rate & SpO2 Tracking", price: 3499, old: 7999, rating: 4.2, count: 22764, kind: "watch", image: PHOTO(PH.watch, 500) },
  { name: "Portable Bluetooth Speaker 20W, Waterproof", price: 2299, old: 4499, rating: 4.4, count: 15980, kind: "speaker", image: PHOTO(PH.speaker, 500) },
  { name: "True Wireless Earbuds, 40h Playback", price: 1799, old: 3999, rating: 4.1, count: 30412, kind: "headphones", image: PHOTO(PH.earbuds, 500) },
];
const ROW2 = [
  { name: "43\" Full HD Smart LED TV", price: 20990, old: 32999, rating: 4.4, count: 9520, kind: "tv", image: PHOTO(PH.tv, 500) },
  { name: "Mirrorless Camera 24MP with Kit Lens", price: 54990, old: 64990, rating: 4.6, count: 1830, kind: "mouse", image: PHOTO(PH.camera, 500) },
  { name: "Wireless Over-Ear Headphones", price: 3999, old: 8990, rating: 4.3, count: 6720, kind: "headphones", image: PHOTO(PH.headphones, 500) },
  { name: "Smartphone 256GB, 50MP Camera", price: 29999, old: 36999, rating: 4.4, count: 5410, kind: "phone", image: PHOTO(PH.phone, 500) },
  { name: "Smartwatch AMOLED, 7-day Battery", price: 4299, old: 8999, rating: 4.3, count: 11980, kind: "watch", image: PHOTO(PH.watch, 500) },
  { name: "Party Speaker 100W with Lights", price: 8999, old: 14999, rating: 4.4, count: 2640, kind: "speaker", image: PHOTO(PH.speaker, 500) },
];

function Stars({ value }) {
  return (
    <span className="inline-flex items-center">
      {[1, 2, 3, 4, 5].map((n) => <Star key={n} className="w-3.5 h-3.5" style={{ color: "#f08804", fill: value >= n - 0.25 ? "#f08804" : "transparent" }} />)}
    </span>
  );
}

function ProductRow({ title, onTitle, items, onItems, previewMode, siteId, prefix }) {
  const [added, setAdded] = useState(null);
  const [addModalOpen, setAddModalOpen] = useState(false);
  const setI = (i, p) => onItems(items.map((x, j) => (j === i ? { ...x, ...p } : x)));
  const add = (p, i) => { addToCart(siteId || "mart-electronics", { id: `${prefix}-${i}-${p.name}`, name: p.name, price: money(p.price), image: p.image || "" }); setAdded(i); setTimeout(() => setAdded(null), 1200); };
  return (
    <div className="bg-white p-4 sm:p-5">
      <div className="flex items-center justify-between gap-3 mb-3 flex-wrap">
        <Editable tag="h3" value={title} onChange={onTitle} previewMode={previewMode} className="block text-[20px] sm:text-[22px] font-bold" style={{ color: INK }} />
        {!previewMode && (
          <button
            type="button"
            onClick={() => setAddModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold shadow-xs hover:brightness-95 cursor-pointer"
            style={{ background: ORANGE, color: INK }}
            title="Add new product to this row"
          >
            <Plus className="w-3.5 h-3.5" /> Add Product
          </button>
        )}
      </div>
      <Row gap="gap-3">
        {items.map((p, i) => {
          const pNum = plainNumber(p.price);
          const oNum = plainNumber(p.old);
          const off = oNum > pNum && oNum > 0 ? Math.round(((oNum - pNum) / oNum) * 100) : 0;
          return (
            <div key={i} className="relative snap-start shrink-0 w-[170px] sm:w-[200px] flex flex-col">
              {!previewMode && items.length > 1 && (
                <button
                  type="button"
                  title="Delete product"
                  onClick={() => onItems(items.filter((_, j) => j !== i))}
                  className="absolute top-2 left-2 z-20 w-6 h-6 rounded-full bg-white/95 shadow flex items-center justify-center text-rose-600 hover:bg-rose-50 cursor-pointer"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              )}
              <div className="h-[170px] sm:h-[200px] bg-[#f7f7f7] overflow-hidden"><Pic src={p.image} kind={p.kind} onChange={(v) => setI(i, { image: v })} previewMode={previewMode} /></div>
              <Editable value={p.name} onChange={(v) => setI(i, { name: v })} previewMode={previewMode} title={!previewMode ? "Click to edit product name" : undefined} className="block mt-2 text-[13px] leading-snug line-clamp-2 min-h-[36px]" style={{ color: INK }} />
              <div className="mt-1 flex items-center gap-1 text-[12px]">
                <Stars value={plainNumber(p.rating)} />
                <Editable
                  value={p.ratingStyled ?? String(p.rating)}
                  onChange={(v) => setI(i, { rating: plainNumber(v) || 4.4, ratingStyled: v })}
                  previewMode={previewMode}
                  title={!previewMode ? "Click to edit star rating" : undefined}
                  className="text-gray-700 font-medium"
                />
                <span className="text-gray-400">·</span>
                <span style={{ color: LINK }}>{Number(p.count || 0).toLocaleString("en-IN")}</span>
              </div>
              <div className="mt-1 flex items-baseline gap-1.5 flex-wrap">
                {off > 0 && <span className="text-[17px]" style={{ color: "#cc0c39" }}>-{off}%</span>}
                <EditableRate
                  value={p.price}
                  styledValue={p.priceStyled}
                  onChange={(num, styled) => setI(i, { price: num, priceStyled: styled })}
                  previewMode={previewMode}
                  tooltip="Click to edit rate / price"
                  className="text-[19px] font-medium"
                />
              </div>
              {p.old ? (
                <div className="text-[12px] text-gray-500 flex items-baseline gap-1">
                  <span>M.R.P.:</span>
                  <EditableRate
                    value={p.old}
                    styledValue={p.oldStyled}
                    onChange={(num, styled) => setI(i, { old: num, oldStyled: styled })}
                    previewMode={previewMode}
                    tooltip="Click to edit M.R.P. / original rate"
                    className="line-through text-[12px] text-gray-500"
                  />
                </div>
              ) : null}
              <button type="button" onClick={() => add(p, i)} className="ev-btn mt-auto pt-2 py-1.5 rounded-full text-[13px]" style={{ background: "#ffd814", color: INK }}>{added === i ? "Added ✓" : "Add to cart"}</button>
            </div>
          );
        })}
        {!previewMode && (
          <button
            type="button"
            onClick={() => setAddModalOpen(true)}
            className="snap-start shrink-0 w-[170px] sm:w-[200px] min-h-[260px] rounded-xl border-2 border-dashed border-black/20 flex flex-col items-center justify-center gap-2 text-xs font-semibold text-gray-600 hover:bg-black/5 transition-colors cursor-pointer"
            title="Add new product"
          >
            <Plus className="w-6 h-6" style={{ color: LINK }} />
            <span>Add Product</span>
          </button>
        )}
      </Row>
      <QuickAddProductModal
        isOpen={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        defaultName="4K Ultra HD Smart Monitor 27&quot;"
        defaultRate={19999}
        defaultOldRate={27999}
        defaultRating={4.5}
        defaultImage={PHOTO(PH.tv, 500)}
        accentColor={NAVY2}
        onAdd={(prod) => onItems([...items, { name: prod.name, price: prod.price, old: prod.old || undefined, rating: prod.rating, count: prod.count || 120, kind: "tv", image: prod.image }])}
      />
    </div>
  );
}

export function MartRowsBlock({ block, onUpdate, previewMode, siteId }) {
  const { set } = useUpdater(onUpdate);
  return (
    <section className="w-full" style={{ background: PAGE, fontFamily: FONT, color: INK }}>
      <div className="max-w-[1500px] mx-auto px-3 sm:px-5 pb-6 space-y-4">
        <Reveal><ProductRow title={block.title1 || "Best Sellers in Electronics"} onTitle={(v) => set({ title1: v })} items={block.items1?.length ? block.items1 : ROW1} onItems={(v) => set({ items1: v })} previewMode={previewMode} siteId={siteId} prefix="mart-a" /></Reveal>
        <Reveal><ProductRow title={block.title2 || "Deals of the day"} onTitle={(v) => set({ title2: v })} items={block.items2?.length ? block.items2 : ROW2} onItems={(v) => set({ items2: v })} previewMode={previewMode} siteId={siteId} prefix="mart-b" /></Reveal>
      </div>
    </section>
  );
}

/* ───────────── FOOTER ───────────── */

export function MartSiteFooter({ siteName = "kartly", previewMode, headerData = {}, onUpdateHeader }) {
  const brand = headerData.siteName || siteName;
  const cols = headerData.martFooter || [
    { title: "Get to Know Us", items: ["About Us", "Careers", "Press Releases", "Sustainability"] },
    { title: "Shop With Us", items: ["Your Account", "Your Orders", "Track Package", "Returns Centre"] },
    { title: "Make Money With Us", items: ["Sell on Marketplace", "Become an Affiliate", "Advertise Your Products"] },
    { title: "Let Us Help You", items: ["Help Centre", "Payment Options", "Shipping Rates & Policies", "Contact Us"] },
  ];
  const setCol = (i, patch) => onUpdateHeader?.({ martFooter: cols.map((c, j) => (j === i ? { ...c, ...patch } : c)) });
  return (
    <footer className="w-full text-white" style={{ fontFamily: FONT }}>
      <button type="button" onClick={() => document.querySelector("[data-canvas-top]")?.scrollIntoView({ behavior: "smooth" })} className="w-full py-3.5 text-[13px] hover:brightness-110" style={{ background: "#37475a" }}>Back to top</button>
      <div style={{ background: NAVY2 }}>
        <div className="max-w-[1000px] mx-auto px-4 py-10 grid grid-cols-2 md:grid-cols-4 gap-8">
          {cols.map((c, i) => (
            <div key={i}>
              <Editable tag="p" value={c.title} onChange={(v) => setCol(i, { title: v })} previewMode={previewMode} className="block text-[16px] font-bold mb-3" style={{ color: "#fff" }} />
              <ul className="space-y-2">{c.items.map((it, k) => <li key={k}><Editable value={it} onChange={(v) => setCol(i, { items: c.items.map((x, j) => (j === k ? v : x)) })} previewMode={previewMode} className="text-[14px] hover:underline cursor-pointer" style={{ color: "#ddd" }} /></li>)}</ul>
            </div>
          ))}
        </div>
      </div>
      <div className="py-5 text-center text-[12px]" style={{ background: NAVY, color: "#ddd" }}>© {new Date().getFullYear()} {brand}. All rights reserved.</div>
    </footer>
  );
}