import React, { useRef, useState } from "react";
import { Menu as MenuIcon, X, Clock, Building2, Target, Users, Dumbbell, HeartHandshake, Check, Facebook, Instagram, Twitter, Youtube, Image as ImageIcon, Plus, Trash2 } from "lucide-react";
import { readResized } from "./templateEditKit.jsx";
import { Reveal, EvStyles, EvEditable as Editable, evUseUpdater as useUpdater } from "./ElectroStoreTemplateBlocks.jsx";

/**
 * Gym / Fitness Club template (original design, inspired by the layout of large gym-chain
 * websites): dark header with nav + "Try us free" button, split hero with photo, benefits
 * strip with icons, about section, training programs, membership plans, free-trial band and
 * a multi-column footer with app download. All text and pictures are editable.
 */

const DARK = "#0e0e12";
const DARK2 = "#17171d";
const LIME = "#c8f31d";
const INK = "#111114";
const FONT = "'Inter', 'Segoe UI', Roboto, Arial, sans-serif";
const U = (id, w = 1000) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=75`;
const P = {
  hero: "photo-1534438327276-14e5300c3a48",
  group: "photo-1571019613454-1cb2f99b2d8b",
  lift: "photo-1517836357463-d25dfeac3438",
  floor: "photo-1540497077202-7c8a3999166f",
  yoga: "photo-1544367567-0f2fcb009e0b",
  run: "photo-1571019614242-c5c5dee9f50b",
};

/** Picture with a gradient + dumbbell fallback, swappable while editing. */
function GymPic({ src, onChange, previewMode, className = "" }) {
  const [failed, setFailed] = useState(false);
  const ref = useRef(null);
  const ok = src && !failed;
  return (
    <div className={`relative w-full h-full overflow-hidden group/pic ${className}`} style={{ background: "linear-gradient(135deg,#25252e,#0e0e12)" }}>
      {ok ? <img src={src} alt="" loading="lazy" onError={() => setFailed(true)} className="ev-zoom w-full h-full object-cover" />
        : <div className="w-full h-full flex items-center justify-center"><Dumbbell className="w-1/4 h-1/4 opacity-40" style={{ color: LIME }} /></div>}
      {!previewMode && onChange && (
        <>
          <button type="button" title="Change photo" onClick={(e) => { e.stopPropagation(); ref.current?.click(); }} className="absolute top-2 right-2 z-10 w-7 h-7 rounded-full bg-black/70 text-white flex items-center justify-center opacity-0 group-hover/pic:opacity-100 transition-opacity"><ImageIcon className="w-3.5 h-3.5" /></button>
          <input ref={ref} type="file" accept="image/*" className="hidden" onChange={async (e) => { const f = e.target.files?.[0]; e.target.value = ""; if (f) { try { onChange(await readResized(f, 1000)); } catch { /* ignore */ } } }} />
        </>
      )}
    </div>
  );
}

const Btn = ({ children, dark }) => (
  <button type="button" className="ev-btn px-6 py-3 rounded-full text-[13px] font-extrabold tracking-wide uppercase" style={dark ? { background: DARK, color: "#fff" } : { background: LIME, color: INK }}>{children}</button>
);

/* ───────────── HEADER ───────────── */

const NAV = ["Find a Gym", "Training", "Blog", "Why Join", "Own a Gym"];

export function GymSiteHeader({ logo, siteName = "IRONPEAK", pages = [], onSelectPage, previewMode, headerData = {}, onUpdateHeader }) {
  const [open, setOpen] = useState(false);
  const brand = headerData.siteName || siteName;
  const setH = (patch) => onUpdateHeader?.(patch);
  const goHome = () => { const home = pages.find((pg) => String(pg.name || "").toLowerCase() === "home") || pages[0]; if (home) onSelectPage?.(home.id); };
  const goTo = (label) => { setOpen(false); const t = pages.find((pg) => String(pg.name || "").toLowerCase() === String(label).toLowerCase()); if (t) onSelectPage?.(t.id); };
  return (
    <header data-keep-color="true" className="w-full sticky top-0 z-30 border-b border-black/10" style={{ background: "#ffffff", color: INK, fontFamily: FONT }}>
      <EvStyles />
      <div className="max-w-[1320px] mx-auto px-4 sm:px-8 h-[64px] flex items-center gap-6">
        <div className="flex items-center gap-2 cursor-pointer shrink-0" onClick={(e) => { if (e.target.isContentEditable) return; goHome(); }}>
          {logo ? <img src={logo} alt={brand} className="h-8 object-contain" /> : (
            <>
              <span className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: LIME }}><Dumbbell className="w-5 h-5" style={{ color: INK }} /></span>
              <Editable tag="span" value={brand} onChange={(v) => setH({ siteName: v })} previewMode={previewMode} className="text-[20px] font-black tracking-[.12em]" style={{ color: INK }} />
            </>
          )}
        </div>
        <nav className="hidden md:flex items-center gap-7 ml-6 text-[13px] font-semibold tracking-wide">
          {NAV.map((n) => <button key={n} type="button" onClick={() => goTo(n)} className="hover:text-[#4d7c0f] transition-colors">{n}</button>)}
        </nav>
        <div className="ml-auto flex items-center gap-3">
          <button type="button" className="ev-btn hidden sm:block px-5 py-2.5 rounded-full text-[12px] font-extrabold tracking-wide" style={{ background: LIME, color: INK }}>
            <Editable value={headerData.gymCta || "TRY US FREE"} onChange={(v) => setH({ gymCta: v })} previewMode={previewMode} style={{ color: INK }} />
          </button>
          <button type="button" aria-label="Menu" onClick={() => setOpen(!open)} className="md:hidden w-9 h-9 flex items-center justify-center">{open ? <X className="w-6 h-6" /> : <MenuIcon className="w-6 h-6" />}</button>
        </div>
      </div>
      {open && (
        <div className="md:hidden border-t border-black/10 px-4 py-3 space-y-1" style={{ background: "#f4f4f6", animation: "ev-fade .2s ease both" }}>
          {NAV.map((n) => <button key={n} type="button" onClick={() => goTo(n)} className="block w-full text-left py-2.5 text-[14px] font-semibold">{n}</button>)}
          <button type="button" className="mt-2 w-full py-3 rounded-full text-[13px] font-extrabold" style={{ background: LIME, color: INK }}>TRY US FREE</button>
        </div>
      )}
    </header>
  );
}

/* ───────────── HERO ───────────── */

export function GymHeroBlock({ block, onUpdate, previewMode }) {
  const { set } = useUpdater(onUpdate);
  return (
    <section data-keep-color="true" className="w-full overflow-hidden" style={{ background: "linear-gradient(180deg,#ffffff 0%,#f6f8ec 100%)", color: INK, fontFamily: FONT }}>
      <EvStyles />
      <div className="max-w-[1320px] mx-auto px-4 sm:px-8 py-10 sm:py-16 grid lg:grid-cols-[1.05fr_1fr] gap-8 lg:gap-14 items-center">
        <div className="ev-slide">
          <Editable value={block.eyebrow || "OPEN 24/7 · EXPERT COACHES"} onChange={(v) => set({ eyebrow: v })} previewMode={previewMode} className="inline-block text-[11px] font-extrabold tracking-[.25em] px-3 py-1.5 rounded-full border border-black/15" style={{ color: "#4d7c0f" }} />
          <Editable tag="h1" value={block.title || "Build a lifestyle you're proud of."} onChange={(v) => set({ title: v })} previewMode={previewMode} className="block mt-5 text-[36px] sm:text-[54px] lg:text-[62px] font-black leading-[1.02] tracking-tight" style={{ color: INK }} />
          <Editable tag="p" value={block.sub || "A complete fitness experience with modern equipment, certified trainers, a clean space and a community that keeps you going."} onChange={(v) => set({ sub: v })} previewMode={previewMode} className="block mt-5 text-[15px] sm:text-[17px] leading-relaxed max-w-[540px]" style={{ color: "#4b5563" }} />
          <div className="mt-7"><Btn><Editable value={block.cta || "Try us for free"} onChange={(v) => set({ cta: v })} previewMode={previewMode} style={{ color: INK }} /></Btn></div>
        </div>
        <div className="ev-slide-img relative h-[280px] sm:h-[420px] lg:h-[480px] rounded-[28px] overflow-hidden" style={{ boxShadow: "0 30px 80px rgba(200,243,29,.12)" }}>
          <GymPic src={block.image ?? U(P.group, 1200)} onChange={(v) => set({ image: v })} previewMode={previewMode} />
          <div className="absolute left-4 bottom-4 px-4 py-3 rounded-2xl backdrop-blur bg-black/55 text-white">
            <Editable value={block.statBig || "50+"} onChange={(v) => set({ statBig: v })} previewMode={previewMode} className="block text-[26px] font-black leading-none" style={{ color: LIME }} />
            <Editable value={block.statSmall || "clubs across the country"} onChange={(v) => set({ statSmall: v })} previewMode={previewMode} className="block text-[11px] mt-1" style={{ color: "#ddd" }} />
          </div>
        </div>
      </div>
    </section>
  );
}

/* ───────────── BENEFITS STRIP ───────────── */

const BENEFITS = [
  { Icon: Clock, title: "Open 24 hours" },
  { Icon: Building2, title: "Access to 50+ clubs" },
  { Icon: Target, title: "Personalised plan" },
  { Icon: Users, title: "Personal & group training" },
  { Icon: Dumbbell, title: "Modern equipment" },
  { Icon: HeartHandshake, title: "Safe, inclusive community" },
];

export function GymBenefitsBlock({ block, onUpdate, previewMode }) {
  const { set } = useUpdater(onUpdate);
  const items = block.items || BENEFITS.map((b) => b.title);
  return (
    <section data-keep-color="true" className="w-full" style={{ background: LIME, color: INK, fontFamily: FONT }}>
      <div className="max-w-[1320px] mx-auto px-4 sm:px-8 py-10 sm:py-14">
        <Reveal>
          <Editable tag="h2" value={block.title || "FIND A GYM WITH ALL THE RIGHT BENEFITS"} onChange={(v) => set({ title: v })} previewMode={previewMode} className="block text-center text-[22px] sm:text-[32px] font-black tracking-tight" style={{ color: INK }} />
          <div className="mt-8 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 sm:gap-6">
            {BENEFITS.map(({ Icon }, i) => (
              <div key={i} className="flex flex-col items-center text-center gap-3 group">
                <span className="w-16 h-16 rounded-full flex items-center justify-center transition-transform duration-300 group-hover:-translate-y-1.5 group-hover:rotate-6" style={{ background: INK }}><Icon className="w-7 h-7" style={{ color: LIME }} /></span>
                <Editable value={items[i]} onChange={(v) => set({ items: items.map((x, j) => (j === i ? v : x)) })} previewMode={previewMode} className="text-[13px] sm:text-[14px] font-bold leading-tight" style={{ color: INK }} />
              </div>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* ───────────── ABOUT ───────────── */

export function GymAboutBlock({ block, onUpdate, previewMode }) {
  const { set } = useUpdater(onUpdate);
  return (
    <section data-keep-color="true" className="w-full bg-white" style={{ fontFamily: FONT, color: INK }}>
      <div className="max-w-[1320px] mx-auto px-4 sm:px-8 py-12 sm:py-20 grid lg:grid-cols-2 gap-8 lg:gap-16 items-center">
        <Reveal><div className="h-[280px] sm:h-[420px] rounded-[28px] overflow-hidden"><GymPic src={block.image ?? U(P.lift, 1100)} onChange={(v) => set({ image: v })} previewMode={previewMode} /></div></Reveal>
        <Reveal delay={120}>
          <span className="block w-16 h-1.5 rounded-full mb-5" style={{ background: LIME }} />
          <Editable tag="h2" value={block.title || "Something different is happening here. And it's real."} onChange={(v) => set({ title: v })} previewMode={previewMode} className="block text-[30px] sm:text-[44px] font-black leading-[1.05] tracking-tight" style={{ color: INK }} />
          <Editable tag="p" value={block.text || "Getting fit works best when you look after more than just your workouts. Our coaches support you inside the gym and out, and a friendly community of members is waiting to meet you. You never have to do it alone."} onChange={(v) => set({ text: v })} previewMode={previewMode} className="block mt-5 text-[15px] sm:text-[17px] leading-relaxed" style={{ color: "#4b5563" }} />
          <div className="mt-7"><Btn dark><Editable value={block.cta || "Try us for free"} onChange={(v) => set({ cta: v })} previewMode={previewMode} style={{ color: "#fff" }} /></Btn></div>
        </Reveal>
      </div>
    </section>
  );
}

/* ───────────── PROGRAMS ───────────── */

const PROGRAMS = [
  { title: "Strength Training", text: "Free weights, racks and machines with coach guidance.", image: U(P.lift, 700) },
  { title: "Cardio & HIIT", text: "High-energy group sessions that burn more in less time.", image: U(P.run, 700) },
  { title: "Yoga & Mobility", text: "Flexibility, balance and recovery classes for every level.", image: U(P.yoga, 700) },
  { title: "Personal Training", text: "One-to-one plans built around your goals and schedule.", image: U(P.floor, 700) },
];

export function GymProgramsBlock({ block, onUpdate, previewMode }) {
  const { set } = useUpdater(onUpdate);
  const items = block.items?.length ? block.items : PROGRAMS;
  const setI = (i, p) => set({ items: items.map((x, j) => (j === i ? { ...x, ...p } : x)) });
  return (
    <section data-keep-color="true" className="w-full" style={{ background: "#f4f4f6", color: INK, fontFamily: FONT }}>
      <div className="max-w-[1320px] mx-auto px-4 sm:px-8 py-12 sm:py-20">
        <Reveal>
          <Editable value={block.kicker || "TRAINING"} onChange={(v) => set({ kicker: v })} previewMode={previewMode} className="block text-[12px] font-extrabold tracking-[.3em]" style={{ color: "#4d7c0f" }} />
          <Editable tag="h2" value={block.title || "Programs for every goal"} onChange={(v) => set({ title: v })} previewMode={previewMode} className="block mt-2 text-[30px] sm:text-[44px] font-black tracking-tight" style={{ color: INK }} />
        </Reveal>
        <div className="mt-8 grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {items.map((p, i) => (
            <Reveal key={i} delay={i * 80}>
              <div className="ev-card rounded-2xl overflow-hidden flex flex-col h-full border border-black/10" style={{ background: "#ffffff" }}>
                <div className="h-[200px]"><GymPic src={p.image} onChange={(v) => setI(i, { image: v })} previewMode={previewMode} /></div>
                <div className="p-5">
                  <Editable value={p.title} onChange={(v) => setI(i, { title: v })} previewMode={previewMode} className="block text-[18px] font-extrabold" style={{ color: INK }} />
                  <Editable value={p.text} onChange={(v) => setI(i, { text: v })} previewMode={previewMode} className="block mt-2 text-[13px] leading-relaxed" style={{ color: "#4b5563" }} />
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ───────────── PLANS ───────────── */

const PLANS = [
  { name: "Monthly", price: 1999, per: "/month", popular: false, feats: ["24/7 gym access", "Modern equipment", "Locker & shower"] },
  { name: "Quarterly", price: 4999, per: "/3 months", popular: true, feats: ["Everything in Monthly", "2 personal-training sessions", "Group classes", "Fitness assessment"] },
  { name: "Yearly", price: 14999, per: "/year", popular: false, feats: ["Everything in Quarterly", "Access to all 50+ clubs", "Diet consultation", "Free guest passes"] },
];

export function GymPlansBlock({ block, onUpdate, previewMode }) {
  const { set } = useUpdater(onUpdate);
  const plans = block.plans?.length ? block.plans : PLANS;
  const setP = (i, p) => set({ plans: plans.map((x, j) => (j === i ? { ...x, ...p } : x)) });
  return (
    <section data-keep-color="true" className="w-full bg-white" style={{ fontFamily: FONT, color: INK }}>
      <div className="max-w-[1180px] mx-auto px-4 sm:px-8 py-12 sm:py-20">
        <Reveal>
          <Editable tag="h2" value={block.title || "Simple membership plans"} onChange={(v) => set({ title: v })} previewMode={previewMode} className="block text-center text-[30px] sm:text-[44px] font-black tracking-tight" style={{ color: INK }} />
          <Editable tag="p" value={block.sub || "No hidden fees. Pause or upgrade anytime."} onChange={(v) => set({ sub: v })} previewMode={previewMode} className="block text-center mt-2 text-[15px]" style={{ color: "#6b7280" }} />
        </Reveal>
        <div className="mt-10 grid md:grid-cols-3 gap-5 items-stretch">
          {plans.map((p, i) => (
            <Reveal key={i} delay={i * 100}>
              <div className="ev-card relative rounded-3xl p-7 h-full flex flex-col" style={p.popular ? { background: DARK, color: "#fff" } : { background: "#f4f4f6", color: INK }}>
                {p.popular && <span className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full text-[11px] font-extrabold" style={{ background: LIME, color: INK }}>MOST POPULAR</span>}
                <Editable value={p.name} onChange={(v) => setP(i, { name: v })} previewMode={previewMode} className="block text-[18px] font-extrabold" style={{ color: p.popular ? "#fff" : INK }} />
                <div className="mt-3 flex items-baseline gap-1">
                  <span className="text-[40px] font-black">₹{Number(p.price).toLocaleString("en-IN")}</span>
                  <Editable value={p.per} onChange={(v) => setP(i, { per: v })} previewMode={previewMode} className="text-[13px]" style={{ color: p.popular ? "#b4b4bf" : "#6b7280" }} />
                </div>
                <ul className="mt-5 space-y-2.5 flex-1">
                  {p.feats.map((f, k) => (
                    <li key={k} className="flex items-start gap-2 text-[14px]"><Check className="w-4 h-4 mt-0.5 shrink-0" style={{ color: p.popular ? LIME : "#4d7c0f" }} />
                      <Editable value={f} onChange={(v) => setP(i, { feats: p.feats.map((x, j) => (j === k ? v : x)) })} previewMode={previewMode} style={{ color: p.popular ? "#e5e5ea" : INK }} /></li>
                  ))}
                </ul>
                <button type="button" className="ev-btn mt-6 py-3 rounded-full text-[13px] font-extrabold uppercase tracking-wide" style={p.popular ? { background: LIME, color: INK } : { background: DARK, color: "#fff" }}>Join now</button>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ───────────── FREE TRIAL BAND ───────────── */

export function GymCtaBlock({ block, onUpdate, previewMode }) {
  const { set } = useUpdater(onUpdate);
  const [sent, setSent] = useState(false);
  return (
    <section data-keep-color="true" className="w-full border-t border-black/10" style={{ background: "#ffffff", color: INK, fontFamily: FONT }}>
      <div className="max-w-[1180px] mx-auto px-4 sm:px-8 py-12 sm:py-16 grid md:grid-cols-2 gap-8 items-center">
        <Reveal>
          <Editable tag="h2" value={block.title || "Your first session is on us."} onChange={(v) => set({ title: v })} previewMode={previewMode} className="block text-[30px] sm:text-[42px] font-black leading-tight" style={{ color: INK }} />
          <Editable tag="p" value={block.sub || "Book a free trial, tour the club and meet a coach. No commitment."} onChange={(v) => set({ sub: v })} previewMode={previewMode} className="block mt-3 text-[15px]" style={{ color: "#4b5563" }} />
        </Reveal>
        <Reveal delay={120}>
          <div className="rounded-3xl p-6 bg-[#f4f4f6] border border-black/10 space-y-3">
            {["Full name", "Mobile number"].map((ph) => <div key={ph} className="h-12 rounded-xl bg-white border border-black/10 text-[14px] text-gray-500 flex items-center px-4">{ph}</div>)}
            <button type="button" onClick={() => { setSent(true); setTimeout(() => setSent(false), 2000); }} className="ev-btn w-full py-3.5 rounded-full text-[13px] font-extrabold uppercase tracking-wide" style={{ background: LIME, color: INK }}>{sent ? "Request sent ✓" : "Book my free trial"}</button>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* ───────────── FOOTER ───────────── */

/** Social icons that act as real links. Click an icon in the editor to set its address; on the live site it opens in a new tab. */
const SOCIALS = [
  { key: "facebook", Icon: Facebook, label: "Facebook" },
  { key: "instagram", Icon: Instagram, label: "Instagram" },
  { key: "twitter", Icon: Twitter, label: "X / Twitter" },
  { key: "youtube", Icon: Youtube, label: "YouTube" },
];
export function SocialLinks({ headerData = {}, onUpdateHeader, previewMode, itemClass = "bg-black/5 hover:bg-[#c8f31d] hover:text-black" }) {
  const links = headerData.socialLinks || {};
  const base = `relative w-9 h-9 rounded-full transition-colors flex items-center justify-center cursor-pointer ${itemClass}`;
  const setLink = (key, label) => {
    const v = window.prompt(`${label} link (leave empty to remove):`, links[key] || "https://");
    if (v === null) return;
    let url = v.trim();
    if (url === "https://") url = "";
    if (url && !/^https?:\/\//i.test(url)) url = `https://${url}`;
    onUpdateHeader?.({ socialLinks: { ...links, [key]: url } });
  };
  return (
    <div className="flex gap-3">
      {SOCIALS.map(({ key, Icon, label }) => {
        const url = links[key];
        if (previewMode) {
          return url
            ? <a key={key} href={url} target="_blank" rel="noopener noreferrer" aria-label={label} className={base}><Icon className="w-4 h-4" /></a>
            : <span key={key} aria-label={label} className={`${base} opacity-50 cursor-default`}><Icon className="w-4 h-4" /></span>;
        }
        return (
          <button key={key} type="button" aria-label={label} title={url ? `${label}: ${url} (click to change)` : `Click to add your ${label} link`} onClick={() => setLink(key, label)} className={base}>
            <Icon className="w-4 h-4" />
            <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border border-white" style={{ background: url ? "#22c55e" : "#f59e0b" }} />
          </button>
        );
      })}
    </div>
  );
}


export function GymSiteFooter({ siteName = "IRONPEAK", previewMode, headerData = {}, onUpdateHeader }) {
  const brand = headerData.siteName || siteName;
  const cols = headerData.gymFooter || [
    { title: "COMPANY", items: ["Press", "Careers", "Privacy Policy", "Terms & Conditions", "Sitemap"] },
    { title: "GYMS", items: ["Find a Gym", "Own a Gym", "Franchise Login"] },
    { title: "MEMBERS", items: ["The App", "FAQs", "Contact Us", "Corporate Membership"] },
  ];
  const setCol = (i, patch) => onUpdateHeader?.({ gymFooter: cols.map((c, j) => (j === i ? { ...c, ...patch } : c)) });
  return (
    <footer data-keep-color="true" className="w-full border-t border-black/10" style={{ background: "#ffffff", color: INK, fontFamily: FONT }}>
      <div className="max-w-[1320px] mx-auto px-4 sm:px-8 py-12 grid grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr] gap-8">
        <div className="col-span-2 lg:col-span-1">
          <div className="flex items-center gap-2">
            <span className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: LIME }}><Dumbbell className="w-5 h-5" style={{ color: INK }} /></span>
            <Editable tag="span" value={brand} onChange={(v) => onUpdateHeader?.({ siteName: v })} previewMode={previewMode} className="text-[20px] font-black tracking-[.12em]" style={{ color: INK }} />
          </div>
          <div className="mt-5"><SocialLinks headerData={headerData} onUpdateHeader={onUpdateHeader} previewMode={previewMode} /></div>
          <p className="mt-6 text-[13px] font-bold">Download our app</p>
          <div className="mt-2 flex gap-2">{["App Store", "Google Play"].map((s) => <span key={s} className="px-4 py-2 rounded-lg border border-black/20 text-[12px] font-semibold cursor-pointer hover:bg-black/5 transition-colors">{s}</span>)}</div>
        </div>
        {cols.map((c, i) => (
          <div key={i}>
            <Editable tag="p" value={c.title} onChange={(v) => setCol(i, { title: v })} previewMode={previewMode} className="block text-[12px] font-extrabold tracking-[.2em] mb-4" style={{ color: "#4d7c0f" }} />
            <ul className="space-y-2.5">{c.items.map((it, k) => <li key={k}><Editable value={it} onChange={(v) => setCol(i, { items: c.items.map((x, j) => (j === k ? v : x)) })} previewMode={previewMode} className="text-[13px] hover:text-[#4d7c0f] cursor-pointer transition-colors" style={{ color: "#4b5563" }} /></li>)}</ul>
          </div>
        ))}
      </div>
      <div className="border-t border-black/10 py-5 text-center text-[12px]" style={{ color: "#8b8b96" }}>© {new Date().getFullYear()} {brand}. All rights reserved.</div>
    </footer>
  );
}

export { GymPic };