import { useState, useEffect, useContext } from "react";
import { createPortal } from "react-dom";
import SiteLogoUploadModal from "./SiteLogoUploadModal.jsx";
import { PromptContext } from "../Editor.jsx";
import { getCartItems, subscribeCart } from "../utils/cartStore.js";
import {
  UtensilsCrossed, Plus, X, Pencil, Settings, Sparkles,
  Layout, Check, ExternalLink, ArrowRight, Eye, Palette,
  SlidersHorizontal, Upload, Trash2, RotateCcw, Type, Menu, ShoppingBag
} from "lucide-react";

export const HEADER_THEMES = [
  {
    id: "minimal",
    name: "Modern Minimal",
    desc: "Crisp white, bold black text & hairline border",
    bgClass: "bg-white border-b border-gray-200",
    textClass: "text-black",
    textColor: "#000000",
    navActive: "bg-black text-white font-semibold",
    navInactive: "text-black hover:bg-black/5 font-medium",
    badge: "border border-slate-400 text-black font-semibold",
    ctaBg: "#0f172a",
    ctaColor: "#ffffff",
    previewBg: "#ffffff",
    previewBorder: "#e2e8f0",
  },
  {
    id: "dark-studio",
    name: "Dark Studio",
    desc: "Obsidian backdrop, high contrast glow",
    bgClass: "bg-[#090d16] border-b border-gray-800/80",
    textClass: "text-white",
    textColor: "#ffffff",
    navActive: "bg-blue-600 text-white shadow-sm shadow-blue-500/30",
    navInactive: "text-gray-300 hover:bg-white/10 hover:text-white",
    badge: "border border-gray-700 text-gray-300",
    ctaBg: "#3b82f6",
    ctaColor: "#ffffff",
    previewBg: "#090d16",
    previewBorder: "#1e293b",
  },
  {
    id: "glass",
    name: "Glassmorphism",
    desc: "Translucent frosted glass with blurred backdrop",
    bgClass: "bg-white/70 backdrop-blur-md border-b border-white/60 shadow-xs",
    textClass: "text-gray-900",
    textColor: "#0f172a",
    navActive: "bg-gray-900/90 text-white shadow-xs backdrop-blur-xs",
    navInactive: "text-gray-700 hover:bg-black/5 hover:text-black",
    badge: "border border-black/10 text-gray-700",
    ctaBg: "#18181b",
    ctaColor: "#ffffff",
    previewBg: "rgba(255,255,255,0.85)",
    previewBorder: "#cbd5e1",
  },
  {
    id: "warm-cafe",
    name: "Warm Cafe / Bistro",
    desc: "Inviting ivory with espresso & amber tones",
    bgClass: "bg-[#fbf7ee] border-b border-[#e9ded0]",
    textClass: "text-[#2e190e]",
    textColor: "#2e190e",
    navActive: "bg-[#8b4513] text-[#fff8ee] shadow-xs",
    navInactive: "text-[#674431] hover:bg-[#ebdcc9] hover:text-[#2e190e]",
    badge: "border border-[#dfcdb7] text-[#674431]",
    ctaBg: "#b45309",
    ctaColor: "#ffffff",
    previewBg: "#fbf7ee",
    previewBorder: "#dfcdb7",
  },
  {
    id: "emerald",
    name: "Emerald Botanical",
    desc: "Deep rich forest green with mint and gold accents",
    bgClass: "bg-[#064e3b] border-b border-[#065f46]",
    textClass: "text-[#ecfdf5]",
    textColor: "#ecfdf5",
    navActive: "bg-[#10b981] text-[#064e3b] font-semibold shadow-xs",
    navInactive: "text-[#a7f3d0] hover:bg-[#047857] hover:text-white",
    badge: "border border-[#047857] text-[#a7f3d0]",
    ctaBg: "#f59e0b",
    ctaColor: "#000000",
    previewBg: "#064e3b",
    previewBorder: "#047857",
  },
  {
    id: "sunset",
    name: "Sunset Horizon",
    desc: "Radiant warm coral & amber gradient",
    bgClass: "bg-gradient-to-r from-rose-600 via-pink-600 to-amber-500 border-b border-rose-400/30",
    textClass: "text-white",
    textColor: "#ffffff",
    navActive: "bg-white text-rose-700 shadow-sm font-semibold",
    navInactive: "text-white/90 hover:bg-white/20 hover:text-white",
    badge: "border border-white/30 text-white",
    ctaBg: "#ffffff",
    ctaColor: "#be123c",
    previewBg: "linear-gradient(to right, #e11d48, #f59e0b)",
    previewBorder: "#fb7185",
  },
  {
    id: "custom",
    name: "Custom Palette",
    desc: "Fine-tune background and text colors freely",
    bgClass: "",
    textClass: "",
    textColor: "#1e293b",
    navActive: "bg-gray-900 text-white",
    navInactive: "hover:opacity-80",
    badge: "",
    ctaBg: "#2563eb",
    ctaColor: "#ffffff",
    previewBg: "#3b82f6",
    previewBorder: "#60a5fa",
  },
];

export const HEADER_LAYOUTS = [
  { id: "standard", label: "Standard", desc: "Logo left, navigation right" },
  { id: "centered", label: "Centered", desc: "Logo centered top, navigation below" },
  { id: "split", label: "Split Nav", desc: "Navigation left, logo center, CTA right" },
  { id: "floating", label: "Floating Pill", desc: "Rounded floating bar with glass padding" },
];

export const HEADER_COLOR_SWATCHES = [
  "#111827", "#374151", "#ffffff", "#2563eb",
  "#059669", "#d97706", "#dc2626", "#7c3aed"
];

export default function EditableSiteHeader({
  headerData = {},
  onUpdateHeader,
  siteName = "Untitled site",
  onUpdateSiteName,
  logo,
  onUpdateLogo,
  pages = [],
  currentPageId,
  onSelectPage,
  onAddPage,
  onRenamePage,
  onRemovePage,
  blocks = [],
  themeTextColor = "#000000",
  previewMode = false,
  deviceMode = "desktop",
  openFileBrowser,
  showToast,
  onDeleteHeader,
  siteId = "default",
  showCart = undefined,
}) {
  const data = {
    theme: "minimal",
    layout: "standard",
    customBgColor: "#000000",
    customTextColor: "#ffffff",
    textColor: "", // Custom override text color
    showLogo: true,
    showSiteName: true,
    showTagline: false,
    tagline: "Modern Dining & Experiences",
    showNav: true,
    showCta: true,
    ctaText: "Get in Touch",
    ctaUrl: "#",
    ctaStyle: "solid",
    ctaCustomBg: "#2563eb",
    ctaCustomColor: "#ffffff",
    isSticky: false,
    shadow: "sm",
    ...headerData,
  };

  const requestPrompt = useContext(PromptContext);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [logoModalOpen, setLogoModalOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const isMobile = deviceMode === "mobile";

  // Only restaurants, bakeries, food menus or sites with cart/menu have the cart enabled
  const isFoodSite =
    siteId === "saravana-bhavan" ||
    siteId === "punjab-grill" ||
    siteName?.toLowerCase().includes("saravana") ||
    siteName?.toLowerCase().includes("punjab") ||
    siteName?.toLowerCase().includes("baker") ||
    siteName?.toLowerCase().includes("bakery") ||
    siteName?.toLowerCase().includes("restaurant") ||
    siteName?.toLowerCase().includes("cafe") ||
    siteName?.toLowerCase().includes("diner") ||
    siteName?.toLowerCase().includes("bistro") ||
    siteName?.toLowerCase().includes("grill") ||
    blocks?.some((b) => b.type === "saravana-bhavan-menu" || b.type === "punjab-grill-menu" || b.type === "cafe-menu" || b.type === "menu" || b.type === "cart");

  const isCartVisible =
    data?.showCart !== undefined
      ? data.showCart
      : showCart !== undefined
      ? showCart
      : isFoodSite;

  // Cart store sync for live cart count and drawer triggering (only when cart is enabled)
  const [cartItems, setCartItems] = useState(() => (isCartVisible ? getCartItems(siteId) : []));
  useEffect(() => {
    if (!isCartVisible) return;
    setCartItems(getCartItems(siteId));
    return subscribeCart(siteId, (newItems) => setCartItems(newItems));
  }, [siteId, isCartVisible]);

  const totalCartCount = isCartVisible ? cartItems.reduce((sum, it) => sum + (it.qty || 1), 0) : 0;

  // Auto-close mobile menu when device mode changes or page changes
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [deviceMode, currentPageId]);

  // Close settings modal on Escape
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        setSettingsOpen(false);
        setMobileMenuOpen(false);
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const activeTheme = HEADER_THEMES.find((t) => t.id === data.theme) || HEADER_THEMES[0];
  const isFloating = data.layout === "floating";
  const isCustom = data.theme === "custom";

  // Exclude "Home" from header navigation links (clicking the logo/brand name already navigates to Home)
  const navPages = (pages || []).filter((p) => p.name?.trim().toLowerCase() !== "home");

  const update = (patch) => {
    onUpdateHeader?.({ ...data, ...patch });
  };

  // Background style computation
  const bgStyle = isCustom
    ? { backgroundColor: data.customBgColor || "#8d3a3a" }
    : {};

  // Computed Text Color:
  // 1. If custom theme is chosen, data.customTextColor is king!
  // 2. Otherwise if data.textColor override exists, use that.
  // 3. Otherwise if a preset header theme is selected, use activeTheme.textColor.
  // 4. Otherwise fall back to global themeTextColor.
  const effectiveTextColor = (isCustom && (data.customTextColor || data.textColor))
    ? (data.customTextColor || data.textColor)
    : (data.textColor || (isCustom ? data.customTextColor : activeTheme.textColor) || themeTextColor || "#000000");
  const textStyle = { color: effectiveTextColor, "--custom-text-color": effectiveTextColor };

  // Helper for CTA button styling
  const getCtaButtonClasses = () => {
    const styleMap = {
      solid: "bg-blue-600 hover:bg-blue-700 text-white rounded-xl shadow-xs",
      outline: "border-2 border-current hover:bg-black/5 rounded-xl font-medium",
      pill: "bg-blue-600 hover:bg-blue-700 text-white rounded-full shadow-xs",
      gradient: "bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-xl shadow-md",
    };
    return styleMap[data.ctaStyle] || styleMap.solid;
  };

  // Nav link active / inactive styling
  const getNavClasses = (isActive) => {
    if (isActive) {
      return isCustom
        ? "bg-black/20 font-semibold shadow-xs"
        : (activeTheme.navActive || "bg-gray-900 text-white shadow-xs font-semibold");
    }
    return isCustom
      ? "hover:bg-black/10 font-medium"
      : (activeTheme.navInactive || "hover:bg-black/5 text-gray-700");
  };

  // ── DELETION HANDLERS FOR EACH ELEMENT ──
  const handleDeleteLogo = (e) => {
    e?.stopPropagation();
    const prev = logo;
    onUpdateLogo?.(null);
    update({ showLogo: false });
    showToast?.("Logo removed", () => {
      onUpdateLogo?.(prev);
      update({ showLogo: true });
    });
  };

  const handleDeleteSiteName = (e) => {
    e?.stopPropagation();
    const prev = siteName;
    update({ showSiteName: false });
    showToast?.("Site name hidden", () => {
      update({ showSiteName: true });
      onUpdateSiteName?.(prev);
    });
  };

  const handleDeleteTagline = (e) => {
    e?.stopPropagation();
    update({ showTagline: false });
    showToast?.("Tagline deleted", () => update({ showTagline: true }));
  };

  const handleDeleteNav = (e) => {
    e?.stopPropagation();
    update({ showNav: false });
    showToast?.("Navigation bar hidden", () => update({ showNav: true }));
  };

  const handleDeleteCta = (e) => {
    e?.stopPropagation();
    update({ showCta: false });
    showToast?.("Header CTA button deleted", () => update({ showCta: true }));
  };

  return (
    <header
      id="editable-site-header"
      data-custom-color={isCustom || data.textColor ? "true" : undefined}
      style={{ "--custom-text-color": effectiveTextColor }}
      className={`relative group/header transition-all duration-200 ${
        data.isSticky ? "sticky top-0 z-40" : ""
      } ${
        isFloating
          ? "pt-3 px-4 pb-1"
          : ""
      }`}
    >
      {/* Container wrapper for layout types */}
      <div
        data-custom-color={isCustom || data.textColor ? "true" : undefined}
        style={{ ...bgStyle, ...textStyle, "--custom-text-color": effectiveTextColor }}
        className={`site-header-container transition-all duration-200 relative ${
          isFloating
            ? "max-w-5xl mx-auto rounded-2xl shadow-lg border border-gray-200/80 px-5 py-3 bg-white/90 backdrop-blur-md"
            : `${isCustom ? "" : activeTheme.bgClass} px-6 py-3.5 ${
                data.shadow === "sm" ? "shadow-xs" : data.shadow === "md" ? "shadow-md" : ""
              }`
        } ${isCustom ? "" : activeTheme.textClass}`}
      >
        {/* ── HOVER QUICK-ACTION FLOATING CHROME (Edit Mode only) ──
             Sits ABOVE the header bar (not overlapping nav links). Uses a
             scale-based reveal (not an instant pointer-events toggle) so it
             never "disappears" mid-click while you're moving the cursor onto
             it, but still collapses to zero size — and stops blocking clicks
             on the nav underneath — the instant the cursor actually leaves. */}
        {!previewMode && (
          <div
            data-header-chrome="true"
            className="absolute -top-11 right-4 flex items-center gap-1.5 origin-top-right scale-0 opacity-0 group-hover/header:scale-100 group-hover/header:opacity-100 focus-within:scale-100 focus-within:opacity-100 transition-all duration-150 z-30 pointer-events-auto bg-white/98 backdrop-blur-md p-1 rounded-xl shadow-lg border border-gray-200/90"
          >
            <span
              className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-lg shadow-2xs flex items-center gap-1"
              style={{ backgroundColor: "#2563eb", color: "#ffffff" }}
            >
              <Sparkles className="w-3 h-3" /> Header
            </span>

            {/* Quick Layout Switcher */}
            <div className="flex items-center gap-0.5">
              {HEADER_LAYOUTS.map((lay) => (
  <button
    key={lay.id}
    type="button"
    onClick={() => {
      update({ layout: lay.id });
      showToast?.(`Header layout: ${lay.label}`);
    }}
    className={`px-2 py-1 text-[11px] font-medium rounded-lg transition-colors focus:outline-none ${
      data.layout === lay.id
        ? "!bg-black !text-white font-bold shadow-2xs"
        : "text-slate-700 hover:text-slate-950 hover:bg-slate-100 font-semibold"
    }`}
    style={
      data.layout === lay.id
        ? { backgroundColor: "#000000", color: "#ffffff" }
        : undefined
    }
    data-toolbar-selected={data.layout === lay.id ? "true" : undefined}
    title={lay.desc}
  >
    {lay.label}
  </button>
))}
            </div>

            <div className="w-px h-4 bg-slate-300 mx-0.5" />

            {/* Header Settings Button */}
            <button
              onClick={() => setSettingsOpen((prev) => !prev)}
              className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-700 hover:text-slate-950 transition-all header-settings-container"
              title="Header Settings & Customization"
            >
              <Settings className="w-3.5 h-3.5 text-slate-700" />
            </button>

            {/* ── DELETE HEADER SECTION BUTTON ── */}
            {onDeleteHeader && (
              <button
                onClick={onDeleteHeader}
                className="p-1.5 rounded-lg hover:bg-red-50 text-red-600 transition-all"
                title="Delete Header section from page"
              >
                <Trash2 className="w-3.5 h-3.5 text-red-500" />
              </button>
            )}
          </div>
        )}

        {/* ── HEADER CONTENT BASED ON LAYOUT ── */}
        <div className="relative">
          {/* STANDARD & FLOATING LAYOUT */}
          {(data.layout === "standard" || data.layout === "floating") && (
            <div className="flex items-center justify-between gap-3 sm:gap-4 min-w-0">
              {/* Brand Logo & Title */}
              <div className="flex items-center gap-2 sm:gap-3 shrink-0 max-w-[45%] sm:max-w-none">
                {/* 1. Brand Logo with Upload & Delete Options */}
                {data.showLogo && (
                  logo ? (
                    <div className="relative group/logowrap shrink-0">
                      <button
                        onClick={() => !previewMode && setLogoModalOpen(true)}
                        disabled={previewMode}
                        title={previewMode ? undefined : "Click to change logo"}
                        className={`w-9 h-9 rounded-xl overflow-hidden bg-black/5 border border-black/10 flex items-center justify-center shrink-0 transition-all ${
                          previewMode ? "" : "hover:border-blue-500 hover:shadow-xs cursor-pointer group/logo"
                        }`}
                      >
                        <img src={logo} alt="Logo" className="w-full h-full object-contain" />
                      </button>
                      {!previewMode && (
                        <button
                          onClick={handleDeleteLogo}
                          title="Delete logo"
                          className="hidden group-hover/logowrap:flex absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-red-600 hover:bg-red-700 text-white items-center justify-center shadow-xs z-20"
                        >
                          <Trash2 className="w-2.5 h-2.5" />
                        </button>
                      )}
                    </div>
                  ) : !previewMode ? (
                    <button
                      type="button"
                      onClick={() => setLogoModalOpen(true)}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-xs font-semibold border border-dashed border-slate-300 hover:border-blue-500 hover:text-blue-600 hover:bg-blue-50/60 text-slate-500 transition-all cursor-pointer shadow-2xs group/uploadbtn shrink-0"
                      title="Upload brand logo"
                    >
                      <Upload className="w-3.5 h-3.5 text-slate-400 group-hover/uploadbtn:text-blue-600 transition-colors" />
                      <span>+ Upload Logo</span>
                    </button>
                  ) : null
                )}

                {/* 2. Site Name & Tagline with Delete Options */}
                <div className="min-w-0">
                  {data.showSiteName && (
                    <div className="relative group/namewrap flex items-center gap-1">
                      <input
                        value={siteName}
                        onChange={(e) => onUpdateSiteName?.(e.target.value)}
                        placeholder="Enter site name"
                        disabled={previewMode}
                        className="bg-transparent font-bold text-base outline-none tracking-tight truncate w-full min-w-0 max-w-[130px] sm:max-w-[170px] md:max-w-[210px] placeholder:opacity-50"
                        style={textStyle}
                      />
                      {!previewMode && (
                        <button
                          onClick={handleDeleteSiteName}
                          title="Hide site name"
                          className="opacity-0 group-hover/namewrap:opacity-100 text-gray-400 hover:text-red-500 p-0.5 transition-opacity"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                  )}

                  {data.showTagline && (
                    <div className="relative group/taglinewrap flex items-center gap-1">
                      <input
                        value={data.tagline}
                        onChange={(e) => update({ tagline: e.target.value })}
                        placeholder="Add a tagline"
                        disabled={previewMode}
                        className="block text-xs opacity-85 outline-none bg-transparent w-full min-w-0 max-w-[130px] sm:max-w-[170px] md:max-w-[210px] -mt-0.5 truncate"
                        style={textStyle}
                      />
                      {!previewMode && (
                        <button
                          onClick={handleDeleteTagline}
                          title="Delete tagline"
                          className="opacity-0 group-hover/taglinewrap:opacity-100 text-gray-400 hover:text-red-500 p-0.5 transition-opacity"
                        >
                          <Trash2 className="w-2.5 h-2.5" />
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {/* Desktop Navigation & CTA (Hidden on mobile) */}
              <div className={`min-w-0 flex items-center justify-end gap-2 sm:gap-3 flex-1 ${isMobile ? "!hidden" : "site-header-desktop-nav"}`}>
                {/* 3. Navigation Links with Delete Options */}
                {data.showNav && (
                  <div className="relative group/navwrap min-w-0 flex-1 flex justify-end">
                    <nav
                      className="flex items-center gap-1 sm:gap-1.5 flex-nowrap overflow-x-auto no-scrollbar max-w-full py-0.5"
                    >
                      {navPages.map((p) => (
                        <div key={p.id} className="relative group/navitem shrink-0">
                          <button
                            onClick={() => onSelectPage?.(p.id)}
                            onDoubleClick={() => !previewMode && onRenamePage?.(p.id)}
                                                        data-custom-color={isCustom || data.textColor ? "true" : undefined}
                            className={`px-2 sm:px-2.5 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-all whitespace-nowrap shrink-0 ${getNavClasses(
                              p.id === currentPageId
                            )}`}
                            style={p.id !== currentPageId || isCustom ? textStyle : {}}
                          >
                            {p.name}
                          </button>
                          {!previewMode && pages.length > 1 && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                onRemovePage?.(p.id);
                              }}
                              title="Delete page"
                              className="hidden group-hover/navitem:flex absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-gray-600 hover:bg-red-500 text-white items-center justify-center shadow-xs z-10"
                            >
                              <Trash2 className="w-2.5 h-2.5" />
                            </button>
                          )}
                        </div>
                      ))}
                      {!previewMode && (
                        <button
                          onClick={onAddPage}
                          title="Add page"
                          className="w-7 h-7 rounded-lg flex items-center justify-center opacity-60 hover:opacity-100 hover:bg-black/5 transition-colors shrink-0"
                          style={textStyle}
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                      )}
                    </nav>
                    {!previewMode && (
                      <button
                        onClick={handleDeleteNav}
                        title="Hide navigation bar"
                        className="opacity-0 group-hover/navwrap:opacity-100 absolute -bottom-4 right-0 text-[10px] text-gray-400 hover:text-red-500 flex items-center gap-0.5 transition-opacity"
                      >
                        <Trash2 className="w-2.5 h-2.5" />
                        <span>Hide nav</span>
                      </button>
                    )}
                  </div>
                )}

                {/* 4. Header CTA Button with Delete Option */}
                {data.showCta && (
                  <div className="relative group/ctawrap shrink-0">
                    {previewMode ? (
                      <a
                        data-header-cta="true"
                        href={data.ctaUrl || "#"}
                        onClick={(e) => {
                          if (data.ctaText.toLowerCase().includes("order") || !data.ctaUrl || data.ctaUrl === "#") {
                            e.preventDefault();
                            window.dispatchEvent(new CustomEvent("open_site_cart_drawer"));
                          }
                        }}
                        className={`px-3.5 sm:px-4 py-1.5 text-xs sm:text-sm font-semibold transition-all inline-flex items-center gap-1.5 ${getCtaButtonClasses()}`}
                        style={
                          data.ctaStyle !== "gradient" && data.ctaStyle !== "outline"
                            ? { backgroundColor: data.ctaColor, color: data.ctaTextColor }
                            : {}
                        }
                      >
                        <span>{data.ctaText}</span>
                        <ArrowRight className="w-3.5 h-3.5 opacity-80" />
                      </a>
                    ) : (
                      <button
                        data-header-cta="true"
                        onClick={async (e) => {
                          if (data.ctaText.toLowerCase().includes("order")) {
                            window.dispatchEvent(new CustomEvent("open_site_cart_drawer"));
                            return;
                          }
                          const next = await requestPrompt("Edit CTA Button Label", data.ctaText);
                          if (next !== null && next.trim()) update({ ctaText: next.trim() });
                        }}
                        className={`px-3.5 sm:px-4 py-1.5 text-xs sm:text-sm font-semibold transition-all inline-flex items-center gap-1.5 ${getCtaButtonClasses()}`}
                        style={
                          data.ctaStyle !== "gradient" && data.ctaStyle !== "outline"
                            ? { backgroundColor: data.ctaColor, color: data.ctaTextColor }
                            : {}
                        }
                        title={data.ctaText.toLowerCase().includes("order") ? "Click to open Cart Drawer" : "Click to edit CTA button text"}
                      >
                        <span>{data.ctaText}</span>
                        <ArrowRight className="w-3.5 h-3.5 opacity-80" />
                      </button>
                    )}
                    {!previewMode && (
                      <button
                        onClick={handleDeleteCta}
                        title="Delete CTA button"
                        className="hidden group-hover/ctawrap:flex absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-red-600 hover:bg-red-700 text-white items-center justify-center shadow-xs z-20"
                      >
                        <Trash2 className="w-2.5 h-2.5" />
                      </button>
                    )}
                  </div>
                )}

                {/* 5. Header Food Cart Icon Button */}
                {isCartVisible && (
                  <div className="relative group/cartbtn shrink-0">
                    <button
                      type="button"
                      onClick={() => window.dispatchEvent(new CustomEvent("open_site_cart_drawer"))}
                      className="relative flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border border-white/20 transition-all shadow-xs shrink-0 cursor-pointer hover:scale-105 active:scale-95"
                      style={
                        data.theme === "emerald" || isCustom
                          ? { backgroundColor: "#1e6621", color: "#ffffff" }
                          : { backgroundColor: "#0f172a", color: "#ffffff" }
                      }
                      title="View Food Cart"
                    >
                      <ShoppingBag className="w-3.5 h-3.5 text-amber-300" />
                      <span className="hidden sm:inline">Cart</span>
                      {totalCartCount > 0 && (
                        <span className="w-4 h-4 rounded-full bg-amber-400 text-emerald-950 font-black text-[10px] flex items-center justify-center shadow-xs">
                          {totalCartCount}
                        </span>
                      )}
                    </button>
                    {!previewMode && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          update({ showCart: false });
                          showToast?.("Cart button hidden from navbar", () => update({ showCart: true }));
                        }}
                        title="Hide cart button from navbar"
                        className="hidden group-hover/cartbtn:flex absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-red-600 hover:bg-red-700 text-white items-center justify-center shadow-xs z-20 cursor-pointer"
                      >
                        <Trash2 className="w-2.5 h-2.5" />
                      </button>
                    )}
                  </div>
                )}
              </div>

              {/* Mobile Burger Toggle Button (Shown on mobile screens & deviceMode === 'mobile') */}
              <div className={`items-center gap-2 ${isMobile ? "!flex" : "site-header-burger-btn"}`}>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen((prev) => !prev)}
                  className="p-2 rounded-xl border border-black/15 hover:bg-black/5 active:scale-95 transition-all flex items-center justify-center cursor-pointer shadow-2xs"
                  style={textStyle}
                  aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
                  title={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
                >
                  {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
                </button>
              </div>
            </div>
          )}

          {/* CENTERED LAYOUT */}
          {data.layout === "centered" && (
            <div className="flex flex-col items-center justify-center text-center gap-3">
              <div className="flex items-center justify-between w-full md:justify-center gap-3">
                <div className="flex items-center justify-center gap-3">
                  {data.showLogo && (
                    logo ? (
                      <div className="relative group/logowrap">
                        <button
                          onClick={() => !previewMode && setLogoModalOpen(true)}
                          disabled={previewMode}
                          title={previewMode ? undefined : "Click to change logo"}
                          className="w-10 h-10 rounded-xl overflow-hidden bg-black/5 border border-black/10 flex items-center justify-center hover:border-blue-500 transition-all cursor-pointer"
                        >
                          <img src={logo} alt="Logo" className="w-full h-full object-contain" />
                        </button>
                        {!previewMode && (
                          <button
                            onClick={handleDeleteLogo}
                            title="Delete logo"
                            className="hidden group-hover/logowrap:flex absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-red-600 hover:bg-red-700 text-white items-center justify-center shadow-xs"
                          >
                            <Trash2 className="w-2.5 h-2.5" />
                          </button>
                        )}
                      </div>
                    ) : !previewMode ? (
                      <button
                        type="button"
                        onClick={() => setLogoModalOpen(true)}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-xs font-semibold border border-dashed border-slate-300 hover:border-blue-500 hover:text-blue-600 hover:bg-blue-50/60 text-slate-500 transition-all cursor-pointer shadow-2xs group/uploadbtn shrink-0"
                        title="Upload brand logo"
                      >
                        <Upload className="w-3.5 h-3.5 text-slate-400 group-hover/uploadbtn:text-blue-600 transition-colors" />
                        <span>+ Upload Logo</span>
                      </button>
                    ) : null
                  )}

                  {data.showSiteName && (
                    <div className="relative group/namewrap flex items-center gap-1">
                      <input
                        value={siteName}
                        onChange={(e) => onUpdateSiteName?.(e.target.value)}
                        placeholder="Enter site name"
                        disabled={previewMode}
                        className="bg-transparent font-bold text-base sm:text-lg outline-none tracking-tight text-left sm:text-center placeholder:opacity-50 truncate max-w-[200px]"
                        style={textStyle}
                      />
                      {!previewMode && (
                        <button
                          onClick={handleDeleteSiteName}
                          title="Hide site name"
                          className="opacity-0 group-hover/namewrap:opacity-100 text-gray-400 hover:text-red-500 p-0.5"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                  )}
                </div>

                {/* Mobile Burger Toggle for Centered Layout */}
                <div className={`items-center ${isMobile ? "!flex" : "site-header-burger-btn"}`}>
                  <button
                    type="button"
                    onClick={() => setMobileMenuOpen((prev) => !prev)}
                    className="p-2 rounded-xl border border-black/15 hover:bg-black/5 active:scale-95 transition-all flex items-center justify-center cursor-pointer shadow-2xs"
                    style={textStyle}
                    aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
                  >
                    {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
                  </button>
                </div>
              </div>

              {data.showTagline && (
                <div className="relative group/taglinewrap flex items-center justify-center gap-1 -mt-2">
                  <input
                    value={data.tagline}
                    onChange={(e) => update({ tagline: e.target.value })}
                    placeholder="Add a tagline"
                    disabled={previewMode}
                    className="block text-xs opacity-85 outline-none bg-transparent text-center"
                    style={textStyle}
                  />
                  {!previewMode && (
                    <button
                      onClick={handleDeleteTagline}
                      title="Delete tagline"
                      className="opacity-0 group-hover/taglinewrap:opacity-100 text-gray-400 hover:text-red-500 p-0.5"
                    >
                      <Trash2 className="w-2.5 h-2.5" />
                    </button>
                  )}
                </div>
              )}

              {/* Centered Desktop Navigation (Hidden on mobile) */}
              {data.showNav && (
                <nav className={`items-center gap-1.5 flex-wrap justify-center pt-1 ${isMobile ? "!hidden" : "site-header-desktop-nav"}`}>
                  {navPages.map((p) => (
                    <div key={p.id} className="relative group/navitem">
                      <button
                        onClick={() => onSelectPage?.(p.id)}
                        onDoubleClick={() => !previewMode && onRenamePage?.(p.id)}
                        data-custom-color={isCustom || data.textColor ? "true" : undefined}
                        className={`px-3 py-1 rounded-lg text-sm font-medium transition-all ${getNavClasses(
                          p.id === currentPageId
                        )}`}
                        style={p.id !== currentPageId || isCustom ? textStyle : {}}
                      >
                        {p.name}
                      </button>
                      {!previewMode && pages.length > 1 && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onRemovePage?.(p.id);
                          }}
                          className="hidden group-hover/navitem:flex absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-gray-600 hover:bg-red-500 text-white items-center justify-center shadow-xs"
                        >
                          <Trash2 className="w-2.5 h-2.5" />
                        </button>
                      )}
                    </div>
                  ))}
                </nav>
              )}
            </div>
          )}

          {/* SPLIT NAV LAYOUT */}
          {data.layout === "split" && (
            <div>
              {/* Desktop Split (3 columns) */}
              <div className={`grid-cols-3 items-center gap-4 min-w-0 ${isMobile ? "!hidden" : "site-header-desktop-nav grid"}`}>
                {/* Left: Nav */}
                <div className="flex items-center gap-1 min-w-0">
                  {data.showNav && (
                    <nav className="flex items-center gap-1 flex-nowrap overflow-x-auto no-scrollbar max-w-full py-0.5">
                      {navPages.map((p) => (
                        <div key={p.id} className="relative group/navitem shrink-0">
                          <button
                            onClick={() => onSelectPage?.(p.id)}
                            onDoubleClick={() => !previewMode && onRenamePage?.(p.id)}
                            data-custom-color={isCustom || data.textColor ? "true" : undefined}
                            className={`px-2.5 py-1 rounded-lg text-xs sm:text-sm font-medium transition-all whitespace-nowrap shrink-0 ${getNavClasses(
                              p.id === currentPageId
                            )}`}
                            style={p.id !== currentPageId || isCustom ? textStyle : {}}
                          >
                            {p.name}
                          </button>
                          {!previewMode && pages.length > 1 && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                onRemovePage?.(p.id);
                              }}
                              className="hidden group-hover/navitem:flex absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-gray-600 hover:bg-red-500 text-white items-center justify-center shadow-xs"
                            >
                              <Trash2 className="w-2.5 h-2.5" />
                            </button>
                          )}
                        </div>
                      ))}
                    </nav>
                  )}
                </div>

                {/* Center: Brand */}
                <div className="flex items-center justify-center gap-2 text-center shrink-0 min-w-0">
                  {data.showLogo && (
                    logo ? (
                      <div className="relative group/logowrap">
                        <button
                          onClick={() => !previewMode && setLogoModalOpen(true)}
                          disabled={previewMode}
                          title={previewMode ? undefined : "Click to change logo"}
                          className="w-8 h-8 rounded-lg overflow-hidden bg-black/5 border border-black/10 flex items-center justify-center hover:border-blue-500 transition-all cursor-pointer"
                        >
                          <img src={logo} alt="Logo" className="w-full h-full object-contain" />
                        </button>
                        {!previewMode && (
                          <button
                            onClick={handleDeleteLogo}
                            title="Delete logo"
                            className="hidden group-hover/logowrap:flex absolute -top-1.5 -right-1.5 w-3.5 h-3.5 rounded-full bg-red-600 hover:bg-red-700 text-white items-center justify-center shadow-xs"
                          >
                            <Trash2 className="w-2.5 h-2.5" />
                          </button>
                        )}
                      </div>
                    ) : !previewMode ? (
                      <button
                        type="button"
                        onClick={() => setLogoModalOpen(true)}
                        className="inline-flex items-center gap-1.5 px-2 py-1 rounded-lg text-xs font-semibold border border-dashed border-slate-300 hover:border-blue-500 hover:text-blue-600 hover:bg-blue-50/60 text-slate-500 transition-all cursor-pointer shadow-2xs group/uploadbtn shrink-0"
                        title="Upload brand logo"
                      >
                        <Upload className="w-3 h-3 text-slate-400 group-hover/uploadbtn:text-blue-600 transition-colors" />
                        <span>+ Logo</span>
                      </button>
                    ) : null
                  )}
                  {data.showSiteName && (
                    <input
                      value={siteName}
                      onChange={(e) => onUpdateSiteName?.(e.target.value)}
                      placeholder="Site name"
                      disabled={previewMode}
                      className="bg-transparent font-bold text-base outline-none tracking-tight text-center truncate max-w-[160px]"
                      style={textStyle}
                    />
                  )}
                </div>

                {/* Right: CTA */}
                <div className="flex items-center justify-end gap-2 shrink-0">
                  {data.showCta && (
                    <div className="relative group/ctawrap">
                      <button
                        data-header-cta="true"
                        onClick={async () => {
                          if (previewMode) return;
                          const next = await requestPrompt("Edit CTA Button Label", data.ctaText);
                          if (next !== null && next.trim()) update({ ctaText: next.trim() });
                        }}
                        className={`px-4 py-1.5 text-xs sm:text-sm font-semibold transition-all inline-flex items-center gap-1.5 ${getCtaButtonClasses()}`}
                        style={
                          data.ctaStyle !== "gradient" && data.ctaStyle !== "outline"
                            ? { backgroundColor: data.ctaColor, color: data.ctaTextColor }
                            : {}
                        }
                      >
                        <span>{data.ctaText}</span>
                        <ArrowRight className="w-3.5 h-3.5 opacity-80" />
                      </button>
                      {!previewMode && (
                        <button
                          onClick={handleDeleteCta}
                          title="Delete CTA button"
                          className="hidden group-hover/ctawrap:flex absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-red-600 hover:bg-red-700 text-white items-center justify-center shadow-xs"
                        >
                          <Trash2 className="w-2.5 h-2.5" />
                        </button>
                      )}
                    </div>
                  )}

                  {isCartVisible && (
                    <button
                      type="button"
                      onClick={() => window.dispatchEvent(new CustomEvent("open_site_cart_drawer"))}
                      className="relative flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border border-white/20 transition-all shadow-xs shrink-0 cursor-pointer hover:scale-105 active:scale-95"
                      style={
                        data.theme === "emerald" || isCustom
                          ? { backgroundColor: "#1e6621", color: "#ffffff" }
                          : { backgroundColor: "#0f172a", color: "#ffffff" }
                      }
                      title="View Food Cart"
                    >
                      <ShoppingBag className="w-3.5 h-3.5 text-amber-300" />
                      <span className="hidden sm:inline">Cart</span>
                      {totalCartCount > 0 && (
                        <span className="w-4 h-4 rounded-full bg-amber-400 text-emerald-950 font-black text-[10px] flex items-center justify-center shadow-xs">
                          {totalCartCount}
                        </span>
                      )}
                    </button>
                  )}
                </div>
              </div>

              {/* Mobile Split alternative (Brand left, Burger right) */}
              <div className={`items-center justify-between w-full ${isMobile ? "!flex" : "site-header-burger-btn"}`}>
                <div className="flex items-center gap-2.5 min-w-0">
                  {data.showLogo && (
                    <button
                      onClick={() => !previewMode && setLogoModalOpen(true)}
                      disabled={previewMode}
                      className="w-8 h-8 rounded-lg overflow-hidden bg-black/5 border border-black/10 flex items-center justify-center shrink-0 cursor-pointer"
                      title="Brand logo"
                    >
                      {logo ? (
                        <img src={logo} alt="Logo" className="w-full h-full object-contain" />
                      ) : (
                        <Upload className="w-3.5 h-3.5 opacity-60" />
                      )}
                    </button>
                  )}
                  {data.showSiteName && (
                    <input
                      value={siteName}
                      onChange={(e) => onUpdateSiteName?.(e.target.value)}
                      placeholder="Site name"
                      disabled={previewMode}
                      className="bg-transparent font-bold text-base outline-none tracking-tight truncate max-w-[180px]"
                      style={textStyle}
                    />
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen((prev) => !prev)}
                  className="p-2 rounded-xl border border-black/15 hover:bg-black/5 active:scale-95 transition-all flex items-center justify-center cursor-pointer shadow-2xs"
                  style={textStyle}
                  aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
                >
                  {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
                </button>
              </div>
            </div>
          )}

          {/* ── MOBILE BURGER MENU DRAWER (Shown on mobile when toggled open) ── */}
          {mobileMenuOpen && (
            <div
              className="site-header-mobile-drawer mobile-menu-drawer-enter mt-3 pt-3 border-t border-black/10 flex flex-col gap-2.5 transition-all"
              style={textStyle}
            >
              {/* Mobile Navigation Links */}
              {data.showNav && (
                <nav className="flex flex-col gap-1">
                  {navPages.map((p) => {
                    const isActive = p.id === currentPageId;
                    return (
                      <div key={p.id} className="relative group/mobilenav flex items-center justify-between">
                        <button
                          type="button"
                          onClick={() => {
                            onSelectPage?.(p.id);
                            setMobileMenuOpen(false);
                          }}
                          onDoubleClick={() => !previewMode && onRenamePage?.(p.id)}
                          data-custom-color={isCustom || data.textColor ? "true" : undefined}
                          className={`w-full text-left px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-all flex items-center justify-between ${
                            isActive
                              ? "bg-black/20 font-semibold shadow-xs"
                              : "hover:bg-black/5"
                          }`}
                          style={!isActive || isCustom ? textStyle : {}}
                        >
                          <span>{p.name}</span>
                          {isActive && <Check className="w-4 h-4" />}
                        </button>
                        {!previewMode && pages.length > 1 && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onRemovePage?.(p.id);
                            }}
                            title="Delete page"
                            className="ml-1 p-2 text-gray-400 hover:text-red-500 rounded-lg transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    );
                  })}
                  {!previewMode && (
                    <button
                      type="button"
                      onClick={() => {
                        onAddPage?.();
                      }}
                      className="w-full text-left px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 opacity-70 hover:opacity-100 hover:bg-black/5 transition-all mt-1"
                      style={textStyle}
                    >
                      <Plus className="w-4 h-4" />
                      <span>Add new page</span>
                    </button>
                  )}
                </nav>
              )}

              {/* Mobile CTA Button */}
              {data.showCta && (
                <div className="pt-2 border-t border-black/5 mt-1">
                  {previewMode ? (
                    <a
                      data-header-cta="true"
                      href={data.ctaUrl || "#"}
                      onClick={() => setMobileMenuOpen(false)}
                      className={`w-full py-2.5 px-4 text-sm font-semibold transition-all flex items-center justify-center gap-2 ${getCtaButtonClasses()}`}
                      style={
                        data.ctaStyle !== "gradient" && data.ctaStyle !== "outline"
                          ? { backgroundColor: data.ctaColor, color: data.ctaTextColor }
                          : {}
                      }
                    >
                      <span>{data.ctaText}</span>
                      <ArrowRight className="w-4 h-4" />
                    </a>
                  ) : (
                    <button
                      data-header-cta="true"
                      type="button"
                      onClick={async () => {
                        const next = await requestPrompt("Edit CTA Button Label", data.ctaText);
                        if (next !== null && next.trim()) update({ ctaText: next.trim() });
                      }}
                      className={`w-full py-2.5 px-4 text-sm font-semibold transition-all flex items-center justify-center gap-2 ${getCtaButtonClasses()}`}
                      style={
                        data.ctaStyle !== "gradient" && data.ctaStyle !== "outline"
                          ? { backgroundColor: data.ctaColor, color: data.ctaTextColor }
                          : {}
                      }
                    >
                      <span>{data.ctaText}</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  )}
                </div>
              )}

              {/* Mobile Food Cart Button */}
              {isCartVisible && (
                <div className="pt-2 border-t border-black/5 mt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      window.dispatchEvent(new CustomEvent("open_site_cart_drawer"));
                    }}
                    className="w-full py-2.5 px-4 text-sm font-bold rounded-xl flex items-center justify-center gap-2 shadow-xs cursor-pointer active:scale-95 transition-all"
                    style={
                      data.theme === "emerald" || isCustom
                        ? { backgroundColor: "#1e6621", color: "#ffffff" }
                        : { backgroundColor: "#0f172a", color: "#ffffff" }
                    }
                  >
                    <ShoppingBag className="w-4 h-4 text-amber-300" />
                    <span>View Food Cart</span>
                    {totalCartCount > 0 && (
                      <span className="w-5 h-5 rounded-full bg-amber-400 text-emerald-950 font-black text-xs flex items-center justify-center shadow-xs">
                        {totalCartCount}
                      </span>
                    )}
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* ── HEADER SETTINGS MODAL ── */}
      {!previewMode && settingsOpen && typeof document !== "undefined" && createPortal(
        <div
          data-header-modal="true"
          data-modal="true"
          onClick={() => setSettingsOpen(false)}
          className="fixed inset-0 z-[999999] flex items-center justify-center bg-black/60 backdrop-blur-md p-4 animate-in fade-in duration-150 overflow-y-auto"
        >
          <div
            data-header-modal="true"
            data-modal="true"
            onClick={(e) => e.stopPropagation()}
            style={{ color: "#0f172a" }}
            className="bg-white/95 backdrop-blur-2xl text-slate-900 rounded-2xl sm:rounded-3xl shadow-[0_25px_60px_-15px_rgba(0,0,0,0.35),0_0_0_1px_rgba(255,255,255,0.8)] border border-white/70 w-full max-w-lg overflow-hidden animate-in zoom-in-95 duration-150 my-auto max-h-[86vh] flex flex-col"
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 bg-slate-50/50">
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="w-5 h-5 text-blue-600" />
                <div>
                  <h3 className="font-bold text-gray-900 text-sm">Header Customization</h3>
                  <p className="text-xs text-gray-500">Theme, text color, layouts & element visibility</p>
                </div>
              </div>
              <button
                onClick={() => setSettingsOpen(false)}
                className="w-8 h-8 rounded-lg hover:bg-gray-200/70 flex items-center justify-center text-gray-500"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-5 max-h-[75vh] overflow-y-auto">
              {/* 1. Header Theme Presets */}
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">
                  Theme Preset
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {HEADER_THEMES.map((th) => {
                    const isSelected = data.theme === th.id;
                    return (
                      <button
                        key={th.id}
                        type="button"
                        onClick={() => update({ theme: th.id })}
                        className={`p-3 rounded-xl border text-left flex items-start gap-2.5 transition-all ${
                          isSelected
                            ? "border-blue-500 bg-blue-50/40 ring-2 ring-blue-500/20"
                            : "border-gray-200 hover:border-gray-300 hover:bg-gray-50"
                        }`}
                      >
                        <span
                          className="w-5 h-5 rounded-full border border-gray-300 shrink-0 shadow-2xs mt-0.5"
                          style={{ background: th.previewBg }}
                        />
                        <div className="min-w-0 flex-1">
                          <div className="text-xs font-semibold text-gray-900">{th.name}</div>
                          <div className="text-[10px] text-gray-500 truncate">{th.desc}</div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 2. Text Colour Settings */}
              <div className="border-t border-gray-100 pt-4 space-y-2">
                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider">
                  Text Colour
                </label>
                <div className="flex flex-wrap gap-2 items-center">
                  {HEADER_COLOR_SWATCHES.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => update({ textColor: c })}
                      className={`w-7 h-7 rounded-full border shadow-2xs transition-transform hover:scale-110 flex items-center justify-center ${
                        effectiveTextColor.toLowerCase() === c.toLowerCase()
                          ? "ring-2 ring-blue-500 scale-110"
                          : "border-gray-200"
                      }`}
                      style={{ backgroundColor: c }}
                      title={c}
                    >
                      {effectiveTextColor.toLowerCase() === c.toLowerCase() && (
                        <Check className={`w-3.5 h-3.5 ${c === "#ffffff" ? "text-black" : "text-white"}`} />
                      )}
                    </button>
                  ))}
                </div>
                <div className="flex items-center gap-2 pt-1">
                  <label className="flex items-center gap-2 text-xs text-gray-600 cursor-pointer bg-gray-50 border border-gray-200 px-3 py-1.5 rounded-xl">
                    <input
                      type="color"
                      value={effectiveTextColor}
                      onChange={(e) => update({ textColor: e.target.value })}
                      className="w-5 h-5 rounded cursor-pointer border-0 p-0"
                    />
                    <span className="font-mono text-xs uppercase">{effectiveTextColor}</span>
                  </label>
                  <button
                    type="button"
                    onClick={() => update({ textColor: "" })}
                    className="text-xs text-gray-500 hover:text-gray-800 font-medium px-2.5 py-1.5 rounded-lg border border-gray-200 hover:bg-gray-50"
                  >
                    Reset to theme default
                  </button>
                </div>
              </div>

              {/* 3. Header Element Toggles & Deletion */}
              <div className="border-t border-gray-100 pt-4 space-y-3">
                <div className="text-xs font-bold text-gray-700 uppercase tracking-wider">
                  Header Elements & Visibility
                </div>

                <div className="p-3 bg-slate-50 border border-slate-200/80 rounded-xl space-y-2.5">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-xs font-semibold text-slate-800">Brand Logo</div>
                      <div className="text-[10px] text-slate-500">Show or customize the website logo in the header</div>
                    </div>
                    <input
                      type="checkbox"
                      checked={data.showLogo}
                      onChange={(e) => update({ showLogo: e.target.checked })}
                      className="w-4 h-4 accent-blue-600 rounded cursor-pointer"
                    />
                  </div>

                  {data.showLogo && (
                    <div className="pt-2 border-t border-slate-200/60 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5">
                        <div className="w-10 h-10 rounded-xl bg-white border border-slate-200 shadow-2xs flex items-center justify-center overflow-hidden p-1">
                          {logo ? (
                            <img src={logo} alt="Logo" className="w-full h-full object-contain" />
                          ) : (
                            <UtensilsCrossed className="w-4 h-4 text-slate-400" />
                          )}
                        </div>
                        <div>
                          <div className="text-xs font-semibold text-slate-800">
                            {logo ? "Custom Logo Configured" : "Default Icon Used"}
                          </div>
                          <div className="text-[10px] text-slate-400">
                            {logo ? "Click change to update" : "Upload your PNG, SVG, or choose a preset"}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setLogoModalOpen(true)}
                          className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition-all shadow-xs flex items-center gap-1 cursor-pointer"
                        >
                          <Upload className="w-3.5 h-3.5" />
                          <span>{logo ? "Change" : "Upload"}</span>
                        </button>
                        {logo && (
                          <button
                            type="button"
                            onClick={handleDeleteLogo}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                            title="Remove logo"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between p-2 rounded-lg bg-gray-50">
                  <span className="text-xs font-medium text-gray-800">Site Title</span>
                  <input
                    type="checkbox"
                    checked={data.showSiteName}
                    onChange={(e) => update({ showSiteName: e.target.checked })}
                    className="w-4 h-4 accent-blue-600 rounded cursor-pointer"
                  />
                </div>

                <div className="flex items-center justify-between p-2 rounded-lg bg-gray-50">
                  <span className="text-xs font-medium text-gray-800">Brand Tagline</span>
                  <input
                    type="checkbox"
                    checked={data.showTagline}
                    onChange={(e) => update({ showTagline: e.target.checked })}
                    className="w-4 h-4 accent-blue-600 rounded cursor-pointer"
                  />
                </div>

                <div className="flex items-center justify-between p-2 rounded-lg bg-gray-50">
                  <span className="text-xs font-medium text-gray-800">Navigation Bar</span>
                  <input
                    type="checkbox"
                    checked={data.showNav}
                    onChange={(e) => update({ showNav: e.target.checked })}
                    className="w-4 h-4 accent-blue-600 rounded cursor-pointer"
                  />
                </div>

                <div className="flex items-center justify-between p-2 rounded-lg bg-gray-50">
                  <span className="text-xs font-medium text-gray-800">CTA Action Button</span>
                  <input
                    type="checkbox"
                    checked={data.showCta}
                    onChange={(e) => update({ showCta: e.target.checked })}
                    className="w-4 h-4 accent-blue-600 rounded cursor-pointer"
                  />
                </div>

                <div className="flex items-center justify-between p-2 rounded-lg bg-gray-50">
                  <div className="flex items-center gap-2">
                    <ShoppingBag className="w-4 h-4 text-emerald-600" />
                    <div>
                      <div className="text-xs font-medium text-gray-800">Cart Button in Navbar</div>
                      <div className="text-[10px] text-gray-500">Show cart icon button &amp; badge in header</div>
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={isCartVisible}
                    onChange={(e) => update({ showCart: e.target.checked })}
                    className="w-4 h-4 accent-emerald-600 rounded cursor-pointer"
                  />
                </div>
              </div>

              {/* 4. Delete Header Section */}
              {onDeleteHeader && (
                <div className="border-t border-gray-100 pt-4 flex items-center justify-between">
                  <div>
                    <div className="text-xs font-semibold text-red-600">Delete Header Section</div>
                    <div className="text-[11px] text-gray-400">Remove the header navigation from this site</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setSettingsOpen(false);
                      onDeleteHeader();
                    }}
                    className="px-3 py-1.5 bg-red-50 hover:bg-red-100 text-red-600 rounded-lg text-xs font-semibold transition-colors flex items-center gap-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete Section</span>
                  </button>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="px-6 py-3.5 bg-gray-50 border-t border-gray-100 flex justify-end">
              <button
                onClick={() => {
                  setSettingsOpen(false);
                  showToast?.("Header settings saved");
                }}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-semibold shadow-xs"
              >
                Done
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}

      {/* ── BRAND LOGO UPLOAD & CUSTOMIZATION MODAL ── */}
      <SiteLogoUploadModal
        isOpen={logoModalOpen}
        onClose={() => setLogoModalOpen(false)}
        currentLogo={logo}
        onSaveLogo={(newLogo) => {
          onUpdateLogo?.(newLogo);
          update({ showLogo: true });
          showToast?.("Brand logo updated successfully");
        }}
        onRemoveLogo={() => {
          onUpdateLogo?.(null);
          showToast?.("Brand logo removed");
        }}
      />
    </header>
  );
}