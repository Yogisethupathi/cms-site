import { useState, useRef, useEffect, useCallback } from "react";
import { apiGet, apiPost, apiDelete, getStoredAccessToken } from "@shared/utils/apiClient.js";
import { exportCanvaRaster, exportCanvaSvg } from "./canvaExport";
import {
  ArrowLeft, Sparkles, Download, Share2, Undo2, Redo2,
  ZoomIn, ZoomOut, Maximize2, Type, Square, Circle, Image as ImageIcon,
  Palette, Layers, Trash2, Copy, Move, AlignLeft, AlignCenter,
  AlignRight, Bold, Italic, Plus, Check, ChevronDown, ChevronLeft, ChevronRight, Eye, EyeOff,
  Sliders, FileText, Wand2, RefreshCw, Printer, ShieldCheck,
  FolderPlus, Star, Phone, Globe, Mail, HelpCircle, CheckCircle2, Upload, AlertCircle, Lock, Unlock,
  MoreHorizontal, X, ArrowUpToLine, ArrowDownToLine, ChevronUp,
  Instagram, Facebook, Twitter, Linkedin, Youtube, MessageCircle, ExternalLink, Link2, Search,
  QrCode
} from "lucide-react";
import { CANVA_VECTOR_CATEGORIES, FESTIVAL_VECTOR_ITEMS, renderCanvaVector } from "./canvaVectors.jsx";
import { renderSpecificCanvaSvg } from "./components/CanvaFlyerSvgTemplates.jsx";
import { FESTIVAL_THEMES, SAMPLE_BRAND_LOGOS, getFestivalColorVariants, FESTIVAL_COLOR_VARIANTS_MAP } from "./festivalThemes.js";
import { FestivalFlyerThumbnail, FestivalPosterCard, FestivalColorThumbnailItem, FestivalPosterCardCompact } from "./components/FestivalPosterPreview.jsx";
import { generateIndustryPoster } from "./posterEngine/index.js";
import { BootstrapDropdown } from "./components/BootstrapDropdown.jsx";
import { QrCodePanel, QrCodeSvgElement } from "./components/QrCodePanel.jsx";

// ─── SOCIAL MEDIA PLATFORMS CONFIGURATION ───
export const SOCIAL_PLATFORMS = [
  {
    id: "instagram",
    name: "Instagram",
    color: "#E1306C",
    bg: "linear-gradient(45deg, #f09433 0%, #e6683c 25%, #dc2743 50%, #cc2366 75%, #bc1888 100%)",
    defaultUrl: "https://instagram.com/",
    prefix: "@"
  },
  {
    id: "facebook",
    name: "Facebook",
    color: "#1877F2",
    bg: "#1877F2",
    defaultUrl: "https://facebook.com/",
    prefix: "fb.me/"
  },
  {
    id: "twitter",
    name: "X / Twitter",
    color: "#000000",
    bg: "#000000",
    defaultUrl: "https://x.com/",
    prefix: "@"
  },
  {
    id: "youtube",
    name: "YouTube",
    color: "#FF0000",
    bg: "#FF0000",
    defaultUrl: "https://youtube.com/@",
    prefix: "@"
  },
  {
    id: "linkedin",
    name: "LinkedIn",
    color: "#0A66C2",
    bg: "#0A66C2",
    defaultUrl: "https://linkedin.com/in/",
    prefix: "in/"
  },
  {
    id: "tiktok",
    name: "TikTok",
    color: "#000000",
    bg: "#000000",
    defaultUrl: "https://tiktok.com/@",
    prefix: "@"
  },
  {
    id: "whatsapp",
    name: "WhatsApp",
    color: "#25D366",
    bg: "#25D366",
    defaultUrl: "https://wa.me/",
    prefix: "+"
  },
  {
    id: "website",
    name: "Website",
    color: "#3b82f6",
    bg: "#3b82f6",
    defaultUrl: "https://",
    prefix: "www."
  }
];

export const renderSocialIcon = (platformId, size = 16, className = "") => {
  switch (platformId) {
    case "instagram":
      return <Instagram style={{ width: size, height: size }} className={className} />;
    case "facebook":
      return <Facebook style={{ width: size, height: size }} className={className} />;
    case "twitter":
      return (
        <svg style={{ width: size, height: size }} viewBox="0 0 24 24" fill="currentColor" className={className}>
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
        </svg>
      );
    case "youtube":
      return <Youtube style={{ width: size, height: size }} className={className} />;
    case "linkedin":
      return <Linkedin style={{ width: size, height: size }} className={className} />;
    case "tiktok":
      return (
        <svg style={{ width: size, height: size }} viewBox="0 0 24 24" fill="currentColor" className={className}>
          <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64c.29 0 .58.04.85.12V9.33a6.33 6.33 0 0 0-.85-.06 6.34 6.34 0 0 0-6.34 6.34 6.34 6.34 0 0 0 10.74 4.54 6.27 6.27 0 0 0 1.94-4.54V9.05c1.47 1.05 3.25 1.67 5.17 1.69V7.29a4.83 4.83 0 0 1-1.4-.6z" />
        </svg>
      );
    case "whatsapp":
      return <MessageCircle style={{ width: size, height: size }} className={className} />;
    case "website":
      return <Globe style={{ width: size, height: size }} className={className} />;
    default:
      return <Share2 style={{ width: size, height: size }} className={className} />;
  }
};

// Default Canva template configuration (Azalea Fitness Gym & Yoga Studio - Default First Canva Design)
export const DEFAULT_CANVA_TEMPLATE = {
  id: "azalea-fitness",
  title: "Azalea Fitness Gym & Yoga Studio Grand Opening 20% Off Flyer",
  shortTitle: "Azalea Fitness",
  category: "Fitness & Sport",
  headline: "20% OFF AZALEA FITNESS",
  subheadline: "For new members · Yoga, gym & high-performance athletic training.",
  quote: "NOW OPEN · 4 AM TO 11 PM",
  steps: [
    { step: "01", title: "Free Trial", desc: "Access all studio classes and sauna free for 3 days." },
    { step: "02", title: "Personal Coaching", desc: "Customized nutrition and biomechanics training." },
    { step: "03", title: "Daily Wellness", desc: "Hot yoga, breathwork, and recovery lounge." }
  ],
  contact: "4 am to 11 pm\nGrove Court, Hawaii\nwww.azaleafitness.com",
  companyText: "Azalea Fitness & Wellness Studio — Grove Court, Hawaii. Open 4 am to 11 pm daily.",
  colorScheme: {
    primary: "#000000",
    secondary: "#f97316",
    accent: "#f1f5f9",
    highlight: "#f97316",
    bg: "#ffffff"
  },
  aspectRatio: "3:4"
};

// Distinct Canva element tree factories matching landing page flyer designs
export const createCanvaElements = (template, canvasHeight = 667, canvasWidth = 500) => {
  const activeTemplate = template || DEFAULT_CANVA_TEMPLATE;
  const id = activeTemplate?.id || "azalea-fitness";
  const primary = activeTemplate?.colorScheme?.primary || "#000000";
  const secondary = activeTemplate?.colorScheme?.secondary || "#f97316";
  const headline = activeTemplate?.headline || "20% OFF AZALEA FITNESS";
  const subheadline = activeTemplate?.subheadline || "For new members · Yoga, gym & high-performance athletic training.";
  const quote = activeTemplate?.quote || "NOW OPEN · 4 AM TO 11 PM";
  const contact = activeTemplate?.contact || "4 am to 11 pm\nGrove Court, Hawaii\nwww.azaleafitness.com";
  const companyText = activeTemplate?.companyText || "Azalea Fitness & Wellness Studio — Grove Court, Hawaii. Open 4 am to 11 pm daily.";
  const steps = activeTemplate?.steps || [
    { step: "01", title: "Free Trial", desc: "Access all studio classes and sauna free for 3 days." },
    { step: "02", title: "Personal Coaching", desc: "Customized nutrition and biomechanics training." },
    { step: "03", title: "Daily Wellness", desc: "Hot yoga, breathwork, and recovery lounge." },
  ];

  // ─── 0. ENGINE / DIRECT TEMPLATE ELEMENTS PRESET ───
  if (template?.isEnginePoster || template?.industryKey) {
    const indKey = template.industryKey || (template.id ? template.id.replace(/^ind_/, "").replace(/^engine-/, "").split("-")[0] : "gym");
    const gen = generateIndustryPoster({
      industryKey: indKey,
      layoutStyle: template.layoutStyle,
      customInputs: {
        headline: template.headline || headline,
        subhead: template.subheadline || subheadline,
        quote: template.quote || quote,
        steps: template.steps || steps,
        primary: template.colorScheme?.primary || primary,
        secondary: template.colorScheme?.secondary || secondary,
        colorScheme: template.colorScheme,
      },
      seed: template.seed || 200,
      canvasWidth: canvasWidth || 500,
      canvasHeight: canvasHeight || 667,
    });
    if (gen?.template?.elements && gen.template.elements.length > 0) {
      return gen.template.elements;
    }
  }

  // If template already has elements array, apply any custom text, steps, and colors
  if (template?.elements && Array.isArray(template.elements) && template.elements.length > 0) {
    const customHeadline = template.headline;
    const customSub = template.subheadline;
    const customQuote = template.quote;
    const customSteps = template.steps;
    const customPrimary = template?.colorScheme?.primary || primary;
    const customSecondary = template?.colorScheme?.secondary || secondary;

    return template.elements.map((el) => {
      let u = { ...el };
      if (customHeadline && (u.name?.toLowerCase().includes("headline") || u.id?.includes("headline"))) {
        u.text = customHeadline;
      }
      if (customSub && (u.name?.toLowerCase().includes("subhead") || u.id?.includes("subhead") || u.id?.includes("tagline"))) {
        u.text = customSub;
      }
      if (customQuote && (u.name?.toLowerCase().includes("quote") || u.name?.toLowerCase().includes("ribbon") || u.id?.includes("ribbon"))) {
        u.text = customQuote;
      }
      if (customSteps && Array.isArray(customSteps) && u.type === "feature-card") {
        const idx = u.step ? (parseInt(u.step, 10) - 1) : 0;
        if (customSteps[idx]) {
          u.title = customSteps[idx].title || u.title;
          u.desc = customSteps[idx].desc || u.desc;
          if (customSteps[idx].step) u.step = customSteps[idx].step;
        }
      }
      if (customPrimary) {
        if (u.type === "cta-button" || u.id?.includes("backdrop") || u.id?.includes("hero-box")) {
          u.bg = customPrimary;
        }
        if (u.accentColor) u.accentColor = customPrimary;
      }
      if (customSecondary) {
        if (u.id?.includes("ribbon") || u.id?.includes("stripe") || u.id?.includes("contact")) {
          u.bg = customSecondary;
        }
      }
      return u;
    });
  }

  // ─── 0A. AZALEA FITNESS (User Reference Image 3) ───
  if (id === "azalea-fitness") {
    let discText = "20%\nOFF";
    let brandText = "AZALEA\nFITNESS";
    if (headline) {
      if (headline.toUpperCase().includes("AZALEA")) {
        const parts = headline.split(/AZALEA/i);
        const prefix = parts[0]?.trim();
        if (prefix) {
          const pWords = prefix.split(/\s+/);
          discText = pWords.length >= 2 ? pWords[0] + "\n" + pWords.slice(1).join(" ") : prefix;
        } else {
          discText = "20%\nOFF";
        }
        const suffix = parts[1]?.trim();
        brandText = "AZALEA\n" + (suffix || "FITNESS");
      } else {
        const hWords = headline.trim().split(/\s+/);
        discText = hWords.length >= 2 ? hWords[0] + "\n" + hWords.slice(1).join(" ") : headline;
      }
    }
    let stackedOpen = "NOW\nOPEN";
    if (quote) {
      const cleanQuote = quote.includes("·") ? quote.split("·")[0].trim() : quote;
      const qWords = cleanQuote.split(/\s+/);
      if (qWords.length >= 2) {
        stackedOpen = qWords[0] + "\n" + qWords.slice(1).join(" ");
      } else {
        stackedOpen = cleanQuote;
      }
    }
    const subText = subheadline ? (subheadline.includes("·") ? subheadline.split("·")[0].trim() : subheadline.slice(0, 24)) : "For new members";

    const prop1Text = steps?.[0]?.title || "Free Trial";
    const prop2Text = steps?.[1]?.title || "Personal Coaching";
    const prop3Text = steps?.[2]?.title || "Daily Wellness";

    let contactText = "4 am to 11 pm\nGrove Court, Hawaii\nwww.azaleafitness.com";
    if (contact && contact !== "Grove Court, Hawaii · www.azaleafitness.com" && contact !== "Grove Court, Hawaii") {
      contactText = contact.includes("·") ? contact.split("·").map((s) => s.trim()).join("\n") : contact;
    }

    // Responsive scaling based on canvas base dimensions (default 3:4 is 500x667)
    const currentH = canvasHeight || 667;
    const currentW = canvasWidth || 500;
    const baseW = 500;
    const baseH = 667;
    const sx = currentW / baseW;
    const sy = currentH / baseH;
    const sMin = Math.min(sx, sy);

    // Center emblem: Large prominent emblem perfectly matching preview Image 1
    const emblemW = Math.round(350 * sx);
    const emblemH = Math.round(290 * sy);
    const emblemX = Math.round((currentW - emblemW) / 2);
    const emblemY = Math.round(144 * sy);

    // Value Prop buttons: 3 pill buttons sitting below emblem with clean margins
    const buttonY = Math.round(452 * sy);
    const buttonH = Math.round(30 * sy);
    const buttonW = Math.round(132 * sx);
    const buttonLeft = Math.round(36 * sx);

    // NOW OPEN: stacked bold callout on bottom-left
    const openX = Math.round(36 * sx);
    const openY = Math.round(528 * sy);
    const openW = Math.round(140 * sx);
    const openH = Math.round(82 * sy);

    // Contact/Address: aligned to bottom-right (3 lines: Hours, Location, URL)
    const contactW = Math.round(164 * sx);
    const contactX = currentW - contactW - Math.round(36 * sx);
    const contactY = Math.round(544 * sy);
    const contactH = Math.round(66 * sy);

    return [
      {
        id: "el-fit-disc",
        type: "text",
        name: "Offer Header",
        text: discText,
        x: Math.round(36 * sx),
        y: Math.round(36 * sy),
        width: Math.round(140 * sx),
        height: Math.round(72 * sy),
        fontSize: Math.round(36 * sMin),
        fontWeight: "900",
        fontFamily: "'Permanent Marker', 'Impact', sans-serif",
        color: "#000000",
        lineHeight: 0.95,
        letterSpacing: 1,
        textAlign: "left",
        zIndex: 10
      },
      {
        id: "el-fit-sub",
        type: "text",
        name: "Offer Subheadline",
        text: subText,
        x: Math.round(38 * sx),
        y: Math.round(112 * sy),
        width: Math.round(180 * sx),
        height: Math.round(22 * sy),
        fontSize: Math.round(11 * sMin),
        fontWeight: "600",
        fontFamily: "Inter, sans-serif",
        color: "#334155",
        lineHeight: 1.2,
        textAlign: "left",
        zIndex: 10
      },
      {
        id: "el-fit-brand",
        type: "text",
        name: "Brand Title",
        text: brandText,
        x: currentW - Math.round(160 * sx) - Math.round(36 * sx),
        y: Math.round(36 * sy),
        width: Math.round(160 * sx),
        height: Math.round(72 * sy),
        fontSize: Math.round(32 * sMin),
        fontWeight: "900",
        fontFamily: "'Permanent Marker', 'Impact', sans-serif",
        color: "#000000",
        lineHeight: 1.05,
        textAlign: "right",
        letterSpacing: 1.5,
        zIndex: 10
      },
      {
        id: "el-fit-emblem",
        type: "azalea-artwork",
        name: "Yoga Athlete Emblem",
        fillPrimary: primary && primary !== "#000000" && primary !== "#ffffff" ? primary : "#f97316",
        fillSecondary: secondary && secondary !== "#ffffff" && secondary !== "#000000" ? secondary : "#ea580c",
        strokeColor: "#000000",
        athleteColor: "#0f172a",
        x: emblemX,
        y: emblemY,
        width: emblemW,
        height: emblemH,
        zIndex: 8
      },
      {
        id: "el-fit-prop-1",
        type: "text",
        name: "Value Prop: " + prop1Text,
        text: "+ " + prop1Text,
        x: buttonLeft,
        y: buttonY,
        width: buttonW,
        height: buttonH,
        fontSize: Math.round(10 * sMin),
        fontWeight: "700",
        fontFamily: "Inter, sans-serif",
        color: "#0f172a",
        bg: "#ffffff",
        border: "1px solid #e2e8f0",
        borderRadius: 16,
        textAlign: "center",
        lineHeight: 1.1,
        zIndex: 10
      },
      {
        id: "el-fit-prop-2",
        type: "text",
        name: "Value Prop: " + prop2Text,
        text: "+ " + prop2Text,
        x: Math.round((currentW - buttonW) / 2),
        y: buttonY,
        width: buttonW,
        height: buttonH,
        fontSize: Math.round(10 * sMin),
        fontWeight: "700",
        fontFamily: "Inter, sans-serif",
        color: "#0f172a",
        bg: "#ffffff",
        border: "1px solid #e2e8f0",
        borderRadius: 16,
        textAlign: "center",
        lineHeight: 1.1,
        zIndex: 10
      },
      {
        id: "el-fit-prop-3",
        type: "text",
        name: "Value Prop: " + prop3Text,
        text: "+ " + prop3Text,
        x: currentW - buttonW - buttonLeft,
        y: buttonY,
        width: buttonW,
        height: buttonH,
        fontSize: Math.round(10 * sMin),
        fontWeight: "700",
        fontFamily: "Inter, sans-serif",
        color: "#0f172a",
        bg: "#ffffff",
        border: "1px solid #e2e8f0",
        borderRadius: 16,
        textAlign: "center",
        lineHeight: 1.1,
        zIndex: 10
      },
      {
        id: "el-fit-now-open",
        type: "text",
        name: "Callout Banner",
        text: stackedOpen,
        x: openX,
        y: openY,
        width: openW,
        height: openH,
        fontSize: Math.round(40 * sMin),
        fontWeight: "900",
        fontFamily: "'Permanent Marker', 'Impact', sans-serif",
        color: "#000000",
        lineHeight: 0.95,
        letterSpacing: 1.5,
        textAlign: "left",
        zIndex: 10
      },
      {
        id: "el-fit-contact",
        type: "text",
        name: "Location",
        text: contactText,
        x: contactX,
        y: contactY,
        width: contactW,
        height: contactH,
        fontSize: Math.round(10.5 * sMin),
        fontWeight: "600",
        fontFamily: "Inter, sans-serif",
        color: "#334155",
        lineHeight: 1.45,
        textAlign: "right",
        zIndex: 10
      }
    ];
  }

  // ─── 0B. CLIMATE CHANGE AND WILDLIFE (User Reference Image 4) ───
  if (id === "climate-wildlife") {
    return [
      {
        id: "el-clim-backdrop",
        type: "climate-backdrop",
        name: "Clouds & Rolling Hills Landscape",
        x: 0,
        y: 0,
        width: 500,
        height: 650,
        zIndex: 1
      },
      {
        id: "el-clim-title",
        type: "climate-title",
        name: "CLIMATE CHANGE 3D Header",
        text: (headline.replace(/ AND WILDLIFE/i, "").trim() || "CLIMATE CHANGE").replace(/\s+/, "\n"),
        x: 35,
        y: 45,
        width: 275,
        height: 120,
        zIndex: 10
      },
      {
        id: "el-clim-badge",
        type: "climate-badge",
        name: "AND WILDLIFE Seal",
        text: "AND\nWILDLIFE",
        x: 345,
        y: 65,
        width: 86,
        height: 86,
        zIndex: 10
      },
      {
        id: "el-clim-card-1",
        type: "climate-card",
        name: `${steps?.[0]?.title || "HABITAT LOSS"} Card`,
        cardType: "habitat",
        title: steps?.[0]?.title ? (steps[0].title.length > 10 ? steps[0].title.replace(/\s+/, "\n") : steps[0].title) : "HABITAT\nLOSS",
        text: steps?.[0]?.desc || "Climate change is altering habitats, forcing wildlife to migrate or adapt to new conditions. Many species are struggling to survive.",
        x: 32,
        y: 185,
        width: 175,
        height: 235,
        zIndex: 6
      },
      {
        id: "el-clim-card-2",
        type: "climate-card",
        name: `${steps?.[1]?.title || "THREATENED SPECIES"} Card`,
        cardType: "threatened",
        title: steps?.[1]?.title ? (steps[1].title.length > 10 ? steps[1].title.replace(/\s+/, "\n") : steps[1].title) : "THREATENED\nSPECIES",
        text: steps?.[1]?.desc || "Iconic species such as polar bears, elephants, and coral reefs are particularly vulnerable to the harsh impacts of climate change.",
        x: 228,
        y: 185,
        width: 240,
        height: 235,
        zIndex: 6
      },
      {
        id: "el-clim-mascot",
        type: "climate-mascot",
        name: "Fox / Wildlife Silhouette",
        x: 215,
        y: 465,
        width: 70,
        height: 105,
        zIndex: 9
      }
    ];
  }

  // ─── 0C. WE ARE HIRING - LICERIA & CO. (User Reference Image 5) ───
  if (id === "we-are-hiring") {
    return [
      {
        id: "el-hire-backdrop",
        type: "hiring-backdrop",
        name: "Geometric Dark Waves & Guidelines",
        x: 0,
        y: 0,
        width: 500,
        height: 650,
        zIndex: 1
      },
      {
        id: "el-hire-team-circle",
        type: "hiring-team-artwork",
        name: "Circular Team Avatars Illustration",
        x: 235,
        y: 225,
        width: 245,
        height: 245,
        zIndex: 8
      },
      {
        id: "el-hire-badge",
        type: "text",
        name: "Liceria & Co. Brand Pill",
        text: "Liceria & Co.",
        x: 0,
        y: 30,
        width: 145,
        height: 30,
        fontSize: 11.5,
        fontWeight: "900",
        fontFamily: "Inter, sans-serif",
        color: "#ffffff",
        bg: "#0f172a",
        borderRadius: 15,
        textAlign: "center",
        lineHeight: 2.2,
        zIndex: 10
      },
      {
        id: "el-hire-title",
        type: "text",
        name: "WE ARE HIRING Headline",
        text: headline.includes("\n") ? headline : (headline.length > 10 ? headline.replace(/\s+/, "\n") : headline),
        x: 35,
        y: 80,
        width: 225,
        height: 95,
        fontSize: 44,
        fontWeight: "900",
        fontFamily: "'Impact', 'Arial Black', sans-serif",
        color: primary || "#0f172a",
        lineHeight: 1.05,
        textAlign: "left",
        letterSpacing: -1,
        zIndex: 10
      },
      {
        id: "el-hire-desc",
        type: "text",
        name: "Description Intro",
        text: subheadline || "We Are Hiring exceptional talent to join a team committed to quality and innovation",
        x: 35,
        y: 185,
        width: 195,
        height: 50,
        fontSize: 9.5,
        fontWeight: "700",
        fontFamily: "Inter, sans-serif",
        color: "#1e293b",
        lineHeight: 1.45,
        textAlign: "left",
        zIndex: 10
      },
      {
        id: "el-hire-pill",
        type: "text",
        name: "OPEN POSITION Pill",
        text: "OPEN POSITION",
        x: 35,
        y: 245,
        width: 130,
        height: 26,
        fontSize: 9,
        fontWeight: "900",
        fontFamily: "Inter, sans-serif",
        color: "#ffffff",
        bg: "#0f172a",
        borderRadius: 13,
        textAlign: "center",
        lineHeight: 2.4,
        zIndex: 10
      },
      {
        id: "el-hire-jobs",
        type: "hire-checklist",
        name: "Job Positions Checklist",
        items: (steps && steps.length > 0)
          ? steps.slice(0, 4).map(s => typeof s === "string" ? s : (s.title || s))
          : ["Web Developer", "Sales Marketing", "Graphic Designer", "Operations Supervisor"],
        x: 35,
        y: 285,
        width: 195,
        height: 115,
        zIndex: 10
      },
      {
        id: "el-hire-apply",
        type: "text",
        name: "APPLY NOW Button",
        text: "APPLY NOW",
        x: 35,
        y: 410,
        width: 130,
        height: 30,
        fontSize: 10.5,
        fontWeight: "900",
        fontFamily: "Inter, sans-serif",
        color: "#ffffff",
        bg: "#0f172a",
        borderRadius: 15,
        textAlign: "center",
        lineHeight: 2.6,
        zIndex: 10
      },
      {
        id: "el-hire-footer",
        type: "text",
        name: "Email Contact Footer",
        text: "Send Your Resume To Us :\n✉ hello@reallygreatsite.com",
        x: 35,
        y: 460,
        width: 215,
        height: 40,
        fontSize: 9,
        fontWeight: "600",
        fontFamily: "Inter, sans-serif",
        color: "#64748b",
        lineHeight: 1.4,
        textAlign: "left",
        zIndex: 10
      }
    ];
  }

  // ─── 1. 2024 BUSINESS CONFERENCE (Direct match of Landing Page & User Screenshots) ───
  if (id === "business-conference-2024") {
    const confWords = (headline || "2024 BUSINESS CONFERENCE").split(/\s+/);
    const confYear = confWords[0] || "2024";
    const confTitle = confWords[1] || "BUSINESS";
    const confSub = confWords.slice(2).join(" ") || "CONFERENCE";

    const spk1Title = steps[0]?.title || "AARON LOEB";
    const spk1Desc = steps[0]?.desc?.includes("—") ? steps[0]?.desc?.split("—")[0]?.trim() : (steps[0]?.desc || "Creative Director");
    const spk2Title = steps[1]?.title || "AVERY DAVIS";
    const spk2Desc = steps[1]?.desc?.includes("—") ? steps[1]?.desc?.split("—")[0]?.trim() : (steps[1]?.desc || "Co-Founder");
    const spk3Title = steps[2]?.title || "DREW FEIG";
    const spk3Desc = steps[2]?.desc?.includes("—") ? steps[2]?.desc?.split("—")[0]?.trim() : (steps[2]?.desc || "Founder & CEO");

    const confPrimary = primary && primary !== "#000000" && primary !== "#ffffff" ? primary : "#0284c7";

    return [
      // 1. White Slanted Top Header Backdrop (Matches Image 1 top white area)
      {
        id: "el-conf-slant-white",
        type: "shape-polygon",
        name: "White Slanted Header",
        fill: "#ffffff",
        points: "0,0 500,0 500,235 0,305",
        viewBox: "0 0 500 310",
        x: 0,
        y: 0,
        width: 500,
        height: 310,
        zIndex: 1
      },
      // 2. Cyan / Cobalt Diagonal Ribbon Divider (Matches Image 1 blue diagonal ribbon)
      {
        id: "el-conf-slant-blue",
        type: "shape-polygon",
        name: "Blue Diagonal Ribbon",
        fill: confPrimary,
        points: "0,305 500,235 500,282 0,352",
        viewBox: "0 0 500 360",
        x: 0,
        y: 0,
        width: 500,
        height: 360,
        zIndex: 2
      },
      // 3. Brand Title (BORCELLE)
      {
        id: "el-conf-brand",
        type: "text",
        name: "Brand Logo (BORCELLE)",
        text: "BORCELLE",
        x: 35,
        y: 28,
        width: 160,
        height: 28,
        fontSize: 15,
        fontWeight: "900",
        fontFamily: "Inter, sans-serif",
        color: confPrimary,
        letterSpacing: 2,
        textAlign: "left",
        zIndex: 10
      },
      // 4. Date & Time Block (Top Right)
      {
        id: "el-conf-date",
        type: "text",
        name: "Event Schedule & Date",
        text: "25 MAY\nTHURSDAY\n09 - 03\nAM · PM",
        x: 340,
        y: 26,
        width: 125,
        height: 72,
        fontSize: 12,
        fontWeight: "900",
        fontFamily: "Inter, sans-serif",
        color: confPrimary,
        lineHeight: 1.35,
        textAlign: "right",
        letterSpacing: 0.5,
        zIndex: 10
      },
      // 5. Year Header (2024)
      {
        id: "el-conf-year",
        type: "text",
        name: "Year Header (2024)",
        text: confYear,
        x: 35,
        y: 62,
        width: 200,
        height: 52,
        fontSize: 44,
        fontWeight: "900",
        fontFamily: "Inter, sans-serif",
        color: "#0f172a",
        letterSpacing: -1,
        textAlign: "left",
        zIndex: 10
      },
      // 6. Title (BUSINESS)
      {
        id: "el-conf-business",
        type: "text",
        name: "Title (BUSINESS)",
        text: confTitle,
        x: 35,
        y: 114,
        width: 250,
        height: 48,
        fontSize: 36,
        fontWeight: "900",
        fontFamily: "Inter, sans-serif",
        color: "#1e293b",
        letterSpacing: -0.5,
        textAlign: "left",
        zIndex: 10
      },
      // 7. Subtitle (CONFERENCE)
      {
        id: "el-conf-conference",
        type: "text",
        name: "Subtitle (Conference)",
        text: confSub,
        x: 35,
        y: 160,
        width: 260,
        height: 45,
        fontSize: 34,
        fontWeight: "700",
        fontFamily: "Georgia, serif",
        fontStyle: "italic",
        color: confPrimary,
        textAlign: "left",
        zIndex: 10
      },
      // 8. Keynote Speakers Row - 3 Profile Cards matching mainpage SVG exactly
      {
        id: "el-conf-spk-1",
        type: "speaker-card",
        name: "Speaker 1 (Aaron Loeb)",
        speakerName: spk1Title,
        speakerRole: spk1Desc,
        avatarColor: "#38bdf8",
        strokeColor: "#38bdf8",
        x: 25,
        y: 395,
        width: 135,
        height: 145,
        zIndex: 10
      },
      {
        id: "el-conf-spk-2",
        type: "speaker-card",
        name: "Speaker 2 (Avery Davis)",
        speakerName: spk2Title,
        speakerRole: spk2Desc,
        avatarColor: "#e2e8f0",
        strokeColor: "#38bdf8",
        x: 182,
        y: 395,
        width: 135,
        height: 145,
        zIndex: 10
      },
      {
        id: "el-conf-spk-3",
        type: "speaker-card",
        name: "Speaker 3 (Drew Feig)",
        speakerName: spk3Title,
        speakerRole: spk3Desc,
        avatarColor: "#38bdf8",
        strokeColor: "#38bdf8",
        x: 340,
        y: 395,
        width: 135,
        height: 145,
        zIndex: 10
      },
      // 9. Footer Contact Bar
      {
        id: "el-conf-footer",
        type: "text",
        name: "Footer Contact",
        text: contact ? `📞 ${contact}   |   📍 123 Anywhere St., Any City` : "📞 +123-456-7890   |   📍 123 Anywhere St., Any City",
        x: 30,
        y: 575,
        width: 440,
        height: 46,
        fontSize: 11,
        fontWeight: "600",
        fontFamily: "Inter, sans-serif",
        color: "#ffffff",
        bg: "#0f172a",
        borderRadius: 10,
        textAlign: "center",
        lineHeight: 3.8,
        zIndex: 10
      }
    ];
  }

  // ─── 2. HOSPITAL & CLINICAL CARE (auracare-medical) ───
  if (id === "auracare-medical") {
    return [
      {
        id: "el-med-top-banner",
        type: "shape-rect",
        name: "Top Header Bar",
        fill: "#042f2e",
        x: 0,
        y: 0,
        width: 500,
        height: 60,
        zIndex: 2
      },
      {
        id: "el-med-grid",
        type: "medical-grid",
        name: "Medical Plus Grid",
        x: 0,
        y: 60,
        width: 500,
        height: 220,
        zIndex: 1
      },
      {
        id: "el-med-brand",
        type: "text",
        name: "Hospital Title",
        text: "AURACARE INSTITUTE",
        x: 30,
        y: 18,
        width: 250,
        height: 25,
        fontSize: 16,
        fontWeight: "900",
        fontFamily: "Inter, sans-serif",
        color: "#5eead4",
        letterSpacing: 1.2,
        textAlign: "left",
        zIndex: 10
      },
      {
        id: "el-med-emergency-pill",
        type: "text",
        name: "Emergency Pill",
        text: "24/7 EMERGENCY",
        x: 340,
        y: 16,
        width: 130,
        height: 28,
        fontSize: 10,
        fontWeight: "800",
        fontFamily: "Inter, sans-serif",
        color: "#ffffff",
        bg: "#0f766e",
        borderRadius: 14,
        textAlign: "center",
        lineHeight: 2.6,
        zIndex: 10
      },
      {
        id: "el-med-hero-card",
        type: "shape-box",
        name: "Hero Card Background",
        fill: "#0f766e",
        borderRadius: 18,
        x: 25,
        y: 80,
        width: 450,
        height: 185,
        zIndex: 3
      },
      {
        id: "el-med-title-1",
        type: "text",
        name: "Headline Precision",
        text: "PRECISION",
        x: 50,
        y: 105,
        width: 200,
        height: 35,
        fontSize: 26,
        fontWeight: "900",
        fontFamily: "Inter, sans-serif",
        color: "#ffffff",
        textAlign: "left",
        zIndex: 10
      },
      {
        id: "el-med-title-2",
        type: "text",
        name: "Headline Healthcare",
        text: "HEALTHCARE",
        x: 50,
        y: 140,
        width: 200,
        height: 35,
        fontSize: 26,
        fontWeight: "900",
        fontFamily: "Inter, sans-serif",
        color: "#5eead4",
        textAlign: "left",
        zIndex: 10
      },
      {
        id: "el-med-sub",
        type: "text",
        name: "Clinical Subtitle",
        text: "Compassionate clinical care &\nnext-generation robotic surgery.",
        x: 50,
        y: 185,
        width: 220,
        height: 45,
        fontSize: 11,
        fontWeight: "500",
        fontFamily: "Inter, sans-serif",
        color: "#ccfbf1",
        lineHeight: 1.4,
        textAlign: "left",
        zIndex: 10
      },
      {
        id: "el-med-doc-card",
        type: "doctor-card",
        name: "Doctor Profile (Dr. Sarah Chen)",
        doctorName: "DR. SARAH CHEN, MD",
        x: 290,
        y: 95,
        width: 165,
        height: 155,
        zIndex: 10
      },
      {
        id: "el-med-centers-title",
        type: "text",
        name: "Centers Header",
        text: "OUR SPECIALIZED CLINICAL CENTERS",
        x: 25,
        y: 285,
        width: 450,
        height: 25,
        fontSize: 12,
        fontWeight: "800",
        fontFamily: "Inter, sans-serif",
        color: "#042f2e",
        letterSpacing: 0.8,
        textAlign: "left",
        zIndex: 10
      },
      {
        id: "el-med-dept-1",
        type: "dept-card",
        name: `Center 1 (${steps?.[0]?.title || "Cardiology"})`,
        icon: "❤️",
        title: steps?.[0]?.title || "Cardiology",
        desc: steps?.[0]?.desc?.slice(0, 24) || "ICU & Stenting",
        cardBg: "#ffffff",
        cardBorder: "rgba(153, 246, 228, 0.8)",
        badgeBg: "#ccfbf1",
        titleColor: "#042f2e",
        descColor: "#64748b",
        x: 25,
        y: 315,
        width: 142,
        height: 95,
        zIndex: 10
      },
      {
        id: "el-med-dept-2",
        type: "dept-card",
        name: `Center 2 (${steps?.[1]?.title || "Neurology"})`,
        icon: "🧠",
        title: steps?.[1]?.title || "Neurology",
        desc: steps?.[1]?.desc?.slice(0, 24) || "Robotic Spine",
        cardBg: "#ffffff",
        cardBorder: "rgba(153, 246, 228, 0.8)",
        badgeBg: "#ccfbf1",
        titleColor: "#042f2e",
        descColor: "#64748b",
        x: 179,
        y: 315,
        width: 142,
        height: 95,
        zIndex: 10
      },
      {
        id: "el-med-dept-3",
        type: "dept-card",
        name: `Center 3 (${steps?.[2]?.title || "Pediatrics"})`,
        icon: "👶",
        title: steps?.[2]?.title || "Pediatrics",
        desc: steps?.[2]?.desc?.slice(0, 24) || "Level III NICU",
        cardBg: "#ffffff",
        cardBorder: "rgba(153, 246, 228, 0.8)",
        badgeBg: "#ccfbf1",
        titleColor: "#042f2e",
        descColor: "#64748b",
        x: 333,
        y: 315,
        width: 142,
        height: 95,
        zIndex: 10
      },
      {
        id: "el-med-hotline-bg",
        type: "shape-box",
        name: "Hotline Card Background",
        fill: "#042f2e",
        borderRadius: 14,
        x: 25,
        y: 435,
        width: 450,
        height: 115,
        zIndex: 3
      },
      {
        id: "el-med-hotline-title",
        type: "text",
        name: "Hotline Title",
        text: "CALL HOSPITAL HOTLINE",
        x: 45,
        y: 450,
        width: 410,
        height: 20,
        fontSize: 10,
        fontWeight: "800",
        fontFamily: "Inter, sans-serif",
        color: "#5eead4",
        letterSpacing: 1.2,
        zIndex: 10
      },
      {
        id: "el-med-hotline-num",
        type: "text",
        name: "Hotline Phone Number",
        text: "1800 999 4325",
        x: 45,
        y: 472,
        width: 410,
        height: 38,
        fontSize: 26,
        fontWeight: "900",
        fontFamily: "Inter, sans-serif",
        color: "#ffffff",
        letterSpacing: 1,
        zIndex: 10
      },
      {
        id: "el-med-hotline-desc",
        type: "text",
        name: "Hotline Hours Text",
        text: "Board-Certified On-Call Doctors Available 24 Hours / 365 Days",
        x: 45,
        y: 515,
        width: 410,
        height: 20,
        fontSize: 10,
        fontWeight: "500",
        fontFamily: "Inter, sans-serif",
        color: "#99f6e4",
        zIndex: 10
      },
      {
        id: "el-med-footer-bg",
        type: "shape-rect",
        name: "Footer Background Bar",
        fill: "#0f766e",
        x: 0,
        y: 575,
        width: 500,
        height: 92,
        zIndex: 2
      },
      {
        id: "el-med-footer",
        type: "text",
        name: "Footer Institute",
        text: "AuraCare Medical Institute & Health Sciences\nCertified Center of Clinical Excellence and Medical Innovation · Worldwide",
        x: 20,
        y: 590,
        width: 460,
        height: 60,
        fontSize: 10.5,
        fontWeight: "600",
        fontFamily: "Inter, sans-serif",
        color: "#ffffff",
        textAlign: "center",
        lineHeight: 1.6,
        zIndex: 10
      }
    ];
  }

  // ─── 3. CAFE DRINKS & BAKES MENU (lumina-roastery) ───
  if (id === "lumina-roastery") {
    return [
      {
        id: "el-cafe-frame",
        type: "shape-box",
        name: "Blackboard Dashed Frame",
        fill: "#1f110b",
        borderStyle: "dashed",
        borderColor: "#543310",
        borderWidth: 2,
        borderRadius: 12,
        x: 16,
        y: 16,
        width: 468,
        height: 635,
        zIndex: 1
      },
      {
        id: "el-cafe-badge",
        type: "cafe-badge",
        name: "Coffee Cup Emblem",
        x: 220,
        y: 28,
        width: 60,
        height: 60,
        zIndex: 10
      },
      {
        id: "el-cafe-title",
        type: "text",
        name: "Cafe Header",
        text: "LUMINA ARTISAN CAFE",
        x: 40,
        y: 92,
        width: 420,
        height: 32,
        fontSize: 22,
        fontWeight: "bold",
        fontFamily: "Georgia, serif",
        color: "#fef3c7",
        letterSpacing: 2,
        textAlign: "center",
        zIndex: 10
      },
      {
        id: "el-cafe-sub",
        type: "text",
        name: "Menu Subtitle",
        text: "SPECIALTY COFFEE & DAILY BAKES MENU",
        x: 40,
        y: 124,
        width: 420,
        height: 20,
        fontSize: 10,
        fontWeight: "700",
        fontFamily: "Inter, sans-serif",
        color: "#f59e0b",
        letterSpacing: 3,
        textAlign: "center",
        zIndex: 10
      },
      {
        id: "el-cafe-divider",
        type: "shape-rect",
        name: "Divider Line",
        fill: "#f59e0b",
        x: 50,
        y: 152,
        width: 400,
        height: 1.5,
        zIndex: 5
      },
      {
        id: "el-cafe-sec1-title",
        type: "text",
        name: "Section 1 Header",
        text: "✦ SPECIALTY BREWS",
        x: 45,
        y: 172,
        width: 410,
        height: 24,
        fontSize: 13,
        fontWeight: "bold",
        fontFamily: "Georgia, serif",
        color: "#f59e0b",
        letterSpacing: 1,
        zIndex: 10
      },
      {
        id: "el-cafe-sec1-items",
        type: "text",
        name: "Brews Menu Items",
        text: "Ethiopian Geisha Pour Over ...................................... $5.75\nNotes of jasmine, peach & bergamot\n\nVelvet Honey Oat Cortado ....................................... $4.75\nDouble espresso, raw honey & oat milk\n\nCold Brew Reserve Sphere ...................................... $5.50\n20-hour slow steeped over artisan ice",
        x: 45,
        y: 202,
        width: 410,
        height: 120,
        fontSize: 10.5,
        fontWeight: "500",
        fontFamily: "Inter, sans-serif",
        color: "#ffffff",
        lineHeight: 1.5,
        zIndex: 10
      },
      {
        id: "el-cafe-sec2-title",
        type: "text",
        name: "Section 2 Header",
        text: "✦ FRESH BAKERY & PASTRIES",
        x: 45,
        y: 345,
        width: 410,
        height: 24,
        fontSize: 13,
        fontWeight: "bold",
        fontFamily: "Georgia, serif",
        color: "#f59e0b",
        letterSpacing: 1,
        zIndex: 10
      },
      {
        id: "el-cafe-sec2-items",
        type: "text",
        name: "Bakery Menu Items",
        text: "Pistachio Rose Croissant ......................................... $4.75\nFrench butter lamination, pistachio frangipane\n\nCardamom Morning Bun .......................................... $4.50\nLaminated brioche with orange zest sugar\n\nArtisan Wild Levain Sourdough .............................. $8.50\nSlow fermented organic hearth country loaf",
        x: 45,
        y: 375,
        width: 410,
        height: 120,
        fontSize: 10.5,
        fontWeight: "500",
        fontFamily: "Inter, sans-serif",
        color: "#ffffff",
        lineHeight: 1.5,
        zIndex: 10
      },
      {
        id: "el-cafe-footer",
        type: "text",
        name: "Cafe Hours Box",
        text: "ROASTED FRESH EVERY MORNING\nOpen Daily: 6:30 AM – 7:30 PM\nCounter Pickup & Table Reservations: 1800 586 4621",
        x: 45,
        y: 535,
        width: 410,
        height: 85,
        fontSize: 11,
        fontWeight: "600",
        fontFamily: "Inter, sans-serif",
        color: "#fef3c7",
        bg: "#3a1e12",
        border: "1px solid #543310",
        borderRadius: 10,
        textAlign: "center",
        lineHeight: 1.7,
        zIndex: 10
      }
    ];
  }

  // ─── 4. RETRO Y2K WONDER POSTER (retro-window-poster) ───
  if (id === "retro-window-poster") {
    return [
      {
        id: "el-y2k-win-1",
        type: "window-card",
        name: "Window 1 (Exemplify)",
        title: "Exemplify",
        body: "Real-life examples make ideas relatable.",
        barColor: "#93c5fd",
        x: 100,
        y: 25,
        width: 320,
        height: 75,
        zIndex: 10
      },
      {
        id: "el-y2k-win-2",
        type: "window-card",
        name: "Window 2 (Show)",
        title: "Show",
        body: "Add eye-catching images to make info memorable.",
        barColor: "#f1f5f9",
        x: 35,
        y: 115,
        width: 300,
        height: 70,
        zIndex: 10
      },
      {
        id: "el-y2k-win-main",
        type: "window-card",
        name: "Main Pink Window (Wonder Topic)",
        title: "✕  □  —",
        heading: "Your Wonder\nPoster Topic",
        body: "The subtitle of your topic goes here.",
        barColor: "#f472b6",
        bgColor: "#fdf2f8",
        x: 75,
        y: 200,
        width: 320,
        height: 175,
        zIndex: 12
      },
      {
        id: "el-y2k-win-4",
        type: "window-card",
        name: "Window 4 (Define)",
        title: "Define",
        body: "Share what your topic is about.",
        barColor: "#93c5fd",
        x: 35,
        y: 395,
        width: 170,
        height: 120,
        zIndex: 10
      },
      {
        id: "el-y2k-win-5",
        type: "window-card",
        name: "Window 5 (Quote)",
        title: "Quote",
        body: "Highlight key insights.",
        barColor: "#bef264",
        x: 230,
        y: 425,
        width: 180,
        height: 105,
        zIndex: 10
      },
      {
        id: "el-y2k-arrow",
        type: "vector-graphic",
        name: "Curled Doodle Arrow",
        subType: "doodle-arrow",
        fill: "#0284c7",
        x: 375,
        y: 300,
        width: 90,
        height: 70,
        zIndex: 15
      },
      {
        id: "el-y2k-cube",
        type: "vector-graphic",
        name: "3D Pastel Cube",
        subType: "iso-cube",
        fill: "#f472b6",
        accent: "#60a5fa",
        x: 390,
        y: 480,
        width: 80,
        height: 80,
        zIndex: 15
      }
    ];
  }

  // ─── 5. RESORT & LUXURY SUITES (grand-azure-resort or grand-azure-hotel) ───
  if (id === "grand-azure-resort" || id === "grand-azure-hotel") {
    return [
      {
        id: "el-resort-bg",
        type: "shape-rect",
        name: "Deep Ocean Base",
        fill: "#0f172a",
        x: 0,
        y: 0,
        width: 500,
        height: 667,
        zIndex: 1
      },
      {
        id: "el-resort-wave",
        type: "resort-wave",
        name: "Ocean Wave Accent",
        x: 0,
        y: 60,
        width: 500,
        height: 160,
        zIndex: 2
      },
      {
        id: "el-resort-brand",
        type: "text",
        name: "Brand Title",
        text: "THE GRAND AZURE",
        x: 35,
        y: 30,
        width: 250,
        height: 25,
        fontSize: 16,
        fontWeight: "900",
        fontFamily: "Inter",
        color: "#38bdf8",
        letterSpacing: 2,
        textAlign: "left",
        zIndex: 10
      },
      {
        id: "el-resort-title",
        type: "text",
        name: "Headline",
        text: "EXPERIENCE THE AZURE",
        x: 35,
        y: 75,
        width: 430,
        height: 48,
        fontSize: 32,
        fontWeight: "900",
        fontFamily: "Inter",
        color: "#ffffff",
        letterSpacing: -0.5,
        textAlign: "left",
        zIndex: 10
      },
      {
        id: "el-resort-sub",
        type: "text",
        name: "Subtitle Description",
        text: "Coastal penthouse suites, overwater bungalows, and Michelin-caliber dining.",
        x: 35,
        y: 130,
        width: 430,
        height: 38,
        fontSize: 12,
        fontWeight: "400",
        fontFamily: "Inter",
        color: "#94a3b8",
        lineHeight: 1.4,
        textAlign: "left",
        zIndex: 10
      },
      {
        id: "el-resort-card1",
        type: "dept-card",
        name: "Oceanfront Suites Card",
        icon: "🌊",
        title: "Oceanfront Suites",
        desc: "Private infinity plunge pools & terrace cocktail bars.",
        cardBg: "rgba(30, 41, 59, 0.9)",
        cardBorder: "rgba(56, 189, 248, 0.4)",
        badgeBg: "rgba(2, 132, 199, 0.35)",
        titleColor: "#ffffff",
        descColor: "#94a3b8",
        x: 35,
        y: 190,
        width: 430,
        height: 80,
        zIndex: 10
      },
      {
        id: "el-resort-card2",
        type: "dept-card",
        name: "Wellness Spa Card",
        icon: "🌿",
        title: "Wellness Spa",
        desc: "Thermal hydrotherapy & signature botanical rituals.",
        cardBg: "rgba(30, 41, 59, 0.9)",
        cardBorder: "rgba(56, 189, 248, 0.4)",
        badgeBg: "rgba(2, 132, 199, 0.35)",
        titleColor: "#ffffff",
        descColor: "#94a3b8",
        x: 35,
        y: 285,
        width: 430,
        height: 80,
        zIndex: 10
      },
      {
        id: "el-resort-card3",
        type: "dept-card",
        name: "Michelin Dining Card",
        icon: "🍽️",
        title: "Michelin Dining",
        desc: "Farm-to-table coastal cuisine and sunset ocean lounge.",
        cardBg: "rgba(30, 41, 59, 0.9)",
        cardBorder: "rgba(56, 189, 248, 0.4)",
        badgeBg: "rgba(2, 132, 199, 0.35)",
        titleColor: "#ffffff",
        descColor: "#94a3b8",
        x: 35,
        y: 380,
        width: 430,
        height: 80,
        zIndex: 10
      },
      {
        id: "el-resort-footer",
        type: "text",
        name: "Booking Footer",
        text: "THE GRAND AZURE RESORT & SPA\nVIP Reservations & Airport Concierge: 1800 298 7321",
        x: 35,
        y: 540,
        width: 430,
        height: 55,
        fontSize: 11,
        fontWeight: "600",
        fontFamily: "Inter",
        color: "#ffffff",
        bg: "#0369a1",
        borderRadius: 12,
        textAlign: "center",
        lineHeight: 1.8,
        zIndex: 10
      }
    ];
  }

  // ─── 6. DIGITAL MARKETING WORKSHOP (digital-marketing-workshop) ─────────────
  if (id === "digital-marketing-workshop") {
    const headline = template?.headline || "DIGITAL MARKETING WORKSHOP";
    const words = headline.trim().split(/\s+/);
    let line1 = headline;
    let line2 = "";
    if (words.length >= 3) {
      const mid = Math.ceil(words.length / 2);
      line1 = words.slice(0, mid).join(" ");
      line2 = words.slice(mid).join(" ");
    } else if (words.length === 2) {
      line1 = words[0];
      line2 = words[1];
    }
    const sub = template?.subheadline || "With Olivia Wilson · Lead Growth Strategist & Acquisition Specialist";
    const quote = template?.quote || "✦ AUGUST 10TH, 2024 · 11:00 AM EST · LIVE WEBINAR ✦";
    const steps = template?.steps || [];
    const step1 = steps[0] || { step: "01", title: "Growth Funnels & Ad Creative", desc: "High-converting ad hooks, creative testing, and multi-channel acquisition." };
    const step2 = steps[1] || { step: "02", title: "Organic Content Engine & Viral Loops", desc: "Short-form storytelling, audience retention algorithms & brand equity." };
    const step3 = steps[2] || { step: "03", title: "Conversion Rate Optimization (CRO)", desc: "Live landing page teardowns, friction elimination & blended ROAS." };
    const pri = template?.colorScheme?.primary && template.colorScheme.primary !== "#ffffff" ? template.colorScheme.primary : "#9333ea";
    const sec = template?.colorScheme?.secondary && template.colorScheme.secondary !== "#ffffff" ? template.colorScheme.secondary : "#0d9488";

    return [
      {
        id: "el-mkt-ribbon",
        type: "mkt-ribbon",
        name: "Dynamic Wave Header",
        x: 0,
        y: 0,
        width: 500,
        height: 240,
        primary: pri,
        secondary: sec,
        zIndex: 2
      },
      {
        id: "el-mkt-pill",
        type: "text",
        name: "Category Pill",
        text: "GROWTH MASTERCLASS",
        x: 30,
        y: 22,
        width: 170,
        height: 28,
        fontSize: 10,
        fontWeight: "900",
        fontFamily: "Inter, sans-serif",
        color: "#ffffff",
        bg: "rgba(255, 255, 255, 0.22)",
        borderRadius: 14,
        textAlign: "center",
        lineHeight: 2.8,
        letterSpacing: 1.5,
        zIndex: 10
      },
      {
        id: "el-mkt-title-1",
        type: "text",
        name: "Headline Part 1",
        text: line1,
        x: 30,
        y: 60,
        width: 300,
        height: 38,
        fontSize: line1.length > 20 ? 22 : 27,
        fontWeight: "900",
        fontFamily: "Inter, sans-serif",
        color: "#ffffff",
        letterSpacing: -0.5,
        textAlign: "left",
        zIndex: 10
      },
      {
        id: "el-mkt-title-2",
        type: "text",
        name: "Headline Part 2",
        text: line2 || (line1 ? "" : "WORKSHOP 2024"),
        x: 30,
        y: 98,
        width: 300,
        height: 38,
        fontSize: line2.length > 20 ? 22 : 27,
        fontWeight: "900",
        fontFamily: "Inter, sans-serif",
        color: "#5eead4",
        letterSpacing: -0.5,
        textAlign: "left",
        zIndex: 10
      },
      {
        id: "el-mkt-sub",
        type: "text",
        name: "Speaker Byline",
        text: sub,
        x: 30,
        y: 142,
        width: 290,
        height: 32,
        fontSize: 10.5,
        fontWeight: "500",
        fontFamily: "Inter, sans-serif",
        color: "#e9d5ff",
        textAlign: "left",
        zIndex: 10
      },
      {
        id: "el-mkt-speaker",
        type: "mkt-speaker",
        name: "Speaker Avatar Card",
        x: 330,
        y: 35,
        width: 140,
        height: 155,
        primary: pri,
        secondary: sec,
        zIndex: 10
      },
      {
        id: "el-mkt-curriculum-header",
        type: "text",
        name: "Curriculum Header",
        text: "CORE CURRICULUM & KEY TAKEAWAYS",
        x: 30,
        y: 255,
        width: 440,
        height: 25,
        fontSize: 12,
        fontWeight: "900",
        fontFamily: "Inter, sans-serif",
        color: "#1e1b4b",
        letterSpacing: 0.8,
        textAlign: "left",
        zIndex: 10
      },
      {
        id: "el-mkt-card-1",
        type: "dept-card",
        name: "Module 1",
        icon: step1.step || "01",
        title: step1.title,
        desc: step1.desc,
        cardBg: "#faf5ff",
        cardBorder: "#e9d5ff",
        badgeBg: pri,
        titleColor: "#1e1b4b",
        descColor: "#6b7280",
        x: 30,
        y: 288,
        width: 440,
        height: 70,
        zIndex: 10
      },
      {
        id: "el-mkt-card-2",
        type: "dept-card",
        name: "Module 2",
        icon: step2.step || "02",
        title: step2.title,
        desc: step2.desc,
        cardBg: "#faf5ff",
        cardBorder: "#e9d5ff",
        badgeBg: sec,
        titleColor: "#1e1b4b",
        descColor: "#6b7280",
        x: 30,
        y: 368,
        width: 440,
        height: 70,
        zIndex: 10
      },
      {
        id: "el-mkt-card-3",
        type: "dept-card",
        name: "Module 3",
        icon: step3.step || "03",
        title: step3.title,
        desc: step3.desc,
        cardBg: "#faf5ff",
        cardBorder: "#e9d5ff",
        badgeBg: pri,
        titleColor: "#1e1b4b",
        descColor: "#6b7280",
        x: 30,
        y: 448,
        width: 440,
        height: 70,
        zIndex: 10
      },
      {
        id: "el-mkt-schedule",
        type: "text",
        name: "Schedule Pill",
        text: quote,
        x: 30,
        y: 535,
        width: 440,
        height: 44,
        fontSize: 11,
        fontWeight: "900",
        fontFamily: "Inter, sans-serif",
        color: "#ffffff",
        bg: pri,
        borderRadius: 22,
        textAlign: "center",
        lineHeight: 3.8,
        letterSpacing: 0.8,
        zIndex: 10
      },
      {
        id: "el-mkt-footer",
        type: "text",
        name: "Footer Registration",
        text: `Register free at ${template?.contact || "www.reallygreatsite.com"} · Limited to 500 attendees`,
        x: 30,
        y: 595,
        width: 440,
        height: 30,
        fontSize: 11,
        fontWeight: "600",
        fontFamily: "Inter, sans-serif",
        color: "#6b7280",
        textAlign: "center",
        zIndex: 10
      }
    ];
  }

  // ─── 7. PRIDE ART SHOWCASE (pride-art-showcase) ─────────────────────────────
  if (id === "pride-art-showcase") {
    const headline = template?.headline || "PRIDE ART SHOWCASE";
    const words = headline.trim().split(/\s+/);
    let line1 = headline;
    let line2 = "";
    if (words.length >= 3) {
      const mid = Math.ceil(words.length / 2);
      line1 = words.slice(0, mid).join(" ");
      line2 = words.slice(mid).join(" ");
    } else if (words.length === 2) {
      line1 = words[0];
      line2 = words[1];
    }
    const sub = template?.subheadline || "An annual exhibition celebrating & uplifting our LGBTQ+ student artists.";
    const quote = template?.quote || "ALL MONTH OF JUNE | 10 AM TO 5 PM | ART CENTER";
    const steps = template?.steps || [];
    const step1 = steps[0] || { step: "01", title: "Student Pavilion", desc: "Curated multimedia, acrylics and canvas paintings." };
    const step2 = steps[1] || { step: "02", title: "Sculpture Garden", desc: "Contemporary spatial ceramic and metal works." };
    const step3 = steps[2] || { step: "03", title: "Live Gallery Talks", desc: "Artist panel discussions every Friday at 2:00 PM." };
    const pri = template?.colorScheme?.primary && template.colorScheme.primary !== "#ffffff" ? template.colorScheme.primary : "#1d4ed8";
    const sec = template?.colorScheme?.secondary && template.colorScheme.secondary !== "#ffffff" ? template.colorScheme.secondary : "#f472b6";

    return [
      {
        id: "el-pride-collage",
        type: "pride-collage",
        name: "Abstract Pride Collage Shapes",
        x: 0,
        y: 0,
        width: 500,
        height: 667,
        primary: pri,
        secondary: sec,
        zIndex: 2
      },
      {
        id: "el-pride-stripe",
        type: "pride-stripe",
        name: "Rainbow Pride Badge",
        x: 35,
        y: 35,
        width: 40,
        height: 22,
        zIndex: 10
      },
      {
        id: "el-pride-uni",
        type: "text",
        name: "University Title",
        text: "CALAIS UNIVERSITY PRESENTS",
        x: 88,
        y: 36,
        width: 380,
        height: 22,
        fontSize: 11,
        fontWeight: "900",
        fontFamily: "Inter, sans-serif",
        color: "#fef08a",
        letterSpacing: 2,
        textAlign: "left",
        zIndex: 10
      },
      {
        id: "el-pride-title-1",
        type: "text",
        name: "Headline Part 1",
        text: line1,
        x: 35,
        y: 75,
        width: 400,
        height: 48,
        fontSize: line1.length > 16 ? 30 : 38,
        fontWeight: "900",
        fontFamily: "'Plus Jakarta Sans', Inter, sans-serif",
        color: "#ffffff",
        letterSpacing: -1,
        textAlign: "left",
        zIndex: 10
      },
      {
        id: "el-pride-title-2",
        type: "text",
        name: "Headline Part 2",
        text: line2 || (line1 ? "" : "SHOWCASE"),
        x: 35,
        y: 122,
        width: 400,
        height: 48,
        fontSize: line2.length > 16 ? 30 : 38,
        fontWeight: "900",
        fontFamily: "'Plus Jakarta Sans', Inter, sans-serif",
        color: sec,
        letterSpacing: -1,
        textAlign: "left",
        zIndex: 10
      },
      {
        id: "el-pride-sub",
        type: "text",
        name: "Exhibition Subtitle",
        text: sub,
        x: 35,
        y: 178,
        width: 420,
        height: 30,
        fontSize: 12,
        fontWeight: "500",
        fontFamily: "Inter, sans-serif",
        color: "#e0e7ff",
        textAlign: "left",
        zIndex: 10
      },
      {
        id: "el-pride-card-1",
        type: "dept-card",
        name: "Pavilion 1",
        icon: "🎨",
        title: step1.title,
        desc: step1.desc,
        cardBg: "rgba(255, 255, 255, 0.94)",
        cardBorder: "#bfdbfe",
        badgeBg: "#dbeafe",
        titleColor: "#1e3a8a",
        descColor: "#475569",
        x: 35,
        y: 245,
        width: 430,
        height: 65,
        zIndex: 10
      },
      {
        id: "el-pride-card-2",
        type: "dept-card",
        name: "Pavilion 2",
        icon: "🗿",
        title: step2.title,
        desc: step2.desc,
        cardBg: "rgba(255, 255, 255, 0.94)",
        cardBorder: "#bfdbfe",
        badgeBg: "#dbeafe",
        titleColor: "#1e3a8a",
        descColor: "#475569",
        x: 35,
        y: 320,
        width: 430,
        height: 65,
        zIndex: 10
      },
      {
        id: "el-pride-card-3",
        type: "dept-card",
        name: "Pavilion 3",
        icon: "🎙️",
        title: step3.title,
        desc: step3.desc,
        cardBg: "rgba(255, 255, 255, 0.94)",
        cardBorder: "#bfdbfe",
        badgeBg: "#dbeafe",
        titleColor: "#1e3a8a",
        descColor: "#475569",
        x: 35,
        y: 395,
        width: 430,
        height: 65,
        zIndex: 10
      },
      {
        id: "el-pride-date",
        type: "text",
        name: "Schedule Badge",
        text: quote,
        x: 35,
        y: 490,
        width: 430,
        height: 44,
        fontSize: 11,
        fontWeight: "bold",
        fontFamily: "Inter, sans-serif",
        color: "#ffffff",
        bg: "#1e3a8a",
        border: `1px solid ${sec}`,
        borderRadius: 10,
        textAlign: "center",
        lineHeight: 3.8,
        letterSpacing: 1,
        zIndex: 10
      },
      {
        id: "el-pride-footer",
        type: "text",
        name: "Footer Info",
        text: `Calais University Art Center · Admission is Free & Open to All\nHotline: ${template?.contact || "123-456-7890"} · calais.edu/pride`,
        x: 35,
        y: 555,
        width: 430,
        height: 50,
        fontSize: 11,
        fontWeight: "600",
        fontFamily: "Inter, sans-serif",
        color: "#fef08a",
        textAlign: "center",
        lineHeight: 1.6,
        zIndex: 10
      }
    ];
  }

  // ─── 8. DEFAULT CORPORATE STRATEGY TEMPLATE (For any other flyer) ───
  return [
    {
      id: "el-brand",
      type: "text",
      name: "Brand Logo",
      text: (template?.shortTitle || "BRAND").toUpperCase(),
      x: 35,
      y: 25,
      width: 220,
      height: 28,
      fontSize: 16,
      fontWeight: "900",
      fontFamily: "Inter",
      color: primary,
      letterSpacing: 2,
      textAlign: "left",
      zIndex: 10
    },
    {
      id: "el-brand-sub",
      type: "text",
      name: "Brand Subtitle",
      text: "STRATEGY LAB",
      x: 35,
      y: 46,
      width: 120,
      height: 24,
      fontSize: 10,
      fontWeight: "700",
      fontFamily: "Inter",
      color: "#94a3b8",
      zIndex: 10
    },
    // 2: Dynamic Hero Angle Shape
    {
      id: "el-hero-shape",
      type: "shape-polygon",
      name: "Hero Angular Shape",
      fill: primary,
      x: 0,
      y: 75,
      width: 500,
      height: 230,
      opacity: 1,
      zIndex: 2
    },
    // 3: Team Photo / Vector graphic
    {
      id: "el-team-card",
      type: "illustration",
      name: "Business Team Illustration",
      x: 240,
      y: 95,
      width: 230,
      height: 185,
      borderRadius: 14,
      bg: "#ffffff",
      zIndex: 5
    },
    // 4: Main Headline
    {
      id: "el-headline",
      type: "text",
      name: "Main Headline",
      text: headline,
      x: 32,
      y: 105,
      width: 200,
      height: 80,
      fontSize: 26,
      fontWeight: "900",
      fontFamily: "Inter",
      color: secondary,
      lineHeight: 1.15,
      textAlign: "left",
      zIndex: 10
    },
    // 5: Subheadline
    {
      id: "el-subhead",
      type: "text",
      name: "Sub-Headline",
      text: subheadline,
      x: 32,
      y: 195,
      width: 195,
      height: 60,
      fontSize: 10.5,
      fontWeight: "500",
      fontFamily: "Inter",
      color: secondary,
      lineHeight: 1.35,
      textAlign: "left",
      zIndex: 10
    },
    // 6: Callout Box
    {
      id: "el-callout-box",
      type: "shape-box",
      name: "Service Callout Box",
      fill: primary,
      fillOpacity: 0.12,
      borderColor: primary,
      borderWidth: 1.5,
      borderStyle: "dashed",
      borderRadius: 10,
      x: 32,
      y: 315,
      width: 436,
      height: 64,
      zIndex: 4
    },
    {
      id: "el-callout-quote",
      type: "text",
      name: "Callout Headline",
      text: quote,
      x: 50,
      y: 326,
      width: 380,
      height: 22,
      fontSize: 13,
      fontWeight: "800",
      fontFamily: "Inter",
      color: secondary,
      letterSpacing: 0.5,
      textAlign: "left",
      zIndex: 10
    },
    {
      id: "el-callout-desc",
      type: "text",
      name: "Callout Subtext",
      text: "Guaranteed deliverables, bespoke brand systems, and proven conversion frameworks tailored to your goals.",
      x: 50,
      y: 348,
      width: 390,
      height: 24,
      fontSize: 9.5,
      fontWeight: "400",
      fontFamily: "Inter",
      color: "#475569",
      textAlign: "left",
      zIndex: 10
    },
    // 7: Step 1
    {
      id: "el-step-1",
      type: "step-card",
      name: "Step 01 Card",
      stepNumber: steps[0]?.step || "01",
      title: steps[0]?.title || "Audit & Analysis",
      desc: steps[0]?.desc || "In-depth discovery to find growth gaps.",
      accentColor: primary,
      x: 32,
      y: 395,
      width: 136,
      height: 105,
      zIndex: 6
    },
    // 8: Step 2
    {
      id: "el-step-2",
      type: "step-card",
      name: "Step 02 Card",
      stepNumber: steps[1]?.step || "02",
      title: steps[1]?.title || "Strategic Design",
      desc: steps[1]?.desc || "Tailored brand and market positioning.",
      accentColor: primary,
      x: 182,
      y: 395,
      width: 136,
      height: 105,
      zIndex: 6
    },
    // 9: Step 3
    {
      id: "el-step-3",
      type: "step-card",
      name: "Step 03 Card",
      stepNumber: steps[2]?.step || "03",
      title: steps[2]?.title || "Scale & Results",
      desc: steps[2]?.desc || "Consistent execution with measurable ROI.",
      accentColor: primary,
      x: 332,
      y: 395,
      width: 136,
      height: 105,
      zIndex: 6
    },
    // 10: Dark Footer
    {
      id: "el-footer-bg",
      type: "shape-rect",
      name: "Footer Dark Banner",
      fill: secondary,
      x: 0,
      y: 520,
      width: 500,
      height: 130,
      zIndex: 2
    },
    {
      id: "el-phone-lbl",
      type: "text",
      name: "Phone Label",
      text: "Call Us Today",
      x: 32,
      y: 545,
      width: 180,
      height: 18,
      fontSize: 10,
      fontWeight: "600",
      fontFamily: "Inter",
      color: "#94a3b8",
      letterSpacing: 0.5,
      textAlign: "left",
      zIndex: 10
    },
    {
      id: "el-phone-val",
      type: "text",
      name: "Phone Number",
      text: contact,
      x: 32,
      y: 566,
      width: 200,
      height: 28,
      fontSize: 19,
      fontWeight: "900",
      fontFamily: "Inter",
      color: "#ffffff",
      letterSpacing: 0.5,
      textAlign: "left",
      zIndex: 10
    },
    {
      id: "el-company-lbl",
      type: "text",
      name: "About Company Title",
      text: "About Our Company",
      x: 250,
      y: 545,
      width: 215,
      height: 18,
      fontSize: 10.5,
      fontWeight: "700",
      fontFamily: "Inter",
      color: "#ffffff",
      textAlign: "left",
      zIndex: 10
    },
    {
      id: "el-company-val",
      type: "text",
      name: "About Company Text",
      text: companyText,
      x: 250,
      y: 566,
      width: 218,
      height: 60,
      fontSize: 8.5,
      fontWeight: "400",
      fontFamily: "Inter",
      color: "#cbd5e1",
      lineHeight: 1.4,
      textAlign: "left",
      zIndex: 10
    }
  ];
};

export const ASPECT_RATIOS = [
  // Portrait & Square
  { id: "3:4", label: "3:4 (Portrait)", w: 3, h: 4, orientation: "portrait" },
  { id: "1:1", label: "1:1 (Square)", w: 1, h: 1, orientation: "square" },
  { id: "2:3", label: "2:3 (Poster)", w: 2, h: 3, orientation: "portrait" },
  { id: "4:5", label: "4:5 (Social)", w: 4, h: 5, orientation: "portrait" },
  { id: "9:16", label: "9:16 (Story / Reel)", w: 9, h: 16, orientation: "portrait" },
  { id: "10:16", label: "10:16 (Long Banner)", w: 10, h: 16, orientation: "portrait" },
  // Landscape Ratios for Every Canva
  { id: "4:3", label: "4:3 (Landscape)", w: 4, h: 3, orientation: "landscape" },
  { id: "16:9", label: "16:9 (Landscape HD)", w: 16, h: 9, orientation: "landscape" },
  { id: "3:2", label: "3:2 (Landscape)", w: 3, h: 2, orientation: "landscape" },
  { id: "1.41:1", label: "A4 (Landscape)", w: 1414, h: 1000, orientation: "landscape" },
];

export const CANVAS_BASE_WIDTH = 500;

export function getCanvasSize(ratioId) {
  const ratio = ASPECT_RATIOS.find((r) => r.id === ratioId) || ASPECT_RATIOS[0];
  if (ratio.w > ratio.h) {
    // Landscape artboard: 640px wide base
    const width = 640;
    const height = Math.round((width * ratio.h) / ratio.w);
    return { width, height };
  } else if (ratio.w === ratio.h) {
    // Square artboard
    return { width: 500, height: 500 };
  } else {
    // Portrait artboard: 500px wide base
    const width = CANVAS_BASE_WIDTH;
    const height = Math.round((width * ratio.h) / ratio.w);
    return { width, height };
  }
}

// Smart tooltip-style placement helper:
// - If element is on the bottom, box sits on TOP of the element.
// - If element is on the top, box sits on the BOTTOM of the element.
// - If element is on the right, box aligns towards the LEFT (right: 0).
// - If element is on the left, box aligns towards the RIGHT (left: 0).
// Ensures zero overlap with the target element and prevents clipping off poster edges.
function getElementPlacement(el, canvasWidth, canvasHeight) {
  const elX = el.x || 0;
  const elY = el.y || 0;
  const elW = el.width || 120;
  const elH = el.height || 40;

  const spaceAbove = elY;
  const spaceBelow = canvasHeight - (elY + elH);
  const centerX = elX + elW / 2;

  // 1. Vertical placement:
  // In Canva, the floating contextual toolbar should ALWAYS sit ABOVE the element
  // whenever headroom (spaceAbove) is >= 44px so it never obstructs subtitles, cards, or buttons below.
  // Only when an element is pressed against the top ceiling (spaceAbove < 44) does it drop below.
  let isBottom = true; // true = toolbar sits ABOVE element (bottom: calc(100% + 12px))
  if (spaceAbove < 65 && spaceBelow >= 50) {
    isBottom = false; // ceiling collision or top text clearance -> drop toolbar below element
  } else if (spaceAbove >= 65) {
    isBottom = true; // headroom available -> float toolbar above element
  } else {
    isBottom = spaceAbove >= spaceBelow;
  }

  // 2. Horizontal placement:
  let isLeft = false;
  let isRight = false;
  if (centerX < 165 || elX < 80) {
    isLeft = true;
  } else if (centerX > canvasWidth - 165 || elX + elW > canvasWidth - 80) {
    isRight = true;
  }

  return { isBottom, isLeft, isRight, spaceAbove, spaceBelow };
}

// Compute CSS styles for Canva "Shadows" effect (Size, Transparency, Blur, Color)
// Handles both text elements (native crisp stroke/outline & text-shadow)
// and non-text elements (ambient drop-shadow without distortion or displaced duplicates)
export const computeShadowStyle = (shadow, isText = false, textFillColor = null) => {
  if (!shadow || !shadow.enabled) {
    return isText
      ? { WebkitTextStroke: "0px transparent", paintOrder: "normal", textShadow: "none" }
      : {};
  }
  const size = Math.max(0, Math.min(100, Number(shadow.size ?? 0)));
  const blur = Math.max(0, Math.min(100, Number(shadow.blur ?? 0)));
  const transparency = Math.max(0, Math.min(100, Number(shadow.transparency ?? 100)));
  const color = shadow.color || "#eab308";

  if (size === 0 && blur === 0) {
    return isText
      ? { WebkitTextStroke: "0px transparent", paintOrder: "normal", textShadow: "none" }
      : {};
  }

  const alpha = Math.max(0, Math.min(1, transparency / 100));
  let r = 234, g = 179, b = 8;
  if (typeof color === "string") {
    if (color.startsWith("#")) {
      let hex = color.slice(1);
      if (hex.length === 3) hex = hex.split("").map((c) => c + c).join("");
      r = parseInt(hex.substring(0, 2), 16) || 0;
      g = parseInt(hex.substring(2, 4), 16) || 0;
      b = parseInt(hex.substring(4, 6), 16) || 0;
    } else if (color.startsWith("rgb")) {
      const match = color.match(/\d+/g);
      if (match && match.length >= 3) {
        r = parseInt(match[0]) || 0;
        g = parseInt(match[1]) || 0;
        b = parseInt(match[2]) || 0;
      }
    }
  }
  const rgba = `rgba(${r}, ${g}, ${b}, ${alpha.toFixed(2)})`;

  // ── TEXT SHADOW & OUTLINE RENDERING ──
  if (isText) {
    // When blur === 0: Solid, crisp outline hugging the letters (Sticker / Die-cut outline)
    if (blur === 0 && size > 0) {
      // Scale stroke width smoothly from 1px to 8px max based on size slider (0-100)
      const strokeWidth = Math.max(1, Math.min(8, Math.round((size / 100) * 7 + 1)));
      return {
        WebkitTextStroke: `${strokeWidth * 2}px ${rgba}`,
        WebkitTextFillColor: textFillColor || "inherit",
        paintOrder: "stroke fill",
        textShadow: "none"
      };
    }

    // When blur > 0: Smooth, radiant ambient glow & subtle drop elevation
    const glowRadius = Math.max(1, Math.round((size / 100) * 8 + (blur / 100) * 14));
    const dropOffset = Math.round((size / 100) * 4);
    return {
      textShadow: `0px 0px ${glowRadius}px ${rgba}, 0px ${dropOffset}px ${Math.round(glowRadius * 1.2)}px ${rgba}`,
      WebkitTextStroke: "0px transparent",
      paintOrder: "normal"
    };
  }

  // ── NON-TEXT ELEMENTS (IMAGES, STICKERS, VECTORS, CARDS) ──
  if (blur === 0 && size > 0) {
    // Non-directional centered outline glow (zero displacement)
    const outlineRad = Math.max(1, Math.min(6, Math.round((size / 100) * 5 + 1)));
    const filter = `drop-shadow(0px 0px 1px ${rgba}) drop-shadow(0px 0px ${outlineRad}px ${rgba})`;
    return {
      filter,
      WebkitFilter: filter
    };
  }

  // Smooth drop-shadow with soft blur
  const offset = Math.round((size / 100) * 6);
  const blurRad = Math.max(1, Math.round((blur / 100) * 14));
  const filter = `drop-shadow(0px ${offset}px ${blurRad}px ${rgba}) drop-shadow(0px 0px ${Math.round(blurRad * 0.7)}px ${rgba})`;
  return {
    filter,
    WebkitFilter: filter
  };
};

export default function CanvaEditor({ onBack, initialTemplate }) {
  const effectiveTemplate = initialTemplate || DEFAULT_CANVA_TEMPLATE;
  const [aspectRatio, setAspectRatio] = useState(effectiveTemplate?.aspectRatio || "3:4");
  const [customCanvasSize, setCustomCanvasSize] = useState(null);
  const defaultSize = getCanvasSize(aspectRatio);
  const canvasWidth = customCanvasSize?.width || defaultSize.width;
  const canvasHeight = customCanvasSize?.height || defaultSize.height;

  const [projectTitle, setProjectTitle] = useState(
    effectiveTemplate?.title || DEFAULT_CANVA_TEMPLATE.title
  );
  const [elements, setElements] = useState(() =>
    createCanvaElements(effectiveTemplate, canvasHeight, canvasWidth).filter((el) => el?.subType !== "workshop-poster")
  );
  const [selectedId, setSelectedId] = useState(null);
  const [canvasBg, setCanvasBg] = useState(effectiveTemplate?.colorScheme?.bg || "#ffffff");

  // Helper to quickly convert canvas background to pure white and all typography to crisp black
  const handleSetWhiteBgBlackText = () => {
    setCanvasBg("#ffffff");
    const updated = elements.map((el) => {
      if (el.type === "text" || el.text !== undefined) {
        return { ...el, color: "#000000" };
      }
      return el;
    });
    updateElementsWithHistory(updated);
  };

  // Custom Artboard resize helper (e.g. Compact 440×587, Medium 470×627, Standard 500×667)
  const handleCustomCanvasResize = (newW, newH) => {
    const oldW = canvasWidth;
    const oldH = canvasHeight;
    setCustomCanvasSize({ width: newW, height: newH });
    if (elements.length > 0) {
      const hScale = newW / oldW;
      const vScale = newH / oldH;
      const updated = elements.map((el) => {
        let nx = Math.round(el.x * hScale);
        let ny = Math.round(el.y * vScale);
        let nw = el.width ? Math.round(el.width * hScale) : el.width;
        let nh = el.height ? Math.round(el.height * vScale) : el.height;
        let nfs = el.fontSize ? Math.max(8, Math.round(el.fontSize * Math.min(hScale, vScale))) : el.fontSize;
        if (nw && nx + nw > newW - 4) {
          nx = Math.max(4, newW - nw - 4);
        }
        if (nh && ny + nh > newH - 4) {
          ny = Math.max(4, newH - nh - 4);
        }
        return {
          ...el,
          x: Math.max(0, nx),
          y: Math.max(0, ny),
          ...(nw !== undefined ? { width: nw } : {}),
          ...(nh !== undefined ? { height: nh } : {}),
          ...(nfs !== undefined ? { fontSize: nfs } : {}),
        };
      });
      updateElementsWithHistory(updated);
    }
  };

  // Dynamic responsive scaling on aspect ratio change (e.g., 3:4 -> 1:1, 16:9, 4:3, etc.)
  // Adjusts element horizontal and vertical positions and sizes proportionally
  const handleAspectRatioChange = (newRatioId) => {
    setCustomCanvasSize(null);
    const oldSize = { width: canvasWidth, height: canvasHeight };
    const newSize = getCanvasSize(newRatioId);
    setAspectRatio(newRatioId);

    if (elements.length > 0) {
      const hScale = newSize.width / oldSize.width;
      const vScale = newSize.height / oldSize.height;

      const updated = elements.map((el) => {
        let newX = Math.round(el.x * hScale);
        let newY = Math.round(el.y * vScale);
        let newW = el.width;
        let newH = el.height;
        let newFs = el.fontSize;

        // Scale widths for full-bleed / backdrop elements
        if (el.width >= oldSize.width - 25) {
          newW = newSize.width;
          newX = 0;
        } else if (hScale !== 1) {
          newW = Math.max(20, Math.round(el.width * Math.min(1.35, Math.max(0.7, hScale))));
        }

        // Scale heights for full-bleed elements
        if (el.height >= oldSize.height - 25) {
          newH = newSize.height;
          newY = 0;
        } else if (vScale !== 1) {
          newH = Math.max(16, Math.round(el.height * Math.min(1.3, Math.max(0.7, vScale))));
        }

        // Proportional typography adjustments
        if (el.fontSize) {
          const fontFactor = Math.min(hScale, vScale);
          if (fontFactor < 0.95) {
            newFs = Math.max(10, Math.round(el.fontSize * Math.max(0.8, fontFactor)));
          } else if (fontFactor > 1.05) {
            newFs = Math.round(el.fontSize * Math.min(1.2, fontFactor));
          }
        }

        // Clamp inside artboard boundaries with safe margin
        if (newX + newW > newSize.width - 6) {
          newX = Math.max(6, newSize.width - newW - 6);
        }
        if (newY + newH > newSize.height - 6) {
          newY = Math.max(6, newSize.height - newH - 6);
        }

        return {
          ...el,
          x: Math.max(0, newX),
          y: Math.max(0, newY),
          width: newW,
          height: newH,
          ...(newFs ? { fontSize: newFs } : {})
        };
      });

      updateElementsWithHistory(updated);
    }
  };

  // Ensure editor elements dynamically synchronize with the selected flyer template and its AI edited values
  useEffect(() => {
    if (initialTemplate) {
      setProjectTitle(initialTemplate.title || "Flyer Design");
      const targetRatio = initialTemplate.aspectRatio || "3:4";
      setAspectRatio(targetRatio);
      const targetSize = getCanvasSize(targetRatio);
      const newEls = createCanvaElements(initialTemplate, targetSize.height, targetSize.width).filter((el) => el?.subType !== "workshop-poster");
      setElements(newEls);
      setHistory([newEls]);
      setHistoryIndex(0);
      setSelectedId(null);
      if (initialTemplate.colorScheme?.primary) {
        setActivePresetColor(initialTemplate.colorScheme.primary);
      }
      setCanvasBg(initialTemplate.colorScheme?.bg || "#ffffff");
    }
  }, [initialTemplate]);

  const [activeTab, setActiveTab] = useState("elements"); // "elements" | "text" | "uploads" | "festivals" | "colors" | "layers" | "shadows" | "social"
  const [elementSearchQuery, setElementSearchQuery] = useState("");
  const [elementCategoryFilter, setElementCategoryFilter] = useState("all");
  const [festivalViewMode, setFestivalViewMode] = useState("cards"); // "cards" | "grid"
  const [festivalCategoryFilter, setFestivalCategoryFilter] = useState("all");
  const [festivalSearchQuery, setFestivalSearchQuery] = useState("");
  const [socialBuilderPlatforms, setSocialBuilderPlatforms] = useState(["instagram", "facebook", "twitter", "youtube"]);
  const [socialBuilderHandle, setSocialBuilderHandle] = useState("@yourbrand");
  const [socialBuilderVariant, setSocialBuilderVariant] = useState("brand");
  const [socialBuilderShape, setSocialBuilderShape] = useState("circle");
  const [socialBuilderShowHandle, setSocialBuilderShowHandle] = useState(true);
  const [drawerOpen, setDrawerOpen] = useState(() => {
    if (typeof window !== "undefined" && window.innerWidth < 768) {
      return false;
    }
    return true;
  });
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [drawerWidth, setDrawerWidth] = useState(300);
  const [isResizingDrawer, setIsResizingDrawer] = useState(false);
  const [inspectorCollapsed, setInspectorCollapsed] = useState(false);
  const [mobileInspectorOpen, setMobileInspectorOpen] = useState(false);
  const [zoom, setZoom] = useState(() => {
    if (typeof window !== "undefined") {
      const availW = window.innerWidth < 768 ? window.innerWidth - 32 : window.innerWidth - 480;
      const availH = window.innerHeight - 170;
      const scaleW = availW / 500;
      const scaleH = availH / 667;
      return Math.min(1.0, Math.max(0.45, Math.round(Math.min(scaleW, scaleH) * 90) / 100));
    }
    return 0.75;
  });
  const [qrModalOpen, setQrModalOpen] = useState(false);
  const [savedStatus, setSavedStatus] = useState("All changes saved");
  const [activePresetColor, setActivePresetColor] = useState(effectiveTemplate?.colorScheme?.primary || "#000000");

  // Master toggle: collapses or expands BOTH left sidebar and right properties inspector simultaneously
  const handleToggleBothSidebars = useCallback(() => {
    // If either side is open, collapse both together. If both are collapsed, expand both together.
    const shouldCollapse = !sidebarCollapsed || !inspectorCollapsed;
    setSidebarCollapsed(shouldCollapse);
    setInspectorCollapsed(shouldCollapse);
    if (shouldCollapse) {
      setDrawerOpen(false);
    }
  }, [sidebarCollapsed, inspectorCollapsed]);

  // Keyboard shortcut Ctrl+\ or Cmd+\ to toggle both sidebars collapse (Figma/Canva convention)
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "\\") {
        e.preventDefault();
        handleToggleBothSidebars();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleToggleBothSidebars]);

  // Draggable responsive drawer resize handler (240px to 480px)
  const handleDrawerResizeMouseDown = (e) => {
    e.preventDefault();
    setIsResizingDrawer(true);
    const startX = e.clientX;
    const startWidth = drawerWidth;

    const handleMouseMove = (moveEvent) => {
      const delta = moveEvent.clientX - startX;
      const nextWidth = Math.max(240, Math.min(480, startWidth + delta));
      setDrawerWidth(nextWidth);
    };

    const handleMouseUp = () => {
      setIsResizingDrawer(false);
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
    };

    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseup", handleMouseUp);
  };

  // Toggle drawer or switch tab
  const handleTabClick = (tabId) => {
    if (tabId === "qrcode") {
      setQrModalOpen(true);
      return;
    }
    if (sidebarCollapsed) {
      setSidebarCollapsed(false);
    }
    if (activeTab === tabId && drawerOpen) {
      setDrawerOpen(false);
    } else {
      setActiveTab(tabId);
      setDrawerOpen(true);
    }
  };

  // Notification toast for non-modifiable SVG elements
  const [svgNotification, setSvgNotification] = useState(null);
  const svgNotificationTimerRef = useRef(null);

  const notifySvgCannotModify = () => {
    if (svgNotificationTimerRef.current) {
      clearTimeout(svgNotificationTimerRef.current);
    }
    setSvgNotification("cannot modify the svg ");
    svgNotificationTimerRef.current = setTimeout(() => {
      setSvgNotification(null);
    }, 2500);
  };

  const isSvgWithoutTextInput = (el) => {
    if (!el) return false;
    // Specifically the marked Festive SVGs & Motifs (which do not have customizable text elements)
    return Boolean(el.subType && el.subType.startsWith("festival-"));
  };

  // Canva "Shadows" Effect panel state matching user reference
  const [shadowDraft, setShadowDraft] = useState({
    enabled: true,
    size: 8,
    transparency: 100,
    blur: 0,
    color: "#eab308"
  });
  const [initialShadowBeforeEdit, setInitialShadowBeforeEdit] = useState(null);

  const handleOpenShadows = () => {
    if (!selectedElement) return;
    const existing = selectedElement.shadow || {
      enabled: true,
      size: 8,
      transparency: 100,
      blur: 0,
      color: "#eab308"
    };
    setShadowDraft({ ...existing, enabled: true });
    setInitialShadowBeforeEdit(selectedElement.shadow || null);
    setActiveTab("shadows");
    setDrawerOpen(true);
  };

  // Keep shadowDraft in sync if user selects a different element while shadows tab is open
  useEffect(() => {
    if (selectedElement && activeTab === "shadows") {
      const existing = selectedElement.shadow || {
        enabled: true,
        size: 8,
        transparency: 100,
        blur: 0,
        color: "#eab308"
      };
      setShadowDraft({ ...existing, enabled: true });
      setInitialShadowBeforeEdit(selectedElement.shadow || null);
    }
  }, [selectedId, activeTab]);

  const handleShadowChange = (patch) => {
    const nextDraft = { ...shadowDraft, ...patch, enabled: true };
    setShadowDraft(nextDraft);
    if (selectedId) {
      setElements((prev) =>
        prev.map((el) => (el.id === selectedId ? { ...el, shadow: nextDraft } : el))
      );
    }
  };

  const handleResetShadow = () => {
    const resetDraft = {
      enabled: false,
      size: 0,
      transparency: 100,
      blur: 0,
      color: "#eab308"
    };
    setShadowDraft(resetDraft);
    if (selectedId) {
      setElements((prev) =>
        prev.map((el) => (el.id === selectedId ? { ...el, shadow: null } : el))
      );
    }
  };

  const handleCancelShadow = () => {
    if (selectedId) {
      setElements((prev) =>
        prev.map((el) => (el.id === selectedId ? { ...el, shadow: initialShadowBeforeEdit } : el))
      );
    }
    setActiveTab("elements");
  };

  const handleApplyShadow = () => {
    if (selectedId) {
      const next = elements.map((el) =>
        el.id === selectedId ? { ...el, shadow: { ...shadowDraft, enabled: true } } : el
      );
      updateElementsWithHistory(next);
    }
    setSavedStatus("Shadow applied");
    setTimeout(() => setSavedStatus("All changes saved"), 1000);
    setActiveTab("elements");
  };

  // Persistent user uploaded logos in Canva (stored in MongoDB /api/uploads instead of localStorage)
  const [uploadedLogos, setUploadedLogos] = useState([]);

  useEffect(() => {
    if (!getStoredAccessToken()) return;
    apiGet("/api/uploads?limit=20")
      .then((res) => {
        if (res?.success && Array.isArray(res.uploads)) {
          setUploadedLogos(
            res.uploads.map((u) => ({
              id: u._id || u.id,
              url: u.url,
              name: u.originalName || "Brand Logo",
              createdAt: u.createdAt,
            }))
          );
        }
      })
      .catch(() => {});
  }, []);

  const saveUploadedLogo = (logoDataUrl, fileName = "Brand Logo") => {
    const item = {
      id: `up-${Date.now()}`,
      url: logoDataUrl,
      name: fileName,
      createdAt: new Date().toISOString()
    };
    const next = [item, ...uploadedLogos.filter((l) => l.url !== logoDataUrl)].slice(0, 20);
    setUploadedLogos(next);
    if (getStoredAccessToken()) {
      apiPost("/api/uploads/base64", { image: logoDataUrl, name: fileName })
        .then((res) => {
          if (res?.upload?.url) {
            setUploadedLogos((prev) =>
              prev.map((l) => (l.id === item.id ? { ...l, id: res.upload._id || item.id, url: res.upload.url } : l))
            );
          }
        })
        .catch(() => {});
    }
    return item;
  };

  const removeUploadedLogo = (id) => {
    const next = uploadedLogos.filter((l) => l.id !== id);
    setUploadedLogos(next);
    if (getStoredAccessToken()) {
      apiDelete(`/api/uploads/${encodeURIComponent(id)}`).catch(() => {});
    }
  };

  // Undo / Redo history
  const [history, setHistory] = useState(() => [createCanvaElements(initialTemplate, canvasHeight, canvasWidth)]);
  const [historyIndex, setHistoryIndex] = useState(0);

  // Dragging & Resizing state
  const [draggingId, setDraggingId] = useState(null);
  const dragOffsetRef = useRef({ x: 0, y: 0 });
  const justDraggedRef = useRef(false);
  const canvasRef = useRef(null);

  const handleLayerActionRef = useRef(null);

  // Keyboard arrow keys nudge selected element freely, brackets reorder layers
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (!selectedId) return;
      const activeTag = document.activeElement?.tagName;
      if (["INPUT", "TEXTAREA", "SELECT"].includes(activeTag) || document.activeElement?.getAttribute("contenteditable") === "true") {
        return;
      }

      // Layer shortcuts: ] for forward, [ for backward, Shift+] for front, Shift+[ for back
      if ((e.key === "]" || e.key === "}") && e.shiftKey) {
        e.preventDefault();
        handleLayerActionRef.current?.(selectedId, "front");
        return;
      }
      if ((e.key === "[" || e.key === "{") && e.shiftKey) {
        e.preventDefault();
        handleLayerActionRef.current?.(selectedId, "back");
        return;
      }
      if (e.key === "]") {
        e.preventDefault();
        handleLayerActionRef.current?.(selectedId, "forward");
        return;
      }
      if (e.key === "[") {
        e.preventDefault();
        handleLayerActionRef.current?.(selectedId, "backward");
        return;
      }

      const step = e.shiftKey ? 10 : 1;
      let dx = 0;
      let dy = 0;

      if (e.key === "ArrowLeft") dx = -step;
      else if (e.key === "ArrowRight") dx = step;
      else if (e.key === "ArrowUp") dy = -step;
      else if (e.key === "ArrowDown") dy = step;
      else return;

      e.preventDefault();
      setElements((prev) => {
        const next = prev.map((item) =>
          item.id === selectedId
            ? { ...item, x: Math.round(item.x + dx), y: Math.round(item.y + dy) }
            : item
        );
        return next;
      });
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selectedId]);

  const [resizingId, setResizingId] = useState(null);
  const [resizeHudInfo, setResizeHudInfo] = useState(null);
  const [topBarResizeOpen, setTopBarResizeOpen] = useState(false);
  const [activeResizePopoverId, setActiveResizePopoverId] = useState(null);
  const [activeLayerPopoverId, setActiveLayerPopoverId] = useState(null);
  const [topLayerMenuOpen, setTopLayerMenuOpen] = useState(false);
  const [addLayerMenuOpen, setAddLayerMenuOpen] = useState(false);

  const selectedElement = elements.find((el) => el.id === selectedId) || null;

  // Push state to undo stack
  const updateElementsWithHistory = (newElements) => {
    setElements(newElements);
    setHistory((prev) => [...prev.slice(0, historyIndex + 1), newElements]);
    setHistoryIndex((prev) => prev + 1);
    setSavedStatus("Saving...");
    setTimeout(() => setSavedStatus("All changes saved"), 500);
  };

  const handleUndo = () => {
    if (historyIndex > 0) {
      setHistoryIndex((prev) => prev - 1);
      setElements(history[historyIndex - 1]);
    }
  };

  const handleRedo = () => {
    if (historyIndex < history.length - 1) {
      setHistoryIndex((prev) => prev + 1);
      setElements(history[historyIndex + 1]);
    }
  };

  // Add or replace logo element on canvas (prevents duplicate logos)
  const handleAddLogoToCanvas = (logoUrl, logoName = "Brand Logo") => {
    const resolvedUrl = logoUrl || SAMPLE_BRAND_LOGOS[0]?.url || SAMPLE_BRAND_LOGOS[0]?.src || SAMPLE_BRAND_LOGOS[0]?.svg;
    
    // Check if a logo element already exists on canvas, or if a logo/image element is currently selected
    const existingLogo = elements.find((el) => el.type === "logo") || elements.find((el) => selectedId && el.id === selectedId && el.type === "image");

    if (existingLogo) {
      const targetId = existingLogo.id;
      // In-place replace, and purge any other duplicate logos
      const updated = elements
        .filter((el) => (el.type !== "logo" && el.id !== targetId) || el.id === targetId)
        .map((el) =>
          el.id === targetId
            ? {
                ...el,
                type: "logo",
                name: logoName,
                src: resolvedUrl,
              }
            : el
        );
      updateElementsWithHistory(updated);
      setSelectedId(targetId);
      setSavedStatus("Logo updated");
      return;
    }

    const newId = `el-logo-${Date.now()}`;
    const newEl = {
      id: newId,
      type: "logo",
      name: logoName,
      src: resolvedUrl,
      x: 175,
      y: 70,
      width: 150,
      height: 80,
      zIndex: 25,
      opacity: 1,
      borderRadius: 8,
    };
    // Ensure no duplicate logo remains
    const cleanElements = elements.filter((el) => el.type !== "logo");
    updateElementsWithHistory([...cleanElements, newEl]);
    setSelectedId(newId);
  };

  // Add customized QR Code element to the canvas artboard
  const handleAddQrToCanvas = (qrConfig) => {
    const newId = `el-qr-${Date.now()}`;
    const newEl = {
      id: newId,
      type: "qr-code",
      name: "Custom QR Code",
      text: qrConfig.text,
      qrConfig: { ...qrConfig },
      fill: qrConfig.fg,
      accent: qrConfig.fg2,
      bg: qrConfig.bg,
      gradient: qrConfig.gradient,
      transparentBg: qrConfig.transparentBg,
      pattern: qrConfig.pattern,
      eyeShape: qrConfig.eyeShape,
      centerIcon: qrConfig.centerIcon,
      x: 185,
      y: 430,
      width: 130,
      height: 130,
      zIndex: 35,
      opacity: 1,
      borderRadius: 12,
    };
    updateElementsWithHistory([...elements, newEl]);
    setSelectedId(newId);
    setSavedStatus("QR Code added to flyer");
    setTimeout(() => setSavedStatus("All changes saved"), 1500);
  };

  // Apply festival theme colors & styling to existing flyer
  const handleApplyCanvaFestivalTheme = (fest, colorVariant = null) => {
    const primary = colorVariant?.primary || fest.canvaTheme.primary || "#f59e0b";
    const secondary = colorVariant?.secondary || fest.canvaTheme.secondary || "#ea580c";
    const accent = colorVariant?.accent || fest.canvaTheme.accent || "#fbbf24";
    const bg = colorVariant?.bg || fest.canvaTheme.bg || "#ffffff";

    setCanvasBg(bg);
    setActivePresetColor(primary);

    const festVectorMap = {
      diwali: { primary: "festival-diya", secondary: "festival-rangoli" },
      holi: { primary: "festival-holi", secondary: "festival-pichkari" },
      eid: { primary: "festival-eid", secondary: "festival-mosque" },
      navratri: { primary: "festival-dandiya", secondary: "festival-garland" },
      pongal: { primary: "festival-kalash", secondary: "festival-rangoli" },
      tiranga: { primary: "festival-badge", secondary: "festival-fireworks" },
      christmas: { primary: "festival-christmas", secondary: "festival-jingle-bells" },
      halloween: { primary: "festival-pumpkin", secondary: "festival-badge" },
      "lunar-new-year": { primary: "festival-kandil", secondary: "festival-fireworks" },
      "mardi-gras": { primary: "festival-badge", secondary: "festival-fireworks" },
      "st-patricks": { primary: "festival-badge", secondary: "festival-sparkler" },
      "new-years-eve": { primary: "festival-champagne", secondary: "festival-fireworks" },
    };

    const vectorConfig = festVectorMap[fest.id] || {
      primary: fest.canvaTheme.festiveSvg || "festival-diya",
      secondary: fest.canvaTheme.secondarySvg || "festival-badge",
    };

    const isDark = colorVariant?.isDark !== undefined
      ? colorVariant.isDark
      : bg !== "#ffffff" && bg !== "#faf5ff" && bg !== "#f0fdf4";
    const textMain = isDark ? "#ffffff" : "#0f172a";

    const updated = elements.map((el) => {
      let next = { ...el };
      if (el.id === "el-headline" || el.id === "el-title" || el.id === "el-fest-headline" || (el.type === "text" && el.fontSize >= 24)) {
        next.color = textMain;
      }
      if (el.id === "el-fest-date") {
        next.color = primary;
      }
      if (el.name?.toLowerCase().includes("pill") || el.name?.toLowerCase().includes("badge") || el.bg || el.id === "el-fest-top-badge" || el.id === "el-fest-cta") {
        next.bg = primary;
        next.color = "#ffffff";
      }
      if (el.id === "el-fest-card" || el.name?.toLowerCase().includes("accent card")) {
        next.borderColor = primary;
        if (next.fill && next.fill !== "transparent") next.fill = primary;
      }
      if (el.id === "el-fest-motif") {
        next.subType = colorVariant?.svg || vectorConfig.primary;
        next.fill = primary;
        next.accent = secondary || "#ea580c";
      }
      if (el.id === "el-fest-wishing") {
        next.text = fest.canvaTheme.customerGreeting || `Wishing all our valued customers and families a blissful ${fest.name}! ✨`;
      }
      if (el.fill && !el.subType?.startsWith("template-")) {
        next.fill = primary;
      }
      if (el.borderColor && (el.type === "shape-box" || el.type === "shape-circle")) {
        next.borderColor = primary;
      }
      return next;
    });

    const hasBadge = updated.some((el) => el.name?.toLowerCase().includes("badge"));
    if (!hasBadge) {
      updated.push({
        id: `el-fest-badge-${Date.now()}`,
        type: "text",
        name: `${fest.name} Badge`,
        text: fest.canvaTheme.badge || `★ ${fest.name.toUpperCase()} SPECIAL`,
        fontSize: 11,
        fontWeight: "800",
        color: "#ffffff",
        bg: primary,
        width: 180,
        height: 28,
        borderRadius: 20,
        x: 160,
        y: 35,
        textAlign: "center",
        zIndex: 20
      });
    }

    updateElementsWithHistory(updated);
  };

  // Load a complete festive flyer design for the chosen festival
  const handleLoadFestivalFlyer = (fest, colorVariant = null) => {
    const variantLabel = colorVariant?.name ? ` (${colorVariant.name})` : "";
    setProjectTitle(`${fest.name}${variantLabel} Celebration Flyer`);

    const primary = colorVariant?.primary || fest.canvaTheme.primary || "#f59e0b";
    const secondary = colorVariant?.secondary || fest.canvaTheme.secondary || "#ea580c";
    const accent = colorVariant?.accent || fest.canvaTheme.accent || "#fbbf24";
    const bg = colorVariant?.bg || fest.canvaTheme.bg || "#ffffff";
    const isDark = colorVariant?.isDark !== undefined
      ? colorVariant.isDark
      : bg !== "#ffffff" && bg !== "#faf5ff" && bg !== "#f0fdf4";

    setCanvasBg(bg);
    setActivePresetColor(primary);

    const textMain = isDark ? "#ffffff" : "#0f172a";
    const textSub = isDark ? "#cbd5e1" : "#475569";

    const festVectorMap = {
      diwali: { primary: "festival-diya", secondary: "festival-swastik", left: "festival-swastik", right: "festival-puja-bell", extra: "festival-agarbatti" },
      holi: { primary: "festival-holi", secondary: "festival-pichkari" },
      eid: { primary: "festival-eid", secondary: "festival-mosque" },
      navratri: { primary: "festival-dandiya", secondary: "festival-garland" },
      pongal: { primary: "festival-kalash", secondary: "festival-rangoli" },
      tiranga: { primary: "festival-badge", secondary: "festival-fireworks" },
      christmas: { primary: "festival-christmas", secondary: "festival-jingle-bells" },
      halloween: { primary: "festival-pumpkin", secondary: "festival-badge" },
      "lunar-new-year": { primary: "festival-kandil", secondary: "festival-fireworks" },
      "mardi-gras": { primary: "festival-badge", secondary: "festival-fireworks" },
      "st-patricks": { primary: "festival-badge", secondary: "festival-sparkler" },
      "new-years-eve": { primary: "festival-champagne", secondary: "festival-fireworks" },
    };

    const vectorConfig = festVectorMap[fest.id] || {
      primary: fest.canvaTheme.festiveSvg || "festival-diya",
      secondary: fest.canvaTheme.secondarySvg || "festival-badge",
    };

    const leftSvg = vectorConfig.left || vectorConfig.secondary;
    const rightSvg = vectorConfig.right || (vectorConfig.secondary === "festival-rangoli" ? "festival-diya" : vectorConfig.secondary);

    const greetingHeadline = fest.canvaTheme.greetingHeadline || `HAPPY ${fest.name.toUpperCase()}`;
    const customerGreeting = fest.canvaTheme.customerGreeting || `Wishing all our valued customers and families a joyous, prosperous, and blissful ${fest.name}! ✨`;
    const festBadge = fest.canvaTheme.badge || `★ ${greetingHeadline} 2026`;
    const festOffer = fest.canvaTheme.offer || "✨ EXCLUSIVE FESTIVE OFFER: UP TO 40% OFF FOR OUR VALUED CUSTOMERS ✨";

    const festEls = [
      // 1. Top Announcement Pill Badge
      {
        id: "el-fest-top-badge",
        type: "text",
        name: "Festive Announcement Pill",
        text: festBadge,
        x: 130,
        y: 26,
        width: 240,
        height: 30,
        fontSize: 11,
        fontWeight: "900",
        color: "#ffffff",
        bg: primary,
        borderRadius: 15,
        textAlign: "center",
        lineHeight: 2.3,
        zIndex: 15
      },
      // 2. Main Central Festival SVG Motif
      {
        id: "el-fest-motif",
        type: "vector-graphic",
        subType: colorVariant?.svg || vectorConfig.primary,
        name: `${fest.name} ${colorVariant?.svgName || ""} Primary SVG Motif`,
        fill: primary,
        accent: secondary,
        x: 205,
        y: 66,
        width: 90,
        height: 80,
        zIndex: 12,
        opacity: 1
      },
      // 3. Left Secondary Festive SVG Motif (e.g. Auspicious Swastik)
      {
        id: "el-fest-motif-left",
        type: "vector-graphic",
        subType: leftSvg,
        name: `${fest.name} Left Accent SVG`,
        fill: fest.id === "diwali" ? "#C2185B" : primary,
        accent: accent,
        x: 35,
        y: 64,
        width: 65,
        height: 65,
        zIndex: 8,
        opacity: 0.95
      },
      // 4. Right Secondary Festive SVG Motif (e.g. Diwali Brass Bell)
      {
        id: "el-fest-motif-right",
        type: "vector-graphic",
        subType: rightSvg,
        name: `${fest.name} Right Accent SVG`,
        fill: fest.id === "diwali" ? "#F57F17" : secondary,
        accent: accent,
        x: 400,
        y: 64,
        width: 65,
        height: 65,
        zIndex: 8,
        opacity: 0.95
      },
      // 4b. Optional Third Festive Accent (e.g. Diwali Agarbatti Incense)
      ...(vectorConfig.extra ? [{
        id: "el-fest-motif-extra",
        type: "vector-graphic",
        subType: vectorConfig.extra,
        name: `${fest.name} Incense SVG`,
        fill: "#6D4C41",
        accent: "#FF5722",
        x: 405,
        y: 335,
        width: 62,
        height: 62,
        zIndex: 15,
        opacity: 0.95
      }] : []),
      // 5. Grand Festival Name Headline (HAPPY DIWALI, EID MUBARAK, etc.)
      {
        id: "el-fest-headline",
        type: "text",
        name: "Festive Main Headline",
        text: greetingHeadline,
        x: 25,
        y: 154,
        width: 450,
        height: 52,
        fontSize: 32,
        fontWeight: "900",
        fontFamily: "'Playfair Display', 'Permanent Marker', sans-serif",
        color: primary,
        lineHeight: 1.15,
        textAlign: "center",
        zIndex: 14
      },
      // 6. Text Box Wishing the Customers (as explicitly requested)
      {
        id: "el-fest-wishing",
        type: "text",
        name: "Customer Wishing Greeting Box",
        text: customerGreeting,
        x: 35,
        y: 214,
        width: 430,
        height: 68,
        fontSize: 12.5,
        fontWeight: "600",
        fontFamily: "Inter, sans-serif",
        color: isDark ? "#fef3c7" : "#334155",
        lineHeight: 1.45,
        textAlign: "center",
        zIndex: 14
      },
      // 7. Event / Celebration Gala Title
      {
        id: "el-fest-event-title",
        type: "text",
        name: "Festive Gala Title",
        text: fest.canvaTheme.headline || `${fest.name.toUpperCase()} CELEBRATION`,
        x: 35,
        y: 290,
        width: 430,
        height: 38,
        fontSize: 16,
        fontWeight: "800",
        fontFamily: "Inter, sans-serif",
        color: accent,
        letterSpacing: 0.5,
        textAlign: "center",
        zIndex: 12
      },
      // 8. Event Subheadline description
      {
        id: "el-fest-subheadline",
        type: "text",
        name: "Festive Subheadline",
        text: fest.canvaTheme.subheadline || "Celebrate with joyous music, delicious feasts & memorable family moments.",
        x: 45,
        y: 332,
        width: 410,
        height: 48,
        fontSize: 11,
        fontWeight: "400",
        fontFamily: "Inter, sans-serif",
        color: textSub,
        lineHeight: 1.4,
        textAlign: "center",
        zIndex: 10
      },
      // 9. Festive Accent Card with border
      {
        id: "el-fest-card",
        type: "shape-box",
        name: "Celebration Accent Card",
        fill: secondary,
        fillOpacity: 0.12,
        borderColor: primary,
        borderWidth: 2,
        borderStyle: "dashed",
        borderRadius: 16,
        x: 35,
        y: 390,
        width: 430,
        height: 108,
        zIndex: 5
      },
      // 10. Event Schedule inside card
      {
        id: "el-fest-date",
        type: "text",
        name: "Event Schedule & Time",
        text: `🗓 ${fest.canvaTheme.quote || "FESTIVE SPECIAL · ALL DAY CELEBRATIONS"}`,
        x: 50,
        y: 406,
        width: 400,
        height: 28,
        fontSize: 13,
        fontWeight: "800",
        fontFamily: "Inter, sans-serif",
        color: primary,
        textAlign: "center",
        zIndex: 10
      },
      // 11. Special Customer Offer inside card
      {
        id: "el-fest-offer",
        type: "text",
        name: "Special Customer Festive Offer",
        text: festOffer,
        x: 45,
        y: 442,
        width: 410,
        height: 38,
        fontSize: 11.5,
        fontWeight: "700",
        fontFamily: "Inter, sans-serif",
        color: textMain,
        textAlign: "center",
        zIndex: 10
      },
      // 12. CTA Button
      {
        id: "el-fest-cta",
        type: "text",
        name: "Festive Action Button",
        text: "CLAIM FESTIVE OFFER →",
        x: 135,
        y: 516,
        width: 230,
        height: 42,
        fontSize: 12,
        fontWeight: "900",
        color: "#ffffff",
        bg: primary,
        borderRadius: 21,
        textAlign: "center",
        lineHeight: 2.6,
        zIndex: 10
      },
      // 13. Contact & footer
      {
        id: "el-fest-contact",
        type: "text",
        name: "Contact & Location",
        text: "📍 Grand Festive Pavilion, City Center · 📞 +91 98765 43210 · 🌐 www.yourbusiness.com",
        x: 35,
        y: 574,
        width: 430,
        height: 35,
        fontSize: 10,
        fontWeight: "500",
        fontFamily: "Inter, sans-serif",
        color: textSub,
        textAlign: "center",
        zIndex: 10
      }
    ];

    updateElementsWithHistory(festEls);
    setSelectedId("el-fest-wishing");
  };

  // Update specific property on selected element
  const updateSelected = (key, value) => {
    if (!selectedId) return;
    const next = elements.map((el) => (el.id === selectedId ? { ...el, [key]: value } : el));
    updateElementsWithHistory(next);
  };

  // Update multiple properties on selected element
  const updateSelectedProps = (patch) => {
    if (!selectedId) return;
    const next = elements.map((el) => (el.id === selectedId ? { ...el, ...patch } : el));
    updateElementsWithHistory(next);
  };

  // Update specific property on a specific element by ID (safe against focus shifts and onBlur race conditions)
  const updateElementProperty = (id, key, value) => {
    if (!id) return;
    let hasChanged = false;
    const next = elements.map((el) => {
      if (el.id === id) {
        if (el[key] !== value) {
          hasChanged = true;
          return { ...el, [key]: value };
        }
      }
      return el;
    });
    if (hasChanged) {
      updateElementsWithHistory(next);
    }
  };

  // Duplicate selected element
  const handleDuplicate = () => {
    if (!selectedElement) return;
    const newId = `el-${Date.now()}`;
    const clone = {
      ...selectedElement,
      id: newId,
      name: `${selectedElement.name} (Copy)`,
      x: selectedElement.x + 16,
      y: selectedElement.y + 16,
      zIndex: (selectedElement.zIndex || 10) + 1
    };
    updateElementsWithHistory([...elements, clone]);
    setSelectedId(newId);
  };

  // Delete selected element
  const handleDelete = () => {
    if (!selectedId) return;
    updateElementsWithHistory(elements.filter((el) => el.id !== selectedId));
    setSelectedId(null);
  };

  // Comprehensive Layer Stacking & Management Action Handler
  const handleLayerAction = (id, action) => {
    const targetId = id || selectedId;
    if (!targetId) return;

    const targetEl = elements.find((el) => el.id === targetId);
    if (!targetEl) return;

    let next = [...elements];

    if (action === "front") {
      const maxZ = Math.max(...elements.map((el) => el.zIndex || 10), 10);
      const newZ = maxZ + 2;
      next = next.filter((el) => el.id !== targetId);
      next.push({ ...targetEl, zIndex: newZ });
    } else if (action === "back") {
      const minZ = Math.min(...elements.map((el) => el.zIndex || 10), 10);
      let newZ = Math.max(1, minZ - 2);
      if (minZ <= 1) {
        next = next.map((el) => ({ ...el, zIndex: (el.zIndex || 10) + 2 }));
        newZ = 1;
      }
      next = next.filter((el) => el.id !== targetId);
      next.unshift({ ...targetEl, zIndex: newZ });
    } else if (action === "forward" || action === "up") {
      const currentZ = targetEl.zIndex || 10;
      const higher = elements
        .filter((el) => el.id !== targetId && (el.zIndex || 10) >= currentZ)
        .sort((a, b) => (a.zIndex || 10) - (b.zIndex || 10));

      let targetZ = currentZ + 2;
      if (higher.length > 0) {
        targetZ = (higher[0].zIndex || 10) + 1;
      }

      const idx = next.findIndex((el) => el.id === targetId);
      if (idx !== -1) {
        const [removed] = next.splice(idx, 1);
        const nextIdx = Math.min(next.length, idx + 1);
        next.splice(nextIdx, 0, { ...removed, zIndex: targetZ });
      } else {
        next = next.map((el) => (el.id === targetId ? { ...el, zIndex: targetZ } : el));
      }
    } else if (action === "backward" || action === "down") {
      const currentZ = targetEl.zIndex || 10;
      const lower = elements
        .filter((el) => el.id !== targetId && (el.zIndex || 10) <= currentZ)
        .sort((a, b) => (b.zIndex || 10) - (a.zIndex || 10));

      let targetZ = Math.max(1, currentZ - 2);
      if (lower.length > 0) {
        targetZ = Math.max(1, (lower[0].zIndex || 10) - 1);
      }

      const idx = next.findIndex((el) => el.id === targetId);
      if (idx !== -1) {
        const [removed] = next.splice(idx, 1);
        const prevIdx = Math.max(0, idx - 1);
        next.splice(prevIdx, 0, { ...removed, zIndex: targetZ });
      } else {
        next = next.map((el) => (el.id === targetId ? { ...el, zIndex: targetZ } : el));
      }
    } else if (action === "toggle-lock") {
      next = next.map((el) => (el.id === targetId ? { ...el, locked: !el.locked } : el));
    } else if (action === "toggle-visibility") {
      next = next.map((el) => (el.id === targetId ? { ...el, hidden: !el.hidden } : el));
    } else if (action === "duplicate") {
      const clone = {
        ...targetEl,
        id: `el-${Date.now()}`,
        name: `${targetEl.name || "Element"} (Copy)`,
        x: targetEl.x + 16,
        y: targetEl.y + 16,
        zIndex: (targetEl.zIndex || 10) + 1
      };
      next = [...next, clone];
      setSelectedId(clone.id);
    } else if (action === "delete") {
      next = next.filter((el) => el.id !== targetId);
      if (selectedId === targetId) setSelectedId(null);
    }

    updateElementsWithHistory(next);
  };

  // Keep handleLayerActionRef up-to-date
  handleLayerActionRef.current = handleLayerAction;

  // Reorder Layer: Bring forward or Send backward
  const handleMoveLayer = (direction) => {
    handleLayerAction(selectedId, direction === "up" ? "forward" : "backward");
  };

  // Add a brand new layer onto the canvas (guaranteed to be on top)
  const handleAddNewLayer = (layerType) => {
    if (layerType === "social-links" || layerType === "social") {
      handleAddSocialLinks("icons-bar");
      return;
    }

    const maxZ = Math.max(10, ...elements.map((el) => el.zIndex || 10));
    const newZ = maxZ + 2;
    const newId = `el-${layerType}-${Date.now()}`;

    if (layerType === "text-heading" || layerType === "text") {
      const newEl = {
        id: newId,
        type: "text",
        name: "New Heading Layer",
        text: "HEADLINE TEXT",
        x: 60,
        y: 180,
        width: 320,
        height: 50,
        fontSize: 32,
        fontWeight: "900",
        fontFamily: "'Permanent Marker', 'Impact', sans-serif",
        color: activePresetColor || "#000000",
        zIndex: newZ,
        opacity: 1
      };
      updateElementsWithHistory([...elements, newEl]);
      setSelectedId(newId);
    } else if (layerType === "text-subheading") {
      const newEl = {
        id: newId,
        type: "text",
        name: "Subheading Layer",
        text: "Subtitle or description text goes here",
        x: 60,
        y: 240,
        width: 300,
        height: 35,
        fontSize: 16,
        fontWeight: "600",
        fontFamily: "Inter, sans-serif",
        color: "#334155",
        zIndex: newZ,
        opacity: 1
      };
      updateElementsWithHistory([...elements, newEl]);
      setSelectedId(newId);
    } else if (layerType === "text-badge") {
      const newEl = {
        id: newId,
        type: "text",
        name: "Offer Badge Layer",
        text: "SPECIAL OFFER 50% OFF",
        x: 100,
        y: 200,
        width: 220,
        height: 36,
        fontSize: 12,
        fontWeight: "800",
        color: "#ffffff",
        bg: activePresetColor || "#ef4444",
        borderRadius: 18,
        textAlign: "center",
        lineHeight: 2.6,
        zIndex: newZ,
        opacity: 1
      };
      updateElementsWithHistory([...elements, newEl]);
      setSelectedId(newId);
    } else if (layerType === "shape-box") {
      const newEl = {
        id: newId,
        type: "shape-box",
        name: "Card Container Layer",
        fill: "#ffffff",
        fillOpacity: 0.95,
        borderColor: activePresetColor || "#3b82f6",
        borderWidth: 2,
        borderStyle: "solid",
        borderRadius: 12,
        x: 50,
        y: 200,
        width: 300,
        height: 160,
        zIndex: newZ,
        opacity: 1
      };
      updateElementsWithHistory([...elements, newEl]);
      setSelectedId(newId);
    } else if (layerType === "shape-circle") {
      const newEl = {
        id: newId,
        type: "shape-circle",
        name: "Circle Badge Layer",
        fill: activePresetColor || "#f59e0b",
        fillOpacity: 1,
        borderColor: "#ffffff",
        borderWidth: 3,
        borderStyle: "solid",
        borderRadius: 999,
        x: 120,
        y: 200,
        width: 100,
        height: 100,
        zIndex: newZ,
        opacity: 1
      };
      updateElementsWithHistory([...elements, newEl]);
      setSelectedId(newId);
    } else if (layerType === "sticker") {
      if (FESTIVAL_VECTOR_ITEMS && FESTIVAL_VECTOR_ITEMS.length > 0) {
        handleAddVector(FESTIVAL_VECTOR_ITEMS[0]);
      } else {
        setActiveTab("elements");
        setDrawerOpen(true);
      }
    }
  };

  // Preset scale element (XS 75%, S 90%, M 100%, L 125%, XL 150%, 2X 200%)
  const handlePresetScaleElement = (elementId, targetScale) => {
    const el = elements.find((item) => item.id === elementId);
    if (!el) return;

    const baseW = el.baseWidth || el.width || 120;
    const baseH = el.baseHeight || el.height || 60;
    const baseFs = el.baseFontSize || el.fontSize || 14;

    const newW = Math.max(20, Math.min(canvasWidth + 100, Math.round(baseW * targetScale)));
    const newH = Math.max(15, Math.min(canvasHeight + 100, Math.round(baseH * targetScale)));
    const isText = el.type === "text";
    const newFs = isText ? Math.max(8, Math.min(180, Math.round(baseFs * targetScale))) : undefined;

    const next = elements.map((item) =>
      item.id === elementId
        ? {
            ...item,
            baseWidth: baseW,
            baseHeight: baseH,
            baseFontSize: baseFs,
            width: newW,
            height: newH,
            scaleFactor: targetScale,
            ...(isText ? { fontSize: newFs } : {})
          }
        : item
    );
    updateElementsWithHistory(next);
  };

  // Step resize element by +/- 10%
  const handleStepScaleElement = (elementId, delta) => {
    const el = elements.find((item) => item.id === elementId);
    if (!el) return;

    const currentW = el.width || 120;
    const currentH = el.height || 60;
    const multiplier = Math.max(0.2, 1 + delta);

    const newW = Math.max(20, Math.min(canvasWidth + 100, Math.round(currentW * multiplier)));
    const newH = Math.max(15, Math.min(canvasHeight + 100, Math.round(currentH * multiplier)));
    const isText = el.type === "text";
    const newFs = isText ? Math.max(8, Math.min(180, Math.round((el.fontSize || 14) * multiplier))) : undefined;

    const next = elements.map((item) =>
      item.id === elementId
        ? {
            ...item,
            width: newW,
            height: newH,
            baseWidth: el.baseWidth || currentW,
            baseHeight: el.baseHeight || currentH,
            baseFontSize: el.baseFontSize || el.fontSize || 14,
            ...(isText ? { fontSize: newFs } : {})
          }
        : item
    );
    updateElementsWithHistory(next);
  };

  // Direct dimension update (width/height)
  const handleDirectDimensionChange = (elementId, dimension, val) => {
    const parsed = parseInt(val, 10);
    if (isNaN(parsed) || parsed < 5) return;
    const next = elements.map((item) =>
      item.id === elementId ? { ...item, [dimension]: parsed } : item
    );
    updateElementsWithHistory(next);
  };

  // Interactive Drag-to-Resize on canvas handles (Corners + Edges)
  const handlePointerDownResize = (e, el, direction) => {
    e.stopPropagation();
    e.preventDefault();
    setSelectedId(el.id);

    const targetHandle = e.currentTarget;
    try {
      targetHandle?.setPointerCapture(e.pointerId);
    } catch {}

    const canvasRect = canvasRef.current?.getBoundingClientRect();
    if (!canvasRect) return;

    const startPointerX = (e.clientX - canvasRect.left) / zoom;
    const startPointerY = (e.clientY - canvasRect.top) / zoom;

    const startX = el.x;
    const startY = el.y;
    const startWidth = el.width || 120;
    const startHeight = el.height || 60;
    const startFontSize = el.fontSize || 14;
    const isText = el.type === "text";

    setResizingId(el.id);
    setResizeHudInfo({
      width: startWidth,
      height: startHeight,
      fontSize: isText ? startFontSize : null,
      direction
    });

    let latestList = elements;

    const handlePointerMove = (moveEvt) => {
      const currentPointerX = (moveEvt.clientX - canvasRect.left) / zoom;
      const currentPointerY = (moveEvt.clientY - canvasRect.top) / zoom;

      const deltaX = Math.round(currentPointerX - startPointerX);
      const deltaY = Math.round(currentPointerY - startPointerY);

      let newX = startX;
      let newY = startY;
      let newWidth = startWidth;
      let newHeight = startHeight;

      const MIN_W = 20;
      const MIN_H = 15;

      // Handle horizontal deltas
      if (direction.includes("e")) {
        newWidth = Math.max(MIN_W, startWidth + deltaX);
      } else if (direction.includes("w")) {
        const testWidth = startWidth - deltaX;
        if (testWidth >= MIN_W) {
          newWidth = testWidth;
          newX = startX + deltaX;
        } else {
          newWidth = MIN_W;
          newX = startX + (startWidth - MIN_W);
        }
      }

      // Handle vertical deltas
      if (direction.includes("s")) {
        newHeight = Math.max(MIN_H, startHeight + deltaY);
      } else if (direction.includes("n")) {
        const testHeight = startHeight - deltaY;
        if (testHeight >= MIN_H) {
          newHeight = testHeight;
          newY = startY + deltaY;
        } else {
          newHeight = MIN_H;
          newY = startY + (startHeight - MIN_H);
        }
      }

      // For text elements resized via corners, scale font size proportionally
      let newFontSize = startFontSize;
      if (isText && (direction === "se" || direction === "sw" || direction === "ne" || direction === "nw")) {
        const scaleRatio = newWidth / startWidth;
        newFontSize = Math.max(8, Math.min(180, Math.round(startFontSize * scaleRatio)));
      }

      setResizeHudInfo({
        width: newWidth,
        height: newHeight,
        fontSize: isText ? newFontSize : null,
        direction
      });

      setElements((prev) => {
        const updated = prev.map((item) =>
          item.id === el.id
            ? {
                ...item,
                x: newX,
                y: newY,
                width: newWidth,
                height: newHeight,
                ...(isText ? { fontSize: newFontSize } : {})
              }
            : item
        );
        latestList = updated;
        return updated;
      });
    };

    const handlePointerUp = () => {
      try {
        if (targetHandle?.hasPointerCapture?.(e.pointerId)) {
          targetHandle.releasePointerCapture(e.pointerId);
        }
      } catch {}
      setResizingId(null);
      setResizeHudInfo(null);
      justDraggedRef.current = true;
      setTimeout(() => {
        justDraggedRef.current = false;
      }, 250);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", handlePointerUp);
      window.removeEventListener("pointercancel", handlePointerUp);

      if (latestList !== elements) {
        updateElementsWithHistory(latestList);
      }
    };

    window.addEventListener("pointermove", handlePointerMove);
    window.addEventListener("pointerup", handlePointerUp);
    window.addEventListener("pointercancel", handlePointerUp);
  };

  // Pointer drag handling for elements on canvas — moves freely with zero hold delay and keeps toolkit pinned
  const handlePointerDownElement = (e, el) => {
    // If clicking directly on a button, input, or inside the floating toolbar, do not initiate element drag
    if (e.target.closest("button, input, select, textarea, [data-floating-toolbar='true']")) {
      e.stopPropagation();
      setSelectedId(el.id);
      return;
    }

    e.stopPropagation();
    setSelectedId(el.id);

    // Only allow primary pointer (mouse left button, touch, pen) and not during resize
    if ((e.pointerType === "mouse" && e.button !== 0) || resizingId) return;

    const currentEl = e.currentTarget;
    try {
      currentEl?.setPointerCapture(e.pointerId);
    } catch {}

    const canvasRect = canvasRef.current?.getBoundingClientRect();
    if (!canvasRect) return;

    // Calculate mouse offset relative to element position scaled by zoom
    const mouseX = (e.clientX - canvasRect.left) / zoom;
    const mouseY = (e.clientY - canvasRect.top) / zoom;

    dragOffsetRef.current = {
      offsetX: mouseX - el.x,
      offsetY: mouseY - el.y
    };

    const startClientX = e.clientX;
    const startClientY = e.clientY;
    const dragThreshold = e.pointerType === "touch" ? 8 : 4;
    let hasMoved = false;
    let latestList = elements;

    setDraggingId(el.id);

    const handlePointerMove = (moveEvt) => {
      const dist = Math.hypot(moveEvt.clientX - startClientX, moveEvt.clientY - startClientY);
      if (dist > dragThreshold) {
        hasMoved = true;
        moveEvt.preventDefault(); // Prevent native text selection from interfering with drag
      }

      if (!hasMoved) return;

      const currentMouseX = (moveEvt.clientX - canvasRect.left) / zoom;
      const currentMouseY = (moveEvt.clientY - canvasRect.top) / zoom;

      const newX = Math.round(currentMouseX - dragOffsetRef.current.offsetX);
      const newY = Math.round(currentMouseY - dragOffsetRef.current.offsetY);

      // Move completely freely across and beyond the canvas (outline is purely for visual identification)
      const freeX = newX;
      const freeY = newY;

      setElements((prev) => {
        const next = prev.map((item) => (item.id === el.id ? { ...item, x: freeX, y: freeY } : item));
        latestList = next;
        return next;
      });
    };

    const handlePointerUp = () => {
      try {
        if (currentEl?.hasPointerCapture?.(e.pointerId)) {
          currentEl.releasePointerCapture(e.pointerId);
        }
      } catch {}
      setDraggingId(null);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", handlePointerUp);
      window.removeEventListener("pointercancel", handlePointerUp);

      if (hasMoved) {
        justDraggedRef.current = true;
        setTimeout(() => {
          justDraggedRef.current = false;
        }, 250);

        if (latestList !== elements) {
          updateElementsWithHistory(latestList);
        }
      }
    };

    window.addEventListener("pointermove", handlePointerMove);
    window.addEventListener("pointerup", handlePointerUp);
    window.addEventListener("pointercancel", handlePointerUp);
  };

  // Add new Text element
  const handleAddText = (typePreset = "heading") => {
    const newId = `el-txt-${Date.now()}`;
    let presetProps = {
      text: "Your Headline Here",
      fontSize: 22,
      fontWeight: "800",
      color: "#000000",
      width: 220,
      height: 40
    };

    if (typePreset === "subheading") {
      presetProps = {
        text: "Add a compelling subheading",
        fontSize: 14,
        fontWeight: "600",
        color: "#1e293b",
        width: 200,
        height: 30
      };
    } else if (typePreset === "body") {
      presetProps = {
        text: "Write your detailed description or marketing pitch text here.",
        fontSize: 11,
        fontWeight: "400",
        color: "#334155",
        width: 220,
        height: 50
      };
    } else if (typePreset === "pill") {
      presetProps = {
        text: "★ EXCLUSIVE OFFER",
        fontSize: 10,
        fontWeight: "800",
        color: "#ffffff",
        bg: activePresetColor,
        width: 140,
        height: 26,
        borderRadius: 20
      };
    }

    const newEl = {
      id: newId,
      type: "text",
      name: `Text (${typePreset})`,
      x: 140,
      y: 200,
      fontFamily: "Inter",
      textAlign: "left",
      zIndex: 20,
      ...presetProps
    };

    updateElementsWithHistory([...elements, newEl]);
    setSelectedId(newId);
  };

  // Add new Shape element
  const handleAddShape = (shapeType) => {
    const newId = `el-shape-${Date.now()}`;
    const newEl = {
      id: newId,
      type: shapeType === "circle" ? "shape-circle" : "shape-box",
      name: shapeType === "circle" ? "Circle Badge" : "Accent Card",
      fill: activePresetColor || "#f59e0b",
      fillOpacity: 1,
      borderColor: "#0f172a",
      borderWidth: 0,
      borderStyle: "solid",
      borderRadius: shapeType === "circle" ? 999 : 8,
      x: 180,
      y: 250,
      width: shapeType === "circle" ? 80 : 140,
      height: shapeType === "circle" ? 80 : 60,
      zIndex: 15
    };

    updateElementsWithHistory([...elements, newEl]);
    setSelectedId(newId);
  };

  // Add new Custom Vector Graphic / Badge / Sticker
  const handleAddVector = (preset) => {
    const newId = `el-vector-${Date.now()}`;
    const newEl = {
      id: newId,
      type: preset.type || (preset.src ? "sticker" : "vector-graphic"),
      subType: preset.subType,
      name: preset.name,
      src: preset.src,
      fill: preset.fill || activePresetColor,
      accent: preset.accent || "#ffffff",
      stroke: preset.stroke || "#0d1b2a",
      text: preset.text || preset.companyName || "STICKER",
      companyName: preset.companyName || preset.text || "COMPANY NAME",
      slogan: preset.slogan || "YOUR SLOGAN GOES HERE",
      estYear: preset.estYear || "EST. 2026",
      subText: preset.subText || "WWW.YOURWEBSITE.COM",
      x: 180,
      y: 220,
      width: preset.width || (preset.src ? 140 : 120),
      height: preset.height || (preset.src ? 140 : 120),
      zIndex: 18,
      opacity: 1
    };
    updateElementsWithHistory([...elements, newEl]);
    setSelectedId(newId);
  };

  // Add new Social Media Links element
  const handleAddSocialLinks = (presetType = "icons-bar", customOptions = {}) => {
    const maxZ = Math.max(15, ...elements.map((el) => el.zIndex || 15));
    const newId = `el-social-${Date.now()}`;
    
    let defaultPlatforms = ["instagram", "facebook", "twitter", "youtube"];
    let width = 230;
    let height = 46;
    let showHandle = false;
    let handleText = "@yourbrand";
    let styleVariant = "brand"; // "brand" | "dark" | "light" | "clay" | "minimal"
    let iconShape = "circle"; // "circle" | "rounded" | "square" | "minimal"
    let layout = "row";

    if (presetType === "handle-badge") {
      defaultPlatforms = ["instagram"];
      width = 175;
      height = 42;
      showHandle = true;
      handleText = "@yourbrand";
      styleVariant = "brand";
      iconShape = "circle";
    } else if (presetType === "footer-strip") {
      defaultPlatforms = ["instagram", "facebook", "youtube", "website"];
      width = 290;
      height = 54;
      showHandle = true;
      handleText = "Connect With Us";
      styleVariant = "dark";
      iconShape = "rounded";
    } else if (presetType === "minimal-bar") {
      defaultPlatforms = ["instagram", "twitter", "linkedin", "website"];
      width = 195;
      height = 40;
      showHandle = false;
      styleVariant = "minimal";
      iconShape = "circle";
    } else if (presetType === "single-platform") {
      defaultPlatforms = [customOptions.platform || "instagram"];
      width = 50;
      height = 50;
      showHandle = false;
      styleVariant = customOptions.styleVariant || "brand";
      iconShape = "circle";
    }

    const newEl = {
      id: newId,
      type: "social-links",
      name: customOptions.name || (presetType === "handle-badge" ? "Social Handle Badge" : "Social Media Links"),
      presetType,
      platforms: customOptions.platforms || defaultPlatforms,
      handleText: customOptions.handleText || handleText,
      showHandle: customOptions.showHandle !== undefined ? customOptions.showHandle : showHandle,
      styleVariant: customOptions.styleVariant || styleVariant,
      iconShape: customOptions.iconShape || iconShape,
      layout: customOptions.layout || layout,
      iconSize: customOptions.iconSize || 20,
      gap: customOptions.gap || 10,
      bg: customOptions.bg || "transparent",
      fill: customOptions.fill || "#ffffff",
      color: customOptions.color || "#0f172a",
      fontSize: customOptions.fontSize || 12,
      fontWeight: "600",
      urls: {
        instagram: "https://instagram.com/",
        facebook: "https://facebook.com/",
        twitter: "https://x.com/",
        youtube: "https://youtube.com/@",
        linkedin: "https://linkedin.com/in/",
        tiktok: "https://tiktok.com/@",
        whatsapp: "https://wa.me/",
        website: "https://yourwebsite.com",
        ...customOptions.urls
      },
      x: 140,
      y: 350,
      width: customOptions.width || width,
      height: customOptions.height || height,
      zIndex: maxZ + 2,
      opacity: 1
    };

    updateElementsWithHistory([...elements, newEl]);
    setSelectedId(newId);
  };

  // Apply Theme Palette to all primary elements
  const handleApplyPalette = (primary, secondary = "#0f172a") => {
    setActivePresetColor(primary);
    const targetSelectedId = selectedId;

    const updated = elements.map((el) => {
      let next = { ...el };

      // 1. Classic template elements
      if (el.id === "el-hero-shape") next.fill = primary;
      if (el.id === "el-footer-bg") next.fill = secondary;
      if (el.id === "el-callout-box") { next.fill = primary; next.borderColor = primary; }
      if (el.type === "step-card") next.accentColor = primary;

      // 2. Festive flyer elements
      if (el.id === "el-fest-headline" || el.id === "el-fest-date") {
        next.color = primary;
      }
      if (el.id === "el-fest-top-badge" || el.id === "el-fest-cta") {
        next.bg = primary;
      }
      if (el.id === "el-fest-card" || el.name?.toLowerCase().includes("accent card")) {
        next.borderColor = primary;
        if (next.fill && next.fill !== "transparent") next.fill = primary;
      }
      if (el.id === "el-fest-motif") {
        next.fill = primary;
        next.accent = secondary;
      }

      // 3. Text elements (headings, titles, badges)
      if (el.type === "text") {
        if (el.bg) {
          next.bg = primary;
        }
        if (
          el.id === "el-headline" ||
          el.id === "el-title" ||
          (el.name && el.name.toLowerCase().includes("headline")) ||
          (el.name && el.name.toLowerCase().includes("offer header")) ||
          el.color === activePresetColor
        ) {
          next.color = primary;
        }
      }

      // 4. Shapes & boxes
      if (el.type === "shape-box" || el.type === "shape-circle" || el.type === "shape-rect") {
        if (el.borderColor) next.borderColor = primary;
        if (el.fill && el.fill !== "transparent" && el.fill !== "#ffffff") {
          next.fill = primary;
        }
      }

      // 5. Vectors, Motifs & Badges
      if (el.type === "vector-badge" || el.type === "vector-graphic" || el.type === "azalea-artwork") {
        next.fill = primary;
        if (next.fillPrimary) next.fillPrimary = primary;
        if (next.fillSecondary) next.fillSecondary = secondary;
        if (next.accent) next.accent = secondary;
      }

      // 6. If element is currently selected by user, explicitly update its visible color
      if (el.id === targetSelectedId) {
        if (el.type === "text") {
          if (el.bg) next.bg = primary;
          else next.color = primary;
        } else if (el.type === "shape-box" || el.type === "shape-circle") {
          if (el.fill && el.fill !== "transparent") next.fill = primary;
          if (el.borderColor) next.borderColor = primary;
        } else if (el.fill) {
          next.fill = primary;
        }
      }

      return next;
    });
    updateElementsWithHistory(updated);
  };

  // AI Assistant action
  const handleAiImprovement = (task) => {
    if (task === "headline") {
      const ideas = [
        "ELEVATE YOUR BUSINESS",
        "SCALING NEW HEIGHTS",
        "DRIVE 10X REVENUE",
        "UNLEASH DIGITAL IMPACT",
        "STRATEGY THAT WINS"
      ];
      const randomIdea = ideas[Math.floor(Math.random() * ideas.length)];
      const updated = elements.map((el) =>
        el.id === "el-headline" ? { ...el, text: randomIdea } : el
      );
      updateElementsWithHistory(updated);
    } else if (task === "colors") {
      const palettes = [
        ["#f59e0b", "#0f172a"],
        ["#84cc16", "#09090b"],
        ["#ea580c", "#18181b"],
        ["#2563eb", "#0f172a"],
        ["#059669", "#064e3b"],
        ["#e11d48", "#1e1b4b"]
      ];
      const nextPalette = palettes[Math.floor(Math.random() * palettes.length)];
      handleApplyPalette(nextPalette[0], nextPalette[1]);
    }
  };

  const [exportMenuOpen, setExportMenuOpen] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  // Clean export delegates to dedicated canvaExport.js module
  // Completely eliminates selection edges/handles, zoom distortion, and trims unwanted whitespace
  const handleExport = async (format) => {
    setExportMenuOpen(false);
    const node = canvasRef.current;
    if (!node) return;

    // Immediately clear active selection and wait for React to re-render clean DOM
    setSelectedId(null);
    setActiveResizePopoverId(null);

    setIsExporting(true);
    // Give React a tick to flush selection state so live DOM has zero handles/toolbars
    await new Promise((resolve) => setTimeout(resolve, 80));

    try {
      if (format === "svg") {
        await exportCanvaSvg({
          node,
          projectTitle,
          canvasWidth,
          canvasHeight,
          canvasBg,
        });
      } else {
        await exportCanvaRaster({
          node,
          format,
          projectTitle,
          canvasWidth,
          canvasHeight,
          canvasBg,
          autoTrim: false,
        });
      }
      setSavedStatus("Flyer exported successfully");
      setTimeout(() => setSavedStatus("All changes saved"), 2000);
    } catch (err) {
      console.error("Export failed", err);
      alert(`Export failed: ${err?.message || "Please try again"}`);
    } finally {
      setIsExporting(false);
    }
  };

  // Print view
  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="flex flex-col h-screen w-screen bg-white text-slate-900 overflow-hidden select-none font-sans relative">
      
      {/* Toast Notification when clicking disabled SVG inputs */}
      {svgNotification && (
        <div
          role="alert"
          className="fixed top-16 left-1/2 -translate-x-1/2 z-50 bg-slate-900/95 text-amber-300 px-4 py-2.5 rounded-xl shadow-2xl border border-amber-500/40 flex items-center gap-2.5 text-xs font-bold animate-in fade-in slide-in-from-top-2 duration-200 pointer-events-none backdrop-blur-md"
        >
          <AlertCircle className="w-4 h-4 text-amber-400 shrink-0" />
          <span>{svgNotification}</span>
        </div>
      )}
      
      {/* ── TOP APPLICATION HEADER (Canva Style) ────────────────────── */}
      <header className="h-14 bg-white border-b border-gray-200 px-2 sm:px-4 flex items-center justify-between z-50 relative flex-shrink-0 shadow-2xs gap-1 sm:gap-2">
        
        {/* Left: Back + Figma/Canva Dark Pill (Logo + Title + Free Badge + Collapse Icon matching Image 1) */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 min-w-0">
          <button
            onClick={onBack}
            className="flex items-center gap-1 sm:gap-1.5 px-2 sm:px-2.5 py-1.5 rounded-lg bg-gray-50 hover:bg-gray-100 text-slate-700 text-xs font-semibold transition-colors border border-gray-300 shadow-2xs shrink-0 cursor-pointer"
            title="Sites Dashboard"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Sites</span>
          </button>

          {/* HEADER DARK PILL (Title + Free Badge + Collapse Icon) */}
          <div className="flex items-center bg-[#242424] hover:bg-[#2b2b2b] transition-colors text-white pl-2.5 pr-2 py-1 rounded-xl border border-neutral-700/80 shadow-xs gap-1.5 sm:gap-2 min-w-0">
            {/* Project Title Input */}
            <input
              type="text"
              value={projectTitle}
              onChange={(e) => setProjectTitle(e.target.value)}
              placeholder="Untitled"
              title="Poster Project Name (Click to edit)"
              className="bg-transparent hover:bg-white/10 focus:bg-white/15 px-1.5 py-0.5 rounded text-xs sm:text-sm font-semibold text-white border border-transparent focus:border-neutral-500 outline-none transition-all w-20 xs:w-28 sm:w-36 md:w-48 truncate"
            />

            {/* "Free" Badge matching Image 1 */}
            <span className="text-[10.5px] font-bold px-2 py-0.5 rounded-full bg-blue-500/20 text-blue-400 border border-blue-500/30 shrink-0 select-none">
              Free
            </span>

            {/* Subtle Divider */}
            <div className="h-3.5 w-px bg-neutral-700 mx-0.5 shrink-0" />

            {/* MASTER COLLAPSE BUTTON (Marked button: solid white background, closes BOTH sidebars at same time) */}
            <button
              type="button"
              onClick={handleToggleBothSidebars}
              title={
                sidebarCollapsed && inspectorCollapsed
                  ? "Expand both sidebars (Ctrl+\\)"
                  : "Collapse both sidebars (Ctrl+\\)"
              }
              className={`p-1 sm:p-1.5 rounded-lg transition-all flex items-center justify-center cursor-pointer shadow-xs group ${
                sidebarCollapsed && inspectorCollapsed
                  ? "bg-amber-400 text-slate-950 font-bold hover:bg-amber-300 ring-2 ring-amber-400/50"
                  : "bg-white hover:bg-gray-100 text-slate-900"
              }`}
            >
              {/* PanelLeft SVG icon matching Image 3 */}
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="transition-transform group-hover:scale-105"
              >
                <rect width="18" height="18" x="3" y="3" rx="3" />
                <path d="M9 3v18" />
              </svg>
            </button>
          </div>

          <span className="hidden xl:inline-flex items-center gap-1 text-[11px] text-slate-500 font-medium shrink-0">
            <CheckCircle2 className="w-3 h-3 text-emerald-500" />
            {savedStatus}
          </span>
        </div>

        {/* Center: History & Zoom Controls (Desktop) */}
        <div className="hidden lg:flex items-center gap-1 bg-gray-100/90 p-1 rounded-xl border border-gray-200 text-slate-700">
          <button
            onClick={handleUndo}
            disabled={historyIndex <= 0}
            title="Undo (Ctrl+Z)"
            className="p-1.5 rounded-lg hover:bg-gray-200 text-slate-700 disabled:opacity-30 disabled:hover:bg-transparent transition-colors"
          >
            <Undo2 className="w-4 h-4" />
          </button>
          <button
            onClick={handleRedo}
            disabled={historyIndex >= history.length - 1}
            title="Redo (Ctrl+Y)"
            className="p-1.5 rounded-lg hover:bg-gray-200 text-slate-700 disabled:opacity-30 disabled:hover:bg-transparent transition-colors"
          >
            <Redo2 className="w-4 h-4" />
          </button>

          <div className="h-4 w-px bg-gray-300 mx-1" />

          <button
            onClick={() => setZoom((z) => Math.max(0.4, z - 0.1))}
            className="p-1.5 rounded-lg hover:bg-gray-200 text-slate-700 transition-colors"
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </button>
          <span className="text-xs font-mono px-1.5 text-slate-800 font-semibold">{Math.round(zoom * 100)}%</span>
          <button
            onClick={() => setZoom((z) => Math.min(1.8, z + 0.1))}
            className="p-1.5 rounded-lg hover:bg-gray-200 text-slate-700 transition-colors"
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => {
              if (typeof window !== "undefined") {
                const availW = window.innerWidth < 768 ? window.innerWidth - 32 : window.innerWidth - (inspectorCollapsed ? 100 : 420);
                const availH = window.innerHeight - 170;
                const scaleW = availW / canvasWidth;
                const scaleH = availH / canvasHeight;
                const fitVal = Math.min(1.15, Math.max(0.4, Math.round(Math.min(scaleW, scaleH) * 92) / 100));
                setZoom(fitVal);
              }
            }}
            className="text-[11px] font-semibold px-2 py-0.5 rounded bg-white text-slate-700 hover:bg-gray-50 border border-gray-200 shadow-2xs ml-1"
          >
            Fit
          </button>

          <div className="h-4 w-px bg-gray-300 mx-1" />

          {/* Aspect Ratio Selector (Bootstrap v5.3 Dark Dropdown) */}
          <BootstrapDropdown
            label={ASPECT_RATIOS.find((r) => r.id === aspectRatio)?.label || aspectRatio}
            variant="dark"
            size="sm"
            value={aspectRatio}
            onChange={(newRatioId) => handleAspectRatioChange(newRatioId)}
            title="Card aspect ratio format"
            items={[
              { type: "header", label: "Portrait & Square Formats" },
              ...ASPECT_RATIOS.filter((r) => r.orientation !== "landscape").map((r) => {
                const sz = getCanvasSize(r.id);
                return {
                  id: r.id,
                  label: r.label,
                  badge: `${sz.width}×${sz.height}`,
                };
              }),
              { type: "divider" },
              { type: "header", label: "Landscape Formats" },
              ...ASPECT_RATIOS.filter((r) => r.orientation === "landscape").map((r) => {
                const sz = getCanvasSize(r.id);
                return {
                  id: r.id,
                  label: r.label,
                  badge: `${sz.width}×${sz.height}`,
                };
              }),
            ]}
          />
        </div>

        {/* Right: Quick Actions, Mobile Undo/Redo, Upload Logo, Inspector & Export */}
        <div className="flex items-center gap-1 sm:gap-2 shrink-0">
          {/* Mobile Undo / Redo */}
          <div className="flex lg:hidden items-center gap-0.5 bg-gray-100/90 p-0.5 rounded-lg border border-gray-200">
            <button
              onClick={handleUndo}
              disabled={historyIndex <= 0}
              title="Undo"
              className="p-1.5 rounded-md hover:bg-gray-200 text-slate-700 disabled:opacity-30 transition-colors"
            >
              <Undo2 className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={handleRedo}
              disabled={historyIndex >= history.length - 1}
              title="Redo"
              className="p-1.5 rounded-md hover:bg-gray-200 text-slate-700 disabled:opacity-30 transition-colors"
            >
              <Redo2 className="w-3.5 h-3.5" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              setActiveTab("uploads");
              setDrawerOpen(true);
            }}
            className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 text-xs font-semibold transition-all shadow-2xs cursor-pointer"
            title="Upload your brand logo or graphic"
          >
            <Upload className="w-3.5 h-3.5 text-blue-600" />
            <span className="hidden sm:inline">Upload Logo</span>
          </button>

          <button
            onClick={handlePrint}
            title="Print Flyer"
            className="hidden md:flex p-2 rounded-xl bg-gray-50 hover:bg-gray-100 text-slate-700 border border-gray-200 transition-colors shadow-2xs"
          >
            <Printer className="w-4 h-4" />
          </button>

          {/* Mobile Inspector Sheet Button */}
          <button
            type="button"
            onClick={() => setMobileInspectorOpen((v) => !v)}
            title="Flyer Specs & Element Properties"
            className={`lg:hidden p-1.5 sm:p-2 rounded-xl border text-xs font-semibold transition-all ${
              mobileInspectorOpen
                ? "bg-amber-100 border-amber-400 text-amber-900 shadow-xs"
                : "bg-gray-50 border-gray-200 text-slate-700 hover:bg-gray-100 shadow-2xs"
            }`}
          >
            <Sliders className="w-3.5 h-3.5" />
          </button>

          {/* Export Button (Bootstrap v5.3 Dark Dropdown) */}
          <BootstrapDropdown
            label="Export"
            icon={Download}
            variant="amber-dark"
            size="md"
            align="right"
            menuClassName="w-64"
            items={[
              { type: "header", label: "Export Poster" },
              {
                id: "png",
                label: "PNG Image",
                desc: "High-resolution poster (exact bounds, 0 edges)",
                badge: "300 DPI",
                onClick: () => handleExport("png"),
              },
              {
                id: "jpg",
                label: "JPG Image",
                desc: "Standard image for web, WhatsApp & social",
                badge: "Standard",
                onClick: () => handleExport("jpg"),
              },
              {
                id: "svg",
                label: "SVG Vector",
                desc: "Scalable print-ready vector graphics",
                badge: "Scalable",
                onClick: () => handleExport("svg"),
              },
              { type: "divider" },
              {
                id: "print",
                label: "Print Flyer",
                desc: "High quality full-page browser print / PDF",
                badge: "Print / PDF",
                icon: Printer,
                onClick: handlePrint,
              },
            ]}
          />
        </div>
      </header>

      {/* ── CONTEXTUAL FORMATTING TOOLBAR (When element is selected) ── */}
      <div className="min-h-10 h-10 bg-white border-b border-gray-200 px-2 sm:px-3 flex items-center justify-between text-xs z-40 flex-shrink-0 shadow-2xs relative overflow-visible gap-2">
        {selectedElement ? (
          <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
            <span
              className="font-bold text-amber-800 flex items-center gap-1 px-1.5 py-0.5 rounded bg-amber-50 border border-amber-300 text-[11px] max-w-[125px] truncate shrink-0 select-none"
              title={`Selected element: ${selectedElement.name}`}
            >
              <span className="truncate">{selectedElement.name}</span>
            </span>

            {/* "Edit image" / Shadows Effect Action Button */}
            <button
              type="button"
              onClick={handleOpenShadows}
              className={`flex items-center gap-1 px-1.5 sm:px-2 py-0.5 rounded text-[11px] font-semibold transition-colors cursor-pointer border shrink-0 ${
                activeTab === "shadows"
                  ? "bg-purple-600 text-white border-purple-700 shadow-xs"
                  : "bg-white hover:bg-gray-50 text-slate-800 border-gray-300 shadow-2xs"
              }`}
              title="Edit image shadows, outline glow and effects"
            >
              <Sparkles className={`w-3 h-3 ${activeTab === "shadows" ? "text-purple-200" : "text-purple-600"}`} />
              <span>Edit image</span>
              {selectedElement.shadow?.enabled && (
                <span className="w-1.5 h-1.5 rounded-full bg-amber-400" title="Shadow effect active" />
              )}
            </button>

            {/* If Text Element */}
            {selectedElement.text !== undefined && (
              <>
                {/* Font Family */}
                <select
                  value={selectedElement.fontFamily || "Inter"}
                  onChange={(e) => updateSelected("fontFamily", e.target.value)}
                  className="bg-white text-slate-800 px-1.5 py-0.5 rounded border border-gray-300 focus:outline-none focus:border-amber-400 shadow-2xs font-medium text-[11px] max-w-[110px] truncate cursor-pointer shrink-0"
                  title="Font Family"
                >
                  <option value="Inter">Inter (Clean Sans)</option>
                  <option value="'Bebas Neue', sans-serif">Bebas Neue (Bold Sports)</option>
                  <option value="'Cinzel', serif">Cinzel (Royal Luxury)</option>
                  <option value="'Playfair Display', serif">Playfair Display (Editorial)</option>
                  <option value="'Montserrat', sans-serif">Montserrat (Modern Pro)</option>
                  <option value="'Space Grotesk', sans-serif">Space Grotesk (Tech)</option>
                  <option value="'Outfit', sans-serif">Outfit (Contemporary)</option>
                  <option value="'Poppins', sans-serif">Poppins (Geometric)</option>
                  <option value="'Oswald', sans-serif">Oswald (Condensed)</option>
                  <option value="'Lora', serif">Lora (Classic Book)</option>
                  <option value="'Caveat', cursive">Caveat (Handwritten)</option>
                  <option value="Georgia">Georgia (Serif)</option>
                  <option value="Courier New">Courier (Monospace)</option>
                </select>

                {/* Font Size */}
                <div className="flex items-center bg-white rounded border border-gray-300 shadow-2xs text-[11px] shrink-0" title="Font Size">
                  <button
                    onClick={() => updateSelected("fontSize", Math.max(7, (selectedElement.fontSize || 12) - 1))}
                    className="px-1.5 py-0.5 hover:bg-gray-100 text-slate-700 font-semibold cursor-pointer"
                    title="Decrease font size (-1px)"
                  >
                    -
                  </button>
                  <span className="px-1 font-mono text-slate-800 font-bold text-[10.5px]">
                    {Math.round(selectedElement.fontSize || 12)}
                  </span>
                  <button
                    onClick={() => updateSelected("fontSize", Math.min(72, (selectedElement.fontSize || 12) + 1))}
                    className="px-1.5 py-0.5 hover:bg-gray-100 text-slate-700 font-semibold cursor-pointer"
                    title="Increase font size (+1px)"
                  >
                    +
                  </button>
                </div>

                {/* Text Color */}
                <div className="flex items-center gap-1 bg-white px-1.5 py-0.5 rounded border border-gray-300 shadow-2xs shrink-0" title="Text Color">
                  <span className="text-slate-500 text-[9px] font-bold uppercase">Color</span>
                  <input
                    type="color"
                    value={selectedElement.color || "#000000"}
                    onChange={(e) => updateSelected("color", e.target.value)}
                    className="w-4 h-4 rounded cursor-pointer bg-transparent border-0"
                    title="Choose text color"
                  />
                </div>

                {/* Bold toggle */}
                <button
                  onClick={() =>
                    updateSelected(
                      "fontWeight",
                      selectedElement.fontWeight === "900" || selectedElement.fontWeight === "bold" ? "400" : "900"
                    )
                  }
                  title="Bold (Ctrl+B)"
                  className={`p-1 rounded border transition-colors cursor-pointer shrink-0 ${
                    selectedElement.fontWeight === "900" || selectedElement.fontWeight === "bold"
                      ? "bg-amber-500 text-gray-950 font-bold border-amber-600"
                      : "bg-white text-slate-700 hover:bg-gray-100 border-gray-300 shadow-2xs"
                  }`}
                >
                  <Bold className="w-3 h-3" />
                </button>

                {/* Alignment */}
                <div className="flex bg-white rounded border border-gray-300 shadow-2xs overflow-hidden shrink-0" title="Text Alignment">
                  <button
                    onClick={() => updateSelected("textAlign", "left")}
                    title="Align Left"
                    className={`p-1 cursor-pointer ${selectedElement.textAlign === "left" ? "bg-gray-200 text-slate-900 font-bold" : "text-slate-500 hover:text-slate-900"}`}
                  >
                    <AlignLeft className="w-3 h-3" />
                  </button>
                  <button
                    onClick={() => updateSelected("textAlign", "center")}
                    title="Align Center"
                    className={`p-1 cursor-pointer ${selectedElement.textAlign === "center" ? "bg-gray-200 text-slate-900 font-bold" : "text-slate-500 hover:text-slate-900"}`}
                  >
                    <AlignCenter className="w-3 h-3" />
                  </button>
                  <button
                    onClick={() => updateSelected("textAlign", "right")}
                    title="Align Right"
                    className={`p-1 cursor-pointer ${selectedElement.textAlign === "right" ? "bg-gray-200 text-slate-900 font-bold" : "text-slate-500 hover:text-slate-900"}`}
                  >
                    <AlignRight className="w-3 h-3" />
                  </button>
                </div>
              </>
            )}

            {/* If Shape Element */}
            {selectedElement.fill !== undefined && (
              <div className="flex items-center gap-1 bg-white px-1.5 py-0.5 rounded border border-gray-300 shadow-2xs shrink-0" title="Shape Fill Color">
                <span className="text-slate-500 text-[9px] font-bold uppercase">Fill</span>
                <input
                  type="color"
                  value={selectedElement.fill}
                  onChange={(e) => updateSelected("fill", e.target.value)}
                  className="w-4 h-4 rounded cursor-pointer bg-transparent border-0"
                  title="Choose fill color"
                />
              </div>
            )}

            {/* If Sticker: Quick copy inputs right in the top toolbar */}
            {(selectedElement.subType?.startsWith("sticker-") || selectedElement.companyName !== undefined || selectedElement.subType?.startsWith("festival-")) && (() => {
              const isSvgDisabled = isSvgWithoutTextInput(selectedElement);
              return (
                <div className="flex items-center gap-1.5 pl-1.5 border-l border-gray-300 shrink-0">
                  <div
                    className={`flex items-center gap-1 ${isSvgDisabled ? "cursor-not-allowed select-none" : ""}`}
                    onClick={isSvgDisabled ? notifySvgCannotModify : undefined}
                    title={isSvgDisabled ? "Cannot modify this vector SVG text" : "Edit Name Text"}
                  >
                    <span className="text-slate-500 text-[9px] uppercase font-bold">Name:</span>
                    <input
                      type="text"
                      disabled={isSvgDisabled}
                      readOnly={isSvgDisabled}
                      value={selectedElement.companyName !== undefined ? selectedElement.companyName : (selectedElement.text || "")}
                      onChange={(e) => {
                        if (isSvgDisabled) return;
                        const val = e.target.value;
                        updateElementsWithHistory(
                          elements.map((item) =>
                            item.id === selectedId
                              ? { ...item, companyName: val, text: val }
                              : item
                          )
                        );
                      }}
                      placeholder="Name"
                      title={isSvgDisabled ? "Cannot modify this vector SVG text" : "Edit Name Text"}
                      className={`w-20 sm:w-24 text-[11px] px-1.5 py-0.5 rounded border outline-none font-bold shadow-2xs ${
                        isSvgDisabled
                          ? "cursor-not-allowed bg-gray-100 text-gray-400 border-gray-200 pointer-events-none"
                          : "bg-white text-slate-900 border-gray-300 focus:border-amber-400"
                      }`}
                    />
                  </div>
                  <div
                    className={`flex items-center gap-1 ${isSvgDisabled ? "cursor-not-allowed select-none" : ""}`}
                    onClick={isSvgDisabled ? notifySvgCannotModify : undefined}
                    title={isSvgDisabled ? "Cannot modify this vector SVG text" : "Edit Slogan / Subtext"}
                  >
                    <span className="text-slate-500 text-[9px] uppercase font-bold">Slogan:</span>
                    <input
                      type="text"
                      disabled={isSvgDisabled}
                      readOnly={isSvgDisabled}
                      value={selectedElement.slogan !== undefined ? selectedElement.slogan : "YOUR SLOGAN GOES HERE"}
                      onChange={(e) => {
                        if (isSvgDisabled) return;
                        updateSelected("slogan", e.target.value);
                      }}
                      placeholder="Slogan"
                      title={isSvgDisabled ? "Cannot modify this vector SVG text" : "Edit Slogan / Subtext"}
                      className={`w-24 sm:w-28 text-[11px] px-1.5 py-0.5 rounded border outline-none shadow-2xs ${
                        isSvgDisabled
                          ? "cursor-not-allowed bg-gray-100 text-gray-400 border-gray-200 pointer-events-none"
                          : "bg-white text-slate-900 border-gray-300 focus:border-amber-400"
                      }`}
                    />
                  </div>
                </div>
              );
            })()}

            {/* If Image or Brand Logo Element */}
            {(selectedElement.type === "image" || selectedElement.type === "logo") && (
              <div className="flex items-center gap-1.5 pl-1.5 border-l border-gray-300 shrink-0">
                {/* Opacity slider */}
                <div className="flex items-center gap-1 bg-white px-1.5 py-0.5 rounded border border-gray-300 shadow-2xs text-[11px]" title="Layer Opacity">
                  <span className="text-slate-500 text-[9px] font-bold uppercase">Opacity</span>
                  <input
                    type="range"
                    min="0.1"
                    max="1"
                    step="0.05"
                    value={selectedElement.opacity !== undefined ? selectedElement.opacity : 1}
                    onChange={(e) => updateSelected("opacity", parseFloat(e.target.value))}
                    className="w-12 accent-amber-500 cursor-pointer"
                    title="Layer Opacity"
                  />
                  <span className="font-mono text-[9.5px] text-slate-700">
                    {Math.round((selectedElement.opacity !== undefined ? selectedElement.opacity : 1) * 100)}%
                  </span>
                </div>

                {/* Replace Logo Button */}
                <button
                  type="button"
                  onClick={() => {
                    const input = document.createElement("input");
                    input.type = "file";
                    input.accept = "image/*";
                    input.onchange = (e) => {
                      const file = e.target?.files?.[0];
                      if (!file) return;
                      const reader = new FileReader();
                      reader.onload = (ev) => {
                        const url = ev.target?.result;
                        saveUploadedLogo(url, file.name);
                        updateSelected("src", url);
                      };
                      reader.readAsDataURL(file);
                    };
                    input.click();
                  }}
                  className="flex items-center gap-1 px-2 py-0.5 rounded bg-white hover:bg-gray-100 border border-gray-300 shadow-2xs font-semibold text-slate-700 text-[11px] cursor-pointer"
                  title="Upload a new logo or image to replace this"
                >
                  <Upload className="w-3 h-3 text-blue-600" />
                  <span>Replace</span>
                </button>
              </div>
            )}

            {/* If QR Code Element */}
            {selectedElement.type === "qr-code" && (
              <div className="flex items-center gap-1.5 pl-1.5 border-l border-gray-300 shrink-0">
                {/* Color 1 Picker */}
                <div className="flex items-center gap-1 bg-white px-1.5 py-0.5 rounded border border-gray-300 shadow-2xs text-[11px]" title="QR Primary Color">
                  <span className="text-slate-500 text-[9px] font-bold uppercase">Color</span>
                  <input
                    type="color"
                    value={selectedElement.qrConfig?.fg || selectedElement.fill || "#0f172a"}
                    onChange={(e) => {
                      const newFg = e.target.value;
                      const nextCfg = { ...(selectedElement.qrConfig || {}), fg: newFg, eyeFrameColor: newFg };
                      updateSelected("qrConfig", nextCfg);
                      updateSelected("fill", newFg);
                    }}
                    className="w-4 h-4 rounded cursor-pointer bg-transparent border-0"
                  />
                </div>

                {/* Color 2 Picker (Gradient Accent) */}
                <div className="flex items-center gap-1 bg-white px-1.5 py-0.5 rounded border border-gray-300 shadow-2xs text-[11px]" title="QR Accent Color">
                  <span className="text-slate-500 text-[9px] font-bold uppercase">Accent</span>
                  <input
                    type="color"
                    value={selectedElement.qrConfig?.fg2 || selectedElement.accent || "#f59e0b"}
                    onChange={(e) => {
                      const newAccent = e.target.value;
                      const nextCfg = { ...(selectedElement.qrConfig || {}), fg2: newAccent, eyePupilColor: newAccent, gradient: true };
                      updateSelected("qrConfig", nextCfg);
                      updateSelected("accent", newAccent);
                    }}
                    className="w-4 h-4 rounded cursor-pointer bg-transparent border-0"
                  />
                </div>

                {/* Edit in Popup Workspace Button */}
                <button
                  type="button"
                  onClick={() => {
                    setQrModalOpen(true);
                  }}
                  className="flex items-center gap-1 px-2 py-0.5 rounded bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-300 shadow-2xs font-bold text-[11px] cursor-pointer"
                  title="Customize QR pattern, text, and styles in popup workspace"
                >
                  <QrCode className="w-3 h-3 text-amber-700" />
                  <span>Customize QR...</span>
                </button>
              </div>
            )}

            {/* Universal Resize & Scale Controls for ANY selected element */}
            {selectedElement.width !== undefined && (
              <div className="flex items-center gap-1 pl-1.5 border-l border-gray-300 shrink-0">
                <div className="flex items-center gap-0.5 bg-white px-1.5 py-0.5 rounded border border-gray-300 shadow-2xs text-[11px]" title="Element Size (Width × Height)">
                  <Maximize2 className="w-3 h-3 text-blue-600" />
                  <button
                    type="button"
                    onClick={() => handleStepScaleElement(selectedId, -0.1)}
                    className="px-1 py-0.2 hover:bg-gray-100 rounded text-slate-700 font-bold cursor-pointer"
                    title="Shrink (-10%)"
                  >
                    -
                  </button>
                  <span className="font-mono text-[10px] text-slate-700 px-0.5">
                    {Math.round(selectedElement.width)}×{Math.round(selectedElement.height || 0)}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleStepScaleElement(selectedId, 0.1)}
                    className="px-1 py-0.2 hover:bg-gray-100 rounded text-slate-700 font-bold cursor-pointer"
                    title="Enlarge (+10%)"
                  >
                    +
                  </button>
                </div>

                {/* Quick Presets Dropdown */}
                <div className="relative">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setTopBarResizeOpen(!topBarResizeOpen);
                      setActiveResizePopoverId(null);
                      setActiveLayerPopoverId(null);
                    }}
                    className={`px-1.5 py-0.5 text-[10.5px] font-bold rounded border shadow-2xs transition-colors flex items-center gap-0.5 cursor-pointer ${
                      topBarResizeOpen
                        ? "bg-blue-600 text-white border-blue-700"
                        : "bg-white hover:bg-gray-50 text-slate-700 border-gray-300"
                    }`}
                    title="Scale Presets (XS, S, M, L, XL, 2X)"
                  >
                    <span>Scale</span>
                    <ChevronDown className="w-2.5 h-2.5" />
                  </button>

                  {topBarResizeOpen && (
                    <>
                      {/* Backdrop to close on outside click */}
                      <div
                        className="fixed inset-0 z-40"
                        onClick={() => setTopBarResizeOpen(false)}
                      />
                      <div
                        onPointerDown={(e) => e.stopPropagation()}
                        onClick={(e) => e.stopPropagation()}
                        className="absolute left-0 top-full mt-1.5 w-60 bg-slate-900 border border-slate-700 rounded-xl p-3 shadow-2xl z-50 text-slate-100 space-y-2.5 animate-in fade-in zoom-in-95 duration-100"
                      >
                        <div className="flex items-center justify-between pb-1.5 border-b border-slate-800">
                          <span className="text-[11px] font-bold text-slate-200 flex items-center gap-1.5">
                            <Maximize2 className="w-3.5 h-3.5 text-blue-400" />
                            <span>Scale Presets</span>
                          </span>
                          <button
                            type="button"
                            onClick={() => setTopBarResizeOpen(false)}
                            className="text-slate-400 hover:text-white text-xs cursor-pointer p-0.5 rounded hover:bg-slate-800 transition-colors"
                            title="Close scale menu"
                          >
                            ✕
                          </button>
                        </div>
                        <div className="grid grid-cols-3 gap-1.5">
                          {[
                            { label: "XS (75%)", scale: 0.75 },
                            { label: "S (90%)", scale: 0.9 },
                            { label: "M (100%)", scale: 1.0 },
                            { label: "L (125%)", scale: 1.25 },
                            { label: "XL (150%)", scale: 1.5 },
                            { label: "2X (200%)", scale: 2.0 },
                          ].map((preset) => (
                            <button
                              key={preset.label}
                              type="button"
                              onClick={() => {
                                handlePresetScaleElement(selectedId, preset.scale);
                                setTopBarResizeOpen(false);
                              }}
                              title={`Scale to ${preset.label}`}
                              className="py-1.5 px-1 rounded-lg bg-slate-800 hover:bg-blue-600 text-slate-200 hover:text-white text-[10.5px] font-bold border border-slate-700 transition-all cursor-pointer text-center"
                            >
                              {preset.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    </>
                  )}
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="flex items-center gap-2.5 w-full">
            <span className="font-semibold text-slate-800 flex items-center gap-1.5 px-2 py-0.5 rounded bg-blue-50 border border-blue-200 text-blue-800 text-xs">
              <Square className="w-3.5 h-3.5 text-blue-600" />
              <span>Poster Artboard ({aspectRatio} · {canvasWidth}×{canvasHeight}px)</span>
            </span>
            <div className="h-4 w-px bg-gray-300" />
            <div className="flex items-center gap-1.5 bg-white px-2 py-0.5 rounded border border-gray-300 shadow-2xs text-xs" title="Artboard Background Color">
              <span className="text-slate-600 text-[10px] font-bold">Poster Background</span>
              <input
                type="color"
                value={canvasBg?.startsWith("#") ? canvasBg : "#ffffff"}
                onChange={(e) => setCanvasBg(e.target.value)}
                className="w-4 h-4 rounded cursor-pointer bg-transparent border-0"
                title="Choose background color"
              />
            </div>
            <span className="text-slate-400 text-xs italic ml-2 hidden md:inline">
              Click any element on the flyer to edit text, size, colors, or drag to reposition.
            </span>
          </div>
        )}

        {/* Global Element Actions & Layer Position Menu (Always visible on right) */}
        {selectedElement && ( 
          <div className="flex items-center gap-1 sm:gap-1.5 ml-auto shrink-0 pl-1.5 sm:pl-2 border-l border-gray-200">
            {/* Layer / Position Dropdown Menu (Bootstrap v5.3 Dark Dropdown) */}
            <BootstrapDropdown
              label={`Layer`}
              badge={`z:${selectedElement.zIndex || 10}`}
              icon={Layers}
              variant="dark"
              size="sm"
              align="right"
              menuClassName="w-56"
              title="Position & Layer Stacking (z-index)"
              items={[
                { type: "header", label: "Layer Stacking Position" },
                {
                  id: "front",
                  label: "Bring to Front",
                  badge: "Shift + ]",
                  icon: ArrowUpToLine,
                  onClick: () => handleLayerAction(selectedElement.id, "front"),
                },
                {
                  id: "forward",
                  label: "Bring Forward",
                  badge: "]",
                  icon: ChevronUp,
                  onClick: () => handleLayerAction(selectedElement.id, "forward"),
                },
                {
                  id: "backward",
                  label: "Send Backward",
                  badge: "[",
                  icon: ChevronDown,
                  onClick: () => handleLayerAction(selectedElement.id, "backward"),
                },
                {
                  id: "back",
                  label: "Send to Back",
                  badge: "Shift + [",
                  icon: ArrowDownToLine,
                  onClick: () => handleLayerAction(selectedElement.id, "back"),
                },
                { type: "divider" },
                {
                  id: "layers-panel",
                  label: "Show Layers Panel...",
                  icon: Layers,
                  onClick: () => {
                    setActiveTab("layers");
                    setDrawerOpen(true);
                  },
                },
              ]}
            />

            {/* Quick One-Click Forward/Backward Buttons */}
            <button
              onClick={() => handleLayerAction(selectedElement.id, "forward")}
              title="Bring Forward (])"
              className="p-1 sm:p-1.5 rounded bg-white hover:bg-gray-100 border border-gray-300 text-slate-700 shadow-2xs transition-colors cursor-pointer"
            >
              <ChevronUp className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => handleLayerAction(selectedElement.id, "backward")}
              title="Send Backward ([)"
              className="p-1 sm:p-1.5 rounded bg-white hover:bg-gray-100 border border-gray-300 text-slate-700 shadow-2xs transition-colors cursor-pointer"
            >
              <ChevronDown className="w-3.5 h-3.5" />
            </button>

            <button
              onClick={handleDuplicate}
              title="Duplicate Element (Ctrl+D)"
              className="p-1 sm:p-1.5 rounded bg-white hover:bg-gray-100 border border-gray-300 text-slate-700 shadow-2xs transition-colors cursor-pointer"
            >
              <Copy className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={handleDelete}
              title="Delete Element (Del/Backspace)"
              className="p-1 sm:p-1.5 rounded bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 shadow-2xs transition-colors cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>

      {/* ── MAIN STUDIO BODY: SIDEBAR + ARTBOARD CANVAS + INSPECTOR ── */}
      <div className="flex-1 flex overflow-hidden relative">

        {/* LEFT ICON TAB BAR (Primary Side Navigation - Desktop) */}
        <aside
          className={`hidden md:flex bg-white border-r border-gray-200 flex-col items-center py-3 gap-3 z-20 flex-shrink-0 shadow-2xs select-none transition-all duration-200 ${
            sidebarCollapsed
              ? "w-0 p-0 border-r-0 overflow-hidden opacity-0 pointer-events-none"
              : "w-16 opacity-100"
          }`}
        >
          {/* Quick Collapse Button inside sidebar */}
          <button
            type="button"
            onClick={() => setSidebarCollapsed(true)}
            title="Collapse sidebar (Ctrl+\)"
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-800 hover:bg-gray-100 transition-colors cursor-pointer mb-0.5"
          >
            <svg
              width="15"
              height="15"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <rect width="18" height="18" x="3" y="3" rx="3" />
              <path d="M9 3v18" />
            </svg>
          </button>
          {[
            { id: "elements", label: "Elements", icon: Square },
            { id: "qrcode", label: "QR Code", icon: QrCode },
            { id: "social", label: "Social", icon: Share2 },
            { id: "uploads", label: "Uploads", icon: Upload },
            { id: "festivals", label: "Festivals", icon: Sparkles },
            { id: "text", label: "Text", icon: Type },
            { id: "colors", label: "Colors", icon: Palette },
            { id: "layers", label: "Layers", icon: Layers }
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id && drawerOpen;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => handleTabClick(tab.id)}
                className={`flex flex-col items-center gap-1 w-12 py-2 rounded-xl transition-all cursor-pointer ${
                  isActive
                    ? "bg-amber-50 text-amber-600 border border-amber-300 font-bold shadow-2xs"
                    : "text-slate-500 hover:bg-gray-100 hover:text-slate-900"
                }`}
                title={tab.label}
              >
                <Icon className="w-5 h-5" />
                <span className="text-[10px] font-medium">{tab.label}</span>
              </button>
            );
          })}
        </aside>

        {/* Mobile Backdrop for drawer overlay */}
        {drawerOpen && !sidebarCollapsed && (
          <div
            className="md:hidden fixed inset-0 bg-black/40 z-30 backdrop-blur-xs transition-opacity"
            onClick={() => setDrawerOpen(false)}
          />
        )}

        {/* SECONDARY DRAWER PANEL (Responsive: side panel on desktop, bottom sheet on mobile) */}
        {drawerOpen && !sidebarCollapsed && (
          <aside
            style={{
              width: typeof window !== "undefined" && window.innerWidth >= 768 ? `${drawerWidth}px` : undefined
            }}
            className={`fixed inset-x-0 bottom-14 max-h-[75vh] md:max-h-none md:static md:inset-auto z-40 md:z-10 bg-white md:border-r border-t md:border-t-0 border-gray-200 p-4 flex flex-col gap-4 overflow-y-auto scrollbar-none shadow-2xl md:shadow-xs rounded-t-2xl md:rounded-none select-none ${
              isResizingDrawer ? "pointer-events-none" : ""
            }`}
          >
            {/* Draggable resize handle on right border (Desktop only) */}
            <div
              onMouseDown={handleDrawerResizeMouseDown}
              className="hidden md:block absolute top-0 right-0 bottom-0 w-2 hover:bg-purple-500/40 cursor-col-resize z-30 transition-colors pointer-events-auto"
              title="Drag to resize panel"
            >
              <div className="h-full w-0.5 bg-gray-200 ml-auto mr-0.5 hover:bg-purple-500 transition-colors" />
            </div>

            {/* Mobile Sheet Drag Handle */}
            <div className="md:hidden flex flex-col items-center -mt-2 mb-1">
              <div className="w-10 h-1 bg-gray-300 rounded-full" />
            </div>

            {/* Clean Drawer Header for Regular Tabs */}
            {activeTab !== "shadows" && (
              <div className="flex items-center justify-between pb-2 border-b border-gray-200">
                <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                  {activeTab === "elements" && "Elements"}
                  {activeTab === "qrcode" && "QR Code Generator"}
                  {activeTab === "social" && "Social Media Links"}
                  {activeTab === "uploads" && "Uploads"}
                  {activeTab === "festivals" && "Festival Themes"}
                  {activeTab === "text" && "Typography & Text"}
                  {activeTab === "colors" && "Color Palette"}
                  {activeTab === "layers" && "Canvas Layers"}
                </h3>
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  title="Close panel"
                  className="p-1.5 rounded-md hover:bg-gray-100 text-slate-400 hover:text-slate-800 transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4 md:hidden" />
                  <ChevronLeft className="w-4 h-4 hidden md:block" />
                </button>
              </div>
            )}

          {/* TAB 1: ELEMENTS */}
          {activeTab === "elements" && (() => {
            const query = elementSearchQuery.trim().toLowerCase();

            // Filter categories based on category chip
            let categoriesToFilter = CANVA_VECTOR_CATEGORIES;
            if (elementCategoryFilter === "calendar-stickers") {
              categoriesToFilter = CANVA_VECTOR_CATEGORIES.filter((c) => c.id === "calendar-stickers");
            } else if (elementCategoryFilter === "comic-stickers") {
              categoriesToFilter = CANVA_VECTOR_CATEGORIES.filter((c) => c.id === "comic-stickers");
            } else if (elementCategoryFilter === "business-stickers") {
              categoriesToFilter = CANVA_VECTOR_CATEGORIES.filter((c) => c.id === "business-stickers");
            } else if (elementCategoryFilter === "poster-stickers") {
              categoriesToFilter = CANVA_VECTOR_CATEGORIES.filter((c) => c.id === "poster-stickers");
            } else if (elementCategoryFilter === "badges") {
              categoriesToFilter = CANVA_VECTOR_CATEGORIES.filter((c) => c.id === "badges" || c.id === "peeled-stickers");
            } else if (elementCategoryFilter === "shapes") {
              categoriesToFilter = CANVA_VECTOR_CATEGORIES.filter((c) => c.id === "retro-ui" || c.id === "abstract-shapes" || c.id === "modern-vectors");
            } else if (elementCategoryFilter === "social") {
              categoriesToFilter = [];
            }

            // Filter items by search query
            const filteredCategories = categoriesToFilter
              .map((cat) => ({
                ...cat,
                items: cat.items.filter((item) => {
                  if (!query) return true;
                  const matchName = item.name?.toLowerCase().includes(query);
                  const matchSubType = item.subType?.toLowerCase().includes(query);
                  const matchDesc = item.desc?.toLowerCase().includes(query);
                  const matchText = item.text?.toLowerCase().includes(query);
                  const matchTags = item.tags?.some((t) => t.toLowerCase().includes(query));
                  const matchCat = cat.title?.toLowerCase().includes(query);
                  return matchName || matchSubType || matchDesc || matchText || matchTags || matchCat;
                })
              }))
              .filter((cat) => cat.items.length > 0);

            const totalFilteredStickers = filteredCategories.reduce((acc, cat) => acc + cat.items.length, 0);

            const showShapes = (elementCategoryFilter === "all" || elementCategoryFilter === "shapes") &&
              (!query || "card circle shape badge rectangle box".includes(query));
            const showSocial = (elementCategoryFilter === "all" || elementCategoryFilter === "social") &&
              (!query || "social media links instagram facebook twitter handle youtube icon".includes(query));
            const showQuickBadge = (elementCategoryFilter === "all" || elementCategoryFilter === "badges") &&
              (!query || "promo badge pill star quick".includes(query));

            const hasAnyResults = totalFilteredStickers > 0 || showShapes || showSocial || showQuickBadge;

            return (
              <div className="space-y-3.5">
                {/* ── Search Input ── */}
                <div className="relative">
                  <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                  <input
                    type="text"
                    value={elementSearchQuery}
                    onChange={(e) => setElementSearchQuery(e.target.value)}
                    placeholder="Search stickers (e.g. february, tuesday, sale, pow)..."
                    className="w-full pl-9 pr-8 py-2 rounded-xl bg-gray-50 border border-gray-200 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500/40 focus:border-amber-500 transition-all shadow-2xs"
                  />
                  {elementSearchQuery && (
                    <button
                      type="button"
                      onClick={() => setElementSearchQuery("")}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 rounded-full hover:bg-gray-200 text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
                      title="Clear search"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                {/* ── Category Filter Chips ── */}
                <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar text-xs">
                  {[
                    { id: "all", label: "All" },
                    { id: "calendar-stickers", label: "📅 Days & Months" },
                    { id: "comic-stickers", label: "💥 Comics" },
                    { id: "business-stickers", label: "💼 Business" },
                    { id: "poster-stickers", label: "🏷️ Poster & Sale" },
                    { id: "badges", label: "⭐ Badges" },
                    { id: "shapes", label: "🔷 Shapes" },
                    { id: "social", label: "🌐 Social" },
                  ].map((chip) => {
                    const isActive = elementCategoryFilter === chip.id;
                    return (
                      <button
                        key={chip.id}
                        type="button"
                        onClick={() => setElementCategoryFilter(chip.id)}
                        className={`px-2.5 py-1 rounded-lg text-[11px] whitespace-nowrap transition-all cursor-pointer font-medium ${
                          isActive
                            ? "bg-amber-500 text-white shadow-xs font-semibold"
                            : "bg-gray-100 hover:bg-gray-200 text-slate-600 hover:text-slate-900"
                        }`}
                      >
                        {chip.label}
                      </button>
                    );
                  })}
                </div>

                {/* ── Results Summary Bar when filtered ── */}
                {(elementSearchQuery || elementCategoryFilter !== "all") && (
                  <div className="flex items-center justify-between px-1 py-0.5 text-[11px] text-slate-500 border-b border-gray-100 pb-1.5">
                    <span>
                      Showing <strong className="text-slate-800">{totalFilteredStickers}</strong> stickers &amp; elements
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setElementSearchQuery("");
                        setElementCategoryFilter("all");
                      }}
                      className="text-[10px] text-amber-600 hover:text-amber-700 font-bold hover:underline cursor-pointer"
                    >
                      Reset filters
                    </button>
                  </div>
                )}

                {/* ── Empty State ── */}
                {!hasAnyResults && (
                  <div className="py-8 px-4 text-center rounded-xl bg-gray-50 border border-dashed border-gray-300">
                    <Search className="w-7 h-7 text-slate-400 mx-auto mb-2" />
                    <p className="text-xs font-bold text-slate-700 mb-1">No matching stickers found</p>
                    <p className="text-[11px] text-slate-500 mb-3">
                      Try keywords like &ldquo;comic&rdquo;, &ldquo;pow&rdquo;, &ldquo;sale&rdquo;, &ldquo;business&rdquo;, or &ldquo;badge&rdquo;
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setElementSearchQuery("");
                        setElementCategoryFilter("all");
                      }}
                      className="inline-flex items-center gap-1.5 py-1.5 px-3 rounded-lg bg-amber-500 hover:bg-amber-600 text-white text-xs font-semibold shadow-2xs transition-colors cursor-pointer"
                    >
                      <RefreshCw className="w-3 h-3" />
                      <span>Reset Filters</span>
                    </button>
                  </div>
                )}

                {/* ── Shapes & Badges ── */}
                {showShapes && (
                  <div>
                    <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Shapes &amp; Badges</h4>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        onClick={() => handleAddShape("box")}
                        className="flex flex-col items-center justify-center p-3 rounded-xl bg-gray-50 hover:bg-gray-100 border border-gray-200 text-slate-800 text-xs font-medium transition-all hover:border-amber-400/80 shadow-2xs group cursor-pointer"
                      >
                        <Square className="w-6 h-6 text-amber-500 mb-1 group-hover:scale-110 transition-transform" />
                        <span>Card Shape</span>
                      </button>
                      <button
                        onClick={() => handleAddShape("circle")}
                        className="flex flex-col items-center justify-center p-3 rounded-xl bg-gray-50 hover:bg-gray-100 border border-gray-200 text-slate-800 text-xs font-medium transition-all hover:border-amber-400/80 shadow-2xs group cursor-pointer"
                      >
                        <Circle className="w-6 h-6 text-yellow-500 mb-1 group-hover:scale-110 transition-transform" />
                        <span>Circle Badge</span>
                      </button>
                    </div>
                  </div>
                )}

                {/* ── Social Media Links Quick-Add ── */}
                {showSocial && (
                  <div className="p-3 rounded-xl bg-gradient-to-br from-indigo-50/90 to-purple-50/90 border border-indigo-200/80 shadow-2xs">
                    <div className="flex items-center justify-between mb-1.5">
                      <div className="flex items-center gap-1.5">
                        <Share2 className="w-3.5 h-3.5 text-indigo-600" />
                        <span className="text-xs font-bold text-slate-800">Social Media Links</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setActiveTab("social")}
                        className="text-[10px] font-bold text-indigo-600 hover:text-indigo-800 hover:underline cursor-pointer"
                      >
                        All Options →
                      </button>
                    </div>
                    <p className="text-[11px] text-slate-600 mb-2">
                      Drop interactive social icons, handle badges (@yourbrand) &amp; contact strips.
                    </p>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => handleAddSocialLinks("icons-bar")}
                        className="flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-lg bg-white border border-indigo-200 text-indigo-900 text-xs font-semibold hover:bg-indigo-50 hover:border-indigo-300 transition-all shadow-2xs cursor-pointer"
                      >
                        <Plus className="w-3 h-3" />
                        <span>Social Bar</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleAddSocialLinks("handle-badge")}
                        className="flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-lg bg-white border border-purple-200 text-purple-900 text-xs font-semibold hover:bg-purple-50 hover:border-purple-300 transition-all shadow-2xs cursor-pointer"
                      >
                        <Plus className="w-3 h-3" />
                        <span>@Handle Badge</span>
                      </button>
                    </div>
                  </div>
                )}

                {/* ── Quick Promo Badge ── */}
                {showQuickBadge && (
                  <div>
                    <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Quick Badges</h4>
                    <div className="space-y-1.5">
                      <button
                        onClick={() => handleAddText("pill")}
                        className="w-full py-2 px-3 rounded-lg bg-amber-50 border border-amber-300 text-amber-900 text-xs font-bold flex items-center justify-between hover:bg-amber-100 transition-colors shadow-2xs cursor-pointer"
                      >
                        <span>★ PROMO BADGE</span>
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                )}

                {/* ── Vector Categories from canvaVectors ── */}
                {filteredCategories.map((cat) => (
                  <div key={cat.id} className="pt-1">
                    <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-2 flex items-center justify-between">
                      <span>{cat.title}</span>
                      <span className="text-[10px] text-slate-500 font-semibold">{cat.items.length}</span>
                    </h4>
                    <div className="grid grid-cols-2 gap-2">
                      {cat.items.map((vItem) => (
                        <button
                          key={vItem.id}
                          type="button"
                          onClick={() => handleAddVector(vItem)}
                          className="flex flex-col items-center justify-center p-2.5 rounded-xl bg-gray-50 hover:bg-gray-100 border border-gray-200 hover:border-amber-400 text-xs transition-all group shadow-2xs cursor-pointer"
                          title={`Add ${vItem.name}`}
                        >
                          <div className="w-10 h-10 flex items-center justify-center mb-1 group-hover:scale-110 transition-transform overflow-hidden relative">
                            {renderCanvaVector(vItem)}
                          </div>
                          <span className="text-[11px] font-medium text-slate-800 text-center truncate w-full">
                            {vItem.name}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                ))}

                <div className="p-3 rounded-xl bg-blue-50/70 border border-blue-200 text-xs text-blue-900 leading-relaxed">
                  <p className="font-bold text-blue-950 mb-1">Canvas Tip:</p>
                  Every element on the flyer is movable. Drag with your mouse to reposition, or double-click to edit text!
                </div>
              </div>
            );
          })()}

          {/* TAB: QR CODE GENERATOR (Workspace Popup Prompt) */}
          {activeTab === "qrcode" && (
            <div className="py-6 px-4 text-center rounded-2xl bg-amber-50/70 border border-amber-200/80 space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-amber-100/80 flex items-center justify-center text-amber-600 mx-auto">
                <QrCode className="w-6 h-6" />
              </div>
              <h4 className="text-xs font-bold text-slate-800">QR Code Studio Workspace</h4>
              <p className="text-[11px] text-slate-600 leading-relaxed">
                The QR Code generator is now an unconstrained popup workspace so your flyer canvas stays wide and centered.
              </p>
              <button
                type="button"
                onClick={() => setQrModalOpen(true)}
                className="w-full py-2.5 px-3 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs shadow-xs transition-all cursor-pointer flex items-center justify-center gap-1.5"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Open QR Code Workspace</span>
              </button>
            </div>
          )}

          {/* TAB 2: TEXT */}
          {activeTab === "text" && (
            <div className="space-y-3">
              <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">Add Typography</h4>
              
              <button
                onClick={() => handleAddText("heading")}
                className="w-full py-3 px-3 rounded-xl bg-gray-50 hover:bg-gray-100 text-left border border-gray-200 transition-colors shadow-2xs"
              >
                <span className="text-base font-black block text-slate-900">Add a heading</span>
                <span className="text-[11px] text-slate-500">Bold display headline</span>
              </button>

              <button
                onClick={() => handleAddText("subheading")}
                className="w-full py-2.5 px-3 rounded-xl bg-gray-50 hover:bg-gray-100 text-left border border-gray-200 transition-colors shadow-2xs"
              >
                <span className="text-sm font-bold block text-slate-800">Add a subheading</span>
                <span className="text-[11px] text-slate-500">Secondary emphasis</span>
              </button>

              <button
                onClick={() => handleAddText("body")}
                className="w-full py-2.5 px-3 rounded-xl bg-gray-50 hover:bg-gray-100 text-left border border-gray-200 transition-colors shadow-2xs"
              >
                <span className="text-xs font-medium block text-slate-800">Add a little bit of body text</span>
                <span className="text-[11px] text-slate-500">Paragraph description</span>
              </button>
            </div>
          )}

          {/* TAB 3: COLORS & THEMES */}
          {activeTab === "colors" && (
            <div className="space-y-4">
              <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Preset Palettes</h4>
              
              <div className="space-y-2">
                {[
                  { name: "Monochrome Pro (White/Black)", primary: "#000000", secondary: "#ffffff" },
                  { name: "Electric Amber", primary: "#f59e0b", secondary: "#0f172a" },
                  { name: "Cyber Lime", primary: "#84cc16", secondary: "#09090b" },
                  { name: "Vibrant Orange", primary: "#ea580c", secondary: "#18181b" },
                  { name: "Cobalt Blue", primary: "#2563eb", secondary: "#0f172a" },
                  { name: "Emerald Growth", primary: "#059669", secondary: "#064e3b" },
                  { name: "Crimson Pro", primary: "#e11d48", secondary: "#1e1b4b" }
                ].map((pal) => {
                  const isActive = activePresetColor === pal.primary;
                  return (
                    <button
                      key={pal.name}
                      type="button"
                      onClick={() => handleApplyPalette(pal.primary, pal.secondary)}
                      className={`w-full p-2.5 rounded-xl border flex items-center justify-between transition-all text-left shadow-2xs cursor-pointer active:scale-[0.98] ${
                        isActive
                          ? "bg-amber-50/70 border-amber-400 ring-2 ring-amber-400/30"
                          : "bg-gray-50 hover:bg-gray-100/80 border-gray-200"
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        {isActive && <Check className="w-3.5 h-3.5 text-amber-600" />}
                        <span className={`text-xs ${isActive ? "font-bold text-amber-950" : "font-semibold text-slate-800"}`}>
                          {pal.name}
                        </span>
                      </div>
                      <div className="flex gap-1.5 items-center">
                        <span className="w-4 h-4 rounded-full border border-gray-300 shadow-2xs" style={{ backgroundColor: pal.primary }} />
                        <span className="w-4 h-4 rounded-full border border-gray-300 shadow-2xs" style={{ backgroundColor: pal.secondary }} />
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="pt-2 border-t border-gray-200 space-y-2">
                <h5 className="text-[11px] font-bold text-slate-700 uppercase tracking-wider">Canvas Quick Background</h5>
                <div className="grid grid-cols-4 gap-1.5">
                  {[
                    { label: "White", val: "#ffffff" },
                    { label: "Cream", val: "#fefce8" },
                    { label: "Slate", val: "#f1f5f9" },
                    { label: "Dark", val: "#0f172a" }
                  ].map((bg) => (
                    <button
                      key={bg.label}
                      type="button"
                      onClick={() => setCanvasBg(bg.val)}
                      className="py-1.5 px-2 rounded-lg border border-gray-200 text-[10px] font-semibold flex flex-col items-center gap-1 hover:bg-gray-100 transition-colors shadow-2xs"
                    >
                      <span className="w-4 h-4 rounded-full border border-gray-300" style={{ backgroundColor: bg.val }} />
                      <span className="text-slate-700">{bg.label}</span>
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={handleSetWhiteBgBlackText}
                  className="w-full mt-2 py-2 px-3 rounded-xl bg-slate-900 hover:bg-black text-white text-xs font-bold transition-all shadow-xs flex items-center justify-center gap-1.5"
                >
                  <span>Set White Bg + Black Text</span>
                </button>
              </div>

              <button
                onClick={() => handleAiImprovement("colors")}
                className="w-full py-2 rounded-xl bg-purple-50 text-purple-700 border border-purple-200 text-xs font-semibold flex items-center justify-center gap-1.5 hover:bg-purple-100 transition-colors shadow-2xs"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Shuffle AI Palette</span>
              </button>
            </div>
          )}

          {/* TAB 4: LAYERS */}
          {activeTab === "layers" && (
            <div className="space-y-3">
              {/* Layers Header & + Add Layer Dropdown */}
              <div className="flex items-center justify-between pb-2 border-b border-gray-200">
                <div>
                  <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                    <Layers className="w-3.5 h-3.5 text-amber-600" />
                    <span>Layers ({elements.length})</span>
                  </h4>
                  <p className="text-[10px] text-slate-500">Top-to-bottom visual order</p>
                </div>

                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setAddLayerMenuOpen(!addLayerMenuOpen)}
                    className="py-1 px-2.5 rounded-lg bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-bold flex items-center gap-1 transition-all shadow-2xs cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Layer</span>
                    <ChevronDown className="w-3 h-3 text-slate-800" />
                  </button>

                  {/* + Add Layer Popover Menu */}
                  {addLayerMenuOpen && (
                    <div
                      onPointerDown={(e) => e.stopPropagation()}
                      onClick={(e) => e.stopPropagation()}
                      className="absolute right-0 top-full mt-1.5 w-52 bg-white rounded-xl shadow-xl border border-gray-200 py-1.5 z-50 text-xs text-slate-700 space-y-0.5"
                    >
                      <div className="px-3 py-1 text-[10px] uppercase font-bold text-slate-400 border-b border-gray-100">
                        Create New Layer
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          handleAddNewLayer("text-heading");
                          setAddLayerMenuOpen(false);
                        }}
                        className="w-full flex items-center gap-2 px-3 py-1.5 hover:bg-amber-50 hover:text-amber-900 text-left cursor-pointer font-medium"
                      >
                        <Type className="w-3.5 h-3.5 text-blue-600" />
                        <span>Heading Text Layer</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          handleAddNewLayer("text-subheading");
                          setAddLayerMenuOpen(false);
                        }}
                        className="w-full flex items-center gap-2 px-3 py-1.5 hover:bg-amber-50 hover:text-amber-900 text-left cursor-pointer font-medium"
                      >
                        <AlignLeft className="w-3.5 h-3.5 text-slate-600" />
                        <span>Subheading / Body Layer</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          handleAddNewLayer("text-badge");
                          setAddLayerMenuOpen(false);
                        }}
                        className="w-full flex items-center gap-2 px-3 py-1.5 hover:bg-amber-50 hover:text-amber-900 text-left cursor-pointer font-medium"
                      >
                        <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                        <span>Offer Badge Layer</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          handleAddNewLayer("shape-box");
                          setAddLayerMenuOpen(false);
                        }}
                        className="w-full flex items-center gap-2 px-3 py-1.5 hover:bg-amber-50 hover:text-amber-900 text-left cursor-pointer font-medium"
                      >
                        <Square className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Card / Box Shape Layer</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          handleAddNewLayer("shape-circle");
                          setAddLayerMenuOpen(false);
                        }}
                        className="w-full flex items-center gap-2 px-3 py-1.5 hover:bg-amber-50 hover:text-amber-900 text-left cursor-pointer font-medium"
                      >
                        <Circle className="w-3.5 h-3.5 text-amber-600" />
                        <span>Circle Shape Layer</span>
                      </button>
                      <div className="h-px bg-gray-100 my-1" />
                      <button
                        type="button"
                        onClick={() => {
                          setActiveTab("elements");
                          setAddLayerMenuOpen(false);
                        }}
                        className="w-full flex items-center gap-2 px-3 py-1.5 hover:bg-amber-50 hover:text-amber-900 text-left cursor-pointer font-medium"
                      >
                        <Sparkles className="w-3.5 h-3.5 text-purple-600" />
                        <span>Stickers &amp; Vectors...</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setActiveTab("uploads");
                          setAddLayerMenuOpen(false);
                        }}
                        className="w-full flex items-center gap-2 px-3 py-1.5 hover:bg-amber-50 hover:text-amber-900 text-left cursor-pointer font-medium"
                      >
                        <Upload className="w-3.5 h-3.5 text-rose-600" />
                        <span>Upload Image / Logo...</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Layer List Container */}
              <div className="space-y-1.5 max-h-[520px] overflow-y-auto pr-1">
                {elements.length === 0 ? (
                  <div className="text-center py-8 text-slate-400 text-xs">
                    <Layers className="w-8 h-8 mx-auto mb-2 opacity-40 text-amber-500" />
                    <p>No layers on canvas yet.</p>
                    <button
                      type="button"
                      onClick={() => handleAddNewLayer("text-heading")}
                      className="mt-2 text-blue-600 font-bold hover:underline"
                    >
                      + Add a Text Layer
                    </button>
                  </div>
                ) : (
                  [...elements]
                    .sort((a, b) => (b.zIndex || 10) - (a.zIndex || 10))
                    .map((el) => {
                      const isSelected = el.id === selectedId;
                      const isText = el.type === "text";
                      const isShape = el.type?.startsWith("shape-");
                      const isVector = el.type === "vector-graphic" || el.type === "sticker" || el.type === "azalea-artwork";
                      const isLogo = el.type === "logo" || el.type === "image";

                      return (
                        <div
                          key={el.id}
                          onClick={() => setSelectedId(el.id)}
                          className={`group flex items-center justify-between p-2 rounded-xl text-xs cursor-pointer transition-all border ${
                            isSelected
                              ? "bg-amber-50/90 text-amber-950 border-amber-300 ring-2 ring-amber-300/40 font-semibold shadow-2xs"
                              : el.hidden
                              ? "bg-gray-100/60 text-slate-400 border-gray-200/80 opacity-60"
                              : "bg-gray-50/80 hover:bg-white text-slate-700 hover:text-slate-950 border-gray-200 hover:border-gray-300 hover:shadow-2xs"
                          }`}
                        >
                          {/* Left: Layer Type Icon & Title */}
                          <div className="flex items-center gap-2 min-w-0 flex-1">
                            <div className="w-6 h-6 rounded-lg bg-white border border-gray-200 flex items-center justify-center flex-shrink-0 shadow-2xs">
                              {isText && <Type className="w-3.5 h-3.5 text-blue-600" />}
                              {isShape && (el.type === "shape-circle" ? <Circle className="w-3.5 h-3.5 text-amber-600" /> : <Square className="w-3.5 h-3.5 text-emerald-600" />)}
                              {isVector && <Sparkles className="w-3.5 h-3.5 text-purple-600" />}
                              {isLogo && <ImageIcon className="w-3.5 h-3.5 text-rose-600" />}
                              {!isText && !isShape && !isVector && !isLogo && <Layers className="w-3.5 h-3.5 text-slate-500" />}
                            </div>

                            <div className="min-w-0 flex-1">
                              <div className="truncate font-medium text-[11px] leading-snug">
                                {el.name || (isText ? el.text : el.type) || "Layer"}
                              </div>
                              <div className="flex items-center gap-1.5 text-[9px] text-slate-400 font-mono">
                                <span>z:{el.zIndex || 10}</span>
                                {el.locked && <span className="text-amber-600 font-sans font-bold">· locked</span>}
                                {el.hidden && <span className="text-rose-500 font-sans font-bold">· hidden</span>}
                              </div>
                            </div>
                          </div>

                          {/* Right: Layer Action Buttons (Move, Visibility, Lock, Delete) */}
                          <div
                            onPointerDown={(e) => e.stopPropagation()}
                            onClick={(e) => e.stopPropagation()}
                            className="flex items-center gap-0.5 ml-1 flex-shrink-0"
                          >
                            {/* Move Up / Forward */}
                            <button
                              type="button"
                              onClick={() => handleLayerAction(el.id, "forward")}
                              title="Bring Forward (])"
                              className="p-1 rounded hover:bg-gray-200/80 text-slate-500 hover:text-slate-800 transition-colors"
                            >
                              <ChevronUp className="w-3 h-3" />
                            </button>

                            {/* Move Down / Backward */}
                            <button
                              type="button"
                              onClick={() => handleLayerAction(el.id, "backward")}
                              title="Send Backward ([)"
                              className="p-1 rounded hover:bg-gray-200/80 text-slate-500 hover:text-slate-800 transition-colors"
                            >
                              <ChevronDown className="w-3 h-3" />
                            </button>

                            {/* Bring to Front */}
                            <button
                              type="button"
                              onClick={() => handleLayerAction(el.id, "front")}
                              title="Bring to Front (Shift + ])"
                              className="p-1 rounded hover:bg-amber-100 text-slate-500 hover:text-amber-700 transition-colors"
                            >
                              <ArrowUpToLine className="w-3 h-3" />
                            </button>

                            {/* Visibility Toggle */}
                            <button
                              type="button"
                              onClick={() => handleLayerAction(el.id, "toggle-visibility")}
                              title={el.hidden ? "Unhide Layer" : "Hide Layer"}
                              className={`p-1 rounded transition-colors ${
                                el.hidden
                                  ? "text-rose-500 bg-rose-50 hover:bg-rose-100"
                                  : "text-slate-400 hover:text-slate-700 hover:bg-gray-200/80"
                              }`}
                            >
                              {el.hidden ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                            </button>

                            {/* Lock Toggle */}
                            <button
                              type="button"
                              onClick={() => handleLayerAction(el.id, "toggle-lock")}
                              title={el.locked ? "Unlock Layer" : "Lock Layer"}
                              className={`p-1 rounded transition-colors ${
                                el.locked
                                  ? "text-amber-600 bg-amber-50 hover:bg-amber-100"
                                  : "text-slate-400 hover:text-slate-700 hover:bg-gray-200/80"
                              }`}
                            >
                              {el.locked ? <Lock className="w-3 h-3" /> : <Unlock className="w-3 h-3" />}
                            </button>

                            {/* Delete Layer */}
                            <button
                              type="button"
                              onClick={() => handleLayerAction(el.id, "delete")}
                              title="Delete Layer"
                              className="p-1 rounded hover:bg-red-100 text-slate-400 hover:text-red-600 transition-colors"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                      );
                    })
                )}
              </div>
            </div>
          )}

          {/* TAB: UPLOADS & LOGOS */}
          {activeTab === "uploads" && (
            <div className="space-y-4">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Upload Brand Logo</h4>
                  <span className="text-[10px] bg-blue-50 text-blue-700 px-1.5 py-0.5 rounded font-bold border border-blue-200">
                    PNG / SVG / JPG
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 mb-3">
                  Upload your brand emblem to place onto flyers or marketing banners.
                </p>

                {/* Upload dropzone */}
                <label className="border-2 border-dashed border-blue-300 hover:border-blue-500 bg-blue-50/50 hover:bg-blue-50 rounded-xl p-4 flex flex-col items-center justify-center cursor-pointer transition-all group text-center">
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      const reader = new FileReader();
                      reader.onload = (ev) => {
                        const url = ev.target?.result;
                        saveUploadedLogo(url, file.name);
                        handleAddLogoToCanvas(url, file.name);
                      };
                      reader.readAsDataURL(file);
                      e.target.value = "";
                    }}
                  />
                  <div className="w-10 h-10 rounded-full bg-white shadow-xs border border-blue-200 flex items-center justify-center mb-2 group-hover:scale-110 transition-transform">
                    <Upload className="w-5 h-5 text-blue-600" />
                  </div>
                  <span className="text-xs font-bold text-slate-800">Upload your logo</span>
                  <span className="text-[10px] text-slate-500 mt-0.5">Click or drag & drop file</span>
                </label>

                {/* Active Logo Status & Remove Option */}
                {elements.some((el) => el.type === "logo") && (
                  <div className="mt-2.5 p-2.5 rounded-xl bg-blue-50/70 border border-blue-200 flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="w-2 h-2 rounded-full bg-blue-600 shrink-0" />
                      <span className="text-slate-700 font-medium truncate text-[11px]">
                        Active logo: <strong className="text-slate-900">{elements.find((el) => el.type === "logo")?.name || "Brand Logo"}</strong>
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        updateElementsWithHistory(elements.filter((el) => el.type !== "logo"));
                        if (selectedElement?.type === "logo") setSelectedId(null);
                      }}
                      className="p-1 rounded hover:bg-red-100 text-slate-400 hover:text-red-600 transition-colors shrink-0 cursor-pointer"
                      title="Remove logo from canvas"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>

              {/* Uploaded History */}
              {uploadedLogos.length > 0 && (
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <h5 className="text-[11px] font-bold text-slate-700 uppercase tracking-wider">
                      Your Uploads ({uploadedLogos.length})
                    </h5>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {uploadedLogos.map((logo) => (
                      <div
                        key={logo.id}
                        className="group relative rounded-xl border border-gray-200 hover:border-blue-400 bg-gray-50/60 p-2 flex flex-col items-center justify-center transition-all hover:shadow-xs"
                      >
                        <div
                          onClick={() => handleAddLogoToCanvas(logo.url, logo.name)}
                          className="w-full h-16 flex items-center justify-center cursor-pointer overflow-hidden mb-1"
                          title="Click to add to canvas"
                        >
                          <img
                            src={logo.url}
                            alt={logo.name}
                            className="max-h-full max-w-full object-contain group-hover:scale-105 transition-transform"
                          />
                        </div>
                        <span className="text-[10px] font-medium text-slate-700 truncate w-full text-center">
                          {logo.name}
                        </span>
                        <div className="flex items-center gap-1 mt-1.5 w-full">
                          <button
                            type="button"
                            onClick={() => handleAddLogoToCanvas(logo.url, logo.name)}
                            className="flex-1 py-1 px-1.5 rounded bg-blue-600 hover:bg-blue-700 text-white text-[10px] font-bold text-center transition-colors cursor-pointer"
                          >
                            + Add
                          </button>
                          <button
                            type="button"
                            onClick={() => removeUploadedLogo(logo.id)}
                            className="p-1 rounded hover:bg-red-50 text-slate-400 hover:text-red-500 transition-colors cursor-pointer"
                            title="Remove from history"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Sample Brand Logos */}
              <div>
                <h5 className="text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-2">
                  Sample Brand Logos
                </h5>
                <div className="grid grid-cols-2 gap-2">
                  {SAMPLE_BRAND_LOGOS.map((sample) => {
                    const sampleSrc = sample.url || sample.src || sample.svg;
                    return (
                      <button
                        key={sample.id}
                        type="button"
                        onClick={() => handleAddLogoToCanvas(sampleSrc, sample.name)}
                        className="p-2.5 rounded-xl border border-gray-200 hover:border-amber-400 bg-white hover:bg-amber-50/30 flex flex-col items-center justify-center transition-all text-left shadow-2xs group cursor-pointer"
                      >
                        <div className="w-full h-12 flex items-center justify-center overflow-hidden mb-1 group-hover:scale-105 transition-transform">
                          <img src={sampleSrc} alt={sample.name} className="max-h-full max-w-full object-contain" />
                        </div>
                        <span className="text-[10px] font-bold text-slate-800 text-center truncate w-full">
                          {sample.name}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="p-3 rounded-xl bg-gray-50 border border-gray-200 text-slate-600 text-[11px] leading-relaxed">
                <span className="font-bold text-slate-800 block mb-0.5">💡 Logo Tip:</span>
                For best results on flyers, use PNG or SVG files with transparent backgrounds. You can resize and adjust opacity at any time.
              </div>
            </div>
          )}

          {/* TAB: FESTIVALS */}
          {activeTab === "festivals" && (() => {
            const filteredFestivals = FESTIVAL_THEMES.filter((fest) => {
              const matchesCategory =
                festivalCategoryFilter === "all" ||
                (festivalCategoryFilter === "india" && fest.category === "india") ||
                (festivalCategoryFilter === "world" && fest.category !== "india");

              const query = festivalSearchQuery.trim().toLowerCase();
              const matchesSearch =
                !query ||
                fest.name.toLowerCase().includes(query) ||
                (fest.tagline && fest.tagline.toLowerCase().includes(query)) ||
                (fest.subtitle && fest.subtitle.toLowerCase().includes(query));

              return matchesCategory && matchesSearch;
            });

            const allColorVariationsList = filteredFestivals.flatMap((fest) => {
              const variants = getFestivalColorVariants(fest);
              return variants.map((variant) => ({
                fest,
                variant,
                key: `${fest.id}-${variant.id}`,
              }));
            });

            return (
              <div className="space-y-3.5">
                {/* Header */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                      <span>Festivals &amp; Events</span>
                      <span className="text-amber-500">🎉</span>
                    </h4>
                    <span className="text-[10px] bg-amber-50 text-amber-800 font-bold px-2 py-0.5 rounded-full border border-amber-200 shadow-2xs">
                      {FESTIVAL_THEMES.length} Posters · 36 Colors
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 leading-snug">
                    Preview posters in every festive color. Click any flyer to load it or apply its theme.
                  </p>
                </div>

                {/* Search Bar */}
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={festivalSearchQuery}
                    onChange={(e) => setFestivalSearchQuery(e.target.value)}
                    placeholder="Search Diwali, Holi, Christmas..."
                    className="w-full pl-8 pr-7 py-1.5 bg-gray-50 border border-gray-200 rounded-lg text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-amber-400 focus:bg-white transition-colors"
                  />
                  {festivalSearchQuery && (
                    <button
                      type="button"
                      onClick={() => setFestivalSearchQuery("")}
                      className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5 rounded cursor-pointer"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  )}
                </div>

                {/* View Mode Switcher: Posters vs All Colors vs Cards */}
                <div className="flex items-center gap-1 p-1 bg-gray-100 rounded-lg border border-gray-200 text-[10px] font-bold">
                  <button
                    type="button"
                    onClick={() => setFestivalViewMode("grid")}
                    className={`flex-1 py-1.5 px-1.5 rounded-md text-center transition-all cursor-pointer flex items-center justify-center gap-1 ${
                      festivalViewMode === "grid"
                        ? "bg-white text-slate-900 shadow-xs border border-gray-200 font-black"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                    title="Small thumbnail poster grid like Canva"
                  >
                    <span>🖼️</span>
                    <span>Posters</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setFestivalViewMode("all-colors")}
                    className={`flex-1 py-1.5 px-1.5 rounded-md text-center transition-all cursor-pointer flex items-center justify-center gap-1 ${
                      festivalViewMode === "all-colors"
                        ? "bg-white text-slate-900 shadow-xs border border-gray-200 font-black"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                    title="Every single color variation in its own preview thumbnail"
                  >
                    <span>🎨</span>
                    <span>All Colors ({allColorVariationsList.length})</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setFestivalViewMode("cards")}
                    className={`flex-1 py-1.5 px-1.5 rounded-md text-center transition-all cursor-pointer flex items-center justify-center gap-1 ${
                      festivalViewMode === "cards"
                        ? "bg-white text-slate-900 shadow-xs border border-gray-200 font-black"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                    title="Detailed cards with poster preview, colors & related SVGs"
                  >
                    <span>📋</span>
                    <span>Cards</span>
                  </button>
                </div>

                {/* 1. VIEW MODE: CANVA POSTER GRID (2-column small thumbnail previews) */}
                {festivalViewMode === "grid" && (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-[11px] text-slate-600 px-0.5">
                      <span className="font-bold flex items-center gap-1">
                        <span>Trending Posters</span>
                        <span className="text-amber-500">✨</span>
                      </span>
                      <span className="text-[10px] text-slate-400 font-medium">
                        {filteredFestivals.length} posters · Click to switch colors
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2 max-h-[560px] overflow-y-auto pr-0.5">
                      {filteredFestivals.map((fest) => {
                        const variants = getFestivalColorVariants(fest);
                        return (
                          <FestivalPosterCardCompact
                            key={fest.id}
                            fest={fest}
                            colorVariants={variants}
                            onLoadFlyer={handleLoadFestivalFlyer}
                            onApplyTheme={handleApplyCanvaFestivalTheme}
                          />
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* 2. VIEW MODE: EVERY COLOR PREVIEW (36 color variations) */}
                {festivalViewMode === "all-colors" && (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-[11px] text-slate-600 px-0.5">
                      <span className="font-bold flex items-center gap-1">
                        <span>Every Color Preview</span>
                        <span>🎨</span>
                      </span>
                      <span className="text-[10px] text-slate-400 font-medium">
                        {allColorVariationsList.length} color previews
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2 max-h-[560px] overflow-y-auto pr-0.5">
                      {allColorVariationsList.map((item) => (
                        <FestivalColorThumbnailItem
                          key={item.key}
                          fest={item.fest}
                          colorVariant={item.variant}
                          onSelect={handleLoadFestivalFlyer}
                        />
                      ))}
                    </div>
                  </div>
                )}

                {/* 3. VIEW MODE: DETAILED CARDS */}
                {festivalViewMode === "cards" && (
                  <div className="space-y-3 max-h-[560px] overflow-y-auto pr-0.5">
                    {filteredFestivals.map((fest) => {
                      const variants = getFestivalColorVariants(fest);
                      return (
                        <FestivalPosterCard
                          key={fest.id}
                          fest={fest}
                          colorVariants={variants}
                          onLoadFlyer={handleLoadFestivalFlyer}
                          onApplyTheme={handleApplyCanvaFestivalTheme}
                        />
                      );
                    })}
                  </div>
                )}

              {/* Festive SVGs & Vector Motifs Gallery */}
              <div className="pt-3 border-t border-gray-200">
                <div className="flex items-center justify-between mb-1.5">
                  <h5 className="text-[11px] font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                    <span>✨ Festive SVGs &amp; Badges</span>
                  </h5>
                  <span className="text-[9px] bg-amber-50 text-amber-700 font-bold px-1.5 py-0.5 rounded border border-amber-200">
                    Click to add
                  </span>
                </div>
                <p className="text-[10px] text-slate-500 mb-2.5">
                  Click any authentic festival vector graphic below to place it directly onto your flyer.
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {FESTIVAL_VECTOR_ITEMS.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleAddVector({ ...item, fill: activePresetColor })}
                      className="p-2.5 rounded-xl border border-gray-200 hover:border-amber-400 bg-white hover:bg-amber-50/40 flex flex-col items-center justify-center transition-all group shadow-2xs text-left cursor-pointer"
                      title={`Add ${item.name} to flyer`}
                    >
                      <div className="w-12 h-12 flex items-center justify-center mb-1 group-hover:scale-110 transition-transform">
                        {renderCanvaVector({ ...item, fill: activePresetColor, accent: "#ea580c" })}
                      </div>
                      <span className="text-[10px] font-bold text-slate-800 text-center truncate w-full">
                        {item.name}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          );
        })()}

          {/* TAB: SHADOWS / EDIT IMAGE EFFECTS (Exact Match to Canva Screenshot) */}
          {activeTab === "shadows" && (
            <div className="flex flex-col h-full justify-between select-none">
              <div className="space-y-4">
                {/* Header: < Shadows   Created by Canva   ... */}
                <div className="flex items-center justify-between pb-3 border-b border-gray-200">
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={handleCancelShadow}
                      className="p-1 -ml-1 rounded-md hover:bg-gray-100 text-slate-700 hover:text-slate-950 transition-colors cursor-pointer"
                      title="Back to elements"
                    >
                      <ChevronLeft className="w-5 h-5 text-slate-800" />
                    </button>
                    <div>
                      <h3 className="text-sm font-bold text-slate-900 leading-tight">Shadows</h3>
                      <p className="text-[11px] text-slate-400 font-medium">
                        Created by <span className="underline underline-offset-2 decoration-slate-300">Poster Editor</span>
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={handleResetShadow}
                      className="p-1.5 rounded-md hover:bg-gray-100 text-slate-500 hover:text-slate-800 transition-colors cursor-pointer"
                      title="Reset to defaults"
                    >
                      <MoreHorizontal className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDrawerOpen(false)}
                      className="p-1.5 rounded-md hover:bg-gray-100 text-slate-400 hover:text-slate-700 transition-colors cursor-pointer"
                      title="Close panel"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {!selectedElement ? (
                  <div className="p-4 bg-amber-50 rounded-xl border border-amber-200 text-center text-amber-800 text-xs">
                    <p className="font-semibold mb-1">No Element Selected</p>
                    <p className="text-[11px] text-amber-700">Click any image, sticker, card, or text on the canvas to customize its shadow &amp; outline glow.</p>
                  </div>
                ) : (
                  <div className="space-y-4 pt-1">
                    {/* Size Control (Matching Canva Screenshot: Size | [ 8 ] | slider) */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <label className="text-xs font-semibold text-slate-700">Size</label>
                        <input
                          type="number"
                          min="0"
                          max="100"
                          value={shadowDraft.size}
                          onChange={(e) => {
                            const val = Math.max(0, Math.min(100, parseInt(e.target.value) || 0));
                            handleShadowChange({ size: val });
                          }}
                          className="w-14 px-2 py-1 text-xs font-medium text-center text-slate-800 bg-white border border-gray-300 rounded-md shadow-2xs focus:outline-none focus:border-purple-500"
                        />
                      </div>
                      <input
                        type="range"
                        min="0"
                        max="100"
                        step="1"
                        value={shadowDraft.size}
                        onChange={(e) => handleShadowChange({ size: parseInt(e.target.value) || 0 })}
                        className="w-full accent-purple-600 cursor-pointer h-1.5 bg-gray-200 rounded-lg appearance-none"
                      />
                    </div>

                    {/* Transparency Control (Matching Canva Screenshot: Transparency | [ 100 ] | slider) */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <label className="text-xs font-semibold text-slate-700">Transparency</label>
                        <input
                          type="number"
                          min="0"
                          max="100"
                          value={shadowDraft.transparency}
                          onChange={(e) => {
                            const val = Math.max(0, Math.min(100, parseInt(e.target.value) || 0));
                            handleShadowChange({ transparency: val });
                          }}
                          className="w-14 px-2 py-1 text-xs font-medium text-center text-slate-800 bg-white border border-gray-300 rounded-md shadow-2xs focus:outline-none focus:border-purple-500"
                        />
                      </div>
                      <input
                        type="range"
                        min="0"
                        max="100"
                        step="1"
                        value={shadowDraft.transparency}
                        onChange={(e) => handleShadowChange({ transparency: parseInt(e.target.value) || 0 })}
                        className="w-full accent-purple-600 cursor-pointer h-1.5 bg-gray-200 rounded-lg appearance-none"
                      />
                    </div>

                    {/* Blur Control (Matching Canva Screenshot: Blur | [ 0 ] | slider) */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <label className="text-xs font-semibold text-slate-700">Blur</label>
                        <input
                          type="number"
                          min="0"
                          max="100"
                          value={shadowDraft.blur}
                          onChange={(e) => {
                            const val = Math.max(0, Math.min(100, parseInt(e.target.value) || 0));
                            handleShadowChange({ blur: val });
                          }}
                          className="w-14 px-2 py-1 text-xs font-medium text-center text-slate-800 bg-white border border-gray-300 rounded-md shadow-2xs focus:outline-none focus:border-purple-500"
                        />
                      </div>
                      <input
                        type="range"
                        min="0"
                        max="100"
                        step="1"
                        value={shadowDraft.blur}
                        onChange={(e) => handleShadowChange({ blur: parseInt(e.target.value) || 0 })}
                        className="w-full accent-purple-600 cursor-pointer h-1.5 bg-gray-200 rounded-lg appearance-none"
                      />
                    </div>

                    {/* Color Control (Matching Canva Screenshot: Color | [ Yellow Swatch ]) */}
                    <div className="flex items-center justify-between pt-1">
                      <label className="text-xs font-semibold text-slate-700">Color</label>
                      <div className="flex items-center gap-2">
                        <label
                          htmlFor="canva-shadow-color-picker"
                          style={{ backgroundColor: shadowDraft.color || "#eab308" }}
                          className="w-8 h-8 rounded-lg border-2 border-white shadow-md cursor-pointer ring-1 ring-gray-300 transition-transform hover:scale-105"
                          title="Click to select shadow outline color"
                        />
                        <input
                          id="canva-shadow-color-picker"
                          type="color"
                          value={shadowDraft.color || "#eab308"}
                          onChange={(e) => handleShadowChange({ color: e.target.value })}
                          className="sr-only"
                        />
                      </div>
                    </div>

                    {/* Color Preset Quick Swatches */}
                    <div className="flex items-center justify-end gap-1.5 pt-1">
                      {[
                        { color: "#eab308", title: "Yellow Glow (Screenshot Default)" },
                        { color: "#000000", title: "Black Shadow" },
                        { color: "#7c3aed", title: "Poster Purple" },
                        { color: "#ef4444", title: "Red Outline" },
                        { color: "#3b82f6", title: "Blue Outline" },
                        { color: "#ffffff", title: "White Glow" }
                      ].map((swatch) => (
                        <button
                          key={swatch.color}
                          type="button"
                          onClick={() => handleShadowChange({ color: swatch.color })}
                          style={{ backgroundColor: swatch.color }}
                          className={`w-5 h-5 rounded-full border shadow-2xs transition-transform hover:scale-125 cursor-pointer ${
                            shadowDraft.color === swatch.color ? "ring-2 ring-purple-600 ring-offset-1" : "border-gray-300"
                          }`}
                          title={swatch.title}
                        />
                      ))}
                    </div>

                    {/* Reset Link (Right-aligned purple text, exact match to screenshot) */}
                    <div className="flex justify-end pt-3">
                      <button
                        type="button"
                        onClick={handleResetShadow}
                        className="text-xs font-semibold text-purple-600 hover:text-purple-800 transition-colors cursor-pointer"
                      >
                        Reset
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Bottom Actions: Cancel & Apply (Exact match to Canva Screenshot with purple button) */}
              <div className="pt-4 mt-6 border-t border-gray-200 flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={handleCancelShadow}
                  className="flex-1 py-2 px-3 rounded-lg border border-gray-300 bg-white hover:bg-gray-50 text-slate-700 text-xs font-semibold transition-all cursor-pointer shadow-2xs text-center"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleApplyShadow}
                  className="flex-1 py-2 px-3 rounded-lg bg-purple-600 hover:bg-purple-700 active:scale-[0.98] text-white text-xs font-bold transition-all cursor-pointer shadow-md text-center"
                >
                  Apply
                </button>
              </div>
            </div>
          )}

          {/* TAB: SOCIAL MEDIA LINKS (Studio Presets, Badges & Custom Builder) */}
          {activeTab === "social" && (
            <div className="space-y-4 select-none pb-4">
              {/* Feature Intro Banner */}
              <div className="p-3 rounded-xl bg-gradient-to-r from-blue-500/10 via-indigo-500/10 to-purple-500/10 border border-indigo-200/80 shadow-2xs">
                <div className="flex items-center gap-1.5 mb-1">
                  <Share2 className="w-4 h-4 text-indigo-600" />
                  <span className="text-xs font-bold text-slate-800">Social Media &amp; Handles</span>
                </div>
                <p className="text-[11px] text-slate-600 leading-relaxed">
                  Drop social media icons, profile handle badges, and multi-platform strips onto your flyer artboard.
                </p>
              </div>

              {/* 1. QUICK PRESET STRIPS */}
              <div>
                <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-2 flex items-center justify-between">
                  <span>Quick Presets</span>
                  <span className="text-[10px] text-indigo-600 font-semibold">Ready to Use</span>
                </h4>
                <div className="space-y-2">
                  {/* Preset 1: Modern Social Bar */}
                  <button
                    type="button"
                    onClick={() => handleAddSocialLinks("icons-bar")}
                    className="w-full text-left p-2.5 rounded-xl bg-gray-50 hover:bg-white border border-gray-200 hover:border-indigo-300 hover:shadow-xs transition-all group cursor-pointer"
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-xs font-bold text-slate-800 group-hover:text-indigo-600 transition-colors">
                        Social Icons Bar
                      </span>
                      <span className="text-[10px] bg-indigo-50 text-indigo-700 font-bold px-1.5 py-0.5 rounded-md border border-indigo-200">
                        Popular
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 mb-2">
                      <span className="w-5 h-5 rounded-full bg-gradient-to-tr from-amber-500 to-rose-500 flex items-center justify-center text-white shadow-2xs">
                        <Instagram className="w-3 h-3" />
                      </span>
                      <span className="w-5 h-5 rounded-full bg-[#1877F2] flex items-center justify-center text-white shadow-2xs">
                        <Facebook className="w-3 h-3" />
                      </span>
                      <span className="w-5 h-5 rounded-full bg-black flex items-center justify-center text-white shadow-2xs">
                        <Twitter className="w-3 h-3" />
                      </span>
                      <span className="w-5 h-5 rounded-full bg-[#FF0000] flex items-center justify-center text-white shadow-2xs">
                        <Youtube className="w-3 h-3" />
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-[10px] text-slate-500 font-medium">
                      <span>4 Brand Icons</span>
                      <span className="text-indigo-600 font-bold group-hover:translate-x-0.5 transition-transform flex items-center gap-0.5">
                        + Add to Canvas
                      </span>
                    </div>
                  </button>

                  {/* Preset 2: @Handle Pill Badge */}
                  <button
                    type="button"
                    onClick={() => handleAddSocialLinks("handle-badge")}
                    className="w-full text-left p-2.5 rounded-xl bg-gray-50 hover:bg-white border border-gray-200 hover:border-purple-300 hover:shadow-xs transition-all group cursor-pointer"
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-xs font-bold text-slate-800 group-hover:text-purple-600 transition-colors">
                        @Handle Pill Badge
                      </span>
                      <span className="text-[10px] bg-purple-50 text-purple-700 font-bold px-1.5 py-0.5 rounded-md border border-purple-200">
                        Pill
                      </span>
                    </div>
                    <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-900 text-white text-[11px] font-semibold mb-2 shadow-2xs">
                      <span className="w-4 h-4 rounded-full bg-gradient-to-tr from-amber-500 to-rose-500 flex items-center justify-center text-white">
                        <Instagram className="w-2.5 h-2.5" />
                      </span>
                      <span>@yourbrand</span>
                    </div>
                    <div className="flex items-center justify-between text-[10px] text-slate-500 font-medium">
                      <span>Brand icon + custom handle</span>
                      <span className="text-purple-600 font-bold group-hover:translate-x-0.5 transition-transform">
                        + Add to Canvas
                      </span>
                    </div>
                  </button>

                  {/* Preset 3: Contact & Social Footer Strip */}
                  <button
                    type="button"
                    onClick={() => handleAddSocialLinks("footer-strip")}
                    className="w-full text-left p-2.5 rounded-xl bg-gray-50 hover:bg-white border border-gray-200 hover:border-blue-300 hover:shadow-xs transition-all group cursor-pointer"
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-xs font-bold text-slate-800 group-hover:text-blue-600 transition-colors">
                        Contact &amp; Social Strip
                      </span>
                      <span className="text-[10px] bg-blue-50 text-blue-700 font-bold px-1.5 py-0.5 rounded-md border border-blue-200">
                        Footer
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 mb-2">
                      <span className="text-[11px] font-bold text-slate-700 bg-slate-200/80 px-2 py-0.5 rounded-md">
                        Connect With Us
                      </span>
                      <span className="w-4 h-4 rounded-full bg-[#1877F2] flex items-center justify-center text-white">
                        <Facebook className="w-2.5 h-2.5" />
                      </span>
                      <span className="w-4 h-4 rounded-full bg-[#FF0000] flex items-center justify-center text-white">
                        <Youtube className="w-2.5 h-2.5" />
                      </span>
                      <span className="w-4 h-4 rounded-full bg-[#3b82f6] flex items-center justify-center text-white">
                        <Globe className="w-2.5 h-2.5" />
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-[10px] text-slate-500 font-medium">
                      <span>Title + 4 platforms</span>
                      <span className="text-blue-600 font-bold group-hover:translate-x-0.5 transition-transform">
                        + Add to Canvas
                      </span>
                    </div>
                  </button>

                  {/* Preset 4: Minimal Monochrome Bar */}
                  <button
                    type="button"
                    onClick={() => handleAddSocialLinks("minimal-bar")}
                    className="w-full text-left p-2.5 rounded-xl bg-gray-50 hover:bg-white border border-gray-200 hover:border-slate-400 hover:shadow-xs transition-all group cursor-pointer"
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-xs font-bold text-slate-800 group-hover:text-slate-950 transition-colors">
                        Minimal Monochrome Bar
                      </span>
                      <span className="text-[10px] bg-slate-100 text-slate-700 font-bold px-1.5 py-0.5 rounded-md border border-slate-300">
                        Clean
                      </span>
                    </div>
                    <div className="flex items-center gap-2 mb-2 text-slate-800">
                      <Instagram className="w-4 h-4" />
                      <Twitter className="w-4 h-4" />
                      <Linkedin className="w-4 h-4" />
                      <Globe className="w-4 h-4" />
                    </div>
                    <div className="flex items-center justify-between text-[10px] text-slate-500 font-medium">
                      <span>Borderless sleek icons</span>
                      <span className="text-slate-900 font-bold group-hover:translate-x-0.5 transition-transform">
                        + Add to Canvas
                      </span>
                    </div>
                  </button>
                </div>
              </div>

              {/* 2. SINGLE BRAND BADGES */}
              <div>
                <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-2 flex items-center justify-between">
                  <span>Single Brand Badges</span>
                  <span className="text-[10px] text-slate-400 font-medium">1-Click Add</span>
                </h4>
                <div className="grid grid-cols-4 gap-2">
                  {SOCIAL_PLATFORMS.map((platform) => (
                    <button
                      key={platform.id}
                      type="button"
                      onClick={() =>
                        handleAddSocialLinks("single-platform", {
                          platform: platform.id,
                          name: `${platform.name} Badge`
                        })
                      }
                      className="flex flex-col items-center justify-center p-2 rounded-xl bg-gray-50 hover:bg-white border border-gray-200 hover:border-indigo-400 text-slate-700 hover:text-slate-950 transition-all shadow-2xs hover:shadow-xs group cursor-pointer"
                      title={`Add ${platform.name} Badge to Artboard`}
                    >
                      <div
                        style={{ background: platform.bg }}
                        className="w-7 h-7 rounded-full flex items-center justify-center text-white mb-1 group-hover:scale-110 transition-transform shadow-2xs"
                      >
                        {renderSocialIcon(platform.id, 14)}
                      </div>
                      <span className="text-[9px] font-semibold truncate w-full text-center">
                        {platform.name}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* 3. CUSTOM SOCIAL LINKS BUILDER */}
              <div className="p-3.5 rounded-xl bg-white border border-gray-200 shadow-xs space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                    <Sliders className="w-3.5 h-3.5 text-indigo-600" />
                    <span>Custom Builder</span>
                  </h4>
                  <span className="text-[10px] font-mono text-slate-400">
                    {socialBuilderPlatforms.length} Selected
                  </span>
                </div>

                {/* Handle Input */}
                <div>
                  <label className="text-[10px] uppercase font-bold text-slate-600 block mb-1">
                    Handle / Username / URL
                  </label>
                  <input
                    type="text"
                    value={socialBuilderHandle}
                    onChange={(e) => setSocialBuilderHandle(e.target.value)}
                    placeholder="@yourhandle or website"
                    className="w-full bg-gray-50 border border-gray-300 rounded-lg px-2.5 py-1.5 text-slate-900 outline-none focus:bg-white focus:border-indigo-500 text-xs font-medium shadow-2xs"
                  />
                  <div className="flex items-center gap-2 mt-1.5">
                    <input
                      type="checkbox"
                      id="canva-show-handle-toggle"
                      checked={socialBuilderShowHandle}
                      onChange={(e) => setSocialBuilderShowHandle(e.target.checked)}
                      className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer"
                    />
                    <label htmlFor="canva-show-handle-toggle" className="text-[11px] text-slate-600 cursor-pointer">
                      Show handle text next to icons
                    </label>
                  </div>
                </div>

                {/* Platform Toggle Chips */}
                <div>
                  <label className="text-[10px] uppercase font-bold text-slate-600 block mb-1.5">
                    Select Platforms
                  </label>
                  <div className="grid grid-cols-2 gap-1.5">
                    {SOCIAL_PLATFORMS.map((platform) => {
                      const isSelected = socialBuilderPlatforms.includes(platform.id);
                      return (
                        <button
                          key={platform.id}
                          type="button"
                          onClick={() => {
                            setSocialBuilderPlatforms((prev) =>
                              prev.includes(platform.id)
                                ? prev.length > 1
                                  ? prev.filter((p) => p !== platform.id)
                                  : prev
                                : [...prev, platform.id]
                            );
                          }}
                          className={`flex items-center gap-1.5 px-2 py-1.5 rounded-lg text-[11px] font-medium transition-all border text-left cursor-pointer ${
                            isSelected
                              ? "bg-indigo-50 border-indigo-300 text-indigo-900 font-bold shadow-2xs"
                              : "bg-gray-50 border-gray-200 text-slate-600 hover:bg-gray-100"
                          }`}
                        >
                          <span
                            style={{ background: isSelected ? platform.bg : "#94a3b8" }}
                            className="w-4 h-4 rounded-full flex items-center justify-center text-white shrink-0"
                          >
                            {renderSocialIcon(platform.id, 9)}
                          </span>
                          <span className="truncate flex-1">{platform.name}</span>
                          {isSelected && <Check className="w-3 h-3 text-indigo-600 shrink-0" />}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Style Variant Chips */}
                <div>
                  <label className="text-[10px] uppercase font-bold text-slate-600 block mb-1.5">
                    Style Theme
                  </label>
                  <div className="grid grid-cols-3 gap-1.5">
                    {[
                      { id: "brand", label: "Brand" },
                      { id: "dark", label: "Dark" },
                      { id: "light", label: "Light" },
                      { id: "clay", label: "Clay 3D" },
                      { id: "minimal", label: "Minimal" }
                    ].map((v) => (
                      <button
                        key={v.id}
                        type="button"
                        onClick={() => setSocialBuilderVariant(v.id)}
                        className={`py-1 px-1.5 rounded-lg text-[10px] font-bold border transition-all text-center cursor-pointer ${
                          socialBuilderVariant === v.id
                            ? "bg-indigo-600 text-white border-indigo-600 shadow-2xs"
                            : "bg-gray-50 border-gray-200 text-slate-700 hover:bg-gray-100"
                        }`}
                      >
                        {v.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Icon Shape */}
                <div>
                  <label className="text-[10px] uppercase font-bold text-slate-600 block mb-1.5">
                    Icon Shape
                  </label>
                  <div className="grid grid-cols-3 gap-1.5">
                    {[
                      { id: "circle", label: "Circle" },
                      { id: "rounded", label: "Rounded" },
                      { id: "square", label: "Square" }
                    ].map((s) => (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => setSocialBuilderShape(s.id)}
                        className={`py-1 px-1.5 rounded-lg text-[10px] font-bold border transition-all text-center cursor-pointer ${
                          socialBuilderShape === s.id
                            ? "bg-slate-900 text-white border-slate-900 shadow-2xs"
                            : "bg-gray-50 border-gray-200 text-slate-700 hover:bg-gray-100"
                        }`}
                      >
                        {s.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Add Custom Button */}
                <button
                  type="button"
                  onClick={() =>
                    handleAddSocialLinks("custom", {
                      platforms: socialBuilderPlatforms,
                      handleText: socialBuilderHandle,
                      showHandle: socialBuilderShowHandle,
                      styleVariant: socialBuilderVariant,
                      iconShape: socialBuilderShape,
                      width: socialBuilderShowHandle ? 240 : socialBuilderPlatforms.length * 34 + 20
                    })
                  }
                  className="w-full py-2 px-3 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white text-xs font-bold transition-all shadow-md active:scale-[0.98] flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Custom Links to Artboard</span>
                </button>
              </div>
            </div>
          )}

        </aside>
        )}

        {/* ── ARTBOARD WORKSPACE (Central Canvas Stage) ────────────────── */}
        <main
          className="flex-1 min-w-0 bg-slate-100/90 overflow-auto flex items-center justify-center p-2 sm:p-8 pb-20 md:pb-8 relative no-scrollbar scrollbar-none"
          onPointerDown={(e) => {
            if (justDraggedRef.current) return;
            // Touching or clicking outside the artboard activates artboard outline
            if (!e.target.closest('#canva-artboard') && !e.target.closest('button') && !e.target.closest('input') && !e.target.closest('[role="dialog"]') && !e.target.closest('[data-popover]')) {
              setSelectedId(null);
              setActiveResizePopoverId(null);
              setActiveLayerPopoverId(null);
              setTopLayerMenuOpen(false);
              setTopBarResizeOpen(false);
            }
          }}
          onClick={(e) => {
            if (justDraggedRef.current) return;
            // Clicking outside the artboard activates artboard outline
            if (!e.target.closest('#canva-artboard') && !e.target.closest('button') && !e.target.closest('input') && !e.target.closest('[role="dialog"]') && !e.target.closest('[data-popover]')) {
              setSelectedId(null);
              setActiveResizePopoverId(null);
              setActiveLayerPopoverId(null);
              setTopLayerMenuOpen(false);
              setTopBarResizeOpen(false);
            }
          }}
        >
          {/* Floating Expand Sidebar Button when collapsed */}
          {sidebarCollapsed && (
            <button
              type="button"
              onClick={() => setSidebarCollapsed(false)}
              className="absolute left-3 top-3 z-30 flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-neutral-900/90 hover:bg-neutral-900 text-white text-xs font-semibold shadow-lg border border-neutral-700/80 backdrop-blur-md transition-all hover:scale-105 cursor-pointer group"
              title="Expand sidebar (Ctrl+\)"
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-amber-400">
                <rect width="18" height="18" x="3" y="3" rx="3" />
                <path d="M9 3v18" />
              </svg>
              <span className="text-[11px] text-slate-200 group-hover:text-white font-medium">Show Sidebar</span>
            </button>
          )}

          {/* Floating Expand Properties / Inspector Button when collapsed (Symmetrical to left sidebar) */}
          {inspectorCollapsed && !mobileInspectorOpen && (
            <button
              type="button"
              onClick={() => setInspectorCollapsed(false)}
              className="hidden lg:flex absolute right-3 top-3 z-30 items-center gap-1.5 px-3 py-1.5 rounded-xl bg-neutral-900/90 hover:bg-neutral-900 text-white text-xs font-semibold shadow-lg border border-neutral-700/80 backdrop-blur-md transition-all hover:scale-105 cursor-pointer group"
              title="Expand properties inspector"
            >
              <span className="text-[11px] text-slate-200 group-hover:text-white font-medium">Show Properties</span>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-amber-400">
                <rect width="18" height="18" x="3" y="3" rx="3" />
                <path d="M15 3v18" />
              </svg>
            </button>
          )}

          {/* Ambient Canvas Grid Background */}
          <div className="absolute inset-0 opacity-40 bg-[radial-gradient(#cbd5e1_1.5px,transparent_1.5px)] [background-size:20px_20px] pointer-events-none" />

          {/* FLYER ARTBOARD CONTAINER (size driven by selected aspect ratio) */}
          <div
            ref={canvasRef}
            id="canva-artboard"
            style={{
              width: `${canvasWidth}px`,
              height: `${canvasHeight}px`,
              transform: `scale(${zoom})`,
              transformOrigin: "center center",
              transition: draggingId ? "none" : "transform 0.15s ease-out",
              background: canvasBg,
              backgroundColor: canvasBg?.startsWith("#") ? canvasBg : undefined,
            }}
            className="relative flex-shrink-0 select-none cursor-default bg-white overflow-hidden rounded-xs shadow-2xl ring-1 ring-slate-900/10"
            onPointerDown={(e) => {
              if (justDraggedRef.current) return;
              // Touching canvas surface (not on an element or selection control) activates artboard outline
              if (!e.target.closest('[data-element-id]') && !e.target.closest('[data-selection-ui]') && !e.target.closest('[data-floating-toolbar]')) {
                setSelectedId(null);
                setActiveResizePopoverId(null);
                setActiveLayerPopoverId(null);
                setTopLayerMenuOpen(false);
                setTopBarResizeOpen(false);
              }
            }}
            onClick={(e) => {
              if (justDraggedRef.current) return;
              // Clicking canvas surface (not on an element or selection control) activates artboard outline
              if (!e.target.closest('[data-element-id]') && !e.target.closest('[data-selection-ui]') && !e.target.closest('[data-floating-toolbar]')) {
                e.stopPropagation();
                setSelectedId(null);
                setActiveResizePopoverId(null);
                setActiveLayerPopoverId(null);
                setTopLayerMenuOpen(false);
                setTopBarResizeOpen(false);
              }
            }}
          >
            {/* SVG Elements Rendered Live */}
            <svg
              id="canva-artboard-svg"
              viewBox={`0 0 ${canvasWidth} ${canvasHeight}`}
              className="w-full h-full absolute inset-0 pointer-events-none overflow-hidden"
              xmlns="http://www.w3.org/2000/svg"
            >
              {/* Background */}
              <rect id="canva-artboard-bg-rect" width={canvasWidth} height={canvasHeight} fill={canvasBg?.startsWith("#") ? canvasBg : "none"} />
            </svg>

            {/* DYNAMIC CANVAS ELEMENTS */}
            {elements.map((el) => {
              if (el.hidden) return null;
              const isSelected = el.id === selectedId;
              const isDragging = el.id === draggingId;

              return (
                <div
                  key={el.id}
                  data-element-id={el.id}
                  onPointerDown={(e) => {
                    if (el.locked) {
                      e.stopPropagation();
                      setSelectedId(el.id);
                      return;
                    }
                    handlePointerDownElement(e, el);
                  }}
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedId(el.id);
                  }}
                  style={{
                    position: "absolute",
                    left: `${el.x}px`,
                    top: `${el.y}px`,
                    width: el.width ? `${el.width}px` : "auto",
                    height: el.height ? `${el.height}px` : "auto",
                    zIndex: isDragging ? 9999 : (isSelected ? 900 : (el.zIndex || 10)),
                    cursor: el.locked ? "default" : isDragging ? "grabbing" : "grab",
                    userSelect: isDragging ? "none" : undefined,
                    touchAction: "none",
                  }}
                  className={`transition-shadow ${
                    isSelected
                      ? (el.locked ? "ring-2 ring-amber-500 ring-offset-1 rounded-xs" : "ring-2 ring-blue-500 ring-offset-1 rounded-xs")
                      : "hover:ring-1 hover:ring-blue-300/50"
                  }`}
                >
                  {/* Selection handles (corners + edge midpoints, Canva-style) */}
                  {isSelected && (
                    <div data-export-ignore="true" data-selection-ui="true" className="contents">
                      {el.locked && (
                        <div
                          className="absolute -top-3.5 -right-3.5 w-7 h-7 bg-amber-500 text-slate-950 rounded-full flex items-center justify-center shadow-md z-40 cursor-pointer"
                          onClick={() => handleLayerAction(el.id, "toggle-lock")}
                          title="Locked layer (Click to unlock)"
                        >
                          <Lock className="w-3.5 h-3.5" />
                        </div>
                      )}
                      {!el.locked && (
                        <>
                      {/* 4 Corner Resize Handles with touch-action: none and 28px touch hit areas */}
                      {/* NW: Top-Left */}
                      <div
                        onPointerDown={(e) => handlePointerDownResize(e, el, "nw")}
                        onClick={(e) => e.stopPropagation()}
                        style={{ touchAction: "none" }}
                        className="absolute -top-3.5 -left-3.5 w-7 h-7 flex items-center justify-center cursor-nwse-resize z-40 select-none group/handle"
                        title="Drag to resize (Top-Left)"
                      >
                        <span className="w-2.5 h-2.5 bg-white border-2 border-blue-600 rounded-full shadow-md group-hover/handle:scale-125 transition-transform" />
                      </div>

                      {/* NE: Top-Right */}
                      <div
                        onPointerDown={(e) => handlePointerDownResize(e, el, "ne")}
                        onClick={(e) => e.stopPropagation()}
                        style={{ touchAction: "none" }}
                        className="absolute -top-3.5 -right-3.5 w-7 h-7 flex items-center justify-center cursor-nesw-resize z-40 select-none group/handle"
                        title="Drag to resize (Top-Right)"
                      >
                        <span className="w-2.5 h-2.5 bg-white border-2 border-blue-600 rounded-full shadow-md group-hover/handle:scale-125 transition-transform" />
                      </div>

                      {/* SW: Bottom-Left */}
                      <div
                        onPointerDown={(e) => handlePointerDownResize(e, el, "sw")}
                        onClick={(e) => e.stopPropagation()}
                        style={{ touchAction: "none" }}
                        className="absolute -bottom-3.5 -left-3.5 w-7 h-7 flex items-center justify-center cursor-nesw-resize z-40 select-none group/handle"
                        title="Drag to resize (Bottom-Left)"
                      >
                        <span className="w-2.5 h-2.5 bg-white border-2 border-blue-600 rounded-full shadow-md group-hover/handle:scale-125 transition-transform" />
                      </div>

                      {/* SE: Bottom-Right */}
                      <div
                        onPointerDown={(e) => handlePointerDownResize(e, el, "se")}
                        onClick={(e) => e.stopPropagation()}
                        style={{ touchAction: "none" }}
                        className="absolute -bottom-3.5 -right-3.5 w-7 h-7 flex items-center justify-center cursor-nwse-resize z-40 select-none group/handle"
                        title="Drag to resize (Bottom-Right)"
                      >
                        <span className="w-2.5 h-2.5 bg-white border-2 border-blue-600 rounded-full shadow-md group-hover/handle:scale-125 transition-transform" />
                      </div>

                      {/* 4 Edge Midpoint Handles */}
                      {/* Top (N) */}
                      <div
                        onPointerDown={(e) => handlePointerDownResize(e, el, "n")}
                        onClick={(e) => e.stopPropagation()}
                        style={{ touchAction: "none" }}
                        className="absolute -top-3.5 left-1/2 -translate-x-1/2 w-7 h-7 flex items-center justify-center cursor-ns-resize z-40 select-none group/handle"
                        title="Drag to resize height (Top)"
                      >
                        <span className="w-4 h-1.5 bg-white border border-blue-600 rounded-full shadow-xs group-hover/handle:scale-125 transition-transform" />
                      </div>

                      {/* Bottom (S) */}
                      <div
                        onPointerDown={(e) => handlePointerDownResize(e, el, "s")}
                        onClick={(e) => e.stopPropagation()}
                        style={{ touchAction: "none" }}
                        className="absolute -bottom-3.5 left-1/2 -translate-x-1/2 w-7 h-7 flex items-center justify-center cursor-ns-resize z-40 select-none group/handle"
                        title="Drag to resize height (Bottom)"
                      >
                        <span className="w-4 h-1.5 bg-white border border-blue-600 rounded-full shadow-xs group-hover/handle:scale-125 transition-transform" />
                      </div>

                      {/* Left (W) */}
                      <div
                        onPointerDown={(e) => handlePointerDownResize(e, el, "w")}
                        onClick={(e) => e.stopPropagation()}
                        style={{ touchAction: "none" }}
                        className="absolute -left-3.5 top-1/2 -translate-y-1/2 w-7 h-7 flex items-center justify-center cursor-ew-resize z-40 select-none group/handle"
                        title="Drag to resize width (Left)"
                      >
                        <span className="w-1.5 h-4 bg-white border border-blue-600 rounded-full shadow-xs group-hover/handle:scale-125 transition-transform" />
                      </div>

                      {/* Right (E) */}
                      <div
                        onPointerDown={(e) => handlePointerDownResize(e, el, "e")}
                        onClick={(e) => e.stopPropagation()}
                        style={{ touchAction: "none" }}
                        className="absolute -right-3.5 top-1/2 -translate-y-1/2 w-7 h-7 flex items-center justify-center cursor-ew-resize z-40 select-none group/handle"
                        title="Drag to resize width (Right)"
                      >
                        <span className="w-1.5 h-4 bg-white border border-blue-600 rounded-full shadow-xs group-hover/handle:scale-125 transition-transform" />
                      </div>

                      {/* Live Floating Resize HUD Pill (Visible while dragging resize handles) */}
                      {resizingId === el.id && resizeHudInfo && (() => {
                        const { isBottom } = getElementPlacement(el, canvasWidth, canvasHeight);
                        return (
                          <div
                            data-export-ignore="true"
                            data-resize-hud="true"
                            style={{
                              ...(isBottom
                                ? { bottom: "calc(100% + 14px)", top: "auto" }
                                : { top: "calc(100% + 14px)", bottom: "auto" }),
                              left: "50%",
                              transform: "translateX(-50%)",
                            }}
                            className="absolute z-50 bg-blue-600 text-white font-mono text-[11px] font-bold px-3 py-1 rounded-full shadow-xl border border-blue-400 flex items-center gap-1.5 pointer-events-none whitespace-nowrap animate-pulse"
                          >
                            <Maximize2 className="w-3 h-3" />
                            <span>{Math.round(resizeHudInfo.width)} × {Math.round(resizeHudInfo.height)} px</span>
                            {resizeHudInfo.fontSize && (
                              <span className="bg-blue-800/90 px-1.5 py-0.2 rounded text-[10px]">
                                {Math.round(resizeHudInfo.fontSize)}px
                              </span>
                            )}
                          </div>
                        );
                      })()}
                        </>
                      )}

                      {/* Floating Contextual Mini-Toolbar with explicit "Resize" option (Smart Tooltip Placement) */}
                      {resizingId !== el.id && (() => {
                        const { isBottom, isLeft, isRight, spaceBelow } = getElementPlacement(el, canvasWidth, canvasHeight);

                        // Toolbar placement relative to element:
                        // - If element is on bottom: toolbar is on TOP of element.
                        // - If element is on top: toolbar is on BOTTOM of element.
                        // - If element is on right: toolbar aligns right (expands leftward).
                        // - If element is on left: toolbar aligns left (expands rightward).
                        const toolbarStyle = {
                          position: "absolute",
                          zIndex: 50,
                          ...(isBottom
                            ? { bottom: "calc(100% + 14px)", top: "auto" }
                            : { top: "calc(100% + 14px)", bottom: "auto" }),
                          ...(isLeft
                            ? { left: "0px", right: "auto", transform: "none" }
                            : isRight
                            ? { right: "0px", left: "auto", transform: "none" }
                            : { left: "50%", right: "auto", transform: "translateX(-50%)" }),
                        };

                        // Popover placement relative to toolbar:
                        // - If toolbar is on top of element, popover drops DOWN from toolbar into the element (so it never overlaps buttons/content below!).
                        // - If element is near bottom edge (spaceBelow < 120): popover opens UPWARDS.
                        // - Otherwise: popover opens DOWNWARDS.
                        const popoverIsUp = spaceBelow < 120;
                        const popoverStyle = {
                          position: "absolute",
                          zIndex: 60,
                          ...(popoverIsUp
                            ? { bottom: "calc(100% + 8px)", top: "auto" }
                            : { top: "calc(100% + 8px)", bottom: "auto" }),
                          ...(isLeft
                            ? { left: "0px", right: "auto", transform: "none" }
                            : isRight
                            ? { right: "0px", left: "auto", transform: "none" }
                            : { left: "50%", right: "auto", transform: "translateX(-50%)" }),
                        };

                        return (
                          <div
                            data-floating-toolbar="true"
                            data-export-ignore="true"
                            data-selection-ui="true"
                            onPointerDown={(e) => e.stopPropagation()}
                            onClick={(e) => e.stopPropagation()}
                            style={toolbarStyle}
                            className="flex items-center gap-1.5 bg-slate-900 text-white px-2.5 py-1.5 rounded-xl shadow-2xl border border-slate-700 text-xs select-none pointer-events-auto whitespace-nowrap z-50"
                          >
                            {/* Layer label */}
                            <span className="text-[10px] font-bold text-amber-400 uppercase px-1.5 py-0.5 rounded bg-amber-400/10 border border-amber-400/20 max-w-[90px] truncate">
                              {el.type === "text" ? "Text" : el.type === "logo" || el.type === "image" ? "Logo" : el.name || "Element"}
                            </span>

                            {/* Explicit "Resize" Button & Popover */}
                            <div className="relative">
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setActiveResizePopoverId(activeResizePopoverId === el.id ? null : el.id);
                                  setActiveLayerPopoverId(null);
                                  setTopBarResizeOpen(false);
                                }}
                                className={`flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                                  activeResizePopoverId === el.id
                                    ? "bg-blue-600 text-white shadow-sm"
                                    : "bg-slate-800 hover:bg-slate-700 text-slate-100 hover:text-white border border-slate-700"
                                }`}
                                title="Resize Element"
                              >
                                <Maximize2 className="w-3.5 h-3.5 text-blue-400" />
                                <span>Resize</span>
                                <span className="font-mono text-[9px] text-slate-300 bg-slate-950/70 px-1 rounded border border-slate-700/50">
                                  {Math.round(el.width || 0)}×{Math.round(el.height || 0)}
                                </span>
                              </button>

                              {/* Touch-Friendly Resize Popover with Tooltip Arrow */}
                              {activeResizePopoverId === el.id && (
                                <div
                                  onPointerDown={(e) => e.stopPropagation()}
                                  onClick={(e) => e.stopPropagation()}
                                  style={popoverStyle}
                                  className="w-72 bg-slate-950 border border-slate-700 rounded-2xl p-3.5 shadow-2xl text-slate-100 space-y-3 pointer-events-auto z-60"
                                >
                                  {/* Tooltip Arrow Indicator */}
                                  {popoverIsUp ? (
                                    <span
                                      style={{
                                        left: isLeft ? "28px" : isRight ? "calc(100% - 28px)" : "50%",
                                        transform: isLeft || isRight ? "none" : "translateX(-50%)",
                                      }}
                                      className="absolute -bottom-1.5 w-3 h-3 rotate-45 bg-slate-950 border-r border-b border-slate-700 pointer-events-none"
                                    />
                                  ) : (
                                    <span
                                      style={{
                                        left: isLeft ? "28px" : isRight ? "calc(100% - 28px)" : "50%",
                                        transform: isLeft || isRight ? "none" : "translateX(-50%)",
                                      }}
                                      className="absolute -top-1.5 w-3 h-3 rotate-45 bg-slate-950 border-l border-t border-slate-700 pointer-events-none"
                                    />
                                  )}

                                  <div className="flex items-center justify-between pb-1 border-b border-slate-800">
                                    <div className="flex items-center gap-1.5">
                                      <Maximize2 className="w-3.5 h-3.5 text-blue-400" />
                                      <span className="text-xs font-bold uppercase tracking-wider text-slate-200">Resize Element</span>
                                    </div>
                                    <button
                                      type="button"
                                      onClick={() => setActiveResizePopoverId(null)}
                                      className="p-1 text-slate-400 hover:text-white rounded-md hover:bg-slate-800 transition-colors cursor-pointer"
                                    >
                                      ✕
                                    </button>
                                  </div>

                                  {/* Quick Size Presets */}
                                  <div>
                                    <label className="text-[10px] uppercase font-bold text-slate-400 block mb-1.5">Size Presets</label>
                                    <div className="grid grid-cols-6 gap-1">
                                      {[
                                        { label: "XS", scale: 0.75, title: "75%" },
                                        { label: "S", scale: 0.9, title: "90%" },
                                        { label: "M", scale: 1.0, title: "100% Reset" },
                                        { label: "L", scale: 1.25, title: "125%" },
                                        { label: "XL", scale: 1.5, title: "150%" },
                                        { label: "2X", scale: 2.0, title: "200%" },
                                      ].map((preset) => (
                                        <button
                                          key={preset.label}
                                          type="button"
                                          onClick={() => handlePresetScaleElement(el.id, preset.scale)}
                                          title={preset.title}
                                          className="py-1 px-1 text-center rounded-lg bg-slate-800 hover:bg-blue-600 text-slate-200 hover:text-white text-[10px] font-bold border border-slate-700 hover:border-blue-500 transition-colors cursor-pointer"
                                        >
                                          {preset.label}
                                        </button>
                                      ))}
                                    </div>
                                  </div>

                                  {/* Touch Steppers */}
                                  <div>
                                    <label className="text-[10px] uppercase font-bold text-slate-400 block mb-1.5">Step Resize</label>
                                    <div className="grid grid-cols-2 gap-2">
                                      <button
                                        type="button"
                                        onClick={() => handleStepScaleElement(el.id, -0.1)}
                                        className="py-1.5 px-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white text-xs font-bold border border-slate-700 flex items-center justify-center gap-1 transition-colors cursor-pointer"
                                      >
                                        <span>-10%</span>
                                        <span className="text-[10px] text-slate-400">Smaller</span>
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => handleStepScaleElement(el.id, 0.1)}
                                        className="py-1.5 px-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white text-xs font-bold border border-slate-700 flex items-center justify-center gap-1 transition-colors cursor-pointer"
                                      >
                                        <span>+10%</span>
                                        <span className="text-[10px] text-slate-400">Bigger</span>
                                      </button>
                                    </div>
                                  </div>

                                  {/* Dimensions */}
                                  <div className="grid grid-cols-2 gap-2 pt-1 border-t border-slate-800">
                                    <div>
                                      <label className="text-[10px] text-slate-400 uppercase font-bold block mb-1">Width (px)</label>
                                      <input
                                        type="number"
                                        min="20"
                                        max={canvasWidth + 100}
                                        value={Math.round(el.width || 0)}
                                        onChange={(e) => handleDirectDimensionChange(el.id, "width", e.target.value)}
                                        className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2 py-1 text-slate-100 font-mono text-xs focus:border-blue-400 outline-none"
                                      />
                                    </div>
                                    <div>
                                      <label className="text-[10px] text-slate-400 uppercase font-bold block mb-1">Height (px)</label>
                                      <input
                                        type="number"
                                        min="15"
                                        max={canvasHeight + 100}
                                        value={Math.round(el.height || 0)}
                                        onChange={(e) => handleDirectDimensionChange(el.id, "height", e.target.value)}
                                        className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2 py-1 text-slate-100 font-mono text-xs focus:border-blue-400 outline-none"
                                      />
                                    </div>
                                  </div>
                                </div>
                              )}
                            </div>

                            {/* Explicit "Layer" Button & Popover */}
                            <div className="relative">
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setActiveLayerPopoverId(activeLayerPopoverId === el.id ? null : el.id);
                                  setActiveResizePopoverId(null);
                                  setTopBarResizeOpen(false);
                                }}
                                className={`flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                                  activeLayerPopoverId === el.id
                                    ? "bg-amber-500 text-slate-950 font-bold shadow-sm"
                                    : "bg-slate-800 hover:bg-slate-700 text-slate-100 hover:text-white border border-slate-700"
                                }`}
                                title="Layer & Stacking Order"
                              >
                                <Layers className="w-3.5 h-3.5 text-amber-400" />
                                <span>Layer</span>
                                <span className="font-mono text-[9px] text-amber-300 bg-amber-950/70 px-1 rounded border border-amber-500/30">
                                  z:{el.zIndex || 10}
                                </span>
                              </button>

                              {/* Touch-Friendly Layer Popover with Tooltip Arrow */}
                              {activeLayerPopoverId === el.id && (
                                <div
                                  onPointerDown={(e) => e.stopPropagation()}
                                  onClick={(e) => e.stopPropagation()}
                                  style={popoverStyle}
                                  className="w-64 bg-slate-950 border border-slate-700 rounded-2xl p-3.5 shadow-2xl text-slate-100 space-y-2.5 pointer-events-auto z-60"
                                >
                                  {/* Tooltip Arrow Indicator */}
                                  {popoverIsUp ? (
                                    <span
                                      style={{
                                        left: isLeft ? "28px" : isRight ? "calc(100% - 28px)" : "50%",
                                        transform: isLeft || isRight ? "none" : "translateX(-50%)",
                                      }}
                                      className="absolute -bottom-1.5 w-3 h-3 rotate-45 bg-slate-950 border-r border-b border-slate-700 pointer-events-none"
                                    />
                                  ) : (
                                    <span
                                      style={{
                                        left: isLeft ? "28px" : isRight ? "calc(100% - 28px)" : "50%",
                                        transform: isLeft || isRight ? "none" : "translateX(-50%)",
                                      }}
                                      className="absolute -top-1.5 w-3 h-3 rotate-45 bg-slate-950 border-l border-t border-slate-700 pointer-events-none"
                                    />
                                  )}

                                  <div className="flex items-center justify-between pb-1 border-b border-slate-800">
                                    <div className="flex items-center gap-1.5">
                                      <Layers className="w-3.5 h-3.5 text-amber-400" />
                                      <span className="text-xs font-bold uppercase tracking-wider text-slate-200">Layer Position</span>
                                    </div>
                                    <button
                                      type="button"
                                      onClick={() => setActiveLayerPopoverId(null)}
                                      className="p-1 text-slate-400 hover:text-white rounded-md hover:bg-slate-800 transition-colors cursor-pointer"
                                    >
                                      ✕
                                    </button>
                                  </div>

                                  {/* 4 Stacking Actions */}
                                  <div className="space-y-1">
                                    <button
                                      type="button"
                                      onClick={() => handleLayerAction(el.id, "front")}
                                      className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-amber-500 hover:text-slate-950 text-slate-200 text-xs font-semibold transition-colors cursor-pointer border border-slate-800 hover:border-amber-400 group"
                                    >
                                      <div className="flex items-center gap-2">
                                        <ArrowUpToLine className="w-3.5 h-3.5 text-amber-400 group-hover:text-slate-950" />
                                        <span>Bring to front</span>
                                      </div>
                                      <span className="text-[10px] font-mono text-slate-500 group-hover:text-slate-800">Shift + ]</span>
                                    </button>

                                    <button
                                      type="button"
                                      onClick={() => handleLayerAction(el.id, "forward")}
                                      className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-200 hover:text-white text-xs font-semibold transition-colors cursor-pointer border border-slate-800 group"
                                    >
                                      <div className="flex items-center gap-2">
                                        <ChevronUp className="w-3.5 h-3.5 text-blue-400" />
                                        <span>Bring forward</span>
                                      </div>
                                      <span className="text-[10px] font-mono text-slate-500 group-hover:text-slate-400">]</span>
                                    </button>

                                    <button
                                      type="button"
                                      onClick={() => handleLayerAction(el.id, "backward")}
                                      className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-200 hover:text-white text-xs font-semibold transition-colors cursor-pointer border border-slate-800 group"
                                    >
                                      <div className="flex items-center gap-2">
                                        <ChevronDown className="w-3.5 h-3.5 text-blue-400" />
                                        <span>Send backward</span>
                                      </div>
                                      <span className="text-[10px] font-mono text-slate-500 group-hover:text-slate-400">[</span>
                                    </button>

                                    <button
                                      type="button"
                                      onClick={() => handleLayerAction(el.id, "back")}
                                      className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-200 hover:text-white text-xs font-semibold transition-colors cursor-pointer border border-slate-800 group"
                                    >
                                      <div className="flex items-center gap-2">
                                        <ArrowDownToLine className="w-3.5 h-3.5 text-purple-400" />
                                        <span>Send to back</span>
                                      </div>
                                      <span className="text-[10px] font-mono text-slate-500 group-hover:text-slate-400">Shift + [</span>
                                    </button>
                                  </div>

                                  {/* Stepper + Lock/Hide Actions */}
                                  <div className="flex items-center justify-between pt-1.5 border-t border-slate-800">
                                    <div className="flex items-center gap-1">
                                      <button
                                        type="button"
                                        onClick={() => handleLayerAction(el.id, "toggle-lock")}
                                        className={`p-1 rounded text-xs font-semibold border cursor-pointer ${
                                          el.locked
                                            ? "bg-amber-500/20 text-amber-300 border-amber-500/40"
                                            : "bg-slate-900 hover:bg-slate-800 text-slate-300 border-slate-800"
                                        }`}
                                        title={el.locked ? "Unlock layer" : "Lock layer"}
                                      >
                                        {el.locked ? <Lock className="w-3 h-3" /> : <Unlock className="w-3 h-3" />}
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => handleLayerAction(el.id, "toggle-visibility")}
                                        className={`p-1 rounded text-xs font-semibold border cursor-pointer ${
                                          el.hidden
                                            ? "bg-rose-500/20 text-rose-300 border-rose-500/40"
                                            : "bg-slate-900 hover:bg-slate-800 text-slate-300 border-slate-800"
                                        }`}
                                        title={el.hidden ? "Unhide layer" : "Hide layer"}
                                      >
                                        {el.hidden ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                                      </button>
                                    </div>

                                    <div className="flex items-center gap-1">
                                      <button
                                        type="button"
                                        onClick={() => handleLayerAction(el.id, "backward")}
                                        className="w-5 h-5 rounded bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 flex items-center justify-center font-bold text-xs cursor-pointer"
                                        title="Decrease Z"
                                      >
                                        -
                                      </button>
                                      <span className="font-mono text-xs font-bold text-amber-400 px-1.5 py-0.5 bg-slate-900 rounded border border-slate-800 min-w-[28px] text-center">
                                        {el.zIndex || 10}
                                      </span>
                                      <button
                                        type="button"
                                        onClick={() => handleLayerAction(el.id, "forward")}
                                        className="w-5 h-5 rounded bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 flex items-center justify-center font-bold text-xs cursor-pointer"
                                        title="Increase Z"
                                      >
                                        +
                                      </button>
                                    </div>
                                  </div>

                                  {/* Open full Layers panel */}
                                  <div className="pt-1 border-t border-slate-800">
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setActiveLayerPopoverId(null);
                                        setActiveTab("layers");
                                        setDrawerOpen(true);
                                      }}
                                      className="w-full py-1.5 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 hover:text-amber-200 text-xs font-bold border border-amber-500/30 flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                                    >
                                      <Layers className="w-3.5 h-3.5 text-amber-400" />
                                      <span>Show All Layers Panel</span>
                                    </button>
                                  </div>
                                </div>
                              )}
                            </div>

                            {/* Quick Stepper [-] [+] */}
                            <div className="flex items-center bg-slate-800 rounded-lg border border-slate-700 overflow-hidden">
                              <button
                                type="button"
                                onClick={() => handleStepScaleElement(el.id, -0.1)}
                                className="px-2 py-0.5 hover:bg-slate-700 text-slate-300 hover:text-white font-bold cursor-pointer"
                                title="Shrink (-10%)"
                              >
                                -
                              </button>
                              <button
                                type="button"
                                onClick={() => handleStepScaleElement(el.id, 0.1)}
                                className="px-2 py-0.5 hover:bg-slate-700 text-slate-300 hover:text-white font-bold cursor-pointer"
                                title="Enlarge (+10%)"
                              >
                                +
                              </button>
                            </div>

                            {/* Shadows / Outline Glow (Edit Image Effect) */}
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleOpenShadows();
                              }}
                              className={`p-1 rounded cursor-pointer transition-colors ${
                                el.shadow?.enabled
                                  ? "bg-purple-900/80 text-purple-300 hover:bg-purple-800"
                                  : "hover:bg-slate-800 text-slate-300 hover:text-white"
                              }`}
                              title="Shadow & Outline Glow Effect"
                            >
                              <Sparkles className="w-3.5 h-3.5" />
                            </button>

                            <div className="h-3.5 w-px bg-slate-700 mx-0.5" />

                            {/* Duplicate */}
                            <button
                              type="button"
                              onClick={handleDuplicate}
                              className="p-1 hover:bg-slate-800 text-slate-300 hover:text-white rounded cursor-pointer transition-colors"
                              title="Duplicate Element"
                            >
                              <Copy className="w-3.5 h-3.5" />
                            </button>

                            {/* Delete */}
                            <button
                              type="button"
                              onClick={handleDelete}
                              className="p-1 hover:bg-red-950/80 text-red-400 hover:text-red-300 rounded cursor-pointer transition-colors"
                              title="Delete Element"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        );
                      })()}
                    </div>
                  )}

                  {/* ── ELEMENT VISUAL CONTENT (Wrapped with Canva Shadow & Outline Glow Filter) ── */}
                  <div className="w-full h-full" style={el.type === "text" && !el.bg ? undefined : computeShadowStyle(el.shadow, false)}>
                    {/* ── TEXT ELEMENT RENDERING ── */}
                  {el.type === "text" && (
                    <div
                      contentEditable
                      suppressContentEditableWarning
                      onFocus={() => setSelectedId(el.id)}
                      onClick={(e) => e.stopPropagation()}
                      onBlur={(e) => updateElementProperty(el.id, "text", e.currentTarget.textContent)}
                      style={{
                        fontFamily: el.fontFamily || "Inter, sans-serif",
                        fontSize: `${el.fontSize || 14}px`,
                        fontWeight: el.fontWeight || "normal",
                        color: el.color || "#0f172a",
                        textAlign: el.textAlign || "left",
                        lineHeight: el.lineHeight || 1.2,
                        letterSpacing: el.letterSpacing ? `${el.letterSpacing}px` : "normal",
                        backgroundColor: el.bg || "transparent",
                        border: el.border || undefined,
                        borderRadius: el.borderRadius ? `${el.borderRadius}px` : "0px",
                        padding: el.bg || el.border ? "4px 10px" : "0",
                        display: el.textAlign === "center" ? "flex" : undefined,
                        flexDirection: el.textAlign === "center" ? "column" : undefined,
                        alignItems: el.textAlign === "center" ? "center" : undefined,
                        justifyContent: el.textAlign === "center" ? "center" : undefined,
                        whiteSpace: "pre-line",
                        ...(el.type === "text" && !el.bg ? computeShadowStyle(el.shadow, true, el.color || "#0f172a") : {})
                      }}
                      className="outline-none w-full h-full select-text cursor-text"
                    >
                      {el.text}
                    </div>
                  )}

                  {/* ── SHAPE POLYGON (Angle Banner & Slants) ── */}
                  {el.type === "shape-polygon" && (
                    <svg viewBox={el.viewBox || "0 0 500 300"} preserveAspectRatio="none" className="w-full h-full pointer-events-none">
                      {el.points ? (
                        <polygon points={el.points} fill={el.fill} opacity={el.opacity || 1} />
                      ) : (
                        <path d={el.d || "M 0 0 Q 250 -10 500 -20 L 500 220 L 320 230 L 0 190 Z"} fill={el.fill} opacity={el.opacity || 1} />
                      )}
                    </svg>
                  )}

                  {/* ── FEATURE CARD (Industry Value Propositions) ── */}
                  {el.type === "feature-card" && (
                    <div
                      className="w-full h-full p-2.5 rounded-lg flex flex-col justify-center select-text shadow-xs"
                      style={{
                        backgroundColor: el.bg || "#ffffff",
                        border: el.border || "1px solid #e2e8f0",
                        borderRadius: `${el.borderRadius || 8}px`,
                      }}
                    >
                      <div className="flex items-center gap-1.5 mb-1">
                        <span
                          className="text-[9px] font-black text-white px-1.5 py-0.5 rounded shrink-0"
                          style={{ backgroundColor: el.accentColor || "#0284c7" }}
                        >
                          {el.step || "01"}
                        </span>
                        <span
                          contentEditable
                          suppressContentEditableWarning
                          onBlur={(e) => updateElementProperty(el.id, "title", e.currentTarget.textContent)}
                          className="text-xs font-bold text-slate-900 truncate outline-none cursor-text w-full"
                        >
                          {el.title}
                        </span>
                      </div>
                      <div
                        contentEditable
                        suppressContentEditableWarning
                        onBlur={(e) => updateElementProperty(el.id, "desc", e.currentTarget.textContent)}
                        className="text-[10px] text-slate-500 leading-tight outline-none cursor-text line-clamp-2"
                      >
                        {el.desc}
                      </div>
                    </div>
                  )}

                  {/* ── BADGE RIBBON (Pill / Streamer) ── */}
                  {el.type === "badge-ribbon" && (
                    <div
                      contentEditable
                      suppressContentEditableWarning
                      onBlur={(e) => updateElementProperty(el.id, "text", e.currentTarget.textContent)}
                      className="w-full h-full flex items-center justify-center font-bold text-xs tracking-wider outline-none cursor-text select-text px-2 shadow-xs"
                      style={{
                        backgroundColor: el.bg || "#0284c7",
                        color: el.color || "#ffffff",
                        borderRadius: `${el.borderRadius || 6}px`,
                        fontSize: `${el.fontSize || 11}px`,
                        fontFamily: el.fontFamily || "Inter, sans-serif",
                      }}
                    >
                      {el.text}
                    </div>
                  )}

                  {/* ── CTA BUTTON ── */}
                  {el.type === "cta-button" && (
                    <div
                      contentEditable
                      suppressContentEditableWarning
                      onBlur={(e) => updateElementProperty(el.id, "text", e.currentTarget.textContent)}
                      className="w-full h-full flex items-center justify-center font-black text-sm tracking-wide shadow-md outline-none cursor-text select-text px-3"
                      style={{
                        backgroundColor: el.bg || "#0284c7",
                        color: el.color || "#ffffff",
                        borderRadius: `${el.borderRadius || 12}px`,
                        fontSize: `${el.fontSize || 13}px`,
                        fontFamily: el.fontFamily || "Inter, sans-serif",
                        letterSpacing: el.letterSpacing ? `${el.letterSpacing}px` : "0.5px",
                      }}
                    >
                      {el.text}
                    </div>
                  )}

                  {/* ── FRAME BORDER ── */}
                  {el.type === "frame-border" && (
                    <div
                      className="w-full h-full pointer-events-none"
                      style={{
                        border: `${el.borderWidth || 2}px solid ${el.borderColor || "#d97706"}`,
                        boxShadow: `inset 0 0 0 3px ${el.borderColor || "#d97706"}`,
                      }}
                    />
                  )}

                  {/* ── SPEAKER PROFILE CARD (2024 Business Conference) ── */}
                  {el.type === "speaker-card" && (
                    <div className="w-full h-full flex flex-col items-center justify-center p-1 text-center select-text">
                      <div className="w-18 h-18 mb-2 flex items-center justify-center drop-shadow-md select-none pointer-events-none" style={{ width: "72px", height: "72px" }}>
                        <svg viewBox="0 0 72 72" className="w-full h-full overflow-visible" xmlns="http://www.w3.org/2000/svg">
                          <circle cx="36" cy="36" r="32" fill="#ffffff" stroke={el.strokeColor || "#38bdf8"} strokeWidth="2.5" />
                          <circle cx="36" cy="36" r="28" fill="#0f172a" />
                          <circle cx="36" cy="28" r="11" fill="#fed7aa" />
                          <path d="M 22 56 C 22 44 30 40 36 40 C 42 40 50 44 50 56 Z" fill={el.avatarColor || "#38bdf8"} />
                        </svg>
                      </div>
                      <div
                        contentEditable
                        suppressContentEditableWarning
                        onBlur={(e) => updateElementProperty(el.id, "speakerName", e.currentTarget.textContent)}
                        className="text-xs font-black text-white tracking-wide uppercase outline-none cursor-text w-full truncate leading-tight"
                      >
                        {el.speakerName || el.name}
                      </div>
                      <div
                        contentEditable
                        suppressContentEditableWarning
                        onBlur={(e) => updateElementProperty(el.id, "speakerRole", e.currentTarget.textContent)}
                        className="text-[10px] text-slate-400 font-medium outline-none cursor-text w-full truncate mt-1"
                      >
                        {el.speakerRole || "Keynote Speaker"}
                      </div>
                    </div>
                  )}

                  {/* ── DOCTOR PROFILE CARD (Healthcare Template) ── */}
                  {el.type === "doctor-card" && (
                    <div className="w-full h-full bg-white rounded-2xl p-2.5 shadow-lg border border-teal-200/80 flex flex-col items-center justify-between select-text overflow-hidden">
                      <svg viewBox="0 0 120 110" className="w-24 h-24 pointer-events-none mt-0.5">
                        <circle cx="60" cy="35" r="22" fill="#fed7aa" />
                        <path d="M 40 26 C 40 12 80 12 80 26 Z" fill="#1e293b" />
                        <path d="M 28 100 C 28 70 45 62 60 62 C 75 62 92 70 92 100 Z" fill="#f8fafc" stroke="#042f2e" strokeWidth="2" />
                        <path d="M 48 68 L 52 82 L 60 82 L 68 82 L 72 68" stroke="#0f766e" strokeWidth="3" fill="none" strokeLinecap="round" />
                        <circle cx="60" cy="85" r="4.5" fill="#0d9488" />
                      </svg>
                      <div
                        contentEditable
                        suppressContentEditableWarning
                        onBlur={(e) => updateElementProperty(el.id, "doctorName", e.currentTarget.textContent)}
                        className="text-[10px] font-bold text-teal-800 bg-teal-50 px-2.5 py-1 rounded-md w-full text-center outline-none cursor-text border border-teal-200/60"
                      >
                        {el.doctorName || "DR. SARAH CHEN, MD"}
                      </div>
                    </div>
                  )}

                  {/* ── DEPARTMENT / CENTER CARD ── */}
                  {el.type === "dept-card" && (
                    <div
                      style={{
                        backgroundColor: el.cardBg || "#ffffff",
                        borderColor: el.cardBorder || "rgba(153, 246, 228, 0.8)",
                        color: el.titleColor || "#042f2e"
                      }}
                      className="w-full h-full rounded-xl p-2.5 shadow-md border flex flex-col justify-center select-text"
                    >
                      <div className="flex items-center gap-2 mb-1">
                        <span
                          className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0"
                          style={{
                            backgroundColor: el.badgeBg || "#ccfbf1",
                            color: el.badgeColor || "#ffffff"
                          }}
                        >
                          {el.icon || "❤️"}
                        </span>
                        <div
                          contentEditable
                          suppressContentEditableWarning
                          onBlur={(e) => updateElementProperty(el.id, "title", e.currentTarget.textContent)}
                          style={{ color: el.titleColor || "#042f2e" }}
                          className="text-xs font-bold outline-none cursor-text truncate"
                        >
                          {el.title}
                        </div>
                      </div>
                      <div
                        contentEditable
                        suppressContentEditableWarning
                        onBlur={(e) => updateElementProperty(el.id, "desc", e.currentTarget.textContent)}
                        style={{ color: el.descColor || "#64748b" }}
                        className="text-[10px] outline-none cursor-text pl-9 leading-tight"
                      >
                        {el.desc}
                      </div>
                    </div>
                  )}

                  {/* ── RETRO Y2K WINDOW CARD ── */}
                  {el.type === "window-card" && (
                    <div
                      style={{
                        backgroundColor: el.bgColor || "#ffffff",
                        borderColor: "#1e293b",
                        borderWidth: "2px",
                        borderStyle: "solid",
                        borderRadius: "8px"
                      }}
                      className="w-full h-full overflow-hidden shadow-md flex flex-col select-text"
                    >
                      <div
                        style={{ backgroundColor: el.barColor || "#93c5fd" }}
                        className="h-6 px-2 flex items-center justify-between border-b-2 border-slate-900"
                      >
                        <div className="flex gap-1">
                          <span className="w-2 h-2 rounded-full bg-red-500 border border-slate-900" />
                          <span className="w-2 h-2 rounded-full bg-amber-500 border border-slate-900" />
                          <span className="w-2 h-2 rounded-full bg-emerald-500 border border-slate-900" />
                        </div>
                        <span className="text-[9px] font-bold text-slate-900 uppercase truncate max-w-[70%]">
                          {el.title}
                        </span>
                      </div>
                      <div className="p-2 flex-1 flex flex-col justify-center text-center">
                        {el.heading && (
                          <div
                            contentEditable
                            suppressContentEditableWarning
                            onBlur={(e) => updateElementProperty(el.id, "heading", e.currentTarget.textContent)}
                            className="text-base font-black text-slate-900 leading-tight mb-1 outline-none cursor-text whitespace-pre-line"
                          >
                            {el.heading}
                          </div>
                        )}
                        <div
                          contentEditable
                          suppressContentEditableWarning
                          onBlur={(e) => updateElementProperty(el.id, "body", e.currentTarget.textContent)}
                          className="text-[10px] text-slate-600 font-medium outline-none cursor-text"
                        >
                          {el.body}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* ── CUSTOM VECTOR GRAPHICS, BADGES & STICKERS ── */}
                  {(el.type === "vector-badge" || el.type === "vector-graphic" || el.type === "sticker" || el.subType === "image-sticker") && el.type !== "logo" && el.type !== "image" && (
                    <div className="w-full h-full flex items-center justify-center pointer-events-none relative">
                      {renderCanvaVector(el)}

                      {/* Quick in-canvas edit copy button for selected sticker */}
                      {isSelected && (el.subType?.startsWith("sticker-") || el.companyName !== undefined || el.subType?.startsWith("festival-")) && !el.src && el.subType !== "image-sticker" && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            if (isSvgWithoutTextInput(el)) {
                              notifySvgCannotModify();
                              return;
                            }
                            const nextName = window.prompt("Edit Sticker Logo / Company Name", el.companyName || el.text || "COMPANY NAME");
                            if (nextName !== null) {
                              const nextSlogan = window.prompt("Edit Sticker Slogan / Tagline", el.slogan || "YOUR SLOGAN GOES HERE");
                              const nextYear = window.prompt("Edit Sticker Badge / Year", el.estYear || "EST. 2026");
                              updateElementsWithHistory(
                                elements.map((item) =>
                                  item.id === el.id
                                    ? {
                                        ...item,
                                        companyName: nextName.trim() || item.companyName,
                                        text: nextName.trim() || item.text,
                                        slogan: nextSlogan !== null ? nextSlogan.trim() : item.slogan,
                                        estYear: nextYear !== null ? nextYear.trim() : item.estYear,
                                      }
                                    : item
                                )
                              );
                            }
                          }}
                          className={`absolute -bottom-6 left-1/2 -translate-x-1/2 z-40 text-[9px] font-bold px-2 py-0.5 rounded-full border shadow-lg flex items-center gap-1 whitespace-nowrap cursor-pointer pointer-events-auto transition-all ${
                            isSvgWithoutTextInput(el)
                              ? "bg-slate-900/90 text-amber-300 border-amber-500/40 hover:text-amber-200"
                              : "bg-slate-950/90 text-amber-300 hover:text-white border-amber-500/40"
                          }`}
                        >
                          <Sparkles className="w-2.5 h-2.5" />
                          <span>{isSvgWithoutTextInput(el) ? "SVG Graphic" : "Edit Copy"}</span>
                        </button>
                      )}
                    </div>
                  )}

                  {/* ── AZALEA FITNESS EMBLEM ARTWORK (Exact match to thumbnail) ── */}
                  {el.type === "azalea-artwork" && (
                    <div className="w-full h-full flex items-center justify-center select-none pointer-events-none">
                      <svg
                        viewBox="-160 -130 320 265"
                        className="w-full h-full drop-shadow-sm overflow-visible"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        {/* Orange Watercolor Splatter Organic Paths (Exact match to Image 2) */}
                        <path
                          d="M -125 -75 C -155 -35 -165 25 -125 75 C -85 125 -25 145 35 135 C 95 125 145 75 135 15 C 125 -45 85 -95 25 -105 C -35 -115 -95 -115 -125 -75 Z"
                          fill={el.fillSecondary || "#ea580c"}
                          opacity="0.85"
                        />
                        <path
                          d="M -80 -95 C -25 -125 45 -115 95 -65 C 145 -15 135 65 85 105 C 35 145 -45 135 -95 85 C -145 35 -135 -65 -80 -95 Z"
                          fill={el.fillPrimary || "#f97316"}
                          opacity="0.9"
                        />
                        <path
                          d="M -40 -60 C 15 -85 75 -55 85 5 C 95 65 35 95 -25 85 C -85 75 -95 15 -75 -35 C -55 -85 -95 -35 -40 -60 Z"
                          fill="#fb923c"
                          opacity="0.8"
                        />
                        {/* Splatter Dots */}
                        <circle cx="-135" cy="-85" r="4.5" fill={el.fillPrimary || "#f97316"} />
                        <circle cx="-120" cy="-105" r="3" fill={el.fillSecondary || "#ea580c"} />
                        <circle cx="125" cy="-70" r="4" fill="#fb923c" />
                        <circle cx="140" cy="-50" r="2.5" fill={el.fillPrimary || "#f97316"} />
                        <circle cx="130" cy="85" r="5" fill={el.fillSecondary || "#ea580c"} />
                        <circle cx="-110" cy="95" r="4" fill={el.fillPrimary || "#f97316"} />

                        {/* Inverted Geometric Triangle Frame */}
                        <polygon
                          points="-110,-75 110,-75 0,115"
                          fill="none"
                          stroke={el.strokeColor || "#000000"}
                          strokeWidth="3.5"
                          strokeLinejoin="round"
                        />

                        {/* Athlete Silhouette inside Triangle */}
                        <g transform="translate(0, -10) scale(0.85)">
                          <circle cx="16" cy="-42" r="9" fill={el.athleteColor || "#0f172a"} />
                          <path
                            d="M -15 18 C 0 -15 28 -18 36 12 C 40 28 20 40 5 36 Z"
                            fill={el.athleteColor || "#0f172a"}
                          />
                          <path
                            d="M 5 32 L -45 82 C -48 85 -55 82 -50 75 L -10 22 Z"
                            fill={el.athleteColor || "#0f172a"}
                          />
                          <path
                            d="M 18 32 L 65 78 C 70 83 75 78 70 72 L 28 24 Z"
                            fill={el.athleteColor || "#0f172a"}
                          />
                          <path
                            d="M 5 -8 L -68 -32 C -74 -35 -70 -42 -64 -38 L -2 -2 Z"
                            fill={el.athleteColor || "#0f172a"}
                          />
                          <path
                            d="M 22 -6 L 72 -48 C 76 -52 82 -46 76 -40 L 28 4 Z"
                            fill={el.athleteColor || "#0f172a"}
                          />
                        </g>
                      </svg>
                    </div>
                  )}

                  {/* ── WE ARE HIRING BACKDROP (Geometric Dark Cuts & Dots) ── */}
                  {el.type === "hiring-backdrop" && (
                    <div className="w-full h-full pointer-events-none select-none">
                      <svg viewBox="0 0 500 650" className="w-full h-full" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
                        {/* Faint Architectural Grid Lines */}
                        <line x1="45" y1="30" x2="45" y2="420" stroke="#e2e8f0" strokeWidth="1" strokeDasharray="3 3" />
                        <line x1="100" y1="15" x2="100" y2="420" stroke="#e2e8f0" strokeWidth="1" strokeDasharray="3 3" />
                        <line x1="160" y1="40" x2="160" y2="420" stroke="#e2e8f0" strokeWidth="1" strokeDasharray="3 3" />

                        {/* Top-Right Navy Diagonal Cut */}
                        <polygon points="260,0 500,0 500,265 350,175" fill="#0f172a" />
                        
                        {/* 3 Vertical White Dots on Top Navy Angle */}
                        <circle cx="460" cy="130" r="5" fill="#ffffff" />
                        <circle cx="460" cy="155" r="5" fill="#ffffff" />
                        <circle cx="460" cy="180" r="5" fill="#ffffff" />

                        {/* Bottom Navy Curved Wave */}
                        <path d="M 500 175 L 500 650 L 0 650 L 0 615 Q 220 625 290 535 L 500 440 Z" fill="#0f172a" />

                        {/* 3 Horizontal White Dots on Lower Wave */}
                        <circle cx="390" cy="618" r="5" fill="#ffffff" opacity="0.7" />
                        <circle cx="412" cy="618" r="5" fill="#ffffff" opacity="0.7" />
                        <circle cx="434" cy="618" r="5" fill="#ffffff" opacity="0.7" />
                      </svg>
                    </div>
                  )}

                  {/* ── WE ARE HIRING CIRCULAR TEAM ILLUSTRATION ── */}
                  {el.type === "hiring-team-artwork" && (
                    <div className="w-full h-full select-none pointer-events-none drop-shadow-md">
                      <svg viewBox="0 0 245 245" className="w-full h-full overflow-visible" xmlns="http://www.w3.org/2000/svg">
                        <defs>
                          <clipPath id={`hireCircleClip-${el.id}`}>
                            <circle cx="122.5" cy="122.5" r="110" />
                          </clipPath>
                        </defs>
                        {/* Outer Navy Border Ring */}
                        <circle cx="122.5" cy="122.5" r="116" fill="none" stroke="#0f172a" strokeWidth="13" />
                        
                        {/* Clipped Team Content */}
                        <g clipPath={`url(#hireCircleClip-${el.id})`}>
                          {/* Inner Gray Background with Left Shadow Split */}
                          <rect x="0" y="0" width="245" height="245" fill="#e2e8f0" />
                          <rect x="0" y="0" width="118" height="245" fill="#64748b" opacity="0.3" />

                          {/* Person 1 (Left - Bearded Professional) */}
                          <circle cx="82" cy="90" r="32" fill="#1e293b" />
                          <circle cx="82" cy="96" r="25" fill="#fed7aa" />
                          <path d="M 60 124 C 60 92 104 92 104 124 Z" fill="#0f172a" />
                          <path d="M 52 185 C 52 115 112 115 112 185 Z" fill="#334155" />
                          <line x1="82" y1="124" x2="82" y2="185" stroke="#0284c7" strokeWidth="3.5" />

                          {/* Person 2 (Right - Yellow Face & Round Glasses) */}
                          <circle cx="163" cy="95" r="30" fill="#1e293b" />
                          <circle cx="163" cy="100" r="23" fill="#fcd34d" />
                          {/* Glasses */}
                          <rect x="148" y="95" width="12" height="9" rx="2" fill="none" stroke="#0f172a" strokeWidth="1.8" />
                          <rect x="166" y="95" width="12" height="9" rx="2" fill="none" stroke="#0f172a" strokeWidth="1.8" />
                          <line x1="160" y1="100" x2="166" y2="100" stroke="#0f172a" strokeWidth="1.8" />
                          {/* Torso */}
                          <path d="M 132 185 C 132 115 194 115 194 185 Z" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1" />
                          <line x1="163" y1="120" x2="163" y2="185" stroke="#0284c7" strokeWidth="3.5" />

                          {/* Office Desk Bar in Front */}
                          <rect x="0" y="175" width="245" height="70" fill="#475569" />

                          {/* Coffee Cup / Paper on Desk */}
                          <rect x="138" y="152" width="20" height="26" rx="3" fill="#ffffff" />
                          <rect x="135" y="149" width="26" height="6" rx="2" fill="#0f172a" />
                        </g>
                      </svg>
                    </div>
                  )}

                  {/* ── JOB POSITIONS CHECKLIST (We Are Hiring) ── */}
                  {el.type === "hire-checklist" && (
                    <div className="w-full h-full flex flex-col justify-between py-1 select-text">
                      {(el.items || ["Web Developer", "Sales Marketing", "Graphic Designer", "Operations Supervisor"]).map((item, idx) => (
                        <div key={idx} className="flex items-center gap-2.5">
                          <div className="w-4 h-4 rounded-full bg-slate-900 flex items-center justify-center flex-shrink-0 shadow-2xs">
                            <span className="text-[9px] text-white font-bold leading-none">✓</span>
                          </div>
                          <span
                            contentEditable
                            suppressContentEditableWarning
                            onBlur={(e) => {
                              const newItems = [...(el.items || [])];
                              newItems[idx] = e.currentTarget.textContent;
                              updateElementProperty(el.id, "items", newItems);
                            }}
                            className="text-xs font-bold text-slate-900 outline-none cursor-text truncate"
                          >
                            {item}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* ── CLIMATE CHANGE BACKDROP (Clouds & Rolling Meadow Landscape) ── */}
                  {el.type === "climate-backdrop" && (
                    <div className="w-full h-full pointer-events-none select-none">
                      <svg viewBox="0 0 500 650" className="w-full h-full" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
                        {/* Upper Clouds & Sparkles */}
                        <path d="M -20 85 Q 30 50 80 85 Q 130 50 180 85 L 180 110 L -20 110 Z" fill="#ffffff" opacity="0.65" />
                        <path d="M 330 45 Q 380 15 430 45 Q 475 25 510 50 L 510 80 L 330 80 Z" fill="#ffffff" opacity="0.65" />
                        <path d="M 430 50 C 450 45 470 70 460 90 C 450 110 430 105 425 95" fill="none" stroke="#ffffff" strokeWidth="5" strokeLinecap="round" opacity="0.8" />
                        <text x="70" y="160" fontSize="20" fill="#ffffff" opacity="0.9">✦</text>
                        <text x="440" y="175" fontSize="16" fill="#ffffff" opacity="0.9">✦</text>

                        {/* Bottom Rolling Meadow Landscape */}
                        <path d="M -50 510 Q 70 460 230 480 Q 340 460 550 510 L 550 650 L -50 650 Z" fill="#22c55e" />
                        <path d="M -50 535 Q 120 490 280 520 L 550 505 L 550 650 L -50 650 Z" fill="#16a34a" opacity="0.4" />
                        <path d="M -50 555 Q 140 495 320 535 Q 430 500 550 540 L 550 650 L -50 650 Z" fill="#4ade80" opacity="0.85" />
                      </svg>
                    </div>
                  )}

                  {/* ── CLIMATE CHANGE 3D OUTLINE TITLE ── */}
                  {el.type === "climate-title" && (
                    <div className="w-full h-full select-none pointer-events-none">
                      <svg viewBox="0 0 275 120" className="w-full h-full overflow-visible" xmlns="http://www.w3.org/2000/svg">
                        <text x="4" y="44" fontFamily="'Arial Rounded MT Bold', 'Fredoka', 'Quicksand', sans-serif" fontSize="46" fontWeight="900" fill="#0284c7" letterSpacing="0.5">
                          CLIMATE
                        </text>
                        <text x="0" y="40" fontFamily="'Arial Rounded MT Bold', 'Fredoka', 'Quicksand', sans-serif" fontSize="46" fontWeight="900" fill="#ffffff" stroke="#0284c7" strokeWidth="3" letterSpacing="0.5">
                          CLIMATE
                        </text>
                        <text x="4" y="98" fontFamily="'Arial Rounded MT Bold', 'Fredoka', 'Quicksand', sans-serif" fontSize="44" fontWeight="900" fill="#0284c7" letterSpacing="0.5">
                          CHANGE
                        </text>
                        <text x="0" y="94" fontFamily="'Arial Rounded MT Bold', 'Fredoka', 'Quicksand', sans-serif" fontSize="44" fontWeight="900" fill="#ffffff" stroke="#0284c7" strokeWidth="3" letterSpacing="0.5">
                          CHANGE
                        </text>
                      </svg>
                    </div>
                  )}

                  {/* ── AND WILDLIFE CIRCULAR SEAL ── */}
                  {el.type === "climate-badge" && (
                    <div className="w-full h-full select-none pointer-events-none drop-shadow-sm">
                      <svg viewBox="0 0 86 86" className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
                        <circle cx="43" cy="43" r="40" fill="#0f4a47" stroke="#34d399" strokeWidth="2.5" />
                        <circle cx="43" cy="43" r="35" fill="none" stroke="#6ee7b7" strokeWidth="1.2" strokeDasharray="3,3" />
                        <text x="43" y="38" fontFamily="Inter, sans-serif" fontSize="12" fontWeight="900" fill="#ffffff" textAnchor="middle" letterSpacing="0.5">
                          AND
                        </text>
                        <text x="43" y="55" fontFamily="Inter, sans-serif" fontSize="11" fontWeight="900" fill="#6ee7b7" textAnchor="middle" letterSpacing="0.5">
                          WILDLIFE
                        </text>
                      </svg>
                    </div>
                  )}

                  {/* ── CLIMATE CARDS (Habitat Loss & Threatened Species with Green Hills) ── */}
                  {el.type === "climate-card" && (
                    <div className="w-full h-full bg-white/95 rounded-2xl shadow-lg border border-sky-200/90 overflow-hidden flex flex-col justify-between select-text relative">
                      <div className="p-3">
                        <div
                          contentEditable
                          suppressContentEditableWarning
                          onBlur={(e) => updateElementProperty(el.id, "title", e.currentTarget.textContent)}
                          className="text-xs font-black text-sky-700 tracking-wide uppercase mb-1.5 outline-none cursor-text whitespace-pre-line leading-tight"
                        >
                          {el.title}
                        </div>
                        <div
                          contentEditable
                          suppressContentEditableWarning
                          onBlur={(e) => updateElementProperty(el.id, "text", e.currentTarget.textContent)}
                          className="text-[9.5px] font-medium text-slate-600 leading-snug outline-none cursor-text"
                        >
                          {el.text}
                        </div>
                      </div>

                      {/* Card Bottom Artwork */}
                      <div className="h-16 w-full relative mt-auto overflow-hidden pointer-events-none">
                        {el.cardType === "habitat" ? (
                          <svg viewBox="0 0 175 60" className="w-full h-full absolute bottom-0" preserveAspectRatio="none">
                            <path d="M 0 30 Q 80 5 175 35 L 175 60 L 0 60 Z" fill="#a3e635" />
                            <path d="M 20 38 Q 90 15 175 40 L 175 60 L 20 60 Z" fill="#84cc16" />
                          </svg>
                        ) : (
                          <svg viewBox="0 0 240 60" className="w-full h-full absolute bottom-0" preserveAspectRatio="none">
                            <path d="M 0 35 Q 120 5 240 25 L 240 60 L 0 60 Z" fill="#4ade80" />
                            <circle cx="180" cy="22" r="9" fill="#ffffff" />
                            <path d="M 120 35 C 115 15 130 5 130 -5 C 130 5 145 15 140 35 Z" fill="#15803d" />
                            <path d="M 140 38 C 135 20 150 10 150 0 C 150 10 165 20 160 38 Z" fill="#166534" />
                          </svg>
                        )}
                      </div>
                    </div>
                  )}

                  {/* ── CLIMATE MASCOT (Fox / Wildlife Silhouette on Meadow) ── */}
                  {el.type === "climate-mascot" && (
                    <div className="w-full h-full select-none pointer-events-none drop-shadow-sm">
                      <svg viewBox="0 0 70 105" className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
                        <ellipse cx="35" cy="55" rx="26" ry="32" fill="#fb923c" />
                        <ellipse cx="35" cy="62" rx="17" ry="22" fill="#fef08a" />
                        <circle cx="35" cy="28" r="23" fill="#fb923c" />
                        {/* Ears */}
                        <polygon points="16,16 22,0 30,12" fill="#ea580c" />
                        <polygon points="40,12 48,0 54,16" fill="#ea580c" />
                        {/* Eyes */}
                        <circle cx="28" cy="24" r="3" fill="#0f172a" />
                        <circle cx="42" cy="24" r="3" fill="#0f172a" />
                        {/* Nose */}
                        <polygon points="33,31 37,31 35,34" fill="#ef4444" />
                        {/* Cute Cheeks */}
                        <circle cx="12" cy="22" r="7" fill="#fed7aa" />
                        <circle cx="58" cy="22" r="7" fill="#fed7aa" />
                      </svg>
                    </div>
                  )}

                  {/* ── SHAPE BOX & CIRCLE BADGE ── */}
                  {(el.type === "shape-box" || el.type === "shape-circle") && (
                    <div
                      style={{
                        width: "100%",
                        height: "100%",
                        backgroundColor: el.fill || activePresetColor || "#f59e0b",
                        opacity: el.fillOpacity !== undefined ? el.fillOpacity : 1,
                        borderColor: el.borderColor || "transparent",
                        borderWidth: `${el.borderWidth || 0}px`,
                        borderStyle: el.borderStyle || "solid",
                        borderRadius: el.type === "shape-circle" ? "50%" : `${el.borderRadius || 0}px`
                      }}
                      className="flex items-center justify-center p-2 text-center overflow-hidden transition-all shadow-xs"
                    >
                      {el.text && (
                        <span
                          style={{
                            color: el.textColor || (el.fill === "#ffffff" ? "#000000" : "#ffffff"),
                            fontSize: `${el.fontSize || 12}px`,
                            fontWeight: el.fontWeight || "bold",
                            fontFamily: el.fontFamily || "Inter, sans-serif"
                          }}
                          className="select-none leading-tight pointer-events-none"
                        >
                          {el.text}
                        </span>
                      )}
                    </div>
                  )}

                  {/* ── SHAPE RECT (Dark Footer / Banners) ── */}
                  {el.type === "shape-rect" && (
                    <div
                      style={{
                        width: "100%",
                        height: "100%",
                        backgroundColor: el.fill,
                        borderRadius: `${el.borderRadius || 0}px`,
                        border: el.border || undefined
                      }}
                    />
                  )}

                  {/* ── MEDICAL PLUS GRID PATTERN ── */}
                  {el.type === "medical-grid" && (
                    <div className="w-full h-full pointer-events-none select-none opacity-80">
                      <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
                        <defs>
                          <pattern id="medGridFullEdit" width="24" height="24" patternUnits="userSpaceOnUse">
                            <path d="M 12 8 L 12 16 M 8 12 L 16 12" stroke="#ccfbf1" strokeWidth="1.5" strokeLinecap="round" />
                          </pattern>
                        </defs>
                        <rect width="100%" height="100%" fill="url(#medGridFullEdit)" />
                      </svg>
                    </div>
                  )}

                  {/* ── CAFE COFFEE BADGE ── */}
                  {el.type === "cafe-badge" && (
                    <div className="w-full h-full rounded-full bg-[#543310] flex items-center justify-center text-3xl shadow-md border-2 border-[#78350f] pointer-events-none select-none">
                      ☕
                    </div>
                  )}

                  {/* ── RESORT WAVE ACCENT ── */}
                  {el.type === "resort-wave" && (
                    <svg viewBox="0 0 400 120" className="w-full h-full pointer-events-none select-none" preserveAspectRatio="none">
                      <defs>
                        <linearGradient id="editAzureWave" x1="0%" y1="0%" x2="100%" y2="100%">
                          <stop offset="0%" stopColor="#0284c7" stopOpacity="0.45" />
                          <stop offset="100%" stopColor="#38bdf8" stopOpacity="0.15" />
                        </linearGradient>
                      </defs>
                      <path d="M 0 40 Q 120 10 240 50 Q 340 80 400 30 L 400 120 L 0 120 Z" fill="url(#editAzureWave)" />
                      <path d="M 0 80 Q 150 40 280 90 Q 360 110 400 70 L 400 120 L 0 120 Z" fill="#0284c7" opacity="0.2" />
                    </svg>
                  )}

                  {/* ── MARKETING WORKSHOP RIBBON ── */}
                  {el.type === "mkt-ribbon" && (
                    <svg viewBox="0 0 400 200" className="w-full h-full pointer-events-none select-none" preserveAspectRatio="none">
                      <defs>
                        <linearGradient id="mktEditGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                          <stop offset="0%" stopColor="#7e22ce" />
                          <stop offset="100%" stopColor="#9333ea" />
                        </linearGradient>
                      </defs>
                      <path d="M 0 0 L 400 0 L 400 180 Q 220 220 0 160 Z" fill="url(#mktEditGrad)" />
                      <path d="M 0 150 Q 200 210 400 165 L 400 185 Q 200 230 0 170 Z" fill="#0d9488" opacity="0.9" />
                    </svg>
                  )}

                  {/* ── MARKETING SPEAKER CARD ── */}
                  {el.type === "mkt-speaker" && (
                    <div className="w-full h-full bg-white rounded-2xl p-2.5 shadow-lg border-2 border-purple-300 flex flex-col items-center justify-between select-text overflow-hidden">
                      <svg viewBox="0 0 100 95" className="w-20 h-20 pointer-events-none mt-0.5">
                        <circle cx="50" cy="35" r="22" fill="#fed7aa" />
                        <path d="M 32 26 C 32 10 68 10 68 26 Z" fill="#7e22ce" />
                        <path d="M 22 90 C 22 65 38 60 50 60 C 62 60 78 65 78 90 Z" fill="#0d9488" />
                      </svg>
                      <div className="bg-purple-100/80 px-2 py-0.5 rounded-md w-full text-center">
                        <div className="text-[10px] font-black text-purple-800 leading-tight">OLIVIA WILSON</div>
                        <div className="text-[8px] font-bold text-teal-700">Growth Director</div>
                      </div>
                    </div>
                  )}

                  {/* ── PRIDE COLLAGE SHAPES ── */}
                  {el.type === "pride-collage" && (
                    <svg viewBox="0 0 400 565" className="w-full h-full pointer-events-none select-none" preserveAspectRatio="none">
                      <rect width="400" height="565" fill="#1d4ed8" />
                      <path d="M 40 280 A 100 100 0 0 1 240 280 L 240 380 L 40 380 Z" fill="#f472b6" fillOpacity="0.85" />
                      <circle cx="300" cy="180" r="65" fill="#fef08a" fillOpacity="0.9" />
                      <path d="M 0 380 Q 140 330 260 400 Q 340 440 400 370 L 400 565 L 0 565 Z" fill="#d97706" fillOpacity="0.9" />
                      <polygon points="180,240 340,310 260,370" fill="#34d399" fillOpacity="0.75" />
                    </svg>
                  )}

                  {/* ── PRIDE STRIPE BADGE ── */}
                  {el.type === "pride-stripe" && (
                    <div className="flex w-full h-full rounded-sm overflow-hidden shadow-xs pointer-events-none">
                      <span className="flex-1 bg-red-500" />
                      <span className="flex-1 bg-orange-500" />
                      <span className="flex-1 bg-yellow-400" />
                      <span className="flex-1 bg-green-500" />
                      <span className="flex-1 bg-blue-500" />
                      <span className="flex-1 bg-purple-600" />
                    </div>
                  )}

                  {/* ── SOCIAL BADGES ROW ── */}
                  {el.type === "badge-row" && (
                    <div className="flex items-center gap-1.5 justify-end w-full h-full">
                      <span className="w-4 h-4 rounded-full bg-slate-200 flex items-center justify-center text-[8px] font-bold text-slate-700">f</span>
                      <span className="w-4 h-4 rounded-full bg-slate-200 flex items-center justify-center text-[8px] font-bold text-slate-700">t</span>
                      <span className="w-4 h-4 rounded-full bg-slate-200 flex items-center justify-center text-[8px] font-bold text-slate-700">in</span>
                      <span className="w-4 h-4 rounded-full bg-slate-200 flex items-center justify-center text-[8px] font-bold text-slate-700">ig</span>
                    </div>
                  )}

                  {/* ── SOCIAL MEDIA LINKS ELEMENT ── */}
                  {el.type === "social-links" && (
                    <div
                      className="w-full h-full flex items-center select-none overflow-hidden"
                      style={{
                        justifyContent: el.layout === "column" ? "center" : "flex-start",
                        flexDirection: el.layout === "column" ? "column" : "row",
                        gap: `${el.gap || 8}px`,
                        padding: "2px 6px"
                      }}
                    >
                      {/* Social Icons List */}
                      <div
                        className="flex items-center flex-wrap"
                        style={{
                          gap: `${el.gap || 8}px`,
                          flexDirection: el.layout === "column" ? "column" : "row"
                        }}
                      >
                        {(el.platforms || ["instagram", "facebook", "twitter", "youtube"]).map((pId) => {
                          const pConfig = SOCIAL_PLATFORMS.find((p) => p.id === pId) || {
                            id: pId,
                            name: pId,
                            color: "#0f172a",
                            bg: "#0f172a"
                          };

                          let iconBg = pConfig.bg || pConfig.color;
                          let iconColor = "#ffffff";
                          let extraClasses = "shadow-xs";

                          if (el.styleVariant === "dark") {
                            iconBg = "#0f172a";
                            iconColor = "#ffffff";
                          } else if (el.styleVariant === "light") {
                            iconBg = "#ffffff";
                            iconColor = pConfig.color || "#0f172a";
                            extraClasses = "border border-slate-200 shadow-2xs";
                          } else if (el.styleVariant === "minimal") {
                            iconBg = "transparent";
                            iconColor = pConfig.color || "#0f172a";
                            extraClasses = "";
                          } else if (el.styleVariant === "clay") {
                            iconBg = pConfig.bg || pConfig.color;
                            iconColor = "#ffffff";
                            extraClasses = "clay-btn";
                          }

                          let borderRadius = "9999px";
                          if (el.iconShape === "rounded") borderRadius = "8px";
                          else if (el.iconShape === "square") borderRadius = "4px";
                          else if (el.iconShape === "minimal") borderRadius = "0px";

                          const iconBoxSize = Math.max(22, (el.iconSize || 18) + 10);

                          return (
                            <div
                              key={pId}
                              title={`${pConfig.name}: ${el.urls?.[pId] || el.handleText || ""}`}
                              style={{
                                width: `${iconBoxSize}px`,
                                height: `${iconBoxSize}px`,
                                background: iconBg,
                                color: iconColor,
                                borderRadius
                              }}
                              className={`flex items-center justify-center shrink-0 transition-transform ${extraClasses}`}
                            >
                              {renderSocialIcon(pId, el.iconSize || 18)}
                            </div>
                          );
                        })}
                      </div>

                      {/* Handle / Label Text */}
                      {el.showHandle && el.handleText && (
                        <div
                          style={{
                            fontSize: `${el.fontSize || 12}px`,
                            fontWeight: el.fontWeight || "600",
                            color: el.color || "#0f172a"
                          }}
                          className="font-medium tracking-tight truncate shrink px-1"
                        >
                          {el.handleText}
                        </div>
                      )}
                    </div>
                  )}

                  {/* ── QR CODE ELEMENT (Customizable Color Pattern) ── */}
                  {el.type === "qr-code" && (
                    <div
                      className="w-full h-full flex items-center justify-center pointer-events-none select-none overflow-hidden"
                      style={{
                        opacity: el.opacity !== undefined ? el.opacity : 1,
                        borderRadius: `${el.borderRadius || 12}px`,
                      }}
                    >
                      <QrCodeSvgElement
                        qrConfig={
                          el.qrConfig || {
                            text: el.text || "https://yourbrand.com",
                            pattern: el.pattern || "rounded",
                            fg: el.fill || "#0f172a",
                            fg2: el.accent || "#f59e0b",
                            gradient: el.gradient !== undefined ? el.gradient : true,
                            bg: el.bg || "#ffffff",
                            transparentBg: el.transparentBg || false,
                            eyeFrameColor: el.eyeFrameColor || el.fill || "#0f172a",
                            eyePupilColor: el.eyePupilColor || el.accent || "#f59e0b",
                            eyeShape: el.eyeShape || "rounded",
                            centerIcon: el.centerIcon || "none",
                          }
                        }
                        size={Math.min(el.width, el.height)}
                        idPrefix={`canvas-qr-${el.id}`}
                      />
                    </div>
                  )}

                  {/* ── TEAM ILLUSTRATION CARD ── */}
                  {el.type === "illustration" && (
                    <div
                      style={{
                        width: "100%",
                        height: "100%",
                        borderRadius: `${el.borderRadius || 10}px`,
                        backgroundColor: el.bg || "#ffffff"
                      }}
                      className="p-3 shadow-lg border border-slate-100 flex flex-col justify-between overflow-hidden"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Workspace</span>
                        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
                      </div>
                      <div className="relative w-full h-24 bg-slate-50 rounded-lg flex items-center justify-center overflow-hidden border border-slate-100">
                        {/* Avatar Group */}
                        <div className="flex items-center -space-x-3">
                          <div className="w-12 h-12 rounded-full bg-amber-400 border-2 border-white flex items-center justify-center text-xs font-bold text-amber-950 shadow-sm">
                            CTO
                          </div>
                          <div className="w-14 h-14 rounded-full bg-slate-800 border-2 border-white flex items-center justify-center text-xs font-bold text-white shadow-md">
                            LEAD
                          </div>
                          <div className="w-12 h-12 rounded-full bg-indigo-500 border-2 border-white flex items-center justify-center text-xs font-bold text-white shadow-sm">
                            DESIGN
                          </div>
                        </div>
                      </div>
                      <div className="flex justify-between items-center text-[9px] text-slate-500 font-medium">
                        <span>Creative Strategy Lab</span>
                        <span className="text-amber-600 font-bold">★ 4.9 Pro</span>
                      </div>
                    </div>
                  )}

                  {/* ── STEP WORKFLOW CARD ── */}
                  {el.type === "step-card" && (
                    <div className="w-full h-full p-2.5 rounded-xl bg-slate-50 border border-slate-200/80 shadow-xs flex flex-col justify-between">
                      <div className="flex items-center gap-2">
                        <span
                          className="w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-black text-white"
                          style={{ backgroundColor: el.accentColor || "#f59e0b" }}
                        >
                          {el.stepNumber}
                        </span>
                        <span className="text-[10px] font-bold text-slate-800">
                          Step {el.stepNumber}
                        </span>
                      </div>
                      <div>
                        <h5 className="text-[11px] font-bold text-slate-900 leading-tight">
                          {el.title}
                        </h5>
                        <p className="text-[8px] text-slate-500 mt-1 leading-snug">
                          {el.desc}
                        </p>
                      </div>
                    </div>
                  )}

                  {/* ── IMAGE OR BRAND LOGO ELEMENT ── */}
                  {(el.type === "image" || el.type === "logo") && (
                    <div
                      className="w-full h-full flex items-center justify-center select-none overflow-hidden"
                      style={{
                        opacity: el.opacity !== undefined ? el.opacity : 1,
                        borderRadius: el.borderRadius ? `${el.borderRadius}px` : "0px",
                      }}
                    >
                      {el.src ? (
                        <img
                          src={el.src}
                          alt={el.name || "Brand Logo"}
                          className="w-full h-full object-contain pointer-events-none"
                          draggable={false}
                          onError={(e) => {
                            e.currentTarget.style.display = "none";
                            const fallback = e.currentTarget.nextElementSibling;
                            if (fallback) fallback.style.display = "flex";
                          }}
                        />
                      ) : null}
                      <div
                        className={`w-full h-full border-2 border-dashed border-slate-300 rounded-lg flex flex-col items-center justify-center bg-slate-50 text-slate-400 p-2 ${
                          el.src ? "hidden" : "flex"
                        }`}
                      >
                        <Upload className="w-6 h-6 mb-1 text-slate-400" />
                        <span className="text-[10px] font-semibold">No Logo</span>
                      </div>
                    </div>
                  )}
                  </div>
                </div>
              );
            })}

            {/* ── POSTER ARTBOARD OUTLINE (Exact match to Image 2 element outline) ── */}
            {/* Crisp 2px solid blue border with 4 corner circle handles and 4 edge midpoint pill handles */}
            {/* ONLY visible when touching the canvas or outside (selectedId is null/artboard) */}
            {(selectedId === null || selectedId === "artboard") && (
              <div
                data-export-ignore="true"
                className="absolute inset-0 pointer-events-none z-30 border-2 border-blue-500 select-none"
              >
                {/* Artboard Meta Badge above top-left */}
                <div className="absolute -top-6 left-0 flex items-center gap-1.5 px-2 py-0.5 rounded-t-md bg-blue-600 text-white text-[10px] font-bold font-mono tracking-wide shadow-xs pointer-events-none select-none">
                  <Square className="w-2.5 h-2.5" />
                  <span>Poster Artboard · {aspectRatio} ({canvasWidth}×{canvasHeight}px)</span>
                </div>

                {/* 4 Corner Markers (White circles with 2px blue border, identical to Image 2) */}
                {/* NW: Top-Left */}
                <div
                  className="absolute -top-1.5 -left-1.5 w-3 h-3 bg-white border-2 border-blue-600 rounded-full shadow-xs pointer-events-none"
                  title="Poster Top-Left Corner"
                />
                {/* NE: Top-Right */}
                <div
                  className="absolute -top-1.5 -right-1.5 w-3 h-3 bg-white border-2 border-blue-600 rounded-full shadow-xs pointer-events-none"
                  title="Poster Top-Right Corner"
                />
                {/* SW: Bottom-Left */}
                <div
                  className="absolute -bottom-1.5 -left-1.5 w-3 h-3 bg-white border-2 border-blue-600 rounded-full shadow-xs pointer-events-none"
                  title="Poster Bottom-Left Corner"
                />
                {/* SE: Bottom-Right */}
                <div
                  className="absolute -bottom-1.5 -right-1.5 w-3 h-3 bg-white border-2 border-blue-600 rounded-full shadow-xs pointer-events-none"
                  title="Poster Bottom-Right Corner"
                />

                {/* 4 Edge Midpoint Markers (White pills with 1.5px blue border, identical to Image 2) */}
                {/* Top (N) */}
                <div
                  className="absolute -top-1 left-1/2 -translate-x-1/2 w-4 h-2 bg-white border border-blue-600 rounded-full shadow-2xs pointer-events-none"
                  title="Poster Top Edge"
                />
                {/* Bottom (S) */}
                <div
                  className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-4 h-2 bg-white border border-blue-600 rounded-full shadow-2xs pointer-events-none"
                  title="Poster Bottom Edge"
                />
                {/* Left (W) */}
                <div
                  className="absolute -left-1 top-1/2 -translate-y-1/2 w-2 h-4 bg-white border border-blue-600 rounded-full shadow-2xs pointer-events-none"
                  title="Poster Left Edge"
                />
                {/* Right (E) */}
                <div
                  className="absolute -right-1 top-1/2 -translate-y-1/2 w-2 h-4 bg-white border border-blue-600 rounded-full shadow-2xs pointer-events-none"
                  title="Poster Right Edge"
                />
              </div>
            )}
          </div>
        </main>

        {/* Mobile Backdrop for right inspector */}
        {mobileInspectorOpen && (
          <div
            className="lg:hidden fixed inset-0 bg-black/40 z-40 backdrop-blur-xs transition-opacity"
            onClick={() => setMobileInspectorOpen(false)}
          />
        )}

        {/* ── RIGHT INSPECTOR / PROPERTIES PANEL ──────────────────────── */}
        <aside
          className={`bg-white border-l border-gray-200 flex flex-col gap-4 overflow-y-auto transition-all duration-200 no-scrollbar scrollbar-none select-none ${
            mobileInspectorOpen
              ? "fixed inset-y-0 right-0 w-80 max-w-[85vw] z-50 p-4 shadow-2xl"
              : inspectorCollapsed
              ? "w-0 p-0 border-l-0 overflow-hidden opacity-0 pointer-events-none hidden lg:flex"
              : "hidden lg:flex w-72 min-w-[280px] p-4 z-10 flex-shrink-0 shadow-2xs opacity-100"
          }`}
        >
          <div className="flex items-center gap-2 border-b border-gray-200 pb-3">
            {/* Desktop collapse button */}
            <button
              onClick={() => setInspectorCollapsed(true)}
              title="Collapse properties inspector"
              className="hidden lg:flex p-1.5 rounded-lg hover:bg-gray-100 text-slate-400 hover:text-slate-800 transition-colors shrink-0 cursor-pointer"
            >
              <svg
                width="15"
                height="15"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <rect width="18" height="18" x="3" y="3" rx="3" />
                <path d="M15 3v18" />
              </svg>
            </button>
            {/* Mobile close button */}
            <button
              onClick={() => setMobileInspectorOpen(false)}
              title="Close properties"
              className="lg:hidden p-1.5 rounded-md hover:bg-gray-100 text-slate-500 hover:text-slate-800 transition-colors shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
            <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex-1">
              {selectedElement ? "Element Properties" : "Flyer Page Specs"}
            </h3>
            {selectedElement && (
              <span className="text-[10px] font-mono text-amber-800 bg-amber-50 px-1.5 py-0.5 rounded border border-amber-300 font-bold">
                #{selectedElement.id}
              </span>
            )}
          </div>

          {selectedElement ? (
            <div className="space-y-4 text-xs">
              
              {/* Element Label / Name */}
              <div>
                <label className="text-[10px] uppercase font-bold text-slate-600 block mb-1">Layer Name</label>
                <input
                  type="text"
                  value={selectedElement.name || ""}
                  onChange={(e) => updateSelected("name", e.target.value)}
                  className="w-full bg-gray-50 border border-gray-300 rounded-lg px-2.5 py-1.5 text-slate-900 outline-none focus:bg-white focus:border-amber-400 font-medium shadow-2xs"
                />
              </div>

              {/* Sticker Typography & Copy Editor for Peeled Badges & Stickers */}
              {(selectedElement.subType?.startsWith("sticker-") || selectedElement.companyName !== undefined || selectedElement.subType?.startsWith("festival-")) ? (() => {
                const isSvgDisabled = isSvgWithoutTextInput(selectedElement);
                return (
                  <div className={`space-y-2.5 p-3 rounded-xl border shadow-2xs ${
                    isSvgDisabled
                      ? "bg-slate-50/80 border-slate-200"
                      : "bg-amber-50/50 border-amber-300/80"
                  }`}>
                    <div className={`flex items-center justify-between pb-1 border-b ${
                      isSvgDisabled ? "border-slate-200" : "border-amber-200"
                    }`}>
                      <span className={`text-[10px] uppercase font-bold flex items-center gap-1 ${
                        isSvgDisabled ? "text-slate-700" : "text-amber-900"
                      }`}>
                        {isSvgDisabled ? (
                          <Lock className="w-3 h-3 text-slate-500" />
                        ) : (
                          <Sparkles className="w-3 h-3 text-amber-600" />
                        )}
                        <span>Customize Sticker Copy</span>
                      </span>
                      <span className={`text-[9px] font-semibold ${
                        isSvgDisabled ? "text-slate-500 bg-slate-200/80 px-1.5 py-0.5 rounded" : "text-amber-700"
                      }`}>
                        {isSvgDisabled ? "Fixed SVG Graphic" : "Peeled Badge"}
                      </span>
                    </div>

                    {isSvgDisabled && (
                      <div
                        onClick={notifySvgCannotModify}
                        className="cursor-not-allowed select-none text-[10px] text-amber-800 bg-amber-50/90 border border-amber-200 rounded-lg px-2.5 py-1.5 flex items-center gap-1.5 font-medium"
                      >
                        <AlertCircle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                        <span>Artwork SVG motif — copy cannot be modified</span>
                      </div>
                    )}

                    <div
                      className={isSvgDisabled ? "cursor-not-allowed select-none" : ""}
                      onClick={isSvgDisabled ? notifySvgCannotModify : undefined}
                      title={isSvgDisabled ? "cannot modify the svg " : undefined}
                    >
                      <label className="text-[10px] uppercase font-bold text-slate-700 block mb-1">
                        Company / Logo Name
                      </label>
                      <input
                        type="text"
                        disabled={isSvgDisabled}
                        readOnly={isSvgDisabled}
                        value={selectedElement.companyName !== undefined ? selectedElement.companyName : (selectedElement.text || "")}
                        onChange={(e) => {
                          if (isSvgDisabled) return;
                          const val = e.target.value;
                          updateElementsWithHistory(
                            elements.map((el) =>
                              el.id === selectedId
                                ? { ...el, companyName: val, text: val }
                                : el
                            )
                          );
                        }}
                        placeholder="COMPANY NAME"
                        className={`w-full rounded-lg px-2.5 py-1.5 text-xs shadow-2xs font-bold border outline-none ${
                          isSvgDisabled
                            ? "cursor-not-allowed bg-gray-100 text-gray-400 border-gray-200 pointer-events-none"
                            : "bg-white border-gray-300 text-slate-900 focus:border-amber-400"
                        }`}
                      />
                    </div>

                    <div
                      className={isSvgDisabled ? "cursor-not-allowed select-none" : ""}
                      onClick={isSvgDisabled ? notifySvgCannotModify : undefined}
                      title={isSvgDisabled ? "cannot modify the svg " : undefined}
                    >
                      <label className="text-[10px] uppercase font-bold text-slate-700 block mb-1">
                        Slogan / Arc Tagline
                      </label>
                      <input
                        type="text"
                        disabled={isSvgDisabled}
                        readOnly={isSvgDisabled}
                        value={selectedElement.slogan !== undefined ? selectedElement.slogan : "YOUR SLOGAN GOES HERE"}
                        onChange={(e) => {
                          if (isSvgDisabled) return;
                          updateSelected("slogan", e.target.value);
                        }}
                        placeholder="YOUR SLOGAN GOES HERE"
                        className={`w-full rounded-lg px-2.5 py-1.5 text-xs shadow-2xs font-medium border outline-none ${
                          isSvgDisabled
                            ? "cursor-not-allowed bg-gray-100 text-gray-400 border-gray-200 pointer-events-none"
                            : "bg-white border-gray-300 text-slate-900 focus:border-amber-400"
                        }`}
                      />
                    </div>

                    <div
                      className={isSvgDisabled ? "cursor-not-allowed select-none" : ""}
                      onClick={isSvgDisabled ? notifySvgCannotModify : undefined}
                      title={isSvgDisabled ? "cannot modify the svg " : undefined}
                    >
                      <label className="text-[10px] uppercase font-bold text-slate-700 block mb-1">
                        Badge Year / Date
                      </label>
                      <input
                        type="text"
                        disabled={isSvgDisabled}
                        readOnly={isSvgDisabled}
                        value={selectedElement.estYear !== undefined ? selectedElement.estYear : "EST. 2026"}
                        onChange={(e) => {
                          if (isSvgDisabled) return;
                          updateSelected("estYear", e.target.value);
                        }}
                        placeholder="EST. 2026"
                        className={`w-full rounded-lg px-2.5 py-1.5 text-xs shadow-2xs font-medium border outline-none ${
                          isSvgDisabled
                            ? "cursor-not-allowed bg-gray-100 text-gray-400 border-gray-200 pointer-events-none"
                            : "bg-white border-gray-300 text-slate-900 focus:border-amber-400"
                        }`}
                      />
                    </div>

                    <div
                      className={isSvgDisabled ? "cursor-not-allowed select-none" : ""}
                      onClick={isSvgDisabled ? notifySvgCannotModify : undefined}
                      title={isSvgDisabled ? "cannot modify the svg " : undefined}
                    >
                      <label className="text-[10px] uppercase font-bold text-slate-700 block mb-1">
                        Sub-Text / Website URL
                      </label>
                      <input
                        type="text"
                        disabled={isSvgDisabled}
                        readOnly={isSvgDisabled}
                        value={selectedElement.subText !== undefined ? selectedElement.subText : "WWW.YOURWEBSITE.COM"}
                        onChange={(e) => {
                          if (isSvgDisabled) return;
                          updateSelected("subText", e.target.value);
                        }}
                        placeholder="WWW.YOURWEBSITE.COM"
                        className={`w-full rounded-lg px-2.5 py-1.5 text-xs shadow-2xs font-medium border outline-none ${
                          isSvgDisabled
                            ? "cursor-not-allowed bg-gray-100 text-gray-400 border-gray-200 pointer-events-none"
                            : "bg-white border-gray-300 text-slate-900 focus:border-amber-400"
                        }`}
                      />
                    </div>
                  </div>
                );
              })() : (
                /* Standard Text Content Editor for other elements */
                selectedElement.text !== undefined && (
                  <div>
                    <label className="text-[10px] uppercase font-bold text-slate-600 block mb-1">Text Content</label>
                    <textarea
                      rows={3}
                      value={selectedElement.text || ""}
                      onChange={(e) => {
                        const val = e.target.value;
                        updateElementsWithHistory(
                          elements.map((el) =>
                            el.id === selectedId
                              ? { ...el, text: val, companyName: el.companyName !== undefined ? val : el.companyName }
                              : el
                          )
                        );
                      }}
                      className="w-full bg-gray-50 border border-gray-300 rounded-lg p-2 text-slate-900 outline-none focus:bg-white focus:border-amber-400 font-sans text-xs font-medium shadow-2xs"
                    />
                  </div>
                )
              )}

              {/* Fill / Vector Color Editor if applicable */}
              {selectedElement.fill !== undefined && (
                <div>
                  <label className="text-[10px] uppercase font-bold text-slate-600 block mb-1">Color / Fill</label>
                  <div className="flex items-center gap-2 bg-gray-50 border border-gray-300 px-2.5 py-1.5 rounded-lg shadow-2xs">
                    <input
                      type="color"
                      value={selectedElement.fill || "#f59e0b"}
                      onChange={(e) => updateSelected("fill", e.target.value)}
                      className="w-6 h-6 rounded cursor-pointer border-0 bg-transparent p-0"
                    />
                    <span className="font-mono text-xs text-slate-800 uppercase font-bold">{selectedElement.fill}</span>
                  </div>
                </div>
              )}

              {/* Social Media Links Inspector Controls */}
              {selectedElement.type === "social-links" && (
                <div className="space-y-3.5 pt-2 border-t border-gray-200">
                  <div className="flex items-center justify-between">
                    <h4 className="text-[11px] font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                      <Share2 className="w-3.5 h-3.5 text-indigo-600" />
                      <span>Social Media Settings</span>
                    </h4>
                    <span className="text-[10px] font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-full border border-indigo-200">
                      {selectedElement.platforms?.length || 0} Platforms
                    </span>
                  </div>

                  {/* Handle & Visibility */}
                  <div>
                    <label className="text-[10px] uppercase font-bold text-slate-600 block mb-1">
                      Handle / Label Text
                    </label>
                    <input
                      type="text"
                      value={selectedElement.handleText || ""}
                      onChange={(e) => updateSelected("handleText", e.target.value)}
                      placeholder="e.g. @yourbrand or website"
                      className="w-full bg-gray-50 border border-gray-300 rounded-lg px-2.5 py-1.5 text-slate-900 outline-none focus:bg-white focus:border-indigo-400 text-xs font-medium shadow-2xs"
                    />
                    <div className="flex items-center gap-2 mt-1.5">
                      <input
                        type="checkbox"
                        id="canva-inspector-show-handle"
                        checked={!!selectedElement.showHandle}
                        onChange={(e) => updateSelected("showHandle", e.target.checked)}
                        className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer"
                      />
                      <label htmlFor="canva-inspector-show-handle" className="text-[11px] text-slate-600 cursor-pointer">
                        Display handle text on artboard
                      </label>
                    </div>
                  </div>

                  {/* Platform Toggles */}
                  <div>
                    <label className="text-[10px] uppercase font-bold text-slate-600 block mb-1.5">
                      Toggle Active Platforms
                    </label>
                    <div className="grid grid-cols-2 gap-1.5">
                      {SOCIAL_PLATFORMS.map((platform) => {
                        const isCurrentActive = (selectedElement.platforms || []).includes(platform.id);
                        return (
                          <button
                            key={platform.id}
                            type="button"
                            onClick={() => {
                              const currentList = selectedElement.platforms || [];
                              const nextList = isCurrentActive
                                ? currentList.length > 1
                                  ? currentList.filter((p) => p !== platform.id)
                                  : currentList
                                : [...currentList, platform.id];
                              updateSelected("platforms", nextList);
                            }}
                            className={`flex items-center gap-1.5 px-2 py-1.5 rounded-lg text-[11px] font-medium transition-all border text-left cursor-pointer ${
                              isCurrentActive
                                ? "bg-indigo-50 border-indigo-300 text-indigo-900 font-bold shadow-2xs"
                                : "bg-gray-50 border-gray-200 text-slate-600 hover:bg-gray-100"
                            }`}
                          >
                            <span
                              style={{ background: isCurrentActive ? platform.bg : "#94a3b8" }}
                              className="w-4 h-4 rounded-full flex items-center justify-center text-white shrink-0"
                            >
                              {renderSocialIcon(platform.id, 9)}
                            </span>
                            <span className="truncate flex-1">{platform.name}</span>
                            {isCurrentActive && <Check className="w-3 h-3 text-indigo-600 shrink-0" />}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Style Theme */}
                  <div>
                    <label className="text-[10px] uppercase font-bold text-slate-600 block mb-1.5">
                      Badge Theme
                    </label>
                    <div className="grid grid-cols-3 gap-1.5">
                      {[
                        { id: "brand", label: "Brand" },
                        { id: "dark", label: "Dark" },
                        { id: "light", label: "Light" },
                        { id: "clay", label: "Clay 3D" },
                        { id: "minimal", label: "Minimal" }
                      ].map((v) => (
                        <button
                          key={v.id}
                          type="button"
                          onClick={() => updateSelected("styleVariant", v.id)}
                          className={`py-1 px-1.5 rounded-lg text-[10px] font-bold border transition-all text-center cursor-pointer ${
                            selectedElement.styleVariant === v.id
                              ? "bg-indigo-600 text-white border-indigo-600 shadow-2xs"
                              : "bg-gray-50 border-gray-200 text-slate-700 hover:bg-gray-100"
                          }`}
                        >
                          {v.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Icon Shape */}
                  <div>
                    <label className="text-[10px] uppercase font-bold text-slate-600 block mb-1.5">
                      Badge Shape
                    </label>
                    <div className="grid grid-cols-3 gap-1.5">
                      {[
                        { id: "circle", label: "Circle" },
                        { id: "rounded", label: "Rounded" },
                        { id: "square", label: "Square" }
                      ].map((s) => (
                        <button
                          key={s.id}
                          type="button"
                          onClick={() => updateSelected("iconShape", s.id)}
                          className={`py-1 px-1.5 rounded-lg text-[10px] font-bold border transition-all text-center cursor-pointer ${
                            selectedElement.iconShape === s.id
                              ? "bg-slate-900 text-white border-slate-900 shadow-2xs"
                              : "bg-gray-50 border-gray-200 text-slate-700 hover:bg-gray-100"
                          }`}
                        >
                          {s.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Size & Spacing Sliders */}
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="text-[10px] uppercase font-bold text-slate-600">Icon Size</label>
                        <span className="text-[10px] font-mono text-slate-500 font-bold">{selectedElement.iconSize || 20}px</span>
                      </div>
                      <input
                        type="range"
                        min="14"
                        max="36"
                        value={selectedElement.iconSize || 20}
                        onChange={(e) => updateSelected("iconSize", parseInt(e.target.value) || 20)}
                        className="w-full accent-indigo-600 cursor-pointer h-1.5 bg-gray-200 rounded-lg appearance-none"
                      />
                    </div>
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="text-[10px] uppercase font-bold text-slate-600">Spacing Gap</label>
                        <span className="text-[10px] font-mono text-slate-500 font-bold">{selectedElement.gap || 8}px</span>
                      </div>
                      <input
                        type="range"
                        min="4"
                        max="24"
                        value={selectedElement.gap || 8}
                        onChange={(e) => updateSelected("gap", parseInt(e.target.value) || 8)}
                        className="w-full accent-indigo-600 cursor-pointer h-1.5 bg-gray-200 rounded-lg appearance-none"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Shape-specific styling (Border, Opacity, Badge Text) */}
              {(selectedElement.type === "shape-circle" || selectedElement.type === "shape-box") && (
                <div className="space-y-3 pt-2 border-t border-gray-200">
                  <h4 className="text-[11px] font-bold text-slate-700 uppercase tracking-wider">Badge Styling</h4>
                  
                  <div>
                    <label className="text-[10px] uppercase font-bold text-slate-600 block mb-1">Optional Badge Text</label>
                    <input
                      type="text"
                      value={selectedElement.text || ""}
                      onChange={(e) => updateSelected("text", e.target.value)}
                      placeholder="e.g. 50% OFF, PRO, NEW"
                      className="w-full bg-gray-50 border border-gray-300 rounded-lg px-2.5 py-1.5 text-slate-900 outline-none focus:bg-white focus:border-amber-400 text-xs font-medium shadow-2xs"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="text-[10px] uppercase font-bold text-slate-600 block mb-1">Border Color</label>
                      <div className="flex items-center gap-2 bg-gray-50 border border-gray-300 px-2 py-1 rounded-lg shadow-2xs">
                        <input
                          type="color"
                          value={selectedElement.borderColor || "#000000"}
                          onChange={(e) => updateSelected("borderColor", e.target.value)}
                          className="w-5 h-5 rounded cursor-pointer border-0 bg-transparent p-0"
                        />
                        <span className="font-mono text-[10px] text-slate-700 truncate">{selectedElement.borderColor || "#000000"}</span>
                      </div>
                    </div>

                    <div>
                      <label className="text-[10px] uppercase font-bold text-slate-600 block mb-1">Border Width</label>
                      <input
                        type="number"
                        min="0"
                        max="20"
                        value={selectedElement.borderWidth || 0}
                        onChange={(e) => updateSelected("borderWidth", parseInt(e.target.value) || 0)}
                        className="w-full bg-gray-50 border border-gray-300 rounded-lg px-2.5 py-1 text-slate-900 font-mono text-xs shadow-2xs"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Azalea Artwork Styling */}
              {selectedElement.type === "azalea-artwork" && (
                <div className="space-y-3 pt-2 border-t border-gray-200">
                  <h4 className="text-[11px] font-bold text-slate-700 uppercase tracking-wider">Emblem Colors</h4>
                  
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="text-[10px] uppercase font-bold text-slate-600 block mb-1">Splash Color</label>
                      <div className="flex items-center gap-2 bg-gray-50 border border-gray-300 px-2 py-1 rounded-lg shadow-2xs">
                        <input
                          type="color"
                          value={selectedElement.fillPrimary || "#f97316"}
                          onChange={(e) => updateSelected("fillPrimary", e.target.value)}
                          className="w-5 h-5 rounded cursor-pointer border-0 bg-transparent p-0"
                        />
                        <span className="font-mono text-[10px] text-slate-700 truncate">{selectedElement.fillPrimary || "#f97316"}</span>
                      </div>
                    </div>

                    <div>
                      <label className="text-[10px] uppercase font-bold text-slate-600 block mb-1">Triangle Frame</label>
                      <div className="flex items-center gap-2 bg-gray-50 border border-gray-300 px-2 py-1 rounded-lg shadow-2xs">
                        <input
                          type="color"
                          value={selectedElement.strokeColor || "#000000"}
                          onChange={(e) => updateSelected("strokeColor", e.target.value)}
                          className="w-5 h-5 rounded cursor-pointer border-0 bg-transparent p-0"
                        />
                        <span className="font-mono text-[10px] text-slate-700 truncate">{selectedElement.strokeColor || "#000000"}</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Speaker Card Controls */}
              {selectedElement.type === "speaker-card" && (
                <div className="space-y-3 pt-2 border-t border-gray-200">
                  <h4 className="text-[11px] font-bold text-slate-700 uppercase tracking-wider">Speaker Profile</h4>
                  <div>
                    <label className="text-[10px] uppercase font-bold text-slate-600 block mb-1">Speaker Name</label>
                    <input
                      type="text"
                      value={selectedElement.speakerName || selectedElement.name || ""}
                      onChange={(e) => updateSelected("speakerName", e.target.value)}
                      className="w-full bg-gray-50 border border-gray-300 rounded-lg px-2.5 py-1.5 text-slate-900 outline-none focus:bg-white focus:border-amber-400 text-xs font-medium shadow-2xs"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] uppercase font-bold text-slate-600 block mb-1">Speaker Role / Title</label>
                    <input
                      type="text"
                      value={selectedElement.speakerRole || ""}
                      onChange={(e) => updateSelected("speakerRole", e.target.value)}
                      className="w-full bg-gray-50 border border-gray-300 rounded-lg px-2.5 py-1.5 text-slate-900 outline-none focus:bg-white focus:border-amber-400 text-xs font-medium shadow-2xs"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] uppercase font-bold text-slate-600 block mb-1">Ring / Avatar Color</label>
                    <div className="flex items-center gap-2 bg-gray-50 border border-gray-300 px-2 py-1 rounded-lg shadow-2xs">
                      <input
                        type="color"
                        value={selectedElement.strokeColor || selectedElement.avatarColor || "#38bdf8"}
                        onChange={(e) => {
                          updateSelected("strokeColor", e.target.value);
                          updateSelected("avatarColor", e.target.value);
                        }}
                        className="w-5 h-5 rounded cursor-pointer border-0 bg-transparent p-0"
                      />
                      <span className="font-mono text-[10px] text-slate-700 truncate">{selectedElement.strokeColor || "#38bdf8"}</span>
                    </div>
                  </div>
                </div>
              )}

              {/* Step Card details editor */}
              {selectedElement.type === "step-card" && (
                <div className="space-y-2">
                  <div>
                    <label className="text-[10px] uppercase font-bold text-slate-600 block mb-1">Step Title</label>
                    <input
                      type="text"
                      value={selectedElement.title || ""}
                      onChange={(e) => updateSelected("title", e.target.value)}
                      className="w-full bg-gray-50 border border-gray-300 rounded-lg px-2.5 py-1.5 text-slate-900 outline-none focus:bg-white focus:border-amber-400 shadow-2xs font-medium"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] uppercase font-bold text-slate-600 block mb-1">Step Description</label>
                    <textarea
                      rows={2}
                      value={selectedElement.desc || ""}
                      onChange={(e) => updateSelected("desc", e.target.value)}
                      className="w-full bg-gray-50 border border-gray-300 rounded-lg p-2 text-slate-900 outline-none focus:bg-white focus:border-amber-400 shadow-2xs font-medium"
                    />
                  </div>
                </div>
              )}

              {/* Image & Brand Logo Controls */}
              {(selectedElement.type === "image" || selectedElement.type === "logo") && (
                <div className="space-y-3 p-3 rounded-xl bg-blue-50/50 border border-blue-200">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold text-blue-900 uppercase">Logo Properties</span>
                    <span className="text-[9px] text-blue-700 bg-white px-1.5 py-0.5 rounded border border-blue-200 font-bold">
                      {selectedElement.type === "logo" ? "Brand Emblem" : "Image"}
                    </span>
                  </div>

                  {/* Preview */}
                  {selectedElement.src && (
                    <div className="w-full h-20 rounded-lg bg-white border border-blue-200 flex items-center justify-center p-2 overflow-hidden shadow-2xs">
                      <img
                        src={selectedElement.src}
                        alt="Preview"
                        className="max-h-full max-w-full object-contain"
                        onError={(e) => {
                          e.currentTarget.style.display = "none";
                        }}
                      />
                    </div>
                  )}

                  {/* Replace Button */}
                  <label className="w-full py-1.5 px-3 rounded-lg bg-white hover:bg-blue-50 border border-blue-300 text-blue-700 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-colors shadow-2xs">
                    <Upload className="w-3.5 h-3.5" />
                    <span>Upload New / Replace</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        const reader = new FileReader();
                        reader.onload = (ev) => {
                          const url = ev.target?.result;
                          saveUploadedLogo(url, file.name);
                          updateSelected("src", url);
                        };
                        reader.readAsDataURL(file);
                      }}
                    />
                  </label>

                  {/* Opacity slider */}
                  <div>
                    <div className="flex justify-between text-[10px] text-slate-600 mb-1 font-semibold">
                      <span>Opacity</span>
                      <span className="font-mono">{Math.round((selectedElement.opacity !== undefined ? selectedElement.opacity : 1) * 100)}%</span>
                    </div>
                    <input
                      type="range"
                      min="0.1"
                      max="1"
                      step="0.05"
                      value={selectedElement.opacity !== undefined ? selectedElement.opacity : 1}
                      onChange={(e) => updateSelected("opacity", parseFloat(e.target.value))}
                      className="w-full accent-blue-600 cursor-pointer"
                    />
                  </div>

                  {/* Corner Radius */}
                  <div>
                    <div className="flex justify-between text-[10px] text-slate-600 mb-1 font-semibold">
                      <span>Corner Radius</span>
                      <span className="font-mono">{selectedElement.borderRadius || 0}px</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="40"
                      step="2"
                      value={selectedElement.borderRadius || 0}
                      onChange={(e) => updateSelected("borderRadius", parseInt(e.target.value) || 0)}
                      className="w-full accent-blue-600 cursor-pointer"
                    />
                  </div>
                </div>
              )}

              {/* Dimensions and Coordinates */}
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] text-slate-600 uppercase font-bold block mb-1">X Position</label>
                  <input
                    type="number"
                    value={selectedElement.x}
                    onChange={(e) => updateSelected("x", parseInt(e.target.value) || 0)}
                    className="w-full bg-gray-50 border border-gray-300 rounded-lg px-2 py-1 text-slate-900 font-mono shadow-2xs"
                  />
                </div>
                <div>
                  <label className="text-[10px] text-slate-600 uppercase font-bold block mb-1">Y Position</label>
                  <input
                    type="number"
                    value={selectedElement.y}
                    onChange={(e) => updateSelected("y", parseInt(e.target.value) || 0)}
                    className="w-full bg-gray-50 border border-gray-300 rounded-lg px-2 py-1 text-slate-900 font-mono shadow-2xs"
                  />
                </div>
              </div>

              {selectedElement.width !== undefined && (
                <div className="space-y-2 pt-2 border-t border-gray-200">
                  <div className="flex items-center justify-between">
                    <label className="text-[10px] text-slate-600 uppercase font-bold flex items-center gap-1">
                      <Maximize2 className="w-3 h-3 text-blue-600" />
                      <span>Resize &amp; Dimensions</span>
                    </label>
                    <span className="text-[10px] font-mono text-slate-500 font-semibold">
                      {Math.round(selectedElement.width)}×{Math.round(selectedElement.height || 0)}px
                    </span>
                  </div>

                  {/* Quick Scale Presets */}
                  <div className="grid grid-cols-4 gap-1">
                    {[
                      { label: "75%", scale: 0.75 },
                      { label: "100%", scale: 1.0 },
                      { label: "125%", scale: 1.25 },
                      { label: "150%", scale: 1.5 }
                    ].map((p) => (
                      <button
                        key={p.label}
                        type="button"
                        onClick={() => handlePresetScaleElement(selectedId, p.scale)}
                        className="py-1 px-1 rounded bg-gray-50 hover:bg-blue-50 hover:text-blue-600 hover:border-blue-300 border border-gray-200 text-slate-700 text-[10px] font-bold transition-colors shadow-2xs cursor-pointer"
                      >
                        {p.label}
                      </button>
                    ))}
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="text-[10px] text-slate-600 uppercase font-bold block mb-1">Width (px)</label>
                      <input
                        type="number"
                        min="20"
                        value={Math.round(selectedElement.width)}
                        onChange={(e) => updateSelected("width", parseInt(e.target.value) || 10)}
                        className="w-full bg-gray-50 border border-gray-300 rounded-lg px-2 py-1 text-slate-900 font-mono shadow-2xs text-xs"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] text-slate-600 uppercase font-bold block mb-1">Height (px)</label>
                      <input
                        type="number"
                        min="15"
                        value={Math.round(selectedElement.height || 0)}
                        onChange={(e) => updateSelected("height", parseInt(e.target.value) || 10)}
                        className="w-full bg-gray-50 border border-gray-300 rounded-lg px-2 py-1 text-slate-900 font-mono shadow-2xs text-xs"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Layer & Stacking Position Section */}
              <div className="pt-2 border-t border-gray-200 space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-[10px] text-slate-700 uppercase font-bold flex items-center gap-1.5">
                    <Layers className="w-3.5 h-3.5 text-amber-600" />
                    <span>Layer &amp; Stacking</span>
                  </label>
                  <span className="text-[10px] font-mono text-amber-800 bg-amber-50 border border-amber-300 px-1.5 py-0.5 rounded font-bold">
                    Z-Index: {selectedElement.zIndex || 10}
                  </span>
                </div>

                {/* 4 Action Buttons: Front, Forward, Backward, Back */}
                <div className="grid grid-cols-4 gap-1">
                  <button
                    type="button"
                    onClick={() => handleLayerAction(selectedElement.id, "front")}
                    className="py-1.5 px-1 rounded-lg bg-gray-50 hover:bg-amber-50 hover:text-amber-800 border border-gray-200 hover:border-amber-300 text-[10px] font-bold flex flex-col items-center gap-1 transition-colors shadow-2xs cursor-pointer"
                    title="Bring to Front (Shift + ])"
                  >
                    <ArrowUpToLine className="w-3.5 h-3.5 text-amber-600" />
                    <span>To Front</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleLayerAction(selectedElement.id, "forward")}
                    className="py-1.5 px-1 rounded-lg bg-gray-50 hover:bg-amber-50 hover:text-amber-800 border border-gray-200 hover:border-amber-300 text-[10px] font-bold flex flex-col items-center gap-1 transition-colors shadow-2xs cursor-pointer"
                    title="Bring Forward (])"
                  >
                    <ChevronUp className="w-3.5 h-3.5 text-blue-600" />
                    <span>Forward</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleLayerAction(selectedElement.id, "backward")}
                    className="py-1.5 px-1 rounded-lg bg-gray-50 hover:bg-amber-50 hover:text-amber-800 border border-gray-200 hover:border-amber-300 text-[10px] font-bold flex flex-col items-center gap-1 transition-colors shadow-2xs cursor-pointer"
                    title="Send Backward ([)"
                  >
                    <ChevronDown className="w-3.5 h-3.5 text-blue-600" />
                    <span>Backward</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleLayerAction(selectedElement.id, "back")}
                    className="py-1.5 px-1 rounded-lg bg-gray-50 hover:bg-amber-50 hover:text-amber-800 border border-gray-200 hover:border-amber-300 text-[10px] font-bold flex flex-col items-center gap-1 transition-colors shadow-2xs cursor-pointer"
                    title="Send to Back (Shift + [)"
                  >
                    <ArrowDownToLine className="w-3.5 h-3.5 text-purple-600" />
                    <span>To Back</span>
                  </button>
                </div>

                {/* Toggles & Direct Z-Index Stepper */}
                <div className="flex items-center justify-between gap-2 pt-1">
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => handleLayerAction(selectedElement.id, "toggle-visibility")}
                      className={`py-1 px-2 rounded-lg border text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer ${
                        selectedElement.hidden
                          ? "bg-rose-50 border-rose-300 text-rose-700"
                          : "bg-gray-50 border-gray-200 text-slate-700 hover:bg-gray-100"
                      }`}
                      title={selectedElement.hidden ? "Unhide Element" : "Hide Element"}
                    >
                      {selectedElement.hidden ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                      <span className="text-[10px]">{selectedElement.hidden ? "Hidden" : "Visible"}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleLayerAction(selectedElement.id, "toggle-lock")}
                      className={`py-1 px-2 rounded-lg border text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer ${
                        selectedElement.locked
                          ? "bg-amber-50 border-amber-300 text-amber-800"
                          : "bg-gray-50 border-gray-200 text-slate-700 hover:bg-gray-100"
                      }`}
                      title={selectedElement.locked ? "Unlock Element" : "Lock Element"}
                    >
                      {selectedElement.locked ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
                      <span className="text-[10px]">{selectedElement.locked ? "Locked" : "Unlocked"}</span>
                    </button>
                  </div>

                  <div className="flex items-center gap-1">
                    <span className="text-[10px] text-slate-500 font-bold">Z:</span>
                    <input
                      type="number"
                      min="1"
                      max="999"
                      value={selectedElement.zIndex || 10}
                      onChange={(e) => {
                        const val = parseInt(e.target.value, 10);
                        if (!isNaN(val)) updateSelected("zIndex", Math.max(1, val));
                      }}
                      className="w-14 bg-gray-50 border border-gray-300 rounded-lg px-1.5 py-0.5 text-center font-mono text-xs text-slate-900 focus:border-amber-400 outline-none shadow-2xs"
                    />
                  </div>
                </div>
              </div>

              {/* Shadows & Outline Glow Effect Button */}
              <div className="pt-2 border-t border-gray-200">
                <button
                  type="button"
                  onClick={handleOpenShadows}
                  className={`w-full py-2 px-3 rounded-lg border font-bold flex items-center justify-center gap-2 text-xs transition-colors shadow-2xs cursor-pointer ${
                    selectedElement.shadow?.enabled
                      ? "bg-purple-100 hover:bg-purple-200 border-purple-300 text-purple-800"
                      : "bg-purple-50 hover:bg-purple-100 border-purple-200 text-purple-700"
                  }`}
                >
                  <Sparkles className="w-3.5 h-3.5 text-purple-600" />
                  <span>{selectedElement.shadow?.enabled ? "Edit Shadows & Glow (Active)" : "Add Shadow / Glow Effect"}</span>
                </button>
              </div>

              {/* Quick Actions */}
              <div className="pt-2 flex gap-2">
                <button
                  onClick={handleDuplicate}
                  className="flex-1 py-2 px-3 rounded-lg bg-gray-50 hover:bg-gray-100 border border-gray-300 font-bold flex items-center justify-center gap-1.5 text-xs text-slate-800 transition-colors shadow-2xs"
                >
                  <Copy className="w-3.5 h-3.5" /> Duplicate
                </button>
                <button
                  onClick={handleDelete}
                  className="py-2 px-3 rounded-lg bg-red-50 hover:bg-red-100 border border-red-200 text-red-600 font-bold flex items-center justify-center gap-1.5 text-xs transition-colors shadow-2xs"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>

            </div>
          ) : (
            <div className="space-y-4 text-xs text-slate-600">
              <div className="p-3 bg-gray-50 rounded-xl border border-gray-200 space-y-2 shadow-2xs">
                <div className="flex justify-between">
                  <span>Target Format</span>
                  <span className="font-bold text-slate-900">A4 Flyer (Vector)</span>
                </div>
                <div className="flex justify-between">
                  <span>Ratio</span>
                  <span className="font-bold text-slate-900">{aspectRatio} ({canvasWidth}×{canvasHeight} pt)</span>
                </div>
                <div className="flex justify-between">
                  <span>Resolution</span>
                  <span className="font-bold text-emerald-600">300 DPI Vector</span>
                </div>
                <div className="flex justify-between">
                  <span>Layers</span>
                  <span className="font-bold text-slate-900">{elements.length} Items</span>
                </div>

                {/* Page Dimension Adjustment */}
                <div className="pt-2 border-t border-gray-200/80">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-[11px] font-bold text-slate-700">Page Artboard Sizing</span>
                    <span className="text-[10px] text-slate-500 font-mono font-medium">{canvasWidth}×{canvasHeight} pt</span>
                  </div>
                  <div className="grid grid-cols-3 gap-1">
                    {[
                      { id: "compact", label: "Compact", w: 440, h: 587 },
                      { id: "medium", label: "Medium", w: 470, h: 627 },
                      { id: "standard", label: "Standard", w: 500, h: 667 }
                    ].map((preset) => {
                      const isCurrent = canvasWidth === preset.w && canvasHeight === preset.h;
                      return (
                        <button
                          key={preset.id}
                          type="button"
                          onClick={() => handleCustomCanvasResize(preset.w, preset.h)}
                          className={`py-1 px-1 rounded-lg border text-[10px] font-semibold transition-all cursor-pointer text-center ${
                            isCurrent
                              ? "bg-amber-50 border-amber-400 text-amber-900 font-bold shadow-2xs"
                              : "bg-white border-gray-200 text-slate-600 hover:bg-gray-100"
                          }`}
                          title={`Set artboard to ${preset.w}×${preset.h} pt`}
                        >
                          <div>{preset.label}</div>
                          <div className="text-[9px] font-mono text-slate-400 font-normal">{preset.w}×{preset.h}</div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Canvas Background Color Option */}
              <div className="space-y-2 p-3 bg-gray-50 rounded-xl border border-gray-200 shadow-2xs">
                <div className="flex items-center justify-between">
                  <label className="text-[10px] uppercase font-bold text-slate-700 block">Canvas Background Color</label>
                  {typeof canvasBg === "string" && !canvasBg.startsWith("#") && (
                    <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 flex items-center gap-1">
                      <Sparkles className="w-2.5 h-2.5 text-amber-600" />
                      Theme Pattern
                    </span>
                  )}
                </div>

                {typeof canvasBg === "string" && canvasBg.startsWith("#") ? (
                  <div className="flex items-center gap-2 bg-white p-2 rounded-xl border border-gray-300 shadow-2xs">
                    <input
                      type="color"
                      value={canvasBg}
                      onChange={(e) => setCanvasBg(e.target.value)}
                      className="w-7 h-7 rounded-lg cursor-pointer bg-transparent border-0 shrink-0"
                    />
                    <span className="font-mono text-slate-900 font-bold text-xs">{canvasBg.toUpperCase()}</span>
                  </div>
                ) : (
                  <div className="bg-white p-2.5 rounded-xl border border-gray-300 shadow-2xs space-y-2">
                    <div className="flex items-center gap-2.5">
                      <div
                        className="w-9 h-9 rounded-lg border border-slate-300 shadow-inner shrink-0 bg-cover bg-center"
                        style={{ background: canvasBg }}
                        title="Canvas Background Preview"
                      />
                      <div className="flex-1 min-w-0">
                        <span className="text-xs font-bold text-slate-900 truncate block">
                          {canvasBg?.includes("gBurst") || canvasBg?.includes("1f0a38")
                            ? "Diwali Fireworks Theme"
                            : canvasBg?.includes("snow") || canvasBg?.includes("0d294a")
                            ? "Christmas Snowfall Sky"
                            : canvasBg?.includes("12:00") || canvasBg?.includes("1f1830")
                            ? "New Year Midnight Theme"
                            : "Theme Pattern / Gradient"}
                        </span>
                        <span className="text-[10px] text-slate-500 truncate block">
                          Vector artwork & gradient pattern
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-4 gap-1.5 pt-1">
                  {[
                    { label: "White", val: "#ffffff" },
                    { label: "Cream", val: "#fefce8" },
                    { label: "Slate", val: "#f1f5f9" },
                    { label: "Dark", val: "#0f172a" }
                  ].map((preset) => (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => setCanvasBg(preset.val)}
                      className={`py-1 px-1.5 rounded-lg border text-[10px] font-semibold flex items-center justify-center gap-1 transition-all shadow-2xs ${
                        canvasBg?.toLowerCase?.() === preset.val.toLowerCase()
                          ? "bg-amber-50 border-amber-400 text-amber-900 font-bold"
                          : "bg-white border-gray-200 text-slate-700 hover:bg-gray-100"
                      }`}
                    >
                      <span className="w-2.5 h-2.5 rounded-full border border-gray-300" style={{ backgroundColor: preset.val }} />
                      <span>{preset.label}</span>
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={handleSetWhiteBgBlackText}
                  className="w-full mt-2 py-2 px-3 rounded-xl bg-slate-900 hover:bg-black text-white text-xs font-bold transition-all shadow-xs flex items-center justify-center gap-1.5"
                >
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Set White Bg + Black Text</span>
                </button>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] uppercase font-bold text-slate-600 block">Theme Color</label>
                <div className="flex items-center gap-2 bg-gray-50 p-2 rounded-xl border border-gray-300 shadow-2xs">
                  <input
                    type="color"
                    value={activePresetColor}
                    onChange={(e) => handleApplyPalette(e.target.value, "#000000")}
                    className="w-7 h-7 rounded-lg cursor-pointer bg-transparent border-0"
                  />
                  <span className="font-mono text-slate-900 text-xs font-bold">{activePresetColor.toUpperCase()}</span>
                </div>
              </div>

              <p className="text-[11px] text-slate-500 leading-relaxed">
                Select any headline, shape, or card to customize typography, colors, and layout in real-time.
              </p>
            </div>
          )}
        </aside>
      </div>

      {/* ── MOBILE BOTTOM TOOLBAR (Canva Style Quick Tabs) ────────────── */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 h-14 bg-white/95 backdrop-blur-md border-t border-gray-200 flex items-center justify-around z-30 px-1 shadow-[0_-4px_20px_rgba(0,0,0,0.06)] select-none">
        {[
          { id: "elements", label: "Elements", icon: Square },
          { id: "qrcode", label: "QR Code", icon: QrCode },
          { id: "social", label: "Social", icon: Share2 },
          { id: "text", label: "Text", icon: Type },
          { id: "festivals", label: "Festivals", icon: Sparkles },
          { id: "uploads", label: "Uploads", icon: Upload },
          { id: "colors", label: "Colors", icon: Palette },
          { id: "layers", label: "Layers", icon: Layers }
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id && drawerOpen;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                if (tab.id === "qrcode") {
                  setQrModalOpen(true);
                  return;
                }
                if (activeTab === tab.id && drawerOpen) {
                  setDrawerOpen(false);
                } else {
                  setActiveTab(tab.id);
                  setDrawerOpen(true);
                  setMobileInspectorOpen(false);
                }
              }}
              className={`flex flex-col items-center justify-center py-1 px-1.5 rounded-xl transition-all ${
                isActive
                  ? "text-amber-600 font-bold bg-amber-50"
                  : "text-slate-500 hover:text-slate-900"
              }`}
            >
              <Icon className="w-4 h-4" />
              <span className="text-[9px] mt-0.5 font-medium">{tab.label}</span>
            </button>
          );
        })}
        <button
          type="button"
          onClick={() => {
            setMobileInspectorOpen((v) => !v);
            if (!mobileInspectorOpen) setDrawerOpen(false);
          }}
          className={`flex flex-col items-center justify-center py-1 px-1.5 rounded-xl transition-all ${
            mobileInspectorOpen
              ? "text-amber-600 font-bold bg-amber-50"
              : "text-slate-500 hover:text-slate-900"
          }`}
        >
          <Sliders className="w-4 h-4" />
          <span className="text-[9px] mt-0.5 font-medium">Specs</span>
        </button>
      </nav>

      {/* ── QR CODE POPUP WORKING SPACE MODAL (No aside drawer squishing canvas) ── */}
      {qrModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-950/65 backdrop-blur-sm animate-in fade-in duration-200"
          onClick={() => setQrModalOpen(false)}
        >
          <div
            className="relative bg-white rounded-3xl shadow-2xl border border-slate-200/90 w-full max-w-xl max-h-[92vh] flex flex-col overflow-hidden animate-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between px-5 sm:px-6 py-4 border-b border-gray-200 bg-slate-50/80">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-600 shadow-xs shrink-0">
                  <QrCode className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm sm:text-base font-black text-slate-900">QR Code Studio Workspace</h3>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 border border-amber-300">
                      Vector SVG
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500">
                    Design scannable QR codes with custom colors, gradients, motifs &amp; direct placement
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setQrModalOpen(false)}
                className="p-2 rounded-xl text-slate-400 hover:text-slate-800 hover:bg-gray-200/70 transition-colors cursor-pointer"
                title="Close QR Studio"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body: QrCodePanel */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-6">
              <QrCodePanel
                onAddQrToCanvas={(...args) => {
                  handleAddQrToCanvas(...args);
                  setQrModalOpen(false);
                }}
                currentPresetColor={activePresetColor}
              />
            </div>
          </div>
        </div>
      )}

    </div>
  );
}