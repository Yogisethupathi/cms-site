// Core Automated Poster Generation Engine
// Automatically crafts professional, creative, visually balanced, and unique posters
// for 47 distinct industries with non-repeating layouts, tailored typography,
// curated photography, authentic copy, badges, ribbons, price tags, and CTAs.

import { getIndustryConfig, LAYOUT_ARCHETYPES } from "./industryDatabase.js";
import { EXPANDED_DESIGN_ASSETS } from "./designLibraryAssets.jsx";

/**
 * Generates an automated, fully unique poster for a given industry.
 * @param {Object} options
 * @param {string} options.industryKey - One of 47 supported industries
 * @param {string} [options.layoutStyle] - Optional specific layout archetype
 * @param {number} [options.paletteIndex] - Optional color palette index
 * @param {Object} [options.customInputs] - Optional user overrides (headline, brand, offer, etc.)
 * @param {number} [options.seed] - Randomization seed for repeatability
 */
export function generateIndustryPoster({
  industryKey = "gym",
  layoutStyle = null,
  paletteIndex = null,
  customInputs = {},
  seed = Date.now(),
} = {}) {
  const config = getIndustryConfig(industryKey);

  // 1. Select Layout Archetype
  const availableLayouts = config.layouts && config.layouts.length > 0 ? config.layouts : LAYOUT_ARCHETYPES;
  const chosenLayout = layoutStyle && availableLayouts.includes(layoutStyle)
    ? layoutStyle
    : availableLayouts[Math.abs(seed) % availableLayouts.length];

  // 2. Select Color Palette
  const palettes = config.palettes && config.palettes.length > 0
    ? config.palettes
    : [{ name: "Default", primary: "#0284c7", secondary: "#0f172a", accent: "#38bdf8", bg: "#ffffff", text: "#0f172a", highlight: "#f59e0b" }];
  
  const chosenPalette = customInputs.colorScheme || (customInputs.primary ? {
    name: "Custom Palette",
    primary: customInputs.primary,
    secondary: customInputs.secondary || "#0f172a",
    accent: customInputs.accent || customInputs.secondary || "#38bdf8",
    bg: customInputs.bg || (config.palettes?.[0]?.bg || "#ffffff"),
    text: customInputs.text || "#0f172a",
    highlight: customInputs.highlight || "#f59e0b"
  } : (paletteIndex !== null && palettes[paletteIndex]
    ? palettes[paletteIndex]
    : palettes[Math.abs(seed >> 2) % palettes.length]));

  // 3. Extract Content Copy
  const content = config.content || {};
  const brand = customInputs.brand || content.brand || config.name.toUpperCase();
  const headline = customInputs.headline || content.headline || "TRANSFORM YOUR EXPERIENCE";
  const subhead = customInputs.subhead || content.subhead || config.tagline;
  const quote = customInputs.quote || content.quote || config.badgeText;
  const steps = customInputs.steps || content.steps || [
    { step: "01", title: "Premium Quality", desc: "Crafted with highest standards & precision." },
    { step: "02", title: "Expert Care", desc: "Tailored to your exact requirements & style." },
    { step: "03", title: "Guaranteed Satisfaction", desc: "Top-tier results backed by our reputation." }
  ];
  const offerTag = customInputs.offerTag || config.offerTag || "SPECIAL PROMOTION";
  const cta = customInputs.cta || config.cta || "BOOK NOW";
  const contactText = customInputs.contactText || config.contactText || "+1 (800) 123-4567 · WWW.BRAND.COM";
  const heroImage = customInputs.heroImage || config.imagery?.hero || "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=800&q=80";

  const id = `engine-${config.id}-${chosenLayout}-${seed % 10000}`;

  // 4. Construct Canvas Elements tree tailored to the chosen layout archetype
  const elements = buildLayoutElements({
    layout: chosenLayout,
    config,
    palette: chosenPalette,
    brand,
    headline,
    subhead,
    quote,
    steps,
    offerTag,
    cta,
    contactText,
    heroImage,
    canvasWidth: 500,
    canvasHeight: 667,
  });

  // 5. Package as a Canva-compatible template
  const template = {
    id,
    title: `${brand} — ${config.name} (${chosenLayout.replace(/-/g, " ").toUpperCase()})`,
    shortTitle: brand,
    creator: "Antigravity AI Engine",
    badge: config.name,
    category: config.category,
    isPremium: true,
    rating: "5.0",
    downloads: "New AI Design",
    format: "SVG, Canvas, Print Ready",
    size: "A4 (2480 × 3508 px)",
    dpi: "300 DPI",
    colorScheme: {
      primary: chosenPalette.primary,
      secondary: chosenPalette.secondary,
      accent: chosenPalette.accent,
      highlight: chosenPalette.highlight,
      bg: chosenPalette.bg,
    },
    industryKey: config.id,
    layoutStyle: chosenLayout,
    headline,
    subheadline: subhead,
    quote,
    steps,
    contact: contactText,
    companyText: `${brand} · ${config.tagline}`,
    heroImage,
    isEnginePoster: true,
    elements,
  };

  return { template, elements };
}

/**
 * Builds mathematically balanced, non-overlapping canvas element trees for each layout archetype.
 */
function buildLayoutElements({
  layout,
  config,
  palette,
  brand,
  headline,
  subhead,
  quote,
  steps,
  offerTag,
  cta,
  contactText,
  heroImage,
  canvasWidth = 500,
  canvasHeight = 667,
}) {
  const primary = palette.primary;
  const secondary = palette.secondary;
  const bg = palette.bg;
  const textCol = palette.text || (bg === "#ffffff" || bg.startsWith("#f") ? "#0f172a" : "#ffffff");
  const isDarkBg = bg === "#000000" || bg.startsWith("#0") || bg.startsWith("#1") || bg.startsWith("#2");
  const fonts = config.fonts || { headline: "Inter", subhead: "Inter", accent: "Inter" };

  // ── ARCHETYPE 1: SPLIT DIAGONAL HERO ────────────────────────────────────────
  if (layout === "split-diagonal-hero") {
    return [
      // 1. Angular Hero Backdrop
      {
        id: "el-bg-angle",
        type: "shape-polygon",
        name: "Angular Split Backdrop",
        fill: primary,
        x: 0,
        y: 0,
        width: 500,
        height: 270,
        zIndex: 1,
      },
      // 2. Hero Cutout Photo
      {
        id: "el-hero-photo",
        type: "image",
        name: "Hero Photo",
        src: heroImage,
        x: 230,
        y: 35,
        width: 245,
        height: 225,
        borderRadius: 16,
        border: `3px solid ${primary}`,
        boxShadow: "0 12px 28px rgba(0,0,0,0.25)",
        zIndex: 4,
      },
      // 3. Brand Pill Top Left
      {
        id: "el-brand",
        type: "text",
        name: "Brand Title",
        text: `✦ ${brand}`,
        x: 28,
        y: 28,
        width: 200,
        height: 30,
        fontSize: 14,
        fontWeight: "900",
        fontFamily: fonts.accent,
        color: "#ffffff",
        letterSpacing: 2,
        textAlign: "left",
        zIndex: 6,
      },
      // 4. Main Headline
      {
        id: "el-headline",
        type: "text",
        name: "Main Headline",
        text: headline,
        x: 28,
        y: 65,
        width: 210,
        height: 110,
        fontSize: 26,
        fontWeight: "900",
        fontFamily: fonts.headline,
        color: "#ffffff",
        lineHeight: 1.1,
        textAlign: "left",
        zIndex: 6,
      },
      // 5. Offer Tag Ribbon
      {
        id: "el-offer-tag",
        type: "badge-ribbon",
        name: "Offer Ribbon",
        text: `★ ${offerTag}`,
        x: 28,
        y: 190,
        width: 190,
        height: 34,
        bg: secondary,
        color: "#ffffff",
        borderRadius: 6,
        fontSize: 11,
        fontWeight: "800",
        fontFamily: fonts.accent,
        zIndex: 6,
      },
      // 6. Subheadline Pitch
      {
        id: "el-subhead",
        type: "text",
        name: "Subheadline Description",
        text: subhead,
        x: 28,
        y: 290,
        width: 444,
        height: 48,
        fontSize: 12.5,
        fontWeight: "500",
        fontFamily: fonts.subhead,
        color: textCol,
        lineHeight: 1.4,
        textAlign: "left",
        zIndex: 6,
      },
      // 7. Value Prop Step Cards (3 Horizontal Columns)
      {
        id: "el-prop-1",
        type: "feature-card",
        name: "Feature 1: " + steps[0]?.title,
        step: "01",
        title: steps[0]?.title,
        desc: steps[0]?.desc,
        x: 28,
        y: 350,
        width: 140,
        height: 120,
        accentColor: primary,
        bg: isDarkBg ? "#18181b" : "#f8fafc",
        border: `1px solid ${isDarkBg ? "#27272a" : "#e2e8f0"}`,
        zIndex: 6,
      },
      {
        id: "el-prop-2",
        type: "feature-card",
        name: "Feature 2: " + steps[1]?.title,
        step: "02",
        title: steps[1]?.title,
        desc: steps[1]?.desc,
        x: 180,
        y: 350,
        width: 140,
        height: 120,
        accentColor: primary,
        bg: isDarkBg ? "#18181b" : "#f8fafc",
        border: `1px solid ${isDarkBg ? "#27272a" : "#e2e8f0"}`,
        zIndex: 6,
      },
      {
        id: "el-prop-3",
        type: "feature-card",
        name: "Feature 3: " + steps[2]?.title,
        step: "03",
        title: steps[2]?.title,
        desc: steps[2]?.desc,
        x: 332,
        y: 350,
        width: 140,
        height: 120,
        accentColor: primary,
        bg: isDarkBg ? "#18181b" : "#f8fafc",
        border: `1px solid ${isDarkBg ? "#27272a" : "#e2e8f0"}`,
        zIndex: 6,
      },
      // 8. Primary CTA Action Button
      {
        id: "el-cta-btn",
        type: "cta-button",
        name: "Action Button",
        text: `${cta} →`,
        x: 28,
        y: 505,
        width: 220,
        height: 48,
        bg: primary,
        color: "#ffffff",
        borderRadius: 24,
        fontSize: 13,
        fontWeight: "900",
        fontFamily: fonts.accent,
        zIndex: 7,
      },
      // 9. Floating Starburst Stamp
      {
        id: "el-starburst",
        type: "vector-graphic",
        subType: "badge-starburst",
        name: "Sale Starburst",
        x: 375,
        y: 485,
        width: 95,
        height: 95,
        fill: primary,
        accent: "#ffffff",
        text: "BEST\nDEAL",
        zIndex: 8,
      },
      // 10. Bottom Contact & Location Bar
      {
        id: "el-contact-bar",
        type: "text",
        name: "Contact Info Bar",
        text: `📍 ${contactText}`,
        x: 0,
        y: 615,
        width: 500,
        height: 52,
        bg: secondary,
        color: "#ffffff",
        fontSize: 11,
        fontWeight: "700",
        fontFamily: fonts.subhead,
        textAlign: "center",
        lineHeight: 4.5,
        zIndex: 10,
      }
    ];
  }

  // ── ARCHETYPE 2: LUXURY FRAMED EDITORIAL ────────────────────────────────────
  if (layout === "luxury-framed-editorial") {
    return [
      // 1. Double Line Gold Border
      {
        id: "el-luxury-border",
        type: "frame-border",
        name: "Luxury Gold Double Border",
        x: 18,
        y: 18,
        width: 464,
        height: 631,
        borderColor: primary,
        borderWidth: 2,
        zIndex: 2,
      },
      // 2. Brand Crest / Top Tag
      {
        id: "el-brand-crest",
        type: "text",
        name: "Brand Crest Header",
        text: `EST. 2026 · ${brand}`,
        x: 40,
        y: 38,
        width: 420,
        height: 25,
        fontSize: 11,
        fontWeight: "800",
        fontFamily: fonts.accent,
        color: primary,
        letterSpacing: 3,
        textAlign: "center",
        zIndex: 6,
      },
      // 3. Elegant Serif Headline
      {
        id: "el-headline",
        type: "text",
        name: "Main Headline",
        text: headline,
        x: 40,
        y: 70,
        width: 420,
        height: 70,
        fontSize: 27,
        fontWeight: "800",
        fontFamily: fonts.headline,
        color: textCol,
        lineHeight: 1.15,
        letterSpacing: 1.5,
        textAlign: "center",
        zIndex: 6,
      },
      // 4. Center Framed Photograph
      {
        id: "el-framed-photo",
        type: "image",
        name: "Editorial Photo",
        src: heroImage,
        x: 95,
        y: 155,
        width: 310,
        height: 220,
        borderRadius: 8,
        border: `2px solid ${primary}`,
        boxShadow: "0 16px 36px rgba(0,0,0,0.2)",
        zIndex: 5,
      },
      // 5. Medallion Gold Seal
      {
        id: "el-gold-seal",
        type: "vector-graphic",
        subType: "badge-seal-gold",
        name: "Quality Seal",
        x: 55,
        y: 320,
        width: 90,
        height: 90,
        fill: primary,
        accent: "#fef3c7",
        zIndex: 8,
      },
      // 6. Subhead Poetry / Pitch
      {
        id: "el-subhead",
        type: "text",
        name: "Subheadline Description",
        text: subhead,
        x: 40,
        y: 395,
        width: 420,
        height: 44,
        fontSize: 12,
        fontWeight: "500",
        fontFamily: fonts.subhead,
        color: isDarkBg ? "#e2e8f0" : "#475569",
        lineHeight: 1.45,
        textAlign: "center",
        zIndex: 6,
      },
      // 7. Value Props Row
      {
        id: "el-prop-list",
        type: "text",
        name: "Highlights List",
        text: `✦ ${steps[0]?.title}   ✦ ${steps[1]?.title}   ✦ ${steps[2]?.title}`,
        x: 40,
        y: 450,
        width: 420,
        height: 32,
        fontSize: 11,
        fontWeight: "700",
        fontFamily: fonts.accent,
        color: primary,
        textAlign: "center",
        zIndex: 6,
      },
      // 8. Luxury Gold Embossed CTA
      {
        id: "el-cta-btn",
        type: "cta-button",
        name: "Action Button",
        text: cta,
        x: 135,
        y: 495,
        width: 230,
        height: 46,
        bg: primary,
        color: "#ffffff",
        borderRadius: 4,
        fontSize: 12,
        fontWeight: "800",
        fontFamily: fonts.accent,
        letterSpacing: 2,
        zIndex: 7,
      },
      // 9. Contact / Address Footer
      {
        id: "el-contact",
        type: "text",
        name: "Contact Info",
        text: contactText,
        x: 40,
        y: 575,
        width: 420,
        height: 30,
        fontSize: 10,
        fontWeight: "600",
        fontFamily: fonts.subhead,
        color: primary,
        letterSpacing: 1,
        textAlign: "center",
        zIndex: 6,
      }
    ];
  }

  // ── ARCHETYPE 3: BOLD STARBURST PROMO / RETAIL ──────────────────────────────
  if (layout === "bold-starburst-promo") {
    return [
      // 1. Top Header Bar
      {
        id: "el-top-bar",
        type: "shape-box",
        name: "Header Bar",
        x: 0,
        y: 0,
        width: 500,
        height: 48,
        fill: secondary,
        zIndex: 2,
      },
      {
        id: "el-brand",
        type: "text",
        name: "Brand Logo",
        text: `★ ${brand} ★`,
        x: 20,
        y: 12,
        width: 460,
        height: 25,
        fontSize: 14,
        fontWeight: "900",
        fontFamily: fonts.accent,
        color: "#ffffff",
        letterSpacing: 2,
        textAlign: "center",
        zIndex: 6,
      },
      // 2. High Energy Display Headline
      {
        id: "el-headline",
        type: "text",
        name: "Massive Headline",
        text: headline,
        x: 20,
        y: 65,
        width: 460,
        height: 90,
        fontSize: 34,
        fontWeight: "900",
        fontFamily: fonts.headline,
        color: textCol,
        lineHeight: 1.0,
        letterSpacing: 1,
        textAlign: "center",
        zIndex: 6,
      },
      // 3. Center Cutout Product Photo
      {
        id: "el-hero-photo",
        type: "image",
        name: "Product Photo",
        src: heroImage,
        x: 75,
        y: 170,
        width: 350,
        height: 230,
        borderRadius: 14,
        border: `3px solid ${primary}`,
        boxShadow: "0 14px 32px rgba(0,0,0,0.25)",
        zIndex: 4,
      },
      // 4. Large Starburst Price Badge (Overlapping image)
      {
        id: "el-starburst",
        type: "vector-graphic",
        subType: "badge-starburst",
        name: "Huge Promo Starburst",
        x: 35,
        y: 140,
        width: 110,
        height: 110,
        fill: primary,
        accent: "#ffffff",
        text: offerTag.includes("%") ? offerTag.split(" ")[0] : "HOT\nDEAL",
        zIndex: 8,
      },
      // 5. Swallowtail Ribbon Banner
      {
        id: "el-swallow-banner",
        type: "vector-graphic",
        subType: "ribbon-banner-swallow",
        name: "Limited Offer Ribbon",
        text: offerTag,
        x: 140,
        y: 375,
        width: 220,
        height: 48,
        fill: primary,
        accent: "#ffffff",
        zIndex: 8,
      },
      // 6. Value Proposition Cards (2 Side-by-side)
      {
        id: "el-prop-1",
        type: "feature-card",
        name: "Feature 1",
        step: "01",
        title: steps[0]?.title,
        desc: steps[0]?.desc,
        x: 30,
        y: 435,
        width: 210,
        height: 95,
        accentColor: primary,
        bg: isDarkBg ? "#18181b" : "#ffffff",
        border: `2px solid ${primary}`,
        borderRadius: 10,
        zIndex: 6,
      },
      {
        id: "el-prop-2",
        type: "feature-card",
        name: "Feature 2",
        step: "02",
        title: steps[1]?.title,
        desc: steps[1]?.desc,
        x: 260,
        y: 435,
        width: 210,
        height: 95,
        accentColor: primary,
        bg: isDarkBg ? "#18181b" : "#ffffff",
        border: `2px solid ${primary}`,
        borderRadius: 10,
        zIndex: 6,
      },
      // 7. Full Width Heavy CTA Button
      {
        id: "el-cta-btn",
        type: "cta-button",
        name: "Action Button",
        text: `${cta} · SHOP TODAY ↗`,
        x: 30,
        y: 545,
        width: 440,
        height: 52,
        bg: primary,
        color: "#ffffff",
        borderRadius: 12,
        fontSize: 14,
        fontWeight: "900",
        fontFamily: fonts.accent,
        zIndex: 7,
      },
      // 8. Footer Contact Text
      {
        id: "el-footer",
        type: "text",
        name: "Footer Contact",
        text: contactText,
        x: 30,
        y: 615,
        width: 440,
        height: 25,
        fontSize: 11,
        fontWeight: "700",
        fontFamily: fonts.subhead,
        color: textCol,
        textAlign: "center",
        zIndex: 6,
      }
    ];
  }

  // ── ARCHETYPE 4: ARCH MEDALLION SHOWCASE ────────────────────────────────────
  if (layout === "arch-medallion-showcase") {
    return [
      // 1. Arch Backdrop Container
      {
        id: "el-arch-container",
        type: "shape-box",
        name: "Architectural Arch Container",
        x: 100,
        y: 70,
        width: 300,
        height: 280,
        fill: isDarkBg ? "#18181b" : "#f1f5f9",
        border: `2px solid ${primary}`,
        borderRadius: "150px 150px 16px 16px",
        zIndex: 3,
      },
      // 2. Arch Photo Inner
      {
        id: "el-arch-photo",
        type: "image",
        name: "Arch Image",
        src: heroImage,
        x: 110,
        y: 80,
        width: 280,
        height: 260,
        borderRadius: "140px 140px 10px 10px",
        zIndex: 4,
      },
      // 3. Brand Pill Top
      {
        id: "el-brand",
        type: "text",
        name: "Brand Header",
        text: brand.toUpperCase(),
        x: 50,
        y: 25,
        width: 400,
        height: 25,
        fontSize: 13,
        fontWeight: "900",
        fontFamily: fonts.accent,
        color: primary,
        letterSpacing: 2.5,
        textAlign: "center",
        zIndex: 6,
      },
      // 4. Overlapping Title Pill Below Arch
      {
        id: "el-headline",
        type: "text",
        name: "Main Headline",
        text: headline,
        x: 30,
        y: 365,
        width: 440,
        height: 60,
        fontSize: 24,
        fontWeight: "900",
        fontFamily: fonts.headline,
        color: textCol,
        lineHeight: 1.15,
        textAlign: "center",
        zIndex: 6,
      },
      // 5. Quote Badge
      {
        id: "el-quote-pill",
        type: "badge-ribbon",
        name: "Quote Badge",
        text: `✦ ${quote} ✦`,
        x: 100,
        y: 430,
        width: 300,
        height: 32,
        bg: primary,
        color: "#ffffff",
        borderRadius: 16,
        fontSize: 10.5,
        fontWeight: "800",
        fontFamily: fonts.accent,
        zIndex: 6,
      },
      // 6. Subhead Paragraph
      {
        id: "el-subhead",
        type: "text",
        name: "Subheadline Description",
        text: subhead,
        x: 40,
        y: 475,
        width: 420,
        height: 48,
        fontSize: 11.5,
        fontWeight: "500",
        fontFamily: fonts.subhead,
        color: isDarkBg ? "#e2e8f0" : "#475569",
        lineHeight: 1.4,
        textAlign: "center",
        zIndex: 6,
      },
      // 7. Modern Floating Capsule CTA
      {
        id: "el-cta-btn",
        type: "cta-button",
        name: "Action Button",
        text: `${cta} →`,
        x: 140,
        y: 535,
        width: 220,
        height: 46,
        bg: secondary,
        color: "#ffffff",
        borderRadius: 23,
        fontSize: 12.5,
        fontWeight: "800",
        fontFamily: fonts.accent,
        zIndex: 7,
      },
      // 8. Contact Pill
      {
        id: "el-contact",
        type: "text",
        name: "Contact Bar",
        text: contactText,
        x: 50,
        y: 600,
        width: 400,
        height: 30,
        fontSize: 10.5,
        fontWeight: "700",
        fontFamily: fonts.subhead,
        color: primary,
        textAlign: "center",
        zIndex: 6,
      }
    ];
  }

  // ── ARCHETYPE 5: ASYMMETRIC CARD GRID (Default Fallback) ───────────────────
  return [
    // 1. Top Brand Tag
    {
      id: "el-brand",
      type: "text",
      name: "Brand Logo",
      text: brand,
      x: 32,
      y: 28,
      width: 280,
      height: 28,
      fontSize: 16,
      fontWeight: "900",
      fontFamily: fonts.accent,
      color: primary,
      letterSpacing: 2,
      textAlign: "left",
      zIndex: 6,
    },
    // 2. Headline
    {
      id: "el-headline",
      type: "text",
      name: "Main Headline",
      text: headline,
      x: 32,
      y: 60,
      width: 260,
      height: 95,
      fontSize: 27,
      fontWeight: "900",
      fontFamily: fonts.headline,
      color: textCol,
      lineHeight: 1.15,
      textAlign: "left",
      zIndex: 6,
    },
    // 3. Right Corner Hero Photo
    {
      id: "el-hero-photo",
      type: "image",
      name: "Hero Photo",
      src: heroImage,
      x: 300,
      y: 35,
      width: 170,
      height: 180,
      borderRadius: 14,
      border: `2px solid ${primary}`,
      boxShadow: "0 10px 24px rgba(0,0,0,0.18)",
      zIndex: 4,
    },
    // 4. Subheadline Pitch
    {
      id: "el-subhead",
      type: "text",
      name: "Subheadline Description",
      text: subhead,
      x: 32,
      y: 165,
      width: 255,
      height: 55,
      fontSize: 11,
      fontWeight: "500",
      fontFamily: fonts.subhead,
      color: isDarkBg ? "#e2e8f0" : "#475569",
      lineHeight: 1.35,
      textAlign: "left",
      zIndex: 6,
    },
    // 5. Divider Line
    {
      id: "el-divider",
      type: "shape-box",
      name: "Accent Divider",
      x: 32,
      y: 235,
      width: 436,
      height: 2,
      fill: primary,
      zIndex: 4,
    },
    // 6. Staggered Feature Cards (3 Vertically stacked with distinct colors)
    {
      id: "el-prop-1",
      type: "feature-card",
      name: "Feature 1",
      step: "01",
      title: steps[0]?.title,
      desc: steps[0]?.desc,
      x: 32,
      y: 255,
      width: 436,
      height: 68,
      accentColor: primary,
      bg: isDarkBg ? "#18181b" : "#ffffff",
      border: `1px solid ${isDarkBg ? "#27272a" : "#e2e8f0"}`,
      borderRadius: 10,
      zIndex: 6,
    },
    {
      id: "el-prop-2",
      type: "feature-card",
      name: "Feature 2",
      step: "02",
      title: steps[1]?.title,
      desc: steps[1]?.desc,
      x: 32,
      y: 335,
      width: 436,
      height: 68,
      accentColor: primary,
      bg: isDarkBg ? "#18181b" : "#ffffff",
      border: `1px solid ${isDarkBg ? "#27272a" : "#e2e8f0"}`,
      borderRadius: 10,
      zIndex: 6,
    },
    {
      id: "el-prop-3",
      type: "feature-card",
      name: "Feature 3",
      step: "03",
      title: steps[2]?.title,
      desc: steps[2]?.desc,
      x: 32,
      y: 415,
      width: 436,
      height: 68,
      accentColor: primary,
      bg: isDarkBg ? "#18181b" : "#ffffff",
      border: `1px solid ${isDarkBg ? "#27272a" : "#e2e8f0"}`,
      borderRadius: 10,
      zIndex: 6,
    },
    // 7. CTA & Offer Box
    {
      id: "el-cta-btn",
      type: "cta-button",
      name: "Action Button",
      text: `${cta} →`,
      x: 32,
      y: 505,
      width: 240,
      height: 48,
      bg: primary,
      color: "#ffffff",
      borderRadius: 12,
      fontSize: 13,
      fontWeight: "800",
      fontFamily: fonts.accent,
      zIndex: 7,
    },
    // 8. Offer Pill Beside CTA
    {
      id: "el-offer-pill",
      type: "badge-ribbon",
      name: "Offer Callout",
      text: `★ ${offerTag}`,
      x: 285,
      y: 505,
      width: 183,
      height: 48,
      bg: secondary,
      color: "#ffffff",
      borderRadius: 12,
      fontSize: 10.5,
      fontWeight: "800",
      fontFamily: fonts.accent,
      zIndex: 7,
    },
    // 9. Contact / Footer Bar
    {
      id: "el-contact-bar",
      type: "text",
      name: "Contact Bar",
      text: contactText,
      x: 0,
      y: 605,
      width: 500,
      height: 62,
      bg: secondary,
      color: "#ffffff",
      fontSize: 11,
      fontWeight: "600",
      fontFamily: fonts.subhead,
      textAlign: "center",
      lineHeight: 5.5,
      zIndex: 10,
    }
  ];
}
