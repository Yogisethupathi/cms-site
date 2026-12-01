import React, { useState } from "react";
import { Search, MapPin, Star, Dumbbell, Flower2, Flame, Music2, Swords, Waves, Menu as MenuIcon, X, ChevronRight, ShieldCheck, CalendarCheck, BadgePercent, Facebook, Instagram, Twitter, Youtube } from "lucide-react";
import { Reveal, EvStyles, EvEditable as Editable, evUseUpdater as useUpdater } from "./ElectroStoreTemplateBlocks.jsx";
import { GymPic, SocialLinks } from "./GymTemplateBlocks.jsx";

/**
 * Gym Finder / Directory template (original design, inspired by the layout of gym-discovery
 * marketplaces): black header with nav + "List your gym", search hero (city + type), category
 * tiles, top-gym cards with ratings and "book free trial", how-it-works, member reviews,
 * city links and a footer. All text and pictures are editable in the builder.
 */

const BLACK = "#0a0a0a";
const ACC = "#ff6a1a";
const ACC_D = "#d9520b";
const INK = "#111111";
const SOFT = "#f6f6f4";
const FONT = "'Inter', 'Segoe UI', Roboto, Arial, sans-serif";
const U = (id, w = 800) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=75`;
const P = { group: "photo-1571019613454-1cb2f99b2d8b", hero: "photo-1534438327276-14e5300c3a48", lift: "photo-1517836357463-d25dfeac3438", floor: "photo-1540497077202-7c8a3999166f", yoga: "photo-1544367567-0f2fcb009e0b", run: "photo-1571019614242-c5c5dee9f50b" };

/* ───────────── HEADER ───────────── */

const NAV = ["Find a Gym", "Categories", "Cities", "List Your Gym"];

export function FinderSiteHeader({ logo, siteName = "FitFinder", pages = [], onSelectPage, previewMode, headerData = {}, onUpdateHeader }) {
  const [open, setOpen] = useState(false);
  const brand = headerData.siteName || siteName;
  const setH = (patch) => onUpdateHeader?.(patch);
  const goHome = () => { const home = pages.find((pg) => String(pg.name || "").toLowerCase() === "home") || pages[0]; if (home) onSelectPage?.(home.id); };
  const goTo = (label) => { setOpen(false); const t = pages.find((pg) => String(pg.name || "").toLowerCase() === String(label).toLowerCase()); if (t) onSelectPage?.(t.id); };
  return (
    <header data-keep-color="true" className="w-full sticky top-0 z-30 text-white" style={{ background: BLACK, fontFamily: FONT }}>
      <EvStyles />
      <div className="max-w-[1280px] mx-auto px-4 sm:px-8 h-[60px] flex items-center gap-6">
        <div className="flex items-center gap-2 cursor-pointer shrink-0" onClick={(e) => { if (e.target.isContentEditable) return; goHome(); }}>
          {logo ? <img src={logo} alt={brand} className="h-8 object-contain" /> : (
            <>
              <span className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: ACC }}><MapPin className="w-5 h-5 text-white" /></span>
              <Editable tag="span" value={brand} onChange={(v) => setH({ siteName: v })} previewMode={previewMode} className="text-[20px] font-extrabold tracking-tight" style={{ color: "#fff" }} />
            </>
          )}
        </div>
        <nav className="hidden md:flex items-center gap-7 ml-6 text-[13px] font-medium">
          {NAV.map((n) => <button key={n} type="button" onClick={() => goTo(n)} className="hover:text-[#ff6a1a] transition-colors">{n}</button>)}
        </nav>
        <div className="ml-auto flex items-center gap-3">
          <button type="button" className="hidden sm:block text-[13px] font-semibold hover:text-[#ff6a1a]">Log in</button>
          <button type="button" className="ev-btn hidden sm:block px-5 py-2 rounded-full text-[13px] font-bold" style={{ background: ACC, color: "#fff" }}>
            <Editable value={headerData.finderCta || "Sign up"} onChange={(v) => setH({ finderCta: v })} previewMode={previewMode} style={{ color: "#fff" }} />
          </button>
          <button type="button" aria-label="Menu" onClick={() => setOpen(!open)} className="md:hidden w-9 h-9 flex items-center justify-center">{open ? <X className="w-6 h-6" /> : <MenuIcon className="w-6 h-6" />}</button>
        </div>
      </div>
      {open && (
        <div className="md:hidden border-t border-white/10 px-4 py-3 space-y-1" style={{ background: "#151515", animation: "ev-fade .2s ease both" }}>
          {NAV.map((n) => <button key={n} type="button" onClick={() => goTo(n)} className="block w-full text-left py-2.5 text-[14px] font-medium">{n}</button>)}
        </div>
      )}
    </header>
  );
}

/* ───────────── SEARCH HERO ───────────── */

export function FinderHeroBlock({ block, onUpdate, previewMode }) {
  const { set } = useUpdater(onUpdate);
  const stats = block.stats || [["5,000+", "Verified gyms"], ["40+", "Cities"], ["1 lakh+", "Happy members"]];
  const setStat = (i, k, v) => set({ stats: stats.map((s, j) => (j === i ? (k === 0 ? [v, s[1]] : [s[0], v]) : s)) });
  const [q, setQ] = useState(false);
  return (
    <section data-keep-color="true" className="w-full relative overflow-hidden text-white" style={{ background: BLACK, fontFamily: FONT }}>
      <EvStyles />
      <div className="absolute inset-0 opacity-40"><GymPic src={block.image ?? U(P.hero, 1600)} onChange={(v) => set({ image: v })} previewMode={previewMode} /></div>
      <div className="absolute inset-0 pointer-events-none" style={{ background: "linear-gradient(180deg,rgba(0,0,0,.55),rgba(0,0,0,.85))" }} />
      <div className="relative max-w-[1100px] mx-auto px-4 sm:px-8 py-14 sm:py-24 text-center">
        <Editable tag="h1" value={block.title || "Find your ideal gym near you"} onChange={(v) => set({ title: v })} previewMode={previewMode} className="block text-[34px] sm:text-[56px] font-black leading-[1.05] tracking-tight" style={{ color: "#fff" }} />
        <Editable tag="p" value={block.sub || "Compare gyms, yoga studios and fitness clubs. Read real reviews and book a free trial in minutes."} onChange={(v) => set({ sub: v })} previewMode={previewMode} className="block mt-4 text-[15px] sm:text-[18px] max-w-[640px] mx-auto" style={{ color: "#e5e5e5" }} />
        <div className="mt-8 bg-white rounded-2xl sm:rounded-full p-2 flex flex-col sm:flex-row gap-2 max-w-[820px] mx-auto text-left shadow-2xl">
          <div className="flex-1 flex items-center gap-2 px-4 h-12 rounded-full" style={{ background: SOFT }}>
            <MapPin className="w-4 h-4 shrink-0" style={{ color: ACC }} />
            <Editable value={block.cityPh || "Enter your city or area"} onChange={(v) => set({ cityPh: v })} previewMode={previewMode} className="text-[14px] truncate" style={{ color: "#555" }} />
          </div>
          <div className="flex-1 flex items-center gap-2 px-4 h-12 rounded-full" style={{ background: SOFT }}>
            <Dumbbell className="w-4 h-4 shrink-0" style={{ color: ACC }} />
            <Editable value={block.typePh || "Gym, yoga, CrossFit…"} onChange={(v) => set({ typePh: v })} previewMode={previewMode} className="text-[14px] truncate" style={{ color: "#555" }} />
          </div>
          <button type="button" onClick={() => { setQ(true); setTimeout(() => setQ(false), 1500); }} className="ev-btn h-12 px-8 rounded-full text-[14px] font-bold flex items-center justify-center gap-2" style={{ background: ACC, color: "#fff" }}><Search className="w-4 h-4" />{q ? "Searching…" : "Search"}</button>
        </div>
        <div className="mt-10 grid grid-cols-3 gap-3 max-w-[640px] mx-auto">
          {stats.map((s, i) => (
            <div key={i}>
              <Editable value={s[0]} onChange={(v) => setStat(i, 0, v)} previewMode={previewMode} className="block text-[22px] sm:text-[32px] font-black" style={{ color: ACC }} />
              <Editable value={s[1]} onChange={(v) => setStat(i, 1, v)} previewMode={previewMode} className="block text-[11px] sm:text-[13px]" style={{ color: "#d4d4d4" }} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ───────────── CATEGORY TILES ───────────── */

const CATS = [
  { Icon: Dumbbell, name: "Gyms", n: "3,200+" }, { Icon: Flower2, name: "Yoga Studios", n: "900+" }, { Icon: Flame, name: "CrossFit", n: "350+" },
  { Icon: Music2, name: "Zumba & Dance", n: "420+" }, { Icon: Swords, name: "MMA & Boxing", n: "280+" }, { Icon: Waves, name: "Swimming", n: "150+" },
];

export function FinderCategoriesBlock({ block, onUpdate, previewMode }) {
  const { set } = useUpdater(onUpdate);
  const names = block.names || CATS.map((c) => c.name);
  return (
    <section data-keep-color="true" className="w-full bg-white" style={{ fontFamily: FONT, color: INK }}>
      <div className="max-w-[1280px] mx-auto px-4 sm:px-8 py-12 sm:py-16">
        <Reveal>
          <Editable tag="h2" value={block.title || "Browse by category"} onChange={(v) => set({ title: v })} previewMode={previewMode} className="block text-[26px] sm:text-[36px] font-black tracking-tight" style={{ color: INK }} />
          <Editable tag="p" value={block.sub || "Whatever your workout, there is a place for it."} onChange={(v) => set({ sub: v })} previewMode={previewMode} className="block mt-1 text-[14px] sm:text-[16px]" style={{ color: "#6b7280" }} />
        </Reveal>
        <div className="mt-8 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
          {CATS.map(({ Icon, n }, i) => (
            <Reveal key={i} delay={i * 60}>
              <div className="ev-card group rounded-2xl p-5 flex flex-col items-center text-center gap-3 border border-black/10 cursor-pointer" style={{ background: SOFT }}>
                <span className="w-14 h-14 rounded-2xl flex items-center justify-center transition-all duration-300 group-hover:rotate-6 group-hover:scale-110" style={{ background: INK }}><Icon className="w-6 h-6" style={{ color: ACC }} /></span>
                <Editable value={names[i]} onChange={(v) => set({ names: names.map((x, j) => (j === i ? v : x)) })} previewMode={previewMode} className="text-[14px] font-bold" style={{ color: INK }} />
                <span className="text-[12px]" style={{ color: "#6b7280" }}>{n} listings</span>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ───────────── TOP GYM LISTINGS ───────────── */

const GYMS = [
  { name: "Iron Republic Fitness", area: "Indiranagar, Bengaluru", rating: 4.8, reviews: 612, price: 1499, tags: ["24/7", "Personal training", "Steam"], image: U(P.lift) },
  { name: "Zen Flow Yoga Studio", area: "Bandra West, Mumbai", rating: 4.7, reviews: 388, price: 1199, tags: ["Yoga", "Meditation", "Women-friendly"], image: U(P.yoga) },
  { name: "Forge CrossFit Box", area: "Gachibowli, Hyderabad", rating: 4.9, reviews: 245, price: 2499, tags: ["CrossFit", "Group classes"], image: U(P.floor) },
  { name: "PulseHub Fitness Club", area: "Anna Nagar, Chennai", rating: 4.6, reviews: 503, price: 999, tags: ["Cardio", "Pool", "Locker"], image: U(P.group) },
  { name: "Titan Strength Lab", area: "Koregaon Park, Pune", rating: 4.7, reviews: 318, price: 1799, tags: ["Strength", "Coaches"], image: U(P.hero) },
  { name: "Stride Run Club & Gym", area: "Saket, Delhi", rating: 4.5, reviews: 276, price: 1299, tags: ["Cardio", "Sauna"], image: U(P.run) },
];

export function FinderListingsBlock({ block, onUpdate, previewMode }) {
  const { set } = useUpdater(onUpdate);
  const items = block.items?.length ? block.items : GYMS;
  const setI = (i, p) => set({ items: items.map((x, j) => (j === i ? { ...x, ...p } : x)) });
  const [sent, setSent] = useState(null);
  return (
    <section data-keep-color="true" className="w-full" style={{ background: SOFT, fontFamily: FONT, color: INK }}>
      <div className="max-w-[1280px] mx-auto px-4 sm:px-8 py-12 sm:py-16">
        <Reveal>
          <div className="flex items-end justify-between gap-4">
            <Editable tag="h2" value={block.title || "Top-rated gyms near you"} onChange={(v) => set({ title: v })} previewMode={previewMode} className="block text-[26px] sm:text-[36px] font-black tracking-tight" style={{ color: INK }} />
            <span className="hidden sm:flex items-center gap-1 text-[14px] font-semibold cursor-pointer" style={{ color: ACC_D }}>View all <ChevronRight className="w-4 h-4" /></span>
          </div>
        </Reveal>
        <div className="mt-8 grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {items.map((g, i) => (
            <Reveal key={i} delay={(i % 3) * 80}>
              <div className="ev-card bg-white rounded-2xl overflow-hidden border border-black/10 flex flex-col h-full">
                <div className="relative h-[190px]">
                  <GymPic src={g.image} onChange={(v) => setI(i, { image: v })} previewMode={previewMode} />
                  <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full text-[12px] font-bold bg-white flex items-center gap-1" style={{ color: INK }}><Star className="w-3.5 h-3.5" style={{ color: "#f59e0b", fill: "#f59e0b" }} />{g.rating}<span className="font-normal text-gray-500">({g.reviews})</span></span>
                </div>
                <div className="p-5 flex flex-col flex-1">
                  <Editable value={g.name} onChange={(v) => setI(i, { name: v })} previewMode={previewMode} className="block text-[18px] font-extrabold" style={{ color: INK }} />
                  <div className="mt-1 flex items-center gap-1 text-[13px]" style={{ color: "#6b7280" }}><MapPin className="w-3.5 h-3.5 shrink-0" /><Editable value={g.area} onChange={(v) => setI(i, { area: v })} previewMode={previewMode} style={{ color: "#6b7280" }} /></div>
                  <div className="mt-3 flex flex-wrap gap-1.5">{g.tags.map((t) => <span key={t} className="px-2.5 py-1 rounded-full text-[11px] font-semibold" style={{ background: SOFT, color: "#374151" }}>{t}</span>)}</div>
                  <div className="mt-4 pt-4 border-t border-black/10 flex items-center justify-between mt-auto">
                    <div><span className="text-[12px] text-gray-500">From</span> <span className="text-[18px] font-black">₹{Number(g.price).toLocaleString("en-IN")}</span><span className="text-[12px] text-gray-500">/mo</span></div>
                    <button type="button" onClick={() => { setSent(i); setTimeout(() => setSent(null), 1500); }} className="ev-btn px-4 py-2 rounded-full text-[12px] font-bold" style={{ background: INK, color: "#fff" }}>{sent === i ? "Booked ✓" : "Free trial"}</button>
                  </div>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ───────────── HOW IT WORKS ───────────── */

export function FinderHowBlock({ block, onUpdate, previewMode }) {
  const { set } = useUpdater(onUpdate);
  const steps = block.steps || [
    { title: "Search & compare", text: "Filter by city, category, price and facilities to shortlist gyms." },
    { title: "Book a free trial", text: "Pick a slot and visit the gym before you commit to anything." },
    { title: "Join with the best deal", text: "Get member-only prices and start training with confidence." },
  ];
  const icons = [Search, CalendarCheck, BadgePercent];
  const setS = (i, p) => set({ steps: steps.map((x, j) => (j === i ? { ...x, ...p } : x)) });
  return (
    <section data-keep-color="true" className="w-full text-white" style={{ background: BLACK, fontFamily: FONT }}>
      <div className="max-w-[1100px] mx-auto px-4 sm:px-8 py-12 sm:py-20">
        <Reveal><Editable tag="h2" value={block.title || "How it works"} onChange={(v) => set({ title: v })} previewMode={previewMode} className="block text-center text-[28px] sm:text-[40px] font-black tracking-tight" style={{ color: "#fff" }} /></Reveal>
        <div className="mt-10 grid md:grid-cols-3 gap-6">
          {steps.map((s, i) => { const I = icons[i % 3]; return (
            <Reveal key={i} delay={i * 100}>
              <div className="rounded-2xl p-6 h-full border border-white/10" style={{ background: "#151515" }}>
                <div className="flex items-center gap-3"><span className="w-12 h-12 rounded-xl flex items-center justify-center" style={{ background: ACC }}><I className="w-6 h-6 text-white" /></span><span className="text-[40px] font-black" style={{ color: "#2a2a2a" }}>0{i + 1}</span></div>
                <Editable value={s.title} onChange={(v) => setS(i, { title: v })} previewMode={previewMode} className="block mt-4 text-[18px] font-extrabold" style={{ color: "#fff" }} />
                <Editable value={s.text} onChange={(v) => setS(i, { text: v })} previewMode={previewMode} className="block mt-2 text-[14px] leading-relaxed" style={{ color: "#b5b5b5" }} />
              </div>
            </Reveal>); })}
        </div>
      </div>
    </section>
  );
}

/* ───────────── REVIEWS + CITIES ───────────── */

const REVIEWS = [
  { name: "Aarav S.", city: "Bengaluru", text: "Compared five gyms in ten minutes and booked a free trial the same evening. Joined the next day.", rating: 5 },
  { name: "Meera K.", city: "Mumbai", text: "The reviews were honest and the member price was lower than walking in. Great way to pick a studio.", rating: 5 },
  { name: "Rohit P.", city: "Pune", text: "Found a CrossFit box close to home that I never knew existed. The trial class sold me.", rating: 4 },
];
const CITIES = ["Delhi", "Mumbai", "Bengaluru", "Hyderabad", "Chennai", "Pune", "Kolkata", "Jaipur", "Lucknow", "Varanasi", "Ahmedabad", "Chandigarh"];

export function FinderReviewsBlock({ block, onUpdate, previewMode }) {
  const { set } = useUpdater(onUpdate);
  const items = block.items?.length ? block.items : REVIEWS;
  const setI = (i, p) => set({ items: items.map((x, j) => (j === i ? { ...x, ...p } : x)) });
  return (
    <section data-keep-color="true" className="w-full bg-white" style={{ fontFamily: FONT, color: INK }}>
      <div className="max-w-[1180px] mx-auto px-4 sm:px-8 py-12 sm:py-20">
        <Reveal><Editable tag="h2" value={block.title || "Loved by members across India"} onChange={(v) => set({ title: v })} previewMode={previewMode} className="block text-center text-[28px] sm:text-[40px] font-black tracking-tight" style={{ color: INK }} /></Reveal>
        <div className="mt-10 grid md:grid-cols-3 gap-5">
          {items.map((r, i) => (
            <Reveal key={i} delay={i * 90}>
              <div className="ev-card rounded-2xl p-6 h-full border border-black/10" style={{ background: SOFT }}>
                <div className="flex gap-0.5">{[1, 2, 3, 4, 5].map((n) => <Star key={n} className="w-4 h-4" style={{ color: "#f59e0b", fill: n <= r.rating ? "#f59e0b" : "transparent" }} />)}</div>
                <Editable value={r.text} onChange={(v) => setI(i, { text: v })} previewMode={previewMode} className="block mt-3 text-[14px] leading-relaxed" style={{ color: "#374151" }} />
                <div className="mt-4 flex items-center gap-3">
                  <span className="w-9 h-9 rounded-full flex items-center justify-center text-[13px] font-bold text-white" style={{ background: ACC }}>{r.name[0]}</span>
                  <div><Editable value={r.name} onChange={(v) => setI(i, { name: v })} previewMode={previewMode} className="block text-[13px] font-bold" style={{ color: INK }} /><span className="text-[12px] text-gray-500">{r.city}</span></div>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
        <Reveal className="mt-14">
          <Editable tag="h3" value={block.citiesTitle || "Find gyms in popular cities"} onChange={(v) => set({ citiesTitle: v })} previewMode={previewMode} className="block text-[20px] sm:text-[24px] font-extrabold" style={{ color: INK }} />
          <div className="mt-4 flex flex-wrap gap-2.5">{CITIES.map((c) => <span key={c} className="px-4 py-2 rounded-full text-[13px] font-semibold border border-black/15 hover:bg-black hover:text-white transition-colors cursor-pointer" style={{ color: "inherit" }}>Gyms in {c}</span>)}</div>
        </Reveal>
        <Reveal className="mt-14">
          <div className="rounded-3xl px-6 sm:px-12 py-10 flex flex-col sm:flex-row items-center justify-between gap-5" style={{ background: ACC }}>
            <div className="flex items-start gap-3"><ShieldCheck className="w-8 h-8 shrink-0 text-white" />
              <div><Editable value={block.ctaTitle || "Own a gym? List it for free."} onChange={(v) => set({ ctaTitle: v })} previewMode={previewMode} className="block text-[22px] sm:text-[28px] font-black" style={{ color: "#fff" }} />
                <Editable value={block.ctaText || "Reach thousands of members searching in your city."} onChange={(v) => set({ ctaText: v })} previewMode={previewMode} className="block text-[14px]" style={{ color: "#fff" }} /></div></div>
            <button type="button" className="ev-btn px-7 py-3 rounded-full text-[13px] font-bold shrink-0" style={{ background: BLACK, color: "#fff" }}>List your gym</button>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* ───────────── FOOTER ───────────── */

export function FinderSiteFooter({ siteName = "FitFinder", previewMode, headerData = {}, onUpdateHeader }) {
  const brand = headerData.siteName || siteName;
  const cols = headerData.finderFooter || [
    { title: "Explore", items: ["Find a Gym", "Yoga Studios", "CrossFit", "Zumba Classes"] },
    { title: "For Gyms", items: ["List Your Gym", "Partner Login", "Advertise"] },
    { title: "Company", items: ["About Us", "Careers", "Contact", "Privacy Policy", "Terms"] },
  ];
  const setCol = (i, patch) => onUpdateHeader?.({ finderFooter: cols.map((c, j) => (j === i ? { ...c, ...patch } : c)) });
  return (
    <footer data-keep-color="true" className="w-full text-white" style={{ background: BLACK, fontFamily: FONT }}>
      <div className="max-w-[1280px] mx-auto px-4 sm:px-8 py-12 grid grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr] gap-8">
        <div className="col-span-2 lg:col-span-1">
          <div className="flex items-center gap-2"><span className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: ACC }}><MapPin className="w-5 h-5 text-white" /></span>
            <Editable tag="span" value={brand} onChange={(v) => onUpdateHeader?.({ siteName: v })} previewMode={previewMode} className="text-[20px] font-extrabold" style={{ color: "#fff" }} /></div>
          <p className="mt-4 text-[13px] leading-relaxed max-w-[300px]" style={{ color: "#a3a3a3" }}>Discover, compare and book the best gyms and fitness studios near you.</p>
          <div className="mt-5"><SocialLinks headerData={headerData} onUpdateHeader={onUpdateHeader} previewMode={previewMode} itemClass="bg-white/10 hover:bg-[#ff6a1a]" /></div>
        </div>
        {cols.map((c, i) => (
          <div key={i}>
            <Editable tag="p" value={c.title} onChange={(v) => setCol(i, { title: v })} previewMode={previewMode} className="block text-[13px] font-bold mb-4" style={{ color: "#fff" }} />
            <ul className="space-y-2.5">{c.items.map((it, k) => <li key={k}><Editable value={it} onChange={(v) => setCol(i, { items: c.items.map((x, j) => (j === k ? v : x)) })} previewMode={previewMode} className="text-[13px] hover:text-[#ff6a1a] cursor-pointer transition-colors" style={{ color: "#a3a3a3" }} /></li>)}</ul>
          </div>
        ))}
      </div>
      <div className="border-t border-white/10 py-5 text-center text-[12px]" style={{ color: "#737373" }}>© {new Date().getFullYear()} {brand}. All rights reserved.</div>
    </footer>
  );
}