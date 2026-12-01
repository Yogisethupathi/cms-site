import React, { useState, useEffect, useContext } from "react";
import {
  Utensils,
  MapPin,
  Clock,
  Phone,
  PhoneCall,
  Star,
  Award,
  ChevronDown,
  ShoppingBag,
  ExternalLink,
  Plus,
  Minus,
  CheckCircle2,
  Play,
  Radio,
  Music,
  Share2,
  Calendar,
  Sparkles,
  ArrowRight,
  Menu as MenuIcon,
  X,
  MessageCircle,
  Video
} from "lucide-react";
import { PromptContext } from "../Editor.jsx";
import {
  addToCart,
  updateCartQty,
  getCartItems,
  subscribeCart
} from "../utils/cartStore.js";
import ToolkitText from "./ToolkitText.jsx";
import ToolkitImage, { AddPictureCard } from "./ToolkitImage.jsx";

/* ───────────────────────── Brand Constants & Assets ───────────────────────── */
export const DARYAGANJ_COLORS = {
  primary: "#700D21",       // Signature deep royal burgundy / maroon
  primaryDark: "#520917",
  primaryLight: "#8c122c",
  gold: "#FFC772",          // Signature heritage golden accent
  goldDark: "#d49b45",
  goldLight: "#ffe2a8",
  bgCream: "#FDFBF7",       // Authentic warm ivory / parchment page background
  bgPaper: "#FAF5EE",
  textDark: "#1F2428",
  textMuted: "#6B7B8F",
};

export const DARYAGANJ_ASSETS = {
  logo: "https://d2m5rxz3z4zz6w.cloudfront.net/daryaganj/uploads/3e6d58b0-f135-432b-a800-8bc919063cc4.webp",
  roundedLogo: "https://www.daryaganj.com/daryaganj-assets/images/rounded-logo.png",
  goldenDivider: "https://www.daryaganj.com/daryaganj-assets/images/golden-divider-image.png",
  leftDesign: "https://www.daryaganj.com/daryaganj-assets/images/left-design.png",
  rightDesign: "https://www.daryaganj.com/daryaganj-assets/images/right-design.png",
  tvFrame: "https://www.daryaganj.com/daryaganj-assets/images/tv-image.png",
  restroFacade: "https://www.daryaganj.com/daryaganj-assets/images/restro-image.jpg",
  winningImage: "https://www.daryaganj.com/daryaganj-assets/images/winning-image.png",
  kljAndMokha: "https://www.daryaganj.com/daryaganj-assets/images/klj-and-mokha.png",
  dishButterChicken: "https://www.daryaganj.com/daryaganj-assets/iconic-dishes/image-1.jpg",
  dishDalMakhani: "https://www.daryaganj.com/daryaganj-assets/iconic-dishes/image-2.jpg",
  dishTandooriChicken: "https://www.daryaganj.com/daryaganj-assets/iconic-dishes/image-3.jpg",
  dishChickenPakora: "https://www.daryaganj.com/daryaganj-assets/iconic-dishes/image-4.jpg",
  menuDineIn: "https://www.daryaganj.com/daryaganj-assets/menu-list/menu-image-1.jpeg",
  menuDelivery: "https://www.daryaganj.com/daryaganj-assets/menu-list/menu-image-2.jpg",
  menuBeverage: "https://www.daryaganj.com/daryaganj-assets/menu-list/menu-image-3.jpg",
  googleLogo: "https://www.daryaganj.com/daryaganj-assets/images/google-logo.png",
  zomatoLogo: "https://www.daryaganj.com/daryaganj-assets/images/Zomato-Logo.png",
  radioImage: "https://www.daryaganj.com/daryaganj-assets/images/radio-image.png",
  sensesBanner: "https://www.daryaganj.com/daryaganj-assets/images/senses-image.jpeg",
};

export const DARYAGANJ_NAV = [
  "HOME",
  "ABOUT US",
  "MEDIA",
  "MENU",
  "CONTACT US",
  "EXPANSION",
  "CAREERS",
  "BLOGS",
  "OUR LOCATIONS",
];

// Reusable ornamental golden divider matching daryaganj.com
export function GoldenDivider({ className = "my-6 sm:my-8" }) {
  const [imgError, setImgError] = useState(false);

  return (
    <div className={`w-full max-w-5xl mx-auto px-4 flex items-center justify-center ${className}`}>
      {!imgError ? (
        <img
          src={DARYAGANJ_ASSETS.goldenDivider}
          alt="Daryaganj Divider"
          className="w-full max-w-4xl h-auto max-h-12 object-contain"
          onError={() => setImgError(true)}
        />
      ) : (
        <div className="w-full flex items-center justify-center gap-3">
          <div className="flex-1 h-[1.5px] bg-gradient-to-r from-transparent via-[#FFC772]/80 to-[#700D21]/60" />
          <div className="flex items-center gap-1.5 text-[#FFC772] px-2 select-none">
            <span className="text-xs">✦</span>
            <span className="text-base font-serif">❖</span>
            <span className="text-xs">✦</span>
          </div>
          <div className="flex-1 h-[1.5px] bg-gradient-to-l from-transparent via-[#FFC772]/80 to-[#700D21]/60" />
        </div>
      )}
    </div>
  );
}

// Left & right filigree header ornament matching daryaganj.com
export function SectionTitleFiligree({ children, className = "" }) {
  const [leftErr, setLeftErr] = useState(false);
  const [rightErr, setRightErr] = useState(false);

  return (
    <div className={`flex items-center justify-center gap-2 sm:gap-4 ${className}`}>
      {!leftErr ? (
        <img
          src={DARYAGANJ_ASSETS.leftDesign}
          alt=""
          className="w-auto h-6 sm:h-7 hidden sm:inline-block object-contain"
          onError={() => setLeftErr(true)}
        />
      ) : (
        <span className="hidden sm:inline-block text-[#FFC772] text-xl select-none">❧</span>
      )}
      {children}
      {!rightErr ? (
        <img
          src={DARYAGANJ_ASSETS.rightDesign}
          alt=""
          className="w-auto h-6 sm:h-7 hidden sm:inline-block object-contain"
          onError={() => setRightErr(true)}
        />
      ) : (
        <span className="hidden sm:inline-block text-[#FFC772] text-xl select-none scale-x-[-1]">❧</span>
      )}
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────────────────────
 * 1. DARYAGANJ SITE HEADER & NAVBAR (Exact replica of daryaganj.com)
 * ───────────────────────────────────────────────────────────────────────────── */
export function DaryaganjSiteHeader({
  siteName = "Daryaganj",
  pages = [],
  currentPageId,
  onSelectPage,
  cartCount = 0,
  onOpenCart,
  previewMode = false,
  headerData = {},
  onUpdateHeader,
}) {
  const [selectedId, setSelectedId] = useState(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeLocationsDropdown, setActiveLocationsDropdown] = useState(false);
  const [activeAboutDropdown, setActiveAboutDropdown] = useState(false);
  const [logoImgErr, setLogoImgErr] = useState(false);

  const updateField = (field, value) => {
    onUpdateHeader?.({ ...(headerData || {}), [field]: value });
  };

  const navItems = pages.length > 0
    ? pages.map((p) => ({ id: p.id, label: p.name.toUpperCase() }))
    : DARYAGANJ_NAV.map((n) => ({ id: n, label: n }));

  const LOCATIONS_LIST = [
    { city: "Delhi", count: 5 },
    { city: "Gurugram", count: 3 },
    { city: "Noida", count: 2 },
    { city: "Ludhiana", count: 1 },
    { city: "Bangkok", count: 1 },
    { city: "Mohali", count: 1 },
  ];

  return (
    <header
      id="daryaganj-site-header"
      data-no-white-override="true"
      className="w-full bg-[#FDFBF7] text-[#1F2428] relative border-b border-gray-200 font-sans"
      style={{ backgroundColor: "#FDFBF7", color: "#1F2428" }}
    >
      {/* Top Center Sleek Compact Logo Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-8 py-1.5 sm:py-2 flex items-center justify-between md:flex-col md:gap-1">
        <div className="flex flex-col items-center justify-center text-center cursor-pointer group mx-auto">
          {(!headerData.customLogoText && !headerData.hideLogo && headerData?.logo !== "") ? (
            <div className="flex items-center justify-center">
              <ToolkitImage
                src={headerData?.logo !== undefined ? headerData.logo : DARYAGANJ_ASSETS.logo}
                alt="Daryaganj Restaurant Logo"
                label="Header Logo"
                className="h-9 sm:h-11 md:h-12 w-auto object-contain mix-blend-darken hover:opacity-95 transition-opacity"
                previewMode={previewMode}
                onImageChange={(newImg) =>
                  onUpdateHeader?.({
                    ...(headerData || {}),
                    logo: newImg,
                    hideLogo: !newImg,
                    customLogoText: !newImg,
                  })
                }
                onRemove={() =>
                  onUpdateHeader?.({
                    ...(headerData || {}),
                    logo: "",
                    hideLogo: true,
                    customLogoText: true,
                  })
                }
              />
            </div>
          ) : (
            /* Editable Brand Toolkit text fallback when custom text mode is active */
            <div className="flex items-center justify-center gap-1.5 py-0.5">
              <span className="text-xs text-[#700D21] select-none">✦</span>
              <div className="flex flex-col items-center">
                <ToolkitText
                  id="dg-header-brand"
                  selectedId={selectedId}
                  setSelectedId={setSelectedId}
                  previewMode={previewMode}
                  value={headerData.brandTitle || "DARYAGANJ"}
                  onChange={(val) => updateField("brandTitle", val)}
                  tag="h1"
                  className="text-lg sm:text-2xl font-black tracking-[0.2em] font-serif uppercase leading-none"
                  style={{ color: "#700D21" }}
                />
                <ToolkitText
                  id="dg-header-subtitle"
                  selectedId={selectedId}
                  setSelectedId={setSelectedId}
                  previewMode={previewMode}
                  value={headerData.brandSub || "BY THE INVENTORS OF BUTTER CHICKEN & DAL MAKHANI"}
                  onChange={(val) => updateField("brandSub", val)}
                  tag="span"
                  className="text-[7.5px] sm:text-[9px] font-bold tracking-[0.22em] mt-0.5 uppercase"
                  style={{ color: "#700D21" }}
                />
              </div>
              <span className="text-xs text-[#700D21] select-none">✦</span>
              {!previewMode && (
                <button
                  type="button"
                  onClick={() =>
                    onUpdateHeader?.({
                      ...(headerData || {}),
                      hideLogo: false,
                      customLogoText: false,
                      logo: DARYAGANJ_ASSETS.logo,
                    })
                  }
                  className="ml-2 text-[10px] text-amber-700/70 hover:text-[#700D21] underline cursor-pointer"
                  title="Switch to image logo"
                >
                  [add logo]
                </button>
              )}
            </div>
          )}
        </div>

        {/* Mobile Action Controls */}
        <div className="flex items-center gap-2 md:hidden">
          <button
            type="button"
            onClick={() => onOpenCart?.()}
            className="p-1.5 text-[#700D21] hover:bg-[#700D21]/10 rounded-full relative cursor-pointer"
            aria-label="Tasting Cart"
          >
            <ShoppingBag className="w-4 h-4 text-[#700D21]" />
            {cartCount > 0 && (
              <span className="absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full bg-[#700D21] text-white text-[9px] font-bold flex items-center justify-center">
                {cartCount}
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-1.5 text-[#700D21] hover:bg-black/5 rounded-lg cursor-pointer"
            aria-label="Toggle Navigation"
          >
            {mobileMenuOpen ? <X className="w-5 h-5 text-[#700D21]" /> : <MenuIcon className="w-5 h-5 text-[#700D21]" />}
          </button>
        </div>
      </div>

      {/* Dashed Border Top & Bottom Navigation Bar (Slim & Elegant) */}
      <div className="w-full border-t border-b border-dashed border-gray-400 hidden md:block bg-[#FDFBF7]">
        <div className="max-w-7xl mx-auto px-6 py-1 sm:py-1.5 flex items-center justify-between">
          {/* Navigation Links */}
          <nav className="flex items-center gap-3 lg:gap-5 text-xs lg:text-[12.5px] font-bold tracking-tight min-w-0 overflow-x-auto no-scrollbar py-0.5">
            {navItems.map((item, idx) => {
              const isLocations = item.label === "OUR LOCATIONS";
              const isAbout = item.label === "ABOUT US";
              const isMedia = item.label === "MEDIA";

              return (
                <div key={idx} className="relative group shrink-0 whitespace-nowrap">
                  <button
                    type="button"
                    onClick={() => {
                      if (isLocations) {
                        setActiveLocationsDropdown(!activeLocationsDropdown);
                        return;
                      }
                      if (isAbout) {
                        setActiveAboutDropdown(!activeAboutDropdown);
                        return;
                      }
                      if (onSelectPage) onSelectPage(item.id);
                    }}
                    className={`flex items-center gap-1 py-1 transition-colors uppercase cursor-pointer ${
                      idx === 0
                        ? "font-black border-b-2 border-[#700D21]"
                        : "font-semibold hover:border-b-2 hover:border-[#700D21]/60"
                    }`}
                    style={{ color: "#700D21" }}
                  >
                    {isMedia && <span className="text-[9px] mr-0.5">▼</span>}
                    <ToolkitText
                      id={`dg-nav-${idx}`}
                      selectedId={selectedId}
                      setSelectedId={setSelectedId}
                      previewMode={previewMode}
                      value={headerData[`nav_${idx}`] || item.label}
                      onChange={(val) => updateField(`nav_${idx}`, val)}
                      tag="span"
                      style={{ color: "#700D21" }}
                    />
                    {(isLocations || isAbout) && <ChevronDown className="w-3 h-3 text-[#700D21]" />}
                  </button>

                  {/* Dropdown for Locations */}
                  {isLocations && (
                    <div className="absolute top-full left-0 mt-1 w-52 bg-white border border-[#FFC772]/80 shadow-2xl rounded-xl p-2 z-50 opacity-0 pointer-events-none group-hover:opacity-100 group-hover:pointer-events-auto transition-all">
                      <div className="text-[10px] font-bold text-gray-500 uppercase px-3 py-1 border-b border-gray-100">
                        Our Outlets
                      </div>
                      {LOCATIONS_LIST.map((loc, lIdx) => (
                        <div
                          key={lIdx}
                          onClick={() => {
                            const el = document.getElementById("daryaganj-outlets-section");
                            if (el) el.scrollIntoView({ behavior: "smooth" });
                          }}
                          className="flex items-center justify-between px-3 py-1.5 text-xs text-gray-800 hover:bg-[#700D21]/10 hover:text-[#700D21] rounded-lg cursor-pointer"
                        >
                          <span className="font-semibold text-gray-800">{loc.city}</span>
                          <span className="text-[10px] text-gray-500 font-mono">{loc.count} locations</span>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Dropdown for About */}
                  {isAbout && (
                    <div className="absolute top-full left-0 mt-1 w-48 bg-white border border-[#FFC772]/80 shadow-2xl rounded-xl p-2 z-50 opacity-0 pointer-events-none group-hover:opacity-100 group-hover:pointer-events-auto transition-all">
                      <div
                        onClick={() => {
                          const el = document.getElementById("daryaganj-hero-about");
                          if (el) el.scrollIntoView({ behavior: "smooth" });
                        }}
                        className="px-3 py-1.5 text-xs text-gray-800 hover:bg-[#700D21]/10 hover:text-[#700D21] rounded-lg cursor-pointer font-medium"
                      >
                        About Daryaganj
                      </div>
                      <div
                        onClick={() => {
                          const el = document.getElementById("daryaganj-founder-section");
                          if (el) el.scrollIntoView({ behavior: "smooth" });
                        }}
                        className="px-3 py-1.5 text-xs text-gray-800 hover:bg-[#700D21]/10 hover:text-[#700D21] rounded-lg cursor-pointer font-medium"
                      >
                        Our Legacy 1947
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </nav>

          {/* Action Buttons: ORDER NOW & BOOK A TABLE (Compact & Sleek) */}
          <div className="flex items-center gap-2 sm:gap-2.5">
            <button
              type="button"
              onClick={() => {
                const el = document.getElementById("daryaganj-dishes-section") || document.getElementById("daryaganj-menu-section");
                if (el) el.scrollIntoView({ behavior: "smooth" });
              }}
              className="inline-flex items-center justify-center whitespace-nowrap border border-[#FFC772] bg-[#700D21] hover:bg-[#520917] active:scale-95 text-white py-1 px-3 sm:px-3.5 font-bold text-[11px] sm:text-xs tracking-wider shadow-xs transition-all cursor-pointer rounded-none"
              style={{ backgroundColor: "#700D21", borderColor: "#FFC772", color: "#ffffff" }}
            >
              <ToolkitText
                id="dg-btn-order"
                selectedId={selectedId}
                setSelectedId={setSelectedId}
                previewMode={previewMode}
                value={headerData.orderBtnText || "ORDER NOW"}
                onChange={(val) => updateField("orderBtnText", val)}
                tag="span"
                style={{ color: "#ffffff" }}
              />
            </button>

            <button
              type="button"
              onClick={() => {
                const el = document.getElementById("daryaganj-outlets-section") || document.getElementById("daryaganj-hero-about");
                if (el) el.scrollIntoView({ behavior: "smooth" });
              }}
              className="inline-flex items-center justify-center whitespace-nowrap border border-[#FFC772] bg-[#700D21] hover:bg-[#520917] active:scale-95 text-white py-1 px-3 sm:px-3.5 font-bold text-[11px] sm:text-xs tracking-wider shadow-xs transition-all cursor-pointer rounded-none"
              style={{ backgroundColor: "#700D21", borderColor: "#FFC772", color: "#ffffff" }}
            >
              <ToolkitText
                id="dg-btn-book"
                selectedId={selectedId}
                setSelectedId={setSelectedId}
                previewMode={previewMode}
                value={headerData.bookBtnText || "BOOK A TABLE"}
                onChange={(val) => updateField("bookBtnText", val)}
                tag="span"
                style={{ color: "#ffffff" }}
              />
            </button>

            {/* Tasting Cart Button */}
            <button
              type="button"
              onClick={() => onOpenCart?.()}
              className="p-1 sm:p-1.5 text-[#700D21] hover:bg-[#700D21]/10 rounded-full relative cursor-pointer ml-0.5"
              title="View Cart"
            >
              <ShoppingBag className="w-4 h-4 text-[#700D21]" />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full bg-[#700D21] text-white text-[9px] font-bold flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Nav Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-b border-gray-300 bg-[#FDFBF7] px-6 py-4 space-y-3">
          <div className="grid grid-cols-2 gap-2 pb-3 border-b border-gray-200">
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                const el = document.getElementById("daryaganj-dishes-section");
                if (el) el.scrollIntoView({ behavior: "smooth" });
              }}
              className="w-full border-2 border-[#FFC772] bg-[#700D21] text-white py-2 font-bold text-xs uppercase"
            >
              ORDER NOW
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                const el = document.getElementById("daryaganj-outlets-section");
                if (el) el.scrollIntoView({ behavior: "smooth" });
              }}
              className="w-full border-2 border-[#FFC772] bg-[#700D21] text-white py-2 font-bold text-xs uppercase"
            >
              BOOK A TABLE
            </button>
          </div>
          <div className="flex flex-col space-y-2">
            {navItems.map((item, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  if (onSelectPage) onSelectPage(item.id);
                }}
                className="text-left text-sm font-bold text-[#700D21] py-1.5 hover:text-[#520917] uppercase"
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </header>
  );
}

/* Helper functions for video URL parsing (YouTube, Vimeo, or direct MP4/WebM) */
function formatVideoEmbedUrl(url, autoplay = true) {
  if (!url) return "https://www.youtube.com/embed/fiDtuMNvQ3w?autoplay=1";
  const trimmed = url.trim();

  // YouTube watch, youtu.be, or embed
  const ytMatch = trimmed.match(/(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/i);
  if (ytMatch && ytMatch[1]) {
    return `https://www.youtube.com/embed/${ytMatch[1]}${autoplay ? "?autoplay=1" : ""}`;
  }

  const shortsMatch = trimmed.match(/youtube\.com\/shorts\/([^"&?\/\s]{11})/i);
  if (shortsMatch && shortsMatch[1]) {
    return `https://www.youtube.com/embed/${shortsMatch[1]}${autoplay ? "?autoplay=1" : ""}`;
  }

  if (trimmed.includes("youtube.com/embed/")) {
    if (autoplay && !trimmed.includes("autoplay=")) {
      return trimmed.includes("?") ? `${trimmed}&autoplay=1` : `${trimmed}?autoplay=1`;
    }
    return trimmed;
  }

  // Vimeo
  const vimeoMatch = trimmed.match(/vimeo\.com\/(?:channels\/(?:\w+\/)?|groups\/([^\/]*)\/videos\/|album\/(\d+)\/video\/|)(\d+)/i);
  if (vimeoMatch && vimeoMatch[3]) {
    return `https://player.vimeo.com/video/${vimeoMatch[3]}${autoplay ? "?autoplay=1" : ""}`;
  }

  return trimmed;
}

function checkIsDirectVideo(url) {
  if (!url) return false;
  const clean = url.split("?")[0].toLowerCase();
  return clean.endsWith(".mp4") || clean.endsWith(".webm") || clean.endsWith(".ogg") || clean.endsWith(".mov");
}

/* ─────────────────────────────────────────────────────────────────────────────
 * 2. BLOCK: By The Inventors Headline & "ABOUT DARYAGANJ RESTAURANT"
 *    (Exact replica of Reference Image 2 & daryaganj.com)
 * ───────────────────────────────────────────────────────────────────────────── */
export function DaryaganjHeroAboutBlock({ block = {}, onUpdate, previewMode }) {
  const [selectedId, setSelectedId] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const requestPrompt = useContext(PromptContext);

  const updateField = (field, value) => {
    onUpdate?.({ ...(block || {}), [field]: value });
  };

  const rawVideoUrl = block.videoUrl || block["dg-video-url"] || "https://www.youtube.com/watch?v=fiDtuMNvQ3w";
  const isDirect = checkIsDirectVideo(rawVideoUrl);
  const embedUrl = formatVideoEmbedUrl(rawVideoUrl, true);

  const handleEditVideoUrl = async () => {
    const promptMsg = "Enter YouTube or Video Link (e.g. https://www.youtube.com/watch?v=... or direct .mp4 URL):";
    let nextUrl;
    if (requestPrompt) {
      nextUrl = await requestPrompt(promptMsg, rawVideoUrl);
    } else {
      nextUrl = window.prompt(promptMsg, rawVideoUrl);
    }
    if (nextUrl !== null && nextUrl !== undefined) {
      const trimmed = nextUrl.trim();
      if (trimmed) {
        updateField("videoUrl", trimmed);
        updateField("dg-video-url", trimmed);
      }
    }
  };

  return (
    <section
      id="daryaganj-hero-about"
      data-block-type="daryaganj-hero-about"
      data-no-white-override="true"
      className="w-full bg-[#FDFBF7] text-[#1F2428] pt-6 sm:pt-10 pb-12 sm:pb-16 px-4 sm:px-8 border-b border-amber-900/10 font-sans relative"
      style={{ backgroundColor: "#FDFBF7", color: "#1F2428" }}
    >
      <div className="max-w-6xl mx-auto">
        {/* Main Grand Headline matching Reference Image 2 */}
        <div className="text-center max-w-4xl mx-auto mb-3">
          <ToolkitText
            id="dg-hero-head"
            selectedId={selectedId}
            setSelectedId={setSelectedId}
            previewMode={previewMode}
            value={block["dg-hero-head"] || "By The Inventors Of Butter Chicken & Dal Makhani"}
            onChange={(val) => updateField("dg-hero-head", val)}
            tag="h1"
            className="text-2xl sm:text-4xl md:text-[42px] lg:text-[46px] font-black font-serif tracking-tight leading-tight block"
            style={{ color: "#700D21" }}
          />
        </div>

        {/* Golden Divider matching Reference Image 2 */}
        <GoldenDivider className="my-4 sm:my-5" />

        {/* Section Title with filigree matching Reference Image 2 */}
        <div className="text-center my-4 sm:my-6">
          <SectionTitleFiligree>
            <ToolkitText
              id="dg-about-title"
              selectedId={selectedId}
              setSelectedId={setSelectedId}
              previewMode={previewMode}
              value={block["dg-about-title"] || "ABOUT DARYAGANJ RESTAURANT"}
              onChange={(val) => updateField("dg-about-title", val)}
              tag="h2"
              className="text-xl sm:text-3xl md:text-[34px] font-black font-serif tracking-wider uppercase block"
              style={{ color: "#700D21" }}
            />
          </SectionTitleFiligree>
        </div>

        {/* Dual Media Showcase: Vintage TV Player (left) + Restaurant Storefront (right) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-10 items-center mt-6 sm:mt-8 max-w-5xl mx-auto">
          {/* Left: Authentic Vintage 1947 TV Player */}
          <div className="relative flex items-center justify-center">
            <div className="relative w-full max-w-md aspect-[4/3] flex items-center justify-center">
              {/* Inner video iframe or Shark Tank pitch thumbnail */}
              <div className="absolute inset-y-[14%] inset-x-[11%] rounded-xl overflow-hidden bg-black z-10 shadow-inner flex items-center justify-center">
                {/* Dedicated Separate Div Wrapper for the Video Player Element */}
                <div className="relative w-full h-full flex items-center justify-center group/vidscreen">
                  {/* Action Option specifically for this element: Add / Edit Video Link */}
                  {!previewMode && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleEditVideoUrl();
                      }}
                      className="absolute top-2 right-2 z-30 px-2.5 py-1 bg-black/85 hover:bg-black text-[#FFC772] hover:text-white text-[10px] font-semibold rounded-md border border-[#FFC772]/40 shadow-xl backdrop-blur-md flex items-center gap-1.5 transition-all cursor-pointer hover:scale-105 active:scale-95"
                      title="Add or Change YouTube or Video Link"
                    >
                      <Video className="w-3.5 h-3.5 text-[#FFC772]" />
                      <span>Video Link</span>
                    </button>
                  )}

                  {isPlaying ? (
                    isDirect ? (
                      <video
                        className="w-full h-full object-cover"
                        src={rawVideoUrl}
                        controls
                        autoPlay
                      />
                    ) : (
                      <iframe
                        className="w-full h-full"
                        src={embedUrl}
                        title="Daryaganj Video Story"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                      />
                    )
                  ) : (
                    <div
                      className="relative w-full h-full cursor-pointer group"
                      onClick={() => setIsPlaying(true)}
                    >
                      {/* Shark Tank India Season 2 Thumbnail Mockup */}
                      <ToolkitImage
                        src={block.videoThumbnail || "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=800&q=80"}
                        alt="Daryaganj Video Pitch"
                        label="Video Thumbnail"
                        previewMode={previewMode}
                        onImageChange={(newImg) => updateField("videoThumbnail", newImg)}
                        className="w-full h-full object-cover filter brightness-90 group-hover:scale-105 transition-transform duration-500"
                        wrapperClassName="w-full h-full"
                      />

                      {/* Shark Tank Overlay Badges */}
                      <div className="absolute top-2 left-2 z-20 flex items-center gap-1.5">
                        <div className="bg-blue-600 text-white font-black text-[9px] px-1.5 py-0.5 rounded shadow">
                          Sony LIV
                        </div>
                        <span className="text-[10px] text-white font-bold drop-shadow">
                          'Daryaganj' Ki Pitch
                        </span>
                      </div>

                      <div className="absolute top-2 right-2 z-20 bg-amber-500 text-black font-extrabold text-[8px] px-1.5 py-0.5 rounded shadow">
                        SHARK TANK S2
                      </div>

                      {/* Classic YouTube Red Play Button */}
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="w-14 h-10 bg-red-600 rounded-2xl flex items-center justify-center shadow-2xl group-hover:scale-115 transition-transform duration-300">
                          <div className="w-0 h-0 border-y-[6px] border-y-transparent border-l-[11px] border-l-white ml-1" />
                        </div>
                      </div>

                      {/* Watch on YouTube Badge */}
                      <div className="absolute bottom-2 left-2 z-20 text-[9px] text-white/90 font-mono bg-black/60 px-2 py-0.5 rounded">
                        Watch on YouTube
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Vintage TV Frame Overlay */}
              <img
                src={DARYAGANJ_ASSETS.tvFrame}
                alt="Vintage 1947 Television Frame"
                className="w-full h-full object-contain pointer-events-none relative z-20 drop-shadow-2xl"
                onError={(e) => {
                  // Fallback to elegant vintage frame styling if asset cannot load
                  e.currentTarget.style.display = "none";
                }}
              />
            </div>
          </div>

          {/* Right: Signature Illuminated Restaurant Storefront Exterior */}
          <div className="relative flex items-center justify-center">
            <div className="w-full max-w-md rounded-2xl overflow-hidden shadow-2xl border-4 border-amber-900/10 bg-white group">
              <ToolkitImage
                src={block.restroFacade || DARYAGANJ_ASSETS.restroFacade}
                alt="Daryaganj Restaurant Storefront Exterior"
                label="Storefront Exterior Photo"
                className="w-full h-64 sm:h-80 object-cover object-center group-hover:scale-103 transition-transform duration-500"
                wrapperClassName="w-full h-full"
                previewMode={previewMode}
                onImageChange={(newImg) => updateField("restroFacade", newImg)}
              />
            </div>
          </div>
        </div>

        {/* Narrative Description & Read More */}
        <div className="max-w-4xl mx-auto mt-8 sm:mt-10 text-center space-y-5">
          <ToolkitText
            id="dg-about-desc"
            selectedId={selectedId}
            setSelectedId={setSelectedId}
            previewMode={previewMode}
            value={
              block["dg-about-desc"] ||
              "Daryaganj – By the Inventors of Butter Chicken and Dal Makhani, a North Indian Cuisine restaurant, was conceptualized with the principle of celebrating the culinary legacy of Kundan Lal Jaggi and the resilience and innovation of the Punjabi refugees who migrated to Delhi after the partition of India in the year 1947, blending old-world flavours and closely guarded recipes with the most talented and creative team to create a best in class dining experience reminiscent of a bygone era, with due credit to his grandson Raghav Jaggi and Raghav’s childhood friend, restaurateur Amit Bagga."
            }
            onChange={(val) => updateField("dg-about-desc", val)}
            tag="p"
            className="text-sm sm:text-base md:text-[17px] leading-relaxed font-normal text-justify sm:text-center block"
            style={{ color: "#1F2428" }}
          />

          <div className="flex justify-center pt-2">
            <button
              type="button"
              onClick={() => {
                const el = document.getElementById("daryaganj-founder-section");
                if (el) el.scrollIntoView({ behavior: "smooth" });
              }}
              className="inline-flex items-center justify-center border-2 border-[#FFC772] bg-[#700D21] hover:bg-[#520917] text-white px-8 py-3 text-sm font-bold tracking-wider uppercase transition-all shadow-md active:scale-95 cursor-pointer rounded-none"
              style={{ backgroundColor: "#700D21", borderColor: "#FFC772", color: "#ffffff" }}
            >
              <ToolkitText
                id="dg-about-cta"
                selectedId={selectedId}
                setSelectedId={setSelectedId}
                previewMode={previewMode}
                value={block["dg-about-cta"] || "Read More"}
                onChange={(val) => updateField("dg-about-cta", val)}
                tag="span"
                style={{ color: "#ffffff" }}
              />
            </button>
          </div>
        </div>
      </div>

      {/* Floating WhatsApp "Chat with us" pill (exact replica from screenshot) */}
      <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2">
        <a
          href="https://wa.me/919718201947"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-2 bg-white text-gray-800 px-4 py-2 rounded-full shadow-2xl border border-gray-200 hover:shadow-xl transition-all duration-300 font-semibold text-xs sm:text-sm cursor-pointer group"
        >
          <span className="text-gray-800 font-medium">Chat with us</span>
          <div className="w-8 h-8 rounded-full bg-[#25D366] text-white flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform">
            <MessageCircle className="w-5 h-5 fill-current" />
          </div>
        </a>
      </div>
    </section>
  );
}

/* ─────────────────────────────────────────────────────────────────────────────
 * 3. BLOCK: ABOUT KUNDAN LAL JAGGI (Founding Legacy)
 * ───────────────────────────────────────────────────────────────────────────── */
export function DaryaganjFounderBlock({ block = {}, onUpdate, previewMode }) {
  const [selectedId, setSelectedId] = useState(null);

  const updateField = (field, value) => {
    onUpdate?.({ ...(block || {}), [field]: value });
  };

  return (
    <section
      id="daryaganj-founder-section"
      data-block-type="daryaganj-founder"
      data-no-white-override="true"
      className="w-full bg-[#FAF5EE] text-[#1F2428] py-12 sm:py-16 px-4 sm:px-8 border-b border-amber-900/10 font-sans"
      style={{ backgroundColor: "#FAF5EE", color: "#1F2428" }}
    >
      <div className="max-w-6xl mx-auto">
        <GoldenDivider className="mb-6" />

        <div className="text-center my-6">
          <SectionTitleFiligree>
            <ToolkitText
              id="dg-founder-title"
              selectedId={selectedId}
              setSelectedId={setSelectedId}
              previewMode={previewMode}
              value={block["dg-founder-title"] || "ABOUT KUNDAN LAL JAGGI"}
              onChange={(val) => updateField("dg-founder-title", val)}
              tag="h2"
              className="text-xl sm:text-3xl font-black font-serif tracking-wider uppercase block"
              style={{ color: "#700D21" }}
            />
          </SectionTitleFiligree>
        </div>

        {/* 3-Column Historic Layout: Archival Photo 1 | Bio Text & CTA | Archival Photo 2 */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8 items-center mt-8 sm:mt-10 max-w-5xl mx-auto">
          {/* Archival Photo 1: Winning Photo */}
          <div className="flex flex-col items-center">
            <div className="relative p-2.5 bg-white border-2 border-amber-900/20 shadow-xl rounded-2xl transform -rotate-1 hover:rotate-0 transition-transform duration-300 w-full max-w-xs">
              <ToolkitImage
                src={block.winningImage || DARYAGANJ_ASSETS.winningImage}
                alt="Kundan Lal Jaggi 1947 Heritage"
                label="Archival Photo: 1947 Heritage"
                className="w-full h-64 sm:h-72 object-cover object-top rounded-xl"
                previewMode={previewMode}
                onImageChange={(newImg) => updateField("winningImage", newImg)}
              />
              <div className="text-center text-[11px] font-serif text-[#700D21] mt-2 font-bold uppercase tracking-wider">
                Historic Archive · 1947
              </div>
            </div>
          </div>

          {/* Central Bio & Narrative */}
          <div className="flex flex-col items-center text-center space-y-5 px-2">
            <ToolkitText
              id="dg-founder-bio"
              selectedId={selectedId}
              setSelectedId={setSelectedId}
              previewMode={previewMode}
              value={
                block["dg-founder-bio"] ||
                "Kundan Lal Jaggi, was a refugee from Peshawar, where he worked at a restaurant owned by Mokha Singh in the 1930’s. He founded a restaurant with two other partners in the locality of Daryaganj at New Delhi in 1947. At this restaurant, the most iconic dishes of North Indian Punjabi cuisine, Butter Chicken and Dal Makhani were invented by him!"
              }
              onChange={(val) => updateField("dg-founder-bio", val)}
              tag="p"
              className="text-sm sm:text-base md:text-[17px] leading-relaxed font-normal block"
              style={{ color: "#1F2428" }}
            />

            <button
              type="button"
              onClick={() => {
                const el = document.getElementById("daryaganj-dishes-section");
                if (el) el.scrollIntoView({ behavior: "smooth" });
              }}
              className="border-2 border-[#FFC772] bg-[#700D21] hover:bg-[#520917] text-white px-7 py-2.5 text-xs sm:text-sm font-bold tracking-wider uppercase transition-all shadow-md active:scale-95 cursor-pointer rounded-none"
              style={{ backgroundColor: "#700D21", borderColor: "#FFC772", color: "#ffffff" }}
            >
              <ToolkitText
                id="dg-founder-cta"
                selectedId={selectedId}
                setSelectedId={setSelectedId}
                previewMode={previewMode}
                value={block["dg-founder-cta"] || "Read More"}
                onChange={(val) => updateField("dg-founder-cta", val)}
                tag="span"
                style={{ color: "#ffffff" }}
              />
            </button>
          </div>

          {/* Archival Photo 2: Jaggi & Mokha Singh */}
          <div className="flex flex-col items-center">
            <div className="relative p-2.5 bg-white border-2 border-amber-900/20 shadow-xl rounded-2xl transform rotate-1 hover:rotate-0 transition-transform duration-300 w-full max-w-xs">
              <ToolkitImage
                src={block.kljAndMokha || DARYAGANJ_ASSETS.kljAndMokha}
                alt="Kundan Lal Jaggi & Mokha Singh"
                label="Archival Photo: Jaggi & Mokha Singh"
                className="w-full h-64 sm:h-72 object-cover object-top rounded-xl"
                previewMode={previewMode}
                onImageChange={(newImg) => updateField("kljAndMokha", newImg)}
              />
              <div className="text-center text-[11px] font-serif text-[#700D21] mt-2 font-bold uppercase tracking-wider">
                Kundan Lal Jaggi &amp; Mokha Singh
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ─────────────────────────────────────────────────────────────────────────────
 * 4. BLOCK: ABOUT THE ICONIC DISHES (The 4 Inventions of 1947)
 * ───────────────────────────────────────────────────────────────────────────── */
export function DaryaganjIconicDishesBlock({ block = {}, onUpdate, previewMode }) {
  const [selectedId, setSelectedId] = useState(null);
  const [activeStory, setActiveStory] = useState(null);

  const updateField = (field, value) => {
    onUpdate?.({ ...(block || {}), [field]: value });
  };

  const DISHES = [
    {
      id: "butter-chicken",
      tag: "THE ORIGINAL 1947",
      title: "BUTTER CHICKEN",
      price: "₹675",
      img: DARYAGANJ_ASSETS.dishButterChicken,
      fallbackImg: "https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?auto=format&fit=crop&w=600&q=80",
      story:
        "Late one evening in 1947, as Kundan Lal Jaggi’s kitchen was nearly empty, a group of guests arrived hungry. With only tandoori chicken remaining, a Bengali diner suggested adding it to a rich, buttery gravy. Kundan experimented with tomatoes, butter, and spices, and the result was a hit. He named it Butter Chicken, and it became a timeless classic on the menu.",
    },
    {
      id: "dal-makhani",
      tag: "THE ORIGINAL 1947",
      title: "DAL MAKHANI",
      price: "₹545",
      img: DARYAGANJ_ASSETS.dishDalMakhani,
      fallbackImg: "https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=600&q=80",
      story:
        "In 1947, a guest named Sucha Singh urged Kundan Lal Jaggi to reinvent the classic “Maa Ki Dal.” Experimenting, Jaggi slow-cooked it with tomatoes, fresh butter, and spices on a tandoor. By morning, it had turned into a luscious, creamy masterpiece, which he named Dal Makhani.",
    },
    {
      id: "tandoori-chicken",
      tag: "THE ORIGINAL 1947",
      title: "TANDOORI CHICKEN",
      price: "₹595",
      img: DARYAGANJ_ASSETS.dishTandooriChicken,
      fallbackImg: "https://images.unsplash.com/photo-1599488615731-7e5c2823ff28?auto=format&fit=crop&w=600&q=80",
      story:
        "In 1947, Kundan Lal Jaggi introduced Tandoori Chicken at his Daryaganj restaurant, where it gained widespread fame. This dish later became the foundation for Butter Chicken.",
    },
    {
      id: "chicken-pakora",
      tag: "THE ORIGINAL 1947",
      title: "CHICKEN PAKORA",
      price: "₹495",
      img: DARYAGANJ_ASSETS.dishChickenPakora,
      fallbackImg: "https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?auto=format&fit=crop&w=600&q=80",
      story:
        "Inspired by two British diners craving fried chicken, Kundan Lal Jaggi fried marinated chicken in gram flour batter, naming it Chicken Pakora.",
    },
  ];

  const dishes = block.dishes || DISHES;

  const handleUpdateDish = (dishId, key, val) => {
    const updated = dishes.map((d) => (d.id === dishId ? { ...d, [key]: val } : d));
    updateField("dishes", updated);
  };

  const handleRemoveDish = (dishId) => {
    const updated = dishes.filter((d) => d.id !== dishId);
    updateField("dishes", updated);
  };

  const handleAddDish = () => {
    const newId = `dish-${Date.now()}`;
    const newDish = {
      id: newId,
      tag: "THE ORIGINAL 1947",
      title: "NEW ICONIC DISH",
      price: "₹595",
      img: "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=600&q=80",
      fallbackImg: "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=600&q=80",
      story: "Crafted with historic precision and perfected over decades using authentic heritage spices."
    };
    updateField("dishes", [...dishes, newDish]);
  };

  const handleAddToCart = (dish) => {
    addToCart("daryaganj", {
      id: dish.id,
      name: block[`dg-dish-${dish.id}-title`] || dish.title,
      price: dish.price,
      numericPrice: parseInt(dish.price.replace(/[^0-9]/g, ""), 10) || 0,
      desc: block[`dg-dish-${dish.id}-story`] || dish.story,
      badge: "The Original 1947",
      qty: 1,
    });
    if (typeof window !== "undefined") {
      window.dispatchEvent(
        new CustomEvent("site_cart_notification", {
          detail: { message: `Added "${dish.title}" to Tasting Cart` },
        })
      );
    }
  };

  return (
    <section
      id="daryaganj-dishes-section"
      data-block-type="daryaganj-iconic-dishes"
      data-no-white-override="true"
      className="w-full bg-[#FDFBF7] text-[#1F2428] py-12 sm:py-16 px-4 sm:px-8 border-b border-amber-900/10 font-sans"
      style={{ backgroundColor: "#FDFBF7", color: "#1F2428" }}
    >
      <div className="max-w-6xl mx-auto">
        <GoldenDivider className="mb-6" />

        <div className="text-center my-6">
          <SectionTitleFiligree>
            <ToolkitText
              id="dg-dishes-title"
              selectedId={selectedId}
              setSelectedId={setSelectedId}
              previewMode={previewMode}
              value={block["dg-dishes-title"] || "ABOUT THE ICONIC DISHES"}
              onChange={(val) => updateField("dg-dishes-title", val)}
              tag="h2"
              className="text-xl sm:text-3xl font-black font-serif tracking-wider uppercase block"
              style={{ color: "#700D21" }}
            />
          </SectionTitleFiligree>
        </div>

        {/* 4 Iconic Dishes Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mt-10">
          {dishes.map((dish) => {
            const isFlipped = activeStory === dish.id;

            return (
              <div
                key={dish.id}
                className="flex flex-col items-center bg-white border border-[#FFC772]/50 rounded-2xl p-4 shadow-lg hover:shadow-2xl transition-all duration-300 relative group/dishcard"
              >
                {/* Photo with Overlay Story on Hover / Click */}
                <div
                  className="relative w-full aspect-[4/5] rounded-xl overflow-hidden cursor-pointer group bg-neutral-900"
                  onClick={() => setActiveStory(isFlipped ? null : dish.id)}
                >
                  <ToolkitImage
                    src={dish.img}
                    alt={dish.title}
                    label={`${dish.title} Photo`}
                    className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                    wrapperClassName="w-full h-full"
                    previewMode={previewMode}
                    onImageChange={(newImg) => handleUpdateDish(dish.id, "img", newImg)}
                    onRemove={() => handleRemoveDish(dish.id)}
                  />

                  {/* Burgundy Story Overlay */}
                  <div
                    className={`absolute inset-0 bg-[#700D21]/95 text-white p-5 flex flex-col justify-center items-center text-center transition-all duration-300 pointer-events-none ${
                      isFlipped ? "opacity-100 translate-y-0 pointer-events-auto" : "opacity-0 translate-y-4 group-hover:opacity-100 group-hover:translate-y-0 pointer-events-auto"
                    }`}
                  >
                    <span className="text-[10px] font-bold text-[#FFC772] uppercase tracking-wider mb-2">
                      Historical Origin Story
                    </span>
                    <ToolkitText
                      id={`dg-dish-${dish.id}-story`}
                      selectedId={selectedId}
                      setSelectedId={setSelectedId}
                      previewMode={previewMode}
                      value={dish.story}
                      onChange={(val) => handleUpdateDish(dish.id, "story", val)}
                      tag="p"
                      className="text-xs leading-relaxed overflow-y-auto max-h-56 block font-serif italic"
                      style={{ color: "#FFF8ED" }}
                    />
                  </div>
                </div>

                {/* Dish Title & 1947 Tag */}
                <div className="mt-4 text-center space-y-1 w-full">
                  <ToolkitText
                    id={`dg-dish-${dish.id}-tag`}
                    selectedId={selectedId}
                    setSelectedId={setSelectedId}
                    previewMode={previewMode}
                    value={dish.tag}
                    onChange={(val) => handleUpdateDish(dish.id, "tag", val)}
                    tag="div"
                    className="text-[11px] font-bold font-mono tracking-wider"
                    style={{ color: "#9E5A17" }}
                  />
                  <ToolkitText
                    id={`dg-dish-${dish.id}-title`}
                    selectedId={selectedId}
                    setSelectedId={setSelectedId}
                    previewMode={previewMode}
                    value={dish.title}
                    onChange={(val) => handleUpdateDish(dish.id, "title", val)}
                    tag="h3"
                    className="text-base sm:text-lg font-black font-serif tracking-tight"
                    style={{ color: "#700D21" }}
                  />
                  <ToolkitText
                    id={`dg-dish-${dish.id}-price`}
                    selectedId={selectedId}
                    setSelectedId={setSelectedId}
                    previewMode={previewMode}
                    value={dish.price}
                    onChange={(val) => handleUpdateDish(dish.id, "price", val)}
                    tag="div"
                    className="text-sm font-bold text-gray-700 font-mono"
                  />
                </div>

                {/* Action Buttons */}
                <div className="mt-4 flex gap-2 w-full">
                  <button
                    type="button"
                    onClick={() => setActiveStory(isFlipped ? null : dish.id)}
                    className="flex-1 py-2 text-xs border border-[#FFC772] font-bold uppercase hover:bg-[#700D21]/10 transition-colors cursor-pointer"
                    style={{ color: "#700D21" }}
                  >
                    Story
                  </button>
                  <button
                    type="button"
                    onClick={() => handleAddToCart(dish)}
                    className="flex-1 py-2 text-xs border-2 border-[#FFC772] bg-[#700D21] hover:bg-[#520917] text-white font-bold uppercase transition-colors shadow-xs active:scale-95 cursor-pointer rounded-none"
                    style={{ backgroundColor: "#700D21", borderColor: "#FFC772", color: "#ffffff" }}
                  >
                    + Add
                  </button>
                </div>
              </div>
            );
          })}
          {!previewMode && (
            <AddPictureCard
              onAdd={handleAddDish}
              label="Add Iconic Dish"
              previewMode={previewMode}
              className="h-full min-h-[380px]"
            />
          )}
        </div>
      </div>
    </section>
  );
}

/* ─────────────────────────────────────────────────────────────────────────────
 * 5. BLOCK: MENU CONCEPT & LIVE TASTING SHOWCASE
 * ───────────────────────────────────────────────────────────────────────────── */
export function DaryaganjMenuConceptBlock({ block = {}, onUpdate, previewMode }) {
  const [selectedId, setSelectedId] = useState(null);

  const updateField = (field, value) => {
    onUpdate?.({ ...(block || {}), [field]: value });
  };

  const MENU_CARDS = [
    {
      id: "dine-in",
      title: "DINE-IN MENU",
      subtitle: "Royal Tandoor & Curries",
      img: DARYAGANJ_ASSETS.menuDineIn,
      fallbackImg: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=600&q=80",
    },
    {
      id: "delivery",
      title: "DELIVERY MENU",
      subtitle: "Direct From Sigris",
      img: DARYAGANJ_ASSETS.menuDelivery,
      fallbackImg: "https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=600&q=80",
    },
    {
      id: "beverage",
      title: "BEVERAGE MENU",
      subtitle: "Kesar Sharbats & Lassi",
      img: DARYAGANJ_ASSETS.menuBeverage,
      fallbackImg: "https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=600&q=80",
    },
  ];

  const menuCards = block.menuCards || MENU_CARDS;

  const handleUpdateCard = (cardId, key, val) => {
    const updated = menuCards.map((c) => (c.id === cardId ? { ...c, [key]: val } : c));
    updateField("menuCards", updated);
  };

  const handleRemoveCard = (cardId) => {
    const updated = menuCards.filter((c) => c.id !== cardId);
    updateField("menuCards", updated);
  };

  const handleAddCard = () => {
    const newId = `menu-${Date.now()}`;
    const newCard = {
      id: newId,
      title: "EXCLUSIVE TASTING MENU",
      subtitle: "Chef's Curated Selection",
      img: "https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=600&q=80",
      fallbackImg: "https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=600&q=80",
    };
    updateField("menuCards", [...menuCards, newCard]);
  };

  return (
    <section
      id="daryaganj-menu-section"
      data-block-type="daryaganj-menu-concept"
      data-no-white-override="true"
      className="w-full bg-[#FAF5EE] text-[#1F2428] py-12 sm:py-16 px-4 sm:px-8 border-b border-amber-900/10 font-sans"
      style={{ backgroundColor: "#FAF5EE", color: "#1F2428" }}
    >
      <div className="max-w-6xl mx-auto">
        <GoldenDivider className="mb-6" />

        <div className="text-center my-6">
          <SectionTitleFiligree>
            <ToolkitText
              id="dg-menu-title"
              selectedId={selectedId}
              setSelectedId={setSelectedId}
              previewMode={previewMode}
              value={block["dg-menu-title"] || "MENU CONCEPT"}
              onChange={(val) => updateField("dg-menu-title", val)}
              tag="h2"
              className="text-xl sm:text-3xl font-black font-serif tracking-wider uppercase block"
              style={{ color: "#700D21" }}
            />
          </SectionTitleFiligree>
        </div>

        {/* Narrative Description */}
        <div className="max-w-3xl mx-auto text-center space-y-4">
          <ToolkitText
            id="dg-menu-desc"
            selectedId={selectedId}
            setSelectedId={setSelectedId}
            previewMode={previewMode}
            value={
              block["dg-menu-desc"] ||
              "The dishes on the menu transcend time, take you to the lanes of daryaganj and enthral you with the authentic flavours that generations have grown up with. The food is genuine, cooked with fresh ingredients, with a selection of tandoor grilled meats, seafood, and vegetables prepared to perfection. It is a celebration of North Indian flavours from the post independence era, brought to life using fresh produce."
            }
            onChange={(val) => updateField("dg-menu-desc", val)}
            tag="p"
            className="text-sm sm:text-base leading-relaxed font-normal block"
            style={{ color: "#1F2428" }}
          />

          <div className="pt-2">
            <button
              type="button"
              onClick={() => {
                const el = document.getElementById("daryaganj-dishes-section");
                if (el) el.scrollIntoView({ behavior: "smooth" });
              }}
              className="inline-flex items-center justify-center border-2 border-[#FFC772] bg-[#700D21] hover:bg-[#520917] text-white px-8 py-3 text-xs sm:text-sm font-bold tracking-wider uppercase transition-all shadow-md active:scale-95 cursor-pointer rounded-none"
              style={{ backgroundColor: "#700D21", borderColor: "#FFC772", color: "#ffffff" }}
            >
              <ToolkitText
                id="dg-menu-cta"
                selectedId={selectedId}
                setSelectedId={setSelectedId}
                previewMode={previewMode}
                value={block["dg-menu-cta"] || "See Full Menu"}
                onChange={(val) => updateField("dg-menu-cta", val)}
                tag="span"
                style={{ color: "#ffffff" }}
              />
            </button>
          </div>
        </div>

        {/* Menu Cards matching daryaganj.com */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8 mt-12 max-w-5xl mx-auto">
          {menuCards.map((menu) => (
            <div
              key={menu.id}
              className="flex flex-col items-center bg-white border border-[#FFC772]/50 rounded-2xl overflow-hidden shadow-xl hover:shadow-2xl transition-all duration-300 group"
            >
              <div className="w-full aspect-[3/4] overflow-hidden bg-neutral-900 relative">
                <ToolkitImage
                  src={menu.img}
                  alt={menu.title}
                  label={`${menu.title} Cover`}
                  className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                  wrapperClassName="w-full h-full"
                  previewMode={previewMode}
                  onImageChange={(newImg) => handleUpdateCard(menu.id, "img", newImg)}
                  onRemove={() => handleRemoveCard(menu.id)}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent flex items-end p-5 pointer-events-none">
                  <div>
                    <span className="text-[10px] text-[#FFC772] font-mono uppercase tracking-widest block">
                      {menu.subtitle}
                    </span>
                    <h3 className="text-xl font-black text-white font-serif tracking-tight">
                      {menu.title}
                    </h3>
                  </div>
                </div>
              </div>

              <div className="p-4 w-full text-center">
                <ToolkitText
                  id={`dg-mcard-${menu.id}-title`}
                  selectedId={selectedId}
                  setSelectedId={setSelectedId}
                  previewMode={previewMode}
                  value={menu.title}
                  onChange={(val) => handleUpdateCard(menu.id, "title", val)}
                  tag="h4"
                  className="text-base sm:text-lg font-bold font-serif tracking-wide block"
                  style={{ color: "#700D21" }}
                />
              </div>
            </div>
          ))}
          {!previewMode && (
            <AddPictureCard
              onAdd={handleAddCard}
              label="Add Menu Card"
              previewMode={previewMode}
              className="h-full min-h-[320px]"
            />
          )}
        </div>
      </div>
    </section>
  );
}

/* ─────────────────────────────────────────────────────────────────────────────
 * 6. BLOCK: OUR RATINGS & TESTIMONIALS (Google & Zomato)
 * ───────────────────────────────────────────────────────────────────────────── */
export function DaryaganjRatingsBlock({ block = {}, onUpdate, previewMode }) {
  const [selectedId, setSelectedId] = useState(null);

  const updateField = (field, value) => {
    onUpdate?.({ ...(block || {}), [field]: value });
  };

  const REVIEWS = [
    {
      author: "Soham Ningurkar",
      source: "Google Local Guide",
      stars: 5,
      text: "The dishes on the menu transcend time, take you to the lanes of daryaganj and enthral you with the authentic flavours that generations have grown up with. The food is genuine, cooked with fresh ingredients, with a selection of tandoor grilled meats, seafood, and vegetables prepared to perfection.",
    },
    {
      author: "Pooja Malhotra",
      source: "Zomato Verified Foodie",
      stars: 5,
      text: "Inventors of Butter Chicken living up to their monumental reputation! Authentic 1947 recipe with no excess sweetness, pure fragrant tandoori smoke.",
    },
    {
      author: "Rajesh Singhania",
      source: "Google Reviewer",
      stars: 5,
      text: "The ambiance transports you back to 1947. Service is royal and the Chicken Pakora starter with mint relish is simply sensational.",
    },
  ];

  return (
    <section
      data-block-type="daryaganj-ratings"
      data-no-white-override="true"
      className="w-full bg-[#FDFBF7] text-[#1F2428] py-12 sm:py-16 px-4 sm:px-8 border-b border-amber-900/10 font-sans"
      style={{ backgroundColor: "#FDFBF7", color: "#1F2428" }}
    >
      <div className="max-w-6xl mx-auto">
        <GoldenDivider className="mb-6" />

        <div className="text-center my-6">
          <SectionTitleFiligree>
            <ToolkitText
              id="dg-ratings-title"
              selectedId={selectedId}
              setSelectedId={setSelectedId}
              previewMode={previewMode}
              value={block["dg-ratings-title"] || "OUR RATINGS"}
              onChange={(val) => updateField("dg-ratings-title", val)}
              tag="h2"
              className="text-xl sm:text-3xl font-black font-serif tracking-wider uppercase block"
              style={{ color: "#700D21" }}
            />
          </SectionTitleFiligree>
        </div>

        {/* Dual Badges: Google & Zomato matching daryaganj.com */}
        <div className="flex flex-col sm:flex-row justify-center items-center gap-8 sm:gap-16 my-10">
          {/* Google Ratings Card */}
          <div className="flex flex-col items-center bg-white p-6 rounded-2xl border border-gray-200 shadow-md min-w-64">
            <ToolkitImage
              src={block.googleLogo || DARYAGANJ_ASSETS.googleLogo}
              alt="Google"
              label="Google Reviews Logo"
              className="h-9 w-auto object-contain mb-2"
              previewMode={previewMode}
              onImageChange={(newImg) => updateField("googleLogo", newImg)}
            />
            <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Reviews</div>
            <div className="flex items-center gap-2 mt-3">
              <span className="text-3xl font-black text-gray-900 font-mono">4.6</span>
              <div className="flex text-amber-400 text-lg">★★★★★</div>
            </div>
            <div className="text-xs text-[#6B7B8F] mt-1 font-mono">14,358 Total Ratings</div>
          </div>

          {/* Zomato Ratings Card */}
          <div className="flex flex-col items-center bg-white p-6 rounded-2xl border border-gray-200 shadow-md min-w-64">
            <ToolkitImage
              src={block.zomatoLogo || DARYAGANJ_ASSETS.zomatoLogo}
              alt="Zomato"
              label="Zomato Reviews Logo"
              className="h-9 w-auto object-contain mb-2"
              previewMode={previewMode}
              onImageChange={(newImg) => updateField("zomatoLogo", newImg)}
            />
            <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Reviews</div>
            <div className="flex items-center gap-2 mt-3">
              <span className="text-3xl font-black text-gray-900 font-mono">4.0</span>
              <div className="flex text-amber-400 text-lg">★★★★☆</div>
            </div>
            <div className="text-xs text-[#6B7B8F] mt-1 font-mono">13,060 Verified Diners</div>
          </div>
        </div>

        {/* Testimonials Review Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-10 max-w-5xl mx-auto">
          {REVIEWS.map((rev, idx) => (
            <div
              key={idx}
              className="p-6 rounded-2xl bg-white border border-[#FFC772]/40 shadow-md flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="flex text-amber-400 text-sm">★★★★★</div>
                <ToolkitText
                  id={`dg-rev-${idx}-text`}
                  selectedId={selectedId}
                  setSelectedId={setSelectedId}
                  previewMode={previewMode}
                  value={block[`dg-rev-${idx}-text`] || `"${rev.text}"`}
                  onChange={(val) => updateField(`dg-rev-${idx}-text`, val)}
                  tag="p"
                  className="text-xs sm:text-sm text-gray-700 font-serif leading-relaxed italic block"
                  style={{ color: "#374151" }}
                />
              </div>

              <div className="pt-4 mt-4 border-t border-gray-100 flex items-center justify-between text-xs">
                <ToolkitText
                  id={`dg-rev-${idx}-author`}
                  selectedId={selectedId}
                  setSelectedId={setSelectedId}
                  previewMode={previewMode}
                  value={block[`dg-rev-${idx}-author`] || rev.author}
                  onChange={(val) => updateField(`dg-rev-${idx}-author`, val)}
                  tag="span"
                  className="font-bold"
                  style={{ color: "#700D21" }}
                />
                <span className="text-gray-400 text-[11px]">{rev.source}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ─────────────────────────────────────────────────────────────────────────────
 * 7. BLOCK: DARYAGANJ STUDIO (Vintage Radio & Heritage Playlist)
 * ───────────────────────────────────────────────────────────────────────────── */
export function DaryaganjStudioBlock({ block = {}, onUpdate, previewMode }) {
  const [selectedId, setSelectedId] = useState(null);
  const currentUrl = block.playlistUrl || block["dg-playlist-url"] || "https://marqwon.com/";
  const [inputUrl, setInputUrl] = useState(currentUrl);
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    if (block.playlistUrl || block["dg-playlist-url"]) {
      setInputUrl(block.playlistUrl || block["dg-playlist-url"]);
    }
  }, [block.playlistUrl, block["dg-playlist-url"]]);

  const updateField = (field, value) => {
    onUpdate?.({ ...(block || {}), [field]: value });
  };

  const handleSaveUrl = () => {
    const trimmed = (inputUrl || "").trim() || "https://marqwon.com/";
    updateField("playlistUrl", trimmed);
    updateField("dg-playlist-url", trimmed);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2000);
  };

  const handleButtonClick = () => {
    const targetUrl = block.playlistUrl || block["dg-playlist-url"] || "https://marqwon.com/";
    if (targetUrl) {
      window.open(targetUrl, "_blank", "noopener,noreferrer");
    }
  };

  return (
    <section
      data-block-type="daryaganj-studio"
      data-no-white-override="true"
      className="w-full bg-[#FAF5EE] text-[#1F2428] py-12 sm:py-16 px-4 sm:px-8 border-b border-amber-900/10 font-sans"
      style={{ backgroundColor: "#FAF5EE", color: "#1F2428" }}
    >
      <div className="max-w-5xl mx-auto">
        <GoldenDivider className="mb-6" />

        <div className="flex flex-col md:flex-row items-center justify-between gap-8 mt-6">
          {/* Left Text Box */}
          <div className="flex flex-col items-center md:items-start text-center md:text-left space-y-4 max-w-lg">
            <div className="flex items-center gap-3">
              <ToolkitText
                id="dg-studio-title"
                selectedId={selectedId}
                setSelectedId={setSelectedId}
                previewMode={previewMode}
                value={block["dg-studio-title"] || "DARYAGANJ STUDIO"}
                onChange={(val) => updateField("dg-studio-title", val)}
                tag="h2"
                className="text-2xl sm:text-3xl md:text-4xl font-black font-serif uppercase tracking-wider block"
                style={{ color: "#700D21" }}
              />
              <span className="text-[#FFC772] text-xl select-none">❧</span>
            </div>

            <ToolkitText
              id="dg-studio-desc"
              selectedId={selectedId}
              setSelectedId={setSelectedId}
              previewMode={previewMode}
              value={
                block["dg-studio-desc"] ||
                "A playlist of Specially curated tracks for Daryaganj Restaurants."
              }
              onChange={(val) => updateField("dg-studio-desc", val)}
              tag="p"
              className="text-base sm:text-xl font-semibold leading-snug block"
              style={{ color: "#1F2428" }}
            />

            {/* Playlist Button & Custom URL Link Box matching Reference Images 1 & 2 */}
            <div className="flex flex-col sm:flex-row items-center gap-3 pt-2">
              <button
                type="button"
                onClick={handleButtonClick}
                className="inline-flex items-center gap-2.5 border-2 border-[#FFC772] bg-[#700D21] hover:bg-[#560918] text-white px-7 py-3 text-xs sm:text-sm font-bold tracking-wider uppercase transition-all shadow-md active:scale-95 cursor-pointer rounded-none"
                style={{ backgroundColor: "#700D21", borderColor: "#FFC772", color: "#ffffff" }}
                title={`Open playlist: ${currentUrl}`}
              >
                <Radio className="w-4 h-4 text-[#FFC772]" />
                <ToolkitText
                  id="dg-studio-cta"
                  selectedId={selectedId}
                  setSelectedId={setSelectedId}
                  previewMode={previewMode}
                  value={block["dg-studio-cta"] || "HEAR OUR PLAYLIST"}
                  onChange={(val) => updateField("dg-studio-cta", val)}
                  tag="span"
                  className="font-bold tracking-wider uppercase"
                  style={{ color: "#ffffff" }}
                />
              </button>

              {/* URL input box with 'add' button matching Reference Image 1 */}
              {!previewMode && (
                <div className="flex items-center gap-1.5 p-1 bg-white/90 border border-slate-300 rounded-xl shadow-xs backdrop-blur-sm">
                  <input
                    type="url"
                    value={inputUrl}
                    onChange={(e) => setInputUrl(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        handleSaveUrl();
                      }
                    }}
                    placeholder="https://marqwon.com/"
                    className="px-2.5 py-1 text-xs border border-slate-300 rounded-lg outline-none text-slate-800 bg-white w-44 sm:w-52 focus:border-amber-600 focus:ring-1 focus:ring-amber-500 font-mono"
                  />
                  <button
                    type="button"
                    onClick={handleSaveUrl}
                    className="px-3 py-1 bg-slate-100 hover:bg-slate-200 border border-slate-300 text-xs font-semibold text-slate-700 rounded-lg transition-all active:scale-95 cursor-pointer"
                  >
                    {savedNotice ? "saved!" : "add"}
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Right Vintage Tabletop Radio Illustration */}
          <div className="relative flex items-center justify-center p-4">
            <ToolkitImage
              src={block.radioImage || DARYAGANJ_ASSETS.radioImage}
              alt="Vintage Radio 1947"
              label="Vintage Radio Illustration"
              className="h-64 sm:h-80 w-auto object-contain drop-shadow-2xl"
              previewMode={previewMode}
              onImageChange={(newImg) => updateField("radioImage", newImg)}
            />
          </div>
        </div>
      </div>
    </section>
  );
}

/* ─────────────────────────────────────────────────────────────────────────────
 * 8. BLOCK: AWARDS & MEDIA RECOGNITION (Press Logos & Articles)
 * ───────────────────────────────────────────────────────────────────────────── */
export function DaryaganjAwardsBlock({ block = {}, onUpdate, previewMode }) {
  const [selectedId, setSelectedId] = useState(null);

  const updateField = (field, value) => {
    onUpdate?.({ ...(block || {}), [field]: value });
  };

  const ARTICLES = [
    {
      id: "art-1",
      pub: "FEMINA",
      headline: "Love North Indian Food? Here Are 5 Restaurants You Cannot Miss in Delhi",
      tag: "Culinary Landmark",
      img: "https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=600&q=80",
    },
    {
      id: "art-2",
      pub: "CONDÉ NAST TRAVELLER",
      headline: "Best Butter Chicken in New Delhi as Picked by the City’s Top Foodies",
      tag: "Critics' Selection",
      img: "https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?auto=format&fit=crop&w=600&q=80",
    },
    {
      id: "art-3",
      pub: "TIMES OF INDIA",
      headline: "Five Must-Try Restaurants for Butter Chicken & Dal Makhani in Delhi",
      tag: "National Feature",
      img: "https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=600&q=80",
    },
  ];

  const articles = block.articles || ARTICLES;

  const handleUpdateArticle = (artId, key, val) => {
    const updated = articles.map((a, idx) => ((a.id || `art-${idx}`) === artId ? { ...a, [key]: val } : a));
    updateField("articles", updated);
  };

  const handleRemoveArticle = (artId) => {
    const updated = articles.filter((a, idx) => (a.id || `art-${idx}`) !== artId);
    updateField("articles", updated);
  };

  const handleAddArticle = () => {
    const newId = `art-${Date.now()}`;
    const newArt = {
      id: newId,
      pub: "THE HINDU",
      headline: "The Culinary Masterpiece: How Daryaganj Preserves Original Recipes",
      tag: "Feature Story",
      img: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=600&q=80",
    };
    updateField("articles", [...articles, newArt]);
  };

  return (
    <section
      data-block-type="daryaganj-awards"
      data-no-white-override="true"
      className="w-full bg-[#FDFBF7] text-[#1F2428] py-12 sm:py-16 px-4 sm:px-8 border-b border-amber-900/10 font-sans"
      style={{ backgroundColor: "#FDFBF7", color: "#1F2428" }}
    >
      <div className="max-w-6xl mx-auto">
        <GoldenDivider className="mb-6" />

        <div className="text-center my-6">
          <SectionTitleFiligree>
            <ToolkitText
              id="dg-awards-title"
              selectedId={selectedId}
              setSelectedId={setSelectedId}
              previewMode={previewMode}
              value={block["dg-awards-title"] || "AWARDS & MEDIA RECOGNITION"}
              onChange={(val) => updateField("dg-awards-title", val)}
              tag="h2"
              className="text-xl sm:text-3xl font-black font-serif tracking-wider uppercase block"
              style={{ color: "#700D21" }}
            />
          </SectionTitleFiligree>
        </div>

        {/* Media Articles Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-10 max-w-5xl mx-auto">
          {articles.map((art, idx) => {
            const artId = art.id || `art-${idx}`;
            return (
              <div
                key={artId}
                className="bg-white border border-[#FFC772]/50 rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300 flex flex-col justify-between group"
              >
                <div className="w-full aspect-video overflow-hidden bg-neutral-900 relative">
                  <ToolkitImage
                    src={art.img}
                    alt={art.headline}
                    label={`${art.pub} Photo`}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    wrapperClassName="w-full h-full"
                    previewMode={previewMode}
                    onImageChange={(newImg) => handleUpdateArticle(artId, "img", newImg)}
                    onRemove={() => handleRemoveArticle(artId)}
                  />
                  <span className="absolute top-3 left-3 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#700D21] text-white border border-[#FFC772]/60 z-10 pointer-events-none">
                    {art.pub}
                  </span>
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <span className="text-[10px] text-amber-800 font-bold uppercase tracking-wider block mb-1">
                      {art.tag}
                    </span>
                    <ToolkitText
                      id={`dg-art-${artId}-head`}
                      selectedId={selectedId}
                      setSelectedId={setSelectedId}
                      previewMode={previewMode}
                      value={art.headline}
                      onChange={(val) => handleUpdateArticle(artId, "headline", val)}
                      tag="h4"
                      className="text-sm sm:text-base font-bold font-serif leading-snug block"
                      style={{ color: "#700D21" }}
                    />
                  </div>

                  <div className="pt-4 mt-3 border-t border-gray-100 flex items-center justify-between text-xs text-gray-500">
                    <span>Read Article</span>
                    <ExternalLink className="w-3.5 h-3.5 text-[#700D21]" />
                  </div>
                </div>
              </div>
            );
          })}
          {!previewMode && (
            <AddPictureCard
              onAdd={handleAddArticle}
              label="Add Media Article"
              previewMode={previewMode}
              className="h-full min-h-[280px]"
            />
          )}
        </div>
      </div>
    </section>
  );
}

/* ─────────────────────────────────────────────────────────────────────────────
 * 9. BLOCK: THE 5 SENSES HERITAGE SHOWCASE BANNER
 * ───────────────────────────────────────────────────────────────────────────── */
export function DaryaganjSensesBlock({ block = {}, onUpdate, previewMode }) {
  const [selectedId, setSelectedId] = useState(null);

  const updateField = (field, value) => {
    onUpdate?.({ ...(block || {}), [field]: value });
  };

  return (
    <section
      data-block-type="daryaganj-senses"
      data-no-white-override="true"
      className="w-full bg-[#FAF5EE] text-[#1F2428] py-12 px-4 sm:px-8 border-b border-amber-900/10 font-sans"
      style={{ backgroundColor: "#FAF5EE", color: "#1F2428" }}
    >
      <div className="max-w-6xl mx-auto">
        <GoldenDivider className="mb-6" />

        <div className="relative rounded-3xl overflow-hidden shadow-2xl border-4 border-white bg-gradient-to-r from-[#700D21] via-[#520917] to-[#700D21] text-white p-8 sm:p-14 text-center">
          <div className="max-w-2xl mx-auto space-y-4">
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-white/10 border border-[#FFC772]/40 text-[#FFC772] text-xs font-bold uppercase tracking-widest">
              ✦ The Five Senses Dining Experience ✦
            </span>
            <ToolkitText
              id="dg-senses-title"
              selectedId={selectedId}
              setSelectedId={setSelectedId}
              previewMode={previewMode}
              value={block["dg-senses-title"] || "Relive 1947 Through Sight, Sound, Scent, Touch & Taste"}
              onChange={(val) => updateField("dg-senses-title", val)}
              tag="h2"
              className="text-2xl sm:text-4xl font-black font-serif text-white tracking-tight block"
              style={{ color: "#ffffff" }}
            />
            <ToolkitText
              id="dg-senses-desc"
              selectedId={selectedId}
              setSelectedId={setSelectedId}
              previewMode={previewMode}
              value={
                block["dg-senses-desc"] ||
                "From pure brass katoris and hand-carved wood to the aroma of slow-simmered tandoor spices, every detail honors undivided Punjab's golden hospitality."
              }
              onChange={(val) => updateField("dg-senses-desc", val)}
              tag="p"
              className="text-xs sm:text-sm text-amber-100 leading-relaxed block"
              style={{ color: "#FEF3C7" }}
            />
          </div>
        </div>
      </div>
    </section>
  );
}

/* ─────────────────────────────────────────────────────────────────────────────
 * 10. BLOCK & FOOTER: DARYAGANJ SITE FOOTER & COMPLETE OUTLETS LOCATOR
 * ───────────────────────────────────────────────────────────────────────────── */
export function DaryaganjSiteFooter({ siteName = "Daryaganj", previewMode = false, block = {}, onUpdate }) {
  const [selectedId, setSelectedId] = useState(null);

  const updateField = (field, value) => {
    onUpdate?.({ ...(block || {}), [field]: value });
  };

  const OUTLETS_DATA = [
    {
      city: "Delhi",
      places: [
        { name: "Civil Lines", desc: "Flagship Heritage Dining" },
        { name: "GMR Square, Aerocity", desc: "Worldmark Central" },
        { name: "Worldmark 1, Aerocity", desc: "Luxury Promenade" },
        { name: "Parliament Street, CP", desc: "Connaught Place Capital" },
        { name: "Pacific Mall, Tagore Garden", desc: "West Delhi Landmark" },
      ],
    },
    {
      city: "Gurugram",
      places: [
        { name: "Ambience Mall, NH8", desc: "Top Floor Gourmet Court" },
        { name: "M3M IFC, Sec 66", desc: "Golf Course Extension" },
        { name: "IRIS Broadway, Sec 85", desc: "New Gurugram Flagship" },
      ],
    },
    {
      city: "Noida",
      places: [
        { name: "DLF Mall of India, Sec 18", desc: "City Center Landmark" },
        { name: "Grand Street, Sec 132", desc: "Expressway Boulevard" },
      ],
    },
    {
      city: "Ludhiana",
      places: [{ name: "Paragon Waterfront", desc: "South City" }],
    },
    {
      city: "Bangkok",
      places: [{ name: "Sukhumvit Soi 18", desc: "International Flagship" }],
    },
    {
      city: "Mohali",
      places: [{ name: "HLP Galleria", desc: "Greater Punjab Central" }],
    },
  ];

  return (
    <footer
      id="daryaganj-site-footer"
      data-block-type="daryaganj-footer"
      data-no-white-override="true"
      className="w-full bg-[#520917] text-[#FFC772] pt-14 pb-8 px-4 sm:px-8 border-t-4 border-[#FFC772] font-sans"
      style={{ backgroundColor: "#520917", color: "#FFC772" }}
    >
      <div className="max-w-7xl mx-auto space-y-12">
        {/* Brand Banner & Crest */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-6 pb-8 border-b border-[#FFC772]/30">
          <div className="flex items-center gap-4">
            <ToolkitImage
              src={block.roundedLogo || DARYAGANJ_ASSETS.roundedLogo}
              alt="Daryaganj Round Crest"
              label="Footer Round Crest"
              className="h-16 w-16 object-contain rounded-full border-2 border-[#FFC772] p-1 bg-white"
              previewMode={previewMode}
              onImageChange={(newImg) => updateField("roundedLogo", newImg)}
            />
            <div className="flex flex-col">
              <ToolkitText
                id="dg-foot-brand"
                selectedId={selectedId}
                setSelectedId={setSelectedId}
                previewMode={previewMode}
                value={block["dg-foot-brand"] || "DARYAGANJ"}
                onChange={(val) => updateField("dg-foot-brand", val)}
                tag="h3"
                className="text-2xl sm:text-3xl font-black font-serif tracking-widest text-[#FFC772]"
                style={{ color: "#FFC772" }}
              />
              <span className="text-[10px] text-amber-200/90 font-mono tracking-widest uppercase">
                BY THE INVENTORS OF BUTTER CHICKEN &amp; DAL MAKHANI · ESTD 1947
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <a
              href="https://www.instagram.com/daryaganjrestaurants/"
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2 border border-[#FFC772] rounded-full text-xs font-bold text-[#FFC772] hover:bg-[#FFC772] hover:text-[#700D21] transition-all"
            >
              @daryaganjrestaurants
            </a>
          </div>
        </div>

        {/* Complete City Locations Grid matching daryaganj.com */}
        <div id="daryaganj-outlets-section" className="space-y-6">
          <div className="flex items-center justify-center gap-4">
            <div className="flex-1 h-px bg-[#FFC772]/40" />
            <ToolkitText
              id="dg-foot-loc-title"
              selectedId={selectedId}
              setSelectedId={setSelectedId}
              previewMode={previewMode}
              value={block["dg-foot-loc-title"] || "OUR LOCATIONS"}
              onChange={(val) => updateField("dg-foot-loc-title", val)}
              tag="h4"
              className="text-lg sm:text-xl font-bold font-serif uppercase tracking-widest text-[#FFC772]"
              style={{ color: "#FFC772" }}
            />
            <div className="flex-1 h-px bg-[#FFC772]/40" />
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6 pt-2">
            {OUTLETS_DATA.map((cityGroup, cIdx) => (
              <div key={cIdx} className="space-y-2">
                <h5 className="font-bold text-sm text-white font-serif border-b border-[#FFC772]/40 pb-1">
                  {cityGroup.city}
                </h5>
                <ul className="space-y-1.5 text-xs text-amber-100/90">
                  {cityGroup.places.map((p, pIdx) => (
                    <li key={pIdx} className="hover:text-white transition-colors cursor-pointer flex flex-col">
                      <span className="font-semibold text-amber-200">{p.name}</span>
                      <span className="text-[10px] text-amber-300/70">{p.desc}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom Legal Copyright */}
        <div className="pt-8 border-t border-[#FFC772]/20 flex flex-col sm:flex-row items-center justify-between text-xs text-amber-200/80 gap-4">
          <ToolkitText
            id="dg-foot-copy"
            selectedId={selectedId}
            setSelectedId={setSelectedId}
            previewMode={previewMode}
            value={block["dg-foot-copy"] || "Copyright © 2025 Daryaganj Hospitality PVT LTD. All Rights Reserved."}
            onChange={(val) => updateField("dg-foot-copy", val)}
            tag="p"
            style={{ color: "#FFE2A8" }}
          />
          <div className="flex items-center gap-4 text-[11px]">
            <span className="hover:underline cursor-pointer">Terms &amp; Conditions</span>
            <span>·</span>
            <span className="hover:underline cursor-pointer">Privacy Policy</span>
            <span>·</span>
            <span className="hover:underline cursor-pointer">Refund Policy</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
