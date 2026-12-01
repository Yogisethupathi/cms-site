import React, { useState } from "react";
import { Smile, Sparkles, ShieldCheck, Stethoscope, Activity, HeartPulse, Phone, MapPin, Mail, Check, Star, ArrowRight, Clock, Award } from "lucide-react";
import { EditableImage, DblEditable, LogoUploadChip, plainText } from "./templateEditKit.jsx";
import { useCafeTheme, DENTAL_THEME, ListAdd, RemoveChip } from "./CafeThemeKit.jsx";
import { SocialIcon } from "./SocialLinksKit.jsx";
import MapBlock from "./MapBlock.jsx";
import {
  Reveal, Counter, addTo, removeAt, patchList, setField, AddRow, Eyebrow, Heading, Para, Btn, SectionHead, useCareStyles,
  CARE_C as C, CARE_HEAD as HEAD, CARE_SANS as SANS,
} from "./CareSpringHospitalBlocks.jsx";

/**
 * BrightSmile Dental — an original dental-clinic template.
 * Text logo + nav + call button header, split hero, intro, service icons, credentials strip,
 * "why choose us" panel, animated stats band, price list, team, reviews, call-to-action, map, dark footer.
 * Name, copy and photos are placeholders — edit everything in the CMS.
 */

const U = (id, w = 900) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=75`;
export const DN_PHOTOS = {
  hero: U("photo-1629909613654-28e377c37b09", 1000),
  smile: U("photo-1609840114035-3c981b782dfe", 900),
  tools: U("photo-1606811841689-23dfddce3e95", 900),
  dentist: U("photo-1588776814546-1ffcf47267a5", 900),
  doc1: U("photo-1612349317150-e413f6a5b16d", 600),
  doc2: U("photo-1559839734-2b71ea197ec2", 600),
  band: U("photo-1576091160399-112ba8d25d1d", 1400),
};
const certSvg = (n) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="240" height="170"><rect width="240" height="170" rx="8" fill="#f6f9fd" stroke="#c9d8ee" stroke-width="3"/><rect x="14" y="14" width="212" height="142" rx="4" fill="none" stroke="#c9d8ee"/><text x="120" y="78" font-family="Georgia,serif" font-size="18" text-anchor="middle" fill="#7a8fb0">Certificate ${n}</text><text x="120" y="104" font-family="Arial" font-size="11" text-anchor="middle" fill="#9fb0cc">Click to replace</text></svg>`)}`;

const ICONS = { smile: Smile, sparkles: Sparkles, shield: ShieldCheck, steth: Stethoscope, activity: Activity, heart: HeartPulse };
const ICON_KEYS = Object.keys(ICONS);

const INTRO = [
  { title: "Advanced implant care", text: "Replacing teeth is more than filling a gap. We plan every implant with 3D imaging so the result looks natural and lasts for years." },
  { title: "Gentle, modern treatment", text: "Digital X-rays, rotary root-canal systems and careful technique keep visits short and comfortable, even for nervous patients." },
];
const SERVICES = [
  { title: "Root Canal Treatment", text: "Save your natural tooth with gentle, precise care.", icon: "activity" },
  { title: "Teeth Cleaning", text: "Professional cleaning for fresher breath and healthier gums.", icon: "sparkles" },
  { title: "Braces & Aligners", text: "Metal, ceramic and clear options to straighten your smile.", icon: "smile" },
  { title: "Implants & Crowns", text: "Permanent tooth replacement with premium materials.", icon: "shield" },
];
const CREDS = [{ title: "Certificate 1", image: certSvg(1) }, { title: "Certificate 2", image: certSvg(2) }, { title: "Certificate 3", image: certSvg(3) }, { title: "Certificate 4", image: certSvg(4) }, { title: "Certificate 5", image: certSvg(5) }];
const WHY = [
  { title: "12+ years of experience", text: "Experience is the biggest factor in a successful treatment — our dentists have seen and solved it all." },
  { title: "Modern dental technology", text: "Digital X-rays, rotary root-canal tools and intra-oral cameras for precise, comfortable care." },
  { title: "Strict sterilisation", text: "Every instrument is sterilised and single-use items are never reused." },
  { title: "Honest, upfront pricing", text: "You get a clear estimate before treatment starts. No surprises." },
];
const STATS = [
  { value: 12, suffix: "+", label: "Years of experience" },
  { value: 1500, suffix: "+", label: "Root canals & crowns" },
  { value: 3000, suffix: "+", label: "Happy patients" },
];
const PRICES = [
  { name: "Consultation", price: "₹300" },
  { name: "Teeth cleaning & polishing", price: "₹1,200" },
  { name: "Tooth-coloured filling", price: "₹1,500" },
  { name: "Root canal (per tooth)", price: "₹4,500" },
  { name: "Ceramic crown", price: "₹6,000" },
  { name: "Dental implant", price: "₹25,000" },
  { name: "Clear aligners (full course)", price: "₹60,000" },
];
const TEAM = [
  { name: "Dr. Arun Kumar", role: "Chief Dentist · Implantology", text: "Fellowship-trained in advanced implant and restorative dentistry.", image: DN_PHOTOS.doc1 },
  { name: "Dr. Divya Nair", role: "Orthodontist · Aligners & Braces", text: "Focused on comfortable, predictable smile alignment for all ages.", image: DN_PHOTOS.doc2 },
];
const REVIEWS = [
  { quote: "Painless root canal and a very caring team. I was nervous, and they put me at ease right away.", name: "Karthik R." },
  { quote: "Clear pricing and clear explanations. My implant looks completely natural.", name: "Sneha P." },
  { quote: "Clean clinic, on-time appointments and gentle treatment for my kids.", name: "Mohammed A." },
];

/* ───────────────────────── header ───────────────────────── */
export function DentalSiteHeader({ siteName = "BrightSmile Dental", pages = [], currentPageId, onSelectPage, previewMode, headerData = {}, onUpdateHeader }) {
  useCareStyles();
  useCafeTheme(DENTAL_THEME, headerData);
  const phone = headerData.dnPhone || "+00 000 000 0000";
  const navLabels = headerData.navLabels || {};
  const setNavLabel = (id, v) => onUpdateHeader?.((prev) => ({ ...prev, navLabels: { ...(prev.navLabels || {}), [id]: String(v || "").trim() } }));
  const home = pages[0];
  return (
    <header className="w-full sticky top-0 z-30 bg-white" style={{ fontFamily: SANS, boxShadow: "0 1px 0 rgba(0,0,0,.07)" }}>
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 h-[76px] flex items-center justify-between gap-4">
        <div className="relative flex items-center gap-2 shrink-0 whitespace-nowrap">
          <div className="cursor-pointer" onClick={() => home && onSelectPage?.(home.id)}>
            {headerData.dnLogo ? (
              <div className="h-[44px] w-[130px]"><EditableImage src={headerData.dnLogo} alt={siteName} previewMode={previewMode} className="w-full h-full object-contain object-left" onChange={(v) => onUpdateHeader?.({ dnLogo: v })} /></div>
            ) : (
              <DblEditable value={headerData.siteName || siteName} previewMode={previewMode} onChange={(v) => onUpdateHeader?.({ siteName: v })}
                className="text-[19px] xl:text-[22px] font-extrabold uppercase tracking-wide" style={{ fontFamily: HEAD, color: C.main }} />
            )}
          </div>
          <span className="absolute left-0 top-full z-40 -mt-2"><LogoUploadChip value={headerData.dnLogo} onChange={(v) => onUpdateHeader?.({ dnLogo: v })} previewMode={previewMode} /></span>
        </div>
        <nav className="hidden lg:flex flex-1 min-w-0 flex-wrap items-center justify-center gap-x-4 xl:gap-x-6 gap-y-1 text-[13.5px] font-medium" style={{ color: C.ink }}>
          {pages.map((p) => {
            const active = currentPageId != null && p.id === currentPageId;
            return (
              <DblEditable key={p.id} value={navLabels[p.id] || p.name} previewMode={previewMode} onChange={(v) => setNavLabel(p.id, v)}
                onClick={() => onSelectPage?.(p.id)} className="py-1 hover:opacity-70 whitespace-nowrap" style={{ color: active ? C.main : undefined, borderBottom: active ? `2px solid ${C.main}` : "2px solid transparent" }} />
            );
          })}
        </nav>
        <a href={previewMode ? `tel:${plainText(phone).replace(/\s/g, "")}` : undefined} onClick={(e) => { if (!previewMode) e.preventDefault(); }}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-[12.5px] font-semibold text-white whitespace-nowrap shrink-0 hover:opacity-90" style={{ background: C.main }}>
          <Phone size={14} /><span className="hidden xl:inline">Call:</span> <DblEditable value={phone} previewMode={previewMode} onChange={(v) => onUpdateHeader?.({ dnPhone: v })} />
        </a>
      </div>
      <nav className="lg:hidden flex flex-wrap justify-center gap-x-4 gap-y-1 pb-2 text-[12px] font-medium" style={{ color: C.ink }}>
        {pages.map((p) => <span key={p.id} className="cursor-pointer" onClick={() => onSelectPage?.(p.id)}>{plainText(navLabels[p.id]) || p.name}</span>)}
      </nav>
    </header>
  );
}

/* ───────────────────────── hero ───────────────────────── */
export function DentalHeroBlock({ block, onUpdate, previewMode }) {
  useCareStyles();
  const f = (k) => setField(onUpdate, k);
  const banner = block.size === "banner";
  return (
    <section className="relative w-full overflow-hidden" style={{ background: "linear-gradient(135deg, var(--cs-soft, #eef4fc) 0%, #ffffff 70%)" }}>
      <div className={`max-w-[1180px] mx-auto px-6 grid ${banner ? "py-14 text-center" : "lg:grid-cols-2 gap-10 items-center py-14 sm:py-20"}`}>
        <div>
          <span className="cs-rise inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-[12px] font-semibold mb-4" style={{ background: "#fff", color: C.main, boxShadow: "0 4px 14px rgba(0,0,0,.06)", fontFamily: SANS }}>
            <Award size={14} /><DblEditable value={block.badge ?? "Trusted family & implant dentistry"} previewMode={previewMode} onChange={f("badge")} />
          </span>
          <DblEditable tag="h1" value={block.title || "Beyond general dentistry: advanced implant & restorative care"} previewMode={previewMode} onChange={f("title")}
            className={`cs-rise block ${banner ? "text-[30px] sm:text-[42px]" : "text-[32px] sm:text-[48px]"} font-extrabold leading-[1.12]`} style={{ fontFamily: HEAD, color: C.ink, animationDelay: ".1s" }} />
          <DblEditable tag="p" value={block.subtitle ?? "Gentle, precise dental care with modern technology — from routine check-ups to full-mouth rehabilitation."} previewMode={previewMode} onChange={f("subtitle")}
            className={`cs-rise block mt-4 text-[16px] leading-relaxed ${banner ? "max-w-[640px] mx-auto" : "max-w-[520px]"}`} style={{ fontFamily: SANS, color: C.body, animationDelay: ".25s" }} />
          {!banner && (
            <div className="cs-rise mt-7 flex flex-wrap gap-3" style={{ animationDelay: ".4s" }}>
              <Btn previewMode={previewMode} onChange={f("cta1")}>{block.cta1 ?? "Book a visit"}</Btn>
              <span className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-[13.5px] font-semibold border-2 cursor-pointer hover:opacity-80" style={{ borderColor: C.main, color: C.main, fontFamily: SANS }}>
                <DblEditable value={block.cta2 ?? "View price list"} previewMode={previewMode} onChange={f("cta2")} />
              </span>
            </div>
          )}
        </div>
        {!banner && (
          <div className="cs-rise relative" style={{ animationDelay: ".2s" }}>
            <div className="rounded-[28px] overflow-hidden aspect-[4/3.4] cs-kb" style={{ boxShadow: "0 28px 60px rgba(30,70,140,.22)" }}>
              {block.video && previewMode ? (
                <video src={block.video} autoPlay muted loop playsInline className="w-full h-full object-cover" />
              ) : (
                <EditableImage src={block.image || DN_PHOTOS.hero} alt="Dental clinic" previewMode={previewMode} onChange={f("image")} />
              )}
            </div>
            <div className="absolute -bottom-4 -left-3 sm:-left-6 bg-white rounded-2xl px-5 py-3 flex items-center gap-3" style={{ boxShadow: "0 14px 34px rgba(0,0,0,.14)", fontFamily: SANS }}>
              <span className="w-10 h-10 rounded-full flex items-center justify-center text-white" style={{ background: C.main }}><Star size={18} fill="#fff" /></span>
              <div><DblEditable value={block.rating ?? "4.9 / 5"} previewMode={previewMode} onChange={f("rating")} className="block text-[17px] font-extrabold" style={{ color: C.ink }} /><span className="text-[12px]" style={{ color: C.body }}>Patient rating</span></div>
            </div>
          </div>
        )}
      </div>
      {!banner && !previewMode && (
        <div className="max-w-[1180px] mx-auto px-6 pb-3 text-[11.5px]" style={{ color: C.body, fontFamily: SANS }}>
          Optional hero video: paste a direct .mp4 link →{" "}
          <input value={block.video || ""} onChange={(e) => setField(onUpdate, "video")(e.target.value)} placeholder="https://…/clip.mp4" className="px-2 py-1 border rounded w-64 bg-white" />
        </div>
      )}
    </section>
  );
}

/* ───────────────────────── intro (two text columns) ───────────────────────── */
export function DentalIntroBlock({ block, onUpdate, previewMode }) {
  useCareStyles();
  const items = block.items ?? INTRO;
  const upd = patchList(onUpdate, "items", INTRO);
  return (
    <section className="w-full bg-white py-16 px-4">
      <div className="max-w-[900px] mx-auto text-center mb-10">
        <Heading center previewMode={previewMode} onChange={setField(onUpdate, "title")}>{block.title ?? "Specialist care, close to home"}</Heading>
        <Para className="mt-4 text-[16px]" previewMode={previewMode} onChange={setField(onUpdate, "text")}>{block.text ?? "While many clinics offer basic treatment, we focus on complex cases and long-term oral health, using proven international protocols."}</Para>
      </div>
      <div className="max-w-[1100px] mx-auto grid md:grid-cols-2 gap-8">
        {items.map((it, k) => (
          <Reveal key={k} previewMode={previewMode} delay={k * 100}>
            <div className="relative group/item">
              <RemoveChip previewMode={previewMode} onClick={() => removeAt(onUpdate, "items", INTRO, k)} />
              <DblEditable tag="h3" value={it.title} previewMode={previewMode} onChange={(v) => upd(k, { title: v })} className="block text-[20px] font-bold" style={{ fontFamily: HEAD, color: C.ink }} />
              <Para className="mt-2" previewMode={previewMode} onChange={(v) => upd(k, { text: v })}>{it.text}</Para>
            </div>
          </Reveal>
        ))}
      </div>
      <AddRow><ListAdd previewMode={previewMode} label="Add column" onClick={() => addTo(onUpdate, "items", INTRO, { title: "New heading", text: "Write a short paragraph." })} /></AddRow>
    </section>
  );
}

/* ───────────────────────── services icons ───────────────────────── */
export function DentalServicesBlock({ block, onUpdate, previewMode }) {
  useCareStyles();
  const items = block.items ?? SERVICES;
  const upd = patchList(onUpdate, "items", SERVICES);
  return (
    <section className="w-full py-16 px-4" style={{ background: C.soft }}>
      <SectionHead center block={block} onUpdate={onUpdate} previewMode={previewMode} eyebrow="What we do" title="Complete dental care" />
      <div className="max-w-[1180px] mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {items.map((s, k) => {
          const Icon = ICONS[s.icon] || Smile;
          return (
            <Reveal key={k} previewMode={previewMode} delay={(k % 4) * 80}>
              <div className="relative group/item h-full bg-white rounded-2xl p-6 text-center cs-lift">
                <RemoveChip previewMode={previewMode} onClick={() => removeAt(onUpdate, "items", SERVICES, k)} />
                <span className="w-16 h-16 mx-auto rounded-full flex items-center justify-center mb-4" style={{ background: C.soft, color: C.main }}><Icon size={30} strokeWidth={1.6} /></span>
                {!previewMode && (
                  <select value={s.icon} onChange={(e) => upd(k, { icon: e.target.value })} className="mb-2 text-[11px] border rounded px-1">{ICON_KEYS.map((i) => <option key={i} value={i}>{i}</option>)}</select>
                )}
                <DblEditable tag="h3" value={s.title} previewMode={previewMode} onChange={(v) => upd(k, { title: v })} className="block text-[17px] font-bold" style={{ fontFamily: HEAD, color: C.ink }} />
                <Para className="mt-2" previewMode={previewMode} onChange={(v) => upd(k, { text: v })}>{s.text}</Para>
              </div>
            </Reveal>
          );
        })}
      </div>
      <AddRow><ListAdd previewMode={previewMode} label="Add service" onClick={() => addTo(onUpdate, "items", SERVICES, { title: "New service", text: "Describe this treatment.", icon: "smile" })} /></AddRow>
    </section>
  );
}

/* ───────────────────────── credentials strip ───────────────────────── */
export function DentalCredentialsBlock({ block, onUpdate, previewMode }) {
  useCareStyles();
  const items = block.items ?? CREDS;
  const upd = patchList(onUpdate, "items", CREDS);
  return (
    <section className="w-full bg-white py-14 px-4">
      <SectionHead center block={block} onUpdate={onUpdate} previewMode={previewMode} eyebrow="Credentials" title="Qualified, certified, accountable" />
      <div className="max-w-[1100px] mx-auto flex flex-wrap justify-center gap-4">
        {items.map((c, k) => (
          <Reveal key={k} previewMode={previewMode} delay={k * 70}>
            <div className="relative group/item w-[170px] rounded-lg overflow-hidden border bg-white cs-lift" style={{ borderColor: "#dbe5f2" }}>
              <RemoveChip previewMode={previewMode} onClick={() => removeAt(onUpdate, "items", CREDS, k)} />
              <div className="aspect-[240/170]"><EditableImage src={c.image} alt={c.title} previewMode={previewMode} onChange={(v) => upd(k, { image: v })} /></div>
            </div>
          </Reveal>
        ))}
      </div>
      <AddRow><ListAdd previewMode={previewMode} label="Add certificate" onClick={() => addTo(onUpdate, "items", CREDS, { title: "Certificate", image: certSvg(items.length + 1) })} /></AddRow>
    </section>
  );
}

/* ───────────────────────── why choose us ───────────────────────── */
export function DentalWhyBlock({ block, onUpdate, previewMode }) {
  useCareStyles();
  const items = block.items ?? WHY;
  const upd = patchList(onUpdate, "items", WHY);
  const f = (k) => setField(onUpdate, k);
  return (
    <section className="w-full bg-white py-16 px-4">
      <div className="max-w-[1180px] mx-auto grid lg:grid-cols-2 rounded-3xl overflow-hidden" style={{ boxShadow: "0 24px 60px rgba(30,70,140,.16)" }}>
        <div className="min-h-[320px] cs-zoom overflow-hidden"><EditableImage src={block.image || DN_PHOTOS.smile} alt="Healthy smile" previewMode={previewMode} onChange={f("image")} /></div>
        <div className="dn-dark p-8 sm:p-12 text-white" style={{ color: "#fff", background: "linear-gradient(135deg, var(--cs-main, #2f7de1), var(--cs-deep, #0b2a55))" }}>
          <DblEditable tag="h2" value={block.title ?? "Why patients choose us"} previewMode={previewMode} onChange={f("title")} className="block text-[28px] sm:text-[34px] font-extrabold" style={{ fontFamily: HEAD, color: "#ffffff" }} />
          <DblEditable tag="p" value={block.text ?? "A premier dental clinic for routine and advanced treatment, with high-quality care in a calm, comfortable setting."} previewMode={previewMode} onChange={f("text")} className="block mt-3 text-[14.5px] leading-relaxed" style={{ fontFamily: SANS, color: "rgba(255,255,255,.9)" }} />
          <ul className="mt-6 space-y-5">
            {items.map((w, k) => (
              <li key={k} className="relative group/item flex gap-4">
                <RemoveChip previewMode={previewMode} onClick={() => removeAt(onUpdate, "items", WHY, k)} />
                <span className="w-9 h-9 rounded-lg bg-white/20 flex items-center justify-center shrink-0" style={{ color: "#fff" }}><Check size={18} /></span>
                <div>
                  <DblEditable tag="h3" value={w.title} previewMode={previewMode} onChange={(v) => upd(k, { title: v })} className="block text-[16px] font-bold" style={{ fontFamily: HEAD, color: "#ffffff" }} />
                  <DblEditable tag="p" value={w.text} previewMode={previewMode} onChange={(v) => upd(k, { text: v })} className="block mt-1 text-[13.5px] leading-relaxed" style={{ fontFamily: SANS, color: "rgba(255,255,255,.82)" }} />
                </div>
              </li>
            ))}
          </ul>
          {!previewMode && <div className="mt-4"><ListAdd previewMode={previewMode} label="Add point" onClick={() => addTo(onUpdate, "items", WHY, { title: "New point", text: "Explain this benefit." })} /></div>}
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────── stats band ───────────────────────── */
export function DentalStatsBlock({ block, onUpdate, previewMode }) {
  useCareStyles();
  const items = block.items ?? STATS;
  const upd = patchList(onUpdate, "items", STATS);
  const f = (k) => setField(onUpdate, k);
  return (
    <section className="w-full">
      <div className="grid lg:grid-cols-[360px_1fr]">
        <div className="dn-dark p-10 sm:p-12 text-white flex flex-col justify-center" style={{ background: C.main, color: "#fff" }}>
          <DblEditable tag="h2" value={block.title ?? "Our track record"} previewMode={previewMode} onChange={f("title")} className="block text-[30px] font-extrabold" style={{ fontFamily: HEAD, color: "#ffffff" }} />
          <DblEditable tag="p" value={block.text ?? "Our vision is backed by experience and thousands of successful treatments."} previewMode={previewMode} onChange={f("text")} className="block mt-3 text-[14.5px]" style={{ fontFamily: SANS, color: "rgba(255,255,255,.9)" }} />
        </div>
        <div className="relative min-h-[240px]">
          <div className="absolute inset-0"><EditableImage src={block.image || DN_PHOTOS.band} alt="Our team" previewMode={previewMode} onChange={f("image")} /></div>
          <div className="absolute inset-0" style={{ background: "rgba(10,30,60,.55)" }} />
          <div className="dn-dark relative z-10 h-full flex flex-wrap items-center justify-around gap-6 p-8 text-white" style={{ color: "#fff" }}>
            {items.map((s, k) => (
              <div key={k} className="relative group/item text-center">
                <RemoveChip previewMode={previewMode} onClick={() => removeAt(onUpdate, "items", STATS, k)} />
                <div className="text-[40px] sm:text-[46px] font-extrabold leading-none" style={{ fontFamily: HEAD }}><Counter to={Number(s.value) || 0} suffix={s.suffix} previewMode={previewMode} /></div>
                {!previewMode && (
                  <div className="mt-1 flex justify-center gap-1 text-[11px] text-black">
                    <input type="number" value={s.value} onChange={(e) => upd(k, { value: Number(e.target.value) })} className="w-20 px-1 rounded" />
                    <input value={s.suffix} onChange={(e) => upd(k, { suffix: e.target.value })} className="w-10 px-1 rounded" />
                  </div>
                )}
                <DblEditable value={s.label} previewMode={previewMode} onChange={(v) => upd(k, { label: v })} className="block mt-2 text-[13.5px]" style={{ fontFamily: SANS, color: "rgba(255,255,255,.9)" }} />
              </div>
            ))}
            {!previewMode && <ListAdd previewMode={previewMode} label="Add stat" onClick={() => addTo(onUpdate, "items", STATS, { value: 100, suffix: "+", label: "New statistic" })} />}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────── price list ───────────────────────── */
export function DentalPricingBlock({ block, onUpdate, previewMode }) {
  useCareStyles();
  const items = block.items ?? PRICES;
  const upd = patchList(onUpdate, "items", PRICES);
  return (
    <section className="w-full py-16 px-4" style={{ background: C.soft }}>
      <SectionHead center block={block} onUpdate={onUpdate} previewMode={previewMode} eyebrow="Price list" title="Transparent dental treatment prices" text="Honest, upfront costs. Final charges are confirmed after your examination." />
      <div className="max-w-[760px] mx-auto bg-white rounded-2xl overflow-hidden" style={{ boxShadow: "0 18px 45px rgba(30,70,140,.12)" }}>
        {items.map((p, k) => (
          <div key={k} className="relative group/item flex items-center justify-between gap-4 px-6 py-4 border-b last:border-b-0 hover:bg-slate-50 transition" style={{ borderColor: "#e6edf7", fontFamily: SANS }}>
            <RemoveChip previewMode={previewMode} onClick={() => removeAt(onUpdate, "items", PRICES, k)} />
            <DblEditable value={p.name} previewMode={previewMode} onChange={(v) => upd(k, { name: v })} className="text-[15px] font-medium" style={{ color: C.ink }} />
            <DblEditable value={p.price} previewMode={previewMode} onChange={(v) => upd(k, { price: v })} className="text-[16px] font-extrabold whitespace-nowrap" style={{ color: C.main, fontFamily: HEAD }} />
          </div>
        ))}
      </div>
      <AddRow><ListAdd previewMode={previewMode} label="Add price" onClick={() => addTo(onUpdate, "items", PRICES, { name: "New treatment", price: "₹0" })} /></AddRow>
    </section>
  );
}

/* ───────────────────────── team ───────────────────────── */
export function DentalTeamBlock({ block, onUpdate, previewMode }) {
  useCareStyles();
  const items = block.items ?? TEAM;
  const upd = patchList(onUpdate, "items", TEAM);
  return (
    <section className="w-full bg-white py-16 px-4">
      <SectionHead center block={block} onUpdate={onUpdate} previewMode={previewMode} eyebrow="Our team" title="Meet your dentists" />
      <div className="max-w-[900px] mx-auto grid sm:grid-cols-2 gap-6">
        {items.map((d, k) => (
          <Reveal key={k} previewMode={previewMode} delay={k * 100}>
            <div className="relative group/item rounded-2xl overflow-hidden border bg-white cs-lift cs-zoom" style={{ borderColor: "#dbe5f2" }}>
              <RemoveChip previewMode={previewMode} onClick={() => removeAt(onUpdate, "items", TEAM, k)} />
              <div className="aspect-[4/3.4] overflow-hidden"><EditableImage src={d.image} alt={d.name} previewMode={previewMode} onChange={(v) => upd(k, { image: v })} /></div>
              <div className="p-6">
                <DblEditable tag="h3" value={d.name} previewMode={previewMode} onChange={(v) => upd(k, { name: v })} className="block text-[19px] font-bold" style={{ fontFamily: HEAD, color: C.ink }} />
                <DblEditable tag="p" value={d.role} previewMode={previewMode} onChange={(v) => upd(k, { role: v })} className="block mt-1 text-[13px] font-semibold" style={{ color: C.main, fontFamily: SANS }} />
                <Para className="mt-2" previewMode={previewMode} onChange={(v) => upd(k, { text: v })}>{d.text}</Para>
              </div>
            </div>
          </Reveal>
        ))}
      </div>
      <AddRow><ListAdd previewMode={previewMode} label="Add dentist" onClick={() => addTo(onUpdate, "items", TEAM, { name: "Dr. New Name", role: "Dentist · Speciality", text: "Short bio.", image: DN_PHOTOS.doc1 })} /></AddRow>
    </section>
  );
}

/* ───────────────────────── reviews ───────────────────────── */
export function DentalReviewsBlock({ block, onUpdate, previewMode }) {
  useCareStyles();
  const items = block.items ?? REVIEWS;
  const upd = patchList(onUpdate, "items", REVIEWS);
  return (
    <section className="w-full py-16 px-4" style={{ background: C.soft }}>
      <SectionHead center block={block} onUpdate={onUpdate} previewMode={previewMode} eyebrow="Patient reviews" title="What our patients say" />
      <div className="max-w-[1100px] mx-auto grid md:grid-cols-3 gap-6">
        {items.map((r, k) => (
          <Reveal key={k} previewMode={previewMode} delay={k * 100}>
            <div className="relative group/item h-full bg-white rounded-2xl p-7 cs-lift">
              <RemoveChip previewMode={previewMode} onClick={() => removeAt(onUpdate, "items", REVIEWS, k)} />
              <div className="flex gap-1 mb-3">{[0, 1, 2, 3, 4].map((s) => <Star key={s} size={16} fill="#f5a623" color="#f5a623" />)}</div>
              <DblEditable tag="p" value={r.quote} previewMode={previewMode} onChange={(v) => upd(k, { quote: v })} className="block text-[14.5px] leading-relaxed" style={{ color: C.body, fontFamily: SANS }} />
              <DblEditable value={r.name} previewMode={previewMode} onChange={(v) => upd(k, { name: v })} className="block mt-4 text-[14px] font-bold" style={{ color: C.ink, fontFamily: HEAD }} />
            </div>
          </Reveal>
        ))}
      </div>
      <AddRow><ListAdd previewMode={previewMode} label="Add review" onClick={() => addTo(onUpdate, "items", REVIEWS, { quote: "Write the patient's words here.", name: "Patient name" })} /></AddRow>
    </section>
  );
}

/* ───────────────────────── call to action ───────────────────────── */
export function DentalCtaBlock({ block, onUpdate, previewMode }) {
  useCareStyles();
  const f = (k) => setField(onUpdate, k);
  return (
    <section className="w-full px-4 py-14" style={{ background: "linear-gradient(135deg, var(--cs-main, #2f7de1), var(--cs-deep, #0b2a55))" }}>
      <div className="dn-dark max-w-[900px] mx-auto text-center text-white" style={{ color: "#fff" }}>
        <DblEditable tag="h2" value={block.title ?? "Ready for a healthier smile?"} previewMode={previewMode} onChange={f("title")} className="block text-[28px] sm:text-[36px] font-extrabold" style={{ fontFamily: HEAD, color: "#ffffff" }} />
        <DblEditable tag="p" value={block.text ?? "Call us today to book your consultation. Same-week appointments are usually available."} previewMode={previewMode} onChange={f("text")} className="block mt-3 text-[15px]" style={{ fontFamily: SANS, color: "rgba(255,255,255,.9)" }} />
        <span className="dn-keep cs-pulse inline-flex items-center gap-2 mt-6 px-8 py-3.5 rounded-full bg-white text-[16px] font-extrabold" style={{ color: C.main, fontFamily: HEAD }}>
          <Phone size={18} /><DblEditable value={block.phone ?? "+00 000 000 0000"} previewMode={previewMode} onChange={f("phone")} />
        </span>
      </div>
    </section>
  );
}

/* ───────────────────────── map ───────────────────────── */
export function DentalMapBlock({ block, onUpdate, previewMode }) {
  const mapBlock = { place: block.mapPlace ?? { name: "Dental clinic", lat: null, lon: null }, title: block.mapTitle ?? "Visit our clinic", height: block.mapHeight };
  const mapOnUpdate = (fn) => onUpdate?.((c) => {
    const patch = fn({ place: c.mapPlace, title: c.mapTitle, height: c.mapHeight }) || {};
    const out = {};
    if ("place" in patch) out.mapPlace = patch.place;
    if ("title" in patch) out.mapTitle = patch.title;
    if ("height" in patch) out.mapHeight = patch.height;
    return out;
  });
  return <section className="w-full bg-white" style={{ color: C.ink }}><MapBlock block={mapBlock} onUpdate={mapOnUpdate} previewMode={previewMode} /></section>;
}

/* ───────────────────────── footer ───────────────────────── */
export function DentalSiteFooter({ siteName = "BrightSmile Dental", previewMode, headerData = {}, onUpdateHeader }) {
  useCareStyles();
  const set = (k) => (v) => onUpdateHeader?.({ [k]: v });
  const Row = ({ Icon, k, def }) => (
    <p className="flex items-start gap-3 text-[14px]" style={{ color: "rgba(255,255,255,.9)" }}><Icon size={17} className="mt-0.5 shrink-0" style={{ color: "#8fb8ff" }} /><DblEditable value={headerData[k] || def} previewMode={previewMode} onChange={set(k)} style={{ color: "rgba(255,255,255,.9)" }} /></p>
  );
  return (
    <footer className="dn-dark w-full text-white" style={{ background: "#16181d", fontFamily: SANS, color: "#fff" }}>
      <div className="max-w-[1000px] mx-auto px-6 py-14 text-center">
        <DblEditable value={headerData.siteName || siteName} previewMode={previewMode} onChange={set("siteName")} className="text-[22px] font-extrabold uppercase tracking-wide" style={{ fontFamily: HEAD, color: "#ffffff" }} />
        <DblEditable tag="p" value={headerData.dnAbout || "Gentle, modern dental care for the whole family."} previewMode={previewMode} onChange={set("dnAbout")} className="block mt-2 text-[14px]" style={{ color: "rgba(255,255,255,.7)" }} />
        <div className="flex justify-center gap-3 mt-5">
          {["facebook", "instagram"].map((k) => (
            <SocialIcon key={k} platform={k} size={17} headerData={headerData} onUpdateHeader={onUpdateHeader} previewMode={previewMode} className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition" />
          ))}
        </div>
        <h4 className="mt-9 mb-4 text-[15px] font-semibold" style={{ color: "#ffffff" }}>Clinic address</h4>
        <div className="inline-block text-left space-y-3">
          <Row Icon={MapPin} k="dnAddress" def="Floor 1, Main Road, City, State 000000" />
          <Row Icon={Phone} k="dnPhone" def="+00 000 000 0000" />
          <Row Icon={Mail} k="dnEmail" def="hello@yourclinic.com" />
          <Row Icon={Clock} k="dnHours" def="Mon–Sat 9:00 AM – 8:00 PM · Sun by appointment" />
        </div>
      </div>
      <div className="border-t border-white/10 py-4 text-center text-[12.5px]" style={{ color: "rgba(255,255,255,.62)" }}>
        <DblEditable style={{ color: "rgba(255,255,255,.62)" }} value={headerData.dnCopyright || `© ${new Date().getFullYear()} ${headerData.siteName || siteName}. All rights reserved.`} previewMode={previewMode} onChange={set("dnCopyright")} />
      </div>
    </footer>
  );
}