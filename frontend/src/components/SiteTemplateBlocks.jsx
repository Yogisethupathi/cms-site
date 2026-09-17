import { useState } from "react";
import {
  HeartPulse, Stethoscope, PhoneCall, Calendar, Clock, Star,
  Coffee, Utensils, Award, ShieldCheck, Sparkles, BedDouble,
  Waves, Check, ArrowRight, ExternalLink, Code2, Server,
  Dumbbell, Flame, Compass, ChevronRight, MapPin
} from "lucide-react";

// Doctor portrait data URLs (offline-safe clean SVGs)
const DOCTORS = [
  {
    id: "doc-1",
    name: "Dr. Sarah Chen, MD, FACC",
    role: "Chief of Interventional Cardiology",
    experience: "16+ Years Experience · Harvard Medical",
    rating: "4.9 (480 reviews)",
    specialty: "Complex Cardiac Intervention & Stenting",
    avatar: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><rect width='100' height='100' fill='%230f766e'/><circle cx='50' cy='38' r='20' fill='%23fed7aa'/><path d='M 20 90 C 20 65 35 58 50 58 C 65 58 80 65 80 90 Z' fill='%23ffffff'/><path d='M 38 65 L 42 78 L 50 78 L 58 78 L 62 65' stroke='%23042f2e' stroke-width='3' fill='none'/><circle cx='50' cy='82' r='4' fill='%230d9488'/><path d='M 36 30 C 36 18 64 18 64 30 Z' fill='%231e293b'/></svg>"
  },
  {
    id: "doc-2",
    name: "Dr. James Wilson, MD, PhD",
    role: "Director of Neurosurgery & Spine",
    experience: "20+ Years Experience · Johns Hopkins",
    rating: "5.0 (620 reviews)",
    specialty: "Minimally Invasive Robotic Spine Surgery",
    avatar: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><rect width='100' height='100' fill='%230369a1'/><circle cx='50' cy='38' r='20' fill='%23fed7aa'/><path d='M 20 90 C 20 65 35 58 50 58 C 65 58 80 65 80 90 Z' fill='%23ffffff'/><path d='M 38 65 L 42 78 L 50 78 L 58 78 L 62 65' stroke='%230f172a' stroke-width='3' fill='none'/><circle cx='50' cy='82' r='4' fill='%230284c7'/><path d='M 35 32 C 35 16 65 16 65 32 Z' fill='%23475569'/></svg>"
  },
  {
    id: "doc-3",
    name: "Dr. Elena Rostova, MD",
    role: "Head of Pediatric & Neonatal Surgery",
    experience: "14+ Years Experience · Stanford Medicine",
    rating: "4.9 (390 reviews)",
    specialty: "Advanced Pediatric Reconstructive Care",
    avatar: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><rect width='100' height='100' fill='%230e7490'/><circle cx='50' cy='38' r='20' fill='%23fed7aa'/><path d='M 20 90 C 20 65 35 58 50 58 C 65 58 80 65 80 90 Z' fill='%23ffffff'/><path d='M 38 65 L 42 78 L 50 78 L 58 78 L 62 65' stroke='%23164e63' stroke-width='3' fill='none'/><circle cx='50' cy='82' r='4' fill='%230891b2'/><path d='M 34 34 C 34 20 66 20 66 34 Z' fill='%23334155'/></svg>"
  }
];

// ─── 1. Hospital Doctors & Medical Center Block ─────────────────────────────
export function HospitalDoctorsBlock({ block, onUpdate, previewMode }) {
  const [bookedDoc, setBookedDoc] = useState(null);

  return (
    <div className="p-6 sm:p-10 border-b border-gray-100 bg-gradient-to-b from-white via-teal-50/20 to-white">
      {/* 24/7 Emergency Hotline Banner */}
      <div className="mb-8 p-4 sm:p-5 rounded-2xl bg-teal-950 text-white flex flex-col md:flex-row items-center justify-between gap-4 shadow-lg border border-teal-800/40">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-teal-500/20 border border-teal-400/30 flex items-center justify-center text-teal-300 shrink-0">
            <PhoneCall className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs uppercase font-bold tracking-wider text-teal-400">24/7 Emergency &amp; Trauma Center</span>
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
            </div>
            <div className="text-xl sm:text-2xl font-black text-white mt-0.5 tracking-tight">1-800-AURACARE</div>
            <div className="text-xs text-teal-200/80">Immediate ambulance dispatch · Zero emergency wait times</div>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <span className="px-3.5 py-1.5 rounded-lg bg-teal-500/20 border border-teal-400/30 text-teal-300 text-xs font-bold">
            Air &amp; Ground Critical ICU Active
          </span>
        </div>
      </div>

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 mb-8">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-teal-500/10 text-teal-700 text-xs font-bold mb-2 border border-teal-500/20">
            <Stethoscope className="w-3.5 h-3.5" /> Medical Faculty &amp; Specialists
          </div>
          <h3 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            Consult With Board-Certified Physicians
          </h3>
          <p className="text-sm text-slate-500 mt-1 max-w-xl">
            Our department chairs and senior consultants utilize robotic surgical systems and comprehensive molecular diagnostic laboratories.
          </p>
        </div>
      </div>

      {/* Doctors Grid with actual pictures & credentials */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {DOCTORS.map((doc) => (
          <div
            key={doc.id}
            className="p-5 rounded-2xl bg-white border border-slate-200/80 hover:border-teal-400 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between group"
          >
            <div>
              <div className="flex items-start gap-3.5 mb-4">
                <img
                  src={doc.avatar}
                  alt={doc.name}
                  className="w-16 h-16 rounded-2xl object-cover border-2 border-teal-500/30 shadow-sm group-hover:scale-105 transition-transform"
                />
                <div>
                  <h4 className="font-bold text-slate-900 text-base leading-tight group-hover:text-teal-700 transition-colors">
                    {doc.name}
                  </h4>
                  <div className="text-xs font-semibold text-teal-600 mt-0.5">{doc.role}</div>
                  <div className="text-[11px] text-slate-500 mt-0.5">{doc.experience}</div>
                </div>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 text-xs text-slate-600 mb-3">
                <span className="font-semibold text-slate-800 block text-[11px] uppercase tracking-wider mb-0.5">Clinical Focus:</span>
                {doc.specialty}
              </div>
              <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-600">
                <Star className="w-3.5 h-3.5 fill-amber-500" />
                <span>{doc.rating}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setBookedDoc(doc.name)}
              className="mt-4 w-full py-2.5 px-4 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs shadow-md shadow-teal-600/20 flex items-center justify-center gap-1.5 transition-all active:scale-95"
            >
              <Calendar className="w-3.5 h-3.5" />
              <span>{bookedDoc === doc.name ? "Appointment Requested ✓" : "Book Consultation"}</span>
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── 2. Cafe Menu Board & Roastery Showcase ─────────────────────────────────
export function CafeMenuBoardBlock({ block, onUpdate, previewMode }) {
  const [activeCategory, setActiveCategory] = useState("espresso");
  const [orderCount, setOrderCount] = useState(0);

  const CAFE_CATEGORIES = [
    { id: "espresso", label: "Specialty Espresso" },
    { id: "pourover", label: "Micro-Batch Pour Overs" },
    { id: "bakery", label: "Artisan French Bakery" },
  ];

  const MENU_ITEMS = {
    espresso: [
      { name: "Velvet Honey Oat Cortado", desc: "Double shot extraction, local raw wildflower honey & micro-foamed oat milk", price: "$4.75", tag: "Signature" },
      { name: "Bourbon Barrel Cold Brew", desc: "24-hour slow extraction steeped with charred vanilla pods over crystal ice sphere", price: "$5.50", tag: "House Favorite" },
      { name: "Smoked Vanilla Flat White", desc: "Ristretto double shot, Madagascar bourbon vanilla & velvety textured whole milk", price: "$5.25", tag: "Popular" },
      { name: "Traditional Macchiato", desc: "Single-origin espresso marked with a dollop of dense microfoam", price: "$4.00", tag: "Classic" },
    ],
    pourover: [
      { name: "Ethiopian Yirgacheffe (Anaerobic)", desc: "Notes of bergamot, ripe peach, candied jasmine blossom & Meyer lemon acidity", price: "$6.50", tag: "Single Origin" },
      { name: "Colombian Geisha Reserve", desc: "Rare high-altitude micro-lot with silky white blossom tea and orange blossom honey", price: "$8.00", tag: "Limited Batch" },
      { name: "Guatemalan Antigua Huehuetenango", desc: "Rich dark chocolate ganache, toasted hazelnut and dark cherry finish", price: "$5.75", tag: "Direct Trade" },
    ],
    bakery: [
      { name: "Pistachio Rose Water Croissant", desc: "Twice-baked French butter croissant, pistachio frangipane & organic damask rose petals", price: "$4.95", tag: "Fresh Daily" },
      { name: "Cardamom Orange Morning Bun", desc: "Laminated brioche dough rolled in freshly ground green cardamom & orange zest sugar", price: "$4.50", tag: "Warm from Oven" },
      { name: "Artisan Sourdough Country Loaf", desc: "36-hour slow fermented organic wild levain loaf with crackling caramelized crust", price: "$8.50", tag: "Wood Fired" },
    ]
  };

  return (
    <div className="p-6 sm:p-10 border-b border-gray-100 bg-[#fffdf9]">
      {/* Visual Header */}
      <div className="text-center max-w-2xl mx-auto mb-8">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/15 text-amber-900 text-xs font-bold mb-2 border border-amber-500/30">
          <Coffee className="w-3.5 h-3.5 text-amber-700" /> Artisan Cafe &amp; Daily Roastery
        </div>
        <h3 className="text-2xl sm:text-3xl font-black text-amber-950 tracking-tight">
          Hand-Crafted Menu &amp; Seasonal Bakes
        </h3>
        <p className="text-sm text-amber-900/70 mt-1">
          Every cup is ground to order on EK43 burrs and pulled on bespoke Synesso MVP hydra machines.
        </p>

        {/* Category Selector Tabs */}
        <div className="flex items-center justify-center gap-2 mt-6 flex-wrap">
          {CAFE_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all shadow-xs ${
                activeCategory === cat.id
                  ? "bg-[#2c1810] text-[#fff8ee] ring-2 ring-amber-500/50"
                  : "bg-white text-amber-950 hover:bg-amber-100/60 border border-amber-200"
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* Menu Board Items Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-4xl mx-auto">
        {MENU_ITEMS[activeCategory]?.map((item, idx) => (
          <div
            key={idx}
            className="p-4 rounded-2xl bg-white border border-amber-200/80 shadow-xs hover:shadow-md transition-all flex items-start justify-between gap-4 group"
          >
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <h4 className="font-bold text-amber-950 text-base leading-tight group-hover:text-amber-700 transition-colors">
                  {item.name}
                </h4>
                {item.tag && (
                  <span className="text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-800">
                    {item.tag}
                  </span>
                )}
              </div>
              <p className="text-xs text-amber-900/60 mt-1 leading-relaxed">{item.desc}</p>
            </div>
            <div className="flex flex-col items-end gap-2 shrink-0">
              <span className="text-base font-black text-amber-900 font-mono">{item.price}</span>
              <button
                type="button"
                onClick={() => setOrderCount((c) => c + 1)}
                className="px-2.5 py-1 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-900 text-[11px] font-bold border border-amber-200/60 transition-colors"
              >
                + Add
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Counter bar */}
      <div className="mt-8 max-w-4xl mx-auto p-4 rounded-xl bg-amber-950 text-amber-100 flex items-center justify-between text-xs">
        <div className="flex items-center gap-2">
          <Clock className="w-4 h-4 text-amber-400" />
          <span>Cafe Open Today: <strong>6:30 AM – 7:30 PM</strong> · Kitchen closes at 4:00 PM</span>
        </div>
        <div className="font-bold text-amber-300">
          {orderCount > 0 ? `${orderCount} Items Selected` : "Walk-ins Welcome"}
        </div>
      </div>
    </div>
  );
}

// ─── 3. Hotel Luxury Villas & Suites Block ──────────────────────────────────
export function HotelSuitesBlock({ block, onUpdate, previewMode }) {
  const [selectedDates, setSelectedDates] = useState("Oct 12 - Oct 17");

  const SUITES = [
    {
      name: "The Oceanfront Penthouse Suite",
      rate: "$480",
      sqft: "1,450 sq.ft",
      features: ["Panoramic Pacific Balcony", "Private Heated Hot Tub", "King Master Bed", "24/7 Butler"],
      avatar: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 70'><rect width='100' height='70' fill='%230f172a'/><path d='M 10 50 Q 50 20 90 50' stroke='%2338bdf8' stroke-width='4' fill='none'/><rect x='25' y='25' width='50' height='20' rx='3' fill='%23fbbf24'/></svg>"
    },
    {
      name: "Azure Private Infinity Pool Villa",
      rate: "$750",
      sqft: "2,200 sq.ft",
      features: ["Direct Beach Access", "Private Infinity Plunge Pool", "Outdoor Rainforest Shower", "Chef Service"],
      avatar: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 70'><rect width='100' height='70' fill='%230284c7'/><circle cx='50' cy='35' r='20' fill='%2338bdf8'/><rect x='20' y='45' width='60' height='15' fill='%230f172a'/></svg>"
    }
  ];

  return (
    <div className="p-6 sm:p-10 border-b border-gray-100 bg-slate-950 text-white">
      <div className="text-center max-w-2xl mx-auto mb-8">
        <span className="px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 text-xs font-bold border border-amber-400/30 mb-2 inline-block">
          ★ The Grand Azure Collection
        </span>
        <h3 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
          Private Villas &amp; Coastal Sanctuaries
        </h3>
        <p className="text-sm text-slate-400 mt-1">
          Designed for total seclusion with personal butler services and unencumbered ocean sunsets.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto">
        {SUITES.map((suite, idx) => (
          <div key={idx} className="p-6 rounded-2xl bg-slate-900 border border-slate-800 hover:border-amber-400/50 shadow-xl flex flex-col justify-between transition-all">
            <div>
              <div className="flex justify-between items-start mb-3">
                <h4 className="text-lg font-bold text-white">{suite.name}</h4>
                <span className="text-xs text-slate-400 font-mono">{suite.sqft}</span>
              </div>
              <div className="text-2xl font-black text-amber-400 mb-4">{suite.rate}<span className="text-xs text-slate-400 font-normal"> / night</span></div>
              <ul className="space-y-2 mb-6">
                {suite.features.map((feat, fIdx) => (
                  <li key={fIdx} className="flex items-center gap-2 text-xs text-slate-300">
                    <Check className="w-3.5 h-3.5 text-amber-400" /> {feat}
                  </li>
                ))}
              </ul>
            </div>
            <button className="w-full py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs transition-colors">
              Check Availability &amp; Book
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── 4. SaaS Marqwon Dynamics Developer Cloud Block ─────────────────────────
export function SaasCloudBlock() {
  return (
    <div className="p-6 sm:p-10 border-b border-gray-800 bg-[#090d16] text-white">
      <div className="flex flex-col md:flex-row items-center justify-between gap-6 mb-8">
        <div>
          <span className="px-3 py-1 rounded-full bg-cyan-500/15 text-cyan-300 text-xs font-mono font-bold border border-cyan-400/30 mb-2 inline-block">
            CLI &amp; API INFRASTRUCTURE
          </span>
          <h3 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
            Next-Gen Autonomous Cloud Mesh
          </h3>
          <p className="text-sm text-slate-400 mt-1 max-w-xl">
            Deploy self-healing serverless microservices with automated rollback, zero-cold start NVLink GPU nodes, and real-time tracing.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 text-center">
            <div className="text-xl font-mono font-black text-cyan-400">99.999%</div>
            <div className="text-[10px] text-slate-400 uppercase">SLA Uptime</div>
          </div>
          <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 text-center">
            <div className="text-xl font-mono font-black text-purple-400">0.8ms</div>
            <div className="text-[10px] text-slate-400 uppercase">P99 Latency</div>
          </div>
        </div>
      </div>

      <div className="p-4 rounded-2xl bg-black/60 border border-slate-800 font-mono text-xs text-cyan-300 shadow-inner overflow-x-auto">
        <div className="flex items-center justify-between text-slate-500 text-[11px] pb-2 border-b border-slate-800 mb-2">
          <span>bash — nexus-cloud-cli</span>
          <span>v3.4.1</span>
        </div>
        <pre className="text-[12px] leading-relaxed">
          <code>{`$ npx nexus-agent deploy --cluster global-edge-v4
✓ Verified hardware token MFA authentication
✓ Bundled neural model weights [14.2 GB] with zero deduplication
✓ Distributed to 240+ Edge CDN PoP clusters in 1.4s
→ Endpoint active: https://api.nexuscloud.io/v1/inference [Healthy]`}</code>
        </pre>
      </div>
    </div>
  );
}
