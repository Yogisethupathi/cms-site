import { SocialIcon, fixSocialUrl, SOCIAL_PLATFORMS } from "./SocialLinksKit.jsx";
import React, { useEffect, useState } from "react";
import { Instagram, Facebook, Mail, MapPin, Phone, MessageCircle, Leaf, Utensils, ChefHat } from "lucide-react";
import { EditableImage, DblEditable, LogoUploadChip, plainText } from "./templateEditKit.jsx";
import { useCafeTheme, BAYLEAF_THEME, ListAdd, RemoveChip, useHeroSlides, HeroToolbar, HeroDots, hexOr } from "./CafeThemeKit.jsx";

/**
 * Bayleaf Café — layout recreation of a Mumbai café site: white sticky header with
 * pink-outlined buttons, full-bleed hero, feature strip, outlets, product categories,
 * photo story grid, reservation banner with form card, dark 4-column footer and a
 * floating WhatsApp button. Pages: Home · About Us · In The Press · Our Menu · Contact Us.
 *
 * All copy and photos are starter placeholders — double-click text / hover images to replace.
 */

const BL = {
  green: "var(--bl-green, #2f5d3a)",
  greenDeep: "var(--bl-green, #274c30)",
  pink: "var(--bl-pink, #e58fb0)",
  ink: "var(--bl-ink, #1d1d1d)",
  body: "#555555",
  cream: "var(--bl-cream, #f4f1ea)",
  dark: "var(--bl-dark, #232323)",
};
const HEAD = "var(--bl-head, 'Cormorant Garamond', Georgia, serif)";
const BODY = "'Mukta', 'Segoe UI', system-ui, sans-serif";
const SCRIPT = "'Dancing Script', 'Brush Script MT', cursive";

const U = (id, w = 1000) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=75`;
export const BL_PHOTOS = {
  hero: U("photo-1414235077428-338989a2e8c0", 1600),
  cozy: U("photo-1559329007-40df8a9345d8", 1600),
  outlet1: U("photo-1554118811-1e0d58224f24"),
  outlet2: U("photo-1517248135467-4c7edcad34c4"),
  salad: U("photo-1512621776951-a57141f2eefd"),
  bowl: U("photo-1546069901-ba9599a7e63c"),
  pizza: U("photo-1513104890138-7c749659a591"),
  soup: U("photo-1547592166-23ac45744acd"),
  pancake: U("photo-1528207776546-365bb710ee93"),
  dessert: U("photo-1551024601-bec78aea704b"),
  chaat: U("photo-1565557623262-b51c2513a641"),
  breakfast: U("photo-1533089860892-a7c6f0a88666"),
  cocktail: U("photo-1514362545857-3bc16c4c7d1b"),
  person: U("photo-1494790108377-be9c29b29330", 800),
  interior: U("photo-1552566626-52f8b828add9"),
};

const DEFAULT_OUTLETS = [
  { name: "Juhu", image: BL_PHOTOS.outlet1 },
  { name: "Goregaon", image: BL_PHOTOS.outlet2 },
];
const DEFAULT_PRODUCTS = [
  { name: "Breakfast", image: BL_PHOTOS.breakfast },
  { name: "Salads", image: BL_PHOTOS.salad },
  { name: "Soups", image: BL_PHOTOS.soup },
  { name: "Desi Chaat", image: BL_PHOTOS.chaat },
  { name: "Pizza", image: BL_PHOTOS.pizza },
  { name: "Dessert", image: BL_PHOTOS.dessert },
];
const DEFAULT_STORY = [BL_PHOTOS.bowl, BL_PHOTOS.pancake, BL_PHOTOS.salad, BL_PHOTOS.chaat, BL_PHOTOS.breakfast, BL_PHOTOS.dessert];
const DEFAULT_FEATURES = [
  { icon: "dish", text: "Experience the taste of perfection" },
  { icon: "fork", text: "Tasty & healthy" },
  { icon: "chef", text: "Green, eco-friendly, sustainable" },
];
const DEFAULT_PRESS = [
  { title: "A neighbourhood café worth the detour", source: "Add publication name", excerpt: "A short teaser for the article goes here. Double-click to replace it with your own press coverage.", image: BL_PHOTOS.pancake },
  { title: "Where global flavours feel like home", source: "Add publication name", excerpt: "Another teaser line for a feature, review or interview about the café.", image: BL_PHOTOS.bowl },
  { title: "The city's coziest brunch spots", source: "Add publication name", excerpt: "One more article summary to show off recent coverage.", image: BL_PHOTOS.salad },
];
const DEFAULT_MENU = [
  {
    title: "Breakfast Favourites", image: BL_PHOTOS.breakfast, side: "left",
    items: [
      { name: "Fluffy Pancake Stack", price: "₹325", desc: "Warm pancakes with honey, granola and fresh fruit" },
      { name: "Masala Omelette Toast", price: "₹245", desc: "Herbed eggs, green chutney, toasted sourdough" },
      { name: "Millet Porridge", price: "₹195", desc: "Slow-cooked millet, jaggery, nuts and seeds" },
    ],
  },
  {
    title: "Desi Chaat, Videshi Look", image: BL_PHOTOS.chaat, side: "right",
    items: [
      { name: "Crispy Spinach Chaat", price: "₹275", desc: "Crisp leaves, yoghurt, tamarind and mint" },
      { name: "Loaded Samosa Chaat", price: "₹275", desc: "Spiced potato samosa, chickpeas, chutneys" },
      { name: "Multigrain Bhel", price: "₹265", desc: "Puffed grains, crunchy toppings, citrus dressing" },
    ],
  },
  {
    title: "Hearty Salads", image: BL_PHOTOS.salad, side: "left",
    items: [
      { name: "Garden Grain Bowl", price: "₹425", desc: "Quinoa, roasted veg, seeds and herb dressing" },
      { name: "Greens & Grilled Paneer", price: "₹395", desc: "Leafy greens, grilled paneer, balsamic" },
    ],
  },
];

function useBayleafFonts() {
  useEffect(() => {
    if (document.getElementById("bl-fonts")) return;
    const l = document.createElement("link");
    l.id = "bl-fonts";
    l.rel = "stylesheet";
    l.href = "https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@400;500;600&family=Dancing+Script:wght@500;600&family=Mukta:wght@300;400;500;600&display=swap";
    document.head.appendChild(l);
  }, []);
}

const addTo = (onUpdate, key, defaults, item) => onUpdate?.((cur) => ({ [key]: [...(cur[key] ?? defaults), item] }));
const removeAt = (onUpdate, key, defaults, i) => onUpdate?.((cur) => ({ [key]: (cur[key] ?? defaults).filter((_, k) => k !== i) }));
const AddRow = ({ children }) => <div className="max-w-[1100px] mx-auto mt-6 flex justify-center">{children}</div>;

const setField = (onUpdate, key) => (v) => onUpdate?.(() => ({ [key]: v }));
const patchList = (onUpdate, key, defaults) => (i, patch) =>
  onUpdate?.((cur) => ({ [key]: (cur[key] ?? defaults).map((it, k) => (k === i ? { ...it, ...patch } : it)) }));

const SectionTitle = ({ title, script, onTitle, onScript, previewMode, light }) => (
  <div className="text-center">
    <DblEditable tag="h2" value={title} previewMode={previewMode} onChange={onTitle}
      className="block uppercase text-[30px] sm:text-[42px] leading-tight" style={{ fontFamily: HEAD, color: light ? "#fff" : BL.ink }} />
    {script !== undefined && (
      <DblEditable tag="div" value={script} previewMode={previewMode} onChange={onScript}
        className="block -mt-1 text-[26px] sm:text-[34px]" style={{ fontFamily: SCRIPT, color: BL.pink }} />
    )}
  </div>
);

const Para = ({ children, onChange, previewMode, className = "", light }) => (
  <DblEditable tag="p" value={children} previewMode={previewMode} onChange={onChange}
    className={`block text-[14px] sm:text-[15px] leading-[1.9] ${className}`} style={{ color: light ? "#fff" : BL.body, fontFamily: BODY }} />
);

const Logo = ({ headerData = {}, siteName, previewMode, onUpdateHeader }) => {
  if (headerData.blLogo) {
    return (
      <div className="h-[42px] w-[120px]">
        <EditableImage src={headerData.blLogo} alt={siteName} previewMode={previewMode} className="w-full h-full object-contain object-left" onChange={(v) => onUpdateHeader?.({ blLogo: v })} />
      </div>
    );
  }
  return (
    <div className="leading-none select-none">
      <DblEditable tag="span" value={headerData.siteName || siteName || "Bayleaf"} previewMode={previewMode} onChange={(v) => onUpdateHeader?.({ siteName: v })}
        className="text-[28px] font-semibold" style={{ color: BL.green, fontFamily: BODY }} />
      <span className="block text-[13px] ml-9 -mt-1" style={{ color: BL.pink, fontFamily: BODY }}>Cafe</span>
    </div>
  );
};

/* ───────────────────────── header ───────────────────────── */
export function BayleafSiteHeader({ siteName = "Bayleaf", pages = [], currentPageId, onSelectPage, previewMode, headerData = {}, onUpdateHeader }) {
  useBayleafFonts();
  useCafeTheme(BAYLEAF_THEME, headerData);
  const navLabels = headerData.navLabels || {};
  const setNavLabel = (id, v) => onUpdateHeader?.((prev) => ({ ...prev, navLabels: { ...(prev.navLabels || {}), [id]: String(v || "").trim() } }));
  const home = pages[0];
  const book = pages.find((p) => /contact|reserv/i.test(p.name));
  const outline = { border: `1px solid ${BL.pink}`, color: BL.pink, fontFamily: BODY };
  return (
    <header className="w-full sticky top-0 z-30 bg-white" style={{ boxShadow: "0 2px 10px rgba(0,0,0,.08)", fontFamily: BODY }}>
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 h-[64px] flex items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <div className="cursor-pointer" onClick={() => home && onSelectPage?.(home.id)}>
            <Logo headerData={headerData} siteName={siteName} previewMode={previewMode} onUpdateHeader={onUpdateHeader} />
          </div>
          <LogoUploadChip value={headerData.blLogo} onChange={(v) => onUpdateHeader?.({ blLogo: v })} previewMode={previewMode} />
        </div>
        <nav className="hidden md:flex items-center gap-8 text-[13px] uppercase font-medium" style={{ color: BL.green }}>
          {pages.map((p) => {
            const active = currentPageId != null && p.id === currentPageId;
            return (
              <span key={p.id} className="py-2" style={{ borderBottom: active ? `2px solid ${BL.pink}` : "2px solid transparent", color: active ? BL.pink : BL.green }}>
                <DblEditable value={navLabels[p.id] || p.name} previewMode={previewMode} onChange={(v) => setNavLabel(p.id, v)}
                  onClick={() => onSelectPage?.(p.id)} className="hover:opacity-75" />
              </span>
            );
          })}
        </nav>
        <div className="flex items-center gap-2 text-[13px]">
          <button type="button" className="px-3 py-1.5 rounded-sm" style={outline} onClick={() => book && onSelectPage?.(book.id)}>
            <DblEditable value={headerData.blBook || "Book A Table"} previewMode={previewMode} onChange={(v) => onUpdateHeader?.({ blBook: v })} />
          </button>
          <button type="button" className="px-3 py-1.5 rounded-sm" style={outline}>
            <DblEditable value={headerData.blOrder || "Order Now"} previewMode={previewMode} onChange={(v) => onUpdateHeader?.({ blOrder: v })} />
          </button>
        </div>
      </div>
      <nav className="md:hidden flex flex-wrap justify-center gap-x-4 gap-y-1 pb-2 text-[12px] uppercase" style={{ color: BL.green }}>
        {pages.map((p) => (
          <span key={p.id} onClick={() => onSelectPage?.(p.id)} className="cursor-pointer" style={{ color: p.id === currentPageId ? BL.pink : BL.green }}>{plainText(navLabels[p.id]) || p.name}</span>
        ))}
      </nav>
    </header>
  );
}

/* ───────────────────────── hero (also used as page banner) ───────────────────────── */
export function BayleafHeroBlock({ block, onUpdate, previewMode }) {
  useBayleafFonts();
  const f = (k) => setField(onUpdate, k);
  const tall = block.size !== "banner";
  const hs = useHeroSlides(block, onUpdate, previewMode, BL_PHOTOS.hero);
  const { cur } = hs;
  const textColor = hexOr(cur.color, "#ffffff");
  const h = tall ? 420 : 300;
  return (
    <section className="relative w-full overflow-hidden" style={{ minHeight: h, background: cur.bg || "#000" }}>
      <div className="absolute inset-0"><EditableImage src={cur.image} alt="Hero" previewMode={previewMode} onChange={(v) => hs.patchSlide({ image: v })} /></div>
      <div className="absolute inset-0 pointer-events-none" style={cur.bg ? { background: cur.bg, opacity: 0.45 } : { background: "linear-gradient(90deg, rgba(0,0,0,.65), rgba(0,0,0,.25))" }} />
      <HeroToolbar hs={hs} previewMode={previewMode} />
      <div className="relative z-10 max-w-[1300px] mx-auto px-5 sm:px-10 pt-16 flex flex-col justify-center pointer-events-none" style={{ minHeight: h }}>
        <div className="pointer-events-auto">
          <DblEditable tag="h1" value={block.title || "A Taste Worth Revisiting"} previewMode={previewMode} onChange={f("title")}
            className="block uppercase text-[38px] sm:text-[56px] leading-tight" style={{ fontFamily: HEAD, color: textColor, textShadow: "0 2px 12px rgba(0,0,0,.45)" }} />
          <DblEditable tag="p" value={block.subtitle || "Globally inspired dining in intimate, cozy spaces"} previewMode={previewMode} onChange={f("subtitle")}
            className="block mt-3 text-[20px] sm:text-[28px]" style={{ fontFamily: HEAD, color: textColor, textShadow: "0 2px 10px rgba(0,0,0,.45)" }} />
          {block.cta !== "" && tall && (
            <span className="inline-block mt-6 px-6 py-2.5 text-[14px]" style={{ border: `1px solid ${textColor}`, background: "rgba(0,0,0,.45)", fontFamily: BODY, color: textColor }}>
              <DblEditable value={block.cta ?? "Reserve Your Table"} previewMode={previewMode} onChange={f("cta")} />
            </span>
          )}
        </div>
      </div>
      <HeroDots hs={hs} />
    </section>
  );
}

/* ───────────────────────── feature strip ───────────────────────── */
export function BayleafFeaturesBlock({ block, onUpdate, previewMode }) {
  useBayleafFonts();
  const items = block.items?.length ? block.items : DEFAULT_FEATURES;
  const upd = patchList(onUpdate, "items", DEFAULT_FEATURES);
  const Icon = { dish: Leaf, fork: Utensils, chef: ChefHat };
  return (
    <section className="w-full py-6 px-4" style={{ background: BL.cream, boxShadow: "0 4px 10px rgba(0,0,0,.06)" }}>
      <div className="max-w-[1200px] mx-auto grid grid-cols-1 sm:grid-cols-3 gap-5">
        {items.map((it, k) => {
          const I = Icon[it.icon] || Leaf;
          return (
            <div key={k} className="flex items-center gap-3 justify-center sm:justify-start">
              <I size={40} strokeWidth={1.3} style={{ color: BL.green }} />
              <DblEditable tag="span" value={it.text} previewMode={previewMode} onChange={(v) => upd(k, { text: v })}
                className="uppercase text-[16px] sm:text-[18px] max-w-[220px] leading-tight" style={{ fontFamily: HEAD, color: BL.ink }} />
            </div>
          );
        })}
      </div>
    </section>
  );
}

/* ───────────────────────── outlets ───────────────────────── */
export function BayleafOutletsBlock({ block, onUpdate, previewMode }) {
  useBayleafFonts();
  const outlets = block.outlets ?? DEFAULT_OUTLETS;
  const upd = patchList(onUpdate, "outlets", DEFAULT_OUTLETS);
  return (
    <section className="w-full bg-white py-12 sm:py-16 px-4">
      <SectionTitle title={block.title || "Our Bayleaf Cafe Outlets"} previewMode={previewMode} onTitle={setField(onUpdate, "title")} />
      <div className="max-w-[760px] mx-auto mt-10 grid grid-cols-1 sm:grid-cols-2 gap-8">
        {outlets.map((o, k) => (
          <div key={k} className="relative group/item text-center">
            <RemoveChip previewMode={previewMode} onClick={() => removeAt(onUpdate, "outlets", DEFAULT_OUTLETS, k)} />
            <div className="aspect-[4/3] overflow-hidden rounded-xl"><EditableImage src={o.image} alt={o.name} previewMode={previewMode} onChange={(v) => upd(k, { image: v })} /></div>
            <DblEditable tag="div" value={o.name} previewMode={previewMode} onChange={(v) => upd(k, { name: v })}
              className="block mt-2 text-[28px]" style={{ fontFamily: SCRIPT, color: BL.pink }} />
          </div>
        ))}
      </div>
      <AddRow><ListAdd previewMode={previewMode} label="Add outlet" onClick={() => addTo(onUpdate, "outlets", DEFAULT_OUTLETS, { name: "New Outlet", image: BL_PHOTOS.outlet1 })} /></AddRow>
    </section>
  );
}

/* ───────────────────────── products ───────────────────────── */
export function BayleafProductsBlock({ block, onUpdate, previewMode }) {
  useBayleafFonts();
  const items = block.items ?? DEFAULT_PRODUCTS;
  const upd = patchList(onUpdate, "items", DEFAULT_PRODUCTS);
  return (
    <section className="w-full bg-white py-10 sm:py-14 px-4">
      <SectionTitle title={block.title || "Choose Our Best Products"} script={block.script ?? "Products"} previewMode={previewMode}
        onTitle={setField(onUpdate, "title")} onScript={setField(onUpdate, "script")} />
      <div className="max-w-[1000px] mx-auto mt-10 grid grid-cols-2 md:grid-cols-3 gap-x-6 gap-y-10">
        {items.map((it, k) => (
          <div key={k} className="relative group/item text-center">
            <RemoveChip previewMode={previewMode} onClick={() => removeAt(onUpdate, "items", DEFAULT_PRODUCTS, k)} />
            <div className="mx-auto w-[200px] h-[200px] sm:w-[240px] sm:h-[240px] rounded-full overflow-hidden" style={{ boxShadow: "0 8px 22px rgba(0,0,0,.14)", border: "6px solid #dfeee3" }}>
              <EditableImage src={it.image} alt={it.name} previewMode={previewMode} onChange={(v) => upd(k, { image: v })} />
            </div>
            <DblEditable tag="div" value={it.name} previewMode={previewMode} onChange={(v) => upd(k, { name: v })}
              className="block mt-3 text-[22px]" style={{ fontFamily: SCRIPT, color: BL.ink }} />
          </div>
        ))}
      </div>
      <AddRow><ListAdd previewMode={previewMode} label="Add product" onClick={() => addTo(onUpdate, "items", DEFAULT_PRODUCTS, { name: "New Item", image: BL_PHOTOS.bowl })} /></AddRow>
    </section>
  );
}

/* ───────────────────────── story grid ───────────────────────── */
export function BayleafStoryGridBlock({ block, onUpdate, previewMode }) {
  useBayleafFonts();
  const images = block.images ?? DEFAULT_STORY;
  const setImg = (i, v) => onUpdate?.((cur) => ({ images: (cur.images ?? DEFAULT_STORY).map((x, k) => (k === i ? v : x)) }));
  const spans = ["row-span-2", "", "row-span-2", "", "", ""];
  return (
    <section className="w-full bg-white py-10 sm:py-14 px-3 sm:px-6">
      <SectionTitle title={block.title || "Our Story Through Plates & Moments"} script={block.script ?? "Bayleaf Cafe"} previewMode={previewMode}
        onTitle={setField(onUpdate, "title")} onScript={setField(onUpdate, "script")} />
      <div className="max-w-[1300px] mx-auto mt-8 grid grid-cols-2 md:grid-cols-3 auto-rows-[160px] sm:auto-rows-[220px] gap-3">
        {images.map((src, k) => (
          <div key={k} className={`relative group/item overflow-hidden ${spans[k % spans.length]}`}><RemoveChip previewMode={previewMode} onClick={() => removeAt(onUpdate, "images", DEFAULT_STORY, k)} /><EditableImage src={src} alt={`Story ${k + 1}`} previewMode={previewMode} onChange={(v) => setImg(k, v)} /></div>
        ))}
      </div>
      <AddRow><ListAdd previewMode={previewMode} label="Add photo" onClick={() => addTo(onUpdate, "images", DEFAULT_STORY, BL_PHOTOS.bowl)} /></AddRow>
    </section>
  );
}

/* ───────────────────────── reservation banner + form ───────────────────────── */
export function BayleafReservationBlock({ block, onUpdate, previewMode }) {
  useBayleafFonts();
  const f = (k) => setField(onUpdate, k);
  const [sent, setSent] = useState(false);
  const fld = "w-full bg-transparent py-2 text-[13px] outline-none border-b border-gray-400";
  return (
    <section id="reservation" className="relative w-full overflow-hidden">
      <div className="absolute inset-0"><EditableImage src={block.image || BL_PHOTOS.bowl} alt="Reserve" previewMode={previewMode} onChange={f("image")} /></div>
      <div className="absolute inset-0 pointer-events-none" style={{ background: "rgba(20,20,20,.72)" }} />
      <div className="relative z-10 max-w-[1300px] mx-auto grid grid-cols-1 md:grid-cols-[1.4fr_1fr] items-stretch">
        <div className="px-6 sm:px-12 py-14 flex items-center">
          <DblEditable tag="h2" value={block.title || "Good food, cozy vibes, and your table waiting. Book now."} previewMode={previewMode} onChange={f("title")}
            className="block uppercase text-[30px] sm:text-[44px] leading-tight" style={{ fontFamily: HEAD, color: "#ffffff" }} />
        </div>
        <div className="p-6 sm:p-8 my-6 md:my-10 mx-4 md:mx-0" style={{ background: BL.cream }}>
          <DblEditable tag="h3" value={block.formTitle || "Make a Reservation"} previewMode={previewMode} onChange={f("formTitle")}
            className="block uppercase text-center text-[24px] leading-tight" style={{ fontFamily: HEAD, color: BL.ink }} />
          <Para className="mt-3" previewMode={previewMode} onChange={f("formText")}>{block.formText || "Fill in your details and we will confirm your table shortly."}</Para>
          {sent ? (
            <p className="mt-6 text-[14px]" style={{ color: BL.green }}>Thank you! We will confirm your booking soon.</p>
          ) : (
            <div className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2" style={{ fontFamily: BODY }}>
              <input className={`${fld} col-span-2`} placeholder="Full Name" />
              <input className={fld} placeholder="Phone" type="tel" />
              <input className={fld} placeholder="Email" type="email" />
              <input className={fld} placeholder="Number of Person" type="number" min="1" />
              <input className={fld} type="date" />
              <input className={fld} type="time" />
              <div className="col-span-2 mt-3">
                <button type="button" onClick={() => previewMode && setSent(true)} className="px-5 py-2 text-[13px]" style={{ border: `1px solid ${BL.ink}`, color: BL.ink }}>
                  <DblEditable value={block.submit || "Book A Table"} previewMode={previewMode} onChange={f("submit")} />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────── about: founder note + brand ───────────────────────── */
export function BayleafAboutBlock({ block, onUpdate, previewMode }) {
  useBayleafFonts();
  const f = (k) => setField(onUpdate, k);
  return (
    <section className="w-full bg-white py-12 sm:py-16 px-4 sm:px-8">
      <div className="max-w-[1100px] mx-auto grid grid-cols-1 md:grid-cols-[320px_1fr] gap-10 items-start">
        <div className="mx-auto w-[260px] sm:w-[300px] aspect-[3/4] overflow-hidden" style={{ borderRadius: "45% 45% 45% 45% / 30% 30% 30% 30%", border: `2px solid color-mix(in srgb, ${BL.pink} 25%, transparent)` }}>
          <EditableImage src={block.image || BL_PHOTOS.person} alt="Founder" previewMode={previewMode} onChange={f("image")} />
        </div>
        <div>
          <SectionTitle title={block.title || "A Note From Our Founder"} previewMode={previewMode} onTitle={f("title")} />
          <Para className="mt-5" previewMode={previewMode} onChange={f("text")}>
            {block.text || "Write the founder's story here: how the café began, what inspired the menu, and the values behind the kitchen. Double-click this paragraph to replace it with your own words."}
          </Para>
          <Para className="mt-4" previewMode={previewMode} onChange={f("text2")}>
            {block.text2 || "Add a second paragraph about sustainability, sourcing or what guests can expect when they visit."}
          </Para>
        </div>
      </div>
    </section>
  );
}

export function BayleafBrandBlock({ block, onUpdate, previewMode }) {
  useBayleafFonts();
  const f = (k) => setField(onUpdate, k);
  const flip = block.flip;
  return (
    <section className="w-full bg-white py-10 sm:py-14 px-4 sm:px-8">
      <div className={`max-w-[1100px] mx-auto grid grid-cols-1 md:grid-cols-2 gap-10 items-center`}>
        <div className={flip ? "md:order-2" : ""}>
          <div className="mx-auto w-[280px] sm:w-[360px] aspect-square overflow-hidden rounded-full" style={{ border: `2px solid color-mix(in srgb, ${BL.green} 25%, transparent)`, boxShadow: "0 10px 26px rgba(0,0,0,.12)" }}>
            <EditableImage src={block.image || BL_PHOTOS.interior} alt="Brand" previewMode={previewMode} onChange={f("image")} />
          </div>
        </div>
        <div>
          <SectionTitle title={block.title || "About Our Brand"} script={block.script ?? "Bayleaf Cafe"} previewMode={previewMode}
            onTitle={f("title")} onScript={f("script")} />
          <Para className="mt-4 text-center md:text-left" previewMode={previewMode} onChange={f("text")}>
            {block.text || "Describe the café's philosophy, cuisine and atmosphere here. This block works well for each outlet or for the overall brand story."}
          </Para>
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────── press ───────────────────────── */
export function BayleafPressBlock({ block, onUpdate, previewMode }) {
  const setLbl = (k) => (v) => onUpdate?.((c) => ({ labels: { ...(c.labels || {}), [k]: v } }));
  useBayleafFonts();
  const posts = block.posts ?? DEFAULT_PRESS;
  const upd = patchList(onUpdate, "posts", DEFAULT_PRESS);
  return (
    <section className="w-full bg-white py-12 sm:py-16 px-4 sm:px-8">
      <SectionTitle title={block.title || "In The Press"} script={block.script ?? "Featured"} previewMode={previewMode}
        onTitle={setField(onUpdate, "title")} onScript={setField(onUpdate, "script")} />
      <div className="max-w-[1150px] mx-auto mt-10 grid grid-cols-1 md:grid-cols-3 gap-8">
        {posts.map((p, k) => (
          <article key={k} className="relative group/item">
            <RemoveChip previewMode={previewMode} onClick={() => removeAt(onUpdate, "posts", DEFAULT_PRESS, k)} />
            <div className="aspect-[4/3] overflow-hidden"><EditableImage src={p.image} alt={p.title} previewMode={previewMode} onChange={(v) => upd(k, { image: v })} /></div>
            <DblEditable tag="div" value={p.source} previewMode={previewMode} onChange={(v) => upd(k, { source: v })}
              className="block mt-4 text-[12px] uppercase tracking-wider" style={{ color: BL.pink, fontFamily: BODY }} />
            <DblEditable tag="h3" value={p.title} previewMode={previewMode} onChange={(v) => upd(k, { title: v })}
              className="block mt-1 text-[22px] leading-snug" style={{ fontFamily: HEAD, color: BL.ink }} />
            <Para className="mt-2" previewMode={previewMode} onChange={(v) => upd(k, { excerpt: v })}>{p.excerpt}</Para>
            <span className="inline-block mt-3 px-5 py-2 text-[13px] text-white cursor-pointer" style={{ background: BL.green, fontFamily: BODY, color: "#ffffff" }}><DblEditable value={block.labels?.view ?? "View Article"} previewMode={previewMode} onChange={setLbl("view")} /></span>
          </article>
        ))}
      </div>
      <AddRow><ListAdd previewMode={previewMode} label="Add article" onClick={() => addTo(onUpdate, "posts", DEFAULT_PRESS, { title: "New article title", source: "Publication name", excerpt: "Write a short teaser here.", image: BL_PHOTOS.bowl })} /></AddRow>
    </section>
  );
}

/* ───────────────────────── menu ───────────────────────── */
export function BayleafMenuBlock({ block, onUpdate, previewMode }) {
  useBayleafFonts();
  const sections = block.sections ?? DEFAULT_MENU;
  const setSections = (fn) => onUpdate?.((cur) => ({ sections: fn(cur.sections ?? DEFAULT_MENU) }));
  const updSec = (si, patch) => setSections((all) => all.map((s, a) => (a === si ? { ...s, ...patch } : s)));
  const setItem = (si, ii, patch) => setSections((all) => all.map((s, a) => (a === si ? { ...s, items: s.items.map((it, b) => (b === ii ? { ...it, ...patch } : it)) } : s)));
  const addItem = (si) => setSections((all) => all.map((s, a) => (a === si ? { ...s, items: [...s.items, { name: "New dish", price: "₹0", desc: "Describe the dish" }] } : s)));
  const delItem = (si, ii) => setSections((all) => all.map((s, a) => (a === si ? { ...s, items: s.items.filter((_, b) => b !== ii) } : s)));
  const delSec = (si) => setSections((all) => all.filter((_, a) => a !== si));
  const addSec = () => setSections((all) => [...all, { title: "New Section", script: "Menu", image: BL_PHOTOS.bowl, side: all.length % 2 ? "right" : "left", items: [{ name: "New dish", price: "₹0", desc: "Describe the dish" }] }]);
  return (
    <section className="w-full bg-white py-8 px-4 sm:px-8">
      {sections.map((s, si) => (
        <div key={si} className="relative group/item max-w-[1100px] mx-auto py-10 grid grid-cols-1 md:grid-cols-[320px_1fr] gap-10 items-center">
          <RemoveChip previewMode={previewMode} title="Remove section" onClick={() => delSec(si)} />
          <div className={s.side === "right" ? "md:order-2" : ""}>
            <div className="mx-auto w-[240px] sm:w-[300px] aspect-[3/4] overflow-hidden" style={{ borderRadius: "999px", border: `1.5px solid color-mix(in srgb, ${BL.pink} 55%, transparent)`, padding: 8 }}>
              <div className="w-full h-full overflow-hidden rounded-full"><EditableImage src={s.image} alt={s.title} previewMode={previewMode} onChange={(v) => updSec(si, { image: v })} /></div>
            </div>
          </div>
          <div className={s.side === "right" ? "md:order-1" : ""}>
            <DblEditable tag="h2" value={s.title} previewMode={previewMode} onChange={(v) => updSec(si, { title: v })}
              className="block uppercase text-[30px] sm:text-[40px] leading-tight" style={{ fontFamily: HEAD, color: BL.ink }} />
            <DblEditable tag="div" value={s.script ?? "Menu"} previewMode={previewMode} onChange={(v) => updSec(si, { script: v })}
              className="block text-[26px] -mt-1" style={{ fontFamily: SCRIPT, color: BL.pink }} />
            <div className="mt-4 space-y-4">
              {s.items.map((it, ii) => (
                <div key={ii} className="relative group/row">
                  <div className="flex items-baseline gap-3">
                    <DblEditable value={it.name} previewMode={previewMode} onChange={(v) => setItem(si, ii, { name: v })} className="text-[21px]" style={{ fontFamily: HEAD, color: BL.ink }} />
                    <span className="flex-1 border-b border-gray-400 translate-y-[-5px]" />
                    <DblEditable value={it.price} previewMode={previewMode} onChange={(v) => setItem(si, ii, { price: v })} className="text-[14px]" style={{ color: BL.ink, fontFamily: BODY }} />
                    {!previewMode && (
                      <button type="button" title="Remove dish" onClick={() => delItem(si, ii)} className="w-5 h-5 rounded-full bg-red-600 text-white text-[12px] leading-none opacity-0 group-hover/row:opacity-100">×</button>
                    )}
                  </div>
                  <Para className="mt-1 !leading-relaxed" previewMode={previewMode} onChange={(v) => setItem(si, ii, { desc: v })}>{it.desc}</Para>
                </div>
              ))}
            </div>
            <div className="mt-4"><ListAdd previewMode={previewMode} label="Add dish" onClick={() => addItem(si)} /></div>
          </div>
        </div>
      ))}
      <AddRow><ListAdd previewMode={previewMode} label="Add menu section" onClick={addSec} /></AddRow>
    </section>
  );
}

/* ───────────────────────── contact ───────────────────────── */
export function BayleafContactBlock({ block, onUpdate, previewMode }) {
  const setLbl = (k) => (v) => onUpdate?.((c) => ({ labels: { ...(c.labels || {}), [k]: v } }));
  useBayleafFonts();
  const f = (k) => setField(onUpdate, k);
  const [sent, setSent] = useState(false);
  const fld = "w-full py-2 text-[13px] outline-none border-b border-gray-400 bg-transparent";
  return (
    <section className="w-full bg-white py-12 sm:py-16 px-4 sm:px-8">
      <SectionTitle title={block.title || "Contact Us"} script={block.script ?? "Get in touch"} previewMode={previewMode}
        onTitle={f("title")} onScript={f("script")} />
      <div className="max-w-[1000px] mx-auto mt-10 grid grid-cols-1 md:grid-cols-2 gap-10">
        <div className="space-y-6">
          {[
            { k: "juhu", def: "Juhu", addr: "32, Juhu Church Rd, Mumbai, 400049" },
            { k: "gor", def: "Goregaon", addr: "Oberoi Garden City, Goregaon, Mumbai, Maharashtra 400063" },
          ].map((o) => (
            <div key={o.k} className="flex gap-3">
              <MapPin size={20} style={{ color: BL.pink }} className="shrink-0 mt-1" />
              <div>
                <DblEditable tag="div" value={block[`${o.k}Name`] || o.def} previewMode={previewMode} onChange={f(`${o.k}Name`)} className="block text-[24px]" style={{ fontFamily: HEAD, color: BL.ink }} />
                <Para previewMode={previewMode} onChange={f(`${o.k}Addr`)}>{block[`${o.k}Addr`] || o.addr}</Para>
              </div>
            </div>
          ))}
          <div className="flex gap-3 items-center">
            <Phone size={18} style={{ color: BL.pink }} />
            <DblEditable value={block.phone || "+91 84549 44954"} previewMode={previewMode} onChange={f("phone")} className="text-[15px]" style={{ color: BL.body, fontFamily: BODY }} />
          </div>
        </div>
        <div className="p-6" style={{ background: BL.cream }}>
          {sent ? (
            <p className="text-[14px]" style={{ color: BL.green }}>Thanks for reaching out — we will reply soon.</p>
          ) : (
            <div className="grid gap-3" style={{ fontFamily: BODY }}>
              <input className={fld} placeholder="Your Name" />
              <input className={fld} placeholder="Email" type="email" />
              <input className={fld} placeholder="Phone" type="tel" />
              <textarea className={fld} rows={3} placeholder="Message" />
              <button type="button" onClick={() => previewMode && setSent(true)} className="self-start px-5 py-2 text-[13px] text-white" style={{ background: BL.green }}><DblEditable value={block.labels?.send ?? "Send Message"} previewMode={previewMode} onChange={setLbl("send")} /></button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────── footer ───────────────────────── */
export function BayleafSiteFooter({ siteName = "Bayleaf", previewMode, headerData = {}, onUpdateHeader }) {
  useBayleafFonts();
  const ed = (key, def, className, style) => (
    <DblEditable value={headerData[key] || def} previewMode={previewMode} onChange={(v) => onUpdateHeader?.({ [key]: v })} className={className} style={style} />
  );
  const head = "text-[15px] font-semibold text-white mb-3";
  const txt = "text-[12.5px] leading-relaxed";
  const col = (extra = "") => `px-5 sm:px-7 ${extra}`;
  return (
    <>
      <footer className="w-full text-white" style={{ background: BL.dark, fontFamily: BODY }}>
        <div className="max-w-[1100px] mx-auto py-10 grid grid-cols-1 md:grid-cols-4">
          <div className={col("py-3")}>
            <div className={head}>{ed("blOut1", "Juhu")}</div>
            <div className={`${txt} flex gap-2 text-gray-300`}><MapPin size={13} className="mt-1 shrink-0" />{ed("blAddr1", "32, Juhu Church Rd, Mumbai,400049")}</div>
            <div className={`${txt} flex gap-2 mt-3 text-gray-300`}><Phone size={13} className="mt-1 shrink-0" />{ed("blPhone1", "+91 84549 44954")}</div>
          </div>
          <div className={col("py-3 md:border-l border-white/15")}>
            <div className={head}>{ed("blOut2", "Goregaon")}</div>
            <div className={`${txt} flex gap-2 text-gray-300`}><MapPin size={13} className="mt-1 shrink-0" />{ed("blAddr2", "Oberoi Garden City, Goregaon, Mumbai, Maharashtra 400063")}</div>
            <div className={`${txt} flex gap-2 mt-3 text-gray-300`}><Phone size={13} className="mt-1 shrink-0" />{ed("blPhone2", "+91 84549 44954")}</div>
          </div>
          <div className={col("py-3 md:border-l border-white/15")}>
            <div className={head}>Useful Links and More</div>
            <ul className={`${txt} space-y-2.5 text-gray-300`}>
              {["Partner with Us", "Careers", "Blog", "Terms and Conditions", "Privacy Policy"].map((l, k) => (
                <li key={k}>{ed(`blLink${k}`, l)}</li>
              ))}
            </ul>
          </div>
          <div className={col("py-3 md:border-l border-white/15")}>
            <div className={head}>Follow Us On</div>
            <div className="flex gap-2">
              {["facebook", "instagram", "email"].map((pl) => (
                <SocialIcon key={pl} platform={pl} size={13} color="#fff" headerData={headerData} onUpdateHeader={onUpdateHeader} previewMode={previewMode} className="w-6 h-6 rounded-sm flex items-center justify-center" style={{ background: BL.pink }} />
              ))}
            </div>
          </div>
        </div>
        <div className="border-t border-white/15 py-4 text-center text-[12px] text-gray-200">
          {ed("blCopy", `© ${new Date().getFullYear()} ${plainText(headerData.siteName || siteName)}cafe.com, All Rights Reserved.`)}
        </div>
      </footer>
      <a href={`https://wa.me/${(headerData.blWhatsapp || "918454944954").replace(/\D/g, "")}`} target="_blank" rel="noreferrer" aria-label="WhatsApp"
        className="fixed bottom-5 right-5 z-40 w-12 h-12 rounded-full flex items-center justify-center text-white shadow-lg" style={{ background: "#25d366" }}>
        <MessageCircle size={24} />
      </a>
    </>
  );
}