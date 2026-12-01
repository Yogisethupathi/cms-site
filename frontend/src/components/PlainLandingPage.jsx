import React, { useState, useRef, useEffect } from "react";
import {
  User,
  KeyRound,
  Sparkles,
  ShoppingBag,
  ExternalLink,
  ShieldCheck,
  UserCheck,
  LogOut,
  Layers,
  Palette,
  ArrowRight,
  Store,
  CheckCircle2,
  Globe,
  MoreHorizontal,
  ChevronDown,
  X,
  Compass,
  Star,
  Check,
  Layout,
  Terminal,
  Briefcase,
  Building2,
} from "lucide-react";
import { isSuperAdmin } from "../utils/adminAuth.js";
import { getPortalUrl } from "@shared/utils/portalUrls.js";
import KineticRotatingWord from "./KineticRotatingWord.jsx";
import { ScrollLetterReveal } from "@shared/scrollcraft";
import PricingModal from "./PricingModal.jsx";
import WebsiteFoundationModal from "./WebsiteFoundationModal.jsx";


// ── SVGs for Brand & Integration Logos (Zero network delay, pixel-crisp) ──







const GmailMIcon = () => (
  <svg viewBox="0 0 24 24" className="w-5 h-5">
    <path fill="#EA4335" d="M3 6.5v11c0 .8.7 1.5 1.5 1.5h2.5V11L12 15l5-4v8h2.5c.8 0 1.5-.7 1.5-1.5v-11c0-1.2-1.3-1.9-2.3-1.2L12 11.5 5.3 5.3C4.3 4.6 3 5.3 3 6.5z" />
    <path fill="#34A853" d="M19.5 19H17v-8l5-3.8v10.3c0 .8-.7 1.5-1.5 1.5z" />
    <path fill="#4285F4" d="M4.5 19c-.8 0-1.5-.7-1.5-1.5V7.2l5 3.8v8H4.5z" />
    <path fill="#FBBC05" d="M17 11V6.5l-5 4-5-4V11l5 4 5-4z" />
  </svg>
);


// ── Social Media Placeholder Icons (Static, unlinked) ──
const XTwitterIcon = ({ className = "w-4 h-4" }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
  </svg>
);

const GithubIcon = ({ className = "w-4 h-4" }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
    <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
  </svg>
);

const LinkedinIcon = ({ className = "w-4 h-4" }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
    <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
  </svg>
);

const InstagramIcon = ({ className = "w-4 h-4" }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838a6.162 6.162 0 1 0 0 12.324 6.162 6.162 0 0 0 0-12.324zM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm6.406-11.845a1.44 1.44 0 1 0 0 2.881 1.44 1.44 0 0 0 0-2.881z" />
  </svg>
);

const YoutubeIcon = ({ className = "w-4 h-4" }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
    <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
  </svg>
);

const SOCIAL_LINKS = [
  { id: "x-twitter", label: "X (Twitter)", icon: XTwitterIcon },
  { id: "github", label: "GitHub", icon: GithubIcon },
  { id: "linkedin", label: "LinkedIn", icon: LinkedinIcon },
  { id: "instagram", label: "Instagram", icon: InstagramIcon },
  { id: "youtube", label: "YouTube", icon: YoutubeIcon },
];

const CATEGORY_TAGS = [
  { id: "luxury-bridal", label: "Luxury Bridal & Rentals" },
  { id: "fine-dine", label: "Fine Dine" },
  { id: "restaurant", label: "Restaurant" },
  { id: "bakery", label: "Bakery & Desserts" },
  { id: "cafe", label: "Cafe & Roastery" },
  { id: "electronics", label: "Electronics Store" },
  { id: "fitness", label: "Gym & Fitness" },
  { id: "general", label: "Corporate & Health" },
];

/**
 * PlainLandingPage (Deflexai Inspired Anti-Slop Landing)
 * 
 * Clean, luminous, high-contrast AI SaaS landing page matching the reference:
 * - Concentric orbital background tracks with floating SaaS badges
 * - Floating top pill navigation with solutions, products, and auth buttons
 * - Prominent, crisp typography & review proof (Google 4.6 / Trustpilot 4.9)
 * - Stacked interactive activity cards with soft cyan/blue radial ambient glow
 * - Seamless toggle into the fully functional Login & Operations panel
 * - Monochromatic brand proof logos at the bottom
 */

/* ── CONTINUOUS VERTICAL CARD ROTATION CAROUSEL (Infinite Notification Stream) ── */
const TEAM_STREAM_NOTIFICATIONS = [
  {
    id: "notif-wei-chen",
    name: "Wei Chen joined to Final Presentation",
    subtitle: "8 min ago · Orixcreative Dribbble",
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=80&q=80",
    badgeType: "check",
  },
  {
    id: "notif-matthew-johnson",
    name: "Matthew Johnson",
    subtitle: "Content Writer · @orixcreative",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=80&q=80",
    badgeType: "online",
    hasMenu: true,
  },
  {
    id: "notif-terry-lipshutz",
    name: "Terry Lipshutz",
    subtitle: "Approved the design of the iOS app...",
    badgeType: "gmail",
  },
  {
    id: "notif-sarah-jenkins",
    name: "Sarah Jenkins published Voltix Central",
    subtitle: "2 min ago · Production Live",
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=80&q=80",
    badgeType: "check",
  },
  {
    id: "notif-alex-rivera",
    name: "Alex Rivera",
    subtitle: "Lead UI Architect · @marqwon",
    avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=80&q=80",
    badgeType: "online",
    hasMenu: true,
  },
  {
    id: "notif-elena-rostova",
    name: "Elena Rostova",
    subtitle: "Connected custom domain lumina.com",
    badgeType: "domain",
  },
  {
    id: "notif-david-kim",
    name: "David Kim released version 2.4",
    subtitle: "Just now · Global Edge CDN",
    avatar: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=80&q=80",
    badgeType: "check",
  },
  {
    id: "notif-priya-sharma",
    name: "Priya Sharma",
    subtitle: "Product Designer · Reviewing mobile layout",
    avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=80&q=80",
    badgeType: "online",
    hasMenu: true,
  },
];

const getSlotStyle = (slot) => {
  switch (slot) {
    case 0:
      return {
        transform: "translateY(-52px) scale(0.92)",
        opacity: 0,
        zIndex: 40,
        pointerEvents: "none",
        transition: "transform 650ms cubic-bezier(0.22, 1, 0.36, 1), opacity 500ms ease, box-shadow 650ms ease, border-color 650ms ease",
      };
    case 1:
      return {
        transform: "translateY(0px) scale(1)",
        opacity: 1,
        zIndex: 30,
        pointerEvents: "auto",
        transition: "transform 650ms cubic-bezier(0.22, 1, 0.36, 1), opacity 650ms ease, box-shadow 650ms ease, border-color 650ms ease",
      };
    case 2:
      return {
        transform: "translateY(52px) scale(0.96)",
        opacity: 0.96,
        zIndex: 20,
        pointerEvents: "auto",
        transition: "transform 650ms cubic-bezier(0.22, 1, 0.36, 1), opacity 650ms ease, box-shadow 650ms ease, border-color 650ms ease",
      };
    case 3:
      return {
        transform: "translateY(104px) scale(0.92)",
        opacity: 0.88,
        zIndex: 10,
        pointerEvents: "auto",
        transition: "transform 650ms cubic-bezier(0.22, 1, 0.36, 1), opacity 650ms ease, box-shadow 650ms ease, border-color 650ms ease",
      };
    case 4:
      return {
        transform: "translateY(155px) scale(0.88)",
        opacity: 0,
        zIndex: 5,
        pointerEvents: "none",
        transition: "none",
      };
    default:
      return {};
  }
};

function LiveTeamStreamCards() {
  const nextDataIndexRef = useRef(3);
  const keyCounterRef = useRef(3);

  const [cards, setCards] = useState([
    { ...TEAM_STREAM_NOTIFICATIONS[0], key: 0, slot: 1 },
    { ...TEAM_STREAM_NOTIFICATIONS[1], key: 1, slot: 2 },
    { ...TEAM_STREAM_NOTIFICATIONS[2], key: 2, slot: 3 },
  ]);

  useEffect(() => {
    let timeoutId = null;
    let raf1 = null;
    let raf2 = null;

    const interval = setInterval(() => {
      const nextNotif = TEAM_STREAM_NOTIFICATIONS[nextDataIndexRef.current % TEAM_STREAM_NOTIFICATIONS.length];
      nextDataIndexRef.current += 1;
      const newKey = keyCounterRef.current++;

      // Step A: Mount new item at bottom slot 4
      setCards((prev) => {
        const active = prev.filter((c) => c.slot > 0);
        return [...active, { ...nextNotif, key: newKey, slot: 4 }];
      });

      // Step B: Double RAF ensures paint at slot 4 before animating to next slots
      raf1 = requestAnimationFrame(() => {
        raf2 = requestAnimationFrame(() => {
          setCards((prev) =>
            prev.map((c) => ({
              ...c,
              slot: c.slot === 4 ? 3 : c.slot === 3 ? 2 : c.slot === 2 ? 1 : 0,
            }))
          );
        });
      });

      // Step C: Prune exited slot 0 card after transition completes
      timeoutId = setTimeout(() => {
        setCards((prev) => prev.filter((c) => c.slot > 0));
      }, 750);
    }, 3000);

    return () => {
      clearInterval(interval);
      if (timeoutId) clearTimeout(timeoutId);
      if (raf1) cancelAnimationFrame(raf1);
      if (raf2) cancelAnimationFrame(raf2);
    };
  }, []);

  return (
    <div className="relative w-[330px] sm:w-[350px] h-[178px] mx-auto select-none">
      {cards.map((item) => {
        const isTop = item.slot === 1;
        const isMiddle = item.slot === 2;
        const slotStyle = getSlotStyle(item.slot);

        return (
          <div
            key={item.key}
            style={{
              ...slotStyle,
              transformOrigin: "center top",
            }}
            className={`absolute left-0 top-0 w-full rounded-2xl p-3 flex items-center justify-between text-left backdrop-blur-md transition-all duration-200 cursor-default ${
              isTop
                ? "bg-white border border-blue-400/40 shadow-[0_12px_28px_-6px_rgba(37,99,235,0.12),0_4px_12px_rgba(15,23,42,0.06)] ring-1 ring-blue-500/20"
                : isMiddle
                ? "bg-white/95 border border-slate-200/70 shadow-[0_8px_20px_-4px_rgba(15,23,42,0.06)]"
                : "bg-white/90 border border-slate-200/60 shadow-[0_6px_16px_-4px_rgba(15,23,42,0.05)]"
            }`}
          >
            <div className="flex items-center gap-3 min-w-0 flex-1">
              {item.badgeType === "gmail" ? (
                <div className="w-9 h-9 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-center shrink-0 shadow-2xs">
                  <GmailMIcon />
                </div>
              ) : item.badgeType === "domain" ? (
                <div className="w-9 h-9 rounded-xl bg-blue-50 border border-blue-100/80 flex items-center justify-center shrink-0 text-blue-600 shadow-2xs">
                  <Globe className="w-4 h-4" />
                </div>
              ) : (
                <div className="relative shrink-0">
                  <img
                    src={item.avatar}
                    alt={item.name}
                    className="w-9 h-9 rounded-full object-cover border border-slate-100"
                  />
                  {item.badgeType === "check" ? (
                    <div className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 bg-blue-600 rounded-full flex items-center justify-center text-[9px] text-white font-bold shadow-xs">
                      ✓
                    </div>
                  ) : (
                    <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-emerald-500 rounded-full border-2 border-white shadow-xs" />
                  )}
                </div>
              )}

              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold text-slate-900 truncate">
                  {item.name}
                </p>
                <p className="text-[11px] text-slate-400 mt-0.5 truncate font-normal">
                  {item.subtitle}
                </p>
              </div>
            </div>

            {item.hasMenu ? (
              <button type="button" className="text-slate-400 hover:text-slate-600 p-1 shrink-0 cursor-pointer">
                <MoreHorizontal className="w-4 h-4" />
              </button>
            ) : isTop ? (
              <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse shrink-0 ml-1.5" title="Active stream" />
            ) : null}
          </div>
        );
      })}
    </div>
  );
}

export default function PlainLandingPage({
  currentUser,
  onOpenAuth,
  onSwitchToGuest,
  onSignOut,
  onBrowseTemplates,
  onOpenBlankEditor,
  onOpenCanva,
  onOpenContact,
  onOpenTemplate,
  templates = [],
  showToast,
}) {
  // Center card display mode: 'activity' (the stacked notification cards from the image) or 'panel' (the live login card)
  const [centerMode, setCenterMode] = useState("activity");
  const [solutionsOpen, setSolutionsOpen] = useState(false);
  const [pricingOpen, setPricingOpen] = useState(false);
  const [buildModalOpen, setBuildModalOpen] = useState(false);
  const solutionsRef = useRef(null);
  const isGuest = !currentUser || currentUser.isGuest;

  // Close solutions dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (solutionsRef.current && !solutionsRef.current.contains(e.target)) {
        setSolutionsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="min-h-screen bg-[#fafbfc] text-[#0f172a] flex flex-col items-center justify-between relative overflow-x-hidden select-none font-sans antialiased scroll-smooth" style={{ scrollBehavior: "smooth" }}>
      
      <div className="absolute top-0 left-0 right-0 h-screen pointer-events-none overflow-hidden z-0">
        {/* ── 1. CONCENTRIC ORBITAL BACKGROUND TRACKS ── */}
      <div className="absolute inset-0 pointer-events-none flex items-center justify-center overflow-hidden">
        {/* Orbit 1 (Innermost) */}
        <div className="w-[420px] h-[420px] sm:w-[500px] sm:h-[500px] rounded-full border border-slate-200/50 absolute" />
        {/* Orbit 2 */}
        <div className="w-[660px] h-[660px] sm:w-[780px] sm:h-[780px] rounded-full border border-slate-200/40 absolute" />
        {/* Orbit 3 */}
        <div className="w-[920px] h-[920px] sm:w-[1080px] sm:h-[1080px] rounded-full border border-slate-200/30 absolute" />
        {/* Orbit 4 (Outermost) */}
        <div className="w-[1240px] h-[1240px] sm:w-[1440px] sm:h-[1440px] rounded-full border border-slate-200/20 absolute" />

        {/* Ambient Soft Cyan/Blue Glow in the Center */}
        <div className="w-[440px] h-[320px] bg-sky-200/45 rounded-full blur-[90px] absolute translate-y-28 pointer-events-none" />
      </div>

      {/* ── 2. FLOATING ORBITAL WEB BROWSER ICONS ── */}
      {/* Left Arc Browser Icons */}
      <div className="hidden lg:block absolute left-[12%] top-[38%] -translate-y-1/2 z-10">
        <div className="w-11 h-11 rounded-full bg-white shadow-[0_4px_16px_rgba(0,0,0,0.06),0_1px_3px_rgba(0,0,0,0.04)] border border-slate-100 flex items-center justify-center hover:scale-110 transition-transform p-2">
          <img src="/browser-icons/browser-chrome.png" alt="Google Chrome" className="w-full h-full object-contain select-none pointer-events-none drop-shadow-2xs" />
        </div>
      </div>
      <div className="hidden lg:block absolute left-[8%] top-[56%] -translate-y-1/2 z-10">
        <div className="w-11 h-11 rounded-full bg-white shadow-[0_4px_16px_rgba(0,0,0,0.06),0_1px_3px_rgba(0,0,0,0.04)] border border-slate-100 flex items-center justify-center hover:scale-110 transition-transform p-2">
          <img src="/browser-icons/browser-firefox.png" alt="Mozilla Firefox" className="w-full h-full object-contain select-none pointer-events-none drop-shadow-2xs" />
        </div>
      </div>
      <div className="hidden lg:block absolute left-[17%] top-[66%] -translate-y-1/2 z-10">
        <div className="w-11 h-11 rounded-full bg-white shadow-[0_4px_16px_rgba(0,0,0,0.06),0_1px_3px_rgba(0,0,0,0.04)] border border-slate-100 flex items-center justify-center hover:scale-110 transition-transform p-2">
          <img src="/browser-icons/browser-edge.png" alt="Microsoft Edge" className="w-full h-full object-contain select-none pointer-events-none drop-shadow-2xs" />
        </div>
      </div>
      <div className="hidden lg:block absolute left-[6%] top-[72%] -translate-y-1/2 z-10">
        <div className="w-11 h-11 rounded-full bg-white shadow-[0_4px_16px_rgba(0,0,0,0.06),0_1px_3px_rgba(0,0,0,0.04)] border border-slate-100 flex items-center justify-center hover:scale-110 transition-transform p-2">
          <img src="/browser-icons/browser-brave.png" alt="Brave Browser" className="w-full h-full object-contain select-none pointer-events-none drop-shadow-2xs" />
        </div>
      </div>
      <div className="hidden lg:block absolute left-[18%] top-[82%] -translate-y-1/2 z-10">
        <div className="w-11 h-11 rounded-full bg-white shadow-[0_4px_16px_rgba(0,0,0,0.06),0_1px_3px_rgba(0,0,0,0.04)] border border-slate-100 flex items-center justify-center hover:scale-110 transition-transform p-2">
          <img src="/browser-icons/browser-uc.png" alt="UC Browser" className="w-full h-full object-contain select-none pointer-events-none drop-shadow-2xs" />
        </div>
      </div>

      {/* Right Arc Browser Icons */}
      <div className="hidden lg:block absolute right-[13%] top-[38%] -translate-y-1/2 z-10">
        <div className="w-11 h-11 rounded-full bg-white shadow-[0_4px_16px_rgba(0,0,0,0.06),0_1px_3px_rgba(0,0,0,0.04)] border border-slate-100 flex items-center justify-center hover:scale-110 transition-transform p-2">
          <img src="/browser-icons/browser-safari.png" alt="Apple Safari" className="w-full h-full object-contain select-none pointer-events-none drop-shadow-2xs" />
        </div>
      </div>
      <div className="hidden lg:block absolute right-[9%] top-[56%] -translate-y-1/2 z-10">
        <div className="w-11 h-11 rounded-full bg-white shadow-[0_4px_16px_rgba(0,0,0,0.06),0_1px_3px_rgba(0,0,0,0.04)] border border-slate-100 flex items-center justify-center hover:scale-110 transition-transform p-2">
          <img src="/browser-icons/browser-opera.png" alt="Opera Browser" className="w-full h-full object-contain select-none pointer-events-none drop-shadow-2xs" />
        </div>
      </div>
      <div className="hidden lg:block absolute right-[18%] top-[66%] -translate-y-1/2 z-10">
        <div className="w-11 h-11 rounded-full bg-white shadow-[0_4px_16px_rgba(0,0,0,0.06),0_1px_3px_rgba(0,0,0,0.04)] border border-slate-100 flex items-center justify-center hover:scale-110 transition-transform p-2">
          <img src="/browser-icons/browser-samsung.png" alt="Samsung Internet" className="w-full h-full object-contain select-none pointer-events-none drop-shadow-2xs" />
        </div>
      </div>
      <div className="hidden lg:block absolute right-[6%] top-[74%] -translate-y-1/2 z-10">
        <div className="w-11 h-11 rounded-full bg-white shadow-[0_4px_16px_rgba(0,0,0,0.06),0_1px_3px_rgba(0,0,0,0.04)] border border-slate-100 flex items-center justify-center hover:scale-110 transition-transform p-2">
          <img src="/browser-icons/browser-tor.png" alt="Tor Browser" className="w-full h-full object-contain select-none pointer-events-none drop-shadow-2xs" />
        </div>
      </div>
      <div className="hidden lg:block absolute right-[14%] top-[84%] -translate-y-1/2 z-10">
        <div className="w-11 h-11 rounded-full bg-white shadow-[0_4px_16px_rgba(0,0,0,0.06),0_1px_3px_rgba(0,0,0,0.04)] border border-slate-100 flex items-center justify-center hover:scale-110 transition-transform p-2">
          <img src="/browser-icons/browser-vivaldi.png" alt="Vivaldi Browser" className="w-full h-full object-contain select-none pointer-events-none drop-shadow-2xs" />
        </div>
      </div>

      
      </div>

      {/* ── 3. FLOATING TOP NAVIGATION BAR (Exact Pill Shape from image) ── */}
      <header className="w-full max-w-4xl mx-auto px-4 pt-6 z-30 landing-nav-slide-down">
        <div className="w-full bg-white/95 backdrop-blur-md border border-slate-200/80 rounded-full px-5 py-2.5 shadow-[0_6px_24px_-6px_rgba(15,23,42,0.08)] flex items-center justify-between gap-3">
          
          {/* Brand Name */}
          <div className="flex items-center cursor-pointer select-none" onClick={() => setCenterMode("activity")}>
            <span className="font-extrabold text-base tracking-tight text-slate-900">
              Site
            </span>
          </div>

          {/* Navigation Links */}
          <nav className="hidden md:flex items-center gap-6 text-xs font-semibold text-slate-600">
            {/* Solutions Dropdown Menu */}
            <div className="relative" ref={solutionsRef}>
              <button
                type="button"
                onClick={() => setSolutionsOpen((prev) => !prev)}
                className="flex items-center gap-1 hover:text-slate-950 transition-colors cursor-pointer select-none py-1"
                aria-expanded={solutionsOpen}
              >
                <span>Solutions</span>
                <ChevronDown
                  className={`w-3 h-3 text-slate-400 transition-transform duration-200 ${
                    solutionsOpen ? "rotate-180 text-slate-900" : ""
                  }`}
                />
              </button>

              {solutionsOpen && (
                <div className="absolute top-full left-1/2 -translate-x-1/2 mt-3.5 w-56 sm:w-60 bg-white/95 backdrop-blur-xl border border-slate-200/90 rounded-2xl shadow-[0_16px_36px_-6px_rgba(15,23,42,0.14),0_2px_8px_rgba(15,23,42,0.06)] p-1.5 z-50 animate-in fade-in zoom-in-95 duration-150">
                  <div className="space-y-0.5">
                    {/* Item 1: AI Integrated Sites */}
                    <button
                      type="button"
                      onClick={() => {
                        setSolutionsOpen(false);
                        if (onBrowseTemplates) onBrowseTemplates("all");
                      }}
                      className="w-full px-3 py-2 rounded-xl hover:bg-slate-50 transition-all text-left group cursor-pointer block"
                    >
                      <span className="font-bold text-xs text-slate-800 group-hover:text-blue-600 transition-colors block">
                        AI Integrated Sites
                      </span>
                    </button>

                    {/* Item 2: Business Solutions (Redirects to https://marqwon.com/) */}
                    <a
                      href="https://marqwon.com/"
                      onClick={() => setSolutionsOpen(false)}
                      className="w-full px-3 py-2 rounded-xl hover:bg-slate-50 transition-all text-left group cursor-pointer block"
                    >
                      <span className="font-bold text-xs text-slate-800 group-hover:text-blue-600 transition-colors block">
                        Business Solutions
                      </span>
                    </a>

                    {/* Item 3: Custom Webapplication */}
                    <button
                      type="button"
                      onClick={() => {
                        setSolutionsOpen(false);
                        if (onOpenContact) {
                          onOpenContact("custom-webapp");
                        } else if (typeof window !== "undefined") {
                          window.location.hash = "#custom-webapp";
                        }
                      }}
                      className="w-full px-3 py-2 rounded-xl hover:bg-slate-50 transition-all text-left group cursor-pointer block"
                    >
                      <span className="font-bold text-xs text-slate-800 group-hover:text-blue-600 transition-colors block">
                        Custom Webapplication
                      </span>
                    </button>
                  </div>
                </div>
              )}
            </div>
            
            <button
              type="button"
              onClick={() => setPricingOpen(true)}
              className="hover:text-slate-950 transition-colors cursor-pointer text-xs font-semibold text-slate-600"
            >
              Pricing
            </button>
            <button
              type="button"
              onClick={() => {
                const el = document.getElementById("about");
                if (el) {
                  el.scrollIntoView({ behavior: "smooth" });
                }
              }}
              className="hover:text-slate-950 transition-colors cursor-pointer text-xs font-semibold text-slate-600"
            >
              About
            </button>
          </nav>

          {/* Right Action Buttons */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                if (isGuest) {
                  onOpenAuth("signin");
                } else {
                  setCenterMode(centerMode === "panel" ? "activity" : "panel");
                }
              }}
              className="px-3.5 py-1.5 text-xs font-semibold text-slate-700 hover:text-slate-950 transition-colors cursor-pointer"
            >
              {isGuest ? "Sign in" : currentUser?.name || "Account"}
            </button>
            <button
              type="button"
              onClick={() => {
                if (onOpenContact) {
                  onOpenContact();
                } else if (typeof window !== "undefined") {
                  window.location.hash = "#contact";
                }
              }}
              className="px-4 py-1.5 rounded-full bg-slate-950 hover:bg-slate-800 text-white text-xs font-semibold shadow-xs hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer"
            >
              Contact
            </button>
          </div>
        </div>
      </header>

      {/* ── 4. HERO SECTION (Headline + CTAs) ── */}
      <main className="w-full max-w-4xl mx-auto px-4 pt-10 sm:pt-14 pb-12 flex flex-col items-center text-center z-20">
        
        {/* Hero Title */}
        <h1 className="text-4xl sm:text-6xl md:text-[64px] font-black font-heading tracking-tight text-slate-950 leading-[1.08] max-w-2xl text-center">
          <span className="block animate-in fade-in slide-in-from-bottom-3 duration-500 fill-mode-both">
            One site to
          </span>
          <span className="block mt-1 animate-in fade-in slide-in-from-bottom-4 duration-700 delay-150 fill-mode-both text-slate-950">
            <KineticRotatingWord />
          </span>
        </h1>

        {/* Hero Subtitle with Scroll-Triggered Text Reveal */}
        <ScrollLetterReveal
          as="p"
          text="From small tasks to complex projects, manage everything in one place and keep your team moving forward."
          className="text-xs sm:text-sm md:text-[15px] text-slate-500 max-w-lg mt-3.5 leading-relaxed font-normal text-center"
          mode="words"
          delayMs={90}
        />

        {/* Action Buttons with Scroll-Triggered Reveal */}
        <div className="flex flex-wrap items-center justify-center gap-3 mt-6 mb-10">
          <button
            type="button"
            onClick={() => {
              if (centerMode === "panel") {
                onOpenAuth("signup");
              } else {
                setCenterMode("panel");
              }
            }}
            className="px-6 py-2.5 rounded-full bg-slate-950 hover:bg-slate-800 text-white text-xs sm:text-sm font-semibold shadow-md hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer"
          >
            <ScrollLetterReveal as="span" text="Get started free" mode="words" delayMs={150} />
          </button>
          {/* Start building button that opens the Website Foundation Modal */}
          <button
            type="button"
            onClick={() => setBuildModalOpen(true)}
            aria-haspopup="dialog"
            aria-expanded={buildModalOpen}
            className="px-6 py-2.5 rounded-full bg-white hover:bg-slate-50 text-slate-800 border border-slate-200/90 text-xs sm:text-sm font-semibold shadow-2xs hover:border-slate-300 transition-all cursor-pointer hover:scale-[1.02] active:scale-[0.98]"
          >
            <ScrollLetterReveal as="span" text="Start building : )" mode="words" delayMs={200} />
          </button>
        </div>

        {/* ── 5. CENTERPIECE: STACKED ACTIVITY CARDS (WITH AMBIENT GLOW) ── */}
        <div className="relative w-full max-w-[370px] min-h-[220px] flex flex-col items-center justify-center">
          
          {/* Interactive Switch Pill: Activity Stream vs Login Panel */}
          <div className="mb-3 inline-flex items-center gap-1 p-0.5 rounded-full bg-slate-100/80 border border-slate-200/70 text-[11px] font-semibold text-slate-600 shadow-2xs">
            <button
              type="button"
              onClick={() => setCenterMode("activity")}
              className={`px-3 py-1 rounded-full transition-all cursor-pointer ${
                centerMode === "activity"
                  ? "bg-white text-slate-900 shadow-xs font-bold"
                  : "hover:text-slate-900"
              }`}
            >
              <ScrollLetterReveal as="span" text="Live Team Stream" mode="words" delayMs={240} />
            </button>
            <button
              type="button"
              onClick={() => setCenterMode("panel")}
              className={`px-3 py-1 rounded-full transition-all cursor-pointer ${
                centerMode === "panel"
                  ? "bg-white text-slate-900 shadow-xs font-bold"
                  : "hover:text-slate-900"
              }`}
            >
              <ScrollLetterReveal as="span" text="Login & Portals" mode="words" delayMs={280} />
            </button>
          </div>

          {centerMode === "activity" ? (
            /* ── VIEW A: CONTINUOUS LOOPING VERTICAL CARD ROTATION ── */
            <div className="w-full relative flex flex-col items-center">
              <LiveTeamStreamCards />

              {/* Click to open login panel tip */}
              <button
                type="button"
                onClick={() => setCenterMode("panel")}
                className="mt-4 text-[11px] font-bold text-blue-600 hover:text-blue-800 flex items-center gap-1 cursor-pointer transition-colors"
              >
                <ScrollLetterReveal
                  as="span"
                  text="Switch to Login & Portals Card"
                  mode="words"
                  delayMs={600}
                />
                <ArrowRight className="w-3 h-3" />
              </button>

            </div>
          ) : (
            /* ── VIEW B: THE AUTHENTIC LOGIN & OPERATIONS PANEL (EXACT CLAY CARD) ── */
            <div className="w-[340px] sm:w-[350px] bg-white rounded-3xl p-4 sm:p-5 border border-slate-200/90 shadow-[0_16px_36px_-8px_rgba(15,23,42,0.12),0_4px_12px_rgba(15,23,42,0.06)] animate-in fade-in zoom-in-95 duration-150 z-30">
              
              {/* Header: Avatar, Name, Role */}
              <div className="flex flex-col items-center text-center pb-3 border-b border-slate-100">
                <div
                  className={`clay-avatar w-14 h-14 rounded-full flex items-center justify-center text-lg font-bold mb-2 transition-transform hover:scale-105 shadow-[0_4px_12px_rgba(0,0,0,0.08),inset_1.5px_1.5px_3px_rgba(255,255,255,0.9)] ${
                    isGuest
                      ? "bg-gradient-to-br from-slate-50 via-slate-100 to-slate-200 text-slate-600 border-2 border-white"
                      : "bg-gradient-to-tr from-amber-500 via-amber-600 to-amber-700 text-white border-2 border-white/80"
                  }`}
                >
                  {isGuest ? (
                    <User className="w-6 h-6 text-slate-500 drop-shadow-xs" />
                  ) : (
                    <span className="tracking-tight drop-shadow-xs">
                      {currentUser?.initials || "SA"}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-1.5 justify-center">
                  <h3 className="font-extrabold text-slate-800 text-base tracking-tight truncate max-w-[190px]">
                    {currentUser?.name || (isGuest ? "Guest User" : "Super Admin")}
                  </h3>
                  <span
                    className={`clay-pill text-[10px] font-extrabold uppercase px-2 py-0.5 border shrink-0 rounded-full ${
                      isGuest
                        ? "bg-slate-100 text-slate-700 border-white shadow-xs"
                        : currentUser?.role === "Super Admin"
                        ? "bg-amber-100 text-amber-900 border-amber-200/70"
                        : "bg-indigo-100 text-indigo-900 border-indigo-200/70"
                    }`}
                  >
                    {isGuest
                      ? "Guest"
                      : currentUser?.role === "Super Admin"
                      ? "Root"
                      : currentUser?.role || "User"}
                  </span>
                </div>

                <p className="text-xs text-slate-500 font-medium mt-0.5 truncate max-w-full">
                  {isGuest ? "Browsing in Guest Preview Mode" : currentUser?.email}
                </p>

                {/* Buttons: Green Sign In & Rose Sign Up */}
                {isGuest ? (
                  <div className="mt-3 w-full">
                    <div className="grid grid-cols-2 gap-2 w-full">
                      <button
                        type="button"
                        onClick={() => onOpenAuth("signin")}
                        className="clay-btn-emerald py-2 px-3 text-xs font-extrabold rounded-xl flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
                      >
                        <KeyRound className="w-3.5 h-3.5 shrink-0" />
                        <span>Sign In</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onOpenAuth("signup")}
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
                      href="#store-user"
                      className="clay-card-interactive flex-1 py-1.5 px-3 text-xs font-bold text-cyan-800 bg-cyan-50/80 hover:bg-cyan-100 border border-cyan-200/70 rounded-xl flex items-center justify-center gap-1.5 transition-all whitespace-nowrap"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-cyan-600 shrink-0" />
                      <span>User Portal</span>
                    </a>
                    {isSuperAdmin(currentUser) && (
                      <a
                        href={getPortalUrl("superadmin")}
                        className="clay-card-interactive flex-1 py-1.5 px-3 text-xs font-bold text-amber-900 bg-amber-50/80 hover:bg-amber-100 border border-amber-200/70 rounded-xl flex items-center justify-center gap-1.5 transition-all whitespace-nowrap"
                      >
                        <ShieldCheck className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                        <span>Super Admin</span>
                      </a>
                    )}
                  </div>
                )}
              </div>

              {/* List Items */}
              <div className="py-2 space-y-1.5 text-left">
                <a
                  href="#account"
                  onClick={() => setCenterMode("activity")}
                  className="clay-list-item flex items-center justify-between p-2 rounded-xl group cursor-pointer"
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <span className="w-7 h-7 rounded-lg bg-lime-100 border border-lime-300/60 flex items-center justify-center text-slate-950 shrink-0">
                      <User className="w-3.5 h-3.5" />
                    </span>
                    <span className="text-xs font-bold text-slate-800 group-hover:text-slate-950 transition-colors truncate">
                      My Account & Profile
                    </span>
                  </span>
                  <span className="clay-pill text-[10px] font-bold px-2 py-0.5 bg-blue-100 text-blue-700 border border-blue-200 rounded-full shrink-0 whitespace-nowrap ml-2">
                    Account
                  </span>
                </a>

                {/* Action button */}
                {isGuest ? (
                  <button
                    type="button"
                    onClick={() => onOpenAuth("signup")}
                    className="clay-list-item w-full flex items-center gap-2.5 p-2 rounded-xl group cursor-pointer text-left hover:border-rose-200 hover:bg-rose-50/30"
                  >
                    <span className="w-7 h-7 rounded-lg bg-rose-50 border border-rose-200/60 flex items-center justify-center text-rose-500 shrink-0 shadow-[inset_1.5px_1.5px_2.5px_rgba(255,255,255,0.95)]">
                      <UserCheck className="w-3.5 h-3.5" />
                    </span>
                    <span className="text-xs font-bold text-rose-600 group-hover:text-rose-700 transition-colors truncate">
                      Create Free Account (Sign Up)
                    </span>
                  </button>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={onSwitchToGuest}
                      className="clay-list-item w-full flex items-center gap-2.5 p-2 rounded-xl group cursor-pointer text-left"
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
                      onClick={onSignOut}
                      className="clay-list-item w-full flex items-center gap-2.5 p-2 rounded-xl group cursor-pointer text-left hover:border-red-200 hover:bg-red-50/30"
                    >
                      <span className="w-7 h-7 rounded-lg bg-red-50 border border-red-200/60 flex items-center justify-center text-red-500 shrink-0 shadow-[inset_1.5px_1.5px_2px_rgba(255,255,255,0.95)]">
                        <LogOut className="w-3.5 h-3.5" />
                      </span>
                      <span className="text-xs font-bold text-red-600 transition-colors truncate">
                        Sign out
                      </span>
                    </button>
                  </>
                )}
              </div>

              {/* Footer */}
              <div className="pt-2 border-t border-slate-100 flex items-center justify-center gap-2 text-[11px] text-slate-400 font-medium whitespace-nowrap">
                <a
                  href="#privacy"
                  onClick={(e) => {
                    e.preventDefault();
                    if (showToast) showToast("Privacy policy & security terms.");
                  }}
                  className="hover:text-slate-600 transition-colors"
                >
                  Privacy Policy
                </a>
                <span>•</span>
                <a
                  href="#terms"
                  onClick={(e) => {
                    e.preventDefault();
                    if (showToast) showToast("Terms of service & agreements.");
                  }}
                  className="hover:text-slate-600 transition-colors"
                >
                  Terms of Service
                </a>
              </div>
            </div>
          )}

        </div>

      </main>

      {/* ── 6. SOCIAL PROOF / CATEGORY SHOWCASE ── */}
      <div className="w-full max-w-5xl mx-auto px-4 pb-10 pt-4 z-20 flex flex-col items-center">
        <p className="text-[11px] sm:text-xs font-medium text-slate-400 tracking-wide mb-6 text-center cursor-default hover:text-slate-700 transition-colors">
          Created by MarqWon.co
        </p>

        {/* Category Showcase Row (Kept static/clean as requested) */}
        <div className="w-full flex flex-wrap items-center justify-center gap-x-6 sm:gap-x-8 md:gap-x-10 gap-y-3 opacity-70 hover:opacity-100 transition-opacity duration-300">
          {CATEGORY_TAGS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onBrowseTemplates && onBrowseTemplates(item.id)}
              className="font-bold text-xs sm:text-sm tracking-tight text-slate-700 hover:text-blue-600 transition-all duration-200 cursor-pointer hover:scale-105 active:scale-95"
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* ── 7. ABOUT SECTION (Updated with App Features & Custom Team Image) ── */}
      <section
        id="about"
        className="w-full max-w-5xl mx-auto px-4 py-16 sm:py-24 z-20 flex flex-col items-center scroll-mt-10"
      >
        {/* Main Unified Card: Dawn/Sunset Gradient Left + User's Team Collaboration Image Right */}
        <div className="w-full rounded-3xl overflow-hidden border border-slate-200/90 shadow-[0_20px_50px_rgba(15,23,42,0.07)] bg-[radial-gradient(ellipse_at_top_left,#dfe7fd_0%,#fcf8f3_45%,#fee3c8_100%)] flex flex-col md:flex-row items-stretch relative">
          
          {/* Left Column: App Features & Platform Substance */}
          <div className="w-full md:w-[54%] lg:w-[55%] p-6 sm:p-10 lg:p-12 flex flex-col justify-center z-10">
            <ScrollLetterReveal
              as="h2"
              text="Why Choose MarqWon?"
              className="text-2xl sm:text-3xl lg:text-[38px] font-bold text-slate-900 tracking-tight mb-6 sm:mb-8"
              mode="words"
            />

            <div className="space-y-4 sm:space-y-5">
              <div className="space-y-1">
                <span className="text-sm sm:text-base font-bold text-slate-950 block">
                  Visual Block Canvas Studio:
                </span>
                <p className="text-xs sm:text-sm text-slate-700 leading-relaxed font-normal">
                  Domain-engineered page builder for dining, bridal luxury, and retail stores with live responsive viewports and drag-and-drop precision.
                </p>
              </div>

              <div className="space-y-1">
                <span className="text-sm sm:text-base font-bold text-slate-950 block">
                  Creative Poster &amp; Flyer Engine:
                </span>
                <p className="text-xs sm:text-sm text-slate-700 leading-relaxed font-normal">
                  Built-in vector marketing studio featuring curated festival stickers, commercial assets, and 300 DPI print-ready exports.
                </p>
              </div>

              <div className="space-y-1">
                <span className="text-sm sm:text-base font-bold text-slate-950 block">
                  Multi-Tenant Admin Operations:
                </span>
                <p className="text-xs sm:text-sm text-slate-700 leading-relaxed font-normal">
                  Centralized store management with real-time order tracking, dynamic menu pricing, customer portals, and storage quota governance.
                </p>
              </div>

              <div className="space-y-1">
                <span className="text-sm sm:text-base font-bold text-slate-950 block">
                  Developer Command Center:
                </span>
                <p className="text-xs sm:text-sm text-slate-700 leading-relaxed font-normal">
                  Instant incident ticket dispatching, DNS verification matrix, and live telemetry audits linking directly to the Developer Console.
                </p>
              </div>
            </div>
          </div>

          {/* Right Column: Scaled-Down & Framed Team Collaboration Photo */}
          <div className="w-full md:w-[46%] lg:w-[45%] flex items-center justify-center p-6 sm:p-8 lg:p-10 relative">
            <div className="w-full max-w-sm sm:max-w-md rounded-2xl overflow-hidden shadow-lg border border-white/80 bg-white/30 backdrop-blur-xs group hover:shadow-xl transition-all duration-300">
              <img
                src="/about-team.jpg"
                alt="MarqWon team collaborating on platform features"
                width="480"
                height="320"
                style={{ aspectRatio: "3 / 2" }}
                className="w-full h-auto object-contain select-none pointer-events-none group-hover:scale-[1.02] transition-transform duration-500"
                loading="lazy"
              />
            </div>
          </div>
        </div>

      </section>

      {/* ── 8. FOOTER WITH SOCIAL MEDIA ICONS (Unlinked placeholders) ── */}
      <footer className="w-full max-w-5xl mx-auto px-4 pb-12 pt-8 z-20 border-t border-slate-200/80 flex flex-col sm:flex-row items-center justify-between gap-6">
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-2 text-center sm:text-left">
          <span className="font-extrabold text-sm tracking-tight text-slate-900">
            Site
          </span>
          <span className="hidden sm:inline text-slate-300">•</span>
          <ScrollLetterReveal
            as="p"
            text="© 2026 MarqWon. All rights reserved."
            className="text-xs text-slate-400 font-medium"
            mode="words"
          />
        </div>

        {/* Social Media Icons Row (Static / unlinked as requested: "those icon should not have any lik we will work on it later") */}
        <div className="flex items-center gap-2.5">
          {SOCIAL_LINKS.map((item) => {
            const IconComp = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                title={item.label}
                aria-label={item.label}
                onClick={(e) => {
                  e.preventDefault();
                }}
                className="w-9 h-9 rounded-full bg-white hover:bg-slate-100 text-slate-500 hover:text-slate-900 border border-slate-200/80 shadow-2xs flex items-center justify-center transition-all duration-150 hover:scale-110 active:scale-95 cursor-pointer"
              >
                <IconComp className="w-4 h-4" />
              </button>
            );
          })}
        </div>
      </footer>

      {/* 3D Pricing Modal Popup from Readme Specification */}
      <PricingModal
        isOpen={pricingOpen}
        onClose={() => setPricingOpen(false)}
        onSelectPlan={() => {
          if (onBrowseTemplates) {
            onBrowseTemplates("all");
          } else if (typeof window !== "undefined") {
            window.location.hash = "#templates";
          }
        }}
      />

      {/* Website Foundation Selection Modal with Sign Up & Sign In Gate */}
      <WebsiteFoundationModal
        isOpen={buildModalOpen}
        currentUser={currentUser}
        onClose={() => setBuildModalOpen(false)}
        onSelectType={(type, authUser) => {
          setBuildModalOpen(false);
          if (onBrowseTemplates) {
            onBrowseTemplates(type);
          } else if (typeof window !== "undefined") {
            window.location.hash = "#templates";
          }
        }}
        onStartBlank={(authUser) => {
          setBuildModalOpen(false);
          if (onOpenBlankEditor) {
            onOpenBlankEditor();
          }
        }}
        onViewAll={(authUser) => {
          setBuildModalOpen(false);
          if (onBrowseTemplates) {
            onBrowseTemplates("all");
          } else if (typeof window !== "undefined") {
            window.location.hash = "#templates";
          }
        }}
      />

    </div>
  );
}
