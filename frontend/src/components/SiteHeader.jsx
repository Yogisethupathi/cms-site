import { useState, useContext } from "react";
import {
  UtensilsCrossed, Plus, X, Pencil, Settings, Sparkles,
  Layout, Check, ExternalLink, ArrowRight, Eye, Palette,
  SlidersHorizontal, Upload, Trash2
} from "lucide-react";
import { PromptContext } from "../Editor.jsx";

export const HEADER_THEMES = [
  {
    id: "minimal",
    name: "Modern Minimal",
    desc: "Crisp white, slate text & hairline border",
    bgClass: "bg-white border-b border-gray-100",
    textClass: "text-gray-800",
    navActive: "bg-gray-900 text-white",
    navInactive: "text-gray-600 hover:bg-gray-100 hover:text-gray-900",
    badge: "border border-gray-200 text-gray-700",
    ctaBg: "#2563eb",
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

export default function SiteHeader({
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
  previewMode = false,
  openFileBrowser,
  showToast,
}) {
  const data = {
    theme: "minimal",
    layout: "standard",
    customBgColor: "#ffffff",
    customTextColor: "#1e293b",
    showTagline: false,
    tagline: "Modern Dining & Experiences",
    showCta: true,
    ctaText: "Get in Touch",
    ctaUrl: "#",
    ctaStyle: "solid", // "solid" | "outline" | "pill" | "gradient"
    ctaColor: "#2563eb",
    ctaTextColor: "#ffffff",
    isSticky: false,
    showBorder: true,
    shadow: "none", // "none" | "sm" | "md"
    ...headerData,
  };

  const requestPrompt = useContext(PromptContext);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [themePopoverOpen, setThemePopoverOpen] = useState(false);

  const activeTheme = HEADER_THEMES.find((t) => t.id === data.theme) || HEADER_THEMES[0];

  const update = (patch) => {
    onUpdateHeader?.({ ...data, ...patch });
  };

  // Resolve styles depending on theme & custom overrides
  const isCustom = data.theme === "custom";
  const bgStyle = isCustom ? { backgroundColor: data.customBgColor } : {};
  const textStyle = isCustom ? { color: data.customTextColor } : {};

  // CTA button styling
  const getCtaButtonClasses = () => {
    switch (data.ctaStyle) {
      case "outline":
        return "border border-current hover:bg-black/5 hover:shadow-xs";
      case "pill":
        return "rounded-full shadow-xs hover:shadow hover:scale-[1.02] active:scale-95";
      case "gradient":
        return "bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 text-white shadow-md hover:shadow-lg hover:scale-[1.02] active:scale-95 border-0";
      case "solid":
      default:
        return "rounded-lg shadow-xs hover:shadow hover:scale-[1.02] active:scale-95";
    }
  };

  // Nav item classes
  const getNavClasses = (isActive) => {
    if (isCustom) {
      return isActive
        ? "bg-black/15 font-semibold shadow-xs"
        : "opacity-75 hover:opacity-100 hover:bg-black/5";
    }
    return isActive ? activeTheme.navActive : activeTheme.navInactive;
  };

  const isFloating = data.layout === "floating";

  return (
    <header
      className={`relative group/header transition-all duration-200 select-none ${
        data.isSticky ? "sticky top-0 z-30" : ""
      } ${
        isFloating
          ? "p-3 sm:p-4 bg-transparent"
          : ""
      }`}
    >
      {/* Container wrapper for layout types */}
      <div
        style={{ ...bgStyle, ...textStyle }}
        className={`transition-all duration-200 ${
          isFloating
            ? "max-w-4xl mx-auto rounded-2xl shadow-lg border border-gray-200/80 px-5 py-3 bg-white/90 backdrop-blur-md"
            : `${isCustom ? "" : activeTheme.bgClass} px-6 py-3.5 ${
                data.shadow === "sm" ? "shadow-xs" : data.shadow === "md" ? "shadow-md" : ""
              }`
        } ${isCustom ? "" : activeTheme.textClass}`}
      >
        {/* Hover / Quick Action Floating Chrome (Edit Mode only) */}
        {!previewMode && (
          <div className="absolute -top-3.5 right-6 flex items-center gap-1 opacity-0 group-hover/header:opacity-100 focus-within:opacity-100 transition-opacity z-30 pointer-events-auto">
            <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-blue-600 text-white shadow-sm flex items-center gap-1">
              <Sparkles className="w-3 h-3" /> Header
            </span>

            {/* Quick Layout Switcher */}
            <div className="bg-white/95 backdrop-blur-xs rounded-lg shadow-md border border-gray-200 px-1 py-0.5 flex items-center gap-0.5">
              {HEADER_LAYOUTS.map((lay) => (
                <button
                  key={lay.id}
                  onClick={() => {
                    update({ layout: lay.id });
                    showToast?.(`Header layout: ${lay.label}`);
                  }}
                  className={`px-2 py-1 text-[11px] font-medium rounded transition-colors ${
                    data.layout === lay.id
                      ? "bg-blue-50 text-blue-700 font-bold"
                      : "text-gray-600 hover:bg-gray-100"
                  }`}
                  title={lay.desc}
                >
                  {lay.label}
                </button>
              ))}
            </div>

            {/* Quick Theme Selector Button */}
            <div className="relative">
              <button
                onClick={() => setThemePopoverOpen((prev) => !prev)}
                className={`p-1.5 rounded-lg bg-white/95 hover:bg-white text-gray-700 border border-gray-200 shadow-sm transition-all flex items-center gap-1 text-xs font-semibold ${
                  themePopoverOpen ? "ring-2 ring-blue-500" : ""
                }`}
                title="Change Header Theme"
              >
                <Palette className="w-3.5 h-3.5 text-blue-600" />
                <span className="hidden sm:inline text-[11px]">{activeTheme.name}</span>
              </button>

              {/* Theme Popover Dropdown */}
              {themePopoverOpen && (
                <div className="absolute right-0 top-full mt-2 w-64 bg-white rounded-2xl shadow-2xl border border-gray-200 p-3 z-40 text-gray-800 animate-in fade-in zoom-in-95">
                  <div className="flex items-center justify-between pb-2 border-b border-gray-100 mb-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-gray-400">
                      Header Theme
                    </span>
                    <button
                      onClick={() => setThemePopoverOpen(false)}
                      className="text-gray-400 hover:text-gray-600 p-0.5"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 gap-1.5 max-h-64 overflow-y-auto">
                    {HEADER_THEMES.map((th) => {
                      const selected = data.theme === th.id;
                      return (
                        <button
                          key={th.id}
                          onClick={() => {
                            update({ theme: th.id });
                            setThemePopoverOpen(false);
                            showToast?.(`Header theme "${th.name}" applied`);
                          }}
                          className={`flex items-center gap-2.5 p-2 rounded-xl text-left border transition-all ${
                            selected
                              ? "border-blue-500 bg-blue-50/50 ring-1 ring-blue-500/30"
                              : "border-gray-200/80 hover:bg-gray-50 hover:border-gray-300"
                          }`}
                        >
                          <div
                            className="w-5 h-5 rounded-full border border-gray-300 shrink-0 shadow-2xs"
                            style={{ background: th.previewBg }}
                          />
                          <div className="min-w-0 flex-1">
                            <div className="text-xs font-semibold text-gray-900 truncate">
                              {th.name}
                            </div>
                            <div className="text-[10px] text-gray-400 truncate">{th.desc}</div>
                          </div>
                          {selected && <Check className="w-3.5 h-3.5 text-blue-600 shrink-0" />}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Header Settings Button */}
            <button
              onClick={() => setSettingsOpen((prev) => !prev)}
              className="p-1.5 rounded-lg bg-white/95 hover:bg-white text-gray-700 border border-gray-200 shadow-sm transition-all"
              title="Header Settings & Customization"
            >
              <Settings className="w-3.5 h-3.5 text-gray-600" />
            </button>
          </div>
        )}

        {/* ── HEADER LAYOUT 1: STANDARD (Logo Left, Nav + CTA Right) ── */}
        {data.layout === "standard" && (
          <div className="flex items-center justify-between gap-4">
            {/* Brand / Logo */}
            <div className="flex items-center gap-2 sm:gap-3 shrink-0 max-w-[45%] sm:max-w-none">
              <button
                onClick={() => !previewMode && openFileBrowser?.((url) => onUpdateLogo?.(url))}
                disabled={previewMode}
                title={previewMode ? undefined : "Click to change logo"}
                className={`w-9 h-9 rounded-xl overflow-hidden bg-black/5 border border-black/10 flex items-center justify-center shrink-0 transition-all ${
                  previewMode ? "" : "hover:border-blue-500 hover:shadow-xs cursor-pointer group/logo"
                }`}
              >
                {logo ? (
                  <img src={logo} alt="Logo" className="w-full h-full object-cover" />
                ) : (
                  <UtensilsCrossed className="w-4 h-4 opacity-50" />
                )}
              </button>

              <div className="min-w-0">
                <input
                  value={siteName}
                  onChange={(e) => onUpdateSiteName?.(e.target.value)}
                  placeholder="Enter site name"
                  disabled={previewMode}
                  className="bg-transparent font-bold text-base outline-none tracking-tight truncate w-full min-w-0 max-w-[140px] sm:max-w-[200px] placeholder:opacity-50"
                  style={textStyle}
                />
                {data.showTagline && (
                  <input
                    value={data.tagline}
                    onChange={(e) => update({ tagline: e.target.value })}
                    placeholder="Add a tagline"
                    disabled={previewMode}
                    className="block text-xs opacity-75 outline-none bg-transparent w-full min-w-0 max-w-[140px] sm:max-w-[200px] -mt-0.5 truncate"
                    style={textStyle}
                  />
                )}
              </div>
            </div>

            {/* Navigation & CTA */}
            <div className="flex items-center justify-end gap-3 min-w-0 flex-1">
              <nav className="flex items-center gap-1 sm:gap-1.5 flex-nowrap overflow-x-auto no-scrollbar max-w-full py-0.5">
                {pages.map((p) => (
                  <div key={p.id} className="relative group/navitem shrink-0">
                    <button
                      onClick={() => onSelectPage?.(p.id)}
                      onDoubleClick={() => !previewMode && onRenamePage?.(p.id)}
                      className={`px-2 sm:px-2.5 py-1.5 rounded-lg text-sm font-medium transition-all whitespace-nowrap ${getNavClasses(
                        p.id === currentPageId
                      )}`}
                    >
                      {p.name}
                    </button>
                    {!previewMode && pages.length > 1 && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onRemovePage?.(p.id);
                        }}
                        title="Remove page"
                        className="hidden group-hover/navitem:flex absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-gray-600 hover:bg-red-500 text-white items-center justify-center shadow-xs"
                      >
                        <X className="w-2.5 h-2.5" />
                      </button>
                    )}
                  </div>
                ))}
                {!previewMode && (
                  <button
                    onClick={onAddPage}
                    title="Add page"
                    className="w-7 h-7 rounded-lg flex items-center justify-center opacity-60 hover:opacity-100 hover:bg-black/5 transition-colors"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                )}
              </nav>

              {/* Header CTA Button */}
              {data.showCta && (
                <div className="relative group/cta">
                  {previewMode ? (
                    <a
                      href={data.ctaUrl || "#"}
                      className={`px-4 py-1.5 text-sm font-semibold transition-all inline-flex items-center gap-1.5 ${getCtaButtonClasses()}`}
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
                      onClick={async () => {
                        const next = await requestPrompt("Edit CTA Button Label", data.ctaText);
                        if (next !== null && next.trim()) update({ ctaText: next.trim() });
                      }}
                      className={`px-4 py-1.5 text-sm font-semibold transition-all inline-flex items-center gap-1.5 ${getCtaButtonClasses()}`}
                      style={
                        data.ctaStyle !== "gradient" && data.ctaStyle !== "outline"
                          ? { backgroundColor: data.ctaColor, color: data.ctaTextColor }
                          : {}
                      }
                      title="Click to edit CTA button text"
                    >
                      <span>{data.ctaText}</span>
                      <ArrowRight className="w-3.5 h-3.5 opacity-80" />
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ── HEADER LAYOUT 2: CENTERED (Logo Top, Nav Centered Below) ── */}
        {data.layout === "centered" && (
          <div className="flex flex-col items-center justify-center text-center gap-3 py-1">
            {/* Centered Brand & Logo */}
            <div className="flex items-center gap-2.5 justify-center">
              <button
                onClick={() => !previewMode && openFileBrowser?.((url) => onUpdateLogo?.(url))}
                disabled={previewMode}
                title={previewMode ? undefined : "Click to change logo"}
                className={`w-9 h-9 rounded-xl overflow-hidden bg-black/5 border border-black/10 flex items-center justify-center shrink-0 transition-all ${
                  previewMode ? "" : "hover:border-blue-500 hover:shadow-xs cursor-pointer"
                }`}
              >
                {logo ? (
                  <img src={logo} alt="Logo" className="w-full h-full object-cover" />
                ) : (
                  <UtensilsCrossed className="w-4 h-4 opacity-50" />
                )}
              </button>

              <div className="text-left sm:text-center">
                <input
                  value={siteName}
                  onChange={(e) => onUpdateSiteName?.(e.target.value)}
                  placeholder="Enter site name"
                  disabled={previewMode}
                  className="bg-transparent font-bold text-lg outline-none tracking-tight text-center placeholder:opacity-50"
                  style={textStyle}
                />
                {data.showTagline && (
                  <input
                    value={data.tagline}
                    onChange={(e) => update({ tagline: e.target.value })}
                    placeholder="Add a tagline"
                    disabled={previewMode}
                    className="block text-xs opacity-75 outline-none bg-transparent text-center"
                    style={textStyle}
                  />
                )}
              </div>
            </div>

            {/* Centered Nav Links + CTA */}
            <div className="flex items-center justify-center gap-2 flex-wrap pt-1 border-t border-black/5 w-full">
              <nav className="flex items-center gap-1 flex-wrap justify-center">
                {pages.map((p) => (
                  <div key={p.id} className="relative group/navitem">
                    <button
                      onClick={() => onSelectPage?.(p.id)}
                      onDoubleClick={() => !previewMode && onRenamePage?.(p.id)}
                                            className={`px-3 py-1 rounded-lg text-sm font-medium transition-all ${getNavClasses(
                        p.id === currentPageId
                      )}`}
                    >
                      {p.name}
                    </button>
                    {!previewMode && pages.length > 1 && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onRemovePage?.(p.id);
                        }}
                        title="Remove page"
                        className="hidden group-hover/navitem:flex absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-gray-600 hover:bg-red-500 text-white items-center justify-center shadow-xs"
                      >
                        <X className="w-2.5 h-2.5" />
                      </button>
                    )}
                  </div>
                ))}
                {!previewMode && (
                  <button
                    onClick={onAddPage}
                    title="Add page"
                    className="w-6 h-6 rounded-lg flex items-center justify-center opacity-60 hover:opacity-100 hover:bg-black/5 transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                )}
              </nav>

              {data.showCta && (
                <button
                  onClick={async () => {
                    if (previewMode) return;
                    const next = await requestPrompt("Edit CTA Button Label", data.ctaText);
                    if (next !== null && next.trim()) update({ ctaText: next.trim() });
                  }}
                  className={`px-3.5 py-1 text-xs font-semibold ml-2 transition-all inline-flex items-center gap-1.5 ${getCtaButtonClasses()}`}
                  style={
                    data.ctaStyle !== "gradient" && data.ctaStyle !== "outline"
                      ? { backgroundColor: data.ctaColor, color: data.ctaTextColor }
                      : {}
                  }
                  title="Click to edit CTA button text"
                >
                  <span>{data.ctaText}</span>
                  <ArrowRight className="w-3 h-3 opacity-80" />
                </button>
              )}
            </div>
          </div>
        )}

        {/* ── HEADER LAYOUT 3: SPLIT (Nav Left, Logo Center, CTA Right) ── */}
        {data.layout === "split" && (
          <div className="flex items-center justify-between gap-4">
            {/* Navigation on Left */}
            <nav className="flex items-center gap-1 flex-1 justify-start">
              {pages.map((p) => (
                <div key={p.id} className="relative group/navitem">
                  <button
                    onClick={() => onSelectPage?.(p.id)}
                    onDoubleClick={() => !previewMode && onRenamePage?.(p.id)}
                    className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${getNavClasses(
                      p.id === currentPageId
                    )}`}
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
                      <X className="w-2.5 h-2.5" />
                    </button>
                  )}
                </div>
              ))}
              {!previewMode && (
                <button
                  onClick={onAddPage}
                  className="w-7 h-7 rounded-lg flex items-center justify-center opacity-60 hover:opacity-100 hover:bg-black/5"
                >
                  <Plus className="w-4 h-4" />
                </button>
              )}
            </nav>

            {/* Center Logo & Title */}
            <div className="flex items-center gap-2 justify-center shrink-0">
              <button
                onClick={() => !previewMode && openFileBrowser?.((url) => onUpdateLogo?.(url))}
                disabled={previewMode}
                className="w-8 h-8 rounded-xl overflow-hidden bg-black/5 border border-black/10 flex items-center justify-center"
              >
                {logo ? (
                  <img src={logo} alt="Logo" className="w-full h-full object-cover" />
                ) : (
                  <UtensilsCrossed className="w-4 h-4 opacity-50" />
                )}
              </button>
              <input
                value={siteName}
                onChange={(e) => onUpdateSiteName?.(e.target.value)}
                placeholder="Enter site name"
                disabled={previewMode}
                className="bg-transparent font-bold text-base outline-none text-center w-36 sm:w-44"
                style={textStyle}
              />
            </div>

            {/* Right CTA Button */}
            <div className="flex items-center justify-end flex-1">
              {data.showCta && (
                <button
                  onClick={async () => {
                    if (previewMode) return;
                    const next = await requestPrompt("Edit CTA Button Label", data.ctaText);
                    if (next !== null && next.trim()) update({ ctaText: next.trim() });
                  }}
                  className={`px-4 py-1.5 text-sm font-semibold transition-all inline-flex items-center gap-1.5 ${getCtaButtonClasses()}`}
                  style={
                    data.ctaStyle !== "gradient" && data.ctaStyle !== "outline"
                      ? { backgroundColor: data.ctaColor, color: data.ctaTextColor }
                      : {}
                  }
                >
                  <span>{data.ctaText}</span>
                  <ArrowRight className="w-3.5 h-3.5 opacity-80" />
                </button>
              )}
            </div>
          </div>
        )}

        {/* ── HEADER LAYOUT 4: FLOATING PILL ── */}
        {data.layout === "floating" && (
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-2.5 min-w-0">
              <button
                onClick={() => !previewMode && openFileBrowser?.((url) => onUpdateLogo?.(url))}
                disabled={previewMode}
                className="w-8 h-8 rounded-full overflow-hidden bg-black/5 border border-black/10 flex items-center justify-center shrink-0"
              >
                {logo ? (
                  <img src={logo} alt="Logo" className="w-full h-full object-cover" />
                ) : (
                  <UtensilsCrossed className="w-3.5 h-3.5 opacity-50" />
                )}
              </button>
              <input
                value={siteName}
                onChange={(e) => onUpdateSiteName?.(e.target.value)}
                placeholder="Site name"
                disabled={previewMode}
                className="bg-transparent font-bold text-sm outline-none w-36 sm:w-48 truncate"
                style={textStyle}
              />
            </div>

            <nav className="flex items-center gap-1">
              {pages.map((p) => (
                <button
                  key={p.id}
                  onClick={() => onSelectPage?.(p.id)}
                  onDoubleClick={() => !previewMode && onRenamePage?.(p.id)}
                  className={`px-3 py-1 rounded-full text-xs font-medium transition-all ${getNavClasses(
                    p.id === currentPageId
                  )}`}
                >
                  {p.name}
                </button>
              ))}
              {!previewMode && (
                <button
                  onClick={onAddPage}
                  className="w-6 h-6 rounded-full flex items-center justify-center opacity-60 hover:opacity-100"
                >
                  <Plus className="w-3 h-3" />
                </button>
              )}
            </nav>

            {data.showCta && (
              <button
                onClick={async () => {
                  if (previewMode) return;
                  const next = await requestPrompt("Edit CTA Button Label", data.ctaText);
                  if (next !== null && next.trim()) update({ ctaText: next.trim() });
                }}
                className={`px-3.5 py-1 text-xs font-semibold rounded-full ${getCtaButtonClasses()}`}
                style={
                  data.ctaStyle !== "gradient" && data.ctaStyle !== "outline"
                    ? { backgroundColor: data.ctaColor, color: data.ctaTextColor }
                    : {}
                }
              >
                {data.ctaText}
              </button>
            )}
          </div>
        )}
      </div>

      {/* ── HEADER SETTINGS SLIDEOVER / MODAL ── */}
      {!previewMode && settingsOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4 animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl shadow-2xl border border-gray-200 w-full max-w-lg overflow-hidden animate-in zoom-in-95 duration-150">
            {/* Modal Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 bg-slate-50/50">
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="w-5 h-5 text-blue-600" />
                <div>
                  <h3 className="font-bold text-gray-900 text-sm">Header Customization</h3>
                  <p className="text-xs text-gray-500">Styling, layouts, themes, and branding</p>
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
              {/* 1. Theme Presets */}
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">
                  Header Theme Preset
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {HEADER_THEMES.map((th) => {
                    const isSelected = data.theme === th.id;
                    return (
                      <button
                        key={th.id}
                        onClick={() => update({ theme: th.id })}
                        className={`p-3 rounded-xl border text-left flex items-start gap-2.5 transition-all ${
                          isSelected
                            ? "border-blue-500 bg-blue-50/40 ring-2 ring-blue-500/20"
                            : "border-gray-200 hover:border-gray-300 hover:bg-gray-50"
                        }`}
                      >
                        <span
                          className="w-5 h-5 rounded-full border border-gray-300 shrink-0 mt-0.5"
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

              {/* 2. Custom Color Pickers if Custom Theme */}
              {data.theme === "custom" && (
                <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-3">
                  <div className="text-xs font-bold text-gray-700">Custom Colors</div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-[11px] text-gray-500 block mb-1">Header Background</label>
                      <div className="flex items-center gap-2">
                        <input
                          type="color"
                          value={data.customBgColor}
                          onChange={(e) => update({ customBgColor: e.target.value })}
                          className="w-8 h-8 rounded-lg cursor-pointer border p-0"
                        />
                        <input
                          type="text"
                          value={data.customBgColor}
                          onChange={(e) => update({ customBgColor: e.target.value })}
                          className="flex-1 text-xs border rounded-lg px-2 py-1 uppercase font-mono"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="text-[11px] text-gray-500 block mb-1">Text & Nav Color</label>
                      <div className="flex items-center gap-2">
                        <input
                          type="color"
                          value={data.customTextColor}
                          onChange={(e) => update({ customTextColor: e.target.value })}
                          className="w-8 h-8 rounded-lg cursor-pointer border p-0"
                        />
                        <input
                          type="text"
                          value={data.customTextColor}
                          onChange={(e) => update({ customTextColor: e.target.value })}
                          className="flex-1 text-xs border rounded-lg px-2 py-1 uppercase font-mono"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* 3. Header Layout */}
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">
                  Header Layout Structure
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {HEADER_LAYOUTS.map((lay) => {
                    const isSelected = data.layout === lay.id;
                    return (
                      <button
                        key={lay.id}
                        onClick={() => update({ layout: lay.id })}
                        className={`p-3 rounded-xl border text-left transition-all ${
                          isSelected
                            ? "border-blue-500 bg-blue-50/50 ring-2 ring-blue-500/20"
                            : "border-gray-200 hover:border-gray-300 hover:bg-gray-50"
                        }`}
                      >
                        <div className="text-xs font-semibold text-gray-900">{lay.label}</div>
                        <div className="text-[10px] text-gray-500">{lay.desc}</div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 4. Tagline & Sticky Controls */}
              <div className="border-t border-gray-100 pt-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-xs font-semibold text-gray-900">Show Brand Tagline</div>
                    <div className="text-[11px] text-gray-500">Displays a subtitle under your site name</div>
                  </div>
                  <input
                    type="checkbox"
                    checked={data.showTagline}
                    onChange={(e) => update({ showTagline: e.target.checked })}
                    className="w-4 h-4 accent-blue-600 rounded cursor-pointer"
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-xs font-semibold text-gray-900">Sticky Header</div>
                    <div className="text-[11px] text-gray-500">Keep header pinned at top while scrolling</div>
                  </div>
                  <input
                    type="checkbox"
                    checked={data.isSticky}
                    onChange={(e) => update({ isSticky: e.target.checked })}
                    className="w-4 h-4 accent-blue-600 rounded cursor-pointer"
                  />
                </div>
              </div>

              {/* 5. Call to Action (CTA) Button Settings */}
              <div className="border-t border-gray-100 pt-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-xs font-semibold text-gray-900">Header CTA Button</div>
                    <div className="text-[11px] text-gray-500">Call to action button on the header</div>
                  </div>
                  <input
                    type="checkbox"
                    checked={data.showCta}
                    onChange={(e) => update({ showCta: e.target.checked })}
                    className="w-4 h-4 accent-blue-600 rounded cursor-pointer"
                  />
                </div>

                {data.showCta && (
                  <div className="space-y-3 pl-2 border-l-2 border-blue-200">
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="text-[11px] text-gray-500 block mb-1">Button Label</label>
                        <input
                          type="text"
                          value={data.ctaText}
                          onChange={(e) => update({ ctaText: e.target.value })}
                          placeholder="e.g. Order Online"
                          className="w-full text-xs border border-gray-200 rounded-lg px-2.5 py-1.5 outline-none focus:border-blue-500"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] text-gray-500 block mb-1">Link URL</label>
                        <input
                          type="text"
                          value={data.ctaUrl}
                          onChange={(e) => update({ ctaUrl: e.target.value })}
                          placeholder="e.g. /order or https://"
                          className="w-full text-xs border border-gray-200 rounded-lg px-2.5 py-1.5 outline-none focus:border-blue-500"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="text-[11px] text-gray-500 block mb-1">Button Style</label>
                      <div className="grid grid-cols-4 gap-1.5">
                        {["solid", "outline", "pill", "gradient"].map((st) => (
                          <button
                            key={st}
                            type="button"
                            onClick={() => update({ ctaStyle: st })}
                            className={`py-1 text-xs capitalize rounded-lg border transition-all ${
                              data.ctaStyle === st
                                ? "border-blue-600 bg-blue-50 text-blue-700 font-bold"
                                : "border-gray-200 text-gray-600 hover:bg-gray-50"
                            }`}
                          >
                            {st}
                          </button>
                        ))}
                      </div>
                    </div>

                    {data.ctaStyle !== "gradient" && (
                      <div>
                        <label className="text-[11px] text-gray-500 block mb-1">Button Color</label>
                        <div className="flex items-center gap-2">
                          <input
                            type="color"
                            value={data.ctaColor}
                            onChange={(e) => update({ ctaColor: e.target.value })}
                            className="w-7 h-7 rounded cursor-pointer border-0 p-0"
                          />
                          <input
                            type="text"
                            value={data.ctaColor}
                            onChange={(e) => update({ ctaColor: e.target.value })}
                            className="flex-1 text-xs border rounded-lg px-2 py-1 font-mono uppercase"
                          />
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* 6. Logo Actions */}
              <div className="border-t border-gray-100 pt-4 flex items-center justify-between">
                <div>
                  <div className="text-xs font-semibold text-gray-900">Brand Logo</div>
                  <div className="text-[11px] text-gray-500">Upload or replace header image logo</div>
                </div>
                <div className="flex items-center gap-2">
                  {logo && (
                    <button
                      onClick={() => onUpdateLogo?.(null)}
                      className="text-xs text-red-600 hover:text-red-700 font-medium px-2 py-1 rounded hover:bg-red-50"
                    >
                      Remove
                    </button>
                  )}
                  <button
                    onClick={() => openFileBrowser?.((url) => onUpdateLogo?.(url))}
                    className="text-xs text-blue-600 hover:text-blue-700 font-semibold px-3 py-1.5 rounded-lg border border-blue-200 hover:bg-blue-50 flex items-center gap-1.5"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>{logo ? "Replace" : "Upload Logo"}</span>
                  </button>
                </div>
              </div>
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
        </div>
      )}
    </header>
  );
}