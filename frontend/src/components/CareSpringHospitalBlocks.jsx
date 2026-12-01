import { SocialIcon } from "./SocialLinksKit.jsx";
import MapBlock from "./MapBlock.jsx";
import React, { useEffect, useRef, useState } from "react";
import {
  Search, Phone, MapPin, CheckCircle2, Mail, User, Calendar, Clock, Siren, Ambulance, ArrowRight, ChevronLeft, ChevronRight,
  Star, Quote, HeartPulse, Brain, Bone, Baby, Eye, Stethoscope, Activity, Microscope, Pill, ShieldCheck,
  Facebook, Twitter, Instagram, Youtube, Linkedin,
} from "lucide-react";
import { EditableImage, DblEditable, LogoUploadChip, plainText } from "./templateEditKit.jsx";
import { useCafeTheme, CARE_THEME, ListAdd, RemoveChip, useHeroSlides, HeroToolbar, HeroDots, hexOr } from "./CafeThemeKit.jsx";

/**
 * CareSpring Hospitals — an original multi-specialty hospital template.
 * Header with emergency strip + shrinking sticky nav, hero with booking tabs, animated stats,
 * specialties, doctors, health-check packages, testimonials, news, locations and a footer.
 * Branding is generic; all copy and photos are placeholders you can edit in the CMS.
 */

const C = {
  main: "var(--cs-main, #0b7a75)",
  deep: "var(--cs-deep, #062f33)",
  ink: "var(--cs-ink, #12303a)",
  soft: "var(--cs-soft, #eef7f6)",
  body: "#5b6b73",
  alert: "#d7263d",
};
const HEAD = "var(--cs-head, 'Plus Jakarta Sans', 'Inter', system-ui, sans-serif)";
const SANS = "'Inter', 'Segoe UI', system-ui, sans-serif";

const U = (id, w = 900) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=75`;
export const CS_PHOTOS = {
  hero1: U("photo-1519494026892-80bbd2d6fd0d", 1800),
  hero2: U("photo-1538108149393-fbbd81895907", 1800),
  hero3: U("photo-1576091160399-112ba8d25d1d", 1800),
  doc1: U("photo-1612349317150-e413f6a5b16d", 600),
  doc2: U("photo-1559839734-2b71ea197ec2", 600),
  doc3: U("photo-1537368910025-700350fe46c7", 600),
  doc4: U("photo-1594824476967-48c8b964273f", 600),
  lab: U("photo-1581594693702-fbdc51b2763b"),
  ward: U("photo-1586773860418-d37222d8fce3"),
  care: U("photo-1584515933487-779824d29309"),
  nurse: U("photo-1631217868264-e5b90bb7e133"),
  scan: U("photo-1530497610245-94d3c16cda28"),
  family: U("photo-1511895426328-dc8714191300"),
  yoga: U("photo-1544367567-0f2fcb009e0b"),
  building: U("photo-1587351021759-3e566b6af7cc"),
  patient: U("photo-1666214280557-f1b5022eb634"),
  sCardio: U("photo-1559757175-5700dde675bc", 700),
  sNeuro: U("photo-1576091160550-2173dba999ef", 700),
  sOrtho: U("photo-1551601651-2a8555f1a136", 700),
  sChild: U("photo-1584515933487-779824d29309", 700),
  sEye: U("photo-1579684385127-1ef15d508118", 700),
  sOnco: U("photo-1530497610245-94d3c16cda28", 700),
  sDiag: U("photo-1581594693702-fbdc51b2763b", 700),
  sMed: U("photo-1612349317150-e413f6a5b16d", 700),
};
const SPEC_FALLBACK = { heart: CS_PHOTOS.sCardio, brain: CS_PHOTOS.sNeuro, bone: CS_PHOTOS.sOrtho, baby: CS_PHOTOS.sChild, eye: CS_PHOTOS.sEye, activity: CS_PHOTOS.sOnco, lab: CS_PHOTOS.sDiag, stethoscope: CS_PHOTOS.sMed, pill: CS_PHOTOS.sMed };

const SPECIALTY_ICONS = { heart: HeartPulse, brain: Brain, bone: Bone, baby: Baby, eye: Eye, stethoscope: Stethoscope, activity: Activity, lab: Microscope, pill: Pill };
const ICON_KEYS = Object.keys(SPECIALTY_ICONS);

const STATS = [
  { value: 35, suffix: "+", label: "Years of trusted care" },
  { value: 450, suffix: "+", label: "Specialist doctors" },
  { value: 1200, suffix: "", label: "Beds across centres" },
  { value: 2, suffix: "M+", label: "Patients treated" },
];
const SPECIALTIES = [
  { title: "Cardiology", text: "Heart rhythm, valve and bypass care with 24/7 cath lab.", icon: "heart", image: CS_PHOTOS.sCardio },
  { title: "Neurosciences", text: "Stroke, epilepsy and spine care guided by advanced imaging.", icon: "brain", image: CS_PHOTOS.sNeuro },
  { title: "Orthopaedics", text: "Joint replacement, sports injury and trauma rehabilitation.", icon: "bone", image: CS_PHOTOS.sOrtho },
  { title: "Mother & Child", text: "Maternity, neonatal ICU and paediatric specialities.", icon: "baby", image: CS_PHOTOS.sChild },
  { title: "Eye Care", text: "Cataract, retina and laser vision correction.", icon: "eye", image: CS_PHOTOS.sEye },
  { title: "Oncology", text: "Multidisciplinary cancer care from screening to survivorship.", icon: "activity", image: CS_PHOTOS.sOnco },
  { title: "Diagnostics", text: "Pathology, radiology and genomics under one roof.", icon: "lab", image: CS_PHOTOS.sDiag },
  { title: "Internal Medicine", text: "Primary and preventive care for adults of all ages.", icon: "stethoscope", image: CS_PHOTOS.sMed },
];
const DOCTORS = [
  { name: "Dr. Ananya Rao", role: "Senior Consultant · Cardiology", exp: "18 yrs experience", image: CS_PHOTOS.doc1 },
  { name: "Dr. Rohan Mehta", role: "Head · Neurosciences", exp: "22 yrs experience", image: CS_PHOTOS.doc2 },
  { name: "Dr. Priya Nair", role: "Consultant · Obstetrics", exp: "15 yrs experience", image: CS_PHOTOS.doc3 },
  { name: "Dr. Kabir Shah", role: "Director · Orthopaedics", exp: "20 yrs experience", image: CS_PHOTOS.doc4 },
];
const PACKAGES = [
  { title: "Essential Health Check", price: "₹1,999", text: "Blood profile, ECG, chest X-ray and a doctor consultation.", image: CS_PHOTOS.lab, tag: "Popular" },
  { title: "Heart Wellness Package", price: "₹4,499", text: "Lipid profile, echo, treadmill test and cardiologist review.", image: CS_PHOTOS.scan },
  { title: "Senior Citizen Package", price: "₹5,999", text: "Comprehensive screening with bone density and vision tests.", image: CS_PHOTOS.care },
];
const TESTIMONIALS = [
  { quote: "The team explained every step and treated my father like family. We could not have asked for better care.", name: "Meera S.", place: "Cardiac care patient's family" },
  { quote: "From admission to discharge, everything was smooth. The nurses were attentive around the clock.", name: "Arjun K.", place: "Orthopaedic patient" },
  { quote: "Booking, reports and follow-ups were all easy. I felt informed and supported throughout.", name: "Fatima R.", place: "Maternity patient" },
];
const NEWS = [
  { title: "New robotic surgery suite opens at the main campus", date: "12 Sep 2026", text: "Smaller incisions and faster recovery for joint and abdominal procedures.", image: CS_PHOTOS.ward },
  { title: "Free community heart-screening camp this weekend", date: "02 Sep 2026", text: "Walk in for a blood pressure, sugar and ECG check at no cost.", image: CS_PHOTOS.family },
  { title: "Five daily habits that protect your heart", date: "25 Aug 2026", text: "Our cardiologists share simple, evidence-based lifestyle changes.", image: CS_PHOTOS.yoga },
];
const LOCATIONS = [
  { name: "Main Campus", address: "100 Wellness Avenue, City Centre", phone: "+00 000 000 0001", image: CS_PHOTOS.building },
  { name: "North Clinic", address: "22 Garden Road, North District", phone: "+00 000 000 0002", image: CS_PHOTOS.nurse },
  { name: "Lakeside Centre", address: "8 Lake View Street, East Side", phone: "+00 000 000 0003", image: CS_PHOTOS.patient },
];

function useCareStyles() {
  useEffect(() => {
    if (document.getElementById("cs-fonts")) return;
    const l = document.createElement("link");
    l.id = "cs-fonts";
    l.rel = "stylesheet";
    l.href = "https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@500;600;700;800&family=Inter:wght@400;500;600&display=swap";
    document.head.appendChild(l);
    const s = document.createElement("style");
    s.id = "cs-anim";
    s.textContent = `
      @keyframes cs-kenburns { from { transform: scale(1); } to { transform: scale(1.08); } }
      @keyframes cs-rise { from { opacity: 0; transform: translateY(26px); } to { opacity: 1; transform: none; } }
      @keyframes cs-pulse { 0% { box-shadow: 0 0 0 0 rgba(215,38,61,.55); } 70% { box-shadow: 0 0 0 12px rgba(215,38,61,0); } 100% { box-shadow: 0 0 0 0 rgba(215,38,61,0); } }
      .cs-kb img { animation: cs-kenburns 9s ease-out both; }
      .cs-rise { animation: cs-rise .8s cubic-bezier(.2,.7,.2,1) both; }
      .cs-pulse { animation: cs-pulse 2s infinite; }
      .cs-lift { transition: transform .3s ease, box-shadow .3s ease; }
      .cs-lift:hover { transform: translateY(-6px); box-shadow: 0 18px 38px rgba(6,47,51,.14); }
      .cs-zoom img { transition: transform .6s ease; }
      .cs-zoom:hover img { transform: scale(1.07); }
      /* Dark sections: force light text no matter what the editor/page styles say */
      .dn-dark, .dn-dark p, .dn-dark h1, .dn-dark h2, .dn-dark h3, .dn-dark h4, .dn-dark h5, .dn-dark span, .dn-dark a, .dn-dark li, .dn-dark div { color: #ffffff !important; }
      .dn-dark .dn-keep, .dn-dark .dn-keep * { color: var(--cs-main, #2f7de1) !important; }
      @media (prefers-reduced-motion: reduce) { .cs-kb img, .cs-rise, .cs-pulse { animation: none !important; } .cs-lift, .cs-zoom img { transition: none !important; } }
    `;
    document.head.appendChild(s);
  }, []);
}

/** Fades/slides children in as they scroll into view (always visible while editing). */
function Reveal({ children, delay = 0, previewMode, className = "" }) {
  const ref = useRef(null);
  const [seen, setSeen] = useState(!previewMode);
  useEffect(() => {
    if (!previewMode) { setSeen(true); return undefined; }
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") { setSeen(true); return undefined; }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSeen(true); io.disconnect(); } }, { threshold: 0.15 });
    io.observe(el);
    return () => io.disconnect();
  }, [previewMode]);
  return (
    <div ref={ref} className={className} style={previewMode ? { opacity: seen ? 1 : 0, transform: seen ? "none" : "translateY(26px)", transition: `opacity .7s ease ${delay}ms, transform .7s ease ${delay}ms` } : undefined}>
      {children}
    </div>
  );
}

/** Counts up to `to` once visible. */
function Counter({ to, suffix = "", previewMode }) {
  const ref = useRef(null);
  const [n, setN] = useState(previewMode ? 0 : to);
  useEffect(() => {
    if (!previewMode) { setN(to); return undefined; }
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") { setN(to); return undefined; }
    let raf;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      const t0 = performance.now();
      const tick = (t) => {
        const p = Math.min((t - t0) / 1600, 1);
        setN(Math.round(to * (1 - Math.pow(1 - p, 3))));
        if (p < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    }, { threshold: 0.4 });
    io.observe(el);
    return () => { io.disconnect(); cancelAnimationFrame(raf); };
  }, [to, previewMode]);
  return <span ref={ref}>{n.toLocaleString()}{suffix}</span>;
}

/** Any "Book…" button calls this; the header (which owns page navigation) listens and opens the booking page. */
const BOOK_EVENT = "cs-book";
export const goBook = (detail = {}) => {
  if (typeof window === "undefined") return;
  window.__csPrefill = detail;
  window.dispatchEvent(new CustomEvent(BOOK_EVENT, { detail }));
};

const addTo = (onUpdate, key, defaults, item) => onUpdate?.((cur) => ({ [key]: [...(cur[key] ?? defaults), item] }));
const removeAt = (onUpdate, key, defaults, i) => onUpdate?.((cur) => ({ [key]: (cur[key] ?? defaults).filter((_, k) => k !== i) }));
const patchList = (onUpdate, key, defaults) => (i, patch) =>
  onUpdate?.((cur) => ({ [key]: (cur[key] ?? defaults).map((it, k) => (k === i ? { ...it, ...patch } : it)) }));
const setField = (onUpdate, key) => (v) => onUpdate?.(() => ({ [key]: v }));
const AddRow = ({ children }) => <div className="max-w-[1180px] mx-auto mt-6 flex justify-center">{children}</div>;

const Eyebrow = ({ children, onChange, previewMode, light }) => (
  <DblEditable value={children} previewMode={previewMode} onChange={onChange}
    className="block text-[12px] font-bold uppercase tracking-[0.18em] mb-2" style={{ color: light ? "#9be7df" : C.main, fontFamily: SANS }} />
);
const Heading = ({ children, onChange, previewMode, light, className = "", center }) => (
  <DblEditable tag="h2" value={children} previewMode={previewMode} onChange={onChange}
    className={`block text-[28px] sm:text-[38px] font-extrabold leading-[1.15] ${className}`}
    style={{ fontFamily: HEAD, color: light ? "#fff" : C.ink, textAlign: center ? "center" : "left" }} />
);
const Para = ({ children, onChange, previewMode, className = "", light }) => (
  <DblEditable tag="p" value={children} previewMode={previewMode} onChange={onChange}
    className={`block text-[14.5px] leading-[1.75] ${className}`} style={{ color: light ? "#cfe6e4" : C.body, fontFamily: SANS }} />
);
const Btn = ({ children, onChange, previewMode, ghost, className = "", onClick }) => (
  <span onClick={onClick} className={`inline-flex items-center gap-2 px-6 py-3 rounded-full text-[13.5px] font-semibold cursor-pointer transition hover:opacity-90 hover:-translate-y-0.5 ${className}`}
    style={ghost ? { border: "1.5px solid rgba(255,255,255,.85)", color: "#fff", fontFamily: SANS } : { background: C.main, color: "#fff", fontFamily: SANS }}>
    <DblEditable value={children} previewMode={previewMode} onChange={onChange} /> <ArrowRight size={15} />
  </span>
);
const SectionHead = ({ block, onUpdate, previewMode, eyebrow, title, text, center }) => (
  <div className={`max-w-[1180px] mx-auto px-4 mb-10 ${center ? "text-center" : "flex flex-col md:flex-row md:items-end md:justify-between gap-4"}`}>
    <div className={center ? "max-w-[640px] mx-auto" : ""}>
      <Eyebrow previewMode={previewMode} onChange={setField(onUpdate, "eyebrow")}>{block.eyebrow ?? eyebrow}</Eyebrow>
      <Heading center={center} previewMode={previewMode} onChange={setField(onUpdate, "title")}>{block.title ?? title}</Heading>
    </div>
    {text !== undefined && <Para className={center ? "max-w-[640px] mx-auto mt-3" : "md:max-w-[380px]"} previewMode={previewMode} onChange={setField(onUpdate, "text")}>{block.text ?? text}</Para>}
  </div>
);

/* ───────────────────────── social links (shared by header strip + footer) ───────────────────────── */
const SOCIAL_KEYS = ["facebook", "twitter", "instagram", "youtube", "linkedin"];

function SocialLinks({ headerData = {}, onUpdateHeader, previewMode, size = 16, box = "w-9 h-9" }) {
  return (
    <div className="flex gap-2.5">
      {SOCIAL_KEYS.map((k) => (
        <SocialIcon key={k} platform={k} size={size} fallback={headerData.csSocial?.[k]} headerData={headerData} onUpdateHeader={onUpdateHeader} previewMode={previewMode}
          className={`${box} rounded-full bg-white/10 hover:bg-white/25 flex items-center justify-center transition hover:-translate-y-0.5 text-white`} />
      ))}
    </div>
  );
}

/* ───────────────────────── header ───────────────────────── */
export function CareSiteHeader({ siteName = "CareSpring", pages = [], currentPageId, onSelectPage, previewMode, headerData = {}, onUpdateHeader }) {
  useCareStyles();
  useCafeTheme(CARE_THEME, headerData);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  const navLabels = headerData.navLabels || {};
  const setNavLabel = (id, v) => onUpdateHeader?.((prev) => ({ ...prev, navLabels: { ...(prev.navLabels || {}), [id]: String(v || "").trim() } }));
  const home = pages[0];
  const compact = previewMode && scrolled;
  useEffect(() => {
    const open = () => {
      const bp = pages.find((p) => /book/i.test(p.name || ""));
      if (bp && bp.id !== currentPageId) { onSelectPage?.(bp.id); window.scrollTo({ top: 0 }); return; }
      document.getElementById("cs-booking")?.scrollIntoView({ behavior: "smooth", block: "start" });
    };
    window.addEventListener(BOOK_EVENT, open);
    return () => window.removeEventListener(BOOK_EVENT, open);
  }, [pages, currentPageId, onSelectPage]);
  return (
    <header className="w-full sticky top-0 z-30 bg-white" style={{ fontFamily: SANS, boxShadow: compact ? "0 6px 22px rgba(6,47,51,.12)" : "0 1px 0 rgba(0,0,0,.06)", transition: "box-shadow .3s" }}>
      <div className="w-full overflow-hidden transition-all duration-300" style={{ background: C.deep, maxHeight: compact ? 0 : 40 }}>
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 h-[40px] flex items-center justify-between text-[12px] text-white/90">
          <span className="flex items-center gap-2"><Siren size={14} className="text-red-400" />
            <DblEditable value={headerData.csEmergencyLabel || "24×7 Emergency"} previewMode={previewMode} onChange={(v) => onUpdateHeader?.({ csEmergencyLabel: v })} />
            <DblEditable value={headerData.csEmergency || "+00 000 000 0000"} previewMode={previewMode} onChange={(v) => onUpdateHeader?.({ csEmergency: v })} className="font-bold" />
          </span>
          <span className="hidden sm:flex items-center gap-5">
            <span className="flex items-center gap-1.5"><Ambulance size={14} /><DblEditable value={headerData.csAmbulance || "Ambulance: 000 000"} previewMode={previewMode} onChange={(v) => onUpdateHeader?.({ csAmbulance: v })} /></span>
            <DblEditable value={headerData.csReports || "Patient Portal"} previewMode={previewMode} onChange={(v) => onUpdateHeader?.({ csReports: v })} />
            <SocialLinks headerData={headerData} onUpdateHeader={onUpdateHeader} previewMode={previewMode} size={13} box="w-6 h-6" />
          </span>
        </div>
      </div>
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 flex items-center justify-between gap-4 transition-all duration-300" style={{ height: compact ? 56 : 72 }}>
        <div className="flex items-center gap-2 shrink-0 whitespace-nowrap">
          <div className="cursor-pointer flex items-center gap-2" onClick={() => home && onSelectPage?.(home.id)}>
            {headerData.csLogo ? (
              <div className="h-[38px] w-[120px]"><EditableImage src={headerData.csLogo} alt={siteName} previewMode={previewMode} className="w-full h-full object-contain object-left" onChange={(v) => onUpdateHeader?.({ csLogo: v })} /></div>
            ) : (
              <>
                <span className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: C.main }}><HeartPulse size={20} color="#fff" /></span>
                <DblEditable value={headerData.siteName || siteName} previewMode={previewMode} onChange={(v) => onUpdateHeader?.({ siteName: v })}
                  className="text-[22px] font-extrabold" style={{ fontFamily: HEAD, color: C.ink }} />
              </>
            )}
          </div>
          <LogoUploadChip value={headerData.csLogo} onChange={(v) => onUpdateHeader?.({ csLogo: v })} previewMode={previewMode} />
        </div>
        <nav className="hidden lg:flex flex-1 min-w-0 items-center justify-center gap-5 xl:gap-7 text-[14px] font-semibold whitespace-nowrap" style={{ color: C.ink }}>
          {pages.filter((p) => !/book/i.test(p.name || "")).map((p) => {
            const active = currentPageId != null && p.id === currentPageId;
            return (
              <DblEditable key={p.id} value={navLabels[p.id] || p.name} previewMode={previewMode} onChange={(v) => setNavLabel(p.id, v)}
                onClick={() => onSelectPage?.(p.id)} className="py-1 hover:opacity-70 whitespace-nowrap"
                style={{ borderBottom: active ? `2px solid ${C.main}` : "2px solid transparent", color: active ? C.main : undefined }} />
            );
          })}
        </nav>
        <span onClick={() => goBook()} className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-[13px] font-semibold text-white cursor-pointer hover:opacity-90 whitespace-nowrap shrink-0" style={{ background: C.main }}>
          <Calendar size={15} /><DblEditable value={headerData.csBook || "Book Appointment"} previewMode={previewMode} onChange={(v) => onUpdateHeader?.({ csBook: v })} />
        </span>
      </div>
      <nav className="lg:hidden flex flex-wrap justify-center gap-x-4 gap-y-1 pb-2 text-[12px] font-semibold" style={{ color: C.ink }}>
        {pages.map((p) => <span key={p.id} className="cursor-pointer" onClick={() => onSelectPage?.(p.id)}>{plainText(navLabels[p.id]) || p.name}</span>)}
      </nav>
    </header>
  );
}

/* ───────────────────────── hero with booking tabs ───────────────────────── */
export function CareHeroBlock({ block, onUpdate, previewMode }) {
  useCareStyles();
  const f = (k) => setField(onUpdate, k);
  const hs = useHeroSlides(block, onUpdate, previewMode, CS_PHOTOS.hero1, 6500);
  const { cur } = hs;
  const textColor = hexOr(cur.color, "#ffffff");
  const banner = block.size === "banner";
  const [tab, setTab] = useState(0);
  const tabs = ["Find a Doctor", "Book Appointment", "Health Checkup"];
  const fields = [
    ["Specialty or doctor name", "Location"],
    ["Your name", "Preferred date"],
    ["Package", "Mobile number"],
  ][tab];
  return (
    <section className="relative w-full" style={{ background: cur.bg || C.deep }}>
      <div className="relative w-full overflow-hidden" style={{ height: banner ? 300 : 560 }}>
        <div key={hs.i} className="absolute inset-0 cs-kb"><EditableImage src={cur.image} alt="Hero" previewMode={previewMode} onChange={(v) => hs.patchSlide({ image: v })} /></div>
        <div className="absolute inset-0 pointer-events-none" style={cur.bg ? { background: cur.bg, opacity: 0.5 } : { background: "linear-gradient(100deg, rgba(6,47,51,.88) 0%, rgba(6,47,51,.55) 55%, rgba(6,47,51,.15) 100%)" }} />
        <HeroToolbar hs={hs} previewMode={previewMode} />
        <div className="relative z-10 h-full max-w-[1180px] mx-auto px-6 flex flex-col justify-center">
          <span className="cs-rise inline-flex w-fit items-center gap-2 px-3 py-1.5 rounded-full text-[12px] font-semibold bg-white/15 backdrop-blur text-white mb-4" style={{ fontFamily: SANS }}>
            <ShieldCheck size={14} /><DblEditable value={block.badge ?? "Accredited multi-specialty care"} previewMode={previewMode} onChange={f("badge")} />
          </span>
          <DblEditable tag="h1" value={block.title || "Compassionate care, trusted by generations"} previewMode={previewMode} onChange={f("title")}
            className="cs-rise block max-w-[680px] text-[34px] sm:text-[54px] font-extrabold leading-[1.08]" style={{ fontFamily: HEAD, color: textColor, animationDelay: ".1s" }} />
          <DblEditable tag="p" value={block.subtitle ?? "Expert doctors, advanced technology and a team that treats you like family — all in one place."} previewMode={previewMode} onChange={f("subtitle")}
            className="cs-rise block mt-4 max-w-[560px] text-[16px] leading-relaxed" style={{ fontFamily: SANS, color: textColor, opacity: 0.92, animationDelay: ".25s" }} />
          {!banner && (
            <div className="cs-rise mt-7 flex flex-wrap gap-3" style={{ animationDelay: ".4s" }}>
              <Btn onClick={() => goBook()} previewMode={previewMode} onChange={f("cta1")}>{block.cta1 ?? "Book Appointment"}</Btn>
              <Btn ghost previewMode={previewMode} onChange={f("cta2")}>{block.cta2 ?? "Explore Specialties"}</Btn>
            </div>
          )}
        </div>
        <HeroDots hs={hs} />
      </div>
      {!banner && (
        <div className="relative z-20 max-w-[1020px] mx-auto px-4 -mt-14 pb-2">
          <div className="bg-white rounded-2xl overflow-hidden" style={{ boxShadow: "0 22px 50px rgba(6,47,51,.22)", fontFamily: SANS }}>
            <div className="flex border-b" style={{ borderColor: "#e5ecee" }}>
              {tabs.map((t, k) => (
                <button key={t} type="button" onClick={() => setTab(k)} className="flex-1 py-3.5 text-[13px] font-semibold transition"
                  style={{ color: tab === k ? C.main : "#6b7c83", borderBottom: tab === k ? `3px solid ${C.main}` : "3px solid transparent", background: tab === k ? C.soft : "#fff" }}>{t}</button>
              ))}
            </div>
            <div className="p-4 sm:p-5 grid grid-cols-1 sm:grid-cols-[1fr_1fr_auto] gap-3">
              {fields.map((ph) => (
                <div key={ph} className="flex items-center gap-2 px-4 py-3 rounded-xl border text-[13.5px] text-gray-400" style={{ borderColor: "#dbe5e8" }}>
                  <Search size={16} /> {ph}
                </div>
              ))}
              <span onClick={() => tab > 0 && goBook()} className="inline-flex items-center justify-center gap-2 px-7 py-3 rounded-xl text-[14px] font-semibold text-white cursor-pointer hover:opacity-90" style={{ background: C.main }}>
                <DblEditable value={block.searchBtn ?? "Search"} previewMode={previewMode} onChange={f("searchBtn")} />
              </span>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

/* ───────────────────────── animated stats ───────────────────────── */
export function CareStatsBlock({ block, onUpdate, previewMode }) {
  useCareStyles();
  const items = block.items ?? STATS;
  const upd = patchList(onUpdate, "items", STATS);
  return (
    <section className="w-full px-4 pt-16 pb-6 bg-white">
      <div className="max-w-[1180px] mx-auto grid grid-cols-2 lg:grid-cols-4 gap-4">
        {items.map((s, k) => (
          <Reveal key={k} previewMode={previewMode} delay={k * 90}>
            <div className="relative group/item text-center rounded-2xl py-8 px-4 cs-lift" style={{ background: C.soft }}>
              <RemoveChip previewMode={previewMode} onClick={() => removeAt(onUpdate, "items", STATS, k)} />
              <div className="text-[40px] sm:text-[48px] font-extrabold leading-none" style={{ fontFamily: HEAD, color: C.main }}>
                <Counter to={Number(s.value) || 0} suffix={s.suffix} previewMode={previewMode} />
              </div>
              {!previewMode && (
                <div className="mt-2 flex justify-center gap-2 text-[11px]">
                  <input type="number" value={s.value} onChange={(e) => upd(k, { value: Number(e.target.value) })} className="w-20 px-1 border rounded" />
                  <input value={s.suffix} onChange={(e) => upd(k, { suffix: e.target.value })} className="w-12 px-1 border rounded" />
                </div>
              )}
              <DblEditable tag="p" value={s.label} previewMode={previewMode} onChange={(v) => upd(k, { label: v })} className="block mt-2 text-[13.5px] font-medium" style={{ color: C.body, fontFamily: SANS }} />
            </div>
          </Reveal>
        ))}
      </div>
      <AddRow><ListAdd previewMode={previewMode} label="Add stat" onClick={() => addTo(onUpdate, "items", STATS, { value: 100, suffix: "+", label: "New statistic" })} /></AddRow>
    </section>
  );
}

/* ───────────────────────── specialties ───────────────────────── */
export function CareSpecialtiesBlock({ block, onUpdate, previewMode }) {
  useCareStyles();
  const items = block.items ?? SPECIALTIES;
  const upd = patchList(onUpdate, "items", SPECIALTIES);
  return (
    <section className="w-full bg-white py-16 sm:py-20 px-4">
      <SectionHead block={block} onUpdate={onUpdate} previewMode={previewMode} eyebrow="Centres of excellence" title="Specialties built around you" text="Integrated teams, modern technology and personal attention for every condition." />
      <div className="max-w-[1180px] mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {items.map((s, k) => {
          return (
            <Reveal key={k} previewMode={previewMode} delay={(k % 4) * 80}>
              <div className="relative group/item h-full rounded-2xl border overflow-hidden cs-lift cs-zoom bg-white" style={{ borderColor: "#e3eced" }}>
                <RemoveChip previewMode={previewMode} onClick={() => removeAt(onUpdate, "items", SPECIALTIES, k)} />
                <div className="aspect-[16/10] overflow-hidden">
                  <EditableImage src={s.image || SPEC_FALLBACK[s.icon] || CS_PHOTOS.care} alt={s.title} previewMode={previewMode} onChange={(v) => upd(k, { image: v })} />
                </div>
                <div className="p-6">
                <DblEditable tag="h3" value={s.title} previewMode={previewMode} onChange={(v) => upd(k, { title: v })} className="block text-[17px] font-bold" style={{ fontFamily: HEAD, color: C.ink }} />
                <Para className="mt-2" previewMode={previewMode} onChange={(v) => upd(k, { text: v })}>{s.text}</Para>
                <span className="inline-flex items-center gap-1 mt-4 text-[13px] font-semibold" style={{ color: C.main, fontFamily: SANS }}>Learn more <ArrowRight size={14} /></span>
                </div>
              </div>
            </Reveal>
          );
        })}
      </div>
      <AddRow><ListAdd previewMode={previewMode} label="Add specialty" onClick={() => addTo(onUpdate, "items", SPECIALTIES, { title: "New specialty", text: "Describe this department.", icon: "stethoscope", image: CS_PHOTOS.sMed })} /></AddRow>
    </section>
  );
}

/* ───────────────────────── doctors ───────────────────────── */
export function CareDoctorsBlock({ block, onUpdate, previewMode }) {
  useCareStyles();
  const items = block.items ?? DOCTORS;
  const upd = patchList(onUpdate, "items", DOCTORS);
  return (
    <section className="w-full py-16 sm:py-20 px-4" style={{ background: C.soft }}>
      <SectionHead block={block} onUpdate={onUpdate} previewMode={previewMode} eyebrow="Our experts" title="Meet our specialist doctors" text="Experienced consultants who combine clinical excellence with a caring approach." />
      <div className="max-w-[1180px] mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {items.map((d, k) => (
          <Reveal key={k} previewMode={previewMode} delay={(k % 4) * 80}>
            <div className="relative group/item bg-white rounded-2xl overflow-hidden cs-lift cs-zoom">
              <RemoveChip previewMode={previewMode} onClick={() => removeAt(onUpdate, "items", DOCTORS, k)} />
              <div className="aspect-[4/4.4] overflow-hidden"><EditableImage src={d.image} alt={d.name} previewMode={previewMode} onChange={(v) => upd(k, { image: v })} /></div>
              <div className="p-5">
                <DblEditable tag="h3" value={d.name} previewMode={previewMode} onChange={(v) => upd(k, { name: v })} className="block text-[17px] font-bold" style={{ fontFamily: HEAD, color: C.ink }} />
                <DblEditable tag="p" value={d.role} previewMode={previewMode} onChange={(v) => upd(k, { role: v })} className="block mt-1 text-[13px] font-semibold" style={{ color: C.main, fontFamily: SANS }} />
                <DblEditable tag="p" value={d.exp} previewMode={previewMode} onChange={(v) => upd(k, { exp: v })} className="block mt-1 text-[12.5px]" style={{ color: C.body, fontFamily: SANS }} />
                <span onClick={() => goBook({ doctor: d.name, department: d.role })} className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-[12.5px] font-semibold text-white cursor-pointer" style={{ background: C.main, fontFamily: SANS }}><Calendar size={13} /> Book visit</span>
              </div>
            </div>
          </Reveal>
        ))}
      </div>
      <AddRow><ListAdd previewMode={previewMode} label="Add doctor" onClick={() => addTo(onUpdate, "items", DOCTORS, { name: "Dr. New Name", role: "Consultant · Department", exp: "10 yrs experience", image: CS_PHOTOS.doc1 })} /></AddRow>
    </section>
  );
}

/* ───────────────────────── health packages ───────────────────────── */
export function CarePackagesBlock({ block, onUpdate, previewMode }) {
  useCareStyles();
  const items = block.items ?? PACKAGES;
  const upd = patchList(onUpdate, "items", PACKAGES);
  return (
    <section className="w-full bg-white py-16 sm:py-20 px-4">
      <SectionHead block={block} onUpdate={onUpdate} previewMode={previewMode} eyebrow="Preventive care" title="Health check packages" text="Know your numbers early. Choose a package, book online and get reports digitally." />
      <div className="max-w-[1180px] mx-auto grid grid-cols-1 md:grid-cols-3 gap-6">
        {items.map((p, k) => (
          <Reveal key={k} previewMode={previewMode} delay={k * 100}>
            <div className="relative group/item rounded-2xl overflow-hidden border cs-lift cs-zoom bg-white h-full flex flex-col" style={{ borderColor: "#e3eced" }}>
              <RemoveChip previewMode={previewMode} onClick={() => removeAt(onUpdate, "items", PACKAGES, k)} />
              <div className="relative aspect-[16/10] overflow-hidden">
                <EditableImage src={p.image} alt={p.title} previewMode={previewMode} onChange={(v) => upd(k, { image: v })} />
                {p.tag && <span className="absolute top-3 left-3 px-3 py-1 rounded-full text-[11px] font-bold text-white" style={{ background: C.alert }}>{p.tag}</span>}
              </div>
              <div className="p-6 flex-1 flex flex-col">
                <DblEditable tag="h3" value={p.title} previewMode={previewMode} onChange={(v) => upd(k, { title: v })} className="block text-[19px] font-bold" style={{ fontFamily: HEAD, color: C.ink }} />
                <Para className="mt-2 flex-1" previewMode={previewMode} onChange={(v) => upd(k, { text: v })}>{p.text}</Para>
                <div className="mt-5 flex items-center justify-between">
                  <DblEditable value={p.price} previewMode={previewMode} onChange={(v) => upd(k, { price: v })} className="text-[24px] font-extrabold" style={{ fontFamily: HEAD, color: C.main }} />
                  <span onClick={() => goBook({ reason: p.title })} className="px-5 py-2 rounded-full text-[13px] font-semibold text-white cursor-pointer" style={{ background: C.deep, fontFamily: SANS }}>Book now</span>
                </div>
              </div>
            </div>
          </Reveal>
        ))}
      </div>
      <AddRow><ListAdd previewMode={previewMode} label="Add package" onClick={() => addTo(onUpdate, "items", PACKAGES, { title: "New package", price: "₹0", text: "List what is included.", image: CS_PHOTOS.lab })} /></AddRow>
    </section>
  );
}

/* ───────────────────────── emergency call-out ───────────────────────── */
export function CareEmergencyBlock({ block, onUpdate, previewMode }) {
  useCareStyles();
  const f = (k) => setField(onUpdate, k);
  return (
    <section className="w-full px-4 py-14" style={{ background: C.deep }}>
      <div className="max-w-[1180px] mx-auto grid md:grid-cols-[1fr_auto] gap-8 items-center">
        <div>
          <Eyebrow light previewMode={previewMode} onChange={f("eyebrow")}>{block.eyebrow ?? "Emergency & trauma"}</Eyebrow>
          <Heading light previewMode={previewMode} onChange={f("title")}>{block.title ?? "Every second counts. We are open 24×7."}</Heading>
          <Para light className="mt-3 max-w-[560px]" previewMode={previewMode} onChange={f("text")}>{block.text ?? "A dedicated emergency team, ICU, trauma bay and ambulance fleet are ready day and night."}</Para>
        </div>
        <div className="flex flex-col items-start md:items-end gap-3">
          <span className="cs-pulse inline-flex items-center gap-3 px-7 py-4 rounded-full text-white text-[20px] font-extrabold" style={{ background: C.alert, fontFamily: HEAD }}>
            <Phone size={22} /><DblEditable value={block.phone ?? "+00 000 000 0000"} previewMode={previewMode} onChange={f("phone")} />
          </span>
          <span className="text-[12.5px] text-white/70" style={{ fontFamily: SANS }}><DblEditable value={block.note ?? "Ambulance available across the city"} previewMode={previewMode} onChange={f("note")} /></span>
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────── testimonials ───────────────────────── */
export function CareTestimonialsBlock({ block, onUpdate, previewMode }) {
  useCareStyles();
  const items = block.items ?? TESTIMONIALS;
  const upd = patchList(onUpdate, "items", TESTIMONIALS);
  const [i, setI] = useState(0);
  const idx = Math.min(i, items.length - 1);
  useEffect(() => {
    if (!previewMode || items.length < 2) return undefined;
    const t = setInterval(() => setI((x) => (x + 1) % items.length), 6000);
    return () => clearInterval(t);
  }, [previewMode, items.length]);
  const t = items[idx] || items[0];
  if (!t) return null;
  return (
    <section className="w-full py-16 sm:py-20 px-4" style={{ background: C.soft }}>
      <SectionHead center block={block} onUpdate={onUpdate} previewMode={previewMode} eyebrow="Patient stories" title="Trusted by families every day" />
      <div className="max-w-[820px] mx-auto relative">
        <div key={idx} className="cs-rise bg-white rounded-3xl p-8 sm:p-12 text-center relative group/item" style={{ boxShadow: "0 18px 45px rgba(6,47,51,.1)" }}>
          <RemoveChip previewMode={previewMode} onClick={() => { removeAt(onUpdate, "items", TESTIMONIALS, idx); setI(0); }} />
          <Quote size={34} style={{ color: C.main }} className="mx-auto mb-4" />
          <DblEditable tag="p" value={t.quote} previewMode={previewMode} onChange={(v) => upd(idx, { quote: v })} className="block text-[18px] sm:text-[21px] leading-relaxed font-medium" style={{ color: C.ink, fontFamily: HEAD }} />
          <div className="flex justify-center gap-1 mt-5" style={{ color: "#f5a623" }}>{[0, 1, 2, 3, 4].map((s) => <Star key={s} size={16} fill="#f5a623" />)}</div>
          <DblEditable tag="p" value={t.name} previewMode={previewMode} onChange={(v) => upd(idx, { name: v })} className="block mt-3 text-[15px] font-bold" style={{ color: C.ink, fontFamily: SANS }} />
          <DblEditable tag="p" value={t.place} previewMode={previewMode} onChange={(v) => upd(idx, { place: v })} className="block text-[13px]" style={{ color: C.body, fontFamily: SANS }} />
        </div>
        {items.length > 1 && (
          <div className="flex items-center justify-center gap-4 mt-6">
            <button type="button" aria-label="Previous" onClick={() => setI((idx - 1 + items.length) % items.length)} className="w-10 h-10 rounded-full bg-white shadow flex items-center justify-center hover:scale-105 transition"><ChevronLeft size={18} /></button>
            <div className="flex gap-2">{items.map((_, k) => <button key={k} type="button" aria-label={`Story ${k + 1}`} onClick={() => setI(k)} className="h-2 rounded-full transition-all" style={{ width: k === idx ? 24 : 8, background: k === idx ? C.main : "#b8cfcd" }} />)}</div>
            <button type="button" aria-label="Next" onClick={() => setI((idx + 1) % items.length)} className="w-10 h-10 rounded-full bg-white shadow flex items-center justify-center hover:scale-105 transition"><ChevronRight size={18} /></button>
          </div>
        )}
      </div>
      <AddRow><ListAdd previewMode={previewMode} label="Add story" onClick={() => { addTo(onUpdate, "items", TESTIMONIALS, { quote: "Write the patient's words here.", name: "Patient name", place: "Department" }); setI(items.length); }} /></AddRow>
    </section>
  );
}

/* ───────────────────────── news ───────────────────────── */
export function CareNewsBlock({ block, onUpdate, previewMode }) {
  useCareStyles();
  const items = block.items ?? NEWS;
  const upd = patchList(onUpdate, "items", NEWS);
  return (
    <section className="w-full bg-white py-16 sm:py-20 px-4">
      <SectionHead block={block} onUpdate={onUpdate} previewMode={previewMode} eyebrow="News & health tips" title="Latest from our hospital" text="Announcements, community programmes and advice from our doctors." />
      <div className="max-w-[1180px] mx-auto grid grid-cols-1 md:grid-cols-3 gap-6">
        {items.map((n, k) => (
          <Reveal key={k} previewMode={previewMode} delay={k * 100}>
            <article className="relative group/item cs-zoom cs-lift rounded-2xl overflow-hidden border bg-white h-full" style={{ borderColor: "#e3eced" }}>
              <RemoveChip previewMode={previewMode} onClick={() => removeAt(onUpdate, "items", NEWS, k)} />
              <div className="aspect-[16/10] overflow-hidden"><EditableImage src={n.image} alt={n.title} previewMode={previewMode} onChange={(v) => upd(k, { image: v })} /></div>
              <div className="p-6">
                <DblEditable value={n.date} previewMode={previewMode} onChange={(v) => upd(k, { date: v })} className="text-[12px] font-bold uppercase tracking-wider" style={{ color: C.main, fontFamily: SANS }} />
                <DblEditable tag="h3" value={n.title} previewMode={previewMode} onChange={(v) => upd(k, { title: v })} className="block mt-2 text-[18px] font-bold leading-snug" style={{ fontFamily: HEAD, color: C.ink }} />
                <Para className="mt-2" previewMode={previewMode} onChange={(v) => upd(k, { text: v })}>{n.text}</Para>
              </div>
            </article>
          </Reveal>
        ))}
      </div>
      <AddRow><ListAdd previewMode={previewMode} label="Add article" onClick={() => addTo(onUpdate, "items", NEWS, { title: "New article", date: "01 Jan 2026", text: "Write a short summary.", image: CS_PHOTOS.ward })} /></AddRow>
    </section>
  );
}

/* ───────────────────────── locations ───────────────────────── */
export function CareLocationsBlock({ block, onUpdate, previewMode }) {
  useCareStyles();
  const items = block.items ?? LOCATIONS;
  const upd = patchList(onUpdate, "items", LOCATIONS);
  const [sel, setSel] = useState(0);
  const cur = items[Math.min(sel, items.length - 1)] || items[0];
  const mapQ = cur ? `${plainText(cur.name)} ${plainText(cur.address)}` : "";
  // Map block keeps its own fields (mapPlace / mapTitle / mapHeight) so it never clashes with this block's title.
  const mapBlock = { place: block.mapPlace ?? (mapQ.trim() ? { name: mapQ.trim(), lat: null, lon: null } : null), title: block.mapTitle ?? "Find us here", height: block.mapHeight };
  const mapOnUpdate = (fn) => onUpdate?.((c) => {
    const patch = fn({ place: c.mapPlace, title: c.mapTitle, height: c.mapHeight }) || {};
    const out = {};
    if ("place" in patch) out.mapPlace = patch.place;
    if ("title" in patch) out.mapTitle = patch.title;
    if ("height" in patch) out.mapHeight = patch.height;
    return out;
  });
  return (
    <section className="w-full py-16 sm:py-20 px-4" style={{ background: C.soft }}>
      <SectionHead block={block} onUpdate={onUpdate} previewMode={previewMode} eyebrow="Find us" title="Our centres" text="Visit the centre nearest to you. Walk-ins are welcome; appointments are quicker." />
      <div className="max-w-[1180px] mx-auto grid grid-cols-1 md:grid-cols-3 gap-6">
        {items.map((l, k) => (
          <Reveal key={k} previewMode={previewMode} delay={k * 100}>
            <div onClick={() => setSel(k)} className="relative group/item bg-white rounded-2xl overflow-hidden cs-lift cs-zoom h-full cursor-pointer" style={{ outline: k === sel ? `2.5px solid ${C.main}` : "none" }}>
              <RemoveChip previewMode={previewMode} onClick={() => { removeAt(onUpdate, "items", LOCATIONS, k); setSel(0); }} />
              <div className="aspect-[16/9] overflow-hidden"><EditableImage src={l.image} alt={l.name} previewMode={previewMode} onChange={(v) => upd(k, { image: v })} /></div>
              <div className="p-6">
                <DblEditable tag="h3" value={l.name} previewMode={previewMode} onChange={(v) => upd(k, { name: v })} className="block text-[18px] font-bold" style={{ fontFamily: HEAD, color: C.ink }} />
                <p className="mt-3 flex items-start gap-2 text-[13.5px]" style={{ color: C.body, fontFamily: SANS }}><MapPin size={16} className="mt-0.5 shrink-0" style={{ color: C.main }} /><DblEditable value={l.address} previewMode={previewMode} onChange={(v) => upd(k, { address: v })} /></p>
                <p className="mt-2 flex items-center gap-2 text-[13.5px]" style={{ color: C.body, fontFamily: SANS }}><Phone size={16} className="shrink-0" style={{ color: C.main }} /><DblEditable value={l.phone} previewMode={previewMode} onChange={(v) => upd(k, { phone: v })} /></p>
                <p className="mt-2 flex items-center gap-2 text-[13.5px]" style={{ color: C.body, fontFamily: SANS }}><Clock size={16} className="shrink-0" style={{ color: C.main }} />Open 24 hours · Emergency</p>
                <span className="mt-3 inline-flex items-center gap-1 text-[13px] font-semibold" style={{ color: C.main, fontFamily: SANS }}><MapPin size={14} /> {k === sel ? "Showing on map" : "View on map"}</span>
              </div>
            </div>
          </Reveal>
        ))}
      </div>
      {cur && (
        <div className="max-w-[1180px] mx-auto mt-8 rounded-2xl overflow-hidden bg-white" style={{ boxShadow: "0 18px 45px rgba(6,47,51,.12)", color: C.ink }}>
          <MapBlock block={mapBlock} onUpdate={mapOnUpdate} previewMode={previewMode} />
        </div>
      )}
      <AddRow><ListAdd previewMode={previewMode} label="Add centre" onClick={() => addTo(onUpdate, "items", LOCATIONS, { name: "New centre", address: "Street, City", phone: "+00 000 000 0000", image: CS_PHOTOS.building })} /></AddRow>
    </section>
  );
}

/* ───────────────────────── footer ───────────────────────── */
export function CareSiteFooter({ siteName = "CareSpring", previewMode, headerData = {}, onUpdateHeader }) {
  useCareStyles();
  const set = (k) => (v) => onUpdateHeader?.({ [k]: v });
  const cols = [
    ["Quick links", ["Find a Doctor", "Book Appointment", "Health Packages", "Patient Portal"]],
    ["Specialties", ["Cardiology", "Neurosciences", "Orthopaedics", "Mother & Child"]],
    ["Patients", ["Insurance & Billing", "Visitor Guidelines", "International Patients", "Careers"]],
  ];
  return (
    <footer className="w-full text-white" style={{ background: C.deep, fontFamily: SANS, color: "#fff" }}>
      <div className="max-w-[1180px] mx-auto px-6 py-14 grid grid-cols-1 md:grid-cols-[1.4fr_1fr_1fr_1fr] gap-10">
        <div>
          <div className="flex items-center gap-2">
            {headerData.csLogo ? (
              <div className="h-[44px] w-[140px] rounded-md bg-white/95 p-1"><EditableImage src={headerData.csLogo} alt={siteName} previewMode={previewMode} className="w-full h-full object-contain object-left" onChange={set("csLogo")} /></div>
            ) : (
              <>
                <span className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: C.main }}><HeartPulse size={20} color="#fff" /></span>
                <DblEditable value={headerData.siteName || siteName} previewMode={previewMode} onChange={set("siteName")} className="text-[22px] font-extrabold" style={{ fontFamily: HEAD }} />
              </>
            )}
            <LogoUploadChip value={headerData.csLogo} onChange={set("csLogo")} previewMode={previewMode} />
          </div>
          <DblEditable tag="p" value={headerData.csFooterAbout || "Compassionate, evidence-based care for every stage of life, delivered by experienced teams."} previewMode={previewMode} onChange={set("csFooterAbout")} className="dn-dark block mt-4 text-[13.5px] leading-relaxed max-w-[320px]" style={{ color: "rgba(255,255,255,.72)" }} />
          <div className="mt-5"><SocialLinks headerData={headerData} onUpdateHeader={onUpdateHeader} previewMode={previewMode} /></div>
        </div>
        {cols.map(([t, links]) => (
          <div key={t}>
            <h4 className="text-[13px] font-bold uppercase tracking-wider mb-4" style={{ color: "#9be7df" }}>{t}</h4>
            <ul className="space-y-2.5 text-[13.5px] text-white/75">{links.map((l) => <li key={l} onClick={() => /book/i.test(l) && goBook()} className="hover:text-white cursor-pointer">{l}</li>)}</ul>
          </div>
        ))}
      </div>
      <div className="border-t border-white/10">
        <div className="max-w-[1180px] mx-auto px-6 py-5 flex flex-col sm:flex-row justify-between gap-2 text-[12.5px] text-white/60">
          <DblEditable value={headerData.csCopyright || `© ${new Date().getFullYear()} ${headerData.siteName || siteName}. All rights reserved.`} previewMode={previewMode} onChange={set("csCopyright")} />
          <span>Privacy Policy · Terms · Patient Rights</span>
        </div>
      </div>
    </footer>
  );
}

/* ───────────────────────── appointment booking ───────────────────────── */
const SLOTS = ["9:00 – 11:00 AM", "11:00 AM – 1:00 PM", "2:00 – 4:00 PM", "4:00 – 6:00 PM", "Emergency / as soon as possible"];
const matchDept = (role = "") => SPECIALTIES.find((x) => role.toLowerCase().includes(x.title.toLowerCase().split(" ")[0]))?.title || "";

export function CareBookingBlock({ block, onUpdate, previewMode }) {
  useCareStyles();
  const f = (k) => setField(onUpdate, k);
  const pre = (typeof window !== "undefined" && window.__csPrefill) || {};
  const [form, setForm] = useState({ name: "", phone: "", email: "", department: matchDept(pre.department), doctor: pre.doctor || "", date: "", slot: "", reason: pre.reason || "" });
  const [err, setErr] = useState("");
  const [sent, setSent] = useState(false);
  const set = (k) => (e) => setForm((x) => ({ ...x, [k]: e.target.value }));
  useEffect(() => {
    if (typeof window !== "undefined") window.__csPrefill = null;
    const on = (e) => {
      const d = e.detail || {};
      setForm((x) => ({ ...x, doctor: d.doctor ?? x.doctor, department: d.department ? matchDept(d.department) || x.department : x.department, reason: d.reason ?? x.reason }));
      document.getElementById("cs-booking")?.scrollIntoView({ behavior: "smooth", block: "start" });
    };
    window.addEventListener(BOOK_EVENT, on);
    return () => window.removeEventListener(BOOK_EVENT, on);
  }, []);
  const submit = () => {
    if (!form.name.trim() || form.phone.replace(/\D/g, "").length < 7) { setErr("Please enter your name and a valid mobile number."); return; }
    setErr(""); setSent(true);
  };
  const input = "w-full px-4 py-3 rounded-xl border text-[14px] outline-none bg-white focus:ring-2 focus:ring-teal-600/30";
  const bd = { borderColor: "#dbe5e8", color: C.ink, fontFamily: SANS };
  const points = [
    [Phone, block.p1 ?? "We call to confirm within 30 minutes"],
    [Clock, block.p2 ?? "OPD hours: Mon–Sat, 8:00 AM – 8:00 PM"],
    [ShieldCheck, block.p3 ?? "Your details stay private and secure"],
  ];
  return (
    <section id="cs-booking" className="w-full py-16 sm:py-20 px-4" style={{ background: C.soft, scrollMarginTop: 90 }}>
      <div className="max-w-[1100px] mx-auto grid lg:grid-cols-[0.9fr_1.1fr] gap-10 items-start">
        <div>
          <Eyebrow previewMode={previewMode} onChange={f("eyebrow")}>{block.eyebrow ?? "Book an appointment"}</Eyebrow>
          <Heading previewMode={previewMode} onChange={f("title")}>{block.title ?? "See a specialist, at a time that suits you"}</Heading>
          <Para className="mt-4" previewMode={previewMode} onChange={f("text")}>{block.text ?? "Tell us a little about what you need and our care team will confirm your slot by phone. For emergencies, please call us right away."}</Para>
          <ul className="mt-6 space-y-3">
            {points.map(([I, t], k) => (
              <li key={k} className="flex items-center gap-3 text-[14px]" style={{ color: C.ink, fontFamily: SANS }}>
                <span className="w-9 h-9 rounded-full bg-white flex items-center justify-center shrink-0" style={{ color: C.main }}><I size={17} /></span>
                <DblEditable value={t} previewMode={previewMode} onChange={f(`p${k + 1}`)} />
              </li>
            ))}
          </ul>
          <span className="cs-pulse mt-7 inline-flex items-center gap-3 px-6 py-3 rounded-full text-white font-bold" style={{ background: C.alert, fontFamily: HEAD }}>
            <Siren size={18} /><DblEditable value={block.phone ?? "Emergency: +00 000 000 0000"} previewMode={previewMode} onChange={f("phone")} />
          </span>
        </div>
        <div className="bg-white rounded-3xl p-6 sm:p-8" style={{ boxShadow: "0 18px 45px rgba(6,47,51,.12)", fontFamily: SANS }}>
          {sent ? (
            <div className="cs-rise text-center py-10">
              <CheckCircle2 size={56} className="mx-auto" style={{ color: C.main }} />
              <h3 className="mt-4 text-[24px] font-extrabold" style={{ fontFamily: HEAD, color: C.ink }}>Request received</h3>
              <p className="mt-2 text-[14.5px]" style={{ color: C.body }}>Thank you, {form.name}. Our team will call {form.phone} to confirm your appointment{form.date ? ` for ${form.date}` : ""}.</p>
              <button type="button" onClick={() => { setSent(false); setForm({ name: "", phone: "", email: "", department: "", doctor: "", date: "", slot: "", reason: "" }); }} className="mt-6 px-6 py-2.5 rounded-full text-[13px] font-semibold text-white" style={{ background: C.main }}>Book another</button>
            </div>
          ) : (
            <>
              <div className="grid sm:grid-cols-2 gap-4">
                <label className="relative block"><User size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" /><input value={form.name} onChange={set("name")} placeholder="Full name *" className={`${input} pl-10`} style={bd} /></label>
                <label className="relative block"><Phone size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" /><input value={form.phone} onChange={set("phone")} placeholder="Mobile number *" inputMode="tel" className={`${input} pl-10`} style={bd} /></label>
                <label className="relative block sm:col-span-2"><Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" /><input value={form.email} onChange={set("email")} placeholder="Email (optional)" type="email" className={`${input} pl-10`} style={bd} /></label>
                <select value={form.department} onChange={set("department")} className={input} style={bd}>
                  <option value="">Select department</option>
                  {SPECIALTIES.map((x) => <option key={x.title} value={x.title}>{x.title}</option>)}
                  <option value="General Physician">General Physician</option>
                </select>
                <input value={form.doctor} onChange={set("doctor")} placeholder="Preferred doctor (optional)" className={input} style={bd} />
                <input type="date" value={form.date} onChange={set("date")} className={input} style={bd} />
                <select value={form.slot} onChange={set("slot")} className={input} style={bd}>
                  <option value="">Preferred time</option>
                  {SLOTS.map((x) => <option key={x} value={x}>{x}</option>)}
                </select>
                <textarea value={form.reason} onChange={set("reason")} rows={3} placeholder="Reason for visit / symptoms (optional)" className={`${input} sm:col-span-2 resize-none`} style={bd} />
              </div>
              {err && <p className="mt-3 text-[13px] font-medium" style={{ color: C.alert }}>{err}</p>}
              <button type="button" onClick={submit} className="mt-5 w-full inline-flex items-center justify-center gap-2 py-3.5 rounded-xl text-[15px] font-semibold text-white transition hover:opacity-90 hover:-translate-y-0.5" style={{ background: C.main }}>
                <Calendar size={17} /><DblEditable value={block.submit ?? "Confirm appointment request"} previewMode={previewMode} onChange={f("submit")} />
              </button>
            </>
          )}
        </div>
      </div>
    </section>
  );
}

/* Shared helpers re-used by the dental template */
export { Reveal, Counter, addTo, removeAt, patchList, setField, AddRow, Eyebrow, Heading, Para, Btn, SectionHead, useCareStyles, C as CARE_C, HEAD as CARE_HEAD, SANS as CARE_SANS };