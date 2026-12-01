import { SocialIcon, fixSocialUrl, SOCIAL_PLATFORMS } from "./SocialLinksKit.jsx";
import React, { useEffect, useState } from "react";
import { Instagram, Facebook, Phone, MapPin, Clock, CalendarCheck } from "lucide-react";
import { EditableImage, DblEditable, LogoUploadChip, plainText } from "./templateEditKit.jsx";
import { useCafeTheme, OPENHOUSE_THEME, ListAdd, RemoveChip, useHeroSlides, HeroToolbar, HeroDots, hexOr } from "./CafeThemeKit.jsx";

/**
 * Openhouse Café — layout recreation of the lounge-bar site (dark slate header with
 * gold accents, serif headings, story / categories / blog / reservation / gallery /
 * location sections and a three-column footer).
 *
 *   OpenhouseSiteHeader        call button · script logo · Reservation button · centred nav · page banner
 *   OpenhouseStoryBlock        photo + "The Story" copy + quote + signature
 *   OpenhouseCategoriesBlock   Food / Drinks / Ambience cards
 *   OpenhouseBlogBlock         blog cards with "Read More…"
 *   OpenhouseReservationBlock  full-width banner with call-to-action buttons
 *   OpenhouseAboutBlock        "Quality and Tradition" + rounded photo
 *   OpenhouseChefBlock         chef bio + portrait
 *   OpenhouseBookingBlock      "Book your table now" form
 *   OpenhouseGalleryBlock      photo grid
 *   OpenhouseLocationBlock     Google map
 *   OpenhouseSiteFooter        logo, social, newsletter, contact, timing, legal links
 *
 * All copy and photos are starter placeholders — double-click any text, hover any
 * image to upload your own.
 */

const OH = {
  slate: "var(--oh-slate, #2a2e37)",
  slateDeep: "var(--oh-deep, #22252c)",
  gold: "var(--oh-gold, #d9ad62)",
  ink: "var(--oh-ink, #1f2128)",
  body: "#4a4d57",
  line: "rgba(255,255,255,.18)",
};
const HEAD_FONT = "var(--oh-head, 'Cormorant Garamond', 'Playfair Display', Georgia, serif)";
const BODY_FONT = "'Josefin Sans', 'Segoe UI', system-ui, sans-serif";
const SCRIPT_FONT = "'Mrs Saint Delafield', 'Great Vibes', 'Brush Script MT', cursive";

const U = (id, w = 1000) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=75`;
export const OH_PHOTOS = {
  interior: U("photo-1517248135467-4c7edcad34c4", 1200),
  food: U("photo-1565557623262-b51c2513a641"),
  drinks: U("photo-1514362545857-3bc16c4c7d1b"),
  ambience: U("photo-1554118811-1e0d58224f24"),
  hero: U("photo-1514933651103-005eec06c04b", 1000),
  lounge: U("photo-1521017432531-fbd92d768814"),
  pizza: U("photo-1513104890138-7c749659a591"),
  grill: U("photo-1544025162-d76694265947"),
  plate: U("photo-1546833999-b9f581a1996d"),
  tea: U("photo-1514432324607-a09d9b4aefdd"),
  chef: U("photo-1577219491135-ce391730fb2c", 900),
  banner: U("photo-1559329007-40df8a9345d8", 1600),
};

const DEFAULT_CATS = [
  { title: "Food", image: OH_PHOTOS.food },
  { title: "Drinks", image: OH_PHOTOS.drinks },
  { title: "Ambience", image: OH_PHOTOS.ambience },
];
const DEFAULT_POSTS = [
  { title: "Signature Plates You Must Try", excerpt: "A quick tour of the dishes our regulars keep coming back for, from shareable starters to slow-cooked mains.", image: OH_PHOTOS.plate },
  { title: "Cocktails, Crafted Behind the Bar", excerpt: "Meet the drinks that define our evenings, and the stories behind the garnish.", image: OH_PHOTOS.drinks },
];
const DEFAULT_GALLERY = [OH_PHOTOS.food, OH_PHOTOS.drinks, OH_PHOTOS.ambience, OH_PHOTOS.lounge, OH_PHOTOS.pizza, OH_PHOTOS.grill, OH_PHOTOS.plate, OH_PHOTOS.tea];
const DEFAULT_ADDRESS = ["C-37 C Block, 1st floor Radial", "Rd 5 Connaught Place New", "Delhi, 110001"];
const DEFAULT_HOURS = [
  { day: "Mon – Fri:", time: "11am - 1am" },
  { day: "Sat – Sun:", time: "11am - 1am" },
];
const MAP_SRC = "https://www.google.com/maps?q=Openhouse+Cafe+Connaught+Place+New+Delhi&output=embed";

/* ───────────────────────── helpers ───────────────────────── */
function useOpenhouseFonts() {
  useEffect(() => {
    if (document.getElementById("oh-fonts")) return;
    const l = document.createElement("link");
    l.id = "oh-fonts";
    l.rel = "stylesheet";
    l.href = "https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@500;600;700&family=Josefin+Sans:wght@300;400;500;600&family=Mrs+Saint+Delafield&display=swap";
    document.head.appendChild(l);
  }, []);
}

const patchList = (onUpdate, key, defaults) => (i, patch) =>
  onUpdate?.((cur) => ({ [key]: (cur[key] ?? defaults).map((it, k) => (k === i ? (typeof it === "string" ? patch : { ...it, ...patch }) : it)) }));

const addTo = (onUpdate, key, defaults, item) => onUpdate?.((cur) => ({ [key]: [...(cur[key] ?? defaults), item] }));
const removeAt = (onUpdate, key, defaults, i) => onUpdate?.((cur) => ({ [key]: (cur[key] ?? defaults).filter((_, k) => k !== i) }));
const AddRow = ({ children }) => <div className="max-w-[1100px] mx-auto mt-5 flex justify-center">{children}</div>;

const setField = (onUpdate, key) => (v) => onUpdate?.(() => ({ [key]: v }));

const Eyebrow = ({ children, onChange, previewMode, light }) => (
  <DblEditable
    tag="span"
    value={children}
    onChange={onChange}
    previewMode={previewMode}
    className="inline-block text-[11px] sm:text-[12px] uppercase tracking-[0.28em] px-3 pt-1 pb-0.5"
    style={{ color: light ? "#fff" : OH.ink, borderTop: `1px solid ${OH.gold}`, fontFamily: BODY_FONT }}
  />
);

const Heading = ({ children, onChange, previewMode, light, size = "text-[30px] sm:text-[40px]", align = "text-left", className = "" }) => (
  <DblEditable
    tag="h2"
    value={children}
    onChange={onChange}
    previewMode={previewMode}
    className={`block leading-tight font-semibold ${size} ${align} ${className}`}
    style={{ color: light ? "#fff" : OH.ink, fontFamily: HEAD_FONT }}
  />
);

const Para = ({ children, onChange, previewMode, className = "", style, light }) => (
  <DblEditable
    tag="p"
    value={children}
    onChange={onChange}
    previewMode={previewMode}
    className={`block text-[14px] sm:text-[15px] leading-[1.9] ${className}`}
    style={{ color: light ? "#fff" : OH.body, fontFamily: BODY_FONT, ...style }}
  />
);

const GoldButton = ({ children, outline, onClick, onChange, previewMode, className = "" }) => (
  <button
    type="button"
    onClick={onClick}
    className={`px-6 py-3 text-[14px] transition-opacity hover:opacity-85 ${className}`}
    style={{
      fontFamily: BODY_FONT,
      background: outline ? "transparent" : OH.gold,
      color: outline ? OH.gold : OH.ink,
      border: `1px solid ${OH.gold}`,
    }}
  >
    <DblEditable value={children} onChange={onChange} previewMode={previewMode} />
  </button>
);

const Logo = ({ headerData = {}, siteName, previewMode, onUpdateHeader, size = "text-[34px] sm:text-[44px]" }) => {
  if (headerData.ohLogo) {
    return (
      <div className="h-[44px] sm:h-[56px] w-[150px] sm:w-[190px]">
        <EditableImage src={headerData.ohLogo} alt={siteName} previewMode={previewMode} className="w-full h-full object-contain" onChange={(v) => onUpdateHeader?.({ ohLogo: v })} />
      </div>
    );
  }
  return (
    <div className="text-center leading-none text-white select-none">
      <DblEditable
        tag="div"
        value={headerData.siteName || siteName || "Openhouse"}
        previewMode={previewMode}
        onChange={(v) => onUpdateHeader?.({ siteName: v })}
        className={`${size}`}
        style={{ fontFamily: SCRIPT_FONT }}
      />
      <div className="text-[8px] tracking-[0.4em] mt-1 opacity-80" style={{ fontFamily: BODY_FONT }}>CAFE</div>
    </div>
  );
};

/* ───────────────────────── header ───────────────────────── */
export function OpenhouseSiteHeader({
  siteName = "Openhouse", pages = [], currentPageId, onSelectPage,
  previewMode, headerData = {}, onUpdateHeader,
}) {
  useOpenhouseFonts();
  useCafeTheme(OPENHOUSE_THEME, headerData);
  const navLabels = headerData.navLabels || {};
  const setNavLabel = (id, v) => onUpdateHeader?.((prev) => ({ ...prev, navLabels: { ...(prev.navLabels || {}), [id]: String(v || "").trim() } }));
  const home = pages[0];
  const current = pages.find((p) => p.id === currentPageId);
  const isHome = !current || current.id === home?.id;
  const bannerTitle = current ? (current.pageTitle || current.name) : "";
  const phone = headerData.ohPhone || "+91 9999611334";
  const reserve = pages.find((p) => /reserv|book/i.test(p.name));

  return (
    <header className="w-full sticky top-0 z-30" style={{ background: OH.slate, fontFamily: BODY_FONT }}>
      <div className="max-w-[1200px] mx-auto px-4 sm:px-8 py-4 flex items-center justify-between gap-4">
        <div className="hidden sm:flex items-center gap-2 px-4 py-2.5 text-[14px] text-white" style={{ border: `1px solid ${OH.gold}` }}>
          <Phone size={14} style={{ color: OH.gold }} />
          <span>Call -&nbsp;</span>
          <DblEditable value={phone} previewMode={previewMode} onChange={(v) => onUpdateHeader?.({ ohPhone: v })} />
        </div>
        <div className="flex flex-col items-center gap-1 mx-auto sm:mx-0">
          <div className="cursor-pointer" onClick={() => home && onSelectPage?.(home.id)}>
            <Logo headerData={headerData} siteName={siteName} previewMode={previewMode} onUpdateHeader={onUpdateHeader} />
          </div>
          <LogoUploadChip value={headerData.ohLogo} onChange={(v) => onUpdateHeader?.({ ohLogo: v })} previewMode={previewMode} />
        </div>
        <button
          type="button"
          onClick={() => reserve && onSelectPage?.(reserve.id)}
          className="hidden sm:block px-8 py-3 text-[14px] hover:opacity-90"
          style={{ background: OH.gold, color: OH.ink }}
        >
          <DblEditable value={headerData.ohReserveLabel || "Reservation"} previewMode={previewMode} onChange={(v) => onUpdateHeader?.({ ohReserveLabel: v })} />
        </button>
      </div>

      <div style={{ borderTop: `1px solid ${OH.line}`, borderBottom: `1px solid ${OH.line}` }}>
        <nav className="max-w-[1200px] mx-auto px-4 py-3 flex flex-wrap items-center justify-center gap-x-6 sm:gap-x-8 gap-y-1 text-[14px] text-white">
          {pages.map((p) => {
            const active = currentPageId != null && p.id === currentPageId;
            return (
              <span key={p.id} className="pb-0.5" style={{ borderBottom: active ? `1px solid ${OH.gold}` : "1px solid transparent" }}>
                <DblEditable value={navLabels[p.id] || p.name} onChange={(v) => setNavLabel(p.id, v)} previewMode={previewMode}
                  onClick={() => onSelectPage?.(p.id)} className="inline-block hover:opacity-75 transition-opacity" />
              </span>
            );
          })}
        </nav>
      </div>

      {!isHome && (
        <div className="py-5 text-center" style={{ background: OH.slate }}>
          <span className="inline-block px-3 pb-1 text-white text-[26px] sm:text-[32px] font-semibold" style={{ fontFamily: HEAD_FONT, borderBottom: `1px solid ${OH.gold}` }}>
            {bannerTitle}
          </span>
        </div>
      )}
    </header>
  );
}


/* ───────────────────────── hero (arch photo) ───────────────────────── */
export function OpenhouseHeroBlock({ block, onUpdate, previewMode }) {
  useOpenhouseFonts();
  const f = (k) => setField(onUpdate, k);
  const hs = useHeroSlides(block, onUpdate, previewMode, OH_PHOTOS.hero);
  const { cur } = hs;
  const textColor = hexOr(cur.color, "#ffffff");
  const teal = block.archColor || "#0b8083";
  const archR = "999px 999px 0 0";
  return (
    <section className="relative w-full" style={{ background: cur.bg || OH.slate, fontFamily: BODY_FONT }}>
      <HeroToolbar hs={hs} previewMode={previewMode} defaults={{ bg: "#2a2e37", color: "#ffffff" }} />
      <div className="max-w-[1000px] mx-auto px-4 sm:px-6 grid grid-cols-1 md:grid-cols-2 gap-10 items-center">
        <div className="py-16 md:py-20 text-left">
          <DblEditable tag="h1" value={block.title || "Welcome to Openhouse!"} previewMode={previewMode} onChange={f("title")}
            className="block font-semibold leading-[0.95] text-[44px] sm:text-[60px]" style={{ fontFamily: HEAD_FONT, color: textColor }} />
          <Para className="mt-5 max-w-[430px]" style={{ color: textColor }} previewMode={previewMode} onChange={f("text")}>
            {block.text || "Where art, music and good food come together for an evening you will remember."}
          </Para>
          <button type="button" className="mt-8 px-7 py-3 text-[14px] uppercase tracking-wide hover:opacity-85"
            style={{ border: `1px solid ${OH.gold}`, color: textColor }}
            onClick={() => { try { window.location.hash = "#reservation"; } catch { /* ignore */ } }}>
            <DblEditable value={block.cta || "BOOK A TABLE"} previewMode={previewMode} onChange={f("cta")} />
          </button>
        </div>
        <div className="relative flex justify-center md:justify-end pb-0 md:-mb-24 z-10">
          <svg className="absolute -top-6 right-0 w-[130px] h-[130px] opacity-30 hidden md:block" viewBox="0 0 100 100" fill="none" stroke={textColor} strokeWidth="1">
            <circle cx="50" cy="50" r="30" />
            <circle cx="50" cy="50" r="38" strokeDasharray="4 3.2" />
            <circle cx="50" cy="50" r="12" />
          </svg>
          <div className="relative w-[280px] sm:w-[340px]" style={{ background: teal, borderRadius: archR, padding: "18px 18px 0 18px" }}>
            <div className="aspect-[3/4] overflow-hidden" style={{ borderRadius: archR, boxShadow: "0 12px 26px rgba(0,0,0,.45)" }}>
              <EditableImage src={cur.image} alt="Welcome" previewMode={previewMode} onChange={(v) => hs.patchSlide({ image: v })} />
            </div>
          </div>
        </div>
      </div>
      <HeroDots hs={hs} />
    </section>
  );
}

/* ───────────────────────── locate / hours / reservation strip ───────────────────────── */
export function OpenhouseInfoBlock({ block, onUpdate, previewMode }) {
  useOpenhouseFonts();
  const defaults = [
    { icon: "pin", title: "Locate Us", text: "C-37 C Block, 1st floor Radial Rd 5 Connaught Place New Delhi, 110001" },
    { icon: "clock", title: "Open Hours", text: "Everyday from 11am - 1am" },
    { icon: "book", title: "Reservation", text: "+91 9999611334" },
  ];
  const items = block.items?.length ? block.items : defaults;
  const upd = patchList(onUpdate, "items", defaults);
  const Icon = { pin: MapPin, clock: Clock, book: CalendarCheck };
  return (
    <section className="w-full bg-white pt-10 md:pt-32 pb-10 px-4 sm:px-6">
      <div className="max-w-[1000px] mx-auto grid grid-cols-1 md:grid-cols-3 gap-8">
        {items.map((it, k) => {
          const I = Icon[it.icon] || MapPin;
          return (
            <div key={k} className="flex items-start gap-3">
              <span className="shrink-0 w-10 h-10 rounded-full flex items-center justify-center text-white" style={{ background: OH.slate }}><I size={18} /></span>
              <div>
                <DblEditable tag="div" value={it.title} previewMode={previewMode} onChange={(v) => upd(k, { title: v })}
                  className="block text-[22px] font-semibold leading-none" style={{ color: OH.ink, fontFamily: HEAD_FONT }} />
                <DblEditable tag="div" value={it.text} previewMode={previewMode} onChange={(v) => upd(k, { text: v })}
                  className="block mt-1 text-[13px] leading-relaxed max-w-[260px]" style={{ color: OH.ink }} />
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

/* ───────────────────────── story ───────────────────────── */
export function OpenhouseStoryBlock({ block, onUpdate, previewMode }) {
  useOpenhouseFonts();
  const f = (k) => setField(onUpdate, k);
  return (
    <section className="w-full bg-white py-12 sm:py-16 px-4 sm:px-8">
      <div className="max-w-[1100px] mx-auto grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12 items-center">
        <div className="aspect-[4/5] md:aspect-[5/6] overflow-hidden rounded-sm shadow-md">
          <EditableImage src={block.image || OH_PHOTOS.interior} alt="Our story" previewMode={previewMode} onChange={f("image")} />
        </div>
        <div>
          <Heading previewMode={previewMode} onChange={f("title")}>{block.title || "The Story"}</Heading>
          <Para className="mt-4" previewMode={previewMode} onChange={f("text")}>
            {block.text || "An eclectic lounge in the heart of the city, dressed in industrial details, quirky props and warm wood. Evenings come alive with live music, DJ sets and long conversations over good food and better drinks."}
          </Para>
          <Para className="mt-5 italic" previewMode={previewMode} onChange={f("quote")}>
            {block.quote || "“A relaxed place to eat, drink and unwind, with a different mood every night of the week.”"}
          </Para>
          <DblEditable tag="div" value={block.author || "Founder Name"} previewMode={previewMode} onChange={f("author")}
            className="block mt-5 text-[20px] font-semibold" style={{ color: OH.ink, fontFamily: HEAD_FONT }} />
          <DblEditable tag="div" value={block.signature || "Founder Name"} previewMode={previewMode} onChange={f("signature")}
            className="block mt-1 text-[52px] sm:text-[64px] leading-none" style={{ color: OH.ink, fontFamily: SCRIPT_FONT }} />
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────── food / drinks / ambience ───────────────────────── */
export function OpenhouseCategoriesBlock({ block, onUpdate, previewMode }) {
  useOpenhouseFonts();
  const cats = block.cats ?? DEFAULT_CATS;
  const upd = patchList(onUpdate, "cats", DEFAULT_CATS);
  return (
    <section className="w-full bg-white py-10 sm:py-14 px-4 sm:px-8">
      <div className="max-w-[1100px] mx-auto grid grid-cols-1 sm:grid-cols-3 gap-6">
        {cats.map((c, k) => (
          <div key={k} className="relative group/item bg-white rounded-md overflow-hidden" style={{ boxShadow: "0 6px 22px rgba(0,0,0,.10)" }}>
            <RemoveChip previewMode={previewMode} onClick={() => removeAt(onUpdate, "cats", DEFAULT_CATS, k)} />
            <div className="aspect-[4/5] overflow-hidden">
              <EditableImage src={c.image} alt={c.title} previewMode={previewMode} onChange={(v) => upd(k, { image: v })} />
            </div>
            <DblEditable tag="div" value={c.title} previewMode={previewMode} onChange={(v) => upd(k, { title: v })}
              className="block py-4 text-center text-[24px] font-semibold" style={{ color: OH.ink, fontFamily: HEAD_FONT }} />
          </div>
        ))}
      </div>
      <AddRow><ListAdd previewMode={previewMode} label="Add card" onClick={() => addTo(onUpdate, "cats", DEFAULT_CATS, { title: "New", image: OH_PHOTOS.food })} /></AddRow>
    </section>
  );
}

/* ───────────────────────── blog ───────────────────────── */
export function OpenhouseBlogBlock({ block, onUpdate, previewMode }) {
  const setLbl = (k) => (v) => onUpdate?.((c) => ({ labels: { ...(c.labels || {}), [k]: v } }));
  useOpenhouseFonts();
  const posts = block.posts ?? DEFAULT_POSTS;
  const upd = patchList(onUpdate, "posts", DEFAULT_POSTS);
  const f = (k) => setField(onUpdate, k);
  return (
    <section className="w-full bg-white py-12 sm:py-16 px-4 sm:px-8">
      <div className="max-w-[1100px] mx-auto text-center">
        <Eyebrow previewMode={previewMode} onChange={f("eyebrow")}>{block.eyebrow || "BLOG"}</Eyebrow>
        <Heading align="text-center" className="mt-2" previewMode={previewMode} onChange={f("title")}>{block.title || "Discover the World of Our Café"}</Heading>
        <Para className="mt-3 max-w-[560px] mx-auto" previewMode={previewMode} onChange={f("subtitle")}>
          {block.subtitle || "Our blog is your guide to everything happening at the café, from chef specials to the little secrets behind our favourite dishes."}
        </Para>
      </div>
      <div className="max-w-[1100px] mx-auto mt-10 grid grid-cols-1 md:grid-cols-2 gap-6">
        {posts.map((p, k) => (
          <article key={k} className="relative group/item bg-white text-left" style={{ border: "1px solid #c9c9c9" }}>
            <RemoveChip previewMode={previewMode} onClick={() => removeAt(onUpdate, "posts", DEFAULT_POSTS, k)} />
            <div className="aspect-[16/10] overflow-hidden">
              <EditableImage src={p.image} alt={p.title} previewMode={previewMode} onChange={(v) => upd(k, { image: v })} />
            </div>
            <div className="p-5">
              <DblEditable tag="h3" value={p.title} previewMode={previewMode} onChange={(v) => upd(k, { title: v })}
                className="block text-[22px] font-semibold" style={{ color: OH.ink, fontFamily: HEAD_FONT }} />
              <Para className="mt-2" previewMode={previewMode} onChange={(v) => upd(k, { excerpt: v })}>{p.excerpt}</Para>
              <span className="inline-block mt-4 text-[14px] underline-offset-4 hover:underline cursor-pointer" style={{ color: OH.ink, fontFamily: BODY_FONT }}><DblEditable value={block.labels?.more ?? "Read More…"} previewMode={previewMode} onChange={setLbl("more")} /></span>
            </div>
          </article>
        ))}
      </div>
      <AddRow><ListAdd previewMode={previewMode} label="Add blog post" onClick={() => addTo(onUpdate, "posts", DEFAULT_POSTS, { title: "New post title", excerpt: "Write a short teaser here.", image: OH_PHOTOS.food })} /></AddRow>
    </section>
  );
}

/* ───────────────────────── reservation banner ───────────────────────── */
export function OpenhouseReservationBlock({ block, onUpdate, previewMode }) {
  useOpenhouseFonts();
  const f = (k) => setField(onUpdate, k);
  const goTo = (hash) => () => { try { window.location.hash = hash; } catch { /* ignore */ } };
  return (
    <section className="relative w-full overflow-hidden" style={{ minHeight: 360 }}>
      <div className="absolute inset-0">
        <EditableImage src={block.image || OH_PHOTOS.banner} alt="Reservation" previewMode={previewMode} onChange={f("image")} />
      </div>
      <div className="absolute inset-0 pointer-events-none" style={{ background: "linear-gradient(90deg, rgba(20,22,28,.82) 0%, rgba(20,22,28,.55) 55%, rgba(20,22,28,.25) 100%)" }} />
      <div className="relative z-10 max-w-[1100px] mx-auto px-4 sm:px-8 py-14 sm:py-20 pointer-events-none">
        <div className="max-w-[520px] pointer-events-auto">
          <Eyebrow light previewMode={previewMode} onChange={f("eyebrow")}>{block.eyebrow || "RESERVATION"}</Eyebrow>
          <Heading light className="mt-4" size="text-[34px] sm:text-[50px]" previewMode={previewMode} onChange={f("title")}>
            {block.title || "Secure your spot in the lap of luxury!"}
          </Heading>
          <Para light className="mt-4" previewMode={previewMode} onChange={f("text")}>
            {block.text || "Reserve your table today and let us take care of the rest."}
          </Para>
          <div className="mt-6 flex flex-wrap items-center gap-4">
            <GoldButton outline previewMode={previewMode} onChange={f("cta1")} onClick={goTo("#reservation")}>{block.cta1 || "Book a Table"}</GoldButton>
            <DblEditable value={block.cta2 || "Get in touch"} previewMode={previewMode} onChange={f("cta2")}
              className="text-[15px] px-2 py-3" style={{ fontFamily: BODY_FONT, color: "#ffffff" }} onClick={goTo("#contact")} />
          </div>
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────── about ───────────────────────── */
export function OpenhouseAboutBlock({ block, onUpdate, previewMode }) {
  useOpenhouseFonts();
  const f = (k) => setField(onUpdate, k);
  return (
    <section className="w-full bg-white py-12 sm:py-16 px-4 sm:px-8">
      <div className="max-w-[1100px] mx-auto grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12 items-center">
        <div>
          <Eyebrow previewMode={previewMode} onChange={f("eyebrow")}>{block.eyebrow || "ABOUT US"}</Eyebrow>
          <Heading className="mt-3" previewMode={previewMode} onChange={f("title")}>{block.title || "Quality and Tradition"}</Heading>
          <Para className="mt-4" previewMode={previewMode} onChange={f("text")}>
            {block.text || "Tucked into the inner circle, our lounge pairs dim lights, dark wood and leather seating with a menu that moves comfortably between comfort food and bolder plates. Live sessions and themed nights keep the evenings lively."}
          </Para>
          <Para className="mt-3" previewMode={previewMode} onChange={f("text2")}>
            {block.text2 || "Come for a quiet lunch, a birthday dinner or a night out with friends — there is always a corner that fits."}
          </Para>
        </div>
        <div className="aspect-[4/5] overflow-hidden" style={{ borderTopRightRadius: 120, borderBottomLeftRadius: 8 }}>
          <EditableImage src={block.image || OH_PHOTOS.lounge} alt="About us" previewMode={previewMode} onChange={f("image")} />
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────── chef ───────────────────────── */
export function OpenhouseChefBlock({ block, onUpdate, previewMode }) {
  useOpenhouseFonts();
  const f = (k) => setField(onUpdate, k);
  return (
    <section className="w-full py-12 sm:py-16 px-4 sm:px-8" style={{ background: "#f7f5f1" }}>
      <div className="max-w-[1100px] mx-auto grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12 items-center">
        <div>
          <Eyebrow previewMode={previewMode} onChange={f("eyebrow")}>{block.eyebrow || "OUR CHEF"}</Eyebrow>
          <Heading className="mt-3" previewMode={previewMode} onChange={f("title")}>{block.title || "Meet the Chef"}</Heading>
          <Para className="mt-4" previewMode={previewMode} onChange={f("text")}>
            {block.text || "Add your head chef's story here: where they trained, the kitchens they have worked in and the philosophy behind the menu. Double-click this text to replace it."}
          </Para>
        </div>
        <div className="aspect-[4/5] overflow-hidden shadow-md">
          <EditableImage src={block.image || OH_PHOTOS.chef} alt="Chef" previewMode={previewMode} onChange={f("image")} />
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────── booking form ───────────────────────── */
export function OpenhouseBookingBlock({ block, onUpdate, previewMode }) {
  useOpenhouseFonts();
  const f = (k) => setField(onUpdate, k);
  const [sent, setSent] = useState(false);
  const input = "w-full px-3 py-2.5 text-[14px] bg-white outline-none focus:border-[#d9ad62]";
  const box = { border: "1px solid #9a9a9a", fontFamily: BODY_FONT, color: OH.ink };
  return (
    <section id="reservation" className="w-full bg-white py-12 sm:py-16 px-4 sm:px-8">
      <div className="max-w-[1100px] mx-auto grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12 items-start">
        <div>
          <Eyebrow previewMode={previewMode} onChange={f("eyebrow")}>{block.eyebrow || "RESERVATION"}</Eyebrow>
          <Heading className="mt-3" previewMode={previewMode} onChange={f("title")}>{block.title || "Book your table now"}</Heading>
          <Para className="mt-3" previewMode={previewMode} onChange={f("text")}>
            {block.text || "Don't wait — book your table and let the evening begin."}
          </Para>
          {sent ? (
            <p className="mt-6 text-[15px]" style={{ color: OH.ink, fontFamily: BODY_FONT }}>Thank you! We have received your request and will confirm shortly.</p>
          ) : (
            <div className="mt-6 grid grid-cols-2 gap-3">
              <input className={input} style={box} placeholder="Name" />
              <input className={input} style={box} placeholder="Email" type="email" />
              <input className={input} style={box} placeholder="Phone" type="tel" />
              <input className={input} style={box} placeholder="Guests" type="number" min="1" />
              <input className={input} style={box} type="date" />
              <input className={input} style={box} type="time" />
              <textarea className={`${input} col-span-2`} style={box} rows={3} placeholder="Message" />
              <div className="col-span-2">
                <GoldButton previewMode={previewMode} onChange={f("submit")} onClick={() => previewMode && setSent(true)}>{block.submit || "Book a Table"}</GoldButton>
              </div>
            </div>
          )}
        </div>
        <div className="aspect-[4/5] overflow-hidden">
          <EditableImage src={block.image || OH_PHOTOS.ambience} alt="Reservation" previewMode={previewMode} onChange={f("image")} />
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────── gallery ───────────────────────── */
export function OpenhouseGalleryBlock({ block, onUpdate, previewMode }) {
  useOpenhouseFonts();
  const images = block.images ?? DEFAULT_GALLERY;
  const f = (k) => setField(onUpdate, k);
  const setImg = (i, v) => onUpdate?.((cur) => ({ images: (cur.images ?? DEFAULT_GALLERY).map((x, k) => (k === i ? v : x)) }));
  return (
    <section className="w-full bg-white py-12 sm:py-16 px-4 sm:px-8">
      <div className="max-w-[1100px] mx-auto text-center">
        <Eyebrow previewMode={previewMode} onChange={f("eyebrow")}>{block.eyebrow || "GALLERY"}</Eyebrow>
        <Heading align="text-center" className="mt-2 uppercase tracking-wide" previewMode={previewMode} onChange={f("title")}>{block.title || "GALLERY"}</Heading>
      </div>
      <div className="max-w-[1100px] mx-auto mt-8 grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
        {images.map((src, k) => (
          <div key={k} className="relative group/item aspect-square overflow-hidden rounded-sm" style={{ boxShadow: "0 4px 14px rgba(0,0,0,.10)" }}>
            <RemoveChip previewMode={previewMode} onClick={() => removeAt(onUpdate, "images", DEFAULT_GALLERY, k)} />
            <EditableImage src={src} alt={`Gallery ${k + 1}`} previewMode={previewMode} onChange={(v) => setImg(k, v)} />
          </div>
        ))}
      </div>
      <AddRow><ListAdd previewMode={previewMode} label="Add photo" onClick={() => addTo(onUpdate, "images", DEFAULT_GALLERY, OH_PHOTOS.food)} /></AddRow>
    </section>
  );
}

/* ───────────────────────── location ───────────────────────── */
export function OpenhouseLocationBlock({ block, onUpdate, previewMode }) {
  useOpenhouseFonts();
  const f = (k) => setField(onUpdate, k);
  return (
    <section id="contact" className="w-full bg-white pt-12 sm:pt-16">
      <div className="max-w-[1100px] mx-auto px-4 text-center">
        <Eyebrow previewMode={previewMode} onChange={f("eyebrow")}>{block.eyebrow || "LOCATION"}</Eyebrow>
        <Heading align="text-center" className="mt-2 uppercase tracking-wide" previewMode={previewMode} onChange={f("title")}>{block.title || "LOCATION"}</Heading>
      </div>
      <div className="mt-8 w-full h-[320px] sm:h-[400px]">
        <iframe
          title="Map"
          src={block.mapSrc || MAP_SRC}
          className="w-full h-full border-0"
          style={{ pointerEvents: previewMode ? "auto" : "none" }}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
        />
      </div>
    </section>
  );
}

/* ───────────────────────── footer ───────────────────────── */
export function OpenhouseSiteFooter({ siteName = "Openhouse", previewMode, headerData = {}, onUpdateHeader }) {
  useOpenhouseFonts();
  const [email, setEmail] = useState("");
  const [done, setDone] = useState(false);
  const ed = (key, def, className, style, tag = "span") => (
    <DblEditable tag={tag} value={headerData[key] || def} previewMode={previewMode} onChange={(v) => onUpdateHeader?.({ [key]: v })} className={className} style={style} />
  );
  const address = headerData.ohAddress?.length ? headerData.ohAddress : DEFAULT_ADDRESS;
  const hours = headerData.ohHours?.length ? headerData.ohHours : DEFAULT_HOURS;
  const label = "inline-block text-[12px] uppercase tracking-[0.28em] text-white px-3 pt-1 pb-0.5";
  return (
    <footer className="w-full text-white" style={{ background: OH.slate, fontFamily: BODY_FONT }}>
      <div className="max-w-[1100px] mx-auto px-4 sm:px-8 pt-10 pb-6 grid grid-cols-1 md:grid-cols-[1fr_1.6fr_1fr] gap-10 items-start">
        <div>
          <span className={label} style={{ borderTop: `1px solid ${OH.gold}` }}>CONTACT</span>
          <div className="mt-5 text-[13px] leading-[1.9]">
            {address.map((l, k) => (
              <DblEditable key={k} tag="div" value={l} previewMode={previewMode}
                onChange={(v) => onUpdateHeader?.({ ohAddress: address.map((x, i) => (i === k ? v : x)) })} />
            ))}
            <div>
              <span style={{ color: OH.gold }}>Call - </span>
              {ed("ohPhone", "+91 9999611334")}
            </div>
          </div>
        </div>

        <div className="text-center">
          <div className="flex items-start justify-center gap-10">
            <div className="flex-1 flex justify-end">
              <Logo headerData={headerData} siteName={siteName} previewMode={previewMode} onUpdateHeader={onUpdateHeader} size="text-[38px]" />
            </div>
            <div className="flex-1 flex items-center justify-start gap-3 pt-2">
              <SocialIcon platform="instagram" size={20} fallback={headerData.ohInstagram} headerData={headerData} onUpdateHeader={onUpdateHeader} previewMode={previewMode} />
              <SocialIcon platform="facebook" size={20} fallback={headerData.ohFacebook} headerData={headerData} onUpdateHeader={onUpdateHeader} previewMode={previewMode} />
            </div>
          </div>
          <div className="mt-4 text-[13px] leading-relaxed">
            {ed("ohMailTitle", "Join our mailing list for updates,", "block", undefined, "div")}
            {ed("ohMailSub", "Get news & offers events.", "block", undefined, "div")}
          </div>
          {done ? (
            <p className="mt-4 text-[13px]" style={{ color: OH.gold }}>Thanks for subscribing!</p>
          ) : (
            <div className="mt-4 flex max-w-[420px] mx-auto">
              <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Enter Your Email" type="email"
                className="flex-1 min-w-0 px-3 py-2.5 text-[13px] text-white placeholder-white/80 outline-none"
                style={{ background: OH.slateDeep, border: "1px solid rgba(255,255,255,.25)" }} />
              <button type="button" onClick={() => previewMode && email.includes("@") && setDone(true)}
                className="px-5 py-2.5 text-[14px] bg-white" style={{ color: OH.ink }}>Subscribe</button>
            </div>
          )}
        </div>

        <div className="md:text-left">
          <span className={label} style={{ borderTop: `1px solid ${OH.gold}` }}>TIMING</span>
          <div className="mt-5 text-[13px] leading-[2]">
            {hours.map((h, k) => (
              <div key={k}>
                <span style={{ color: OH.gold }}>
                  <DblEditable value={h.day} previewMode={previewMode}
                    onChange={(v) => onUpdateHeader?.({ ohHours: hours.map((x, i) => (i === k ? { ...x, day: v } : x)) })} />
                </span>{" "}
                <DblEditable value={h.time} previewMode={previewMode}
                  onChange={(v) => onUpdateHeader?.({ ohHours: hours.map((x, i) => (i === k ? { ...x, time: v } : x)) })} />
              </div>
            ))}
          </div>
        </div>
      </div>

      <div style={{ borderTop: `1px solid ${OH.line}` }}>
        <div className="max-w-[1100px] mx-auto px-4 sm:px-8 py-5 flex flex-wrap items-center justify-between gap-3 text-[13px]">
          {ed("ohCopy", `Copyright © ${new Date().getFullYear()} ${plainText(headerData.siteName || siteName)}-Cafe | All Rights Reserved`)}
          <span className="flex gap-5">
            {ed("ohTerms", "Terms & Conditions")}
            {ed("ohPrivacy", "Privacy Policy")}
          </span>
        </div>
      </div>
    </footer>
  );
}