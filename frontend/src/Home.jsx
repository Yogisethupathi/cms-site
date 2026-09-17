import { useMemo, useState, useEffect, useRef, useCallback } from "react";
import { PLACEHOLDER_IMAGES } from "./placeholders.js";
import CanvaDesignSection from "./components/CanvaDesignSection.jsx";
import FloatingShortcutWidget from "./components/FloatingShortcutWidget.jsx";
import whitebgImg from "./images/whitebg.jpg";

// Stable module-level toast timer so it survives re-renders.
let _homeToastTimer = null;
import {
  Menu, Search, MoreVertical, ChevronDown, ChevronRight, ListTree,
  ArrowDownAZ, Folder, Globe, FileText, Table2, Presentation,
  Pencil, Trash2, UtensilsCrossed, Coffee, Wine, CalendarClock,
  Bell, Plus, X, Check, Settings, HelpCircle, User, LogOut,
  Sparkles, ExternalLink, HardDrive, Layers, SlidersHorizontal,
  Bookmark, CheckCircle2, ShieldCheck, Clock, RotateCcw,
  MonitorSmartphone, Cloud, Crown, ArrowRight
} from "lucide-react";

// Offline-safe image placeholders — self-contained SVG data URIs, no network needed.
const TEMPLATE_IMAGES = PLACEHOLDER_IMAGES;

// Pre-filled canvas content per template. Each factory returns a
// fresh array of blocks (with unique ids) so re-opening a template doesn't
// share ids across sites.
const TEMPLATE_BLOCKS = {
  blank: () => [],
  hotel: (id) => [
    { id: id + 1, type: "hotel-suites" },
    {
      id: id + 2,
      type: "hours",
      title: "Resort Services & Concierge",
      rows: [
        { day: "Concierge & Private Butler", time: "Available 24 Hours / 7 Days" },
        { day: "Infinity Pool & Beach Club", time: "6:00 AM – 10:00 PM Daily" },
        { day: "Azure Rejuvenation Spa", time: "8:00 AM – 8:00 PM Daily" },
      ],
    },
    { id: id + 3, type: "gallery", images: TEMPLATE_IMAGES.hotel.gallery },
  ],
  cafe: (id) => [
    { id: id + 1, type: "cafe-menu" },
    { id: id + 2, type: "gallery", images: TEMPLATE_IMAGES.cafe.gallery },
  ],
  hospital: (id) => [
    { id: id + 1, type: "hospital-doctors" },
    {
      id: id + 2,
      type: "hours",
      title: "Department Hours & Emergency",
      rows: [
        { day: "Emergency Trauma & ICU", time: "24 Hours / 365 Days Open" },
        { day: "Specialist Outpatient Clinics", time: "Monday – Saturday: 8:00 AM – 8:00 PM" },
        { day: "Diagnostic Imaging & Laboratory", time: "24/7 Continuous Service" },
      ],
    },
    { id: id + 3, type: "gallery", images: TEMPLATE_IMAGES.hospital.gallery },
  ],
  saas: (id) => [
    { id: id + 1, type: "saas-cloud" },
    {
      id: id + 2,
      type: "hours",
      title: "API Status & Global Edge Network",
      rows: [
        { day: "Edge Ingestion APIs", time: "99.999% Uptime · Operational" },
        { day: "Neural GPU Clusters", time: "0.8ms P99 Latency · Operational" },
        { day: "Global CDN PoPs", time: "240+ Locations · Healthy" },
      ],
    },
    { id: id + 3, type: "gallery", images: TEMPLATE_IMAGES.saas.gallery },
  ],
  portfolio: (id) => [
    {
      id: id + 1,
      type: "text",
      content: "A multidisciplinary design practice operating at the intersection of Swiss editorial typography, brand systems, and kinetic digital experiences."
    },
    {
      id: id + 2,
      type: "menu",
      title: "Selected Works & Case Studies",
      items: [
        { id: id + 20, name: "Monolith Spatial Identity", desc: "Complete visual language, generative type & spatial signage", price: "Brand System" },
        { id: id + 21, name: "Horizon Kinetic Poster Series", desc: "Award-winning exhibition posters showcased in Basel & Berlin", price: "Exhibition" },
        { id: id + 22, name: "Kroma Architectural Experience", desc: "Interactive digital pavilion for international design triennale", price: "Spatial UX" },
        { id: id + 23, name: "Veloce Motion System", desc: "Modular interface animation library built for web & native platforms", price: "Design Kit" },
      ],
    },
    {
      id: id + 3,
      type: "hours",
      title: "Studio Hours & Inquiries",
      rows: [
        { day: "Zurich Atelier", time: "Mon – Fri: 9:00 AM – 6:00 PM CET" },
        { day: "New York Lab", time: "Mon – Fri: 10:00 AM – 7:00 PM EST" },
        { day: "Project Commissions", time: "Accepting Q3/Q4 Partnerships" },
      ],
    },
    { id: id + 4, type: "gallery", images: TEMPLATE_IMAGES.portfolio.gallery },
  ],
  fitness: (id) => [
    {
      id: id + 1,
      type: "text",
      content: "Where science meets raw human power — state-of-the-art powerlifting arenas, biometric recovery cryo chambers, and championship coaching."
    },
    {
      id: id + 2,
      type: "menu",
      title: "Signature Training Programs",
      items: [
        { id: id + 20, name: "Elite Powerlifting & Hypertrophy", desc: "Eleiko calibrated barbells, velocity-based training & custom programming", price: "$180/mo" },
        { id: id + 21, name: "High-Voltage Metabolic Conditioning", desc: "Heart-rate tracked HIIT intervals, sled drags & sprint track access", price: "$160/mo" },
        { id: id + 22, name: "Cryotherapy & Infrared Recovery Pass", desc: "Sub-zero whole body cryo chamber & full spectrum infrared sauna", price: "$95/mo" },
        { id: id + 23, name: "1-on-1 Olympic Coaching Tier", desc: "Biometric body composition analysis & dedicated national coach", price: "$350/mo" },
      ],
    },
    {
      id: id + 3,
      type: "hours",
      title: "Club Hours & Class Schedules",
      rows: [
        { day: "Facility Access", time: "24 Hours / 7 Days with Biometric Pass" },
        { day: "Morning HIIT Conditioning", time: "6:00 AM & 7:30 AM Daily" },
        { day: "Evening Barbell Lab", time: "5:30 PM & 7:00 PM Weekdays" },
      ],
    },
    { id: id + 4, type: "gallery", images: TEMPLATE_IMAGES.fitness.gallery },
  ],
  architecture: (id) => [
    {
      id: id + 1,
      type: "text",
      content: "Creating timeless spaces through biophilic design, carbon-neutral materials, and harmonious integration with natural landscapes."
    },
    {
      id: id + 2,
      type: "menu",
      title: "Featured Built Works",
      items: [
        { id: id + 20, name: "Kyoto Zen Stone Villa", desc: "Monolithic cedar residence with interior zen garden & reflective koi pool", price: "Built 2024" },
        { id: id + 21, name: "Hillside Cantilever Pavilion", desc: "Dramatic concrete & glass cantilever overlooking coastal cliffs", price: "Built 2023" },
        { id: id + 22, name: "Nordic Passive Glass Tower", desc: "Ultra-efficient zero-emission timber & triple-glazed urban highrise", price: "Under Construction" },
        { id: id + 23, name: "Alpine Timber Sanctuary", desc: "Sustainable cross-laminated timber mountain retreat & sauna", price: "Built 2022" },
      ],
    },
    {
      id: id + 3,
      type: "hours",
      title: "Atelier Practice & Consultations",
      rows: [
        { day: "Design Atelier", time: "Monday – Friday: 9:00 AM – 6:00 PM" },
        { day: "Project Feasibility Reviews", time: "By Appointment" },
        { day: "Worldwide Site Consultations", time: "Available on Request" },
      ],
    },
    { id: id + 4, type: "gallery", images: TEMPLATE_IMAGES.architecture.gallery },
  ],
  ecommerce: (id) => [
    {
      id: id + 1,
      type: "text",
      content: "Thoughtfully sourced apparel and accessories, designed for everyday wear and built to last — new drops every season, shipped worldwide."
    },
    {
      id: id + 2,
      type: "menu",
      title: "Best Sellers",
      itemLabel: "product",
      items: [
        { id: id + 20, name: "Everyday Oversized Hoodie", desc: "Heavyweight brushed cotton fleece, relaxed unisex fit", price: "$68" },
        { id: id + 21, name: "Minimalist Canvas Tote", desc: "Hand-stitched 16oz canvas with reinforced leather straps", price: "$42" },
        { id: id + 22, name: "Classic Wool-Blend Overcoat", desc: "Tailored silhouette, water-resistant wool blend shell", price: "$210" },
        { id: id + 23, name: "Recycled Ocean-Plastic Sneakers", desc: "Breathable knit upper made from reclaimed ocean plastic", price: "$95" },
      ],
    },
    {
      id: id + 3,
      type: "hours",
      title: "Shipping & Customer Support",
      rows: [
        { day: "Order Processing", time: "Ships within 1–2 Business Days" },
        { day: "Customer Support Chat", time: "Mon – Sat: 9:00 AM – 7:00 PM" },
        { day: "Returns & Exchanges", time: "Free within 30 Days of Delivery" },
      ],
    },
    { id: id + 4, type: "gallery", images: TEMPLATE_IMAGES.ecommerce.gallery },
  ],
};

const TEMPLATES = [
  { id: "blank", title: "Blank Canvas", category: "all", tag: "Starter", siteName: "Untitled site", pageTitle: "Your page title", heroColor: "#0f172a", desc: "Start fresh with zero constraints" },
  { id: "hospital", title: "Hospital & Medical Care", category: "health", tag: "Healthcare", siteName: "AuraCare Health Institute", pageTitle: "Compassionate Care. Clinical Excellence.", heroColor: "#042f2e", heroImage: TEMPLATE_IMAGES.hospital.hero, desc: "Specialist doctor team roster & 24/7 ICU" },
  { id: "cafe", title: "Specialty Cafe & Roastery", category: "cafe", tag: "Food & Beverage", siteName: "Lumina Artisan Cafe", pageTitle: "Crafted with Passion. Roasted to Perfection.", heroColor: "#2c1810", heroImage: TEMPLATE_IMAGES.cafe.hero, desc: "Interactive coffee menu board & bakery" },
  { id: "hotel", title: "Luxury Hotel & Resort", category: "hospitality", tag: "Hospitality", siteName: "The Grand Azure", pageTitle: "Coastal Elegance & Luxury Resort", heroColor: "#0b132b", heroImage: TEMPLATE_IMAGES.hotel.hero, desc: "Ocean villas, suites & spa booking" },
  { id: "saas", title: "SaaS AI Cloud Platform", category: "tech", tag: "Enterprise", siteName: "Nexus AI Cloud", pageTitle: "Autonomous Agent Cloud Orchestration", heroColor: "#030712", heroImage: TEMPLATE_IMAGES.saas.hero, desc: "Next-gen developer cloud & API mesh" },
  { id: "portfolio", title: "Minimal Creative Studio", category: "creative", tag: "Design Studio", siteName: "Studio Veloce", pageTitle: "Creative Direction & Spatial Digital", heroColor: "#18181b", heroImage: TEMPLATE_IMAGES.portfolio.hero, desc: "Swiss editorial typography & spatial design" },
  { id: "fitness", title: "Athletic Club & Gym", category: "fitness", tag: "Sports & Health", siteName: "IronCore Athletic", pageTitle: "Elite Performance Training & Lab", heroColor: "#09090b", heroImage: TEMPLATE_IMAGES.fitness.hero, desc: "Powerlifting, HIIT schedule & cryo lab" },
  { id: "architecture", title: "Architecture & Estates", category: "architecture", tag: "Real Estate", siteName: "Atelier Kroma", pageTitle: "Sustainable Architecture & Residences", heroColor: "#292524", heroImage: TEMPLATE_IMAGES.architecture.hero, desc: "Biophilic pavilions & blueprint specs" },
  { id: "ecommerce", title: "Fashion & Retail Store", category: "retail", tag: "E-Commerce", siteName: "Verve Modern Boutique", pageTitle: "Curated Style, Delivered to You.", heroColor: "#1a1a2e", heroImage: TEMPLATE_IMAGES.ecommerce.hero, desc: "Shoppable product catalog & fast checkout" },
];

const GOOGLE_APPS = [
  { name: "Google", icon: "🌐", color: "bg-blue-50 text-blue-600" },
  { name: "Drive", icon: "📁", color: "bg-amber-50 text-amber-600" },
  { name: "Docs", icon: "📄", color: "bg-blue-50 text-blue-600" },
  { name: "Sheets", icon: "📊", color: "bg-emerald-50 text-emerald-600" },
  { name: "Slides", icon: "📽️", color: "bg-amber-50 text-amber-600" },
  { name: "Sites", icon: "🔷", color: "bg-indigo-50 text-indigo-600" },
  { name: "Forms", icon: "📝", color: "bg-purple-50 text-purple-600" },
  { name: "Meet", icon: "📹", color: "bg-teal-50 text-teal-600" },
  { name: "Calendar", icon: "📅", color: "bg-blue-50 text-blue-600" },
  { name: "Keep", icon: "💡", color: "bg-yellow-50 text-yellow-600" },
  { name: "Photos", icon: "🌄", color: "bg-red-50 text-red-600" },
  { name: "Contacts", icon: "👤", color: "bg-cyan-50 text-cyan-600" },
];

const INITIAL_NOTIFICATIONS = [
  {
    id: 1,
    title: "Google Sites 2.0 Live",
    message: "New responsive hero layouts, dynamic restaurant menus, and instant publishing are enabled.",
    time: "10m ago",
    unread: true,
    type: "feature",
    icon: Sparkles,
    iconColor: "text-indigo-600 bg-indigo-50",
  },
  {
    id: 2,
    title: "Auto-saved 'Third Wave Coffee'",
    message: "All recent changes and menu updates were synced to cloud storage.",
    time: "1h ago",
    unread: true,
    type: "sync",
    icon: CheckCircle2,
    iconColor: "text-emerald-600 bg-emerald-50",
  },
  {
    id: 3,
    title: "Template Gallery Updated",
    message: "Check out the newly added Luxury Hotel, Artisan Cafe & Hospital templates.",
    time: "3h ago",
    unread: true,
    type: "template",
    icon: Layers,
    iconColor: "text-amber-600 bg-amber-50",
  },
  {
    id: 4,
    title: "Security & Backup Verified",
    message: "Your published sites are secure with automated SSL and 99.9% uptime monitoring.",
    time: "1d ago",
    unread: false,
    type: "security",
    icon: ShieldCheck,
    iconColor: "text-blue-600 bg-blue-50",
  },
];

function BlankThumb() {
  return (
    <div className="w-full h-full relative flex items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100 overflow-hidden">
      {/* Dotted grid backdrop, like a blank artboard */}
      <div
        className="absolute inset-0 opacity-70"
        style={{
          backgroundImage: "radial-gradient(circle, #cbd5e1 1px, transparent 1px)",
          backgroundSize: "14px 14px",
        }}
      />

      {/* Artboard corner marks */}
      <div className="absolute top-3 left-3 w-3 h-3 border-t-2 border-l-2 border-slate-300 rounded-tl-sm" />
      <div className="absolute top-3 right-3 w-3 h-3 border-t-2 border-r-2 border-slate-300 rounded-tr-sm" />
      <div className="absolute bottom-3 left-3 w-3 h-3 border-b-2 border-l-2 border-slate-300 rounded-bl-sm" />
      <div className="absolute bottom-3 right-3 w-3 h-3 border-b-2 border-r-2 border-slate-300 rounded-br-sm" />

      {/* Sparkle accents */}
      <span className="absolute top-5 right-8 text-amber-400 text-sm leading-none">✦</span>
      <span className="absolute bottom-6 left-9 text-indigo-300 text-[10px] leading-none">✦</span>

      {/* Central "create" button */}
      <div className="relative w-12 h-12 rounded-full bg-gradient-to-br from-indigo-500 via-violet-500 to-fuchsia-500 shadow-lg shadow-violet-500/30 flex items-center justify-center transition-transform duration-300 ease-out group-hover:scale-110 group-hover:rotate-90">
        <div className="absolute inset-0 rounded-full bg-violet-400/40 blur-md -z-10" />
        <Plus className="w-6 h-6 text-white stroke-[2.75]" />
      </div>
    </div>
  );
}

function HotelThumb() {
  return (
    <div
      className="relative w-full h-full flex flex-col justify-between p-2.5 text-slate-900 overflow-hidden bg-white"
    >
      <div className="relative flex items-center justify-between text-[9px]">
        <span className="flex items-center gap-1 bg-slate-100 text-slate-700 border border-slate-200 px-1.5 py-0.5 rounded-full font-semibold">
          ★ 5-Star Luxury
        </span>
      </div>
      <div className="relative">
        <div className="text-[8px] text-slate-500 font-medium mb-0.5 uppercase tracking-wider">The Grand Azure</div>
        <h4 className="text-[15px] font-bold leading-tight text-slate-900">Resort &amp; Spa</h4>
        <div className="mt-1.5 flex flex-col gap-0.5 text-[7.5px] text-slate-500 max-w-[70%]">
          <div className="flex justify-between gap-1">
            <span className="truncate">Penthouse Suite</span><span className="shrink-0 text-slate-900 font-semibold">$480/nt</span>
          </div>
          <div className="flex justify-between gap-1">
            <span className="truncate">Azure Pool Villa</span><span className="shrink-0 text-slate-900 font-semibold">$750/nt</span>
          </div>
        </div>
      </div>
      <div className="absolute right-2.5 bottom-2.5 w-10 h-10 rounded-full border border-slate-200 bg-slate-50 backdrop-blur-xs flex items-center justify-center text-lg">
        🏛️
      </div>
    </div>
  );
}

function CafeThumb() {
  return (
    <div
      className="relative w-full h-full flex flex-col justify-between p-2.5 text-slate-900 overflow-hidden bg-white"
    >
      <div className="relative flex items-center justify-between text-[9px]">
        <span className="flex items-center gap-1 bg-slate-100 text-slate-700 border border-slate-200 px-1.5 py-0.5 rounded-full font-semibold">
          ☕ Lumina Roastery
        </span>
      </div>
      <div className="relative">
        <div className="text-[8px] text-slate-500 font-medium mb-0.5 uppercase tracking-wider">Artisan Bakery</div>
        <h4 className="text-[15px] font-bold leading-tight text-slate-900">Specialty Cafe</h4>
        <div className="mt-1.5 flex flex-col gap-0.5 text-[7.5px] text-slate-500 max-w-[70%]">
          <div className="flex justify-between gap-1">
            <span className="truncate">Geisha Pour Over</span><span className="shrink-0 text-slate-900 font-semibold">$5.75</span>
          </div>
          <div className="flex justify-between gap-1">
            <span className="truncate">Rose Croissant</span><span className="shrink-0 text-slate-900 font-semibold">$4.75</span>
          </div>
        </div>
      </div>
      <div className="absolute right-2.5 bottom-2.5 w-10 h-10 rounded-full border border-slate-200 bg-slate-50 backdrop-blur-xs flex items-center justify-center text-lg">
        ☕
      </div>
    </div>
  );
}

function HospitalThumb() {
  return (
    <div
      className="relative w-full h-full flex flex-col justify-between p-2.5 text-slate-900 overflow-hidden bg-white"
    >
      <div className="relative flex items-center justify-between text-[9px]">
        <span className="flex items-center gap-1 bg-slate-100 text-slate-700 border border-slate-200 px-1.5 py-0.5 rounded-full font-semibold">
          🏥 24/7 Clinical Care
        </span>
      </div>
      <div className="relative">
        <div className="text-[8px] text-slate-500 font-medium mb-0.5 uppercase tracking-wider">AuraCare Institute</div>
        <h4 className="text-[15px] font-bold leading-tight text-slate-900">Medical Center</h4>
        <div className="mt-1.5 flex flex-col gap-0.5 text-[7.5px] text-slate-500 max-w-[70%]">
          <div className="flex justify-between gap-1">
            <span className="truncate">Cardiology Center</span><span className="shrink-0 text-slate-900 font-semibold">24/7</span>
          </div>
          <div className="flex justify-between gap-1">
            <span className="truncate">Robotic Surgery</span><span className="shrink-0 text-slate-900 font-semibold">ICU</span>
          </div>
        </div>
      </div>
      <div className="absolute right-2.5 bottom-2.5 w-10 h-10 rounded-full border border-slate-200 bg-slate-50 backdrop-blur-xs flex items-center justify-center text-lg">
        🩺
      </div>
    </div>
  );
}

function SaasThumb() {
  return (
    <div
      className="relative w-full h-full flex flex-col justify-between p-2.5 text-slate-900 overflow-hidden bg-white"
    >
      <div className="relative flex items-center justify-between text-[9px]">
        <span className="flex items-center gap-1 bg-slate-100 text-slate-700 border border-slate-200 px-1.5 py-0.5 rounded-full font-semibold">
          ⚡ Sub-ms Inference
        </span>
      </div>
      <div className="relative">
        <div className="text-[8px] text-slate-500 font-medium mb-0.5 uppercase tracking-wider">Neural Mesh API</div>
        <h4 className="text-[15px] font-bold leading-tight text-slate-900">Nexus AI Cloud</h4>
        <div className="mt-1.5 flex flex-col gap-0.5 text-[7.5px] text-slate-500 max-w-[70%]">
          <div className="flex justify-between gap-1">
            <span className="truncate">Serverless Mesh</span><span className="shrink-0 text-slate-900 font-mono">$0.002</span>
          </div>
          <div className="flex justify-between gap-1">
            <span className="truncate">H100 GPU Pods</span><span className="shrink-0 text-slate-900 font-mono">NVLink</span>
          </div>
        </div>
      </div>
      <div className="absolute right-2.5 bottom-2.5 w-10 h-10 rounded-full border border-slate-200 bg-slate-50 backdrop-blur-xs flex items-center justify-center text-lg">
        ⚡
      </div>
    </div>
  );
}

function PortfolioThumb() {
  return (
    <div
      className="relative w-full h-full flex flex-col justify-between p-2.5 text-slate-900 overflow-hidden bg-white"
    >
      <div className="relative flex items-center justify-between text-[9px]">
        <span className="flex items-center gap-1 bg-slate-100 text-slate-700 border border-slate-200 px-1.5 py-0.5 rounded-full font-semibold">
          ✦ Swiss Typo
        </span>
      </div>
      <div className="relative">
        <div className="text-[8px] text-slate-500 font-medium mb-0.5 uppercase tracking-wider">Spatial Practice</div>
        <h4 className="text-[15px] font-bold leading-tight text-slate-900">Studio Veloce</h4>
        <div className="mt-1.5 flex flex-col gap-0.5 text-[7.5px] text-slate-500 max-w-[70%]">
          <div className="flex justify-between gap-1">
            <span className="truncate">Monolith Identity</span><span className="shrink-0 text-slate-900 font-semibold">Brand</span>
          </div>
          <div className="flex justify-between gap-1">
            <span className="truncate">Kinetic Series</span><span className="shrink-0 text-slate-900 font-semibold">Basel</span>
          </div>
        </div>
      </div>
      <div className="absolute right-2.5 bottom-2.5 w-10 h-10 rounded-full border border-slate-200 bg-slate-50 backdrop-blur-xs flex items-center justify-center text-lg">
        ✦
      </div>
    </div>
  );
}

function FitnessThumb() {
  return (
    <div
      className="relative w-full h-full flex flex-col justify-between p-2.5 text-slate-900 overflow-hidden bg-white"
    >
      <div className="relative flex items-center justify-between text-[9px]">
        <span className="flex items-center gap-1 bg-slate-100 text-slate-700 border border-slate-200 px-1.5 py-0.5 rounded-full font-bold">
          ⚡ High Voltage
        </span>
      </div>
      <div className="relative">
        <div className="text-[8px] text-slate-500 font-bold mb-0.5 uppercase tracking-wider">Athletic Lab</div>
        <h4 className="text-[15px] font-black leading-tight text-slate-900">IronCore Gym</h4>
        <div className="mt-1.5 flex flex-col gap-0.5 text-[7.5px] text-slate-500 max-w-[70%]">
          <div className="flex justify-between gap-1">
            <span className="truncate">Powerlifting Arena</span><span className="shrink-0 text-slate-900 font-bold">Eleiko</span>
          </div>
          <div className="flex justify-between gap-1">
            <span className="truncate">Cryo Recovery</span><span className="shrink-0 text-slate-900 font-bold">-110°C</span>
          </div>
        </div>
      </div>
      <div className="absolute right-2.5 bottom-2.5 w-10 h-10 rounded-full border border-slate-200 bg-slate-50 backdrop-blur-xs flex items-center justify-center text-lg">
        🏋️‍♂️
      </div>
    </div>
  );
}

function ArchitectureThumb() {
  return (
    <div
      className="relative w-full h-full flex flex-col justify-between p-2.5 text-slate-900 overflow-hidden bg-white"
    >
      <div className="relative flex items-center justify-between text-[9px]">
        <span className="flex items-center gap-1 bg-slate-100 text-slate-700 border border-slate-200 px-1.5 py-0.5 rounded-full font-semibold">
          📐 Biophilic Design
        </span>
      </div>
      <div className="relative">
        <div className="text-[8px] text-slate-500 font-medium mb-0.5 uppercase tracking-wider">Sustainable Estates</div>
        <h4 className="text-[15px] font-bold leading-tight text-slate-900">Atelier Kroma</h4>
        <div className="mt-1.5 flex flex-col gap-0.5 text-[7.5px] text-slate-500 max-w-[70%]">
          <div className="flex justify-between gap-1">
            <span className="truncate">Zen Stone Villa</span><span className="shrink-0 text-slate-900 font-semibold">Kyoto</span>
          </div>
          <div className="flex justify-between gap-1">
            <span className="truncate">Cantilever Pavilion</span><span className="shrink-0 text-slate-500 font-semibold">2023</span>
          </div>
        </div>
      </div>
      <div className="absolute right-2.5 bottom-2.5 w-10 h-10 rounded-full border border-slate-200 bg-slate-50 backdrop-blur-xs flex items-center justify-center text-lg">
        📐
      </div>
    </div>
  );
}

function EcommerceThumb() {
  return (
    <div
      className="relative w-full h-full flex flex-col justify-between p-2.5 text-slate-900 overflow-hidden bg-white"
    >
      <div className="relative flex items-center justify-between text-[9px]">
        <span className="flex items-center gap-1 bg-slate-100 text-slate-700 border border-slate-200 px-1.5 py-0.5 rounded-full font-semibold">
          🛍️ New Arrivals
        </span>
      </div>
      <div className="relative">
        <div className="text-[8px] text-slate-500 font-medium mb-0.5 uppercase tracking-wider">Modern Boutique</div>
        <h4 className="text-[15px] font-bold leading-tight text-slate-900">Verve Store</h4>
        <div className="mt-1.5 flex flex-col gap-0.5 text-[7.5px] text-slate-500 max-w-[70%]">
          <div className="flex justify-between gap-1">
            <span className="truncate">Oversized Hoodie</span><span className="shrink-0 text-slate-900 font-semibold">$68</span>
          </div>
          <div className="flex justify-between gap-1">
            <span className="truncate">Canvas Tote</span><span className="shrink-0 text-slate-900 font-semibold">$42</span>
          </div>
        </div>
      </div>
      <div className="absolute right-2.5 bottom-2.5 w-10 h-10 rounded-full border border-slate-200 bg-slate-50 backdrop-blur-xs flex items-center justify-center text-lg">
        🛍️
      </div>
    </div>
  );
}

const THUMBS = {
  blank: BlankThumb,
  hotel: HotelThumb,
  cafe: CafeThumb,
  hospital: HospitalThumb,
  saas: SaasThumb,
  portfolio: PortfolioThumb,
  fitness: FitnessThumb,
  architecture: ArchitectureThumb,
  ecommerce: EcommerceThumb,
};

function IconBtn({ children, active, onClick, title, className = "", badge }) {
  return (
    <button
      type="button"
      title={title}
      onClick={onClick}
      className={`relative w-10 h-10 rounded-full flex items-center justify-center text-gray-600 hover:text-gray-900 hover:bg-gray-100 active:bg-gray-200 transition-all ${
        active ? "bg-gray-100 text-blue-600 shadow-xs" : ""
      } ${className}`}
    >
      {children}
      {badge ? (
        <span className="absolute top-1.5 right-1.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white shadow-xs animate-pulse">
          {badge}
        </span>
      ) : null}
    </button>
  );
}

export default function Home({ onOpenEditor, onOpenCanvaEditor, onOpenFlyerTemplates, initialPage = "home", onPageChange }) {
  const [activePage, setActivePage] = useState(() => {
    if (typeof window !== "undefined" && window.location.hash === "#canva") {
      return "canva";
    }
    return initialPage || "home";
  });

  const navigateToPage = (page) => {
    setActivePage(page);
    if (onPageChange) onPageChange(page);
    try {
      if (typeof window !== "undefined") {
        window.location.hash = page === "canva" ? "#canva" : "#home";
      }
    } catch (e) {}
  };

  useEffect(() => {
    const handleHash = () => {
      const hash = window.location.hash;
      if (hash === "#canva" && activePage !== "canva") {
        setActivePage("canva");
        if (onPageChange) onPageChange("canva");
      } else if ((hash === "#home" || !hash) && activePage !== "home") {
        setActivePage("home");
        if (onPageChange) onPageChange("home");
      }
    };
    window.addEventListener("hashchange", handleHash);
    return () => window.removeEventListener("hashchange", handleHash);
  }, [activePage, onPageChange]);

  const [recent, setRecent] = useState(() => {
    try {
      const saved = localStorage.getItem("sites_clone_recent_sites");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch (e) {
      console.error("Failed to load recent sites:", e);
    }
    return [
      {
        id: 1,
        title: "Third Wave Coffee",
        opened: "Opened 16:03",
        thumb: "cafe",
        pageTitle: "Slow mornings, good coffee.",
        heroColor: "#3e2723",
        heroImage: TEMPLATE_IMAGES.cafe.hero,
        blocks: TEMPLATE_BLOCKS.cafe(1),
      },
    ];
  });
  const [activeView, setActiveView] = useState("reorder");
  const [search, setSearch] = useState("");
  const [menuOpenId, setMenuOpenId] = useState(null);

  // Toolbar interactive menus state
  const [openDropdown, setOpenDropdown] = useState(null); // 'newSite' | 'notifications' | 'apps' | 'options' | 'profile' | null
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS);
  const [trash, setTrash] = useState(() => {
    try {
      const saved = localStorage.getItem("sites_clone_trash_sites");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch (e) {}
    return [];
  });
  const [isTrashOpen, setIsTrashOpen] = useState(false);
  const [toast, setToast] = useState(null); // { message: string, onUndo?: () => void } | null

  const toolbarRef = useRef(null);

  const showToast = useCallback((message, onUndo = null) => {
    setToast({ message, onUndo });
    window.clearTimeout(_homeToastTimer);
    _homeToastTimer = window.setTimeout(() => setToast(null), 3500);
  }, []);  // stable — only created once

  // Persist recent sites to localStorage
  useEffect(() => {
    try {
      localStorage.setItem("sites_clone_recent_sites", JSON.stringify(recent));
    } catch (e) {
      console.error("Failed to persist recent sites:", e);
    }
  }, [recent]);

  // Persist trash to localStorage
  useEffect(() => {
    try {
      localStorage.setItem("sites_clone_trash_sites", JSON.stringify(trash));
    } catch (e) {
      console.error("Failed to persist trash:", e);
    }
  }, [trash]);

  // Sync recent sites on window focus or storage update
  useEffect(() => {
    const handleSync = () => {
      try {
        const saved = localStorage.getItem("sites_clone_recent_sites");
        if (saved) {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed) && parsed.length > 0) {
            setRecent(parsed);
          }
        }
      } catch (e) {}
    };
    window.addEventListener("focus", handleSync);
    window.addEventListener("storage", handleSync);
    return () => {
      window.removeEventListener("focus", handleSync);
      window.removeEventListener("storage", handleSync);
    };
  }, []);

  // Close dropdowns on outside click or Escape key
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (toolbarRef.current && !toolbarRef.current.contains(e.target)) {
        setOpenDropdown(null);
      }
      // e.target may be an SVG element which lacks .closest on some browsers
      const el = typeof e.target.closest === "function" ? e.target : e.target.parentElement;
      if (menuOpenId && el && !el.closest(".site-more-menu-container")) {
        setMenuOpenId(null);
      }
    };

    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        setOpenDropdown(null);
        setIsDrawerOpen(false);
        setMenuOpenId(null);
        setIsTrashOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [menuOpenId]);

  const toggleDropdown = (name) => {
    setOpenDropdown((prev) => (prev === name ? null : name));
  };

  const unreadCount = useMemo(() => {
    return notifications.filter((n) => n.unread).length;
  }, [notifications]);

  const markAllNotificationsAsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
  };

  const clearAllNotifications = () => {
    setNotifications([]);
    showToast("Notifications cleared");
  };

  const markNotificationAsRead = (id) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, unread: false } : n))
    );
  };

  const removeSingleNotification = (id, e) => {
    e?.stopPropagation();
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  };

  // Open the editor for a brand-new template with white canvas background colour
  const openTemplate = (tpl) => {
    const id = Date.now();
    const blocks = (TEMPLATE_BLOCKS[tpl.id] || TEMPLATE_BLOCKS.blank)(id);
    const defaultBg = "#ffffff";

    const newSite = {
      id,
      title: tpl.siteName,
      opened: "Opened just now",
      thumb: tpl.id,
      pageTitle: tpl.pageTitle,
      heroColor: tpl.heroColor,
      heroImage: tpl.heroImage,
      blocks,
      siteBgColor: defaultBg,
    };
    const updated = [newSite, ...recent.filter((s) => s.id !== id)];
    setRecent(updated);
    try {
      localStorage.setItem("sites_clone_recent_sites", JSON.stringify(updated));
    } catch (e) {}
    setOpenDropdown(null);
    onOpenEditor({
      id,
      siteName: tpl.siteName,
      pageTitle: tpl.pageTitle,
      heroColor: tpl.heroColor,
      heroImage: tpl.heroImage,
      blocks,
      initialSiteBgColor: defaultBg,
    });
  };

  // Open a new site with a pre-configured Form Filling section
  const handleOpenFormTemplate = () => {
    const id = Date.now();
    const formBlock = {
      id: id + 1,
      type: "form",
      title: "Get in Touch with Us",
      description: "Fill out the form below and our team will get back to you within 24 hours.",
      submitText: "Send Message",
      buttonColor: "#2563eb",
      bgColor: "#f8fafc",
      fields: [
        { id: "f1", type: "text", label: "Full Name", placeholder: "Jane Doe", required: true },
        { id: "f2", type: "email", label: "Email Address", placeholder: "jane@example.com", required: true },
        { id: "f3", type: "tel", label: "Phone Number", placeholder: "+1 (555) 000-0000", required: false },
        { id: "f4", type: "select", label: "Subject", options: ["General Inquiry", "Customer Support", "Partnership & Press", "Billing"], required: true },
        { id: "f5", type: "textarea", label: "Your Message", placeholder: "How can we help you today?", required: true },
      ],
    };
    const newSite = {
      id,
      title: "Contact & Inquiries Form",
      opened: "Opened just now",
      thumb: "blank",
      pageTitle: "Online Inquiries & Forms",
      heroColor: "#1e1b4b",
      heroImage: null,
      blocks: [formBlock],
      siteBgColor: "#ffffff",
    };
    const updated = [newSite, ...recent.filter((s) => s.id !== id)];
    setRecent(updated);
    try {
      localStorage.setItem("sites_clone_recent_sites", JSON.stringify(updated));
    } catch (e) {}
    setOpenDropdown(null);
    onOpenEditor({
      id,
      siteName: "Contact & Inquiries",
      pageTitle: "Online Inquiries & Forms",
      heroColor: "#1e1b4b",
      heroImage: null,
      blocks: [formBlock],
      initialSiteBgColor: "#ffffff",
    });
  };

  // Open the dedicated Canva editor for a Canva flyer template
  const handleOpenCanvaDesign = (data) => {
    if (onOpenCanvaEditor) {
      onOpenCanvaEditor(data);
    } else {
      const id = Date.now();
      const newSite = {
        id,
        title: data.siteName || data.shortTitle,
        opened: "Opened just now",
        thumb: "blank",
        pageTitle: data.pageTitle || data.headline,
        heroColor: data.heroColor || data.colorScheme?.secondary,
        heroImage: null,
        blocks: data.blocks || [],
        siteBgColor: "#ffffff",
      };
      const updated = [newSite, ...recent.filter((s) => s.id !== id)];
      setRecent(updated);
      try {
        localStorage.setItem("sites_clone_recent_sites", JSON.stringify(updated));
      } catch (e) {}
      onOpenEditor({ id, initialSiteBgColor: "#ffffff", ...data });
    }
  };

  // Re-open an existing recent site, bumping it to the top
  const openRecent = (site) => {
    const updatedSite = { ...site, opened: "Opened just now" };
    const updated = [
      updatedSite,
      ...recent.filter((s) => s.id !== site.id),
    ];
    setRecent(updated);
    try {
      localStorage.setItem("sites_clone_recent_sites", JSON.stringify(updated));
    } catch (e) {}
    onOpenEditor({
      id: site.id,
      siteName: site.title,
      pageTitle: site.pageTitle,
      heroColor: site.heroColor,
      heroImage: site.heroImage,
      blocks: site.blocks || [],
      initialSiteBgColor: site.siteBgColor || "#ffffff",
    });
  };

  const renameSite = (site) => {
    const next = window.prompt("Rename site", site.title);
    setMenuOpenId(null);
    if (next && next.trim()) {
      setRecent((r) => r.map((s) => (s.id === site.id ? { ...s, title: next.trim() } : s)));
      showToast(`Site renamed to "${next.trim()}"`);
    }
  };

  const deleteSite = (site) => {
    setMenuOpenId(null);
    const deletedItem = {
      ...site,
      deletedAt: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };
    setTrash((t) => [deletedItem, ...t]);
    setRecent((r) => r.filter((s) => s.id !== site.id));
    showToast(`"${site.title}" moved to Trash`, () => {
      // Undo
      setRecent((r) => [site, ...r]);
      setTrash((t) => t.filter((s) => s.id !== site.id));
    });
  };

  const restoreSite = (site) => {
    setTrash((t) => t.filter((s) => s.id !== site.id));
    setRecent((r) => [{ ...site, opened: "Restored just now" }, ...r]);
    showToast(`"${site.title}" restored`);
  };

  const deletePermanently = (siteId) => {
    const item = trash.find((s) => s.id === siteId);
    setTrash((t) => t.filter((s) => s.id !== siteId));
    showToast(`"${item?.title || "Site"}" deleted permanently`);
  };

  const emptyTrash = () => {
    if (trash.length === 0) return;
    if (window.confirm("Are you sure you want to permanently delete all items in Trash?")) {
      setTrash([]);
      showToast("Trash emptied");
    }
  };

  const visibleTemplates = useMemo(() => {
    if (!search.trim()) return TEMPLATES;
    const q = search.toLowerCase().trim();
    return TEMPLATES.filter(
      (tpl) =>
        tpl.title.toLowerCase().includes(q) ||
        tpl.desc.toLowerCase().includes(q) ||
        tpl.tag.toLowerCase().includes(q) ||
        tpl.siteName.toLowerCase().includes(q) ||
        tpl.category.toLowerCase().includes(q) ||
        (tpl.pageTitle && tpl.pageTitle.toLowerCase().includes(q))
    );
  }, [search]);

  const visibleRecent = useMemo(() => {
    const q = search.toLowerCase().trim();
    let list = recent.filter(
      (s) =>
        s.title.toLowerCase().includes(q) ||
        (s.siteName && s.siteName.toLowerCase().includes(q)) ||
        (s.pageTitle && s.pageTitle.toLowerCase().includes(q))
    );
    if (activeView === "az") list = [...list].sort((a, b) => a.title.localeCompare(b.title));
    return list;
  }, [recent, search, activeView]);

  return (
    <div
      className="w-full max-w-full min-h-screen font-sans text-slate-900 selection:bg-blue-100 selection:text-blue-900 bg-clay-app bg-cover bg-fixed bg-center overflow-x-hidden"
      style={{
        backgroundImage: `radial-gradient(circle at 10% 20%, rgba(240, 246, 255, 0.94) 0%, rgba(243, 244, 250, 0.96) 90%), url(${whitebgImg})`,
      }}
    >
      {/* Slide-out Navigation Drawer Backdrop */}
      {isDrawerOpen && (
        <div
          className="fixed inset-0 bg-black/40 backdrop-blur-xs z-50 transition-opacity"
          onClick={() => setIsDrawerOpen(false)}
        />
      )}

      {/* Slide-out Navigation Drawer */}
      <aside
        className={`fixed top-0 left-0 bottom-0 w-72 bg-white z-50 shadow-2xl flex flex-col transform transition-transform duration-300 ease-in-out ${
          isDrawerOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex items-center gap-3 px-5 h-16 border-b border-gray-100">
          <IconBtn onClick={() => setIsDrawerOpen(false)} title="Close menu">
            <Menu className="w-5 h-5" />
          </IconBtn>
          <div className="flex items-center gap-2">
            <span className="text-xl font-extrabold tracking-tight text-slate-900">Sites</span>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto py-3 px-3 space-y-1 text-sm text-gray-700">
          <button
            onClick={() => {
              setIsDrawerOpen(false);
              navigateToPage("home");
            }}
            className={`w-full flex items-center gap-3.5 px-3.5 py-2.5 rounded-full font-medium text-left transition-colors ${
              activePage === "home"
                ? "bg-blue-50 text-blue-700 font-semibold"
                : "hover:bg-gray-100 text-gray-700"
            }`}
          >
            <Globe className="w-5 h-5 text-blue-600" />
            <span>Sites Home</span>
          </button>
          <button
            onClick={() => {
              setIsDrawerOpen(false);
              openTemplate(TEMPLATES[0]);
            }}
            className="w-full flex items-center gap-3.5 px-3.5 py-2.5 rounded-full hover:bg-gray-100 text-left transition-colors"
          >
            <Plus className="w-5 h-5 text-gray-500" />
            <span>Create New Site</span>
          </button>
          {/* Canva Studio Entry — placed right near Create New Site */}
          <button
            onClick={() => {
              setIsDrawerOpen(false);
              navigateToPage("canva");
            }}
            className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-full text-left transition-all ${
              activePage === "canva"
                ? "bg-gradient-to-r from-amber-50 to-orange-50 text-amber-900 font-bold border border-amber-300/80 shadow-xs"
                : "hover:bg-amber-50/50 text-gray-700"
            }`}
          >
            <div className="flex items-center gap-3.5">
              <Crown className={`w-5 h-5 ${activePage === "canva" ? "text-amber-600 fill-amber-500" : "text-amber-600 fill-amber-400"}`} />
              <span className="font-semibold">Canva</span>
            </div>
            <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-800 border border-amber-300/60">
              Studio
            </span>
          </button>
          <button
            onClick={() => {
              setIsDrawerOpen(false);
              if (activePage !== "home") navigateToPage("home");
              setTimeout(() => {
                const el = document.getElementById("marqwon-templates-grid");
                if (el) el.scrollIntoView({ behavior: "smooth" });
              }, 50);
            }}
            className="w-full flex items-center gap-3.5 px-3.5 py-2.5 rounded-full hover:bg-gray-100 text-left transition-colors"
          >
            <Layers className="w-5 h-5 text-gray-500" />
            <span>Template Gallery</span>
          </button>
          <button
            onClick={() => {
              setIsDrawerOpen(false);
              setIsTrashOpen(true);
            }}
            className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-full hover:bg-gray-100 text-left transition-colors group"
          >
            <div className="flex items-center gap-3.5">
              <Trash2 className="w-5 h-5 text-gray-500 group-hover:text-red-600 transition-colors" />
              <span className="group-hover:text-gray-900 font-medium">Trash</span>
            </div>
            {trash.length > 0 && (
              <span className="bg-red-100 text-red-700 text-xs font-semibold px-2 py-0.5 rounded-full">
                {trash.length}
              </span>
            )}
          </button>

          <div className="pt-2 pb-1">
            <div className="h-px bg-gray-200 my-1" />
          </div>

          <button
            onClick={() => {
              setIsDrawerOpen(false);
              toggleDropdown("options");
            }}
            className="w-full flex items-center gap-3.5 px-3.5 py-2.5 rounded-full hover:bg-gray-100 text-left transition-colors"
          >
            <Settings className="w-5 h-5 text-gray-500" />
            <span>Settings</span>
          </button>
          <button
            onClick={() => setIsDrawerOpen(false)}
            className="w-full flex items-center gap-3.5 px-3.5 py-2.5 rounded-full hover:bg-gray-100 text-left transition-colors"
          >
            <HelpCircle className="w-5 h-5 text-gray-500" />
            <span>Help & Feedback</span>
          </button>
        </div>

        {/* Drawer footer / Storage */}
        <div className="p-4 border-t border-gray-100 bg-gray-50/70">
          <div className="flex items-center justify-between text-xs text-gray-600 mb-1.5">
            <span className="flex items-center gap-1 font-medium">
              <HardDrive className="w-3.5 h-3.5 text-blue-600" /> Storage
            </span>
            <span>15% used</span>
          </div>
          <div className="w-full h-1.5 bg-gray-200 rounded-full overflow-hidden">
            <div className="h-full bg-blue-600 rounded-full w-[15%]" />
          </div>
          <p className="text-[11px] text-gray-400 mt-1.5">2.2 GB of 15 GB free</p>
        </div>
      </aside>

      {/* TOP TOOLBAR & HEADER */}
      <header
        ref={toolbarRef}
        className="sticky top-0 z-40 bg-[#f0f4f9]/85 backdrop-blur-xl border-b border-white/80 shadow-[0_4px_24px_rgba(15,23,42,0.04)]"
      >
        <div className="w-full max-w-[1600px] mx-auto px-2 sm:px-6 lg:px-8 xl:px-10 flex items-center justify-between h-14 sm:h-16 gap-1.5 sm:gap-4">
          
          {/* Left section: Drawer trigger + Branding */}
          <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
            <IconBtn
              title="Main menu"
              onClick={() => setIsDrawerOpen(true)}
              className="clay-btn text-slate-700 w-9 h-9 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center shadow-xs"
            >
              <Menu className="w-4 h-4 sm:w-5 sm:h-5" />
            </IconBtn>

            <div
              onClick={() => {
                setSearch("");
                setActiveView("reorder");
                navigateToPage("home");
              }}
              className="flex items-center cursor-pointer select-none group"
              title="Return to Sites Home"
            >
              <div className="flex flex-col">
                <span className="text-base sm:text-[21px] font-extrabold tracking-tight text-slate-900 leading-none group-hover:text-blue-600 transition-colors">
                  <span className="hidden xs:inline">Marqwon </span>Sites
                </span>
              </div>
            </div>
          </div>

          {/* Center section: Search Bar with Inset Clay Pill */}
          <div className="flex-1 max-w-xs sm:max-w-xl mx-1 sm:mx-4 min-w-0">
            <div className="relative w-full">
              <div className="clay-inset w-full h-8 sm:h-11 bg-white/70 hover:bg-white focus-within:bg-white rounded-full flex items-center px-2 sm:px-4 gap-1 sm:gap-3 transition-all duration-200 border border-white/80 focus-within:border-blue-400 shadow-inner">
                <Search className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-slate-400 shrink-0" />
                <input
                  id="main-search-input"
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search..."
                  className="bg-transparent outline-none flex-1 min-w-0 text-xs sm:text-sm text-slate-800 placeholder:text-slate-400 font-medium"
                />
                {search && (
                  <button
                    onClick={() => setSearch("")}
                    className="clay-btn p-1 text-slate-400 hover:text-slate-600 rounded-full transition-colors"
                  >
                    <X className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Right section: NEW SITE BUTTON + CANVA BUTTON + NOTIFICATIONS + DROPDOWNS */}
          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            
            {/* 1. BUTTON FOR NEW SITE (tooltips removed!) */}
            <div className="relative shrink-0">
              <div className="inline-flex rounded-full shadow-sm bg-gradient-to-r from-blue-600 via-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white p-0.5 transition-all">
                <button
                  type="button"
                  onClick={() => openTemplate(TEMPLATES[0])}
                  className="flex items-center gap-1 sm:gap-1.5 pl-2 pr-1 sm:pl-3.5 sm:pr-2.5 py-1 sm:py-1.5 text-xs sm:text-sm font-medium hover:bg-white/10 rounded-l-full transition-colors active:scale-98"
                >
                  <Plus className="w-3.5 h-3.5 sm:w-4 sm:h-4 stroke-[2.5]" />
                  <span className="hidden sm:inline font-semibold">New site</span>
                </button>
                
                <button
                  type="button"
                  onClick={() => toggleDropdown("newSite")}
                  className="px-1.5 sm:px-2 py-1 sm:py-1.5 hover:bg-white/10 rounded-r-full border-l border-white/20 transition-colors"
                >
                  <ChevronDown
                    className={`w-3.5 h-3.5 sm:w-4 sm:h-4 transition-transform duration-200 ${
                      openDropdown === "newSite" ? "rotate-180" : ""
                    }`}
                  />
                </button>
              </div>

              {/* New Site Templates Dropdown Menu */}
              {openDropdown === "newSite" && (
                <div className="absolute right-0 top-12 w-[calc(100vw-32px)] max-w-xs sm:w-72 bg-white rounded-2xl shadow-xl border border-gray-100 py-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                  <div className="px-3.5 py-2 border-b border-gray-100 flex items-center justify-between">
                    <span className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                      Create with template
                    </span>
                    <span className="text-[11px] text-blue-600 font-medium">{visibleTemplates.length} available</span>
                  </div>
                  <div className="py-1 max-h-80 overflow-y-auto">
                    {visibleTemplates.map((tpl) => (
                      <button
                        key={tpl.id}
                        onClick={() => openTemplate(tpl)}
                        className="w-full flex items-center gap-3 px-3.5 py-2.5 hover:bg-blue-50/70 text-left transition-colors group"
                      >
                        <div className="w-8 h-8 rounded-lg overflow-hidden shrink-0 border border-gray-200 flex items-center justify-center bg-gray-50 group-hover:border-blue-300">
                          {tpl.id === "blank" ? (
                            <Plus className="w-4 h-4 text-blue-600" />
                          ) : tpl.heroImage ? (
                            <img src={tpl.heroImage} alt="" className="w-full h-full object-cover" />
                          ) : (
                            <Globe className="w-4 h-4 text-indigo-600" />
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="text-sm font-medium text-gray-900 group-hover:text-blue-600 flex items-center justify-between">
                            <span className="truncate">{tpl.title}</span>
                            {tpl.id === "blank" && (
                              <span className="text-[10px] bg-gray-100 text-gray-600 px-1.5 py-0.5 rounded font-normal">
                                Blank
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-gray-500 truncate">{tpl.desc}</p>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* 1B. CANVA BUTTON NEAR NEW SITE */}
            <button
              type="button"
              onClick={() => navigateToPage(activePage === "canva" ? "home" : "canva")}
              className={`flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-full text-xs sm:text-sm font-semibold transition-all shadow-xs shrink-0 ${
                activePage === "canva"
                  ? "bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-amber-500/30 ring-2 ring-amber-400/40"
                  : "bg-white hover:bg-amber-50/70 text-amber-950 border border-amber-300/80 hover:border-amber-400"
              }`}
              title={activePage === "canva" ? "Return to Sites Home" : "Open Canva Flyer & Marketing Studio"}
            >
              <Crown className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${activePage === "canva" ? "text-white fill-white" : "text-amber-600 fill-amber-500"}`} />
              <span className="font-bold">Canva</span>
            </button>

            {/* 2. NOTIFICATION BUTTON */}
            <div className="relative shrink-0">
              <IconBtn
                title="Notifications"
                active={openDropdown === "notifications"}
                onClick={() => toggleDropdown("notifications")}
                badge={unreadCount > 0 ? unreadCount : null}
              >
                <Bell className="w-4 h-4 sm:w-5 sm:h-5" />
              </IconBtn>

              {/* Notification Popover Dropdown */}
              {openDropdown === "notifications" && (
                <div className="absolute right-0 top-12 w-[calc(100vw-32px)] max-w-sm sm:w-96 bg-white rounded-2xl shadow-2xl border border-gray-100 overflow-hidden z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                  <div className="px-4 py-3 bg-gradient-to-r from-slate-900 to-slate-800 text-white flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Bell className="w-4 h-4 text-blue-400" />
                      <span className="font-semibold text-sm">Notifications</span>
                      {unreadCount > 0 && (
                        <span className="bg-blue-500 text-white text-[11px] px-2 py-0.5 rounded-full font-medium">
                          {unreadCount} new
                        </span>
                      )}
                    </div>
                    {notifications.length > 0 && (
                      <div className="flex items-center gap-2 text-xs">
                        {unreadCount > 0 && (
                          <button
                            onClick={markAllNotificationsAsRead}
                            className="text-slate-300 hover:text-white transition-colors"
                          >
                            Mark all read
                          </button>
                        )}
                        <button
                          onClick={clearAllNotifications}
                          className="text-slate-400 hover:text-red-300 transition-colors"
                        >
                          Clear
                        </button>
                      </div>
                    )}
                  </div>

                  <div className="max-h-96 overflow-y-auto divide-y divide-gray-100">
                    {notifications.length === 0 ? (
                      <div className="py-12 px-4 text-center">
                        <div className="w-12 h-12 rounded-full bg-gray-100 text-gray-400 flex items-center justify-center mx-auto mb-3">
                          <Check className="w-6 h-6" />
                        </div>
                        <p className="text-sm font-medium text-gray-700">All caught up!</p>
                        <p className="text-xs text-gray-400 mt-1">No new notifications at this time.</p>
                      </div>
                    ) : (
                      notifications.map((item) => {
                        const IconComponent = item.icon || Sparkles;
                        return (
                          <div
                            key={item.id}
                            onClick={() => markNotificationAsRead(item.id)}
                            className={`p-3.5 transition-colors cursor-pointer hover:bg-slate-50 flex gap-3 group/notif ${
                              item.unread ? "bg-blue-50/40" : "bg-white"
                            }`}
                          >
                            <div
                              className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                                item.iconColor || "bg-blue-50 text-blue-600"
                              }`}
                            >
                              <IconComponent className="w-4 h-4" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center justify-between gap-1 mb-0.5">
                                <h4 className={`text-xs ${item.unread ? "font-bold text-gray-900" : "font-medium text-gray-700"}`}>
                                  {item.title}
                                </h4>
                                <div className="flex items-center gap-1.5">
                                  <span className="text-[10px] text-gray-400 shrink-0 flex items-center gap-0.5">
                                    <Clock className="w-2.5 h-2.5" />
                                    {item.time}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={(e) => removeSingleNotification(item.id, e)}
                                    className="opacity-0 group-hover/notif:opacity-100 w-5 h-5 rounded hover:bg-red-50 hover:text-red-600 text-gray-400 flex items-center justify-center transition-all"
                                    title="Dismiss notification"
                                  >
                                    <X className="w-3 h-3" />
                                  </button>
                                </div>
                              </div>
                              <p className="text-xs text-gray-600 line-clamp-2 leading-relaxed">
                                {item.message}
                              </p>
                            </div>
                            {item.unread && (
                              <span className="w-2 h-2 rounded-full bg-blue-600 shrink-0 self-center" />
                            )}
                          </div>
                        );
                      })
                    )}
                  </div>

                  <div className="p-2.5 bg-gray-50 border-t border-gray-100 text-center">
                    <button
                      onClick={() => setOpenDropdown(null)}
                      className="text-xs text-blue-600 hover:text-blue-800 font-medium"
                    >
                      Close notifications
                    </button>
                  </div>
                </div>
              )}
            </div>


            {/* 3. MORE OPTIONS / SETTINGS DROPDOWN (hidden on mobile) */}
            <div className="relative hidden md:block">
              <IconBtn
                title="Options & Settings"
                active={openDropdown === "options"}
                onClick={() => toggleDropdown("options")}
              >
                <SlidersHorizontal className="w-4 h-4" />
              </IconBtn>

              {openDropdown === "options" && (
                <div className="absolute right-0 top-12 w-60 bg-white rounded-2xl shadow-2xl border border-gray-100 py-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                  <div className="px-3 py-1.5 text-xs font-semibold text-gray-400 uppercase tracking-wider">
                    Site Controls
                  </div>
                  <button
                    onClick={() => {
                      setOpenDropdown(null);
                      openTemplate(TEMPLATES[0]);
                    }}
                    className="w-full flex items-center gap-2.5 px-3.5 py-2 text-sm text-gray-700 hover:bg-gray-100 text-left"
                  >
                    <Plus className="w-4 h-4 text-blue-600" /> New Blank Site
                  </button>
                  <button
                    onClick={() => {
                      setOpenDropdown(null);
                      setActiveView("az");
                    }}
                    className="w-full flex items-center gap-2.5 px-3.5 py-2 text-sm text-gray-700 hover:bg-gray-100 text-left"
                  >
                    <ArrowDownAZ className="w-4 h-4 text-gray-500" /> Sort Alphabetically
                  </button>
                  <button
                    onClick={() => {
                      setOpenDropdown(null);
                      setActiveView("reorder");
                    }}
                    className="w-full flex items-center gap-2.5 px-3.5 py-2 text-sm text-gray-700 hover:bg-gray-100 text-left"
                  >
                    <ListTree className="w-4 h-4 text-gray-500" /> Reset View Order
                  </button>
                  
                  <div className="h-px bg-gray-100 my-1.5" />
                  
                  <button
                    onClick={() => setOpenDropdown(null)}
                    className="w-full flex items-center gap-2.5 px-3.5 py-2 text-sm text-gray-700 hover:bg-gray-100 text-left"
                  >
                    <Settings className="w-4 h-4 text-gray-500" /> Preferences
                  </button>
                  <button
                    onClick={() => setOpenDropdown(null)}
                    className="w-full flex items-center gap-2.5 px-3.5 py-2 text-sm text-gray-700 hover:bg-gray-100 text-left"
                  >
                    <HelpCircle className="w-4 h-4 text-gray-500" /> Help & Documentation
                  </button>
                </div>
              )}
            </div>

            {/* Separator */}
            <div className="w-px h-6 bg-gray-200 mx-0.5 hidden sm:block" />

            {/* 5. USER PROFILE & ACCOUNT DROPDOWN */}
            <div className="relative">
              <button
                type="button"
                onClick={() => toggleDropdown("profile")}
                className="relative w-9 h-9 rounded-full bg-gradient-to-tr from-amber-800 to-amber-600 text-white flex items-center justify-center text-sm font-semibold shadow-xs hover:ring-3 hover:ring-blue-200 transition-all"
                title="Account"
              >
                A
              </button>

              {openDropdown === "profile" && (
                <div className="absolute right-0 top-12 w-72 sm:w-80 bg-white rounded-3xl shadow-2xl border border-gray-100 p-4 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                  <div className="flex flex-col items-center text-center pb-4 border-b border-gray-100">
                    <div className="w-16 h-16 rounded-full bg-gradient-to-tr from-amber-800 to-amber-600 text-white flex items-center justify-center text-2xl font-bold shadow-md mb-2">
                      A
                    </div>
                    <h3 className="font-semibold text-gray-900 text-base">Admin</h3>
                    <button
                      onClick={() => setOpenDropdown(null)}
                      className="mt-3 px-4 py-1.5 text-xs font-medium text-blue-700 border border-gray-300 rounded-full hover:bg-blue-50 transition-colors"
                    >
                      Manage your Account
                    </button>
                  </div>

                  <div className="py-2 space-y-1">
                    <button
                      onClick={() => setOpenDropdown(null)}
                      className="w-full flex items-center gap-3 px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded-xl transition-colors text-left"
                    >
                      <User className="w-4 h-4 text-gray-500" />
                      <span>Add another account</span>
                    </button>
                    <button
                      onClick={() => setOpenDropdown(null)}
                      className="w-full flex items-center gap-3 px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded-xl transition-colors text-left"
                    >
                      <LogOut className="w-4 h-4 text-red-500" />
                      <span>Sign out</span>
                    </button>
                  </div>

                  <div className="pt-2 border-t border-gray-100 flex items-center justify-center gap-3 text-[11px] text-gray-400">
                    <span className="hover:underline cursor-pointer">Privacy Policy</span>
                    <span>•</span>
                    <span className="hover:underline cursor-pointer">Terms of Service</span>
                  </div>
                </div>
              )}
            </div>

          </div>
        </div>
      </header>

      {/* MAIN CONTENT CONTAINER */}
      <main className="w-full max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-10 pt-6 sm:pt-8 pb-16">
        {activePage === "canva" ? (
          /* SEPARATE CANVA LANDING PAGE (Matching Screenshot 2) */
          <div className="animate-in fade-in duration-200">
            <CanvaDesignSection
              searchQuery={search}
              onOpenEditor={handleOpenCanvaDesign}
              onOpenCanvaEditor={handleOpenCanvaDesign}
              showToast={showToast}
            />
          </div>
        ) : (
          /* SITES HOME PAGE (Marqwon Website Templates & Recent Sites - Canva section removed) */
          <div className="animate-in fade-in duration-200">
            {/* MARQWON DYNAMICS HERO & TEMPLATES SHOWCASE */}
            <section className="mb-12">

              {/* Template Gallery with Marqwon Dynamics Filter Tabs */}
              <div id="marqwon-templates-grid">
                <div className="mb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-2">
                  <div>
                    <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2.5">
                      <span>Marqwon Dynamics Website Templates</span>
                      {search.trim() && (
                        <span className="clay-pill text-xs bg-blue-100 text-blue-800 font-semibold px-2.5 py-0.5 rounded-full">
                          {visibleTemplates.length} {visibleTemplates.length === 1 ? "match" : "matches"}
                        </span>
                      )}
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                      {search.trim()
                        ? `Showing templates matching "${search}"`
                        : "Each site template is crafted with distinct architecture, authentic content structures, and modern design systems."}
                    </p>
                  </div>

                  <div className="flex items-center gap-3 self-start sm:self-auto">
                    {search.trim() && (
                      <button
                        onClick={() => setSearch("")}
                        className="text-xs text-blue-600 hover:text-blue-800 font-semibold flex items-center gap-1"
                      >
                        <X className="w-3.5 h-3.5" /> Clear template search
                      </button>
                    )}

                    {/* Redirects to the dedicated Flyer & Marketing Templates page */}
                    <button
                      onClick={() => {
                        if (onOpenFlyerTemplates) {
                          onOpenFlyerTemplates();
                        } else {
                          const el = document.getElementById("canva-design-section");
                          if (el) el.scrollIntoView({ behavior: "smooth" });
                        }
                      }}
                      className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-white text-xs font-bold shadow-md transition-all active:scale-[0.98]"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      Browse Flyer Templates
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Template Cards Grid or Empty Search State */}
                {visibleTemplates.length === 0 ? (
                  <div className="clay-card text-center py-12 px-4 bg-white/90 backdrop-blur-xs rounded-3xl border border-slate-200/80 shadow-xs max-w-md mx-auto my-6">
                    <div className="clay-bubble w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto mb-3 shadow-xs">
                      <Search className="w-6 h-6" />
                    </div>
                    <h3 className="text-base font-bold text-slate-900">No templates found</h3>
                    <p className="text-xs text-slate-500 mt-1 max-w-xs mx-auto">
                      No website templates match "{search}". Try searching for hotel, hospital, cafe, saas, or portfolio.
                    </p>
                    <button
                      onClick={() => setSearch("")}
                      className="clay-btn-primary mt-4 px-4 py-1.5 rounded-xl text-white text-xs font-semibold"
                    >
                      Clear search
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                    {visibleTemplates.map((tpl) => {
                      const Thumb = THUMBS[tpl.id];
                      return (
                        <div
                          key={tpl.id}
                          onClick={() => openTemplate(tpl)}
                          className="clay-card clay-card-interactive group rounded-3xl border border-slate-200/80 overflow-hidden bg-white transition-all duration-300 flex flex-col justify-between cursor-pointer"
                        >
                          <div>
                            {/* Thumbnail with Live Hover Actions */}
                            <div className="aspect-[210/145] overflow-hidden relative bg-slate-950 m-2 rounded-2xl border border-slate-900/40">
                              <Thumb />
                              <div className="absolute inset-0 bg-white/35 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2 backdrop-blur-[2px]">
                                <span className="clay-btn-primary px-4 py-2 rounded-xl text-white text-xs font-bold shadow-lg flex items-center gap-1.5 transform translate-y-2 group-hover:translate-y-0 transition-transform">
                                  Edit in Studio <ArrowRight className="w-3.5 h-3.5" />
                                </span>
                              </div>
                            </div>

                            {/* Card Content */}
                            <div className="p-4 pt-2">
                              <div className="flex items-center justify-between mb-1.5">
                                <span className="clay-pill text-[10px] uppercase font-bold tracking-wider px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700">
                                  {tpl.tag}
                                </span>
                                <span className="text-[11px] font-bold text-amber-600 flex items-center gap-0.5">
                                  <span>★</span> 5.0
                                </span>
                              </div>
                              <h4 className="font-extrabold text-slate-900 text-sm group-hover:text-blue-600 transition-colors truncate">
                                {tpl.title}
                              </h4>
                              <p className="text-xs text-slate-500 mt-1 line-clamp-2 leading-relaxed">
                                {tpl.desc}
                              </p>
                            </div>
                          </div>

                          <div className="px-4 pb-4 pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-slate-400">
                            <span className="font-medium">Responsive CMS</span>
                            <span className="text-blue-600 font-bold group-hover:translate-x-0.5 transition-transform flex items-center gap-0.5">Use &rarr;</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </section>

        {/* Recent Sites Section Header */}
        <div id="recent-sites-section" className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6 pt-4">
          <div className="flex items-center gap-2.5">
            <h2 className="text-xl font-extrabold text-slate-900 tracking-tight">Recent Sites</h2>
            <span className="clay-pill text-xs bg-blue-100/90 text-blue-800 font-bold px-2.5 py-0.5 rounded-full">
              {visibleRecent.length} {visibleRecent.length === 1 ? "project" : "projects"}
            </span>
          </div>

          <div className="flex items-center gap-2 text-slate-700 text-sm flex-wrap">
            <button className="clay-btn flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold">
              Owned by anyone <ChevronDown className="w-3.5 h-3.5 text-slate-500" />
            </button>
            
            <div className="clay-inset flex items-center p-1 rounded-xl border border-white/60">
              <button
                title="List view"
                onClick={() => setActiveView("reorder")}
                className={`p-1.5 rounded-lg transition-all ${
                  activeView === "reorder" ? "clay-card text-blue-600 shadow-xs" : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <ListTree className="w-4 h-4" />
              </button>
              <button
                title="Sort A-Z"
                onClick={() => setActiveView("az")}
                className={`p-1.5 rounded-lg transition-all ${
                  activeView === "az" ? "clay-card text-blue-600 shadow-xs" : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <ArrowDownAZ className="w-4 h-4" />
              </button>
              <button
                title="Group by folder"
                onClick={() => setActiveView("folder")}
                className={`p-1.5 rounded-lg transition-all ${
                  activeView === "folder" ? "clay-card text-blue-600 shadow-xs" : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <Folder className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Sites Grid / Empty State */}
        {visibleRecent.length === 0 ? (
          <div className="clay-card rounded-3xl border border-slate-200/80 p-12 text-center max-w-lg mx-auto shadow-xs bg-white">
            <div className="clay-bubble w-14 h-14 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto mb-3 shadow-xs">
              <Search className="w-7 h-7" />
            </div>
            <h3 className="text-base font-extrabold text-slate-800">No sites found</h3>
            <p className="text-sm text-slate-500 mt-1 mb-5">
              {search ? `No sites match "${search}". Try searching with a different term.` : "You don't have any recent sites yet."}
            </p>
            <button
              onClick={() => openTemplate(TEMPLATES[0])}
              className="clay-btn-primary inline-flex items-center gap-2 px-4 py-2 text-white text-sm font-bold rounded-xl shadow-xs transition-transform active:scale-95"
            >
              <Plus className="w-4 h-4" /> Create a blank site
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
            {visibleRecent.map((site) => {
              const Thumb = THUMBS[site.thumb] || BlankThumb;
              return (
                <div
                  key={site.id}
                  onClick={() => openRecent(site)}
                  className="clay-card clay-card-interactive group relative bg-white border border-slate-200/80 rounded-3xl overflow-hidden cursor-pointer transition-all duration-200 flex flex-col"
                >
                  <div className="aspect-[16/10] overflow-hidden bg-slate-100 relative m-2 rounded-2xl border border-slate-200/60">
                    {site.thumb && THUMBS[site.thumb] && site.thumb !== "blank" ? (
                      <Thumb />
                    ) : (
                      <div
                        className="w-full h-full flex flex-col justify-between p-3.5 text-white overflow-hidden relative select-none"
                        style={{
                          backgroundColor: site.heroColor || "#1e293b",
                          backgroundImage: site.heroImage
                            ? `linear-gradient(rgba(0,0,0,0.3), rgba(0,0,0,0.6)), url(${site.heroImage})`
                            : undefined,
                          backgroundSize: "cover",
                          backgroundPosition: "center",
                        }}
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span className="clay-pill text-[10px] font-bold tracking-wide uppercase px-2 py-0.5 rounded-full bg-white/25 backdrop-blur-xs text-white truncate max-w-[70%]">
                            {site.title || "Untitled site"}
                          </span>
                          <span className="text-[9px] text-white/80 font-mono">
                            {site.blocks?.length || 0} blk
                          </span>
                        </div>
                        <div>
                          <div className="text-xs sm:text-sm font-extrabold text-white line-clamp-2 leading-snug drop-shadow-xs">
                            {site.pageTitle || "Your page title"}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                  
                  <div className="flex items-center justify-between px-4 py-3 border-t border-slate-100">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="clay-bubble w-7 h-7 bg-blue-600 text-white flex items-center justify-center shrink-0 shadow-xs">
                        <Globe className="w-3.5 h-3.5" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-sm font-bold text-slate-900 group-hover:text-blue-600 transition-colors truncate">
                          {site.title}
                        </div>
                        <div className="text-xs text-slate-400 mt-0.5 truncate">{site.opened}</div>
                      </div>
                    </div>
                    
                    <div className="relative site-more-menu-container">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setMenuOpenId(menuOpenId === site.id ? null : site.id);
                        }}
                        className="clay-btn w-8 h-8 rounded-xl flex items-center justify-center text-slate-500 hover:text-slate-800 transition-colors"
                      >
                        <MoreVertical className="w-4 h-4" />
                      </button>

                      {menuOpenId === site.id && (
                        <div
                          onClick={(e) => e.stopPropagation()}
                          className="clay-card absolute right-0 bottom-full mb-1 w-44 bg-white rounded-2xl shadow-xl border border-slate-200/90 py-1.5 z-30 animate-in fade-in zoom-in-95 duration-100"
                        >
                          <button
                            onClick={() => renameSite(site)}
                            className="w-full flex items-center gap-2.5 px-3.5 py-2 text-sm text-slate-700 hover:bg-slate-100 text-left transition-colors font-medium"
                          >
                            <Pencil className="w-4 h-4 text-slate-500" /> Rename
                          </button>
                          <button
                            onClick={() => deleteSite(site)}
                            className="w-full flex items-center gap-2.5 px-3.5 py-2 text-sm text-red-600 hover:bg-red-50 text-left transition-colors font-medium"
                          >
                            <Trash2 className="w-4 h-4 text-red-500" /> Remove
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
          </div>
        )}
        
      </main>

      {/* Floating Toast Notification with Undo */}
      {toast && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-gray-900 text-white text-sm px-4 py-2.5 rounded-xl shadow-2xl z-50 flex items-center gap-3 animate-in fade-in slide-in-from-bottom-2 duration-150">
          <span>{typeof toast === "string" ? toast : toast.message}</span>
          {toast.onUndo && (
            <button
              onClick={() => {
                toast.onUndo();
                setToast(null);
              }}
              className="text-blue-400 hover:text-blue-300 font-semibold text-xs uppercase tracking-wider pl-2 border-l border-gray-700"
            >
              Undo
            </button>
          )}
        </div>
      )}

      {/* Trash Management Modal */}
      {isTrashOpen && (
        <div
          className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-in fade-in duration-150"
          onClick={() => setIsTrashOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[85vh] animate-in zoom-in-95 duration-150 border border-gray-100"
          >
            <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-slate-50/80">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-red-50 text-red-600 flex items-center justify-center">
                  <Trash2 className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base font-semibold text-gray-900">Trash ({trash.length})</h3>
                  <p className="text-xs text-gray-500">Items in trash can be restored or deleted forever</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {trash.length > 0 && (
                  <button
                    onClick={emptyTrash}
                    className="text-xs text-red-600 hover:text-red-700 hover:bg-red-50 font-medium px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1.5"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Empty trash
                  </button>
                )}
                <button
                  onClick={() => setIsTrashOpen(false)}
                  className="w-8 h-8 rounded-full hover:bg-gray-200/70 flex items-center justify-center text-gray-500"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="p-6 overflow-y-auto flex-1 divide-y divide-gray-100">
              {trash.length === 0 ? (
                <div className="py-12 text-center">
                  <div className="w-14 h-14 rounded-full bg-gray-100 text-gray-400 flex items-center justify-center mx-auto mb-3">
                    <Trash2 className="w-7 h-7" />
                  </div>
                  <p className="text-base font-medium text-gray-700">Trash is empty</p>
                  <p className="text-xs text-gray-400 mt-1 max-w-sm mx-auto">
                    Sites you remove will show up here. You can restore them anytime.
                  </p>
                </div>
              ) : (
                trash.map((site) => (
                  <div key={site.id} className="py-3.5 flex items-center justify-between gap-4 first:pt-0 last:pb-0">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600 shrink-0">
                        <Globe className="w-5 h-5" />
                      </div>
                      <div className="min-w-0">
                        <h4 className="text-sm font-semibold text-gray-900 truncate">{site.title}</h4>
                        <p className="text-xs text-gray-400">Deleted at {site.deletedAt || "recently"}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        onClick={() => restoreSite(site)}
                        className="px-3 py-1.5 rounded-lg border border-gray-200 hover:bg-gray-50 text-xs font-medium text-gray-700 flex items-center gap-1.5 transition-colors"
                        title="Restore site"
                      >
                        <RotateCcw className="w-3.5 h-3.5 text-blue-600" /> Restore
                      </button>
                      <button
                        onClick={() => deletePermanently(site.id)}
                        className="px-3 py-1.5 rounded-lg hover:bg-red-50 text-xs font-medium text-red-600 flex items-center gap-1.5 transition-colors"
                        title="Delete permanently"
                      >
                        <Trash2 className="w-3.5 h-3.5" /> Delete forever
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Floating Circular Expandable Shortcut Widget */}
      <FloatingShortcutWidget
        onNewBlankSite={() => openTemplate(TEMPLATES[0])}
        onOpenCanva={() => {
          navigateToPage("canva");
          window.scrollTo({ top: 0, behavior: "smooth" });
        }}
        onScrollRecent={() => {
          if (activePage !== "home") navigateToPage("home");
          setTimeout(() => {
            const el = document.getElementById("recent-sites-section");
            if (el) el.scrollIntoView({ behavior: "smooth" });
          }, 50);
        }}
        onScrollTemplates={() => {
          if (activePage !== "home") navigateToPage("home");
          setTimeout(() => {
            const el = document.getElementById("marqwon-templates-grid");
            if (el) el.scrollIntoView({ behavior: "smooth" });
          }, 50);
        }}
        onFocusSearch={() => {
          const el = document.getElementById("main-search-input");
          if (el) {
            el.focus();
            window.scrollTo({ top: 0, behavior: "smooth" });
          }
        }}
        recentCount={recent.length}
      />
    </div>
  );
}