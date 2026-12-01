import React, { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import {
  Crown,
  Sparkles,
  Check,
  ChevronDown,
  Palette,
  X,
  Compass,
  ArrowRight,
  RotateCcw,
} from "lucide-react";
import { PRINCESS_THEMES, DEFAULT_PRINCESS_THEME } from "./princessJewelsThemes.js";
import { ColorField } from "./templateEditKit.jsx";

const getPrimaryColor = (theme) => theme?.colors?.primary || theme?.swatch?.primary || "#480930";
const getGoldColor = (theme) => theme?.colors?.gold || theme?.swatch?.gold || "#C49A45";
const getBgColor = (theme) => theme?.colors?.bg || theme?.swatch?.bg || "#FFF9F0";

/* ───────────────────────── PRINCESS THEME (colours & font) ───────────────────────── */

export const PJ_DEFAULTS = {
  primary: "#480930",
  gold: "#C49A45",
  bg: "#FFF9F0",
  text: "#242020",
  topBar: "#340522",
  font: "serif",
};

export const PJ_FONTS = {
  serif: "'Playfair Display', Georgia, serif",
  heritage: "'Cinzel', 'Playfair Display', Georgia, serif",
  classic: "'Marcellus', 'Gilda Display', serif",
  sans: "'Outfit', 'Poppins', system-ui, sans-serif",
};

export const PJ_PRESETS = [
  {
    id: "royal-burgundy",
    name: "Royal Burgundy",
    primary: "#480930",
    gold: "#C49A45",
    bg: "#FFF9F0",
    text: "#242020",
    topBar: "#340522",
    badge: "👑 Heritage Classic",
  },
  {
    id: "nizam-emerald",
    name: "Nizam Emerald",
    primary: "#0A3A2A",
    gold: "#D4AF37",
    bg: "#F4F9F6",
    text: "#12241C",
    topBar: "#06281C",
    badge: "🌿 Nizam Treasury",
  },
  {
    id: "jaipur-rose",
    name: "Jaipur Rose",
    primary: "#701A35",
    gold: "#DFB15B",
    bg: "#FFF5F7",
    text: "#2B111A",
    topBar: "#501024",
    badge: "🌸 Jaipur Jadau",
  },
  {
    id: "mysore-sapphire",
    name: "Mysore Sapphire",
    primary: "#0A2540",
    gold: "#E5C158",
    bg: "#F5F8FC",
    text: "#0D1E30",
    topBar: "#061729",
    badge: "🌌 Mysore Darbar",
  },
  {
    id: "temple-gold",
    name: "Temple Gold",
    primary: "#6B1119",
    gold: "#D97706",
    bg: "#FFFDF7",
    text: "#290A0E",
    topBar: "#4A0B10",
    badge: "🛕 Sacred Temple",
  },
  {
    id: "midnight-obsidian",
    name: "Midnight Obsidian",
    primary: "#0B0F19",
    gold: "#E2E8F0",
    bg: "#161B26",
    text: "#F8FAFC",
    topBar: "#05080E",
    badge: "💎 Haute Joaillerie",
  },
];

export function isPrincessColorDark(hex) {
  if (!hex || typeof hex !== "string") return false;
  const clean = hex.replace("#", "");
  if (clean.length !== 6 && clean.length !== 3) return false;
  const r = parseInt(clean.length === 3 ? clean[0] + clean[0] : clean.slice(0, 2), 16);
  const g = parseInt(clean.length === 3 ? clean[1] + clean[1] : clean.slice(2, 4), 16);
  const b = parseInt(clean.length === 3 ? clean[2] + clean[2] : clean.slice(4, 6), 16);
  const brightness = (r * 299 + g * 587 + b * 114) / 1000;
  return brightness < 128;
}

export function adjustPrincessHex(hex, amount) {
  if (!hex || typeof hex !== "string" || !hex.startsWith("#")) return hex;
  const clean = hex.replace("#", "");
  if (clean.length !== 6) return hex;
  const num = parseInt(clean, 16);
  let r = (num >> 16) + amount;
  let g = ((num >> 8) & 0x00ff) + amount;
  let b = (num & 0x0000ff) + amount;
  r = Math.min(255, Math.max(0, r));
  g = Math.min(255, Math.max(0, g));
  b = Math.min(255, Math.max(0, b));
  return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
}

export function generateLivePrincessCss(t) {
  const fontVal = PJ_FONTS[t.font] || PJ_FONTS.serif;
  const isDark = isPrincessColorDark(t.bg);
  const primaryHover = adjustPrincessHex(t.primary, isDark ? 25 : -25);
  const primaryLight = adjustPrincessHex(t.primary, 40);
  const primaryDark = adjustPrincessHex(t.primary, -35);
  const goldLight = adjustPrincessHex(t.gold, 35);
  const goldHover = adjustPrincessHex(t.gold, -20);
  const cardBg = isDark ? "#161B26" : "#ffffff";
  const subtext = isDark ? "#94A3B8" : "#7A6B60";
  const border = isDark ? "rgba(255, 255, 255, 0.12)" : "rgba(0, 0, 0, 0.08)";

  const scopes = [
    ".princess-theme-wrapper",
    "#site-canvas-container",
    "[data-template=\"princess-jewelery\"]",
    "#princess-site-header",
    "#princess-site-footer",
    "[data-princess-scope=\"true\"]"
  ];
  const s = (suffix) => scopes.map((sc) => `${sc} ${suffix}`).join(",\n    ");
  const selfOrChild = (suffix) => scopes.map((sc) => `${sc}${suffix}, ${sc} ${suffix}`).join(",\n    ");

  return `
    :root,
    .princess-theme-wrapper,
    #site-canvas-container,
    #princess-site-header,
    #princess-site-footer {
      --pj-primary: ${t.primary};
      --pj-primary-hover: ${primaryHover};
      --pj-primary-dark: ${primaryDark};
      --pj-primary-light: ${primaryLight};
      --pj-gold: ${t.gold};
      --pj-gold-hover: ${goldHover};
      --pj-gold-light: ${goldLight};
      --pj-bg: ${t.bg};
      --pj-card-bg: ${cardBg};
      --pj-text: ${t.text};
      --pj-subtext: ${subtext};
      --pj-border: ${border};
      --pj-topbar: ${t.topBar};
      --pj-font: ${fontVal};
    }

    /* Primary brand colors */
    ${s('[class*="text-[#480930]"]')},
    ${s('[class*="text-[#4A1228]"]')},
    ${s('[class*="text-[#6D144A]"]')},
    ${s('[class*="text-[#520C36]"]')},
    ${s('[class*="text-[#380B1E]"]')},
    ${s('[class*="text-[#8C2D44]"]')},
    ${s('[class*="text-[#280516]"]')} {
      color: var(--pj-primary) !important;
    }

    ${s('[class*="bg-[#480930]"]')},
    ${s('[class*="bg-[#4A1228]"]')},
    ${s('[class*="bg-[#6D144A]"]')},
    ${s('[class*="bg-[#520C36]"]')},
    ${s('[class*="bg-[#380B1E]"]')},
    ${s('[class*="bg-[#8C2D44]"]')},
    ${s('[class*="bg-[#280516]"]')} {
      background-color: var(--pj-primary) !important;
    }

    ${s('[class*="border-[#480930]"]')},
    ${s('[class*="border-[#6D144A]"]')},
    ${s('[class*="border-[#4A1228]"]')} {
      border-color: var(--pj-primary) !important;
    }

    /* Hover states */
    ${s('[class*="hover:bg-[#480930]"]:hover')},
    ${s('[class*="hover:bg-[#340522]"]:hover')},
    ${s('[class*="hover:bg-[#6D144A]"]:hover')} {
      background-color: var(--pj-primary-hover, var(--pj-primary)) !important;
    }

    ${s('[class*="hover:text-[#480930]"]:hover')},
    ${s('[class*="hover:text-[#6D144A]"]:hover')} {
      color: var(--pj-primary) !important;
    }

    ${s('[class*="hover:border-[#480930]"]:hover')} {
      border-color: var(--pj-primary) !important;
    }

    /* Silk & Sanctuary Backgrounds */
    ${selfOrChild('.bg-\\[\\#FFF9F0\\]')},
    ${selfOrChild('[class*="bg-[#FFF9F0]"]')},
    ${selfOrChild('[class*="bg-[#FAF8F5]"]')},
    ${selfOrChild('[class*="bg-[#FAF6EE]"]')},
    ${selfOrChild('[class*="bg-[#F5F2EB]"]')} {
      background-color: var(--pj-bg) !important;
    }

    /* Gold Accents & Highlights */
    ${s('[class*="text-[#C49A45]"]')},
    ${s('[class*="text-[#E3C77A]"]')},
    ${s('[class*="text-[#E5C158]"]')},
    ${s('[class*="text-[#DFBD95]"]')},
    ${s('[class*="text-[#FBEED7]"]')} {
      color: var(--pj-gold) !important;
    }

    ${s('[class*="border-[#C49A45]"]')},
    ${s('[class*="border-[#DFBD95]"]')} {
      border-color: var(--pj-gold) !important;
    }

    ${s('[class*="bg-[#C49A45]"]')} {
      background-color: var(--pj-gold) !important;
    }

    /* Top Bar & Marquee Gradient */
    ${s('[class*="bg-gradient-to-r"][class*="via-[#480930]"]')} {
      background: linear-gradient(to right, var(--pj-topbar), var(--pj-primary), var(--pj-topbar)) !important;
    }

    ${s('[class*="bg-[#340522]"]')},
    ${s('[class*="bg-[#2A0419]"]')},
    ${s('[class*="bg-[#240316]"]')},
    ${s('[class*="bg-[#18050E]"]')},
    ${s('[class*="bg-[#260613]"]')} {
      background-color: var(--pj-topbar) !important;
    }

    /* Headlines & Body text */
    ${s('[class*="text-[#242020]"]')},
    ${s('[class*="text-[#261C1F]"]')},
    ${s('[class*="text-[#3D2C2E]"]')},
    ${s('[class*="text-[#2F1E10]"]')},
    ${s('[class*="text-[#24170D]"]')} {
      color: var(--pj-text) !important;
    }

    ${s('[class*="text-[#7A6B60]"]')},
    ${s('[class*="text-[#5C4A3C]"]')} {
      color: var(--pj-subtext) !important;
    }

    ${s('[class*="border-[#EAE3D2]"]')},
    ${s('[class*="border-[#E3D8C3]"]')},
    ${s('[class*="border-[#E5E0D8]"]')} {
      border-color: var(--pj-border) !important;
    }

    /* Typography Font */
    ${s('.font-serif')},
    ${s('h1')},
    ${s('h2')},
    ${s('h3')} {
      font-family: var(--pj-font) !important;
    }

    ${isDark ? `
    /* High-Jewellery Dark Mode Inversion & Polish */
    ${s('[class*="bg-white"]')},
    ${s('.bg-white')} {
      background-color: var(--pj-card-bg) !important;
      color: var(--pj-text) !important;
    }
    ${s('[class*="text-neutral-900"]')},
    ${s('[class*="text-neutral-800"]')},
    ${s('[class*="text-black"]')} {
      color: var(--pj-text) !important;
    }
    ${s('[class*="text-neutral-700"]')},
    ${s('[class*="text-neutral-600"]')},
    ${s('[class*="text-neutral-500"]')} {
      color: var(--pj-subtext) !important;
    }
    ${s('[class*="border-neutral-200"]')},
    ${s('[class*="border-neutral-100"]')} {
      border-color: var(--pj-border) !important;
    }
    ${s('input:not([type="color"]):not([type="checkbox"])')},
    ${s('textarea')},
    ${s('select')} {
      background-color: #111622 !important;
      color: #F8FAFC !important;
      border-color: #1E293B !important;
    }
    ` : ""}
  `;
}

export const usePrincessTheme = (headerData, enabled = true) => {
  const t = { ...PJ_DEFAULTS, ...(headerData?.pjTheme || {}) };
  useEffect(() => {
    if (!enabled || typeof document === "undefined") return undefined;
    const root = document.documentElement;
    const fontVal = PJ_FONTS[t.font] || PJ_FONTS.serif;
    const vars = {
      "--pj-primary": t.primary,
      "--pj-gold": t.gold,
      "--pj-bg": t.bg,
      "--pj-text": t.text,
      "--pj-topbar": t.topBar,
      "--pj-font": fontVal,
    };
    Object.entries(vars).forEach(([k, v]) => root.style.setProperty(k, v));

    // Inject or update the live stylesheet
    let styleEl = document.getElementById("princess-theme-live-css");
    if (!styleEl) {
      styleEl = document.createElement("style");
      styleEl.id = "princess-theme-live-css";
      document.head.appendChild(styleEl);
    }
    styleEl.textContent = generateLivePrincessCss(t);

    return () => {
      Object.keys(vars).forEach((k) => root.style.removeProperty(k));
      const el = document.getElementById("princess-theme-live-css");
      if (el) el.remove();
    };
  }, [enabled, t.primary, t.gold, t.bg, t.text, t.topBar, t.font]);
  return t;
};

/**
 * PrincessThemeSelector
 * Luxury Atelier Theme Selector for Princess Jewels
 * Provides:
 * 1. Compact Header Theme Dropdown
 * 2. Floating Luxury Atelier Theme Dock (bottom corner)
 * 3. Full Modal Theme Catalog with Royal Stories & Era details
 */
export default function PrincessThemeSelector({
  activeThemeId,
  onSelectTheme,
  showFloatingDock = true
}) {
  const [isDockOpen, setIsDockOpen] = useState(false);
  const [isCatalogOpen, setIsCatalogOpen] = useState(false);

  const themeList = Array.isArray(PRINCESS_THEMES) && PRINCESS_THEMES.length > 0
    ? PRINCESS_THEMES
    : [DEFAULT_PRINCESS_THEME];

  const activeTheme =
    themeList.find((t) => t.id === activeThemeId) || themeList[0] || DEFAULT_PRINCESS_THEME;

  return (
    <>
      {/* ── 1. Floating Luxury Atelier Theme Dock (Bottom-Left) ── */}
      {showFloatingDock && (
        <aside
          aria-label="Atelier Royal Themes"
          className="fixed bottom-6 left-6 z-50 flex flex-col items-start font-sans"
        >
          {isDockOpen ? (
            <div className="bg-[#180B14]/95 text-white p-4 rounded-3xl shadow-2xl border border-[#C49A45]/40 backdrop-blur-xl w-80 max-w-[92vw] animate-in fade-in slide-in-from-bottom-4 duration-200">
              {/* Dock Header */}
              <div className="flex items-center justify-between pb-3 border-b border-white/10 mb-3">
                <div className="flex items-center space-x-2">
                  <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-[#C49A45] to-[#F3E5AB] flex items-center justify-center text-[#2A1706] shadow-md shadow-[#C49A45]/30">
                    <Crown className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="font-serif font-bold text-sm tracking-wide text-[#F3E5AB]">
                      Atelier Royal Themes
                    </h4>
                    <p className="text-[10px] text-white/60">
                      Curated Indian Bridal Sanctuaries
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setIsDockOpen(false)}
                  className="p-1 rounded-full text-white/60 hover:text-white hover:bg-white/10 transition cursor-pointer"
                  title="Close theme dock"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Theme Quick Switcher List */}
              <div className="space-y-2 max-h-72 overflow-y-auto pr-1 custom-scrollbar">
                {themeList.map((theme) => {
                  const isActive = theme.id === activeThemeId;
                  const primaryC = getPrimaryColor(theme);
                  const goldC = getGoldColor(theme);

                  return (
                    <button
                      key={theme.id}
                      type="button"
                      onClick={() => {
                        onSelectTheme(theme.id);
                      }}
                      className={`w-full text-left p-2.5 rounded-2xl border transition-all flex items-center justify-between group cursor-pointer ${
                        isActive
                          ? "bg-white/15 border-[#E5C158] shadow-md shadow-[#C49A45]/20 ring-1 ring-[#E5C158]"
                          : "bg-white/5 border-white/10 hover:bg-white/10 hover:border-white/20"
                      }`}
                    >
                      <div className="flex items-center space-x-3 min-w-0">
                        {/* Tri-Color Swatch Pill */}
                        <div
                          className="w-8 h-8 rounded-full border-2 border-white/30 flex items-center justify-center shrink-0 shadow-inner overflow-hidden relative"
                          style={{ backgroundColor: primaryC }}
                        >
                          <div
                            className="absolute -right-1 -bottom-1 w-4 h-4 rounded-full border border-white/40 shadow-xs"
                            style={{ backgroundColor: goldC }}
                          />
                        </div>

                        <div className="min-w-0">
                          <div className="flex items-center space-x-1.5">
                            <span className="font-serif font-bold text-xs truncate text-white group-hover:text-[#F3E5AB] transition-colors">
                              {theme.name}
                            </span>
                          </div>
                          <p className="text-[10.5px] text-white/60 truncate">
                            {theme.subtitle}
                          </p>
                        </div>
                      </div>

                      {isActive ? (
                        <span className="w-5 h-5 rounded-full bg-[#E5C158] text-[#2A1706] flex items-center justify-center shrink-0">
                          <Check className="w-3.5 h-3.5 stroke-[3]" />
                        </span>
                      ) : (
                        <span className="text-[10px] text-white/40 group-hover:text-white/80 transition-colors">
                          Apply
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Dock Footer with Era Details Trigger */}
              <div className="pt-3 mt-3 border-t border-white/10 flex items-center justify-between text-[11px]">
                <span className="text-white/50 text-[10px]">
                  Active: <strong className="text-[#F3E5AB]">{activeTheme.badge}</strong>
                </span>
                <button
                  type="button"
                  onClick={() => setIsCatalogOpen(true)}
                  className="text-[#E3C77A] hover:underline font-semibold flex items-center gap-1 cursor-pointer"
                >
                  <span>View All Eras</span>
                  <ArrowRight className="w-3 h-3" />
                </button>
              </div>
            </div>
          ) : (
            /* Collapsed Floating Pill */
            <button
              type="button"
              onClick={() => setIsDockOpen(true)}
              className="flex items-center space-x-2.5 px-4 py-2.5 rounded-full bg-[#1A0A16]/90 hover:bg-[#1A0A16] text-[#F3E5AB] border border-[#C49A45]/60 hover:border-[#F3E5AB] shadow-2xl backdrop-blur-md transition-all group hover:scale-105 cursor-pointer ring-2 ring-black/20"
              title="Change Princess Jewels Luxury Theme"
            >
              <div
                className="w-4 h-4 rounded-full border border-white/50 shrink-0"
                style={{ backgroundColor: getPrimaryColor(activeTheme) }}
              />
              <Crown className="w-4 h-4 text-[#E5C158] group-hover:rotate-12 transition-transform" />
              <span className="font-serif text-xs font-bold tracking-wider">
                {activeTheme.name}
              </span>
              <span className="text-[10px] bg-white/10 text-white/80 px-2 py-0.5 rounded-full hidden sm:inline">
                Theme
              </span>
            </button>
          )}
        </aside>
      )}

      {/* ── 2. Full Modal Theme Catalog with Royal Stories & Era Details ── */}
      {isCatalogOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-200"
          onClick={() => setIsCatalogOpen(false)}
        >
          <div
            className="bg-[#12080F] text-white w-full max-w-4xl max-h-[90vh] rounded-3xl border border-[#C49A45]/40 shadow-2xl overflow-hidden flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="p-6 border-b border-white/10 flex items-center justify-between bg-gradient-to-r from-[#240C1A] via-[#12080F] to-[#240C1A]">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-[#C49A45] to-[#FCE7A2] flex items-center justify-center text-[#2A1706] shadow-lg shadow-[#C49A45]/30">
                  <Crown className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-serif text-xl sm:text-2xl font-bold text-[#F3E5AB] tracking-wide">
                    Princess Jewels Atelier Themes
                  </h3>
                  <p className="text-xs text-white/70">
                    Select a royal Indian era to transform colors, typography tones, and jewellery sanctuary aesthetics.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsCatalogOpen(false)}
                className="p-2 rounded-full text-white/60 hover:text-white hover:bg-white/10 transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body: Theme Cards Grid */}
            <div className="p-6 overflow-y-auto grid grid-cols-1 md:grid-cols-2 gap-4">
              {themeList.map((theme) => {
                const isActive = theme.id === activeThemeId;
                const primaryC = getPrimaryColor(theme);
                const goldC = getGoldColor(theme);
                const bgC = getBgColor(theme);

                return (
                  <div
                    key={theme.id}
                    onClick={() => {
                      onSelectTheme(theme.id);
                    }}
                    className={`p-5 rounded-2xl border transition-all cursor-pointer relative overflow-hidden flex flex-col justify-between ${
                      isActive
                        ? "bg-white/10 border-[#E5C158] ring-2 ring-[#E5C158]/80 shadow-xl shadow-[#C49A45]/20"
                        : "bg-white/5 border-white/10 hover:bg-white/10 hover:border-white/20"
                    }`}
                  >
                    {/* Top Row: Swatch & Badge */}
                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center space-x-2.5">
                          {/* Tri-Color Swatch */}
                          <div className="flex items-center space-x-1.5 p-1 rounded-full bg-black/40 border border-white/20">
                            <span
                              className="w-5 h-5 rounded-full border border-white/40 shadow-xs"
                              style={{ backgroundColor: primaryC }}
                              title="Primary Brand Tone"
                            />
                            <span
                              className="w-5 h-5 rounded-full border border-white/40 shadow-xs"
                              style={{ backgroundColor: goldC }}
                              title="Kundan Gold Tone"
                            />
                            <span
                              className="w-5 h-5 rounded-full border border-white/40 shadow-xs"
                              style={{ backgroundColor: bgC }}
                              title="Silk Canvas Tone"
                            />
                          </div>

                          <span className="text-[11px] font-semibold text-white/60">
                            {theme.hindiName}
                          </span>
                        </div>

                        <span
                          className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${
                            isActive
                              ? "bg-[#E5C158] text-[#2A1706] border-[#E5C158]"
                              : "bg-white/10 text-[#F3E5AB] border-white/20"
                          }`}
                        >
                          {theme.badge}
                        </span>
                      </div>

                      <h4 className="font-serif font-bold text-lg text-white mb-1 group-hover:text-[#F3E5AB]">
                        {theme.name}
                      </h4>
                      <p className="text-xs font-serif italic text-[#E3C77A] mb-2">
                        {theme.subtitle}
                      </p>
                      <p className="text-xs text-white/75 leading-relaxed mb-3">
                        {theme.tagline}
                      </p>
                    </div>

                    {/* Bottom Metadata & Select Action */}
                    <div className="pt-3 border-t border-white/10 flex items-center justify-between text-xs">
                      <span className="text-[11px] text-white/50">
                        {theme.era}
                      </span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectTheme(theme.id);
                        }}
                        className={`px-3 py-1 rounded-full font-bold text-xs transition cursor-pointer flex items-center gap-1 ${
                          isActive
                            ? "bg-[#E5C158] text-[#2A1706]"
                            : "bg-white/15 hover:bg-white/25 text-white"
                        }`}
                      >
                        {isActive ? (
                          <>
                            <Check className="w-3.5 h-3.5 stroke-[3]" />
                            <span>Active</span>
                          </>
                        ) : (
                          <span>Apply Theme</span>
                        )}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Modal Footer */}
            <div className="p-4 border-t border-white/10 bg-black/40 flex items-center justify-between text-xs text-white/60">
              <span>Themes dynamically calibrate all 18+ store blocks, modals, and checkout workflows.</span>
              <button
                type="button"
                onClick={() => setIsCatalogOpen(false)}
                className="px-4 py-1.5 rounded-xl bg-white/15 hover:bg-white/20 text-white font-semibold transition cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

/**
 * PrincessThemePanel
 * Colour + font controls for Princess Jewels
 * Inspired by Broma / Theobroma cafe website theme customizer:
 * 1. Curated Royal Atelier Theme Presets with 3-colour swatch preview cards
 * 2. Fine-tuning color pickers for main royal colour, royal gold, sanctuary bg, accent, top bar
 * 3. Heading font typography selector
 * 4. Reset to default button
 */
export function PrincessThemePanel({ headerData = {}, onUpdateHeader, className = "" }) {
  const t = { ...PJ_DEFAULTS, ...(headerData.pjTheme || {}) };
  const setTheme = (patch) => {
    onUpdateHeader?.((prev) => ({
      ...prev,
      pjTheme: { ...(prev?.pjTheme || {}), ...patch },
    }));
  };

  return (
    <div className={`space-y-3 ${className}`}>
      {/* 1. Theme Presets Grid */}
      <div className="grid grid-cols-3 gap-2">
        {PJ_PRESETS.map((pr) => {
          const isSelected =
            t.presetId === pr.id ||
            (!t.presetId && t.primary === pr.primary && t.gold === pr.gold && t.bg === pr.bg);

          return (
            <button
              key={pr.id}
              type="button"
              title={`${pr.name} (${pr.badge})`}
              onClick={() =>
                setTheme({
                  primary: pr.primary,
                  gold: pr.gold,
                  bg: pr.bg,
                  text: pr.text,
                  topBar: pr.topBar,
                  presetId: pr.id,
                })
              }
              className={`flex flex-col items-center gap-1 text-[10.5px] transition-all cursor-pointer ${
                isSelected ? "font-bold text-[#480930]" : "text-gray-700 hover:opacity-80"
              }`}
            >
              <span
                className={`w-full h-7 rounded border flex overflow-hidden shadow-2xs ${
                  isSelected
                    ? "ring-2 ring-[#C49A45] border-[#480930]"
                    : "border-black/10"
                }`}
              >
                <span className="flex-1" style={{ background: pr.primary }} />
                <span className="flex-1" style={{ background: pr.gold }} />
                <span className="flex-1" style={{ background: pr.bg }} />
              </span>
              <span className="truncate w-full text-center leading-tight">{pr.name}</span>
            </button>
          );
        })}
      </div>

      {/* 2. ColorField fine-tuning pickers */}
      <ColorField
        label="Main royal colour (header, buttons, footer)"
        value={t.primary}
        onChange={(v) => setTheme({ primary: v, presetId: null })}
      />
      <ColorField
        label="Royal gold & accent shade"
        value={t.gold}
        onChange={(v) => setTheme({ gold: v, presetId: null })}
      />
      <ColorField
        label="Sanctuary background"
        value={t.bg}
        onChange={(v) => setTheme({ bg: v, presetId: null })}
      />
      <ColorField
        label="Accent (headlines, borders)"
        value={t.text}
        onChange={(v) => setTheme({ text: v, presetId: null })}
      />
      <ColorField
        label="Top bar shade"
        value={t.topBar}
        onChange={(v) => setTheme({ topBar: v, presetId: null })}
      />

      {/* 3. Heading Font Selection */}
      <label className="flex items-center justify-between gap-3 text-[12px] text-[#1f1f1f]">
        <span>Heading font</span>
        <select
          value={t.font}
          onChange={(e) => setTheme({ font: e.target.value })}
          className="border border-black/20 rounded px-1.5 py-1 text-[12px] bg-white cursor-pointer"
        >
          <option value="serif">Royal Serif (Playfair)</option>
          <option value="heritage">Imperial Heritage (Cinzel)</option>
          <option value="classic">Traditional Classic (Marcellus)</option>
          <option value="sans">Modern Atelier (Outfit)</option>
        </select>
      </label>

      {/* 4. Reset to default */}
      <button
        type="button"
        onClick={() => onUpdateHeader?.((prev) => ({ ...prev, pjTheme: {} }))}
        className="w-full py-1.5 rounded-md border border-black/15 text-[12px] font-semibold text-[#1f1f1f] hover:bg-gray-50 active:scale-98 transition cursor-pointer"
      >
        Reset to default
      </button>
    </div>
  );
}

/**
 * PrincessThemeButton
 * Top-bar "Theme" button for Editor and PrincessClonePage; opens floating popover.
 */
export function PrincessThemeButton({ headerData = {}, onUpdateHeader, buttonClass = "", buttonStyle = {} }) {
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState({ top: 0, right: 8 });
  const btnRef = useRef(null);
  const popRef = useRef(null);

  const toggle = () => {
    if (!open && btnRef.current) {
      const r = btnRef.current.getBoundingClientRect();
      setPos({ top: r.bottom + 6, right: Math.max(8, window.innerWidth - r.right) });
    }
    setOpen((o) => !o);
  };

  useEffect(() => {
    if (!open) return undefined;
    const onDown = (e) => {
      if (popRef.current?.contains(e.target) || btnRef.current?.contains(e.target)) return;
      setOpen(false);
    };
    const close = () => setOpen(false);
    document.addEventListener("mousedown", onDown);
    window.addEventListener("resize", close);
    return () => {
      document.removeEventListener("mousedown", onDown);
      window.removeEventListener("resize", close);
    };
  }, [open]);

  return (
    <>
      <button
        ref={btnRef}
        type="button"
        onClick={toggle}
        title="Site colours & font"
        className={buttonClass || "flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold text-[#340522] shadow-sm hover:brightness-95 active:scale-95 transition border border-black/10 cursor-pointer"}
        style={{ background: "#F3E5AB", ...buttonStyle }}
      >
        <Palette className="w-3.5 h-3.5 text-[#480930]" />
        <span className="font-bold text-[#480930]">Theme</span>
      </button>
      {open &&
        createPortal(
          <div
            ref={popRef}
            className="fixed z-[200] w-[295px] max-h-[75vh] overflow-y-auto bg-white rounded-xl shadow-2xl border border-black/10 p-4 animate-in fade-in zoom-in-95 duration-100"
            style={{ top: pos.top, right: pos.right, fontFamily: "'Figtree', 'Inter', system-ui, sans-serif" }}
          >
            <div className="flex items-center justify-between mb-3 pb-1.5 border-b border-black/5">
              <p className="text-[13px] font-bold text-[#1f1f1f]">Site colours &amp; font</p>
              <span className="text-[10px] font-bold text-[#480930] bg-[#FBEED7] px-2 py-0.5 rounded-full border border-[#C49A45]/40">
                Princess Jewels
              </span>
            </div>
            <PrincessThemePanel headerData={headerData} onUpdateHeader={onUpdateHeader} />
          </div>,
          document.body
        )}
    </>
  );
}

/**
 * Compact Top Bar Theme Button for the sticky CMS pairing toolbar
 */
export function PrincessTopBarThemeButton({ activeThemeId, onSelectTheme, headerData, onUpdateHeader }) {
  if (headerData && onUpdateHeader) {
    return <PrincessThemeButton headerData={headerData} onUpdateHeader={onUpdateHeader} />;
  }

  // Wrapper for standalone theme selection using the rich Broma-style panel
  const safeHeaderData = headerData || {
    pjTheme: PJ_PRESETS.find((p) => p.id === activeThemeId) || PJ_DEFAULTS,
  };

  const handleUpdate = (updater) => {
    const next = typeof updater === "function" ? updater(safeHeaderData) : updater;
    if (next?.pjTheme?.presetId && onSelectTheme) {
      onSelectTheme(next.pjTheme.presetId);
    }
    if (onUpdateHeader) {
      onUpdateHeader(next);
    }
  };

  return <PrincessThemeButton headerData={safeHeaderData} onUpdateHeader={handleUpdate} />;
}
