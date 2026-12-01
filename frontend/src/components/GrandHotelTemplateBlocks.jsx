import { SocialIcon, fixSocialUrl, SOCIAL_PLATFORMS } from "./SocialLinksKit.jsx";
import React, { useEffect, useState } from "react";
import { Search, MessageCircle, ChevronLeft, ChevronRight, Facebook, Twitter, Instagram, Youtube, Linkedin, Plus, Minus } from "lucide-react";
import { EditableImage, DblEditable, LogoUploadChip, plainText } from "./templateEditKit.jsx";
import { useCafeTheme, GRAND_THEME, ListAdd, RemoveChip, useHeroSlides, HeroToolbar, HeroDots, hexOr } from "./CafeThemeKit.jsx";

/**
 * Grand Hotel dining — layout recreation of a luxury hotel-group restaurants page:
 * thin white header with gold uppercase nav, full-bleed hero, latest-offers carousel row,
 * dark promo showcase, category cards, restaurant cards, destination strip with list/map
 * toggle, hotel cards with BOOK NOW, experience cards, wellness teaser and a dark footer
 * with newsletter, contact, link columns, brand strip and legal links.
 *
 * Branding is generic (text wordmark); all copy and photos are placeholders you can edit.
 */

const GH = {
  gold: "var(--gh-gold, #b08f3a)",
  ink: "var(--gh-ink, #2b2b2b)",
  dark: "var(--gh-dark, #111111)",
  soft: "var(--gh-soft, #f3f3f3)",
  body: "#6b6b6b",
};
const SERIF = "var(--gh-head, 'Cinzel', 'Cormorant Garamond', Georgia, serif)";
const SANS = "'Inter', 'Segoe UI', system-ui, sans-serif";

const U = (id, w = 900) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=75`;
export const GH_PHOTOS = {
  hero: U("photo-1414235077428-338989a2e8c0", 1800),
  palace: U("photo-1566073771259-6a8506099945"),
  pool: U("photo-1571896349842-33c89424de2d"),
  lake: U("photo-1520250497591-112f2f40a3f4"),
  resort: U("photo-1582719508461-905c673771fd"),
  room: U("photo-1631049307264-da0ec9d70304"),
  dining1: U("photo-1517248135467-4c7edcad34c4"),
  dining2: U("photo-1559329007-40df8a9345d8"),
  dining3: U("photo-1544148103-0773bf10d330"),
  dining4: U("photo-1552566626-52f8b828add9"),
  food: U("photo-1565557623262-b51c2513a641"),
  wedding: U("photo-1519225421980-715cb0215aed"),
  spa: U("photo-1540555700478-4be289fbecef"),
  beach: U("photo-1507525428034-b723cf961d3e"),
  tea: U("photo-1514432324607-a09d9b4aefdd"),
  boat: U("photo-1544551763-46a013bb70d5"),
};

const OFFERS = [
  { title: "Island escapes", text: "Sunlit coastlines and quiet lagoons await. Add your own offer details here.", image: GH_PHOTOS.beach },
  { title: "Festive season", text: "Celebrate with a stay filled with tradition. Replace this with your promotion.", image: GH_PHOTOS.palace },
  { title: "The city special", text: "Whether you travel for business or leisure, add a short offer teaser here.", image: GH_PHOTOS.dining4 },
];
const PROMOS = [
  { title: "Timeless weddings", text: "", image: GH_PHOTOS.wedding },
  { title: "Holidays", text: "Go beyond the ordinary and craft enduring memories with a perfectly curated holiday.", image: GH_PHOTOS.palace, link: "MORE" },
  { title: "New beginnings", text: "", image: GH_PHOTOS.lake },
];
const CATS = [
  { title: "Idyllic Resorts", image: GH_PHOTOS.resort },
  { title: "Living Palaces", image: GH_PHOTOS.palace },
  { title: "City Hotels", image: GH_PHOTOS.pool },
];
const RESTAURANTS = [
  { title: "Signature Restaurant One", text: "Describe the cuisine, the room and what makes it a memorable evening.", image: GH_PHOTOS.dining1 },
  { title: "Signature Restaurant Two", text: "A few lines about the menu, the chef and the atmosphere go here.", image: GH_PHOTOS.dining2 },
  { title: "Signature Restaurant Three", text: "Add details about reservations, dress code or tasting menus.", image: GH_PHOTOS.dining3 },
  { title: "Signature Restaurant Four", text: "Another dining venue with its own character and cuisine.", image: GH_PHOTOS.dining4 },
];
const DESTS = ["Agra", "Ajmer", "Alibaug", "Alleppey", "Amritsar", "Andamans", "Anjuna", "Assagao"].map((n, i) => ({ name: n, image: [GH_PHOTOS.palace, GH_PHOTOS.resort, GH_PHOTOS.room, GH_PHOTOS.pool, GH_PHOTOS.lake, GH_PHOTOS.beach, GH_PHOTOS.dining4, GH_PHOTOS.boat][i] }));
const HOTELS = [
  { title: "Palace Hotel, City One", text: "Live the royal fantasy in a heritage palace where architecture and hospitality meet.", image: GH_PHOTOS.palace },
  { title: "Wildlife Lodge, Region Two", text: "Venture into the wild where nature's majesty reigns, with safaris and luxury tents.", image: GH_PHOTOS.resort },
  { title: "Lakeside Resort, City Three", text: "Wake to birdsong and sunlit curtains in a quiet lakeside retreat.", image: GH_PHOTOS.lake },
  { title: "Beach Resort, Coast Four", text: "Barefoot luxury, sea-view dining and sunsets that stay with you.", image: GH_PHOTOS.beach },
];
const EXPERIENCES = [
  { title: "Garden breakfast", text: "Enjoy a once-in-a-lifetime breakfast in a rose garden, surrounded by colourful blooms.", image: GH_PHOTOS.tea },
  { title: "Ride the waves", text: "Adrenaline-seekers can ask the concierge for recommendations before diving in.", image: GH_PHOTOS.boat },
  { title: "Lantern-lit dining", text: "A hidden, dreamy four-course feast in a thatched gazebo on the shore.", image: GH_PHOTOS.food },
];
const BRANDS = ["BRAND ONE", "Brand Two", "BRAND THREE", "Brand Four", "BRAND FIVE", "Brand Six", "BRAND SEVEN"];

function useGrandFonts() {
  useEffect(() => {
    if (document.getElementById("gh-fonts")) return;
    const l = document.createElement("link");
    l.id = "gh-fonts";
    l.rel = "stylesheet";
    l.href = "https://fonts.googleapis.com/css2?family=Cinzel:wght@400;500&family=Inter:wght@300;400;500;600&display=swap";
    document.head.appendChild(l);
  }, []);
}

const addTo = (onUpdate, key, defaults, item) => onUpdate?.((cur) => ({ [key]: [...(cur[key] ?? defaults), item] }));
const removeAt = (onUpdate, key, defaults, i) => onUpdate?.((cur) => ({ [key]: (cur[key] ?? defaults).filter((_, k) => k !== i) }));
const patchList = (onUpdate, key, defaults) => (i, patch) =>
  onUpdate?.((cur) => ({ [key]: (cur[key] ?? defaults).map((it, k) => (k === i ? { ...it, ...patch } : it)) }));
const setField = (onUpdate, key) => (v) => onUpdate?.(() => ({ [key]: v }));
const AddRow = ({ children }) => <div className="max-w-[1100px] mx-auto mt-5 flex justify-center">{children}</div>;

const Heading = ({ children, onChange, previewMode, light, className = "", center }) => (
  <DblEditable tag="h2" value={children} previewMode={previewMode} onChange={onChange}
    className={`block uppercase tracking-wide text-[26px] sm:text-[34px] leading-tight ${className}`}
    style={{ fontFamily: SERIF, color: light ? "#fff" : GH.ink, textAlign: center ? "center" : "left" }} />
);
const Para = ({ children, onChange, previewMode, className = "", light }) => (
  <DblEditable tag="p" value={children} previewMode={previewMode} onChange={onChange}
    className={`block text-[13.5px] leading-[1.8] ${className}`} style={{ color: light ? "#e5e5e5" : GH.body, fontFamily: SANS }} />
);
const GoldBtn = ({ children, onChange, previewMode, className = "" }) => (
  <span className={`inline-block px-6 py-2.5 text-[12px] font-semibold uppercase tracking-wider cursor-pointer hover:opacity-90 ${className}`}
    style={{ background: GH.gold, color: "#fff", fontFamily: SANS }}>
    <DblEditable value={children} previewMode={previewMode} onChange={onChange} />
  </span>
);
const MoreLink = ({ children = "MORE", onChange, previewMode }) => (
  <span className="inline-block text-[11.5px] font-semibold uppercase tracking-wider underline underline-offset-4 cursor-pointer" style={{ color: GH.gold, fontFamily: SANS }}>
    <DblEditable value={children} previewMode={previewMode} onChange={onChange} /> ›
  </span>
);
const TitleRule = ({ title, onChange, previewMode, text, onText }) => (
  <div className="max-w-[1100px] mx-auto px-4 flex flex-col md:flex-row md:items-end md:justify-between gap-3">
    <div className="flex items-center gap-4">
      <span className="hidden sm:block w-10 border-t" style={{ borderColor: GH.ink }} />
      <Heading previewMode={previewMode} onChange={onChange}>{title}</Heading>
    </div>
    {text !== undefined && <Para className="md:max-w-[340px]" previewMode={previewMode} onChange={onText}>{text}</Para>}
  </div>
);

/* ───────────────────────── header ───────────────────────── */
export function GrandSiteHeader({ siteName = "GRAND", pages = [], currentPageId, onSelectPage, previewMode, headerData = {}, onUpdateHeader }) {
  useGrandFonts();
  useCafeTheme(GRAND_THEME, headerData);
  const navLabels = headerData.navLabels || {};
  const setNavLabel = (id, v) => onUpdateHeader?.((prev) => ({ ...prev, navLabels: { ...(prev.navLabels || {}), [id]: String(v || "").trim() } }));
  const home = pages[0];
  return (
    <header className="w-full sticky top-0 z-30 bg-white" style={{ boxShadow: "0 1px 6px rgba(0,0,0,.08)", fontFamily: SANS }}>
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 h-[52px] flex items-center justify-between gap-4">
        <div className="flex items-center gap-2 shrink-0">
        <div className="cursor-pointer shrink-0" onClick={() => home && onSelectPage?.(home.id)}>
          {headerData.ghLogo ? (
            <div className="h-[34px] w-[100px]"><EditableImage src={headerData.ghLogo} alt={siteName} previewMode={previewMode} className="w-full h-full object-contain object-left" onChange={(v) => onUpdateHeader?.({ ghLogo: v })} /></div>
          ) : (
            <DblEditable value={headerData.siteName || siteName} previewMode={previewMode} onChange={(v) => onUpdateHeader?.({ siteName: v })}
              className="text-[24px] tracking-[0.18em]" style={{ fontFamily: SERIF, color: GH.gold }} />
          )}
        </div>
        <LogoUploadChip value={headerData.ghLogo} onChange={(v) => onUpdateHeader?.({ ghLogo: v })} previewMode={previewMode} />
        </div>
        <nav className="hidden lg:flex items-center gap-6 text-[11.5px] uppercase tracking-wide" style={{ color: GH.gold }}>
          {pages.map((p) => {
            const active = currentPageId != null && p.id === currentPageId;
            return (
              <DblEditable key={p.id} value={navLabels[p.id] || p.name} previewMode={previewMode} onChange={(v) => setNavLabel(p.id, v)}
                onClick={() => onSelectPage?.(p.id)} className="hover:opacity-70 py-1" style={{ borderBottom: active ? `1px solid ${GH.gold}` : "1px solid transparent" }} />
            );
          })}
        </nav>
        <div className="flex items-center gap-5 text-[11.5px] uppercase tracking-wide" style={{ color: GH.gold }}>
          <DblEditable value={headerData.ghLogin || "Login / Join"} previewMode={previewMode} onChange={(v) => onUpdateHeader?.({ ghLogin: v })} className="hidden sm:inline" />
          <span className="px-5 py-2.5 text-white font-semibold" style={{ background: GH.gold }}>
            <DblEditable value={headerData.ghBook || "Book A Stay"} previewMode={previewMode} onChange={(v) => onUpdateHeader?.({ ghBook: v })} />
          </span>
        </div>
      </div>
      <nav className="lg:hidden flex flex-wrap justify-center gap-x-4 gap-y-1 pb-2 text-[11px] uppercase" style={{ color: GH.gold }}>
        {pages.map((p) => <span key={p.id} className="cursor-pointer" onClick={() => onSelectPage?.(p.id)}>{plainText(navLabels[p.id]) || p.name}</span>)}
      </nav>
    </header>
  );
}

/* ───────────────────────── hero ───────────────────────── */
export function GrandHeroBlock({ block, onUpdate, previewMode }) {
  useGrandFonts();
  const f = (k) => setField(onUpdate, k);
  const hs = useHeroSlides(block, onUpdate, previewMode, GH_PHOTOS.hero);
  const { cur } = hs;
  const textColor = hexOr(cur.color, "#ffffff");
  const banner = block.size === "banner";
  return (
    <section className="relative w-full overflow-hidden" style={{ height: banner ? 280 : 460, background: cur.bg || "#000" }}>
      <div className="absolute inset-0"><EditableImage src={cur.image} alt="Hero" previewMode={previewMode} onChange={(v) => hs.patchSlide({ image: v })} /></div>
      <div className="absolute inset-0 pointer-events-none" style={cur.bg ? { background: cur.bg, opacity: 0.45 } : { background: "linear-gradient(180deg, rgba(0,0,0,.35), rgba(0,0,0,.55))" }} />
      <HeroToolbar hs={hs} previewMode={previewMode} />
      <div className="relative z-10 h-full max-w-[1100px] mx-auto px-6 pt-10 flex flex-col items-center justify-center text-center">
        <DblEditable tag="h1" value={block.title || "Dining Collection"} previewMode={previewMode} onChange={f("title")}
          className="block uppercase tracking-[0.12em] text-[34px] sm:text-[52px] leading-tight" style={{ fontFamily: SERIF, color: textColor, textShadow: "0 2px 12px rgba(0,0,0,.5)" }} />
        <DblEditable tag="p" value={block.subtitle ?? "Restaurants, bars and experiences across our hotels"} previewMode={previewMode} onChange={f("subtitle")}
          className="block mt-3 text-[15px] sm:text-[17px]" style={{ fontFamily: SANS, color: textColor, textShadow: "0 1px 8px rgba(0,0,0,.5)" }} />
        {!banner && (
          <span className="mt-7 w-full max-w-[640px] bg-white/95 flex items-center gap-3 px-4 py-3 text-[13px] text-gray-400" style={{ fontFamily: SANS }}>
            <Search size={16} /> <DblEditable value={block.search || "Click here to search for destinations or hotels"} previewMode={previewMode} onChange={f("search")} />
          </span>
        )}
      </div>
      <HeroDots hs={hs} />
    </section>
  );
}

/* ───────────────────────── offers carousel row ───────────────────────── */
export function GrandOffersBlock({ block, onUpdate, previewMode }) {
  useGrandFonts();
  const items = block.items ?? OFFERS;
  const upd = patchList(onUpdate, "items", OFFERS);
  return (
    <section className="w-full bg-white py-12 sm:py-16 px-4">
      <TitleRule title={block.title || "Latest Offers"} onChange={setField(onUpdate, "title")} previewMode={previewMode}
        text={block.text ?? "Dive into cool adventures at picture-perfect destinations."} onText={setField(onUpdate, "text")} />
      <div className="max-w-[1100px] mx-auto mt-8 grid grid-cols-1 sm:grid-cols-3 gap-5">
        {items.map((o, k) => (
          <div key={k} className="relative group/item">
            <RemoveChip previewMode={previewMode} onClick={() => removeAt(onUpdate, "items", OFFERS, k)} />
            <div className="aspect-[16/10] overflow-hidden"><EditableImage src={o.image} alt={o.title} previewMode={previewMode} onChange={(v) => upd(k, { image: v })} /></div>
            <DblEditable tag="h3" value={o.title} previewMode={previewMode} onChange={(v) => upd(k, { title: v })}
              className="block mt-4 uppercase text-[13px] tracking-wide" style={{ fontFamily: SERIF, color: GH.ink }} />
            <Para className="mt-2" previewMode={previewMode} onChange={(v) => upd(k, { text: v })}>{o.text}</Para>
          </div>
        ))}
      </div>
      <AddRow><ListAdd previewMode={previewMode} label="Add offer" onClick={() => addTo(onUpdate, "items", OFFERS, { title: "New offer", text: "Describe the offer.", image: GH_PHOTOS.palace })} /></AddRow>
    </section>
  );
}

/* ───────────────────────── dark promo showcase ───────────────────────── */
export function GrandShowcaseBlock({ block, onUpdate, previewMode }) {
  useGrandFonts();
  const items = block.items ?? PROMOS;
  const [idx, setIdx] = useState(Math.min(1, items.length - 1));
  const cur = items[idx] || items[0];
  const upd = patchList(onUpdate, "items", PROMOS);
  const prev = items[(idx - 1 + items.length) % items.length];
  const next = items[(idx + 1) % items.length];
  const ghost = (it, side) => (
    <div className="hidden md:block relative w-[22%] h-[360px] overflow-hidden opacity-70 border border-white/60 cursor-pointer" onClick={() => setIdx(items.indexOf(it))}>
      <img src={it.image} alt="" className="w-full h-full object-cover" />
      <span className={`absolute top-1/2 ${side === "l" ? "right-3" : "left-3"} text-white uppercase text-[12px] tracking-wide max-w-[90px]`} style={{ fontFamily: SERIF }}>{it.title}</span>
    </div>
  );
  if (!cur) return null;
  return (
    <section className="relative w-full py-12 px-4 overflow-hidden" style={{ background: GH.dark }}>
      <div className="absolute inset-0 opacity-30"><img src={cur.image} alt="" className="w-full h-full object-cover blur-sm" /></div>
      <div className="relative z-10 max-w-[1150px] mx-auto flex items-center justify-center gap-4">
        <button type="button" onClick={() => setIdx((idx - 1 + items.length) % items.length)} className="w-8 h-8 rounded-full border border-white/70 text-white flex items-center justify-center shrink-0"><ChevronLeft size={16} /></button>
        {items.length > 1 && ghost(prev, "l")}
        <div className="relative group/item w-full md:w-[50%] bg-white">
          <RemoveChip previewMode={previewMode} onClick={() => { removeAt(onUpdate, "items", PROMOS, idx); setIdx(0); }} />
          <div className="aspect-[16/9] overflow-hidden"><EditableImage src={cur.image} alt={cur.title} previewMode={previewMode} onChange={(v) => upd(idx, { image: v })} /></div>
          <div className="text-center px-6 py-5">
            <DblEditable tag="div" value={cur.title} previewMode={previewMode} onChange={(v) => upd(idx, { title: v })} className="block uppercase text-[12.5px] tracking-wide" style={{ fontFamily: SERIF, color: GH.ink }} />
            <Para className="mt-2" previewMode={previewMode} onChange={(v) => upd(idx, { text: v })}>{cur.text || "Add a short description."}</Para>
            <div className="mt-3"><MoreLink previewMode={previewMode} onChange={(v) => upd(idx, { link: v })}>{cur.link || "MORE"}</MoreLink></div>
          </div>
        </div>
        {items.length > 1 && ghost(next, "r")}
        <button type="button" onClick={() => setIdx((idx + 1) % items.length)} className="w-8 h-8 rounded-full border border-white/70 text-white flex items-center justify-center shrink-0"><ChevronRight size={16} /></button>
      </div>
      <AddRow><ListAdd previewMode={previewMode} label="Add slide" onClick={() => addTo(onUpdate, "items", PROMOS, { title: "New slide", text: "Describe it.", image: GH_PHOTOS.lake })} /></AddRow>
    </section>
  );
}

/* ───────────────────────── category cards ───────────────────────── */
export function GrandCategoriesBlock({ block, onUpdate, previewMode }) {
  const setLbl = (k) => (v) => onUpdate?.((c) => ({ labels: { ...(c.labels || {}), [k]: v } }));
  useGrandFonts();
  const items = block.items ?? CATS;
  const upd = patchList(onUpdate, "items", CATS);
  return (
    <section className="w-full py-12 px-4" style={{ background: GH.soft }}>
      <div className="max-w-[1100px] mx-auto grid grid-cols-1 sm:grid-cols-3 gap-5">
        {items.map((c, k) => (
          <div key={k} className="relative group/item">
            <RemoveChip previewMode={previewMode} onClick={() => removeAt(onUpdate, "items", CATS, k)} />
            <div className="aspect-[4/5] overflow-hidden"><EditableImage src={c.image} alt={c.title} previewMode={previewMode} onChange={(v) => upd(k, { image: v })} /></div>
            <div className="bg-white -mt-10 mx-4 relative px-4 py-3 shadow-md">
              <DblEditable tag="div" value={c.title} previewMode={previewMode} onChange={(v) => upd(k, { title: v })} className="block uppercase text-[13px] tracking-wide" style={{ fontFamily: SERIF, color: GH.ink }} />
              <MoreLink previewMode={previewMode} onChange={setLbl("more")}>{block.labels?.more ?? "MORE"}</MoreLink>
            </div>
          </div>
        ))}
      </div>
      <AddRow><ListAdd previewMode={previewMode} label="Add card" onClick={() => addTo(onUpdate, "items", CATS, { title: "New Category", image: GH_PHOTOS.resort })} /></AddRow>
    </section>
  );
}

/* ───────────────────────── restaurants ───────────────────────── */
export function GrandRestaurantsBlock({ block, onUpdate, previewMode }) {
  const setLbl = (k) => (v) => onUpdate?.((c) => ({ labels: { ...(c.labels || {}), [k]: v } }));
  useGrandFonts();
  const items = block.items ?? RESTAURANTS;
  const upd = patchList(onUpdate, "items", RESTAURANTS);
  return (
    <section className="w-full bg-white py-12 sm:py-16 px-4">
      <TitleRule title={block.title || "Signature Restaurants"} onChange={setField(onUpdate, "title")} previewMode={previewMode}
        text={block.text ?? "Discover dining rooms where cuisine, craft and setting come together."} onText={setField(onUpdate, "text")} />
      <div className="max-w-[1100px] mx-auto mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {items.map((r, k) => (
          <article key={k} className="relative group/item bg-white" style={{ boxShadow: "0 3px 14px rgba(0,0,0,.10)" }}>
            <RemoveChip previewMode={previewMode} onClick={() => removeAt(onUpdate, "items", RESTAURANTS, k)} />
            <div className="aspect-[4/5] overflow-hidden"><EditableImage src={r.image} alt={r.title} previewMode={previewMode} onChange={(v) => upd(k, { image: v })} /></div>
            <div className="p-4">
              <DblEditable tag="h3" value={r.title} previewMode={previewMode} onChange={(v) => upd(k, { title: v })} className="block uppercase text-[13px] tracking-wide" style={{ fontFamily: SERIF, color: GH.ink }} />
              <Para className="mt-2 text-[12.5px]" previewMode={previewMode} onChange={(v) => upd(k, { text: v })}>{r.text}</Para>
              <div className="mt-3"><MoreLink previewMode={previewMode} onChange={setLbl("more")}>{block.labels?.more ?? "MORE"}</MoreLink></div>
            </div>
          </article>
        ))}
      </div>
      <AddRow><ListAdd previewMode={previewMode} label="Add restaurant" onClick={() => addTo(onUpdate, "items", RESTAURANTS, { title: "New Restaurant", text: "Describe it.", image: GH_PHOTOS.dining1 })} /></AddRow>
    </section>
  );
}

/* ───────────────────────── destinations + hotels list/map ───────────────────────── */
export function GrandDestinationsBlock({ block, onUpdate, previewMode }) {
  const setLbl = (k) => (v) => onUpdate?.((c) => ({ labels: { ...(c.labels || {}), [k]: v } }));
  useGrandFonts();
  const dests = block.dests ?? DESTS;
  const hotels = block.hotels ?? HOTELS;
  const updD = patchList(onUpdate, "dests", DESTS);
  const updH = patchList(onUpdate, "hotels", HOTELS);
  const [view, setView] = useState("list");
  const tab = (id, label) => (
    <button type="button" onClick={() => setView(id)} className="px-8 py-2 text-[11.5px] uppercase tracking-wide rounded-full"
      style={{ background: view === id ? "#fff" : "transparent", color: view === id ? GH.gold : GH.ink, boxShadow: view === id ? "0 1px 4px rgba(0,0,0,.12)" : "none", fontFamily: SANS }}>{label}</button>
  );
  return (
    <section className="w-full py-12 sm:py-16 px-4" style={{ background: GH.soft }}>
      <Heading center previewMode={previewMode} onChange={setField(onUpdate, "title")}>{block.title || "— Featured Destinations —"}</Heading>
      <div className="max-w-[1100px] mx-auto mt-8 flex gap-4 overflow-x-auto pb-2 justify-start sm:justify-center">
        {dests.map((d, k) => (
          <div key={k} className="relative group/item shrink-0 w-[92px] text-center">
            <RemoveChip previewMode={previewMode} onClick={() => removeAt(onUpdate, "dests", DESTS, k)} />
            <div className="w-[92px] h-[62px] overflow-hidden"><EditableImage src={d.image} alt={d.name} previewMode={previewMode} onChange={(v) => updD(k, { image: v })} /></div>
            <DblEditable value={d.name} previewMode={previewMode} onChange={(v) => updD(k, { name: v })} className="block mt-1 uppercase text-[10px] tracking-wide" style={{ color: GH.ink, fontFamily: SANS }} />
          </div>
        ))}
      </div>
      <AddRow><ListAdd previewMode={previewMode} label="Add destination" onClick={() => addTo(onUpdate, "dests", DESTS, { name: "New", image: GH_PHOTOS.palace })} /></AddRow>

      <div className="mt-8 flex justify-center">
        <div className="inline-flex rounded-full p-1" style={{ background: "#e9e9e9" }}>{tab("list", "List View")}{tab("map", "Map View")}</div>
      </div>
      <div className="max-w-[1100px] mx-auto mt-8 grid grid-cols-1 sm:grid-cols-3 gap-6 text-[13px]" style={{ fontFamily: SANS, color: GH.body }}>
        <span className="flex items-center gap-2 border-b border-gray-400 pb-2"><Search size={14} /> Destination / City</span>
        <span className="border-b border-gray-400 pb-2">Brands ▾</span>
        <span className="border-b border-gray-400 pb-2">Themes ▾</span>
      </div>

      {view === "map" ? (
        <div className="max-w-[1100px] mx-auto mt-8 h-[380px]">
          <iframe title="Map" src={block.mapSrc || "https://www.google.com/maps?q=luxury+hotels+India&output=embed"} className="w-full h-full border-0" style={{ pointerEvents: previewMode ? "auto" : "none" }} loading="lazy" />
        </div>
      ) : (
        <div className="max-w-[1100px] mx-auto mt-8 grid grid-cols-1 sm:grid-cols-2 gap-6">
          {hotels.map((h, k) => (
            <article key={k} className="relative group/item bg-white">
              <RemoveChip previewMode={previewMode} onClick={() => removeAt(onUpdate, "hotels", HOTELS, k)} />
              <div className="aspect-[16/10] overflow-hidden"><EditableImage src={h.image} alt={h.title} previewMode={previewMode} onChange={(v) => updH(k, { image: v })} /></div>
              <div className="p-5" style={{ boxShadow: "0 6px 16px rgba(0,0,0,.08)" }}>
                <DblEditable tag="h3" value={h.title} previewMode={previewMode} onChange={(v) => updH(k, { title: v })} className="block uppercase text-[13px] tracking-wide" style={{ fontFamily: SERIF, color: GH.ink }} />
                <Para className="mt-2" previewMode={previewMode} onChange={(v) => updH(k, { text: v })}>{h.text}</Para>
                <div className="mt-4 flex items-center justify-between"><GoldBtn previewMode={previewMode} onChange={setLbl("book")}>{block.labels?.book ?? "Book Now"}</GoldBtn><MoreLink previewMode={previewMode} onChange={setLbl("visit")}>{block.labels?.visit ?? "VISIT HOTEL"}</MoreLink></div>
              </div>
            </article>
          ))}
        </div>
      )}
      {view === "list" && <AddRow><ListAdd previewMode={previewMode} label="Add hotel" onClick={() => addTo(onUpdate, "hotels", HOTELS, { title: "New Hotel", text: "Describe it.", image: GH_PHOTOS.palace })} /></AddRow>}
    </section>
  );
}

/* ───────────────────────── experiences ───────────────────────── */
export function GrandExperiencesBlock({ block, onUpdate, previewMode }) {
  const setLbl = (k) => (v) => onUpdate?.((c) => ({ labels: { ...(c.labels || {}), [k]: v } }));
  useGrandFonts();
  const items = block.items ?? EXPERIENCES;
  const upd = patchList(onUpdate, "items", EXPERIENCES);
  return (
    <section className="w-full bg-white py-12 sm:py-16 px-4">
      <TitleRule title={block.title || "Curated Experiences"} onChange={setField(onUpdate, "title")} previewMode={previewMode} />
      <div className="max-w-[1100px] mx-auto mt-8 grid grid-cols-1 sm:grid-cols-3 gap-6">
        {items.map((e, k) => (
          <div key={k} className="relative group/item">
            <RemoveChip previewMode={previewMode} onClick={() => removeAt(onUpdate, "items", EXPERIENCES, k)} />
            <div className="aspect-[4/5] overflow-hidden"><EditableImage src={e.image} alt={e.title} previewMode={previewMode} onChange={(v) => upd(k, { image: v })} /></div>
            <div className="flex items-start gap-3 mt-4">
              <span className="w-5 border-t mt-2 shrink-0" style={{ borderColor: GH.ink }} />
              <DblEditable tag="h3" value={e.title} previewMode={previewMode} onChange={(v) => upd(k, { title: v })} className="block uppercase text-[13px] tracking-wide" style={{ fontFamily: SERIF, color: GH.ink }} />
            </div>
            <Para className="mt-2" previewMode={previewMode} onChange={(v) => upd(k, { text: v })}>{e.text}</Para>
            <div className="mt-3"><GoldBtn previewMode={previewMode} onChange={setLbl("visit")}>{block.labels?.visit ?? "Visit Hotel"}</GoldBtn></div>
          </div>
        ))}
      </div>
      <AddRow><ListAdd previewMode={previewMode} label="Add experience" onClick={() => addTo(onUpdate, "items", EXPERIENCES, { title: "New experience", text: "Describe it.", image: GH_PHOTOS.tea })} /></AddRow>
    </section>
  );
}

/* ───────────────────────── wellness teaser ───────────────────────── */
export function GrandWellnessBlock({ block, onUpdate, previewMode }) {
  useGrandFonts();
  const f = (k) => setField(onUpdate, k);
  return (
    <section className="w-full bg-white py-12 px-4">
      <div className="max-w-[1100px] mx-auto grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
        <div className="flex items-center gap-4">
          <span className="hidden sm:block w-10 border-t" style={{ borderColor: GH.ink }} />
          <Heading previewMode={previewMode} onChange={f("title")}>{block.title || "Wellness Circle"}</Heading>
        </div>
        <div>
          <Para previewMode={previewMode} onChange={f("text")}>{block.text || "A sanctuary that blends heritage healing with contemporary comfort for the mind, body and soul."}</Para>
          <div className="mt-3"><MoreLink previewMode={previewMode} onChange={f("link")}>{block.link || "EXPLORE"}</MoreLink></div>
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────── footer ───────────────────────── */
export function GrandSiteFooter({ previewMode, headerData = {}, onUpdateHeader }) {
  useGrandFonts();
  const ed = (key, def, className, style) => (
    <DblEditable value={headerData[key] || def} previewMode={previewMode} onChange={(v) => onUpdateHeader?.({ [key]: v })} className={className} style={style} />
  );
  const [open, setOpen] = useState(false);
  const col1 = ["Hotels", "Dining", "Wellness", "Weddings", "Event Venues", "Magazine", "Sitemap"];
  const col2 = ["About Us", "Holidays", "Offers", "Gifting", "Epicure", "Loyalty Program", "Partnerships"];
  const legal = ["Corporate", "Pressroom", "Work With Us", "Terms of Service", "Accessibility", "Privacy Policy", "Cookies Policy"];
  const lab = "text-[10px] uppercase tracking-wider text-gray-400";
  return (
    <>
      <footer className="w-full text-white" style={{ background: GH.dark, fontFamily: SANS }}>
        <div className="max-w-[1150px] mx-auto px-5 pt-10 grid grid-cols-1 md:grid-cols-[1.3fr_1fr_1fr_.8fr] gap-8 text-[12.5px]">
          <div>
            <div className="flex items-end gap-3 border-b border-gray-500 pb-2 max-w-[300px]">
              <input placeholder="Enter your email address" className="bg-transparent outline-none text-[12.5px] flex-1 min-w-0" />
              <span className="px-4 py-2 text-[11px] uppercase tracking-wider bg-gray-300 text-gray-700">Subscribe</span>
            </div>
            <div className={`${lab} mt-6`}>For bookings contact</div>
            <div className="mt-1">{ed("ghPhone1", "1-800-000-000")}</div>
            <div>{ed("ghPhone2", "+00 0000 0000")}</div>
            <div className={`${lab} mt-4`}>Customer support</div>
            <div className="mt-1">{ed("ghMail", "contact@yourhotel.com")}</div>
          </div>
          <ul className="space-y-2 text-gray-200">{col1.map((l, k) => <li key={k}>{ed(`ghA${k}`, l)}</li>)}</ul>
          <ul className="space-y-2 text-gray-200">{col2.map((l, k) => <li key={k}>{ed(`ghB${k}`, l)}</li>)}</ul>
          <div className="flex gap-4 text-gray-200 items-start">{["facebook", "twitter", "instagram", "youtube", "linkedin"].map((pl) => <SocialIcon key={pl} platform={pl} size={14} headerData={headerData} onUpdateHeader={onUpdateHeader} previewMode={previewMode} className="hover:opacity-70" />)}</div>
        </div>
        <div className="max-w-[1150px] mx-auto px-5 mt-8 border-t border-white/15">
          <button type="button" onClick={() => setOpen(!open)} className="w-full flex items-center justify-between py-4 text-[11px] uppercase tracking-wider text-gray-400">
            Destinations {open ? <Minus size={14} /> : <Plus size={14} />}
          </button>
          {open && <p className="pb-4 text-[12px] text-gray-300">{ed("ghDest", "List your destinations here, separated by commas.")}</p>}
        </div>
        <div className="max-w-[1150px] mx-auto px-5 border-t border-white/15 pt-5">
          <div className="text-[11px] uppercase tracking-wider">Our brands</div>
          <div className="mt-3 flex flex-wrap items-center gap-x-6 gap-y-3 text-[15px]" style={{ fontFamily: SERIF }}>{BRANDS.map((b, k) => <span key={k}>{ed(`ghBrand${k}`, b)}</span>)}</div>
        </div>
        <div className="max-w-[1150px] mx-auto px-5 mt-8 border-t border-white/15 py-5 flex flex-wrap items-center justify-between gap-3 text-[10.5px] text-gray-300">
          {ed("ghCopy", `© ${new Date().getFullYear()} Your Hotel Company Limited. All Rights Reserved.`)}
          <span className="flex flex-wrap gap-x-4 gap-y-1">{legal.map((l, k) => <span key={k}>{ed(`ghL${k}`, l)}</span>)}</span>
        </div>
      </footer>
      <span className="fixed bottom-5 right-5 z-40 w-11 h-11 rounded-full flex items-center justify-center text-white shadow-lg" style={{ background: GH.gold }}><MessageCircle size={20} /></span>
    </>
  );
}