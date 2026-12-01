import { SocialIcon, fixSocialUrl, SOCIAL_PLATFORMS } from "./SocialLinksKit.jsx";
import React, { useEffect, useState } from "react";
import { Facebook, Instagram, X, ChevronRight, Utensils, Bus, Users, Sun } from "lucide-react";
import { EditableImage, DblEditable, LogoUploadChip, plainText } from "./templateEditKit.jsx";
import { useCafeTheme, ATELIER_THEME, ListAdd, RemoveChip, useHeroSlides, HeroToolbar, HeroDots, hexOr } from "./CafeThemeKit.jsx";

/**
 * Atelier — layout recreation of a minimalist tasting-menu restaurant site:
 * dismissible black notice bar, airy white header (logo mark left, serif nav + RESERVE +
 * social icons right), full-bleed hero with two grey reservation buttons, centred serif
 * intro, feature photos with an overlapping grey label box, masonry gallery, mailing list,
 * and About / Careers / Gift Cards pages (group showcase, departments, benefits, gift-card form).
 *
 * Branding is generic; all copy and photos are placeholders you can edit.
 */

const AT = {
  btn: "var(--at-btn, #a9a9a9)",
  ink: "var(--at-ink, #151515)",
  soft: "var(--at-soft, #e4e4e6)",
  dark: "var(--at-dark, #000000)",
  mid: "var(--at-mid, #5f5f5f)",
  body: "#333333",
};
const SERIF = "var(--at-head, 'Cormorant Garamond', Georgia, serif)";
const SANS = "'Montserrat', 'Segoe UI', system-ui, sans-serif";

const U = (id, w = 1000) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=75`;
export const AT_PHOTOS = {
  hero: U("photo-1414235077428-338989a2e8c0", 1800),
  room: U("photo-1559339352-11d035aa65de", 1200),
  room2: U("photo-1517248135467-4c7edcad34c4", 1200),
  salon: U("photo-1550966871-3ed3cdb5ed0c", 1200),
  plate1: U("photo-1546069901-ba9599a7e63c", 800),
  plate2: U("photo-1565557623262-b51c2513a641", 800),
  plate3: U("photo-1551024601-bec78aea704b", 800),
  plate4: U("photo-1504674900247-0877df9cc836", 800),
  plate5: U("photo-1476224203421-9ac39bcb3327", 800),
  plate6: U("photo-1540189549336-e6e99c3679fe", 800),
  chef: U("photo-1577219491135-ce391730fb2c", 800),
  kitchen: U("photo-1556910103-1c02745aae4d", 800),
  service: U("photo-1544148103-0773bf10d330", 800),
  cellar: U("photo-1510812431401-41d2bd2722f3", 800),
  smoke: U("photo-1555939594-58d7cb561ad1", 1800),
};

const GALLERY = [AT_PHOTOS.plate1, AT_PHOTOS.plate2, AT_PHOTOS.plate4, AT_PHOTOS.plate3, AT_PHOTOS.plate5, AT_PHOTOS.plate6, AT_PHOTOS.room, AT_PHOTOS.salon];
const DEPTS = [
  { title: "Business Team", image: AT_PHOTOS.cellar },
  { title: "Culinary", image: AT_PHOTOS.kitchen },
  { title: "Dining Services", image: AT_PHOTOS.service },
];
const BENEFITS = [
  { icon: "bus", text: "Transit benefits" },
  { icon: "meal", text: "Daily staff meals" },
  { icon: "team", text: "Diversity & inclusion program" },
  { icon: "sun", text: "Paid time off" },
];
const BRANDS = ["ATELIER", "Second Room", "The Garden", "The Office"];

function useAtelierFonts() {
  useEffect(() => {
    if (document.getElementById("at-fonts")) return;
    const l = document.createElement("link");
    l.id = "at-fonts";
    l.rel = "stylesheet";
    l.href = "https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@400;500;600&family=Montserrat:wght@300;400;500;600&display=swap";
    document.head.appendChild(l);
  }, []);
}

const addTo = (onUpdate, key, defaults, item) => onUpdate?.((cur) => ({ [key]: [...(cur[key] ?? defaults), item] }));
const removeAt = (onUpdate, key, defaults, i) => onUpdate?.((cur) => ({ [key]: (cur[key] ?? defaults).filter((_, k) => k !== i) }));
const patchList = (onUpdate, key, defaults) => (i, patch) =>
  onUpdate?.((cur) => ({ [key]: (cur[key] ?? defaults).map((it, k) => (k === i ? { ...it, ...patch } : it)) }));
const setField = (onUpdate, key) => (v) => onUpdate?.(() => ({ [key]: v }));
const AddRow = ({ children }) => <div className="max-w-[1000px] mx-auto mt-5 flex justify-center">{children}</div>;

const Title = ({ children, onChange, previewMode, light, sans, className = "" }) => (
  <DblEditable tag="h2" value={children} previewMode={previewMode} onChange={onChange}
    className={`block text-center text-[30px] sm:text-[38px] leading-tight ${className}`}
    style={{ fontFamily: sans ? SANS : SERIF, fontWeight: sans ? 400 : 500, color: light ? "#fff" : AT.ink }} />
);
const Para = ({ children, onChange, previewMode, light, sans, className = "" }) => (
  <DblEditable tag="p" value={children} previewMode={previewMode} onChange={onChange}
    className={`block ${sans ? "text-[14px] leading-[1.8]" : "text-[16px] leading-[1.85]"} ${className}`}
    style={{ fontFamily: sans ? SANS : SERIF, color: light ? "#f1f1f1" : AT.body }} />
);
const GreyBtn = ({ children, onChange, previewMode, className = "" }) => (
  <span className={`inline-block px-6 py-3 text-[13px] cursor-pointer hover:opacity-90 ${className}`} style={{ background: AT.btn, color: "#fff", fontFamily: SERIF }}>
    <DblEditable value={children} previewMode={previewMode} onChange={onChange} />
  </span>
);

/* ───────────────────────── header ───────────────────────── */
export function AtelierSiteHeader({ siteName = "Atelier", pages = [], currentPageId, onSelectPage, previewMode, headerData = {}, onUpdateHeader }) {
  useAtelierFonts();
  useCafeTheme(ATELIER_THEME, headerData);
  const [closed, setClosed] = useState(false);
  const [menu, setMenu] = useState(false);
  const navLabels = headerData.navLabels || {};
  const setNavLabel = (id, v) => onUpdateHeader?.((prev) => ({ ...prev, navLabels: { ...(prev.navLabels || {}), [id]: String(v || "").trim() } }));
  const home = pages[0];
  const showBar = !closed && headerData.atBar !== "off";
  return (
    <header className="w-full sticky top-0 z-30 bg-white" style={{ fontFamily: SERIF }}>
      {showBar && (
        <div className="relative text-white text-center px-8 py-3 text-[12.5px] leading-relaxed" style={{ background: AT.dark }}>
          <DblEditable tag="div" value={headerData.atBarTitle || "We are moving to a new reservation system. For reservations…"} previewMode={previewMode} onChange={(v) => onUpdateHeader?.({ atBarTitle: v })} />
          <DblEditable tag="div" value={headerData.atBarLine1 || "On or after Nov. 1, visit our booking partner"} previewMode={previewMode} onChange={(v) => onUpdateHeader?.({ atBarLine1: v })} className="block mt-1" />
          <DblEditable tag="div" value={headerData.atBarLine2 || "Up through Oct. 31, visit our current system"} previewMode={previewMode} onChange={(v) => onUpdateHeader?.({ atBarLine2: v })} className="block" />
          <button type="button" onClick={() => setClosed(true)} className="absolute top-2 right-3 opacity-80 hover:opacity-100" aria-label="Close"><X size={14} /></button>
        </div>
      )}
      <div className="max-w-[1250px] mx-auto px-5 sm:px-8 h-[70px] flex items-center justify-between gap-4">
        <div className="flex items-center gap-2 shrink-0">
        <div className="cursor-pointer" onClick={() => home && onSelectPage?.(home.id)}>
          {headerData.atLogo ? (
            <div className="h-[40px] w-[110px]"><EditableImage src={headerData.atLogo} alt={siteName} previewMode={previewMode} className="w-full h-full object-contain object-left" onChange={(v) => onUpdateHeader?.({ atLogo: v })} /></div>
          ) : (
            <div className="flex items-center gap-2" style={{ color: "#8a8a8a" }}>
              <svg width="34" height="34" viewBox="0 0 34 34" fill="currentColor"><path d="M6 28C6 14 14 6 28 5c-6 4-9 10-9 17l-3 6c-3 1-7 1-10 0z" /></svg>
              <DblEditable value={headerData.siteName || siteName} previewMode={previewMode} onChange={(v) => onUpdateHeader?.({ siteName: v })} className="text-[22px] hidden sm:inline" />
            </div>
          )}
        </div>
        <LogoUploadChip value={headerData.atLogo} onChange={(v) => onUpdateHeader?.({ atLogo: v })} previewMode={previewMode} />
        </div>
        <nav className="flex items-center gap-3 sm:gap-6 text-[15px] min-w-0 overflow-x-auto no-scrollbar py-1" style={{ color: AT.ink }}>
          {pages.map((p) => {
            const active = currentPageId != null && p.id === currentPageId;
            return (
              <DblEditable key={p.id} value={navLabels[p.id] || p.name} previewMode={previewMode} onChange={(v) => setNavLabel(p.id, v)}
                onClick={() => onSelectPage?.(p.id)} className="hover:opacity-60 shrink-0 whitespace-nowrap" style={{ borderBottom: active ? `1px solid ${AT.ink}` : "1px solid transparent" }} />
            );
          })}
          <div className="relative shrink-0">
            <button type="button" onClick={() => setMenu(!menu)} className="uppercase hover:opacity-60 whitespace-nowrap">
              <DblEditable value={headerData.atReserve || "RESERVE"} previewMode={previewMode} onChange={(v) => onUpdateHeader?.({ atReserve: v })} />
            </button>
            {menu && (
              <div className="absolute right-0 top-8 bg-white shadow-md px-4 py-2 text-[14px] whitespace-nowrap text-right" style={{ border: "1px solid #ddd" }}>
                <DblEditable tag="div" value={headerData.atRes1 || "Booking system one (through Oct. 31)"} previewMode={previewMode} onChange={(v) => onUpdateHeader?.({ atRes1: v })} />
                <DblEditable tag="div" value={headerData.atRes2 || "Booking system two (from Nov. 1st)"} previewMode={previewMode} onChange={(v) => onUpdateHeader?.({ atRes2: v })} />
              </div>
            )}
          </div>
          <SocialIcon platform="facebook" size={15} headerData={headerData} onUpdateHeader={onUpdateHeader} previewMode={previewMode} /><SocialIcon platform="instagram" size={15} headerData={headerData} onUpdateHeader={onUpdateHeader} previewMode={previewMode} />
        </nav>
      </div>
    </header>
  );
}

/* ───────────────────────── hero ───────────────────────── */
export function AtelierHeroBlock({ block, onUpdate, previewMode }) {
  useAtelierFonts();
  const f = (k) => setField(onUpdate, k);
  const banner = block.size === "banner";
  const hs = useHeroSlides(block, onUpdate, previewMode, banner ? AT_PHOTOS.smoke : AT_PHOTOS.hero);
  const { cur } = hs;
  const textColor = hexOr(cur.color, "#ffffff");
  return (
    <section className="relative w-full overflow-hidden" style={{ height: banner ? 380 : 520, background: cur.bg || AT.dark }}>
      <div className="absolute inset-0"><EditableImage src={cur.image} alt="Hero" previewMode={previewMode} onChange={(v) => hs.patchSlide({ image: v })} /></div>
      <div className="absolute inset-0 pointer-events-none" style={cur.bg ? { background: cur.bg, opacity: 0.4 } : { background: banner ? "rgba(0,0,0,.35)" : "linear-gradient(90deg, rgba(0,0,0,.25), rgba(0,0,0,0))" }} />
      <HeroToolbar hs={hs} previewMode={previewMode} />
      <div className={`relative z-10 h-full max-w-[1100px] mx-auto px-6 sm:px-10 pt-12 flex flex-col justify-center ${banner ? "items-center text-center" : "items-start"}`}>
        <DblEditable tag="h1" value={block.title || (banner ? "The Beginning of a New Train of Thought" : "Atelier")} previewMode={previewMode} onChange={f("title")}
          className="block text-[40px] sm:text-[58px] leading-tight" style={{ fontFamily: SERIF, color: textColor, textShadow: "0 2px 14px rgba(0,0,0,.45)" }} />
        {!banner && (
          <div className="mt-6 flex flex-col gap-4 items-start">
            <GreyBtn previewMode={previewMode} onChange={f("btn1")}>{block.btn1 || "Reserve through October"}</GreyBtn>
            <GreyBtn previewMode={previewMode} onChange={f("btn2")}>{block.btn2 || "Reserve from November"}</GreyBtn>
          </div>
        )}
      </div>
      <HeroDots hs={hs} />
    </section>
  );
}

/* ───────────────────────── intro ───────────────────────── */
export function AtelierIntroBlock({ block, onUpdate, previewMode }) {
  useAtelierFonts();
  const f = (k) => setField(onUpdate, k);
  return (
    <section className="w-full bg-white py-12 sm:py-16 px-5">
      <div className="max-w-[860px] mx-auto text-center">
        <Title previewMode={previewMode} onChange={f("title")}>{block.title || "Dining At Atelier"}</Title>
        <Para className="mt-6" previewMode={previewMode} onChange={f("text")}>
          {block.text || "Introduce the restaurant here: its approach to cooking, the awards it has earned and the people behind it. Double-click this paragraph to replace it with your own words."}
        </Para>
        <Para className="mt-4" previewMode={previewMode} onChange={f("text2")}>
          {block.text2 || "Every night the team offers three distinct experiences: the Kitchen Table, the Gallery and the Salon."}
        </Para>
      </div>
    </section>
  );
}

/* ───────────────────────── feature (image + overlapping label) ───────────────────────── */
export function AtelierFeatureBlock({ block, onUpdate, previewMode }) {
  useAtelierFonts();
  const f = (k) => setField(onUpdate, k);
  const flip = !!block.flip;
  return (
    <section className="w-full bg-white py-8 px-5">
      <div className="relative max-w-[1000px] mx-auto">
        <div className={`${flip ? "mr-0 sm:mr-[18%]" : "ml-0 sm:ml-[18%]"} aspect-[16/10] overflow-hidden`}>
          <EditableImage src={block.image || AT_PHOTOS.room} alt={block.title || "Feature"} previewMode={previewMode} onChange={f("image")} />
        </div>
        <div className={`${flip ? "sm:right-0" : "sm:left-0"} sm:absolute sm:top-1/2 sm:-translate-y-1/2 mt-3 sm:mt-0 px-8 py-8 text-center sm:w-[30%]`} style={{ background: AT.soft }}>
          <DblEditable tag="div" value={block.title || "The Gallery"} previewMode={previewMode} onChange={f("title")} className="block text-[26px] sm:text-[30px]" style={{ fontFamily: SERIF, color: AT.ink }} />
          {block.text !== "" && <Para className="mt-2 text-[14px]" previewMode={previewMode} onChange={f("text")}>{block.text ?? "Add a short description of this experience."}</Para>}
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────── masonry gallery ───────────────────────── */
export function AtelierGalleryBlock({ block, onUpdate, previewMode }) {
  useAtelierFonts();
  const images = block.images ?? GALLERY;
  const setImg = (i, v) => onUpdate?.((cur) => ({ images: (cur.images ?? GALLERY).map((x, k) => (k === i ? v : x)) }));
  const spans = ["row-span-2", "", "row-span-3", "row-span-2", "", "row-span-2", "", "row-span-2"];
  return (
    <section className="w-full py-12 px-4" style={{ background: AT.soft }}>
      <div className="max-w-[880px] mx-auto grid grid-cols-2 sm:grid-cols-3 auto-rows-[110px] sm:auto-rows-[130px] gap-3">
        {images.map((src, k) => (
          <div key={k} className={`relative group/item overflow-hidden ${spans[k % spans.length]}`}>
            <RemoveChip previewMode={previewMode} onClick={() => removeAt(onUpdate, "images", GALLERY, k)} />
            <EditableImage src={src} alt={`Gallery ${k + 1}`} previewMode={previewMode} onChange={(v) => setImg(k, v)} />
          </div>
        ))}
      </div>
      <AddRow><ListAdd previewMode={previewMode} label="Add photo" onClick={() => addTo(onUpdate, "images", GALLERY, AT_PHOTOS.plate1)} /></AddRow>
    </section>
  );
}

/* ───────────────────────── mailing list ───────────────────────── */
export function AtelierMailingBlock({ block, onUpdate, previewMode }) {
  useAtelierFonts();
  const f = (k) => setField(onUpdate, k);
  const [email, setEmail] = useState("");
  const [done, setDone] = useState(false);
  return (
    <section className="w-full py-12 sm:py-16 px-5" style={{ background: AT.soft }}>
      <div className="max-w-[640px] mx-auto text-center">
        <Title previewMode={previewMode} onChange={f("title")}>{block.title || "Mailing List"}</Title>
        <Para className="mt-4" previewMode={previewMode} onChange={f("text")}>{block.text || "Join our mailing list to learn about ticket releases and special events."}</Para>
        {done ? (
          <p className="mt-6" style={{ fontFamily: SERIF }}>Thank you for subscribing.</p>
        ) : (
          <div className="mt-6 flex max-w-[420px] mx-auto">
            <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email address" type="email"
              className="flex-1 min-w-0 px-3 py-2.5 bg-white outline-none text-[14px]" style={{ fontFamily: SANS, border: "1px solid #cfcfcf" }} />
            <button type="button" onClick={() => previewMode && email.includes("@") && setDone(true)} className="px-5 text-[13px] text-white" style={{ background: AT.btn, fontFamily: SERIF }}>
              <DblEditable value={block.cta || "Sign up"} previewMode={previewMode} onChange={f("cta")} />
            </button>
          </div>
        )}
      </div>
    </section>
  );
}

/* ───────────────────────── group showcase (black) ───────────────────────── */
export function AtelierGroupBlock({ block, onUpdate, previewMode }) {
  useAtelierFonts();
  const brands = block.brands ?? BRANDS;
  const upd = (i, v) => onUpdate?.((cur) => ({ brands: (cur.brands ?? BRANDS).map((b, k) => (k === i ? v : b)) }));
  return (
    <section className="w-full py-16 px-5 text-white" style={{ background: AT.dark }}>
      <div className="max-w-[760px] mx-auto grid grid-cols-2 gap-x-10 gap-y-8 items-center justify-items-center">
        {brands.map((b, k) => (
          <div key={k} className="relative group/item px-5 py-3 text-[24px] sm:text-[30px] tracking-wide" style={{ fontFamily: SERIF, border: k % 2 ? "1px solid rgba(255,255,255,.7)" : "none", color: "#ffffff" }}>
            <RemoveChip previewMode={previewMode} onClick={() => removeAt(onUpdate, "brands", BRANDS, k)} />
            <DblEditable value={b} previewMode={previewMode} onChange={(v) => upd(k, v)} />
          </div>
        ))}
      </div>
      <AddRow><ListAdd previewMode={previewMode} label="Add venue" onClick={() => addTo(onUpdate, "brands", BRANDS, "New Venue")} /></AddRow>
      <Para light className="mt-10 max-w-[520px] mx-auto text-center" previewMode={previewMode} onChange={setField(onUpdate, "quote")}>
        {block.quote || "“Add the group's philosophy here — what the team stands for and how it approaches hospitality.”"}
      </Para>
    </section>
  );
}

/* ───────────────────────── about the group (grey) ───────────────────────── */
export function AtelierAboutBlock({ block, onUpdate, previewMode }) {
  useAtelierFonts();
  const f = (k) => setField(onUpdate, k);
  return (
    <section className="w-full py-14 sm:py-20 px-5" style={{ background: AT.mid }}>
      <div className="max-w-[520px] mx-auto">
        <Title light sans previewMode={previewMode} onChange={f("title")}>{block.title || "About The Group"}</Title>
        <Para light sans className="mt-8" previewMode={previewMode} onChange={f("text")}>
          {block.text || "Tell the story of the group: the venues it runs, projects it has produced and what it has learned along the way."}
        </Para>
        <Para light sans className="mt-5" previewMode={previewMode} onChange={f("text2")}>
          {block.text2 || "Summarise your guiding idea in a sentence or two, and mention the size of the team."}
        </Para>
      </div>
    </section>
  );
}

/* ───────────────────────── departments + job openings ───────────────────────── */
export function AtelierDepartmentsBlock({ block, onUpdate, previewMode }) {
  useAtelierFonts();
  const items = block.items ?? DEPTS;
  const upd = patchList(onUpdate, "items", DEPTS);
  return (
    <section className="w-full bg-white py-12 px-5">
      <div className="max-w-[980px] mx-auto grid grid-cols-1 sm:grid-cols-3 gap-5">
        {items.map((d, k) => (
          <div key={k} className="relative group/item aspect-[4/3] overflow-hidden rounded-md">
            <RemoveChip previewMode={previewMode} onClick={() => removeAt(onUpdate, "items", DEPTS, k)} />
            <EditableImage src={d.image} alt={d.title} previewMode={previewMode} onChange={(v) => upd(k, { image: v })} />
            <div className="absolute inset-0 pointer-events-none" style={{ background: "linear-gradient(180deg, rgba(0,0,0,0) 40%, rgba(0,0,0,.6))" }} />
            <DblEditable value={d.title} previewMode={previewMode} onChange={(v) => upd(k, { title: v })} className="absolute left-3 bottom-3 text-[17px] font-semibold" style={{ fontFamily: SANS, color: "#ffffff" }} />
          </div>
        ))}
      </div>
      <AddRow><ListAdd previewMode={previewMode} label="Add department" onClick={() => addTo(onUpdate, "items", DEPTS, { title: "New Team", image: AT_PHOTOS.kitchen })} /></AddRow>
      <div className="mt-6 flex justify-center">
        <span className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full text-white text-[13px]" style={{ background: "#4b5563", fontFamily: SANS }}>
          <DblEditable value={block.allLabel || "All departments"} previewMode={previewMode} onChange={setField(onUpdate, "allLabel")} /> <ChevronRight size={14} />
        </span>
      </div>
      <Title sans className="mt-14" previewMode={previewMode} onChange={setField(onUpdate, "jobsTitle")}>{block.jobsTitle || "Job Openings"}</Title>
      <Para sans className="mt-3 text-center text-gray-500" previewMode={previewMode} onChange={setField(onUpdate, "jobsText")}>{block.jobsText || "List your open positions here, or link to your careers portal."}</Para>
    </section>
  );
}

/* ───────────────────────── benefits ───────────────────────── */
export function AtelierBenefitsBlock({ block, onUpdate, previewMode }) {
  useAtelierFonts();
  const items = block.items ?? BENEFITS;
  const upd = patchList(onUpdate, "items", BENEFITS);
  const Icon = { bus: Bus, meal: Utensils, team: Users, sun: Sun };
  return (
    <section className="w-full py-12 px-5 text-white" style={{ background: AT.dark }}>
      <div className="max-w-[820px] mx-auto grid grid-cols-2 sm:grid-cols-4 gap-8 text-center">
        {items.map((b, k) => {
          const I = Icon[b.icon] || Sun;
          return (
            <div key={k} className="relative group/item flex flex-col items-center gap-3">
              <RemoveChip previewMode={previewMode} onClick={() => removeAt(onUpdate, "items", BENEFITS, k)} />
              <I size={38} strokeWidth={1.2} />
              <DblEditable value={b.text} previewMode={previewMode} onChange={(v) => upd(k, { text: v })} className="text-[12px] max-w-[110px]" style={{ fontFamily: SANS, color: "#ffffff" }} />
            </div>
          );
        })}
      </div>
      <AddRow><ListAdd previewMode={previewMode} label="Add benefit" onClick={() => addTo(onUpdate, "items", BENEFITS, { icon: "sun", text: "New benefit" })} /></AddRow>
    </section>
  );
}

/* ───────────────────────── gift card ───────────────────────── */
export function AtelierGiftCardBlock({ block, onUpdate, previewMode }) {
  useAtelierFonts();
  const f = (k) => setField(onUpdate, k);
  const [mode, setMode] = useState("email");
  const [when, setWhen] = useState("today");
  const fld = "w-full px-3 py-2.5 text-[13px] bg-white outline-none";
  const box = { border: "1px solid #d4d4d8", borderRadius: 6, fontFamily: SANS };
  const pill = (id, label, cur, set) => (
    <button type="button" onClick={() => set(id)} className="px-6 py-2 text-[13px] rounded-md"
      style={{ border: `2px solid ${cur === id ? "#3b5bdb" : "#d4d4d8"}`, fontFamily: SANS, color: AT.ink }}>{label}</button>
  );
  return (
    <section className="w-full bg-white py-12 px-5" style={{ fontFamily: SANS }}>
      <div className="max-w-[860px] mx-auto grid grid-cols-1 md:grid-cols-2 gap-10 items-start">
        <div className="aspect-[1.6/1] rounded-xl overflow-hidden" style={{ background: AT.dark }}>
          <EditableImage src={block.image || ""} alt="Gift card" previewMode={previewMode} onChange={f("image")} />
        </div>
        <div>
          <DblEditable tag="h2" value={block.title || "Gift Card"} previewMode={previewMode} onChange={f("title")} className="block text-[22px] font-semibold" style={{ color: AT.ink }} />
          <Para sans className="mt-3 text-[13px]" previewMode={previewMode} onChange={f("text")}>{block.text || "Redeemable at any of our locations. Add the terms of your gift card here."}</Para>
          <div className="mt-5 text-[13px] font-semibold">* Gift Amount</div>
          <input className={`${fld} mt-2`} style={box} placeholder="Customize amount ($25.00 - $500.00)" />
          <div className="mt-5 text-[13px] font-semibold">* Delivery Options</div>
          <div className="mt-2 space-y-2 text-[13px]">
            {[["email", "Send this card via Email"], ["text", "Send this card via Text"], ["me", "Send this card to me first"]].map(([id, l]) => (
              <label key={id} className="flex items-center gap-2 cursor-pointer"><input type="radio" checked={mode === id} onChange={() => setMode(id)} /> {l}</label>
            ))}
          </div>
          <div className="mt-3 grid grid-cols-2 gap-3"><input className={fld} style={box} placeholder="Recipient email" /><input className={fld} style={box} placeholder="Confirm email" /></div>
          <div className="mt-5 text-[13px] font-semibold">* Delivery Date and Time</div>
          <div className="mt-2 flex gap-3">{pill("today", "Today", when, setWhen)}{pill("later", "Later", when, setWhen)}</div>
          <div className="mt-5 text-[13px] font-semibold">Personalize Your Card</div>
          <div className="mt-2 grid grid-cols-2 gap-3"><input className={fld} style={box} placeholder="Recipient's name" /><input className={fld} style={box} placeholder="Sender's name" /></div>
          <textarea className={`${fld} mt-3`} style={box} rows={3} placeholder="Add a custom message up to 255 characters." />
          <button type="button" className="mt-4 w-full py-3 rounded-full text-white text-[13px]" style={{ background: "#a1a1aa" }}>
            <DblEditable value={block.cta || "Add to Cart"} previewMode={previewMode} onChange={f("cta")} />
          </button>
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────── footer ───────────────────────── */
export function AtelierSiteFooter({ siteName = "Atelier", previewMode, headerData = {}, onUpdateHeader }) {
  const ed = (key, def) => <DblEditable value={headerData[key] || def} previewMode={previewMode} onChange={(v) => onUpdateHeader?.({ [key]: v })} />;
  return (
    <footer className="w-full bg-white border-t border-gray-200 py-8 px-5 text-center text-[13px]" style={{ fontFamily: SANS, color: "#6b7280" }}>
      <div className="flex justify-center gap-5">{ed("atF1", "Privacy Statement")}<span>|</span>{ed("atF2", "Terms of Service")}</div>
      <div className="mt-2">{ed("atCopy", `© ${new Date().getFullYear()} ${plainText(headerData.siteName || siteName)}. All Rights Reserved`)}</div>
    </footer>
  );
}