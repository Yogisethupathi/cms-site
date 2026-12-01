import { useRef, useState, useEffect, useContext } from "react";
import { createPortal } from "react-dom";
import DraggableBox from "./DraggableBox.jsx";
import { PromptContext } from "../Editor.jsx";
import CustomColorButton from "./CustomColorButton.jsx";
import HeroElementToolbar from "./HeroElementToolbar.jsx";
import HeroButtons from "./HeroButtons.jsx";
import HeroBadge from "./HeroBadge.jsx";
import {
  AlignLeft, AlignCenter, AlignRight, RotateCcw, Pencil,
  Copy, Trash2, Settings, Sparkles, Image as ImageIcon,
  Check, ArrowRight, X, SlidersHorizontal, Upload,
  Plus, Eye, Layers, Maximize2, Move, Palette, Video
} from "lucide-react";

function hexToRgba(hex, alpha = 1) {
  if (!hex || typeof hex !== "string" || !hex.startsWith("#")) return hex || "inherit";
  const h = hex.replace("#", "");
  const bigint = parseInt(h.length === 3 ? h.split("").map((c) => c + c).join("") : h, 16);
  if (isNaN(bigint)) return hex;
  const r = (bigint >> 16) & 255, g = (bigint >> 8) & 255, b = bigint & 255;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

// WCAG relative luminance of a hex color, 0 (black) - 1 (white).
function getLuminance(hex) {
  if (!hex || typeof hex !== "string" || !hex.startsWith("#")) return 0;
  const h = hex.replace("#", "");
  const bigint = parseInt(h.length === 3 ? h.split("").map((c) => c + c).join("") : h, 16);
  if (isNaN(bigint)) return 0;
  const r = (bigint >> 16) & 255, g = (bigint >> 8) & 255, b = bigint & 255;
  const [rs, gs, bs] = [r, g, b].map((c) => {
    const cs = c / 255;
    return cs <= 0.03928 ? cs / 12.92 : Math.pow((cs + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs;
}

// Returns "#000000" or "#ffffff" — whichever reads more clearly against the
// given hex background color. Falls back to white for anything that isn't a
// plain hex color (gradients, undefined, etc.), since most theme
// backgrounds here skew dark.
function getAutoTextColor(hex) {
  if (!hex || typeof hex !== "string" || !hex.startsWith("#")) return "#ffffff";
  return getLuminance(hex) > 0.55 ? "#000000" : "#ffffff";
}

// Escapes plain text into safe HTML the same way the browser itself would when
// serializing a contentEditable's innerHTML, so switching between the plain
// (single-color) title and rich per-letter colored HTML never causes the DOM
// to be replaced (which would otherwise silently invalidate the user's
// text selection or reset their cursor position mid-edit).
const escapeTitleToHtml = (str) =>
  String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

// Distinct colors used for per-letter rainbow coloring, cycled if the
// colored text is longer than the palette.
const RAINBOW_PALETTE = [
  "#ef4444", "#f97316", "#f59e0b", "#eab308", "#84cc16",
  "#22c55e", "#10b981", "#14b8a6", "#06b6d4", "#0ea5e9",
  "#3b82f6", "#6366f1", "#8b5cf6", "#a855f7", "#d946ef",
  "#ec4899", "#f43f5e",
];

// Wraps every non-whitespace character inside a DocumentFragment in its own
// <span style="color:...">, cycling through RAINBOW_PALETTE. Mutates `frag`
// in place (replaces its text nodes with the colored spans). Returns the
// next unused palette index, so callers could chain multiple fragments and
// keep the color sequence continuous if ever needed.
const colorizeFragmentRainbow = (frag, startIndex = 0) => {
  const walker = document.createTreeWalker(frag, NodeFilter.SHOW_TEXT);
  const textNodes = [];
  let n;
  while ((n = walker.nextNode())) textNodes.push(n);

  let letterIndex = startIndex;
  textNodes.forEach((textNode) => {
    const replacement = document.createDocumentFragment();
    textNode.textContent.split("").forEach((ch) => {
      if (ch.trim() === "") {
        replacement.appendChild(document.createTextNode(ch));
        return;
      }
      const span = document.createElement("span");
      span.style.color = RAINBOW_PALETTE[letterIndex % RAINBOW_PALETTE.length];
      span.textContent = ch;
      replacement.appendChild(span);
      letterIndex += 1;
    });
    textNode.parentNode.replaceChild(replacement, textNode);
  });

  return letterIndex;
};

// Converts a live Range inside `node` into plain character offsets measured
// against node.textContent. Offsets are used (instead of holding onto the
// Range object itself) because applying a color re-renders the title via
// dangerouslySetInnerHTML, which replaces every child DOM node wholesale —
// a saved Range's startContainer/endContainer would be silently pointing at
// nodes that no longer exist in the tree by the time a *second* color pick
// happens. Character offsets don't care which node objects exist; they're
// re-resolved against whatever the current DOM looks like each time.
function getTextOffsets(node, range) {
  const walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT);
  let offset = 0;
  let start = null;
  let end = null;
  let n;
  while ((n = walker.nextNode())) {
    if (start === null && n === range.startContainer) start = offset + range.startOffset;
    if (n === range.endContainer) end = offset + range.endOffset;
    offset += n.textContent.length;
  }
  if (start === null || end === null || end <= start) return null;
  return { start, end };
}

// The inverse of getTextOffsets: rebuilds a fresh Range inside whatever the
// CURRENT DOM under `node` happens to be, spanning the given plain-text
// character offsets — so a selection captured before a color was applied
// can still be re-targeted for a second, third, etc. color pick even after
// a re-render replaced the actual node objects in between.
function getRangeFromTextOffsets(node, start, end) {
  if (start == null || end == null || end <= start) return null;
  const walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT);
  let offset = 0;
  let startContainer = null, startOffset = 0;
  let endContainer = null, endOffset = 0;
  let n;
  while ((n = walker.nextNode())) {
    const len = n.textContent.length;
    if (startContainer === null && start <= offset + len) {
      startContainer = n;
      startOffset = start - offset;
    }
    if (end <= offset + len) {
      endContainer = n;
      endOffset = end - offset;
      break;
    }
    offset += len;
  }
  if (!startContainer || !endContainer) return null;
  const range = document.createRange();
  range.setStart(startContainer, startOffset);
  range.setEnd(endContainer, endOffset);
  return range;
}

// Removes any <span> left completely empty by a text extraction — this can
// happen when a chunk of text that's already wrapped in a color span (from
// a previous color pick) gets re-extracted for another color pick: the
// extraction takes the text node out but leaves its now-childless wrapper
// span behind, nested uselessly around the new span. Purely cosmetic
// cleanup; harmless either way, but keeps the saved HTML tidy after several
// color changes on the same run of text.
function pruneEmptySpans(root) {
  root.querySelectorAll("span").forEach((el) => {
    if (el.childNodes.length === 0) el.remove();
  });
}


export const HERO_THEMES = [
  {
    id: "midnight",
    name: "Midnight Luxe",
    desc: "Deep dark indigo & obsidian gradient with glowing violet accents",
    background: "linear-gradient(135deg, #090d16 0%, #121829 50%, #1e1b4b 100%)",
    textColor: "#ffffff",
    subtitleColor: "#cbd5e1",
    badgeBg: "rgba(99, 102, 241, 0.2)",
    badgeText: "#c7d2fe",
    badgeBorder: "rgba(99, 102, 241, 0.4)",
    primaryBtnBg: "#4f46e5",
    primaryBtnText: "#ffffff",
    primaryBtnClass: "bg-gradient-to-r from-indigo-500 to-purple-600 text-white shadow-lg shadow-indigo-500/30 hover:scale-105",
    secondaryBtnClass: "border border-white/20 text-white hover:bg-white/10 hover:border-white/40",
    previewGradient: "linear-gradient(135deg, #090d16, #1e1b4b)",
  },
  {
    id: "sunset",
    name: "Sunset Horizon",
    desc: "Warm rich gradient from deep ruby to radiant amber",
    background: "linear-gradient(135deg, #881337 0%, #be123c 40%, #c2410c 75%, #d97706 100%)",
    textColor: "#ffffff",
    subtitleColor: "#ffe4e6",
    badgeBg: "rgba(251, 191, 36, 0.2)",
    badgeText: "#fef3c7",
    badgeBorder: "rgba(251, 191, 36, 0.4)",
    primaryBtnBg: "#ffffff",
    primaryBtnText: "#be123c",
    primaryBtnClass: "bg-white text-rose-700 shadow-lg shadow-black/10 hover:bg-rose-50 hover:scale-105",
    secondaryBtnClass: "border border-white/30 text-white hover:bg-white/15",
    previewGradient: "linear-gradient(135deg, #be123c, #f59e0b)",
  },
  {
    id: "ocean",
    name: "Oceanic Blue",
    desc: "Deep oceanic navy to electric teal gradient",
    background: "linear-gradient(135deg, #082f49 0%, #0369a1 50%, #0d9488 100%)",
    textColor: "#ffffff",
    subtitleColor: "#e0f2fe",
    badgeBg: "rgba(45, 212, 191, 0.2)",
    badgeText: "#ccfbf1",
    badgeBorder: "rgba(45, 212, 191, 0.4)",
    primaryBtnBg: "#2dd4bf",
    primaryBtnText: "#022c22",
    primaryBtnClass: "bg-teal-400 text-slate-950 font-bold shadow-lg shadow-teal-500/25 hover:bg-teal-300 hover:scale-105",
    secondaryBtnClass: "border border-white/25 text-white hover:bg-white/10",
    previewGradient: "linear-gradient(135deg, #0369a1, #0d9488)",
  },
  {
    id: "botanical",
    name: "Emerald Botanical",
    desc: "Deep organic forest green with warm gold & mint accents",
    background: "linear-gradient(135deg, #064e3b 0%, #065f46 50%, #0f766e 100%)",
    textColor: "#ffffff",
    subtitleColor: "#ecfdf5",
    badgeBg: "rgba(0, 0, 0, 0.3)",
    badgeText: "#fef3c7",
    badgeBorder: "rgba(255, 255, 255, 0.3)",
    primaryBtnBg: "#fbbf24",
    primaryBtnText: "#451a03",
    primaryBtnClass: "bg-amber-400 text-amber-950 font-bold shadow-lg shadow-amber-500/20 hover:bg-amber-300 hover:scale-105",
    secondaryBtnClass: "border border-white/40 text-white hover:bg-white/15",
    previewGradient: "linear-gradient(135deg, #064e3b, #0f766e)",
  },
  {
    id: "minimal-light",
    name: "Studio Clean Light",
    desc: "Refined minimalist white & slate with pristine contrast",
    background: "linear-gradient(180deg, #ffffff 0%, #f1f5f9 100%)",
    textColor: "#000000",
    subtitleColor: "#1e293b",
    badgeBg: "rgba(0, 0, 0, 0.06)",
    badgeText: "#000000",
    badgeBorder: "rgba(0, 0, 0, 0.15)",
    primaryBtnBg: "#000000",
    primaryBtnText: "#ffffff",
    primaryBtnClass: "bg-black text-white shadow-md hover:bg-slate-900 hover:scale-105",
    secondaryBtnClass: "border border-slate-300 text-black hover:bg-slate-100",
    previewGradient: "linear-gradient(135deg, #ffffff, #e2e8f0)",
  },
  {
    id: "cyber-slate",
    name: "Cyber Tech Slate",
    desc: "Futuristic dark slate with electric cyan neon accents",
    background: "linear-gradient(135deg, #020617 0%, #0f172a 60%, #1e293b 100%)",
    textColor: "#f8fafc",
    subtitleColor: "#94a3b8",
    badgeBg: "rgba(6, 182, 212, 0.15)",
    badgeText: "#67e8f9",
    badgeBorder: "rgba(6, 182, 212, 0.4)",
    primaryBtnBg: "#06b6d4",
    primaryBtnText: "#020617",
    primaryBtnClass: "bg-cyan-500 text-slate-950 font-bold shadow-lg shadow-cyan-500/30 hover:bg-cyan-400 hover:scale-105",
    secondaryBtnClass: "border border-cyan-500/30 text-cyan-200 hover:bg-cyan-950/40",
    previewGradient: "linear-gradient(135deg, #020617, #06b6d4)",
  },
  {
    id: "custom",
    name: "Custom Palette / Photo",
    desc: "Freely choose solid colors, photo background, and overlay opacity",
    background: "#2f3b40",
    textColor: "#ffffff",
    subtitleColor: "#e2e8f0",
    badgeBg: "rgba(255, 255, 255, 0.15)",
    badgeText: "#ffffff",
    badgeBorder: "rgba(255, 255, 255, 0.25)",
    primaryBtnBg: "#2563eb",
    primaryBtnText: "#ffffff",
    primaryBtnClass: "bg-blue-600 text-white shadow-md hover:bg-blue-700 hover:scale-105",
    secondaryBtnClass: "border border-white/30 text-white hover:bg-white/10",
    previewGradient: "linear-gradient(135deg, #2f3b40, #64748b)",
  },
];

export const HERO_LAYOUTS = [
  { id: "center", label: "Centered", desc: "Centered grand headline, subtitle & buttons" },
  { id: "left", label: "Left Aligned", desc: "Left-aligned classic hero presentation" },
  { id: "split", label: "Split Showcase", desc: "Two columns with text on left & showcase card on right" },
];

export const HERO_HEIGHTS = [
  { id: "compact", label: "Compact", minHeight: "320px", py: "py-10" },
  { id: "medium", label: "Medium", minHeight: "440px", py: "py-16" },
  { id: "large", label: "Large", minHeight: "560px", py: "py-24" },
];

export default function SiteHero({
  heroData = {},
  onUpdateHero,
  pageTitle = "Your page title",
  onUpdatePageTitle,
  pageTitleAlign = "left",
  onUpdatePageTitleAlign,
  heroTitlePos = null,
  onUpdateHeroTitlePos,
  onResetHeroTitlePos,
  heroSubtitlePos = null,
  onUpdateHeroSubtitlePos,
  onResetHeroSubtitlePos,
  heroBadgePos = null,
  onUpdateHeroBadgePos,
  onResetHeroBadgePos,
  heroButtonsPos = null,
  onUpdateHeroButtonsPos,
  onResetHeroButtonsPos,
  heroSiteNamePos = null,
  onUpdateHeroSiteNamePos,
  onResetHeroSiteNamePos,
  heroSpotlightPos = null,
  onUpdateHeroSpotlightPos,
  onResetHeroSpotlightPos,
  heroColor = "#2f3b40",
  onUpdateHeroColor,
  heroImage = null,
  onUpdateHeroImage,
  heroVideo = null,
  onUpdateHeroVideo,
  siteName = "",
  onUpdateSiteName,
  themeFont = "google-sans",
  activeFontObj = {},
  themeTitleSize = 56,
  themeFontWeight = "300",
  themeFontStyle = "normal",
  themeTextColor = "#ffffff",
  previewMode = false,
  deviceMode = "desktop",
  selectedElementId = null,
  onSelectElement,
  openFileBrowser,
  showToast,
  onDuplicateTitle,
  onDeleteHero,
  cornerPhotos = [],
}) {
  const data = {
    theme: "midnight",
    layout: "center",
    height: "medium",
    showBadge: true,
    badgeText: "✨ Handcrafted Experiences & Artisan Quality",
    showSubtitle: true,
    subtitle: "Discover exceptional dining, curated flavors, and unforgettable moments prepared fresh daily.",
    showPrimaryBtn: true,
    primaryBtnText: "Explore Offerings",
    primaryBtnUrl: "#",
    showSecondaryBtn: true,
    secondaryBtnText: "Learn More",
    secondaryBtnUrl: "#",
    overlayOpacity: 60, // 0 - 100
    overlayStyle: "gradient", // "gradient" | "dark" | "none"
    customBgColor: heroColor || "#2f3b40",
    showSpotlight: true,
    spotlightTag: "Featured Spotlight",
    spotlightTitle: "",
    spotlightDesc: "Curated culinary elegance, crafted with passion and precision.",
    spotlightInfo: "Open Everyday",
    spotlightAction: "Reserve Table →",
    spotlightActionUrl: "#",
    ...heroData,
  };

  const containerRef = useRef(null);
  const cornerLayerRef = useRef(null);
  const [cornerDrag, setCornerDrag] = useState(null); // { i, x, y } in % while dragging
  const requestPrompt = useContext(PromptContext);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [themePopoverOpen, setThemePopoverOpen] = useState(false);

  // ── Selection-aware title coloring ──────────────────────────────────
  // Ref to the title's actual contentEditable DOM node, plus a ref that
  // remembers the last non-empty text selection the user made inside it —
  // as plain character offsets, not a live Range (see getTextOffsets above
  // for why) — so clicking the color swatch, which steals focus, doesn't
  // lose the highlighted range before we get a chance to use it, AND so
  // picking several colors in a row for that same highlighted range keeps
  // targeting just that range instead of only working the first time.
  const titleNodeRef = useRef(null);
  const savedTitleOffsetsRef = useRef(null); // { start, end } chars | null

  const captureTitleSelection = () => {
    const sel = typeof window !== "undefined" ? window.getSelection() : null;
    if (!sel || sel.rangeCount === 0) return;
    const range = sel.getRangeAt(0);
    if (range.collapsed) return;
    const node = titleNodeRef.current;
    if (node && node.contains(range.commonAncestorContainer)) {
      const offsets = getTextOffsets(node, range);
      if (offsets) savedTitleOffsetsRef.current = offsets;
    }
  };

  // Applies a color either to just the highlighted portion of the title
  // (if the user selected specific letters/words before opening the color
  // picker) or, when nothing was ever selected, to the whole title like
  // before.
  //
  // Works off the character offsets captured in captureTitleSelection,
  // re-resolved into a fresh Range against whatever the title's DOM
  // currently looks like — not a live/cloned Range — because a Range's
  // saved node references go stale the instant this function's own
  // update() call re-renders the title (dangerouslySetInnerHTML replaces
  // every child node). Crucially, the offsets are NOT cleared after a
  // successful apply: picking a second, third, etc. color for the exact
  // same highlighted text (without reselecting) keeps recoloring just that
  // text instead of silently falling back to recoloring the whole title.
  const applyTitleColor = (color) => {
    const node = titleNodeRef.current;
    const offsets = savedTitleOffsetsRef.current;

    if (node && offsets && offsets.end <= node.textContent.length) {
      try {
        const range = getRangeFromTextOffsets(node, offsets.start, offsets.end);
        if (range) {
          const frag = range.extractContents();
          const span = document.createElement("span");
          span.style.color = color;
          span.appendChild(frag);
          range.insertNode(span);

          // Merge any now-adjacent text nodes / collapse empty leftovers
          // so re-selecting later behaves predictably.
          node.normalize();
          pruneEmptySpans(node);

          const nextText = node.textContent;
          const nextHtml = node.innerHTML;
          const plainHtml = escapeTitleToHtml(nextText);
          onUpdatePageTitle?.(nextText);
          // Only keep titleHtml around when it actually differs from a plain
          // single-color render — this also determines whether the whole-title
          // color override below (data-custom-color) is allowed to apply, so a
          // partial per-letter recolor never gets clobbered by it.
          update({ titleHtml: nextHtml === plainHtml ? undefined : nextHtml });
          return;
        }
      } catch {
        // Fall through to the whole-title fallback below.
      }
    }

    // No active partial selection (or it couldn't be applied) — color the
    // whole title as before, and drop any per-letter formatting so the
    // uniform color is actually visible.
    savedTitleOffsetsRef.current = null;
    update({ titleColor: color, titleHtml: undefined });
  };

  // Gives each letter of the title (or, if a selection is active, each
  // letter of just the highlighted portion) its own unique color from
  // RAINBOW_PALETTE. Mirrors applyTitleColor's offset-based approach for
  // the exact same reason — and, like applyTitleColor, deliberately keeps
  // the saved offsets around afterward so re-rolling the rainbow for the
  // same selection keeps working on repeat clicks.
  const applyTitleRainbow = () => {
    const node = titleNodeRef.current;
    const offsets = savedTitleOffsetsRef.current;

    if (node && offsets && offsets.end <= node.textContent.length) {
      try {
        const range = getRangeFromTextOffsets(node, offsets.start, offsets.end);
        if (range) {
          const frag = range.extractContents();
          colorizeFragmentRainbow(frag);
          range.insertNode(frag);
          node.normalize();
          pruneEmptySpans(node);

          const nextText = node.textContent;
          const nextHtml = node.innerHTML;
          const plainHtml = escapeTitleToHtml(nextText);
          onUpdatePageTitle?.(nextText);
          update({ titleHtml: nextHtml === plainHtml ? undefined : nextHtml });
          return;
        }
      } catch {
        // Fall through to the whole-title rainbow below.
      }
    }

    // No usable selection — rainbow the whole title, and drop any single
    // flat titleColor so it can't fight with the new per-letter spans.
    savedTitleOffsetsRef.current = null;
    if (!node) return;

    const fullRange = document.createRange();
    fullRange.selectNodeContents(node);
    const frag = fullRange.extractContents();
    colorizeFragmentRainbow(frag);
    node.appendChild(frag); // node is empty after extractContents, so just append
    node.normalize();

    const nextText = node.textContent;
    const nextHtml = node.innerHTML;
    onUpdatePageTitle?.(nextText);
    update({ titleColor: undefined, titleHtml: nextHtml });
  };

  // Close settings modal on Escape
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        setThemePopoverOpen(false);
        setSettingsOpen(false);
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const activeTheme = HERO_THEMES.find((t) => t.id === data.theme) || HERO_THEMES[0];
  const activeHeight = HERO_HEIGHTS.find((h) => h.id === data.height) || HERO_HEIGHTS[1];

  const update = (patch) => {
    onUpdateHero?.({ ...data, ...patch });
  };

  // Background style computation
  const getHeroBackgroundStyle = () => {
    const opacity = (data.overlayOpacity ?? 60) / 100;
    // Video takes over the background entirely — it's rendered as a real <video>
    // element (see JSX below), so here we only need the font-family passthrough.
    if (heroVideo) {
      return { fontFamily: activeFontObj?.family };
    }
    if (heroImage) {
      const scrim = `rgba(0,0,0,${opacity})`;
      return {
        backgroundImage: `linear-gradient(${scrim}, ${scrim}), url(${heroImage})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
        fontFamily: activeFontObj?.family,
      };
    }
    if (data.theme === "custom") {
      if (data.customBgGradient) {
        return {
          background: data.customBgGradient,
          fontFamily: activeFontObj?.family,
        };
      }
      return {
        backgroundColor: data.customBgColor || heroColor,
        backgroundImage:
          "linear-gradient(115deg, rgba(255,255,255,0.05) 0%, transparent 40%), linear-gradient(245deg, rgba(0,0,0,0.2) 0%, transparent 50%)",
        fontFamily: activeFontObj?.family,
      };
    }
    return {
      background: activeTheme.background,
      fontFamily: activeFontObj?.family,
    };
  };

  const isMobile = deviceMode === "mobile";
  const isTablet = deviceMode === "tablet";
  const isCenter = data.layout === "center" || data.layout === "card";
  const isLeft = data.layout === "left";
  const isSplit = data.layout === "split";

  // Dynamic text color — prioritized from themeTextColor if selected, or hero custom data
  const heroTextColor = themeTextColor || data.textColor || activeTheme?.textColor || "#000000";
  const heroSubtitleColor = data.subtitleColor || (
    themeTextColor
      ? hexToRgba(themeTextColor, 0.9)
      : (data.textColor ? hexToRgba(data.textColor, 0.9) : (activeTheme?.subtitleColor || "#1e293b"))
  );

  // Auto-contrast fallback for the title specifically. heroTextColor above is
  // fine for a flat theme gradient (each theme's textColor was hand-picked
  // for it), but a background PHOTO or VIDEO can be any brightness, and a
  // low scrim opacity can leave a light photo showing straight through —
  // so for those cases we compute an actual best-contrast color instead of
  // trusting the theme's static default.
  const getAutoHeroTextColor = () => {
    if (heroVideo) {
      // Videos always sit under a dark scrim (see getHeroBackgroundStyle),
      // so white reliably wins once the scrim is at a reasonable opacity.
      const opacity = (data.overlayOpacity ?? 60) / 100;
      return opacity >= 0.35 ? "#ffffff" : "#000000";
    }
    if (heroImage) {
      // Scrim is a flat black overlay at `opacity` over the photo. At high
      // opacity the scrim dominates (safe for white text); at low opacity
      // the photo's own brightness matters more than we can know for sure,
      // so fall back to the theme's picked color rather than guessing.
      const opacity = (data.overlayOpacity ?? 60) / 100;
      if (opacity >= 0.45) return "#ffffff";
      return heroTextColor;
    }
    if (data.theme === "custom") {
      return getAutoTextColor(data.customBgGradient ? null : (data.customBgColor || heroColor));
    }
    // Flat theme gradient — trust the theme's own curated text color.
    return heroTextColor;
  };
  const autoHeroTextColor = getAutoHeroTextColor();

  // Registry of the stacked hero text elements, used so that dragging one of them near
  // another pushes the other out of the way instead of just overlapping it. Each entry's
  // `id` matches the `id` prop passed to that element's DraggableBox.
  const heroDragSiblings = [
    { id: "hero-site-name", onPositionChange: onUpdateHeroSiteNamePos },
    data.showBadge && { id: "hero-badge", onPositionChange: onUpdateHeroBadgePos },
    { id: "hero-title", onPositionChange: onUpdateHeroTitlePos },
    data.showSubtitle && { id: "hero-subtitle", onPositionChange: onUpdateHeroSubtitlePos },
    (data.showPrimaryBtn || data.showSecondaryBtn) && {
      id: "hero-buttons",
      onPositionChange: onUpdateHeroButtonsPos,
    },
  ].filter(Boolean);
  const siblingsExcluding = (id) => heroDragSiblings.filter((s) => s.id !== id);

  // Selected element position helper
  const isCurrentElementMoved = () => {
    if (selectedElementId === "hero-title") return !!heroTitlePos;
    if (selectedElementId === "hero-subtitle") return !!heroSubtitlePos;
    if (selectedElementId === "hero-badge") return !!heroBadgePos;
    if (selectedElementId === "hero-buttons") return !!heroButtonsPos;
    if (selectedElementId === "hero-site-name") return !!heroSiteNamePos;
    if (selectedElementId === "hero-spotlight") return !!heroSpotlightPos;
    return false;
  };

  // Element scale helpers
  const getElemScale = (id) => {
    return data.elementSizes?.[id]?.scale || 1;
  };

  const updateElemScale = (id, newScale) => {
    const prevSizes = data.elementSizes || {};
    update({
      elementSizes: {
        ...prevSizes,
        [id]: { ...(prevSizes[id] || {}), scale: newScale },
      },
    });
  };

  const resetElemScale = (id) => {
    const nextSizes = { ...(data.elementSizes || {}) };
    delete nextSizes[id];
    update({ elementSizes: nextSizes });
    showToast?.("Element size reset to default (100%)");
  };

  const resetCurrentElementPos = () => {
    if (selectedElementId === "hero-title") onResetHeroTitlePos?.();
    else if (selectedElementId === "hero-subtitle") onResetHeroSubtitlePos?.();
    else if (selectedElementId === "hero-badge") onResetHeroBadgePos?.();
    else if (selectedElementId === "hero-buttons") onResetHeroButtonsPos?.();
    else if (selectedElementId === "hero-site-name") onResetHeroSiteNamePos?.();
    else if (selectedElementId === "hero-spotlight") onResetHeroSpotlightPos?.();
    showToast?.("Position reset to default layout flow");
  };

  const handleDeleteCurrentElement = () => {
    if (selectedElementId === "hero-title") {
      const prev = pageTitle;
      onUpdatePageTitle?.("");
      update({ titleHtml: undefined });
      showToast?.("Hero title cleared", () => onUpdatePageTitle?.(prev));
    } else if (selectedElementId === "hero-subtitle") {
      update({ showSubtitle: false });
      showToast?.("Subtitle deleted", () => update({ showSubtitle: true }));
    } else if (selectedElementId === "hero-badge") {
      update({ showBadge: false });
      showToast?.("Badge deleted", () => update({ showBadge: true }));
    } else if (selectedElementId === "hero-buttons") {
      update({ showPrimaryBtn: false, showSecondaryBtn: false });
      showToast?.("Buttons removed", () => update({ showPrimaryBtn: true, showSecondaryBtn: true }));
    } else if (selectedElementId === "hero-site-name") {
      const prev = siteName;
      onUpdateSiteName?.("");
      showToast?.("Site name cleared", () => onUpdateSiteName?.(prev));
    } else if (selectedElementId === "hero-spotlight") {
      update({ showSpotlight: false });
      showToast?.("Spotlight card hidden", () => update({ showSpotlight: true }));
    }
    onSelectElement?.(null);
  };

  const handleEditCurrentElement = async () => {
    if (selectedElementId === "hero-title") {
      const next = await requestPrompt("Edit page title", pageTitle);
      if (next !== null) {
        onUpdatePageTitle?.(next.trim());
        // A manual full-text replace via prompt() can't express per-letter
        // colors, so treat it like a plain-text edit going forward.
        update({ titleHtml: undefined });
      }
    } else if (selectedElementId === "hero-subtitle") {
      const next = await requestPrompt("Edit hero subtitle", data.subtitle);
      if (next !== null) update({ subtitle: next.trim() });
    } else if (selectedElementId === "hero-badge") {
      const next = await requestPrompt("Edit announcement badge", data.badgeText);
      if (next !== null) update({ badgeText: next.trim() });
    } else if (selectedElementId === "hero-buttons") {
      const next = await requestPrompt("Edit primary button text", data.primaryBtnText);
      if (next !== null) update({ primaryBtnText: next.trim() });
    } else if (selectedElementId === "hero-site-name") {
      const next = await requestPrompt("Edit site name", siteName);
      if (next !== null) onUpdateSiteName?.(next.trim());
    } else if (selectedElementId === "hero-spotlight") {
      const next = await requestPrompt("Edit spotlight card title", data.spotlightTitle || (siteName || "The Grand Azure"));
      if (next !== null) update({ spotlightTitle: next.trim() });
    }
  };

  // Contextual toolbar rendered directly adjacent to the active selected element
  const renderElementToolbar = (elemId) => {
    if (previewMode || selectedElementId !== elemId) return null;
    return (
      <HeroElementToolbar
        elemId={elemId}
        pageTitleAlign={pageTitleAlign}
        onUpdatePageTitleAlign={onUpdatePageTitleAlign}
        isMoved={isCurrentElementMoved()}
        onResetPos={resetCurrentElementPos}
        scale={getElemScale(elemId)}
        onUpdateScale={(scale) => updateElemScale(elemId, scale)}
        onResetScale={() => resetElemScale(elemId)}
        onEdit={handleEditCurrentElement}
        onDelete={handleDeleteCurrentElement}
        onDuplicate={elemId === "hero-title" ? onDuplicateTitle : undefined}
        data={data}
        update={update}
        activeTheme={activeTheme}
        heroTextColor={heroTextColor}
        heroSubtitleColor={heroSubtitleColor}
        // Title-only: lets the toolbar's color swatch (and rainbow button)
        // recolor just the highlighted letters instead of the whole title.
        // Pass a CustomColorButton's onMouseDown to onColorPickerMouseDown,
        // and its onChange to onApplyColor, ONLY when elemId === "hero-title"
        // — for every other element (subtitle, badge, etc.) leave these
        // undefined so the toolbar keeps using update({ ...Color: c })
        // exactly like before.
        onColorPickerMouseDown={elemId === "hero-title" ? captureTitleSelection : undefined}
        onApplyColor={elemId === "hero-title" ? applyTitleColor : undefined}
        onApplyRainbow={elemId === "hero-title" ? applyTitleRainbow : undefined}
      />
    );
  };

  return (
    <div data-hero-container="true" className="relative group/hero select-none">
      {/* ── HERO BANNER CONTAINER ── */}
      <div
        ref={containerRef}
        onClick={(e) => {
          if (e.target === e.currentTarget) {
            onSelectElement?.(null);
          }
        }}
        style={{
          ...getHeroBackgroundStyle(),
          minHeight: isMobile ? "auto" : activeHeight.minHeight,
        }}
        className={`relative ${isMobile ? "px-4 py-8" : `px-6 sm:px-12 ${activeHeight.py}`} flex flex-col justify-center transition-all duration-300 overflow-hidden ${
          heroImage && !heroVideo ? "bg-cover bg-center" : ""
        }`}
      >
        {/* Background video (takes priority over background photo/theme) */}
        {heroVideo && (
          <>
            <video
              key={heroVideo}
              src={heroVideo}
              className="absolute inset-0 w-full h-full object-cover z-0"
              autoPlay
              muted
              loop
              playsInline
            />
            <div
              className="absolute inset-0 z-0"
              style={{ backgroundColor: `rgba(0,0,0,${(data.overlayOpacity ?? 60) / 100})` }}
            />
          </>
        )}

        {/* Small corner photos (top-left, top-right, bottom-left, bottom-right).
             Each slot can be replaced or removed here; removed slots can be added back from the hero settings panel.
             cornerPhotoOverrides is keyed by slot: missing = default photo,
             null = removed, string = custom photo. */}
        {data.showCornerPhotos !== false && !isMobile && (
          <div ref={cornerLayerRef} className="absolute inset-0 pointer-events-none z-20 overflow-hidden">
            {[0, 1, 2, 3].map((i) => {
              const overrides = data.cornerPhotoOverrides || {};
              const src = i in overrides ? overrides[i] : cornerPhotos[i];
              const size = isTablet ? "w-16 h-16" : "w-24 h-24 lg:w-28 lg:h-28";
              const spots = [
                "top-14 left-5 -rotate-6",
                "top-14 right-5 rotate-6",
                "bottom-6 left-5 rotate-3",
                "bottom-6 right-5 -rotate-3",
              ];
              const rots = ["-rotate-6", "rotate-6", "rotate-3", "-rotate-3"];
              // Saved position (in % of the hero) once the photo has been dragged.
              const savedPos = (data.cornerPhotoPos || {})[i];
              const pos = cornerDrag && cornerDrag.i === i ? cornerDrag : savedPos;
              const posStyle = pos ? { left: `${pos.x}%`, top: `${pos.y}%` } : undefined;

              // Drag the photo anywhere inside the hero (edit mode only).
              const startDrag = (e) => {
                if (previewMode) return;
                if (e.target.closest && e.target.closest("button")) return;
                const layer = cornerLayerRef.current;
                const el = e.currentTarget;
                if (!layer) return;
                e.preventDefault();
                e.stopPropagation();
                const W = layer.clientWidth, H = layer.clientHeight;
                const startLeft = el.offsetLeft, startTop = el.offsetTop;
                const startX = e.clientX, startY = e.clientY;
                const maxL = Math.max(0, W - el.offsetWidth), maxT = Math.max(0, H - el.offsetHeight);
                let last = { i, x: (startLeft / W) * 100, y: (startTop / H) * 100 };
                try { el.setPointerCapture(e.pointerId); } catch {}
                const move = (ev) => {
                  const l = Math.min(maxL, Math.max(0, startLeft + (ev.clientX - startX)));
                  const t = Math.min(maxT, Math.max(0, startTop + (ev.clientY - startY)));
                  last = { i, x: (l / W) * 100, y: (t / H) * 100 };
                  setCornerDrag(last);
                };
                const up = () => {
                  el.removeEventListener("pointermove", move);
                  el.removeEventListener("pointerup", up);
                  el.removeEventListener("pointercancel", up);
                  onUpdateHero({
                    cornerPhotoPos: { ...(data.cornerPhotoPos || {}), [i]: { x: +last.x.toFixed(2), y: +last.y.toFixed(2) } },
                  });
                  setCornerDrag(null);
                };
                el.addEventListener("pointermove", move);
                el.addEventListener("pointerup", up);
                el.addEventListener("pointercancel", up);
              };
              const setSlot = (value) =>
                onUpdateHero({ cornerPhotoOverrides: { ...(data.cornerPhotoOverrides || {}), [i]: value } });
              const pick = () => openFileBrowser && openFileBrowser((dataUrl) => setSlot(dataUrl));

              // Removed slot: nothing is drawn. It can be added back from the hero settings panel.
              if (!src) return null;

              return (
                <div
                  key={i}
                  onPointerDown={startDrag}
                  onMouseDown={(e) => { if (!previewMode) e.stopPropagation(); }}
                  style={{ ...(posStyle || {}), touchAction: "none" }}
                  title={previewMode ? undefined : "Drag to move"}
                  className={`absolute ${pos ? rots[i] : spots[i]} ${size} ${
                    previewMode ? "" : `pointer-events-auto ${cornerDrag && cornerDrag.i === i ? "cursor-grabbing z-10" : "cursor-grab"}`
                  }`}
                >
                  <div className="w-full h-full rounded-2xl overflow-hidden border-[3px] border-white/90 shadow-xl bg-slate-200/40">
                    <img
                      src={src}
                      alt=""
                      width="180"
                      height="180"
                      loading="lazy"
                      draggable={false}
                      onError={(e) => { e.currentTarget.parentElement.parentElement.style.display = "none"; }}
                      className="w-full h-full object-cover"
                      style={{ aspectRatio: "1 / 1", ...(i === 3 && !(i in overrides) ? { transform: "scale(1.6)", objectPosition: "70% 70%" } : {}) }}
                    />
                  </div>
                  {!previewMode && (
                    <div className="absolute -top-3 -right-3 flex items-center gap-1 z-10">
                      <button
                        type="button"
                        onPointerDown={(e) => e.stopPropagation()}
                        onMouseDown={(e) => e.stopPropagation()}
                        onClick={(e) => { e.stopPropagation(); pick(); }}
                        title="Replace photo"
                        className="w-7 h-7 rounded-full bg-white text-slate-800 flex items-center justify-center shadow-lg border border-slate-200 hover:bg-slate-100 hover:scale-110 transition-transform cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onPointerDown={(e) => e.stopPropagation()}
                        onMouseDown={(e) => e.stopPropagation()}
                        onClick={(e) => {
                          e.stopPropagation();
                          const prev = overrides;
                          setSlot(null);
                          showToast && showToast("Photo removed", () => onUpdateHero({ cornerPhotoOverrides: prev }));
                        }}
                        title="Remove photo"
                        className="w-7 h-7 rounded-full bg-white text-rose-600 flex items-center justify-center shadow-lg border border-slate-200 hover:bg-rose-50 hover:scale-110 transition-transform cursor-pointer"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* Subtle decorative background texture circles */}
        {!heroImage && !heroVideo && (
          <div className="absolute inset-0 pointer-events-none overflow-hidden opacity-30">
            <div className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-white/10 blur-3xl" />
            <div className="absolute -bottom-24 -left-24 w-96 h-96 rounded-full bg-blue-500/10 blur-3xl" />
          </div>
        )}

        {/* ── FLOATING HOVER EDIT CHROME (Top Right - Edit Mode Only) ──
             pointer-events stay off until actually visible/hovered, so this
             invisible overlay never silently blocks clicks on hero content underneath. */}
        {!previewMode && (
          <div data-hero-chrome="true" className="absolute top-4 right-6 flex items-center gap-1.5 opacity-0 pointer-events-none group-hover/hero:opacity-100 group-hover/hero:pointer-events-auto focus-within:opacity-100 focus-within:pointer-events-auto transition-opacity z-30 bg-white/98 backdrop-blur-md p-1 rounded-xl shadow-lg border border-gray-200/90">
            <span
              className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-lg shadow-2xs flex items-center gap-1"
              style={{ backgroundColor: "#2563eb", color: "#ffffff" }}
            >
              <Sparkles className="w-3 h-3" /> Hero
            </span>

            {/* Quick Layout Buttons */}
            <div className="flex items-center gap-0.5">
              {HERO_LAYOUTS.map((lay) => (
                <button
                  key={lay.id}
                  type="button"
                  onClick={() => {
                    update({ layout: lay.id });
                    showToast?.(`Hero layout: ${lay.label}`);
                  }}
                  className={`px-2 py-1 text-[11px] font-medium rounded-lg transition-colors border focus:outline-none ${
                    data.layout === lay.id
                      ? "!bg-black !text-white !border-black font-bold shadow-2xs"
                      : "border-transparent text-slate-700 hover:text-slate-950 hover:bg-slate-100 font-semibold"
                  }`}
                  style={
                    data.layout === lay.id
                      ? { backgroundColor: "#000000", color: "#ffffff", borderColor: "#000000" }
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

            {/* Hero Image Replace Button */}
            <button
              onClick={() => openFileBrowser?.((url) => onUpdateHeroImage?.(url))}
              className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-700 hover:text-slate-950 transition-all"
              title={heroImage ? "Change Hero Photo" : "Add Hero Photo"}
            >
              <ImageIcon className="w-3.5 h-3.5 text-blue-600" />
            </button>

            {/* Hero Video Replace Button */}
            <button
              onClick={() => openFileBrowser?.((url) => onUpdateHeroVideo?.(url), "video/*")}
              className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-700 hover:text-slate-950 transition-all"
              title={heroVideo ? "Change Hero Video" : "Add Hero Background Video"}
            >
              <Video className="w-3.5 h-3.5 text-blue-600" />
            </button>

            {/* Hero Full Settings Button */}
            <button
              onClick={() => setSettingsOpen((prev) => !prev)}
              className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-700 hover:text-slate-950 transition-all hero-settings-container"
              title="Hero Settings & Customization"
            >
              <Settings className="w-3.5 h-3.5 text-slate-700" />
            </button>

            {/* ── DELETE HERO SECTION BUTTON ── */}
            <button
              onClick={() => onDeleteHero?.()}
              className="p-1.5 rounded-lg hover:bg-red-50 text-red-600 transition-all"
              title="Delete Hero section from page"
            >
              <Trash2 className="w-3.5 h-3.5 text-red-500" />
            </button>
          </div>
        )}

        {/* ── HERO CONTENT WRAPPER ── */}
        <div
          className={`z-10 w-full transition-all duration-200 ${
            isMobile
              ? `max-w-full flex flex-col ${isCenter ? "items-center text-center" : "items-start text-left"} gap-5`
              : isCenter
              ? "max-w-4xl mx-auto flex flex-col items-center text-center"
              : isSplit
              ? "max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-8 items-center"
              : "max-w-4xl" // left aligned
          }`}
        >
          {/* Main Hero Column */}
          <div className={isMobile ? `w-full ${isCenter ? "flex flex-col items-center text-center" : "text-left"}` : isSplit ? "md:col-span-7 text-left" : isCenter ? "w-full flex flex-col items-center text-center" : "w-full text-left"}>
            
            {/* Movable Site Name / Sub-brand in Hero (if shown) */}
            <div className={`mb-2 w-full flex ${isCenter ? "justify-center text-center" : "justify-start text-left"}`}>
              <DraggableBox
                id="hero-site-name"
                isSelected={!previewMode && selectedElementId === "hero-site-name"}
                onSelect={() => onSelectElement?.("hero-site-name")}
                position={heroSiteNamePos}
                onPositionChange={onUpdateHeroSiteNamePos}
                siblings={siblingsExcluding("hero-site-name")}
                scale={getElemScale("hero-site-name")}
                onScaleChange={(s) => updateElemScale("hero-site-name", s)}
                containerRef={containerRef}
                disabled={previewMode}
                align={isCenter ? "center" : pageTitleAlign}
                toolbar={renderElementToolbar("hero-site-name")}
                className="px-2 py-0.5 inline-block"
              >
                {({ isDragging }) => (
                  <input
                    value={siteName}
                    onChange={(e) => onUpdateSiteName?.(e.target.value)}
                    onFocus={() => onSelectElement?.("hero-site-name")}
                    placeholder="Enter site name"
                    disabled={previewMode}
                    className={`bg-transparent text-sm font-semibold outline-none w-48 sm:w-64 placeholder:opacity-50 transition-all ${
                      isCenter ? "text-center" : "text-left"
                    } ${isDragging ? "select-none pointer-events-none" : ""}`}
                    style={{ color: data.siteNameColor || heroTextColor, fontFamily: activeFontObj?.family }}
                  />
                )}
              </DraggableBox>
            </div>

            {/* 1. Optional Hero Badge / Chip — FULLY MOVABLE & RESIZABLE */}
            {data.showBadge && (
              <div
                className={`mb-4 w-full flex ${
                  isCenter ? "justify-center text-center" : "justify-start text-left"
                }`}
              >
                <DraggableBox
                  id="hero-badge"
                  isSelected={!previewMode && selectedElementId === "hero-badge"}
                  onSelect={() => onSelectElement?.("hero-badge")}
                  position={heroBadgePos}
                  onPositionChange={onUpdateHeroBadgePos}
                  siblings={siblingsExcluding("hero-badge")}
                  scale={getElemScale("hero-badge")}
                  onScaleChange={(s) => updateElemScale("hero-badge", s)}
                  containerRef={containerRef}
                  disabled={previewMode}
                  align={isCenter ? "center" : pageTitleAlign}
                  toolbar={renderElementToolbar("hero-badge")}
                  className="px-1 py-0.5 inline-block"
                >
                  {({ isDragging }) => (
                    <HeroBadge
                      data={data}
                      update={update}
                      previewMode={previewMode}
                      isMobile={isMobile}
                      activeTheme={activeTheme}
                      onSelectElement={onSelectElement}
                      isDragging={isDragging}
                    />
                  )}
                </DraggableBox>
              </div>
            )}

            {/* 2. Hero Headline Title — FULLY MOVABLE & RESIZABLE */}
            <div className={`w-full flex ${isCenter ? "justify-center text-center" : "justify-start text-left"}`}>
              <DraggableBox
                id="hero-title"
                isSelected={!previewMode && selectedElementId === "hero-title"}
                onSelect={() => onSelectElement?.("hero-title")}
                position={heroTitlePos}
                onPositionChange={onUpdateHeroTitlePos}
                siblings={siblingsExcluding("hero-title")}
                scale={getElemScale("hero-title")}
                onScaleChange={(s) => updateElemScale("hero-title", s)}
                containerRef={containerRef}
                disabled={previewMode}
                align={isCenter ? "center" : pageTitleAlign}
                toolbar={renderElementToolbar("hero-title")}
                className="px-2 py-1 inline-block max-w-full"
              >
                {({ isDragging }) => (
                  <div
                    ref={titleNodeRef}
                    contentEditable={!previewMode}
                    suppressContentEditableWarning
                    data-hero-title="true"
                    // Always "true": without this, the page's global
                    // theme-color CSS rule (`!important`) overrides
                    // whatever color is set below, no matter what it is.
                    data-custom-color="true"
                    onFocus={() => onSelectElement?.("hero-title")}
                    onBlur={(e) => {
                      const nextText = e.currentTarget.textContent;
                      const nextHtml = e.currentTarget.innerHTML;
                      const plainHtml = escapeTitleToHtml(nextText);
                      onUpdatePageTitle?.(nextText);
                      update({ titleHtml: nextHtml === plainHtml ? undefined : nextHtml });
                    }}
                    onMouseUp={captureTitleSelection}
                    onKeyUp={captureTitleSelection}
                    onSelect={captureTitleSelection}
                    className={`outline-none cursor-text transition-all ${isCenter ? "text-center" : "text-left"} ${
                      isDragging ? "select-none pointer-events-none" : ""
                    }`}
                    style={{
                      color: data.titleColor || autoHeroTextColor,
                      "--custom-text-color": data.titleColor || autoHeroTextColor,
                      fontFamily: activeFontObj?.family,
                      fontSize: isMobile
                        ? `${Math.min(Math.round(themeTitleSize * 0.46), 24)}px`
                        : isTablet
                        ? `${Math.min(Math.round(themeTitleSize * 0.72), 34)}px`
                        : `${themeTitleSize}px`,
                      fontWeight: themeFontWeight,
                      fontStyle: themeFontStyle,
                      lineHeight: isMobile ? 1.2 : 1.12,
                      wordBreak: isMobile ? "normal" : "break-word",
                      overflowWrap: "break-word",
                    }}
                    dangerouslySetInnerHTML={{ __html: data.titleHtml ?? escapeTitleToHtml(pageTitle) }}
                  />
                )}
              </DraggableBox>
            </div>

            {/* 3. Hero Subtitle / Description — FULLY MOVABLE & RESIZABLE */}
            {data.showSubtitle && (
              <div
                className={`mt-4 ${
                  isCenter
                    ? "max-w-2xl mx-auto text-center"
                    : "max-w-xl text-left"
                }`}
              >
                <DraggableBox
                  id="hero-subtitle"
                  isSelected={!previewMode && selectedElementId === "hero-subtitle"}
                  onSelect={() => onSelectElement?.("hero-subtitle")}
                  position={heroSubtitlePos}
                  onPositionChange={onUpdateHeroSubtitlePos}
                  siblings={siblingsExcluding("hero-subtitle")}
                  scale={getElemScale("hero-subtitle")}
                  onScaleChange={(s) => updateElemScale("hero-subtitle", s)}
                  containerRef={containerRef}
                  disabled={previewMode}
                  align={isCenter ? "center" : pageTitleAlign}
                  toolbar={renderElementToolbar("hero-subtitle")}
                  className="px-2 py-1 inline-block max-w-full"
                >
                  {({ isDragging }) => (
                    <div
                      contentEditable={!previewMode}
                      suppressContentEditableWarning
                      data-hero-subtitle="true"
                      data-custom-color={data.subtitleColor ? "true" : undefined}
                      onFocus={() => onSelectElement?.("hero-subtitle")}
                      onBlur={(e) => update({ subtitle: e.currentTarget.textContent })}
                      className={`${isMobile ? "text-xs sm:text-sm leading-relaxed" : "text-base sm:text-lg leading-relaxed"} outline-none cursor-text font-normal opacity-95 transition-opacity ${
                        isDragging ? "select-none pointer-events-none" : ""
                      }`}
                      style={{
                        color: data.subtitleColor || heroSubtitleColor,
                        "--custom-text-color": data.subtitleColor || heroSubtitleColor,
                        fontFamily: activeFontObj?.family,
                        fontSize: isMobile ? "13px" : undefined,
                      }}
                    >
                      {data.subtitle}
                    </div>
                  )}
                </DraggableBox>
              </div>
            )}

            {/* 4. Action Buttons (Primary & Secondary) — FULLY MOVABLE & RESIZABLE */}
            {(data.showPrimaryBtn || data.showSecondaryBtn) && (
              <div
                className={`${isMobile ? "mt-4" : "mt-7"} flex ${
                  isCenter
                    ? "justify-center"
                    : "justify-start"
                }`}
              >
                <DraggableBox
                  id="hero-buttons"
                  isSelected={!previewMode && selectedElementId === "hero-buttons"}
                  onSelect={() => onSelectElement?.("hero-buttons")}
                  position={heroButtonsPos}
                  onPositionChange={onUpdateHeroButtonsPos}
                  siblings={siblingsExcluding("hero-buttons")}
                  scale={getElemScale("hero-buttons")}
                  onScaleChange={(s) => updateElemScale("hero-buttons", s)}
                  containerRef={containerRef}
                  disabled={previewMode}
                  align={isCenter ? "center" : pageTitleAlign}
                  toolbar={renderElementToolbar("hero-buttons")}
                  className="px-2 py-1 inline-block"
                >
                  {({ isDragging }) => (
                    <HeroButtons
                      data={data}
                      update={update}
                      previewMode={previewMode}
                      isMobile={isMobile}
                      activeTheme={activeTheme}
                      onSelectElement={onSelectElement}
                      isDragging={isDragging}
                    />
                  )}
                </DraggableBox>
              </div>
            )}
          </div>

          {/* Optional Split Layout Right Showcase Card — FULLY MOVABLE & RESIZABLE */}
          {isSplit && data.showSpotlight !== false && (
            <div className={isMobile ? "w-full flex items-center justify-center mt-3" : "md:col-span-5 flex items-center justify-center w-full"}>
              <DraggableBox
                id="hero-spotlight"
                isSelected={!previewMode && selectedElementId === "hero-spotlight"}
                onSelect={() => onSelectElement?.("hero-spotlight")}
                position={isMobile ? null : heroSpotlightPos}
                onPositionChange={onUpdateHeroSpotlightPos}
                scale={getElemScale("hero-spotlight")}
                onScaleChange={(s) => updateElemScale("hero-spotlight", s)}
                containerRef={containerRef}
                disabled={previewMode}
                align="center"
                toolbar={renderElementToolbar("hero-spotlight")}
                className={isMobile ? "w-full max-w-[270px] inline-block mx-auto" : "w-full max-w-[360px] inline-block"}
                style={{
                  width: isMobile ? "270px" : (heroSpotlightPos ? "360px" : "100%"),
                  maxWidth: isMobile ? "min(270px, calc(100% - 16px))" : "min(360px, calc(100% - 16px))"
                }}
              >
                {({ isDragging }) => (
                  <div
                    onClick={() => {
                      if (!previewMode) onSelectElement?.("hero-spotlight");
                    }}
                    style={{ maxWidth: isMobile ? "270px" : "360px", color: data.spotlightTextColor || undefined }}
                    className={`w-full rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 flex flex-col justify-between shadow-xl text-white transition-all ${
                      isMobile
                        ? "p-3.5 max-w-[270px] h-auto min-h-0 gap-2.5"
                        : "p-6 max-w-[360px] aspect-[4/3]"
                    } ${
                      isDragging ? "select-none pointer-events-none" : ""
                    } ${!previewMode && selectedElementId === "hero-spotlight" ? "ring-2 ring-blue-400/80 shadow-2xl" : ""}`}
                  >
                    {/* Top Row: Tagline / Badge & Sparkles */}
                    <div className="flex items-center justify-between gap-2">
                      <span
                        contentEditable={!previewMode}
                        suppressContentEditableWarning
                        onFocus={() => onSelectElement?.("hero-spotlight")}
                        onBlur={(e) => update({ spotlightTag: e.currentTarget.textContent || "Featured Spotlight" })}
                        className={`${isMobile ? "text-[10px] px-1 py-0.5" : "text-xs px-1.5 py-0.5"} uppercase tracking-wider font-semibold opacity-75 outline-none rounded transition-all ${
                          !previewMode ? "cursor-text hover:bg-white/15 focus:bg-white/20 focus:opacity-100 focus:ring-1 focus:ring-white/40" : ""
                        }`}
                        title={previewMode ? undefined : "Click to edit spotlight badge"}
                      >
                        {data.spotlightTag || "Featured Spotlight"}
                      </span>
                      <Sparkles className={`${isMobile ? "w-3.5 h-3.5" : "w-4 h-4"} text-amber-400 shrink-0`} />
                    </div>

                    {/* Middle: Title & Description */}
                    <div className={isMobile ? "py-1" : "my-auto py-2"}>
                      <div
                        contentEditable={!previewMode}
                        suppressContentEditableWarning
                        onFocus={() => onSelectElement?.("hero-spotlight")}
                        onBlur={(e) => update({ spotlightTitle: e.currentTarget.textContent || (siteName || "The Grand Azure") })}
                        className={`${isMobile ? "text-sm leading-snug" : "text-xl"} font-bold mb-0.5 outline-none rounded px-1.5 py-0.5 transition-all ${
                          !previewMode ? "cursor-text hover:bg-white/15 focus:bg-white/20 focus:ring-1 focus:ring-white/40" : ""
                        }`}
                        title={previewMode ? undefined : "Click to edit spotlight title"}
                      >
                        {data.spotlightTitle !== undefined && data.spotlightTitle !== null && data.spotlightTitle !== ""
                          ? data.spotlightTitle
                          : (siteName || "The Grand Azure")}
                      </div>
                      <div
                        contentEditable={!previewMode}
                        suppressContentEditableWarning
                        onFocus={() => onSelectElement?.("hero-spotlight")}
                        onBlur={(e) => update({ spotlightDesc: e.currentTarget.textContent || "Curated culinary elegance, crafted with passion and precision." })}
                        className={`${isMobile ? "text-[11px] leading-snug line-clamp-2" : "text-xs leading-relaxed"} opacity-80 outline-none rounded px-1.5 py-0.5 transition-all ${
                          !previewMode ? "cursor-text hover:bg-white/15 focus:bg-white/20 focus:opacity-100 focus:ring-1 focus:ring-white/40" : ""
                        }`}
                        title={previewMode ? undefined : "Click to edit description"}
                      >
                        {data.spotlightDesc || "Curated culinary elegance, crafted with passion and precision."}
                      </div>
                    </div>

                    {/* Bottom: Hours / Info & CTA Action */}
                    <div className={`${isMobile ? "pt-2 text-[10.5px]" : "pt-3 text-xs"} border-t border-white/10 flex items-center justify-between font-medium gap-2`}>
                      <span
                        contentEditable={!previewMode}
                        suppressContentEditableWarning
                        onFocus={() => onSelectElement?.("hero-spotlight")}
                        onBlur={(e) => update({ spotlightInfo: e.currentTarget.textContent || "Open Everyday" })}
                        className={`opacity-75 outline-none rounded px-1.5 py-0.5 transition-all ${
                          !previewMode ? "cursor-text hover:bg-white/15 focus:bg-white/20 focus:opacity-100 focus:ring-1 focus:ring-white/40" : ""
                        }`}
                        title={previewMode ? undefined : "Click to edit schedule or note"}
                      >
                        {data.spotlightInfo || "Open Everyday"}
                      </span>

                      {previewMode ? (
                        <a
                          href={data.spotlightActionUrl || "#"}
                          className="text-amber-300 hover:text-amber-200 font-semibold transition-colors"
                        >
                          {data.spotlightAction || "Reserve Table →"}
                        </a>
                      ) : (
                        <div className="inline-flex items-center gap-1 group/act">
                          <span
                            contentEditable={!previewMode}
                            suppressContentEditableWarning
                            onFocus={() => onSelectElement?.("hero-spotlight")}
                            onBlur={(e) => update({ spotlightAction: e.currentTarget.textContent || "Reserve Table →" })}
                            className="text-amber-300 font-semibold outline-none rounded px-1.5 py-0.5 transition-all cursor-text hover:bg-white/15 focus:bg-white/20 focus:ring-1 focus:ring-white/40"
                            title="Click to edit action text"
                          >
                            {data.spotlightAction || "Reserve Table →"}
                          </span>
                          <button
                            type="button"
                            onClick={async (e) => {
                              e.stopPropagation();
                              const nextUrl = await requestPrompt("Edit Action Link URL (e.g. #reservations or https://...)", data.spotlightActionUrl || "#");
                              if (nextUrl !== null) update({ spotlightActionUrl: nextUrl.trim() });
                            }}
                            className="opacity-0 group-hover/act:opacity-100 text-[10px] text-white/80 hover:text-white bg-black/40 hover:bg-black/60 px-1.5 py-0.5 rounded transition-all"
                            title="Edit button link URL"
                          >
                            URL
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </DraggableBox>
            </div>
          )}
        </div>
      </div>

      {/* ── HERO SETTINGS MODAL / SLIDEOVER ── */}
      {!previewMode && settingsOpen && typeof document !== "undefined" && createPortal(
        <div
          data-hero-modal="true"
          data-modal="true"
          onClick={() => setSettingsOpen(false)}
          className="fixed inset-0 z-[999999] flex items-center justify-center bg-black/60 backdrop-blur-md p-4 animate-in fade-in duration-150 overflow-y-auto"
        >
          <div
            data-hero-modal="true"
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
                  <h3 className="font-bold text-gray-900 text-sm">Hero Customization</h3>
                  <p className="text-xs text-gray-500">Themes, layout variants, subtitle, buttons & sizing</p>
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
              {/* Hero Text Colour Control */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider">
                    Hero Text Colour
                  </label>
                  {data.textColor && (
                    <button
                      type="button"
                      onClick={() => update({ textColor: "" })}
                      className="text-[10px] text-gray-500 hover:text-gray-800 font-medium"
                    >
                      Reset to default
                    </button>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <label className="flex items-center gap-2 text-xs text-gray-600 cursor-pointer bg-gray-50 border border-gray-200 px-3 py-1.5 rounded-xl flex-1">
                    <input
                      type="color"
                      value={heroTextColor || "#000000"}
                      onInput={(e) => update({ textColor: e.target.value })}
                      onChange={(e) => update({ textColor: e.target.value })}
                      className="w-5 h-5 rounded cursor-pointer border-0 p-0"
                    />
                    <span className="font-mono text-xs uppercase">{data.textColor || themeTextColor || "Theme Default"}</span>
                  </label>
                </div>
              </div>

              {/* 1. Theme Presets */}
              <div className="border-t border-gray-100 pt-4">
                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">
                  Hero Theme Preset
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {HERO_THEMES.map((th) => {
                    const isSelected = data.theme === th.id;
                    return (
                      <button
                        key={th.id}
                        onClick={() => {
                          update({ theme: th.id });
                          if (th.id !== "custom") onUpdateHeroColor?.(th.background);
                        }}
                        className={`p-3 rounded-xl border text-left flex items-start gap-2.5 transition-all ${
                          isSelected
                            ? "border-blue-500 bg-blue-50/40 ring-2 ring-blue-500/20"
                            : "border-gray-200 hover:border-gray-300 hover:bg-gray-50"
                        }`}
                      >
                        <span
                          className="w-5 h-5 rounded-full shrink-0 mt-0.5 border border-white/50 shadow-2xs"
                          style={{ background: th.previewGradient }}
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

              {/* 2. Hero Layout Variations */}
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">
                  Layout Structure
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {HERO_LAYOUTS.map((lay) => {
                    const isSelected = data.layout === lay.id;
                    return (
                      <button
                        key={lay.id}
                        type="button"
                        onClick={() => update({ layout: lay.id })}
                        className={`p-3 rounded-xl border text-left transition-all focus:outline-none ${
                          isSelected
                            ? "!border-black !bg-black"
                            : "border-gray-200 hover:border-gray-300 hover:bg-gray-50"
                        }`}
                        style={isSelected ? { backgroundColor: "#000000", borderColor: "#000000" } : undefined}
                      >
                        <div
                          className={`text-xs font-semibold ${isSelected ? "!text-white" : "text-gray-900"}`}
                          style={isSelected ? { color: "#ffffff" } : undefined}
                        >
                          {lay.label}
                        </div>
                        <div
                          className={`text-[10px] ${isSelected ? "!text-gray-300" : "text-gray-500"}`}
                          style={isSelected ? { color: "#d1d5db" } : undefined}
                        >
                          {lay.desc}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 3. Subtitle & Badge Toggles */}
              <div className="border-t border-gray-100 pt-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-xs font-semibold text-gray-900">Announcement Badge</div>
                    <div className="text-[11px] text-gray-500">Pill badge shown above the main title</div>
                  </div>
                  <input
                    type="checkbox"
                    checked={data.showBadge}
                    onChange={(e) => update({ showBadge: e.target.checked })}
                    className="w-4 h-4 accent-blue-600 rounded cursor-pointer"
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-xs font-semibold text-gray-900">Hero Subtitle / Description</div>
                    <div className="text-[11px] text-gray-500">Descriptive paragraph under the title</div>
                  </div>
                  <input
                    type="checkbox"
                    checked={data.showSubtitle}
                    onChange={(e) => update({ showSubtitle: e.target.checked })}
                    className="w-4 h-4 accent-blue-600 rounded cursor-pointer"
                  />
                </div>
              </div>

              {/* 5. Action Buttons Settings */}
              <div className="border-t border-gray-100 pt-4 space-y-3">
                <div className="text-xs font-bold text-gray-700 uppercase tracking-wider">
                  Call to Action Buttons
                </div>

                {/* Primary Button */}
                <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-gray-800">Primary Button</span>
                    <input
                      type="checkbox"
                      checked={data.showPrimaryBtn}
                      onChange={(e) => update({ showPrimaryBtn: e.target.checked })}
                      className="w-4 h-4 accent-blue-600 rounded cursor-pointer"
                    />
                  </div>
                  {data.showPrimaryBtn && (
                    <div className="grid grid-cols-2 gap-2 pt-1">
                      <input
                        type="text"
                        value={data.primaryBtnText}
                        onChange={(e) => update({ primaryBtnText: e.target.value })}
                        placeholder="Label"
                        className="text-xs border rounded-lg px-2.5 py-1.5 bg-white"
                      />
                      <input
                        type="text"
                        value={data.primaryBtnUrl}
                        onChange={(e) => update({ primaryBtnUrl: e.target.value })}
                        placeholder="Link URL"
                        className="text-xs border rounded-lg px-2.5 py-1.5 bg-white"
                      />
                    </div>
                  )}
                </div>

                {/* Secondary Button */}
                <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-gray-800">Secondary Button</span>
                    <input
                      type="checkbox"
                      checked={data.showSecondaryBtn}
                      onChange={(e) => update({ showSecondaryBtn: e.target.checked })}
                      className="w-4 h-4 accent-blue-600 rounded cursor-pointer"
                    />
                  </div>
                  {data.showSecondaryBtn && (
                    <div className="grid grid-cols-2 gap-2 pt-1">
                      <input
                        type="text"
                        value={data.secondaryBtnText}
                        onChange={(e) => update({ secondaryBtnText: e.target.value })}
                        placeholder="Label"
                        className="text-xs border rounded-lg px-2.5 py-1.5 bg-white"
                      />
                      <input
                        type="text"
                        value={data.secondaryBtnUrl}
                        onChange={(e) => update({ secondaryBtnUrl: e.target.value })}
                        placeholder="Link URL"
                        className="text-xs border rounded-lg px-2.5 py-1.5 bg-white"
                      />
                    </div>
                  )}
                </div>
              </div>

              {/* 5b. Split Layout Showcase / Spotlight Card Settings */}
              {isSplit && (
                <div className="border-t border-gray-100 pt-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-xs font-semibold text-gray-900">Showcase Spotlight Card</div>
                      <div className="text-[11px] text-gray-500">Feature card on the right of split hero</div>
                    </div>
                    <input
                      type="checkbox"
                      checked={data.showSpotlight !== false}
                      onChange={(e) => update({ showSpotlight: e.target.checked })}
                      className="w-4 h-4 accent-blue-600 rounded cursor-pointer"
                    />
                  </div>

                  {data.showSpotlight !== false && (
                    <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-2.5">
                      <div className="space-y-1">
                        <label className="text-[11px] font-semibold text-gray-600">Spotlight Tagline</label>
                        <input
                          type="text"
                          value={data.spotlightTag || ""}
                          onChange={(e) => update({ spotlightTag: e.target.value })}
                          placeholder="Featured Spotlight"
                          className="w-full text-xs border rounded-lg px-2.5 py-1.5 bg-white"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[11px] font-semibold text-gray-600">Card Title</label>
                        <input
                          type="text"
                          value={data.spotlightTitle ?? ""}
                          onChange={(e) => update({ spotlightTitle: e.target.value })}
                          placeholder={siteName || "The Grand Azure"}
                          className="w-full text-xs border rounded-lg px-2.5 py-1.5 bg-white"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[11px] font-semibold text-gray-600">Card Description</label>
                        <textarea
                          rows={2}
                          value={data.spotlightDesc || ""}
                          onChange={(e) => update({ spotlightDesc: e.target.value })}
                          placeholder="Curated culinary elegance, crafted with passion and precision."
                          className="w-full text-xs border rounded-lg p-2 bg-white resize-none"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div className="space-y-1">
                          <label className="text-[11px] font-semibold text-gray-600">Hours / Info</label>
                          <input
                            type="text"
                            value={data.spotlightInfo || ""}
                            onChange={(e) => update({ spotlightInfo: e.target.value })}
                            placeholder="Open Everyday"
                            className="text-xs border rounded-lg px-2.5 py-1.5 bg-white w-full"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[11px] font-semibold text-gray-600">Action Label</label>
                          <input
                            type="text"
                            value={data.spotlightAction || ""}
                            onChange={(e) => update({ spotlightAction: e.target.value })}
                            placeholder="Reserve Table →"
                            className="text-xs border rounded-lg px-2.5 py-1.5 bg-white w-full"
                          />
                        </div>
                      </div>
                      <div className="space-y-1">
                        <label className="text-[11px] font-semibold text-gray-600">Action Link URL</label>
                        <input
                          type="text"
                          value={data.spotlightActionUrl || "#"}
                          onChange={(e) => update({ spotlightActionUrl: e.target.value })}
                          placeholder="#reservations or https://..."
                          className="text-xs border rounded-lg px-2.5 py-1.5 bg-white w-full"
                        />
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* 6. Photo & Overlay Settings */}
              <div className="border-t border-gray-100 pt-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-xs font-semibold text-gray-900">Background Photo</div>
                    <div className="text-[11px] text-gray-500">
                      {heroImage ? "Custom photo active" : "No photo attached"}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {heroImage && (
                      <button
                        onClick={() => onUpdateHeroImage?.(null)}
                        className="text-xs text-red-600 hover:text-red-700 font-medium px-2 py-1 rounded hover:bg-red-50"
                      >
                        Remove
                      </button>
                    )}
                    <button
                      onClick={() => openFileBrowser?.((url) => onUpdateHeroImage?.(url))}
                      className="text-xs text-blue-600 font-semibold px-3 py-1.5 rounded-lg border border-blue-200 hover:bg-blue-50 flex items-center gap-1.5"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      <span>{heroImage ? "Replace" : "Upload Photo"}</span>
                    </button>
                  </div>
                </div>

                {(heroImage || heroVideo) && (
                  <div>
                    <div className="flex items-center justify-between text-xs text-gray-600 mb-1">
                      <span>Dark Scrim Opacity</span>
                      <span className="font-semibold">{data.overlayOpacity ?? 60}%</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="90"
                      step="5"
                      value={data.overlayOpacity ?? 60}
                      onChange={(e) => update({ overlayOpacity: parseInt(e.target.value, 10) })}
                      className="w-full accent-blue-600 h-1.5 bg-gray-200 rounded-lg cursor-pointer"
                    />
                  </div>
                )}
              </div>

              {/* 6b. Background Video Settings */}
              <div className="border-t border-gray-100 pt-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-xs font-semibold text-gray-900">Background Video</div>
                    <div className="text-[11px] text-gray-500">
                      {heroVideo ? "Video plays behind the hero content" : "No video attached"}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {heroVideo && (
                      <button
                        onClick={() => onUpdateHeroVideo?.(null)}
                        className="text-xs text-red-600 hover:text-red-700 font-medium px-2 py-1 rounded hover:bg-red-50"
                      >
                        Remove
                      </button>
                    )}
                    <button
                      onClick={() => openFileBrowser?.((url) => onUpdateHeroVideo?.(url), "video/*")}
                      className="text-xs text-blue-600 font-semibold px-3 py-1.5 rounded-lg border border-blue-200 hover:bg-blue-50 flex items-center gap-1.5"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      <span>{heroVideo ? "Replace" : "Upload Video"}</span>
                    </button>
                  </div>
                </div>
                {heroVideo && (
                  <p className="text-[11px] text-gray-400">
                    A background video overrides the background photo/theme. It automatically plays muted, loops, and uses the scrim opacity above.
                  </p>
                )}
              </div>

              {/* 7. Delete Hero Section from modal */}
              <div className="border-t border-gray-100 pt-4 flex items-center justify-between">
                <div>
                  <div className="text-xs font-semibold text-red-600">Delete Hero Section</div>
                  <div className="text-[11px] text-gray-400">Remove the hero section completely from this site</div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setSettingsOpen(false);
                    onDeleteHero?.();
                  }}
                  className="px-3 py-1.5 bg-red-50 hover:bg-red-100 text-red-600 rounded-lg text-xs font-semibold transition-colors flex items-center gap-1"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete Section</span>
                </button>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="px-6 py-3.5 bg-gray-50 border-t border-gray-100 flex justify-end">
              <button
                onClick={() => {
                  setSettingsOpen(false);
                  showToast?.("Hero settings saved");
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
    </div>
  );
}