import { lazy, Suspense, useMemo, useState, useEffect, useRef, useCallback } from "react";
import { createPortal } from "react-dom";
import { apiGet, apiPost, apiPut, apiPatch, apiDelete, getStoredAccessToken } from "@shared/utils/apiClient.js";
import { showToast as triggerGooeyToast } from "./utils/toast.js";
import { PLACEHOLDER_IMAGES } from "./placeholders.js";
import CanvaDesignSection from "./components/CanvaDesignSection.jsx";
import FloatingShortcutWidget from "./components/FloatingShortcutWidget.jsx";
import whitebgImg from "./images/whitebg.jpg";
import {
  RESTAURANT_TEMPLATES,
  RESTAURANT_TEMPLATE_BLOCKS,
  RESTAURANT_TEMPLATE_PHOTOS,
  RESTAURANT_CATEGORIES,
} from "./restaurantTemplatesData.jsx";

// Stable module-level toast timer so it survives re-renders.
let _homeToastTimer = null;
import {
  Menu, Search, MoreVertical, ChevronDown, ChevronRight, ListTree,
  ArrowDownAZ, Folder, Globe, FileText, Table2, Presentation,
  Pencil, Trash2, UtensilsCrossed, Coffee, Wine, CalendarClock,
  Bell, Plus, X, Check, Settings, HelpCircle, User, LogOut,
  Sparkles, ExternalLink, HardDrive, Layers, SlidersHorizontal,
  Bookmark, CheckCircle2, ShieldCheck, Clock, RotateCcw,
  MonitorSmartphone, Cloud, Crown, ArrowRight, Eye, Star, Heart,
  Palette, LayoutDashboard, Store, ShoppingBag, KeyRound, UserCheck,
  Power, MessageSquareHeart, Terminal
} from "lucide-react";
import {
  getCurrentUser,
  isSuperAdmin,
  isDeveloper,
  isAdminRole,
  getAuthorizedDashboardUrl,
  loginAsGuest,
  logoutAdmin,
  subscribeAdminAuth,
  GUEST_USER,
} from "./utils/adminAuth.js";
import { getPortalUrl, getLiveSiteDirectUrl } from "@shared/utils/portalUrls.js";
import AuthModal from "./components/auth/AuthModal.jsx";
import FeedbackModal from "./components/FeedbackModal.jsx";
import PlainLandingPage from "./components/PlainLandingPage.jsx";
import ConfirmModal from "./components/ConfirmModal.jsx";
import PricingModal from "./components/PricingModal.jsx";
import LazyLoader from "./components/LazyLoader.jsx";
import BottomMenu from "./components/ui/bottom-menu.tsx";

const BusinessBrandingForm = lazy(() => import("./components/BusinessBrandingForm.jsx"));
import AccountPage from "./components/AccountPage.jsx";
import FavoritesPage from "./components/FavoritesPage.jsx";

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
  "brightsmile-dental": (id) => [
    { id: id + 1, type: "dn-hero" },
    { id: id + 2, type: "dn-intro" },
    { id: id + 3, type: "dn-services" },
    { id: id + 4, type: "dn-credentials" },
    { id: id + 5, type: "dn-why" },
    { id: id + 6, type: "dn-stats" },
    { id: id + 7, type: "dn-pricing" },
    { id: id + 8, type: "dn-reviews" },
    { id: id + 9, type: "dn-cta" },
    { id: id + 10, type: "dn-map" },
  ],
  "carespring-hospital": (id) => [
    { id: id + 1, type: "care-hero" },
    { id: id + 2, type: "care-stats" },
    { id: id + 3, type: "care-specialties" },
    { id: id + 4, type: "care-doctors" },
    { id: id + 5, type: "care-packages" },
    { id: id + 6, type: "care-emergency" },
    { id: id + 7, type: "care-testimonials" },
    { id: id + 8, type: "care-news" },
    { id: id + 9, type: "care-locations" },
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
  restaurant: (id) => [
    {
      id: id + 1,
      type: "text",
      content: "A royal culinary journey through the flavours of undivided Punjab — slow-cooked gravies, tandoor-fired classics and closely guarded family recipes, served the way they were meant to be since 1947."
    },
    {
      id: id + 2,
      type: "menu",
      title: "Signature Dishes",
      itemLabel: "dish",
      items: [
        { id: id + 20, name: "Butter Chicken", desc: "Tandoor-charred chicken, simmered in a velvet tomato-butter gravy", price: "$18" },
        { id: id + 21, name: "Dal Makhani", desc: "Whole black lentils, slow-cooked overnight with butter and cream", price: "$14" },
        { id: id + 22, name: "Seekh Kebab", desc: "Hand-minced mutton, skewered with herbs, finished over live coal", price: "$16" },
        { id: id + 23, name: "Malai Kofta", desc: "Paneer and potato dumplings in a mild, creamy cashew gravy", price: "$15" },
      ],
    },
    {
      id: id + 3,
      type: "hours",
      title: "Reservations & Dining Hours",
      rows: [
        { day: "Lunch & Dinner Service", time: "Noon – 11:30 PM Daily" },
        { day: "Private Dining & Events", time: "By Appointment" },
        { day: "Walk-ins", time: "Welcome — Parties of 8+ Recommend Booking Ahead" },
      ],
    },
    { id: id + 4, type: "gallery", images: TEMPLATE_IMAGES.restaurant.gallery },
  ],
  ...RESTAURANT_TEMPLATE_BLOCKS,
};

// Single source of truth for template photography — used by BOTH the
// template card thumbnails on this Home page AND the actual site hero
// (heroImage) once a template is opened in the Editor, so what you see
// on the card is exactly what you get after clicking it.
const TEMPLATE_PHOTOS = {
  hotel: {
    thumb: "https://images.unsplash.com/photo-1720530522502-df0adff8143b?auto=format&fit=crop&w=600&q=80",
    hero: "https://images.unsplash.com/photo-1720530522502-df0adff8143b?auto=format&fit=crop&w=1600&q=80",
  },
  cafe: {
    thumb: "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=600&q=80",
    hero: "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=1600&q=80",
  },
  hospital: {
    thumb: "https://images.unsplash.com/photo-1517120026326-d87759a7b63b?auto=format&fit=crop&w=600&q=80",
    hero: "https://images.unsplash.com/photo-1517120026326-d87759a7b63b?auto=format&fit=crop&w=1600&q=80",
  },
  saas: {
    thumb: "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=600&q=80",
    hero: "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=1600&q=80",
  },
  portfolio: {
    thumb: "https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=600&q=80",
    hero: "https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=1600&q=80",
  },
  fitness: {
    thumb: "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=600&q=80",
    hero: "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=1600&q=80",
  },
  architecture: {
    thumb: "https://images.unsplash.com/photo-1487958449943-2429e8be8625?auto=format&fit=crop&w=600&q=80",
    hero: "https://images.unsplash.com/photo-1487958449943-2429e8be8625?auto=format&fit=crop&w=1600&q=80",
  },
  restaurant: {
    thumb: "https://images.pexels.com/photos/5374014/pexels-photo-5374014.jpeg?auto=compress&cs=tinysrgb&w=600",
    hero: "https://images.pexels.com/photos/5374014/pexels-photo-5374014.jpeg?auto=compress&cs=tinysrgb&w=1600",
  },
};

const TEMPLATES = [
  { id: "blank", title: "Blank Canvas", category: "all", tag: "Starter", siteName: "Untitled site", pageTitle: "Your page title", heroColor: "#0f172a", desc: "Start fresh with zero constraints", price: "Free" },
  ...RESTAURANT_TEMPLATES,
  { id: "brightsmile-dental", title: "BrightSmile Dental Clinic", category: "health", tag: "Dental", siteName: "BrightSmile Dental", pageTitle: "Advanced implant & restorative dental care", heroColor: "#0b2a55", heroImage: "https://images.unsplash.com/photo-1629909613654-28e377c37b09?auto=format&fit=crop&w=1600&q=80", desc: "Dental clinic site: call-to-book header, services, credentials, price list, stats band, reviews, map, dark footer — 7 pages", price: "$59" },
  { id: "carespring-hospital", title: "CareSpring Multi-Specialty Hospital", category: "health", tag: "Healthcare", siteName: "CareSpring", pageTitle: "Compassionate care, trusted by generations", heroColor: "#062f33", heroImage: "https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&w=1600&q=80", desc: "Full hospital site: booking hero, animated stats, specialties, doctors, health packages, testimonials, news, locations — 6 pages", price: "$79" },
  { id: "hospital", title: "Hospital & Medical Care", category: "health", tag: "Healthcare", siteName: "AuraCare Health Institute", pageTitle: "Compassionate Care. Clinical Excellence.", heroColor: "#042f2e", heroImage: TEMPLATE_PHOTOS.hospital.hero, desc: "Specialist doctor team roster & 24/7 ICU", price: "$49" },
  { id: "cafe", title: "Specialty Cafe & Roastery", category: "cafe", tag: "Food & Beverage", siteName: "Lumina Artisan Cafe", pageTitle: "Crafted with Passion. Roasted to Perfection.", heroColor: "#2c1810", heroImage: TEMPLATE_PHOTOS.cafe.hero, desc: "Interactive coffee menu board & bakery", price: "$29" },
  { id: "hotel", title: "Luxury Hotel & Resort", category: "hospitality", tag: "Hospitality", siteName: "The Grand Azure", pageTitle: "Coastal Elegance & Luxury Resort", heroColor: "#0b132b", heroImage: TEMPLATE_PHOTOS.hotel.hero, desc: "Ocean villas, suites & spa booking", price: "$59" },
  { id: "saas", title: "SaaS AI Cloud Platform", category: "tech", tag: "Enterprise", siteName: "Nexus AI Cloud", pageTitle: "Autonomous Agent Cloud Orchestration", heroColor: "#030712", heroImage: TEMPLATE_PHOTOS.saas.hero, desc: "Next-gen developer cloud & API mesh", price: "$79" },
  { id: "portfolio", title: "Minimal Creative Studio", category: "creative", tag: "Design Studio", siteName: "Studio Veloce", pageTitle: "Creative Direction & Spatial Digital", heroColor: "#18181b", heroImage: TEMPLATE_PHOTOS.portfolio.hero, desc: "Swiss editorial typography & spatial design", price: "$39" },
  { id: "fitness", title: "Athletic Club & Gym", category: "fitness", tag: "Sports & Health", siteName: "IronCore Athletic", pageTitle: "Elite Performance Training & Lab", heroColor: "#09090b", heroImage: TEMPLATE_PHOTOS.fitness.hero, desc: "Powerlifting, HIIT schedule & cryo lab", price: "$39" },
  { id: "architecture", title: "Architecture & Estates", category: "architecture", tag: "Real Estate", siteName: "Atelier Kroma", pageTitle: "Sustainable Architecture & Residences", heroColor: "#292524", heroImage: TEMPLATE_PHOTOS.architecture.hero, desc: "Biophilic pavilions & blueprint specs", price: "$49" },
  { id: "restaurant", title: "Fine Dine Indian Restaurant", category: "fine-dine", tag: "Restaurant", siteName: "Shahi Darbar", pageTitle: "A Royal Culinary Legacy Since 1947", heroColor: "#33070d", heroImage: TEMPLATE_PHOTOS.restaurant.hero, desc: "Signature tandoor menu & table reservations", price: "$39" },
];

const INITIAL_NOTIFICATIONS = [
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
    <div className="w-full h-full relative flex items-center justify-center bg-gradient-to-br from-slate-50 via-white to-slate-100 overflow-hidden">
      {/* Dotted grid backdrop, like a blank artboard */}
      <div
        className="absolute inset-0 opacity-60"
        style={{
          backgroundImage: "radial-gradient(circle, #cbd5e1 1px, transparent 1px)",
          backgroundSize: "16px 16px",
        }}
      />

      {/* Ambient color blobs, subtly breathing */}
      <div className="absolute -top-6 -left-6 w-24 h-24 rounded-full bg-violet-300/25 blur-2xl animate-pulse" />
      <div className="absolute -bottom-8 -right-4 w-28 h-28 rounded-full bg-amber-300/20 blur-2xl animate-pulse [animation-delay:700ms]" />

      {/* The centerpiece: a sketched "browser window" being drawn */}
      <div className="relative w-[62%] aspect-[4/3] transition-transform duration-500 ease-out group-hover:-translate-y-1 group-hover:scale-[1.04]">
        {/* Window card with dashed outline, like it's mid-sketch */}
        <div className="absolute inset-0 rounded-xl border-2 border-dashed border-violet-300 bg-white/70 shadow-sm backdrop-blur-xs overflow-hidden">
          {/* Tiny browser chrome dots */}
          <div className="absolute top-2 left-2.5 flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-rose-300" />
            <span className="w-1.5 h-1.5 rounded-full bg-amber-300" />
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-300" />
          </div>
          {/* Faint placeholder content lines inside the window */}
          <div className="absolute inset-x-3 top-7 space-y-1.5">
            <div className="h-1 rounded-full bg-slate-200 w-2/3" />
            <div className="h-1 rounded-full bg-slate-200 w-1/2" />
            <div className="h-1 rounded-full bg-slate-200 w-3/5" />
          </div>
        </div>

        {/* Pencil actively "drawing" the corner, animates on hover */}
        <div className="absolute -bottom-2.5 -right-2.5 w-7 h-7 rounded-lg bg-white shadow-md border border-slate-200 flex items-center justify-center rotate-[8deg] transition-transform duration-300 ease-out group-hover:rotate-[-6deg] group-hover:scale-110">
          <Pencil className="w-3.5 h-3.5 text-violet-600" />
        </div>

        {/* Logo badge: layered gradient rings + soft glow + shine sweep + sparkle icon */}
        <div className="absolute -top-4 -left-4 w-11 h-11">
          {/* Outer pulsing glow */}
          <div className="absolute inset-0 rounded-full bg-gradient-to-br from-indigo-500 via-violet-500 to-fuchsia-500 blur-md opacity-60 animate-pulse" />
          {/* Rotating conic-style ring for a "premium logo" feel */}
          <div
            className="absolute -inset-0.5 rounded-full opacity-90 transition-transform duration-700 ease-out group-hover:rotate-180"
            style={{
              background: "conic-gradient(from 0deg, #6366f1, #a855f7, #ec4899, #6366f1)",
            }}
          />
          {/* Main badge face */}
          <div className="absolute inset-[3px] rounded-full bg-gradient-to-br from-indigo-500 via-violet-500 to-fuchsia-500 shadow-lg shadow-violet-500/40 flex items-center justify-center ring-2 ring-white overflow-hidden transition-transform duration-300 ease-out group-hover:scale-110">
            {/* Diagonal shine sweeping across on hover */}
            <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 ease-out bg-gradient-to-r from-transparent via-white/50 to-transparent" />
            <Sparkles className="w-4.5 h-4.5 text-white drop-shadow-sm relative" />
          </div>
        </div>
      </div>

      {/* Sparkle accents scattered around */}
      <span className="absolute top-6 right-9 text-amber-400 text-sm leading-none animate-pulse">✦</span>
      <span className="absolute bottom-7 left-8 text-indigo-300 text-[10px] leading-none">✦</span>
    </div>
  );
}

// Shared "live site preview" thumbnail — renders a scaled-down browser
// window (chrome bar + nav + hero) using each template's real siteName /
// pageTitle / hero photo, so every card shows how the actual published
// page looks instead of a generic marketing-style overlay card.
function SitePreviewThumb({ domain, badge, siteName, navLinks, pageTitle, tagline, ctaPrimary, ctaSecondary, image, accent = "bg-indigo-600", dark = true }) {
  return (
    <div className="relative w-full h-full flex flex-col bg-white overflow-hidden">
      {/* Mini site nav */}
      <div className="flex items-center justify-between px-2 py-1 bg-white border-b border-slate-100 shrink-0">
        <span className="text-[7px] font-extrabold text-slate-800 truncate">{siteName}</span>
        <div className="hidden sm:flex items-center gap-1.5 text-[5.5px] font-semibold text-slate-500">
          <span className={`px-1 py-0.5 rounded-full text-white ${accent}`}>{navLinks[0]}</span>
          {navLinks.slice(1).map((l) => (
            <span key={l}>{l}</span>
          ))}
        </div>
      </div>

      {/* Hero section, matching the real page's photo + headline */}
      <div
        className="relative flex-1 flex flex-col items-center justify-center text-center px-2 py-1.5"
        style={image ? { backgroundImage: `url(${image})`, backgroundSize: "cover", backgroundPosition: "center" } : undefined}
      >
        {image && <div className={`absolute inset-0 ${dark ? "bg-slate-900/45" : "bg-white/55"}`} />}
        {badge && (
          <span className={`relative mb-1 text-[5px] font-semibold px-1.5 py-0.5 rounded-full ${accent} text-white`}>
            {badge}
          </span>
        )}
        <h4 className={`relative text-[10px] font-extrabold leading-tight drop-shadow max-w-[85%] ${!image && !dark ? "text-slate-900" : "text-white"}`}>
          {pageTitle}
        </h4>
        {tagline && (
          <p className={`relative mt-0.5 text-[5.5px] leading-snug max-w-[80%] ${!image && !dark ? "text-slate-500" : "text-slate-200"}`}>
            {tagline}
          </p>
        )}
        <div className="relative mt-1.5 flex items-center gap-1">
          <span className={`text-[5.5px] font-bold text-white px-2 py-0.5 rounded-md shadow ${accent}`}>{ctaPrimary}</span>
          <span className={`text-[5.5px] font-bold px-2 py-0.5 rounded-md border ${!image && !dark ? "text-slate-700 border-slate-300" : "text-white border-white/70"}`}>{ctaSecondary}</span>
        </div>
      </div>
    </div>
  );
}

function HotelThumb() {
  return (
    <SitePreviewThumb
      domain="thegrandazure.com"
      badge="★ 5-Star Luxury"
      siteName="The Grand Azure"
      navLinks={["Home", "Rooms", "Spa", "Contact"]}
      pageTitle="Coastal Elegance & Luxury Resort"
      tagline="Ocean villas, suites & spa booking"
      ctaPrimary="Book a Stay →"
      ctaSecondary="View Rooms"
      image={TEMPLATE_PHOTOS.hotel.hero}
      accent="bg-amber-600"
    />
  );
}

function CafeThumb() {
  return (
    <SitePreviewThumb
      domain="luminaroastery.com"
      badge="☕ Lumina Roastery"
      siteName="Lumina Artisan Cafe"
      navLinks={["Home", "Menu", "Roastery", "Visit"]}
      pageTitle="Crafted with Passion. Roasted to Perfection."
      tagline="Interactive coffee menu board & bakery"
      ctaPrimary="View Menu →"
      ctaSecondary="Find Us"
      image={TEMPLATE_PHOTOS.cafe.hero}
      accent="bg-amber-700"
    />
  );
}

function HospitalThumb() {
  return (
    <SitePreviewThumb
      domain="auracare-health-institute.com"
      badge="🏥 24/7 Clinical Care"
      siteName="AuraCare Health Institute"
      navLinks={["Home", "About", "Services", "Contact"]}
      pageTitle="Compassionate Care. Clinical Excellence."
      tagline="Specialist doctor team roster & 24/7 ICU"
      ctaPrimary="Explore Offerings →"
      ctaSecondary="Learn More"
      image={TEMPLATE_PHOTOS.hospital.hero}
      accent="bg-indigo-600"
    />
  );
}

function SaasThumb() {
  return (
    <SitePreviewThumb
      domain="nexusaicloud.com"
      badge="⚡ Sub-ms Inference"
      siteName="Nexus AI Cloud"
      navLinks={["Home", "Platform", "Pricing", "Docs"]}
      pageTitle="Autonomous Agent Cloud Orchestration"
      tagline="Next-gen developer cloud & API mesh"
      ctaPrimary="Start Building →"
      ctaSecondary="View Docs"
      image={TEMPLATE_PHOTOS.saas.hero}
      accent="bg-sky-600"
    />
  );
}

function PortfolioThumb() {
  return (
    <SitePreviewThumb
      domain="studioveloce.com"
      badge="✦ Swiss Typo"
      siteName="Studio Veloce"
      navLinks={["Home", "Work", "Studio", "Contact"]}
      pageTitle="Creative Direction & Spatial Digital"
      tagline="Swiss editorial typography & spatial design"
      ctaPrimary="View Work →"
      ctaSecondary="Say Hello"
      image={TEMPLATE_PHOTOS.portfolio.hero}
      accent="bg-orange-600"
    />
  );
}

function FitnessThumb() {
  return (
    <SitePreviewThumb
      domain="ironcoreathletic.com"
      badge="⚡ High Voltage"
      siteName="IronCore Athletic"
      navLinks={["Home", "Classes", "Coaches", "Join"]}
      pageTitle="Elite Performance Training & Lab"
      tagline="Powerlifting, HIIT schedule & cryo lab"
      ctaPrimary="Join Now →"
      ctaSecondary="See Classes"
      image={TEMPLATE_PHOTOS.fitness.hero}
      accent="bg-red-600"
    />
  );
}

function ArchitectureThumb() {
  return (
    <SitePreviewThumb
      domain="atelierkroma.com"
      badge="📐 Biophilic Design"
      siteName="Atelier Kroma"
      navLinks={["Home", "Projects", "Studio", "Contact"]}
      pageTitle="Sustainable Architecture & Residences"
      tagline="Biophilic pavilions & blueprint specs"
      ctaPrimary="View Projects →"
      ctaSecondary="Inquire"
      image={TEMPLATE_PHOTOS.architecture.hero}
      accent="bg-emerald-700"
    />
  );
}

function RestaurantThumb() {
  return (
    <SitePreviewThumb
      domain="shahidarbar.com"
      badge="🪔 Since 1947"
      siteName="Shahi Darbar"
      navLinks={["Home", "Menu", "Reserve", "Contact"]}
      pageTitle="A Royal Culinary Legacy Since 1947"
      tagline="Signature tandoor menu & table reservations"
      ctaPrimary="Reserve a Table →"
      ctaSecondary="View Menu"
      image={TEMPLATE_PHOTOS.restaurant.hero}
      accent="bg-red-700"
    />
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
  restaurant: RestaurantThumb,
};

// Register high-fidelity live preview thumbnails for all 17 restaurant templates
RESTAURANT_TEMPLATES.forEach((tpl) => {
  THUMBS[tpl.id] = function DynamicRestaurantThumb() {
    return (
      <SitePreviewThumb
        domain={tpl.domain || `${tpl.id}.com`}
        badge={tpl.badge || `🍽️ ${tpl.tag}`}
        siteName={tpl.siteName}
        navLinks={tpl.navLinks || ["Home", "Menu", "Story", "Reserve"]}
        pageTitle={tpl.pageTitle}
        tagline={tpl.tagline}
        ctaPrimary={tpl.ctaPrimary || "Explore Menu →"}
        ctaSecondary={tpl.ctaSecondary || "Our Story"}
        image={tpl.heroImage}
        accent={tpl.accent || "bg-amber-600"}
        dark={true}
      />
    );
  };
});

THUMBS["brightsmile-dental"] = function BrightSmileThumb() {
  return (
    <SitePreviewThumb
      domain="brightsmile-dental.com"
      badge="🦷 Call to book"
      siteName="BrightSmile Dental"
      navLinks={["Home", "Implants", "Services", "Team", "Prices"]}
      pageTitle="Advanced implant & restorative dental care"
      tagline="Gentle, modern dentistry for the whole family"
      ctaPrimary="Book a visit →"
      ctaSecondary="Price list"
      image="https://images.unsplash.com/photo-1629909613654-28e377c37b09?auto=format&fit=crop&w=600&q=80"
      accent="bg-blue-600"
    />
  );
};

THUMBS["carespring-hospital"] = function CareSpringThumb() {
  return (
    <SitePreviewThumb
      domain="carespring-hospitals.com"
      badge="🏥 24/7 Care"
      siteName="CareSpring"
      navLinks={["Home", "Doctors", "Specialties", "Packages", "Emergency"]}
      pageTitle="Compassionate care, trusted by generations"
      tagline="Multi-specialty tertiary care hospital & emergency centre"
      ctaPrimary="Find a doctor →"
      ctaSecondary="Emergency care"
      image="https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&w=600&q=80"
      accent="bg-teal-700"
    />
  );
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

export default function Home({ onOpenEditor, onOpenCanvaEditor, onOpenFlyerTemplates, onOpenSettings, onOpenContact, initialPage = "home", onPageChange }) {
  const [activePage, setActivePage] = useState(() => {
    if (typeof window !== "undefined") {
      const rawHash = (window.location.hash || "").toLowerCase();
      const hash = rawHash.split("?")[0].replace(/\/+$/, "");
      if (hash === "#canva") return "canva";
      if (hash === "#account" || hash === "#/account") return "account";
      if (
        hash === "#liked" ||
        hash === "#/liked" ||
        hash === "#favorites" ||
        hash === "#/favorites" ||
        hash === "#saved" ||
        hash === "#/saved"
      ) {
        return "favorites";
      }
      if (hash === "#templates" || hash === "#templates-catalog" || hash === "#gallery") return "home";
    }
    return initialPage === "account"
      ? "account"
      : initialPage === "favorites"
      ? "favorites"
      : initialPage || "home";
  });

  const [homeMode, setHomeMode] = useState(() => {
    if (typeof window !== "undefined") {
      const rawHash = (window.location.hash || "").toLowerCase();
      const hash = rawHash.split("?")[0].replace(/\/+$/, "");
      if (hash === "#templates" || hash === "#templates-catalog" || hash === "#gallery") {
        return "templates";
      }
    }
    return initialPage === "templates" ? "templates" : "plain";
  });

  const navigateToPage = (page, mode = "plain") => {
    setActivePage(page);
    if (page === "home") setHomeMode(mode);
    if (onPageChange) onPageChange(page);
    try {
      if (typeof window !== "undefined") {
        window.location.hash =
          page === "canva"
            ? "#canva"
            : page === "account"
            ? "#account"
            : page === "favorites"
            ? "#liked"
            : mode === "templates"
            ? "#templates"
            : "#home";
      }
    } catch (e) {}
  };

  useEffect(() => {
    if (initialPage === "account" && activePage !== "account") {
      setActivePage("account");
    } else if (initialPage === "favorites" && activePage !== "favorites") {
      setActivePage("favorites");
    } else if (initialPage === "templates" && (activePage !== "home" || homeMode !== "templates")) {
      setActivePage("home");
      setHomeMode("templates");
    } else if (initialPage === "canva" && activePage !== "canva") {
      setActivePage("canva");
    }
  }, [initialPage]);

  useEffect(() => {
    const handleHash = () => {
      const rawHash = (window.location.hash || "").toLowerCase();
      const hash = rawHash.split("?")[0].replace(/\/+$/, "");
      if (hash === "#canva" && activePage !== "canva") {
        setActivePage("canva");
        if (onPageChange) onPageChange("canva");
      } else if ((hash === "#account" || hash === "#/account") && activePage !== "account") {
        setActivePage("account");
        if (onPageChange) onPageChange("account");
      } else if (
        (hash === "#liked" ||
          hash === "#/liked" ||
          hash === "#favorites" ||
          hash === "#/favorites" ||
          hash === "#saved" ||
          hash === "#/saved") &&
        activePage !== "favorites"
      ) {
        setActivePage("favorites");
        if (onPageChange) onPageChange("favorites");
      } else if (
        hash === "#templates" ||
        hash === "#templates-catalog" ||
        hash === "#gallery"
      ) {
        setActivePage("home");
        setHomeMode("templates");
        if (onPageChange) onPageChange("home");
      } else if (hash === "#home" || !hash) {
        setActivePage("home");
        setHomeMode("plain");
        if (onPageChange) onPageChange("home");
      }
    };
    window.addEventListener("hashchange", handleHash);
    return () => window.removeEventListener("hashchange", handleHash);
  }, [activePage, onPageChange]);

  const [recent, setRecent] = useState([]);
  const [templatesBrandingOpen, setTemplatesBrandingOpen] = useState(false);

  // Ask for Business Information (name + logo) in a popup when routing to #templates
  useEffect(() => {
    if (activePage !== "home" || homeMode !== "templates") return;
    try {
      if (sessionStorage.getItem("sites_clone_templates_branding_prompted") === "1") return;
    } catch {}
    setTemplatesBrandingOpen(true);
  }, [activePage, homeMode]);

  const dismissTemplatesBranding = () => {
    try {
      sessionStorage.setItem("sites_clone_templates_branding_prompted", "1");
    } catch {}
    setTemplatesBrandingOpen(false);
  };
  const [siteAvailabilityMap, setSiteAvailabilityMap] = useState({});
  const [activeView, setActiveView] = useState("reorder");
  const [search, setSearch] = useState("");
  const [templateCategoryFilter, setTemplateCategoryFilter] = useState("all");
  const [menuOpenId, setMenuOpenId] = useState(null);
  const [siteStatusFilter, setSiteStatusFilter] = useState("all"); // "all" | "published" | "draft"
  const [confirmModalState, setConfirmModalState] = useState({
    isOpen: false,
    title: "",
    description: "",
    confirmText: "Confirm",
    cancelText: "Cancel",
    variant: "danger",
    onConfirm: () => {},
  });

  // UX Law: Jakob's Law & Fitts's Law - Keyboard shortcut '/' to immediately focus search
  useEffect(() => {
    const handleGlobalKey = (e) => {
      if (e.key === "/" && !["INPUT", "TEXTAREA"].includes(document.activeElement?.tagName)) {
        e.preventDefault();
        const searchInput = document.getElementById("main-search-input");
        if (searchInput) {
          searchInput.focus();
          searchInput.select();
        }
      }
    };
    window.addEventListener("keydown", handleGlobalKey);
    return () => window.removeEventListener("keydown", handleGlobalKey);
  }, []);

  // Toolbar interactive menus state
  const [openDropdown, setOpenDropdown] = useState(null); // 'newSite' | 'notifications' | 'apps' | 'options' | 'profile' | null
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [trash, setTrash] = useState([]);
  const [isTrashOpen, setIsTrashOpen] = useState(false);
  const [isFavoritesOpen, setIsFavoritesOpen] = useState(false);
  const [toast, setToast] = useState(null); // { message: string, onUndo?: () => void } | null

  // Purchase details modal — holds the template object being purchased, or null when closed.
  const [purchaseModal, setPurchaseModal] = useState(null);
  const [logoutModalOpen, setLogoutModalOpen] = useState(false);

  // User session & guest mode state
  const [currentUser, setCurrentUser] = useState(() => getCurrentUser());
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalTab, setAuthModalTab] = useState("signup");
  const [isFeedbackModalOpen, setIsFeedbackModalOpen] = useState(false);
  const [pricingModalOpen, setPricingModalOpen] = useState(false);

  useEffect(() => {
    return subscribeAdminAuth((user) => {
      setCurrentUser(user || GUEST_USER);
    });
  }, []);

  // Rename site modal — holds { site, value } for the site being renamed, or null when closed.
  const [renameModal, setRenameModal] = useState(null);

  // Favorited/starred templates — persisted in MongoDB (/api/auth/favorites/templates)
  const [favoriteTemplates, setFavoriteTemplates] = useState([]);

  const toggleFavoriteTemplate = (e, tplId) => {
    e.stopPropagation();
    setFavoriteTemplates((prev) => {
      const isFav = prev.includes(tplId);
      const next = isFav ? prev.filter((id) => id !== tplId) : [...prev, tplId];
      showToast(isFav ? "Removed from favorites" : "Added to favorites");
      if (getStoredAccessToken()) {
        apiPut("/api/auth/favorites/templates", { favoriteTemplates: next }).catch(() => {});
      }
      return next;
    });
  };

  // Bookmarked templates — persisted in MongoDB (/api/preferences)
  const [bookmarkedTemplates, setBookmarkedTemplates] = useState([]);

  const toggleBookmarkTemplate = (e, tplId) => {
    e.stopPropagation();
    setBookmarkedTemplates((prev) => {
      const isBookmarked = prev.includes(tplId);
      const next = isBookmarked ? prev.filter((id) => id !== tplId) : [...prev, tplId];
      showToast(isBookmarked ? "Bookmark removed" : "Template bookmarked");
      if (getStoredAccessToken()) {
        apiPatch("/api/preferences", { ui: { bookmarkedTemplates: next } }).catch(() => {});
      }
      return next;
    });
  };

  const getRibbonPrice = (tpl) => {
    if (tpl.id === "blank" || tpl.price === "Free") return "FREE";
    if (typeof tpl.price === "string") {
      if (tpl.price.startsWith("₹")) return tpl.price;
      if (tpl.price.startsWith("$")) {
        const num = parseInt(tpl.price.replace(/\D/g, ""), 10);
        if (num >= 70) return "₹249";
        if (num >= 50) return "₹149";
        return "₹99";
      }
    }
    const priceMap = {
      "princess-jewelery": "₹249",
      "punjab-grill": "₹149",
      "saffron": "₹149",
      "daryaganj": "₹149",
      "swagath": "₹149",
      "geetham-veg": "₹149",
      "saravana-bhavan": "₹149",
      "rameshwaram-cafe": "₹149",
      "theobroma": "₹99",
      "hotel": "₹149",
      "cafe": "₹99",
      "hospital": "₹149",
      "saas": "₹249",
      "portfolio": "₹99",
      "fitness": "₹99",
      "architecture": "₹149",
      "restaurant": "₹149",
    };
    return priceMap[tpl.id] || "₹149";
  };

  // Favorited (hearted) recent sites — separate from template favorites,
  // surfaced via the heart action in each site's three-dot menu.
  const [favoriteSites, setFavoriteSites] = useState([]);

  const toggleFavoriteSite = (e, siteId) => {
    e.stopPropagation();
    setFavoriteSites((prev) => {
      const isFav = prev.includes(siteId);
      const next = isFav ? prev.filter((id) => id !== siteId) : [...prev, siteId];
      showToast(isFav ? "Removed from favorites" : "Added to favorites");
      if (getStoredAccessToken()) {
        apiPut(`/api/sites/${encodeURIComponent(siteId)}/favorite`, { isFavorite: !isFav }).catch(() => {});
      }
      return next;
    });
  };

  const toolbarRef = useRef(null);

  const showToast = useCallback((message, onUndo = null) => {
    triggerGooeyToast(message, onUndo);
  }, []);

  const hydrateHomeFromServer = useCallback(() => {
    apiGet("/api/settings/public")
      .then((res) => {
        if (res?.success && res.siteAvailability) {
          setSiteAvailabilityMap(res.siteAvailability);
        }
      })
      .catch(() => {});

    if (!getStoredAccessToken()) return;

    Promise.allSettled([
      apiGet("/api/sites"),
      apiGet("/api/sites/trash"),
      apiGet("/api/auth/favorites/templates"),
      apiGet("/api/preferences"),
    ]).then(([sitesRes, trashRes, favRes, prefRes]) => {
      if (sitesRes.status === "fulfilled" && Array.isArray(sitesRes.value?.sites)) {
        const mapped = sitesRes.value.sites.map((s) => ({
          ...(s.clientData || {}),
          ...s,
          id: s.clientId && /^\d+$/.test(s.clientId) ? Number(s.clientId) : s.clientId || s._id,
          _mongoId: s._id,
        }));
        mapped.sort((a, b) => (isSitePublishedRecord(b) ? 1 : 0) - (isSitePublishedRecord(a) ? 1 : 0));
        setRecent(isSuperAdmin(currentUser) ? mapped : mapped.slice(0, 1));
        setFavoriteSites(mapped.filter((s) => s.isFavorite).map((s) => s.id));
      }
      if (trashRes.status === "fulfilled" && Array.isArray(trashRes.value?.sites)) {
        setTrash(
          trashRes.value.sites.map((s) => ({
            ...(s.clientData || {}),
            ...s,
            id: s.clientId && /^\d+$/.test(s.clientId) ? Number(s.clientId) : s.clientId || s._id,
            _mongoId: s._id,
          }))
        );
      }
      if (favRes.status === "fulfilled" && Array.isArray(favRes.value?.favoriteTemplates)) {
        setFavoriteTemplates(favRes.value.favoriteTemplates);
      }
      if (prefRes.status === "fulfilled") {
        const bm = prefRes.value?.preferences?.ui?.bookmarkedTemplates;
        if (Array.isArray(bm)) setBookmarkedTemplates(bm);
      }
    });
  }, [currentUser]);

  useEffect(() => {
    hydrateHomeFromServer();
    const handleFocus = () => hydrateHomeFromServer();
    window.addEventListener("focus", handleFocus);
    window.addEventListener("cms_site_status_changed", handleFocus);
    return () => {
      window.removeEventListener("focus", handleFocus);
      window.removeEventListener("cms_site_status_changed", handleFocus);
    };
  }, [hydrateHomeFromServer]);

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
        setIsFavoritesOpen(false);
        setPurchaseModal(null);
        setRenameModal(null);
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

  // Check if a site/template has been suspended by the Super Admin
  const isSiteDisabled = (siteId) => {
    return siteAvailabilityMap?.[siteId] === false;
  };

  const isSitePublishedRecord = (s) =>
    Boolean(s && (s.isPublished === true || s.publicationStatus === "published" || s.status === "Published"));

  const showAlreadyPublishedLockModal = (publishedSite) => {
    setConfirmModalState({
      isOpen: true,
      title: "Published Website Limit Reached",
      description: `The user has published the site and cannot publish more websites for this ID. Open "${publishedSite?.title || "your published website"}" to view or edit it.`,
      confirmText: "",
      cancelText: "Open Current Site",
      hideConfirm: true,
      variant: "primary",
      targetSite: publishedSite || recent[0] || null,
      onConfirm: () => {},
    });
  };

  // Open the editor for a brand-new template with white canvas background colour.
  // When startInPreview is true, the editor opens straight into its read-only
  // preview mode instead of the normal editing view.
  const openTemplate = (tpl, startInPreview = false, allowReplace = false) => {
    if (isSiteDisabled(tpl.id)) {
      showToast(`Access Restricted: "${tpl.title || tpl.siteName}" is currently suspended by the Super Admin.`);
      return;
    }

    const publishedSite = recent.find(isSitePublishedRecord);
    if (!startInPreview && !isSuperAdmin(currentUser) && publishedSite) {
      showAlreadyPublishedLockModal(publishedSite);
      return;
    }

    if (!startInPreview && !allowReplace && !isSuperAdmin(currentUser) && recent.length >= 1) {
      const currentSite = recent[0];
      setConfirmModalState({
        isOpen: true,
        title: "1 Website Limit Reached",
        description: `Each user account provides 1 website. Replace "${currentSite.title || "your current site"}" with "${tpl.siteName || tpl.title}", or open your existing website.`,
        confirmText: "Replace Website",
        cancelText: "Keep Current Site",
        hideConfirm: false,
        variant: "primary",
        targetSite: currentSite,
        onConfirm: () => {
          setConfirmModalState((m) => ({ ...m, isOpen: false }));
          if (currentSite && getStoredAccessToken()) {
            apiDelete(`/api/sites/${encodeURIComponent(currentSite._mongoId || currentSite.id)}`).catch(() => {});
          }
          openTemplate(tpl, false, true);
        },
      });
      return;
    }

    const id = Date.now();
    const blocks = (TEMPLATE_BLOCKS[tpl.id] || TEMPLATE_BLOCKS.blank)(id);
    const defaultBg =
      tpl.id === "rameshwaram-cafe"
        ? "#FAF5EF"
        : tpl.id === "punjab-grill"
        ? "#0e0e10"
        : tpl.id === "daryaganj"
        ? "#FDFBF7"
        : tpl.id === "princess-jewelery"
        ? "#FFF9F0"
        : tpl.id === "taj-dining"
        ? "#0A0A0A"
        : "#ffffff";

    if ((tpl.id === "taj-dining" || tpl.id === "taj") && startInPreview) {
      if (typeof window !== "undefined") {
        window.location.hash = "#taj-dining";
        return;
      }
    }

    // Only add to Recent Sites when the user opens the template to edit and work on it (not merely previewing)
    if (!startInPreview) {
      const newSite = {
        id,
        title: tpl.siteName,
        opened: "Opened just now",
        thumb: tpl.id,
        pageTitle: tpl.pageTitle,
        heroColor: tpl.heroColor,
        heroImage: tpl.heroImage,
        heroVideo: tpl.heroVideo || null,
        blocks,
        siteBgColor: defaultBg,
        templateId: tpl.id,
      };
      const updated = isSuperAdmin(currentUser)
        ? [newSite, ...recent.filter((s) => s.id !== id)]
        : [newSite];
      setRecent(updated);
      if (getStoredAccessToken()) {
        apiPost("/api/sites", { ...newSite, clientId: String(id), clientData: newSite }).catch(() => {});
      }
    }
    setOpenDropdown(null);
    onOpenEditor({
      id,
      siteName: tpl.siteName,
      pageTitle: tpl.pageTitle,
      heroColor: tpl.heroColor,
      heroImage: tpl.heroImage,
      heroVideo: tpl.heroVideo || null,
      blocks,
      initialSiteBgColor: defaultBg,
      // The business type this site was created as (e.g. "hospital"). The
      // editor uses this to only show matching Website Templates in the
      // Theme tab instead of every business category.
      templateId: tpl.id,
      // The editor is being entered here purely to preview a template (not
      // edit it) whenever startInPreview is true. App.jsx uses this flag to
      // wire up the editor's exit-preview handler so that clicking "Exit
      // preview" comes straight back to this Home page instead of dropping
      // into the normal edit canvas, since editing was never the intent.
      startInPreview,
    });
  };

  // Open a new site with a pre-configured Form Filling section
  const handleOpenFormTemplate = () => {
    const publishedSite = recent.find(isSitePublishedRecord);
    if (!isSuperAdmin(currentUser) && publishedSite) {
      showAlreadyPublishedLockModal(publishedSite);
      return;
    }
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
    const updated = isSuperAdmin(currentUser) ? [newSite, ...recent.filter((s) => s.id !== id)] : [newSite];
    setRecent(updated);
    if (getStoredAccessToken()) {
      apiPost("/api/sites", { ...newSite, clientId: String(id), clientData: newSite }).catch(() => {});
    }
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
      const publishedSite = recent.find(isSitePublishedRecord);
      if (!isSuperAdmin(currentUser) && publishedSite) {
        showAlreadyPublishedLockModal(publishedSite);
        return;
      }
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
      const updated = isSuperAdmin(currentUser) ? [newSite, ...recent.filter((s) => s.id !== id)] : [newSite];
      setRecent(updated);
      if (getStoredAccessToken()) {
        apiPost("/api/sites", { ...newSite, clientId: String(id), clientData: newSite }).catch(() => {});
      }
      onOpenEditor({ id, initialSiteBgColor: "#ffffff", ...data });
    }
  };

  // Re-open an existing recent site, bumping it to the top
  const openRecent = (site) => {
    if (isSiteDisabled(site.id) || (site.templateId && isSiteDisabled(site.templateId))) {
      showToast(`Access Restricted: "${site.title}" is currently suspended by the Super Admin.`);
      return;
    }
    const updatedSite = { ...site, opened: "Opened just now" };
    const updated = [
      updatedSite,
      ...recent.filter((s) => s.id !== site.id),
    ];
    setRecent(updated);
    if (getStoredAccessToken()) {
      apiPut(`/api/sites/${encodeURIComponent(site._mongoId || site.id)}/open`, {}).catch(() => {});
    }
    onOpenEditor({
      id: site.id,
      siteName: site.title,
      pageTitle: site.pageTitle,
      heroColor: site.heroColor,
      heroImage: site.heroImage,
      heroVideo: site.heroVideo || null,
      blocks: site.blocks || [],
      initialLogo: site.logo !== undefined ? site.logo : undefined,
      initialHeaderData: site.headerData || null,
      initialSiteBgColor: site.siteBgColor || "#ffffff",
      templateId: site.templateId || null,
    });
  };

  // Opens the in-app rename modal for a site (replaces the native window.prompt dialog).
  const renameSite = (site) => {
    setMenuOpenId(null);
    setRenameModal({ site, value: site.title });
  };

  // Confirms the rename from the modal and persists it to MongoDB.
  const confirmRenameSite = () => {
    if (!renameModal) return;
    const next = renameModal.value.trim();
    if (next) {
      setRecent((r) => r.map((s) => (s.id === renameModal.site.id ? { ...s, title: next } : s)));
      if (getStoredAccessToken()) {
        apiPut(`/api/sites/${encodeURIComponent(renameModal.site._mongoId || renameModal.site.id)}`, { title: next }).catch(() => {});
      }
      showToast(`Site renamed to "${next}"`);
    }
    setRenameModal(null);
  };

  const clearAllRecentSites = () => {
    if (recent.length === 0) return;
    const prevRecent = [...recent];
    setRecent([]);
    if (getStoredAccessToken()) {
      prevRecent.forEach((s) => {
        apiDelete(`/api/sites/${encodeURIComponent(s._mongoId || s.id)}`).catch(() => {});
      });
    }
    showToast("Recent sites moved to Trash");
  };

  const deleteSite = (site) => {
    setMenuOpenId(null);
    const deletedItem = {
      ...site,
      deletedAt: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };
    setTrash((t) => [deletedItem, ...t]);
    setRecent((r) => r.filter((s) => s.id !== site.id));
    if (getStoredAccessToken()) {
      apiDelete(`/api/sites/${encodeURIComponent(site._mongoId || site.id)}`).catch(() => {});
    }
    showToast(`"${site.title}" moved to Trash`, () => {
      setRecent((r) => [site, ...r]);
      setTrash((t) => t.filter((s) => s.id !== site.id));
      if (getStoredAccessToken()) {
        apiPost(`/api/sites/${encodeURIComponent(site._mongoId || site.id)}/restore`, {}).catch(() => {});
      }
    });
  };

  const restoreSite = (site) => {
    if (!isSuperAdmin(currentUser) && recent.length >= 1) {
      showToast("Each user only provides 1 website. Delete your current site before restoring.");
      return;
    }
    setTrash((t) => t.filter((s) => s.id !== site.id));
    setRecent((r) => [{ ...site, opened: "Restored just now" }, ...r].slice(0, isSuperAdmin(currentUser) ? undefined : 1));
    if (getStoredAccessToken()) {
      apiPost(`/api/sites/${encodeURIComponent(site._mongoId || site.id)}/restore`, {}).catch(() => {});
    }
    showToast(`"${site.title}" restored`);
  };

  const deletePermanently = (siteId) => {
    const item = trash.find((s) => s.id === siteId);
    setTrash((t) => t.filter((s) => s.id !== siteId));
    if (getStoredAccessToken()) {
      apiDelete(`/api/sites/${encodeURIComponent(item?._mongoId || siteId)}/permanent`).catch(() => {});
    }
    showToast(`"${item?.title || "Site"}" deleted permanently`);
  };

  const emptyTrash = () => {
    if (trash.length === 0) return;
    if (window.confirm("Are you sure you want to permanently delete all items in Trash?")) {
      setTrash([]);
      if (getStoredAccessToken()) {
        apiDelete("/api/sites/trash").catch(() => {});
      }
      showToast("Trash emptied");
    }
  };

  const visibleTemplates = useMemo(() => {
    let list = TEMPLATES;
    if (templateCategoryFilter !== "all") {
      if (templateCategoryFilter === "general") {
        list = list.filter(
          (tpl) =>
            !["north-indian", "south-indian", "restaurant", "bakery", "cafe", "fine-dine"].includes(tpl.category)
        );
      } else if (templateCategoryFilter === "restaurant") {
        list = list.filter(
          (tpl) =>
            tpl.category === "north-indian" ||
            tpl.category === "south-indian" ||
            tpl.category === "restaurant"
        );
      } else if (templateCategoryFilter === "fine-dine") {
        list = list.filter((tpl) => tpl.category === "fine-dine");
      } else if (templateCategoryFilter === "ecommerce") {
        list = list.filter(
          (tpl) =>
            tpl.id === "electro-store" ||
            tpl.id === "princess-jewelery" ||
            tpl.category === "retail" ||
            tpl.category === "ecommerce" ||
            tpl.category === "electronics" ||
            tpl.category === "luxury-bridal" ||
            (tpl?.tag && tpl.tag.toLowerCase().includes("commerce")) ||
            (tpl?.tag && tpl.tag.toLowerCase().includes("rental")) ||
            (tpl?.tag && tpl.tag.toLowerCase().includes("retail")) ||
            (tpl?.tag && tpl.tag.toLowerCase().includes("electronics")) ||
            (tpl?.desc && tpl.desc.toLowerCase().includes("checkout")) ||
            (tpl?.desc && tpl.desc.toLowerCase().includes("store"))
        );
      } else if (templateCategoryFilter === "professional") {
        list = list.filter(
          (tpl) =>
            tpl.id !== "electro-store" &&
            tpl.id !== "princess-jewelery" &&
            tpl.category !== "retail" &&
            tpl.category !== "luxury-bridal" &&
            tpl.category !== "electronics"
        );
      } else {
        list = list.filter((tpl) => tpl.category === templateCategoryFilter);
      }
    }
    if (search && search.trim()) {
      const q = search.toLowerCase().trim();
      list = list.filter(
        (tpl) =>
          (tpl?.title || "").toLowerCase().includes(q) ||
          (tpl?.desc || "").toLowerCase().includes(q) ||
          (tpl?.tag || "").toLowerCase().includes(q) ||
          (tpl?.siteName || "").toLowerCase().includes(q) ||
          (tpl?.category || "").toLowerCase().includes(q) ||
          (tpl?.pageTitle && tpl.pageTitle.toLowerCase().includes(q))
      );
    }
    // Favorited templates float to the top, blank canvas always stays first.
    if (favoriteTemplates.length > 0) {
      list = [...list].sort((a, b) => {
        if (a.id === "blank" || b.id === "blank") return 0;
        const aFav = favoriteTemplates.includes(a.id);
        const bFav = favoriteTemplates.includes(b.id);
        if (aFav === bFav) return 0;
        return aFav ? -1 : 1;
      });
    }
    return list;
  }, [search, favoriteTemplates, templateCategoryFilter]);

  // Client-side pagination / "Load More" for the showcase templates grid
  const INITIAL_TEMPLATE_LIMIT = 8;
  const [visibleTemplateLimit, setVisibleTemplateLimit] = useState(INITIAL_TEMPLATE_LIMIT);

  // Reset pagination limit when search query or category filter changes
  useEffect(() => {
    setVisibleTemplateLimit(INITIAL_TEMPLATE_LIMIT);
  }, [search, templateCategoryFilter]);

  const displayedTemplates = useMemo(() => {
    return visibleTemplates.slice(0, visibleTemplateLimit);
  }, [visibleTemplates, visibleTemplateLimit]);

  const hasMoreTemplates = visibleTemplateLimit < visibleTemplates.length;

  const handleLoadMoreTemplates = () => {
    setVisibleTemplateLimit((prev) => prev + 8);
  };

  const visibleRecent = useMemo(() => {
    const q = (search || "").toLowerCase().trim();
    let list = (recent || []).filter(
      (s) =>
        s &&
        ((s.title || "").toLowerCase().includes(q) ||
          (s.siteName && s.siteName.toLowerCase().includes(q)) ||
          (s.pageTitle && s.pageTitle.toLowerCase().includes(q)))
    );
    if (activeView === "az") {
      list = [...list].sort((a, b) => (a?.title || "").localeCompare(b?.title || ""));
    }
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
          {isSuperAdmin(currentUser) && (
            <>
              <button
                onClick={() => {
                  setIsDrawerOpen(false);
                  window.location.href = getPortalUrl("superadmin");
                }}
                className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-2xl hover:bg-amber-50 text-left transition-colors group cursor-pointer border border-amber-200/60 bg-amber-50/40 mb-1"
              >
                <div className="flex items-center gap-3">
                  <ShieldCheck className="w-5 h-5 text-amber-600 shrink-0" />
                  <span className="text-sm font-semibold text-gray-800 group-hover:text-amber-900">Super Admin Console</span>
                </div>
                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 shrink-0">Platform Root</span>
              </button>
              <div className="pt-0.5 pb-1">
                <div className="h-px bg-gray-200 my-1" />
              </div>
            </>
          )}

          {/* Developer Console Card (Visible when Developer or Super Admin logs in) */}
          {isDeveloper(currentUser) && (
            <>
              <button
                onClick={() => {
                  setIsDrawerOpen(false);
                  window.location.href = getPortalUrl("developer");
                }}
                className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-2xl hover:bg-indigo-50 text-left transition-colors group cursor-pointer border border-indigo-200/70 bg-indigo-50/40 mb-1"
                title="Launch Developer Command Center & Ticket Console"
              >
                <div className="flex items-center gap-3">
                  <Terminal className="w-5 h-5 text-indigo-600 shrink-0" />
                  <div>
                    <span className="text-sm font-semibold text-gray-800 group-hover:text-indigo-900 block leading-tight">Developer Panel</span>
                    <span className="text-[10px] text-gray-500 block leading-tight">Command Center & DNS</span>
                  </div>
                </div>
                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-indigo-100 text-indigo-800 shrink-0">Console</span>
              </button>
              <div className="pt-0.5 pb-1">
                <div className="h-px bg-gray-200 my-1" />
              </div>
            </>
          )}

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
              <Palette className={`w-5 h-5 ${activePage === "canva" ? "text-amber-600" : "text-gray-500"}`} />
              <span className="font-semibold">Poster Design</span>
            </div>
            <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-800 border border-amber-300/60">
              Studio
            </span>
          </button>

          {/* Centralized Admin Panel (Admin role only) */}
          {isAdminRole(currentUser) && (
            <button
              onClick={() => {
                setIsDrawerOpen(false);
                window.location.href = getPortalUrl("admin");
              }}
              className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-2xl hover:bg-blue-50 text-left transition-all group cursor-pointer border border-blue-100/80 bg-blue-50/30"
            >
              <div className="flex items-center gap-3">
                <ShoppingBag className="w-5 h-5 text-blue-600" />
                <div>
                  <span className="text-sm font-bold text-slate-900 group-hover:text-blue-700 block">Admin Panel</span>
                  <span className="text-[10px] text-slate-500 block">Centralized Multi-Website Management</span>
                </div>
              </div>
              <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-blue-600 text-white shadow-2xs">
                Live
              </span>
            </button>
          )}

          {/* Developer Panel Button (Visible when Developer or Super Admin logs in) */}
          {isDeveloper(currentUser) && (
            <button
              onClick={() => {
                setIsDrawerOpen(false);
                window.location.href = getPortalUrl("developer");
              }}
              className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-2xl hover:bg-indigo-50 text-left transition-all group cursor-pointer border border-indigo-200/80 bg-indigo-50/30 my-1"
              title="Launch Developer Command Center & Ticket Console"
            >
              <div className="flex items-center gap-3">
                <Terminal className="w-5 h-5 text-indigo-600" />
                <div>
                  <span className="text-sm font-bold text-slate-900 group-hover:text-indigo-700 block">Developer Panel</span>
                  <span className="text-[10px] text-slate-500 block">Command Center, DNS & Diagnostics</span>
                </div>
              </div>
              <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-indigo-600 text-white shadow-2xs">
                Console
              </span>
            </button>
          )}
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
              setIsFavoritesOpen(true);
            }}
            className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-full hover:bg-gray-100 text-left transition-colors group"
          >
            <div className="flex items-center gap-3.5">
              <Heart className="w-5 h-5 text-gray-500 group-hover:text-rose-500 transition-colors" />
              <span className="group-hover:text-gray-900 font-medium">Favorites</span>
            </div>
            {favoriteTemplates.length > 0 && (
              <span className="bg-rose-100 text-rose-700 text-xs font-semibold px-2 py-0.5 rounded-full">
                {favoriteTemplates.length}
              </span>
            )}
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
              showToast("Help & documentation center is ready.");
            }}
            className="w-full flex items-center gap-3.5 px-3.5 py-2.5 rounded-full hover:bg-gray-100 text-left transition-colors"
          >
            <HelpCircle className="w-5 h-5 text-gray-500" />
            <span className="text-sm text-gray-700">Help & Documentation</span>
          </button>
        </div>


        {/* Premium Upgrade Banner — sits just above Storage */}
        <div className="px-3 pb-2">
          <button
            type="button"
            onClick={() => setIsDrawerOpen(false)}
            className="w-full flex items-center gap-3 px-3.5 py-3 rounded-2xl bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200/80 hover:border-amber-300 shadow-xs transition-all text-left group"
          >
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-amber-500 to-orange-500 flex items-center justify-center shrink-0 shadow-sm">
              <Crown className="w-4.5 h-4.5 text-white fill-white" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-sm font-bold text-amber-900">Go Premium</div>
              <div className="text-[11px] text-amber-700/80 truncate">More storage, templates & tools</div>
            </div>
            <ChevronRight className="w-4 h-4 text-amber-500 group-hover:translate-x-0.5 transition-transform shrink-0" />
          </button>
        </div>

        {/* Drawer footer / Storage */}
        <div className="p-4 border-t border-gray-100 bg-gray-50/70">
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

      {/* TOP TOOLBAR & HEADER (Hidden on Deflexai Plain Landing, Account Page & Favorites Page) */}
      {!(homeMode === "plain" && !search.trim() && activePage === "home") && activePage !== "account" && activePage !== "favorites" && (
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
                  Sites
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

          {/* Right section: ADMIN PANEL + NOTIFICATIONS + DROPDOWNS */}
          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            
            {/* Admin Panel Quick Launch Button (Admin role only) */}
            {isAdminRole(currentUser) && (
              <button
                type="button"
                onClick={() => {
                  window.location.href = getPortalUrl("admin");
                }}
                className="hidden sm:flex items-center gap-1.5 px-3 sm:px-3.5 py-1 sm:py-1.5 rounded-full text-xs sm:text-sm font-bold transition-all shadow-xs shrink-0 bg-blue-600 hover:bg-blue-700 text-white shadow-blue-500/20 cursor-pointer hover:scale-[1.02] active:scale-98"
                title="Open Unified Admin Panel"
              >
                <ShoppingBag className="w-3.5 h-3.5" />
                <span>Admin Panel</span>
              </button>
            )}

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
                      <LazyLoader
                        fullScreen={false}
                        message="Loading notifications..."
                        subtitle="Checking for live updates..."
                      />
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


            {/* 2.5. USER FEEDBACK BUTTON */}
            <button
              type="button"
              onClick={() => setIsFeedbackModalOpen(true)}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white font-bold text-xs shadow-xs hover:shadow-md transition-all active:scale-95 cursor-pointer"
              title="Give Platform Feedback & Browse Community Registry"
            >
              <MessageSquareHeart className="w-3.5 h-3.5 text-white" />
              <span>Feedback</span>
            </button>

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
                    onClick={() => {
                      setOpenDropdown(null);
                      setIsFeedbackModalOpen(true);
                    }}
                    className="w-full flex items-center gap-2.5 px-3.5 py-2 text-sm text-gray-700 hover:bg-gray-100 text-left cursor-pointer"
                  >
                    <MessageSquareHeart className="w-4 h-4 text-amber-500" /> Give Feedback & Reviews
                  </button>
                  <button
                    onClick={() => {
                      setOpenDropdown(null);
                      if (onOpenSettings) onOpenSettings("general");
                      else window.location.hash = "#settings";
                    }}
                    className="w-full flex items-center gap-2.5 px-3.5 py-2 text-sm text-gray-700 hover:bg-gray-100 text-left"
                  >
                    <Settings className="w-4 h-4 text-gray-500" /> Preferences & Settings
                  </button>
                  <button
                    onClick={() => {
                      setOpenDropdown(null);
                      showToast("Help center and documentation.");
                    }}
                    className="w-full flex items-center gap-2.5 px-3.5 py-2 text-sm text-gray-700 hover:bg-gray-100 text-left"
                  >
                    <HelpCircle className="w-4 h-4 text-gray-500" /> Help & Documentation
                  </button>
                </div>
              )}
            </div>

            {/* Separator */}
            <div className="w-px h-6 bg-gray-200 mx-0.5 hidden sm:block" />

            {/* 5. USER PROFILE & ACCOUNT DROPDOWN (Claymorphism Restyled) */}
            <div className="relative">
              <button
                type="button"
                onClick={() => toggleDropdown("profile")}
                className={`relative w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold transition-transform cursor-pointer ${
                  currentUser.isGuest
                    ? "clay-bubble bg-gradient-to-br from-slate-50 via-slate-100 to-slate-200 text-slate-700 border-2 border-white hover:scale-105 active:scale-95 shadow-[0_3px_8px_-1px_rgba(15,23,42,0.1),inset_1.5px_1.5px_2.5px_rgba(255,255,255,0.9),inset_-1.5px_-1.5px_2.5px_rgba(15,23,42,0.08)]"
                    : "clay-bubble bg-gradient-to-tr from-amber-600 to-amber-400 text-white border-2 border-white/80 hover:scale-105 active:scale-95 shadow-[0_3px_8px_-1px_rgba(245,158,11,0.35),inset_1.5px_1.5px_2.5px_rgba(255,255,255,0.5),inset_-1.5px_-1.5px_2.5px_rgba(0,0,0,0.2)]"
                }`}
                title={currentUser.isGuest ? "Guest Mode — Click to Sign In or Sign Up" : `Account: ${currentUser.name} (${currentUser.role})`}
              >
                {currentUser.isGuest ? (
                  <User className="w-4 h-4 text-slate-600" />
                ) : (
                  currentUser.initials || "SA"
                )}
                {currentUser.isGuest && (
                  <span className="clay-pill absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-amber-500 border-2 border-white rounded-full shadow-xs" title="Guest" />
                )}
              </button>

              {openDropdown === "profile" && (
                <div className="clay-dropdown absolute right-0 top-12 w-[340px] sm:w-[350px] max-w-[calc(100vw-24px)] max-h-[calc(100vh-80px)] overflow-y-auto overflow-x-hidden p-4 z-50 animate-in fade-in slide-in-from-top-2 duration-150 text-slate-800 shadow-2xl">
                  <div className="flex flex-col items-center text-center pb-3 border-b border-slate-100/80">
                    {/* Avatar Bubble */}
                    <div
                      className={`clay-avatar w-14 h-14 flex items-center justify-center text-lg font-bold mb-2 transition-transform hover:scale-105 ${
                        currentUser.isGuest
                          ? "bg-gradient-to-br from-slate-50 via-slate-100 to-slate-200 text-slate-600"
                          : "bg-gradient-to-tr from-amber-500 via-amber-600 to-amber-700 text-white"
                      }`}
                    >
                      {currentUser.isGuest ? (
                        <User className="w-6 h-6 text-slate-500 drop-shadow-xs" />
                      ) : (
                        <span className="tracking-tight drop-shadow-xs">{currentUser.initials || "SA"}</span>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5">
                      <h3 className="font-extrabold text-slate-800 text-base tracking-tight truncate max-w-[190px]">
                        {currentUser.name || (currentUser.isGuest ? "Guest User" : "Super Admin")}
                      </h3>
                      <span
                        className={`clay-pill text-[10px] font-extrabold uppercase px-2 py-0.5 border shrink-0 ${
                          currentUser.isGuest
                            ? "bg-slate-100 text-slate-700 border-white"
                            : currentUser.role === "Super Admin"
                            ? "bg-amber-100 text-amber-900 border-amber-200/70"
                            : "bg-indigo-100 text-indigo-900 border-indigo-200/70"
                        }`}
                      >
                        {currentUser.isGuest ? "Guest" : currentUser.role === "Super Admin" ? "Root" : currentUser.role}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 font-medium mt-0.5 truncate max-w-full">
                      {currentUser.isGuest ? "Browsing in Guest Preview Mode" : currentUser.email}
                    </p>

                    {currentUser.isGuest ? (
                      <div className="mt-3 w-full space-y-2">
                        {/* Button Colours: Tactile Emerald Green for Sign In & Sunset Rose/Coral for Sign Up */}
                        <div className="grid grid-cols-2 gap-2 w-full">
                          <button
                            type="button"
                            onClick={() => {
                              setOpenDropdown(null);
                              setAuthModalTab("signin");
                              setAuthModalOpen(true);
                            }}
                            className="clay-btn-emerald py-2 px-3 text-xs font-extrabold rounded-xl flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
                          >
                            <KeyRound className="w-3.5 h-3.5 shrink-0" />
                            <span>Sign In</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setOpenDropdown(null);
                              setAuthModalTab("signup");
                              setAuthModalOpen(true);
                            }}
                            className="clay-btn-rose py-2 px-3 text-xs font-extrabold rounded-xl flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
                          >
                            <Sparkles className="w-3.5 h-3.5 shrink-0" />
                            <span>Sign Up</span>
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="mt-3 flex items-center gap-2 w-full">
                        <a
                          href="#user-portal"
                          onClick={() => setOpenDropdown(null)}
                          className="clay-card-interactive flex-1 py-1.5 px-3 text-xs font-bold text-cyan-800 bg-cyan-50/80 hover:bg-cyan-100 border border-cyan-200/70 rounded-xl shadow-[0_3px_8px_-2px_rgba(6,182,212,0.15),inset_1.5px_1.5px_2px_rgba(255,255,255,0.9)] flex items-center justify-center gap-1.5 transition-all whitespace-nowrap"
                        >
                          <Sparkles className="w-3.5 h-3.5 text-cyan-600 shrink-0" />
                          <span>User Portal</span>
                        </a>
                        {isSuperAdmin(currentUser) && (
                          <a
                            href={getPortalUrl("superadmin")}
                            onClick={() => setOpenDropdown(null)}
                            className="clay-card-interactive flex-1 py-1.5 px-3 text-xs font-bold text-amber-900 bg-amber-50/80 hover:bg-amber-100 border border-amber-200/70 rounded-xl shadow-[0_3px_8px_-2px_rgba(245,158,11,0.15),inset_1.5px_1.5px_2px_rgba(255,255,255,0.9)] flex items-center justify-center gap-1.5 transition-all whitespace-nowrap"
                          >
                            <ShieldCheck className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                            <span>Super Admin</span>
                          </a>
                        )}
                        {isDeveloper(currentUser) && (
                          <a
                            href={getPortalUrl("developer")}
                            onClick={() => setOpenDropdown(null)}
                            className="clay-card-interactive flex-1 py-1.5 px-3 text-xs font-bold text-indigo-900 bg-indigo-50/80 hover:bg-indigo-100 border border-indigo-200/70 rounded-xl shadow-[0_3px_8px_-2px_rgba(99,102,241,0.15),inset_1.5px_1.5px_2px_rgba(255,255,255,0.9)] flex items-center justify-center gap-1.5 transition-all whitespace-nowrap"
                          >
                            <Terminal className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                            <span>Developer</span>
                          </a>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Tactile Clay List Items */}
                  <div className="py-2 space-y-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setOpenDropdown(null);
                        navigateToPage("account");
                      }}
                      className="clay-list-item w-full flex items-center justify-between p-2 group cursor-pointer text-left"
                    >
                      <span className="flex items-center gap-2.5 min-w-0">
                        <span className="w-7 h-7 rounded-lg bg-lime-100 border border-lime-300/60 flex items-center justify-center text-slate-950 shrink-0">
                          <User className="w-3.5 h-3.5" />
                        </span>
                        <span className="text-xs font-bold text-slate-800 group-hover:text-slate-950 transition-colors truncate">
                          My Account & Profile
                        </span>
                      </span>
                      <span className="clay-pill text-[10px] font-bold px-2 py-0.5 bg-blue-100 text-blue-700 border border-blue-200 shrink-0 whitespace-nowrap ml-2">
                        Account
                      </span>
                    </button>

                    {!currentUser.isGuest ? (
                      <>
                        <button
                          type="button"
                          onClick={() => {
                            loginAsGuest();
                            setOpenDropdown(null);
                            showToast("Switched to Guest mode.");
                          }}
                          className="clay-list-item w-full flex items-center gap-2.5 p-2 group cursor-pointer text-left"
                        >
                          <span className="w-7 h-7 rounded-lg bg-slate-100 border border-slate-200/60 flex items-center justify-center text-slate-500 shrink-0 shadow-[inset_1.5px_1.5px_2px_rgba(255,255,255,0.95)]">
                            <User className="w-3.5 h-3.5" />
                          </span>
                          <span className="text-xs font-semibold text-slate-700 group-hover:text-slate-900 transition-colors truncate">
                            Switch to Guest Mode
                          </span>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setOpenDropdown(null);
                            setLogoutModalOpen(true);
                          }}
                          className="clay-list-item w-full flex items-center gap-2.5 p-2 group cursor-pointer text-left hover:border-red-200 hover:bg-red-50/30"
                        >
                          <span className="w-7 h-7 rounded-lg bg-red-50 border border-red-200/60 flex items-center justify-center text-red-500 shrink-0 shadow-[inset_1.5px_1.5px_2px_rgba(255,255,255,0.95)]">
                            <LogOut className="w-3.5 h-3.5" />
                          </span>
                          <span className="text-xs font-bold text-red-600 transition-colors truncate">
                            Sign out
                          </span>
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          setOpenDropdown(null);
                          setAuthModalTab("signup");
                          setAuthModalOpen(true);
                        }}
                        className="clay-list-item w-full flex items-center gap-2.5 p-2 group cursor-pointer text-left hover:border-rose-200 hover:bg-rose-50/30"
                      >
                        <span className="w-7 h-7 rounded-lg bg-rose-50 border border-rose-200/60 flex items-center justify-center text-rose-500 shrink-0 shadow-[inset_1.5px_1.5px_2.5px_rgba(255,255,255,0.95)]">
                          <UserCheck className="w-3.5 h-3.5" />
                        </span>
                        <span className="text-xs font-bold text-rose-600 group-hover:text-rose-700 transition-colors truncate">
                          Create Free Account (Sign Up)
                        </span>
                      </button>
                    )}
                  </div>

                  <div className="pt-2 border-t border-slate-100 flex items-center justify-center gap-2 text-[11px] text-slate-400 font-medium whitespace-nowrap">
                    <span className="hover:text-slate-600 hover:underline cursor-pointer transition-colors">Privacy Policy</span>
                    <span>•</span>
                    <span className="hover:text-slate-600 hover:underline cursor-pointer transition-colors">Terms of Service</span>
                  </div>
                </div>
              )}
            </div>

          </div>
        </div>
      </header>
      )}

      {/* MAIN CONTENT CONTAINER */}
      {activePage === "account" ? (
        <AccountPage
          currentUser={currentUser}
          onNavigateHome={() => navigateToPage("home", "plain")}
          onNavigateFavorites={() => navigateToPage("favorites")}
          onOpenPricingModal={() => setPricingModalOpen(true)}
          onOpenFeedbackModal={() => setIsFeedbackModalOpen(true)}
          onSearchPrompts={(q) => {
            setSearch(q);
            navigateToPage("home", "templates");
          }}
          savedTemplateIds={bookmarkedTemplates}
          likedTemplateIds={favoriteTemplates}
          templates={TEMPLATES}
          onOpenTemplate={(tpl) => openTemplate(tpl)}
          onLogout={() => setLogoutModalOpen(true)}
          showToast={showToast}
        />
      ) : activePage === "favorites" ? (
        <FavoritesPage
          currentUser={currentUser}
          favoriteIds={favoriteTemplates}
          bookmarkedIds={bookmarkedTemplates}
          onToggleFavorite={toggleFavoriteTemplate}
          onToggleBookmark={toggleBookmarkTemplate}
          onOpenTemplate={(tpl) => openTemplate(tpl)}
          onNavigateHome={() => navigateToPage("home", "plain")}
          onNavigateAccount={() => navigateToPage("account")}
          templates={TEMPLATES}
          showToast={showToast}
        />
      ) : homeMode === "plain" && !search.trim() && activePage === "home" ? (
        <PlainLandingPage
          currentUser={currentUser}
          onOpenContact={(mode = "default") => {
            if (onOpenContact) onOpenContact(mode);
            else if (typeof window !== "undefined") window.location.hash = mode === "custom-webapp" ? "#custom-webapp" : "#contact";
          }}
          onOpenAuth={(tab = "signin") => {
            setAuthModalTab(tab);
            setAuthModalOpen(true);
          }}
          onSwitchToGuest={() => {
            loginAsGuest();
            showToast("Switched to Guest mode.");
          }}
          onSignOut={() => {
            setLogoutModalOpen(true);
          }}
          onBrowseTemplates={(catId) => {
            if (catId && typeof catId === "string") {
              setTemplateCategoryFilter(catId);
            }
            navigateToPage("home", "templates");
          }}
          onOpenBlankEditor={() => {
            openTemplate(TEMPLATES[0] || { id: "blank", title: "Blank Canvas", blocks: [] });
          }}
          onOpenCanva={() => {
            navigateToPage("canva");
          }}
          onOpenTemplate={(tpl) => {
            openTemplate(tpl);
          }}
          templates={TEMPLATES}
          showToast={showToast}
        />
      ) : (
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
                {search.trim() && (
                  <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="clay-pill text-xs bg-blue-100 text-blue-800 font-semibold px-2.5 py-0.5 rounded-full">
                        {visibleTemplates.length} {visibleTemplates.length === 1 ? "match" : "matches"} for "{search}"
                      </span>
                    </div>

                    <div className="flex items-center gap-3 self-start sm:self-auto">
                      <button
                        onClick={() => setSearch("")}
                        className="text-xs text-blue-600 hover:text-blue-800 font-semibold flex items-center gap-1"
                      >
                        <X className="w-3.5 h-3.5" /> Clear template search
                      </button>
                    </div>
                  </div>
                )}

                {/* Category Filter Tabs */}
                <div className="flex flex-wrap items-center gap-2 sm:gap-2.5 mb-6 relative z-10">
                  {(templateCategoryFilter === "ecommerce" || templateCategoryFilter === "professional") && (
                    <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-900 text-white text-xs font-semibold shadow-xs mr-1 animate-in fade-in duration-200">
                      <span>{templateCategoryFilter === "ecommerce" ? "🛍️ E-Commerce Websites" : "🏢 Professional Websites"} ({visibleTemplates.length})</span>
                      <button
                        type="button"
                        onClick={() => setTemplateCategoryFilter("all")}
                        className="p-0.5 hover:bg-white/20 rounded-full transition-colors cursor-pointer"
                        title="Show all categories"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                  {RESTAURANT_CATEGORIES.map((cat) => {
                    const isActive = templateCategoryFilter === cat.id;
                    const count =
                      cat.id === "all"
                        ? TEMPLATES.length
                        : cat.id === "general"
                        ? TEMPLATES.filter(
                            (t) =>
                              ![
                                "north-indian",
                                "south-indian",
                                "restaurant",
                                "bakery",
                                "cafe",
                                "fine-dine",
                              ].includes(t.category)
                          ).length
                        : cat.id === "restaurant"
                        ? TEMPLATES.filter(
                            (t) =>
                              t.category === "north-indian" ||
                              t.category === "south-indian" ||
                              t.category === "restaurant"
                          ).length
                        : cat.id === "fine-dine"
                        ? TEMPLATES.filter((t) => t.category === "fine-dine").length
                        : TEMPLATES.filter((t) => t.category === cat.id).length;

                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => setTemplateCategoryFilter(cat.id)}
                        className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all whitespace-nowrap flex items-center gap-1.5 ${
                          isActive
                            ? "bg-slate-900 text-white shadow-md shadow-slate-900/20 ring-2 ring-slate-900/15"
                            : "bg-white/90 hover:bg-white text-slate-700 hover:text-slate-950 border border-slate-200/80 shadow-xs hover:border-slate-300"
                        }`}
                      >
                        <span
                          className={`inline-flex items-center justify-center shrink-0 transition-all ${
                            isActive
                              ? "brightness-0 invert opacity-100"
                              : "grayscale contrast-125 opacity-80"
                          }`}
                          style={{
                            filter: isActive
                              ? "brightness(0) invert(1)"
                              : "grayscale(100%) contrast(125%)",
                          }}
                        >
                          {typeof cat.icon === "string" && (cat.icon.startsWith("http") || cat.icon.endsWith(".png")) ? (
                            <img src={cat.icon} alt={cat.label} className="w-3.5 h-3.5 object-contain" />
                          ) : (
                            cat.icon
                          )}
                        </span>
                        <span>{cat.label}</span>
                      </button>
                    );
                  })}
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
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-4 gap-5 sm:gap-4 lg:gap-1">
                    {displayedTemplates.map((tpl) => {
                      const Thumb = THUMBS[tpl.id] || BlankThumb;
                      const isFavorite = favoriteTemplates.includes(tpl.id);
                      const isBookmarked = bookmarkedTemplates.includes(tpl.id);
                      return (
                        <div
                          key={tpl.id}
                          onClick={() => openTemplate(tpl)}
                          className="group w-[calc(100%-5px)] mx-auto rounded-2xl border border-slate-200/90 overflow-hidden bg-white shadow-[0_4px_16px_rgba(15,23,42,0.08),0_1px_3px_rgba(15,23,42,0.04)] hover:shadow-[0_24px_50px_rgba(2,6,23,0.38),0_10px_24px_rgba(15,23,42,0.28)] hover:border-slate-300 hover:-translate-y-1.5 hover:scale-[1.015] transition-all duration-300 ease-out flex flex-col justify-between cursor-pointer"
                        >
                          <div>
                            {/* Thumbnail with Zero Image Padding */}
                            <div className="relative w-full aspect-[3/2] overflow-hidden bg-slate-950">
                              <div className="w-full h-full transform transition-transform duration-500 ease-out group-hover:scale-105">
                                <Thumb />
                              </div>

                              {/* Suspended Badge */}
                              {isSiteDisabled(tpl.id) && (
                                <span className="absolute top-2 left-2 z-20 px-1.5 py-0.5 rounded-full text-[9px] font-bold bg-rose-600 text-white shadow-md flex items-center gap-1 border border-rose-400">
                                  <Power className="w-2.5 h-2.5" /> Suspended
                                </span>
                              )}

                              {/* Top-Right Badges: Heart with count & Bookmark */}
                              {tpl.id !== "blank" && (
                                <div className="absolute top-2 right-2 z-20 flex items-center gap-1 pointer-events-auto">
                                  {/* Heart with count pill */}
                                  <button
                                    type="button"
                                    onClick={(e) => toggleFavoriteTemplate(e, tpl.id)}
                                    title={isFavorite ? "Remove from favorites" : "Add to favorites"}
                                    className="flex items-center gap-1 bg-white/95 backdrop-blur-md px-1.5 py-0.5 rounded-full shadow-sm border border-slate-200/80 hover:bg-white text-slate-700 transition-all cursor-pointer"
                                  >
                                    <Heart
                                      className={`w-3 h-3 transition-colors ${
                                        isFavorite ? "text-rose-500 fill-rose-500" : "text-slate-600 hover:text-rose-500"
                                      }`}
                                    />
                                    <span className="text-[10px] font-bold text-slate-700 select-none">
                                      {isFavorite ? 1 : 0}
                                    </span>
                                  </button>

                                  {/* Bookmark Button */}
                                  <button
                                    type="button"
                                    onClick={(e) => toggleBookmarkTemplate(e, tpl.id)}
                                    title={isBookmarked ? "Remove bookmark" : "Bookmark template"}
                                    className="w-6 h-6 rounded-full bg-white/95 backdrop-blur-md shadow-sm border border-slate-200/80 flex items-center justify-center hover:bg-white text-slate-700 transition-all cursor-pointer"
                                  >
                                    <Bookmark
                                      className={`w-3 h-3 transition-colors ${
                                        isBookmarked ? "text-blue-600 fill-blue-600" : "text-slate-600 hover:text-blue-600"
                                      }`}
                                    />
                                  </button>
                                </div>
                              )}

                              {/* Hover overlay with popup buttons — perfectly aligned with unified typography */}
                              <div className="absolute inset-0 bg-slate-950/45 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center justify-center gap-2 backdrop-blur-[2px] z-10 px-2">
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    openTemplate(tpl, true);
                                  }}
                                  className="h-8 px-2.5 rounded-lg bg-white/95 hover:bg-white text-slate-900 hover:text-blue-600 text-[11px] font-bold shadow-lg border border-slate-200 flex items-center gap-1 transform translate-y-1.5 scale-95 group-hover:translate-y-0 group-hover:scale-100 transition-all duration-200 ease-out cursor-pointer active:scale-95"
                                >
                                  <Eye className="w-3 h-3 text-slate-700" />
                                  <span>Preview</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    openTemplate(tpl);
                                  }}
                                  className="h-8 px-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-[11px] font-bold shadow-lg shadow-blue-600/30 flex items-center gap-1 transform translate-y-1.5 scale-95 group-hover:translate-y-0 group-hover:scale-100 transition-all duration-200 ease-out cursor-pointer active:scale-95"
                                >
                                  <span>Studio</span>
                                  <ArrowRight className="w-3 h-3" />
                                </button>
                              </div>
                            </div>

                            {/* Card Content with Refined Alignment and Typography */}
                            <div className="px-[10px] pt-[4px] pb-[5px] flex flex-col justify-center">
                              <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider truncate leading-tight">
                                {tpl.tag || tpl.category}
                              </div>
                              <h4 className="font-bold text-slate-900 text-[13.5px] mt-0.5 truncate group-hover:text-blue-600 transition-colors leading-snug">
                                {tpl.title}
                              </h4>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* Clean Centered "More" Button for Template Showcase */}
                {visibleTemplates.length > 0 && hasMoreTemplates && (
                  <div className="flex justify-center items-center pt-8 pb-2">
                    <button
                      type="button"
                      onClick={handleLoadMoreTemplates}
                      className="px-8 py-2.5 rounded-full text-xs font-bold text-white bg-slate-900/90 hover:bg-slate-900 active:scale-95 shadow-md shadow-slate-900/20 border border-slate-700/50 backdrop-blur-md transition-all cursor-pointer flex items-center gap-2 group"
                    >
                      <span>More</span>
                      <ChevronDown className="w-3.5 h-3.5 text-slate-300 group-hover:translate-y-0.5 transition-transform" />
                    </button>
                  </div>
                )}
              </div>
            </section>

        {/* Recent Sites Section Header */}
        <div id="recent-sites-section" className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6 pt-4">
          <div className="flex items-center gap-2.5">
            <h2 className="text-2xl sm:text-3xl font-extrabold font-heading text-slate-900 tracking-tight">
              {isSuperAdmin(currentUser) ? "Recent Sites" : "My Website"}
            </h2>
            <span className="clay-pill text-xs bg-blue-100/90 text-blue-800 font-bold px-2.5 py-0.5 rounded-full">
              {isSuperAdmin(currentUser)
                ? `${visibleRecent.length} ${visibleRecent.length === 1 ? "project" : "projects"}`
                : `${Math.min(visibleRecent.length, 1)} / 1 website`}
            </span>
          </div>

          <div className="flex items-center gap-2 text-slate-700 text-sm flex-wrap">
            {recent.length > 0 && (
              <button
                type="button"
                onClick={clearAllRecentSites}
                className="clay-btn flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-rose-600 hover:text-rose-700 hover:bg-rose-50 border border-rose-200 transition-colors cursor-pointer"
                title="Clear all recent sites"
              >
                <Trash2 className="w-3.5 h-3.5" /> Clear recent
              </button>
            )}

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
            <h3 className="text-base font-extrabold text-slate-800">No recent sites</h3>
            <p className="text-sm text-slate-500 mt-1 mb-5">
              {search ? `No sites match "${search}". Try searching with a different term.` : "You don't have any recent sites yet. When you work on or edit a site, it will automatically appear here."}
            </p>
            <button
              onClick={() => openTemplate(TEMPLATES[0])}
              className="clay-btn-primary inline-flex items-center gap-2 px-4 py-2 text-white text-sm font-bold rounded-xl shadow-xs transition-transform active:scale-95"
            >
              <Plus className="w-4 h-4" /> Create a blank site
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-4 gap-5 sm:gap-4 lg:gap-1">
            {visibleRecent.map((site) => {
              if (!site) return null;
              const Thumb = (site.thumb && THUMBS[site.thumb]) || BlankThumb;
              return (
                <div
                  key={site.id}
                  onClick={() => openRecent(site)}
                  className="group relative w-[calc(100%-5px)] mx-auto bg-white border border-slate-200/90 rounded-2xl overflow-hidden cursor-pointer transition-all duration-300 ease-out flex flex-col shadow-[0_4px_16px_rgba(15,23,42,0.08),0_1px_3px_rgba(15,23,42,0.04)] hover:shadow-[0_24px_50px_rgba(2,6,23,0.38),0_10px_24px_rgba(15,23,42,0.28)] hover:border-slate-300 hover:-translate-y-1.5 hover:scale-[1.015]"
                >
                  <div className="relative w-full aspect-[3/2] overflow-hidden bg-slate-100">
                    {(isSiteDisabled(site.id) || (site.templateId && isSiteDisabled(site.templateId))) && (
                      <span className="absolute top-2 left-2 z-10 px-1.5 py-0.5 rounded-full text-[9px] font-bold bg-rose-600 text-white shadow-md flex items-center gap-1 border border-rose-400">
                        <Power className="w-2.5 h-2.5" /> Suspended
                      </span>
                    )}
                    {site.thumb && THUMBS[site.thumb] && site.thumb !== "blank" ? (
                      <Thumb />
                    ) : (
                      <div
                        className="w-full h-full flex flex-col justify-between p-3 text-white overflow-hidden relative select-none"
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
                          <span className="clay-pill text-[9px] font-bold tracking-wide uppercase px-2 py-0.5 rounded-full bg-white/25 backdrop-blur-xs text-white truncate max-w-[70%]">
                            {site.title || "Untitled site"}
                          </span>
                          <span className="text-[9px] text-white/80 font-mono">
                            {site.blocks?.length || 0} blk
                          </span>
                        </div>
                        <div>
                          <div className="text-xs font-extrabold text-white line-clamp-2 leading-snug drop-shadow-xs">
                            {site.pageTitle || "Your page title"}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                  
                  <div className="flex items-center justify-between px-[6px] pt-[2px] pb-[1px] border-t border-slate-100">
                    <div className="flex items-center gap-2 min-w-0">
                      <div className="clay-bubble w-6 h-6 rounded-lg bg-blue-600 text-white flex items-center justify-center shrink-0 shadow-xs">
                        <Globe className="w-3 h-3" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-slate-900 group-hover:text-blue-600 transition-colors truncate">
                          {site.title}
                        </div>
                        <div className="text-[9.5px] text-slate-400 mt-0.5 truncate">{site.opened}</div>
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
                          {Boolean(
                            site.isPublished ||
                            site.status === "Published"
                          ) && (
                            <>
                              <button
                                onClick={() => {
                                  setMenuOpenId(null);
                                  const url = site.domain || site.directUrl || (site.subdomain ? getLiveSiteDirectUrl(site.subdomain) : "");
                                  if (url) window.open(url, "_blank", "noopener,noreferrer");
                                }}
                                className="w-full flex items-center gap-2.5 px-3.5 py-2 text-sm text-blue-600 hover:bg-blue-50 text-left transition-colors font-bold cursor-pointer"
                              >
                                <ExternalLink className="w-4 h-4 text-blue-500" /> Visit Live Site
                              </button>
                              <button
                                onClick={() => {
                                  setMenuOpenId(null);
                                  const url = site.domain || site.directUrl || (site.subdomain ? getLiveSiteDirectUrl(site.subdomain) : "");
                                  if (url) {
                                    navigator.clipboard?.writeText(url);
                                    showToast("Live URL copied to clipboard");
                                  }
                                }}
                                className="w-full flex items-center gap-2.5 px-3.5 py-2 text-sm text-slate-700 hover:bg-slate-100 text-left transition-colors font-medium cursor-pointer"
                              >
                                <Bookmark className="w-4 h-4 text-slate-500" /> Copy Live URL
                              </button>
                            </>
                          )}
                          <button
                            onClick={() => renameSite(site)}
                            className="w-full flex items-center gap-2.5 px-3.5 py-2 text-sm text-slate-700 hover:bg-slate-100 text-left transition-colors font-medium cursor-pointer"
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
      )}

      {/* Toast Notification handled by goey-toast */}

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
                        onClick={() => requestDeletePermanently(site.id)}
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

      {/* Favorites Modal — lists every template the user has starred */}
      {isFavoritesOpen && (
        <div
          className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-in fade-in duration-150"
          onClick={() => setIsFavoritesOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[85vh] animate-in zoom-in-95 duration-150 border border-gray-100"
          >
            <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-slate-50/80">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
                  <Star className="w-4 h-4 fill-amber-500 text-amber-500" />
                </div>
                <div>
                  <h3 className="text-base font-semibold text-gray-900">Favorites ({favoriteTemplates.length})</h3>
                  <p className="text-xs text-gray-500">Templates you've starred for quick access</p>
                </div>
              </div>
              <button
                onClick={() => setIsFavoritesOpen(false)}
                className="w-8 h-8 rounded-full hover:bg-gray-200/70 flex items-center justify-center text-gray-500"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto flex-1 divide-y divide-gray-100">
              {favoriteTemplates.length === 0 ? (
                <div className="py-12 text-center">
                  <div className="w-14 h-14 rounded-full bg-gray-100 text-gray-400 flex items-center justify-center mx-auto mb-3">
                    <Star className="w-7 h-7" />
                  </div>
                  <p className="text-base font-medium text-gray-700">No favorites yet</p>
                  <p className="text-xs text-gray-400 mt-1 max-w-sm mx-auto">
                    Tap the star on any template card to save it here for quick access.
                  </p>
                </div>
              ) : (
                TEMPLATES.filter((tpl) => favoriteTemplates.includes(tpl.id)).map((tpl) => {
                  const Thumb = THUMBS[tpl.id];
                  return (
                    <div key={tpl.id} className="py-3.5 flex items-center justify-between gap-4 first:pt-0 last:pb-0">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-14 h-10 rounded-lg overflow-hidden shrink-0 border border-gray-200 bg-slate-950 relative">
                          {Thumb ? <Thumb /> : <div className="w-full h-full bg-slate-100" />}
                        </div>
                        <div className="min-w-0">
                          <h4 className="text-sm font-semibold text-gray-900 truncate">{tpl.title}</h4>
                          <p className="text-xs text-gray-400 truncate">{tpl.tag} · {tpl.price}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          onClick={() => {
                            setIsFavoritesOpen(false);
                            openTemplate(tpl);
                          }}
                          className="px-3 py-1.5 rounded-lg border border-gray-200 hover:bg-gray-50 text-xs font-medium text-gray-700 flex items-center gap-1.5 transition-colors"
                          title="Open this template"
                        >
                          <ArrowRight className="w-3.5 h-3.5 text-blue-600" /> Open
                        </button>
                        <button
                          onClick={() => {
                            setFavoriteTemplates((prev) => prev.filter((id) => id !== tpl.id));
                            showToast("Removed from favorites");
                          }}
                          className="px-3 py-1.5 rounded-lg hover:bg-red-50 text-xs font-medium text-red-600 flex items-center gap-1.5 transition-colors"
                          title="Remove from favorites"
                        >
                          <X className="w-3.5 h-3.5" /> Remove
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}

      {/* Purchase Details Modal */}
      {purchaseModal && (
        <div
          className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-in fade-in duration-150"
          onClick={() => setPurchaseModal(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden animate-in zoom-in-95 duration-150 border border-gray-100"
          >
            <div className="relative h-32 overflow-hidden bg-slate-900">
              {purchaseModal.heroImage ? (
                <img src={purchaseModal.heroImage} alt="" className="w-full h-full object-cover opacity-80" />
              ) : (
                <div className="w-full h-full" style={{ backgroundColor: purchaseModal.heroColor }} />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
              <button
                onClick={() => setPurchaseModal(null)}
                className="absolute top-3 right-3 w-7 h-7 rounded-full bg-black/40 hover:bg-black/60 text-white flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
              <div className="absolute bottom-3 left-4 right-4">
                <span className="text-[10px] uppercase tracking-wider font-bold text-white/80">{purchaseModal.tag}</span>
                <h3 className="text-white font-extrabold text-lg leading-tight">{purchaseModal.title}</h3>
              </div>
            </div>

            <div className="p-5">
              <p className="text-sm text-slate-600 mb-4">{purchaseModal.desc}</p>

              <div className="space-y-2 text-sm border-t border-b border-slate-100 py-3 mb-4">
                <div className="flex justify-between">
                  <span className="text-slate-500">Template</span>
                  <span className="font-semibold text-slate-900">{purchaseModal.title}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Category</span>
                  <span className="font-semibold text-slate-900 capitalize">{purchaseModal.category}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">License</span>
                  <span className="font-semibold text-slate-900">Single site</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Price</span>
                  <span className="font-bold text-emerald-700">{purchaseModal.price}</span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setPurchaseModal(null)}
                  className="flex-1 px-4 py-2 rounded-xl border border-slate-200 text-slate-600 text-sm font-medium hover:bg-slate-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={() => {
                    showToast(`Purchased "${purchaseModal.title}" for ${purchaseModal.price}`);
                    setPurchaseModal(null);
                  }}
                  className="clay-btn-primary flex-1 px-4 py-2 rounded-xl text-white text-sm font-bold shadow-xs transition-transform active:scale-95"
                >
                  Confirm Purchase
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Rename Site Modal — in-app replacement for the native window.prompt dialog */}
      {renameModal && (
        <div
          className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-in fade-in duration-150"
          onClick={() => setRenameModal(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden animate-in zoom-in-95 duration-150 border border-gray-100 p-5"
          >
            <h3 className="text-base font-bold text-slate-900 mb-1">Rename site</h3>
            <p className="text-xs text-slate-500 mb-4">Enter a new name for this site.</p>
            <input
              autoFocus
              type="text"
              value={renameModal.value}
              onChange={(e) => setRenameModal((m) => ({ ...m, value: e.target.value }))}
              onKeyDown={(e) => {
                if (e.key === "Enter") confirmRenameSite();
                if (e.key === "Escape") setRenameModal(null);
              }}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-800 outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100 transition-all"
            />
            <div className="flex items-center gap-2 mt-4">
              <button
                onClick={() => setRenameModal(null)}
                className="flex-1 px-4 py-2 rounded-xl border border-slate-200 text-slate-600 text-sm font-medium hover:bg-slate-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={confirmRenameSite}
                className="clay-btn-primary flex-1 px-4 py-2 rounded-xl text-white text-sm font-bold shadow-xs transition-transform active:scale-95"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Super Admin Logout Confirmation Modal */}
      {logoutModalOpen && (
        <div
          className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-in fade-in duration-150"
          onClick={() => setLogoutModalOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-3xl shadow-2xl w-full max-w-sm overflow-hidden animate-in zoom-in-95 duration-150 border border-gray-100 p-6 text-center space-y-4"
          >
            <div className="w-12 h-12 rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center mx-auto">
              <LogOut className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900">Sign Out of Super Admin?</h3>
              <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">
                Are you sure you want to log out of your Super Admin session? You will return to guest preview mode.
              </p>
            </div>
            <div className="flex items-center gap-2.5 pt-2">
              <button
                onClick={() => setLogoutModalOpen(false)}
                className="flex-1 py-2.5 rounded-xl border border-slate-200 text-slate-600 text-xs font-semibold hover:bg-slate-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  logoutAdmin();
                  setCurrentUser(GUEST_USER);
                  setLogoutModalOpen(false);
                  showToast("Signed out. Switched to Guest preview mode.");
                }}
                className="flex-1 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold transition-colors shadow-xs cursor-pointer"
              >
                Confirm Sign Out
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Floating Bottom Navigation Dock in Templates Gallery — centered at marked position */}
      {!(homeMode === "plain" && !search.trim() && activePage === "home") && activePage !== "account" && activePage !== "favorites" && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 pointer-events-auto">
          <BottomMenu
            onNewBlankSite={() => openTemplate(TEMPLATES[0])}
            onOpenCanva={() => {
              navigateToPage("canva");
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            onNavigateHome={() => {
              navigateToPage("home", "plain");
            }}
            onNavigateAccount={() => {
              navigateToPage("account");
            }}
            onNavigateFavorites={() => {
              navigateToPage("favorites");
            }}
            onNavigateSaved={() => {
              navigateToPage("favorites");
            }}
            activeNav={activePage === "account" ? "profile" : activePage === "canva" ? "home" : "home"}
            searchQuery={search}
            onSearchChange={(val) => setSearch(val)}
            onCategorySelect={(catId) => {
              setTemplateCategoryFilter(catId);
              const el = document.getElementById("marqwon-templates-grid");
              if (el) el.scrollIntoView({ behavior: "smooth" });
            }}
            savedTemplateIds={bookmarkedTemplates}
            likedTemplateIds={favoriteTemplates}
            templates={TEMPLATES}
            onOpenTemplate={(tpl) => openTemplate(tpl)}
            currentUser={currentUser}
            onOpenAuth={(tab) => {
              setAuthModalTab(tab);
              setAuthModalOpen(true);
            }}
            onLogout={() => setLogoutModalOpen(true)}
            onUpgrade={() => setPricingModalOpen(true)}
            onContact={() => {
              if (onOpenContact) {
                onOpenContact("default");
              } else if (typeof window !== "undefined") {
                window.location.hash = "#contact";
              }
            }}
          />
        </div>
      )}

      {/* Interactive 3D Pricing Modal Triggered from Go Premium / Upgrade */}
      <PricingModal
        isOpen={pricingModalOpen}
        onClose={() => setPricingModalOpen(false)}
        onSelectPlan={(plan) => {
          setPricingModalOpen(false);
          showToast(`Selected ${plan.name} plan!`);
        }}
      />

      {/* Floating Circular Expandable Shortcut Widget (Hidden on Plain Landing & Favorites) */}
      {!(homeMode === "plain" && !search.trim() && activePage === "home") && activePage !== "favorites" && (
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
      )}
      {/* Reusable Authentication & Registration Modal */}
      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        initialTab={authModalTab}
        onSuccess={(user) => {
          setCurrentUser(user);
          showToast(`Welcome, ${user.name}!`);
          if (user && !user.isGuest && typeof window !== "undefined") {
            const targetDashboard = getAuthorizedDashboardUrl(user);
            if (targetDashboard && targetDashboard !== getPortalUrl("frontend")) {
              window.location.href = targetDashboard;
            }
          }
        }}
      />

      {/* Single-Website Plan Confirmation Modal */}
      {confirmModalState.isOpen && (
        <div
          className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-in fade-in duration-150"
          onClick={() => setConfirmModalState((m) => ({ ...m, isOpen: false }))}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-150 border border-gray-100 p-6 space-y-4"
          >
            <div>
              <span className="clay-pill text-[10px] font-bold uppercase tracking-wider bg-amber-100 text-amber-800 px-2.5 py-0.5">
                1 Website Plan
              </span>
              <h3 className="text-lg font-bold text-slate-900 mt-2">{confirmModalState.title}</h3>
              <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                {confirmModalState.description}
              </p>
            </div>
            <div className="flex items-center gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => {
                  const target = confirmModalState.targetSite || recent[0];
                  setConfirmModalState((m) => ({ ...m, isOpen: false }));
                  if (target) openRecent(target);
                }}
                className="flex-1 py-2.5 px-3 rounded-xl border border-slate-200 text-slate-700 text-xs font-semibold hover:bg-slate-50 transition-colors cursor-pointer"
              >
                {confirmModalState.cancelText || "Open Current Site"}
              </button>
              {!confirmModalState.hideConfirm && (
                <button
                  type="button"
                  onClick={confirmModalState.onConfirm}
                  className="clay-btn-primary flex-1 py-2.5 px-3 rounded-xl text-white text-xs font-bold shadow-xs cursor-pointer"
                >
                  {confirmModalState.confirmText || "Replace Website"}
                </button>
              )}
              {confirmModalState.hideConfirm && (
                <button
                  type="button"
                  onClick={() => setConfirmModalState((m) => ({ ...m, isOpen: false }))}
                  className="clay-btn-primary flex-1 py-2.5 px-3 rounded-xl text-white text-xs font-bold shadow-xs cursor-pointer"
                >
                  Close
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* User Feedback & Community Registry Modal */}
      <FeedbackModal
        isOpen={isFeedbackModalOpen}
        onClose={() => setIsFeedbackModalOpen(false)}
        currentUser={currentUser}
        onToast={showToast}
      />

      {/* Business Information Popup on #templates route */}
      {templatesBrandingOpen &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            onClick={dismissTemplatesBranding}
            className="fixed inset-0 z-[99999] flex items-center justify-center p-4 bg-slate-900/55 backdrop-blur-sm animate-in fade-in duration-150 overflow-y-auto"
          >
            <div
              data-modal="true"
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-lg my-auto animate-in zoom-in-95 duration-150"
            >
              <Suspense
                fallback={
                  <div className="bg-white rounded-3xl p-8 flex items-center justify-center shadow-2xl">
                    <div className="w-6 h-6 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
                  </div>
                }
              >
                <BusinessBrandingForm
                  onClose={dismissTemplatesBranding}
                  onSkip={dismissTemplatesBranding}
                  onSaved={() => {
                    dismissTemplatesBranding();
                    showToast("Business branding saved! Select a template to apply it.");
                  }}
                />
              </Suspense>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}