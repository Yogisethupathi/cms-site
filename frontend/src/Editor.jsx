import { useCallback, useContext, useEffect, useRef, useState, createContext } from "react";
import DraggableBox from "./components/DraggableBox.jsx";
import SiteFooter from "./components/SiteFooter.jsx";
import EditableSiteHeader, { HEADER_THEMES, HEADER_LAYOUTS } from "./components/EditableSiteHeader.jsx";
import SiteHero, { HERO_THEMES, HERO_LAYOUTS, HERO_HEIGHTS } from "./components/SiteHero.jsx";
import { HospitalDoctorsBlock, CafeMenuBoardBlock, HotelSuitesBlock, SaasCloudBlock } from "./components/SiteTemplateBlocks.jsx";
import CustomColorButton from "./components/CustomColorButton.jsx";
import SiteOuterLayerBar from "./components/SiteOuterLayerBar.jsx";
import ConnectDomainModal from "./components/ConnectDomainModal.jsx";
import SectionBackgroundModal from "./components/SectionBackgroundModal.jsx";
import SiteFormBlock, { FORM_PRESETS } from "./themed_form/ThemedSiteFormBlock.jsx";
import SiteLogoUploadModal from "./components/SiteLogoUploadModal.jsx";
import { FESTIVAL_THEMES, SAMPLE_BRAND_LOGOS } from "./festivalThemes.js";

// Stable module-level toast timer — survives component re-renders.
let _editorToastTimer = null;
import {
  Undo2, Redo2, MonitorSmartphone, Link2, UserPlus,
  Pencil, Copy, Trash2, Type, Image as ImageIcon, Code2,
  Triangle, ChevronUp, ChevronDown, X, Send, Clock, Eye,
  UtensilsCrossed, CalendarCheck, Images, Plus, GripVertical,
  ChevronsUpDown, List, GalleryHorizontal, RectangleHorizontal, Minus,
  Space, Share2, SquareDashedBottom, Users, Frame, Youtube, Calendar,
  ChevronLeft, ChevronRight, Instagram, Facebook, Twitter, Linkedin,
  AlignLeft, AlignCenter, AlignRight, Move, RotateCcw, SlidersHorizontal,
  Sparkles, Check, CaseUpper, Palette, Monitor, Tablet, Smartphone,
  Cloud, CheckCircle2, Layers, Search, ArrowRight, Download, Tag, AlertCircle,
  ShieldCheck, Dumbbell, Crown, Pin, Video, ClipboardList, FileText,
  Upload, Lock, Unlock, Anchor, LogOut,
  TextCursorInput, CodeXml, Clapperboard, FileSignature,
  Menu, Maximize2, Settings, MoreVertical, Grid3x3, FileCog
} from "lucide-react";
import {
  STICKER_ICON_CATEGORIES,
  STICKERS_AND_ICONS_DATA,
  renderStickerOrIcon
} from "./stickersAndIcons.jsx";

export const THEME_FONTS = [
  {
    id: "google-sans",
    name: "Simple",
    family: "'Google Sans', Roboto, sans-serif",
    category: "Modern Sans",
    preview: "Ag",
    desc: "Clean & balanced default",
  },
  {
    id: "playfair",
    name: "Aristotle",
    family: "'Playfair Display', Georgia, serif",
    category: "Editorial Serif",
    preview: "Ag",
    desc: "Sophisticated luxury serif",
  },
  {
    id: "poppins",
    name: "Vision",
    family: "'Poppins', sans-serif",
    category: "Geometric Sans",
    preview: "Ag",
    desc: "Contemporary, crisp & rounded",
  },
  {
    id: "montserrat",
    name: "Impression",
    family: "'Montserrat', sans-serif",
    category: "Display Sans",
    preview: "Ag",
    desc: "Bold & confident display",
  },
  {
    id: "lora",
    name: "Level",
    family: "'Lora', Georgia, serif",
    category: "Warm Serif",
    preview: "Ag",
    desc: "Classic warm editorial",
  },
  {
    id: "space-grotesk",
    name: "Diplomat",
    family: "'Space Grotesk', monospace, sans-serif",
    category: "Tech Grotesk",
    preview: "Ag",
    desc: "Distinctive & technical",
  },
  {
    id: "cinzel",
    name: "Cinzel",
    family: "'Cinzel', Georgia, serif",
    category: "Grand Headline",
    preview: "Ag",
    desc: "Classical monument capitals",
  },
  {
    id: "outfit",
    name: "Outfit",
    family: "'Outfit', sans-serif",
    category: "Modern Clean",
    preview: "Ag",
    desc: "Trendy, sleek geometric",
  },
];

export const TITLE_SIZE_PRESETS = [
  { label: "Small", value: 38 },
  { label: "Normal", value: 56 },
  { label: "Large", value: 70 },
  { label: "XL", value: 84 },
];

export const FONT_WEIGHT_OPTIONS = [
  { label: "Light", value: "300" },
  { label: "Regular", value: "400" },
  { label: "Medium", value: "500" },
  { label: "SemiBold", value: "600" },
  { label: "Bold", value: "700" },
];

export const BODY_SIZE_PRESETS = [
  { label: "Compact", value: "text-sm", desc: "14px" },
  { label: "Standard", value: "text-base", desc: "16px" },
  { label: "Relaxed", value: "text-lg", desc: "18px" },
];

// Map Tailwind body-size class → CSS pixel value for inline styles
const BODY_SIZE_PX = {
  "text-sm": "14px",
  "text-base": "16px",
  "text-lg": "18px",
};

export const TEXT_COLOR_PRESETS = [
  "#000000",
  "#1f2937",
  "#475569",
  "#ffffff",
  "#2563eb",
  "#0284c7",
  "#059669",
  "#16a34a",
  "#d97706",
  "#ea580c",
  "#dc2626",
  "#9333ea",
];

export function TextColorIcon({ className = "w-4 h-4" }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="M3 9h18"></path>
      <path d="m6 18 6-12 6 12"></path>
      <path d="M8 14h8"></path>
      <path d="M4 22h16"></path>
    </svg>
  );
}

const BLOCK_VARIANTS = [
  "img-left-text-right", "img-img-row",
  "img-img-col-left", "img-center",
  "img-row-3", "img-2col-text",
];

// Starting content for each layout variant when it's inserted — real image
// slots (empty, browsable) and real editable text, not just a preview.
const LAYOUT_DEFAULTS = {
  "img-left-text-right": {
    images: [null],
    texts: [{ heading: "Heading", body: "Add a short description of this section." }],
  },
  "img-img-row": { images: [null, null] },
  "img-img-col-left": { images: [null, null, null] },
  "img-center": { images: [null] },
  "img-row-3": { images: [null, null, null] },
  "img-2col-text": {
    images: [null, null],
    texts: [
      { heading: "Heading", body: "Add a short description." },
      { heading: "Heading", body: "Add a short description." },
    ],
  },
};

function BlockThumb({ variant }) {
  const box = "bg-gray-100 border border-gray-200 rounded-sm flex items-center justify-center text-gray-400";
  switch (variant) {
    case "img-left-text-right":
      return (
        <div className="w-full h-full flex gap-2 p-3">
          <div className={`${box} w-1/2 h-full`}><ImageIcon className="w-5 h-5" /></div>
          <div className="w-1/2 flex flex-col justify-center gap-2">
            <div className="h-1.5 bg-gray-300 rounded w-full" />
            <div className="h-1.5 bg-gray-200 rounded w-4/5" />
            <div className="h-1.5 bg-gray-200 rounded w-3/5" />
          </div>
        </div>
      );
    case "img-img-row":
      return (
        <div className="w-full h-full flex gap-2 p-3">
          <div className={`${box} w-1/2 h-full`}><ImageIcon className="w-5 h-5" /></div>
          <div className={`${box} w-1/2 h-full`}><ImageIcon className="w-5 h-5" /></div>
        </div>
      );
    case "img-img-col-left":
      return (
        <div className="w-full h-full flex gap-2 p-3">
          <div className="w-1/2 flex flex-col gap-2">
            <div className={`${box} h-1/2`}><ImageIcon className="w-4 h-4" /></div>
            <div className={`${box} h-1/2`}><ImageIcon className="w-4 h-4" /></div>
          </div>
          <div className={`${box} w-1/2 h-full`}><ImageIcon className="w-5 h-5" /></div>
        </div>
      );
    case "img-center":
      return (
        <div className="w-full h-full flex items-center justify-center p-3">
          <div className={`${box} w-2/3 h-full`}><ImageIcon className="w-5 h-5" /></div>
        </div>
      );
    case "img-row-3":
      return (
        <div className="w-full h-full flex gap-2 p-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className={`${box} flex-1 h-full`}><ImageIcon className="w-4 h-4" /></div>
          ))}
        </div>
      );
    case "img-2col-text":
      return (
        <div className="w-full h-full flex gap-2 p-3">
          {[0, 1].map((i) => (
            <div key={i} className="w-1/2 flex flex-col gap-1.5">
              <div className={`${box} h-2/3`}><ImageIcon className="w-4 h-4" /></div>
              <div className="h-1.5 bg-gray-300 rounded w-4/5" />
              <div className="h-1.5 bg-gray-200 rounded w-3/5" />
            </div>
          ))}
        </div>
      );
    default:
      return null;
  }
}

function TopIconBtn({ children, title, onClick, active, badge }) {
  return (
    <button
      title={title}
      onClick={onClick}
      className={`relative w-9 h-9 rounded-xl flex items-center justify-center transition-all ${
        active
          ? "bg-slate-900 text-white shadow-xs"
          : "text-slate-600 hover:text-slate-900 hover:bg-slate-100/90 active:scale-95"
      }`}
    >
      {children}
      {badge && (
        <span className="absolute top-1 right-1 w-2 h-2 bg-blue-600 rounded-full ring-2 ring-white" />
      )}
    </button>
  );
}

function slugify(str) {
  return (str || "untitled-site")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "") || "untitled-site";
}

function hexToRgba(hex, alpha) {
  const h = hex.replace("#", "");
  const bigint = parseInt(h.length === 3 ? h.split("").map((c) => c + c).join("") : h, 16);
  const r = (bigint >> 16) & 255, g = (bigint >> 8) & 255, b = bigint & 255;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

// Best-effort conversion of a pasted share link into an iframe-able embed
// URL. Falls through to the raw URL for anything else (works for pages
// that allow framing; sites that block it will show their own message).
function toEmbeddable(url) {
  try {
    const u = new URL(url);
    if ((u.hostname.includes("youtube.com")) && u.searchParams.get("v")) {
      return `https://www.youtube.com/embed/${u.searchParams.get("v")}`;
    }
    if (u.hostname === "youtu.be") {
      return `https://www.youtube.com/embed${u.pathname}`;
    }
    return url;
  } catch {
    return url;
  }
}

// Block Toolbar: hover/active control panel with Move Up, Move Down, Duplicate, Text Alignment, and Delete
function BlockToolbar({
  onDelete,
  onMoveUp,
  onMoveDown,
  onDuplicate,
  isFirst,
  isLast,
  blockType,
  block,
  onUpdate,
  onOpenSectionBg,
}) {
  const [showSizeMenu, setShowSizeMenu] = useState(false);

  return (
    <div className="absolute right-3 top-2 hidden group-hover:flex items-center gap-1 bg-white/95 backdrop-blur-md border border-slate-200/90 rounded-xl shadow-md shadow-slate-200/50 px-2 py-1 z-20 animate-in fade-in zoom-in-95 duration-150">
      {/* Section Background (Colour & Image) */}
      {onOpenSectionBg && (
        <button
          type="button"
          onClick={(e) => { e.stopPropagation(); onOpenSectionBg?.(block); }}
          className="w-7 h-7 rounded-lg flex items-center justify-center text-blue-600 hover:bg-blue-50 transition-all active:scale-95"
          title="Section background colour & image"
        >
          <Palette className="w-3.5 h-3.5" />
        </button>
      )}

      {/* Alignment & Text Colour controls for Text Blocks */}
      {(blockType === "text" || blockType === "menu" || blockType === "hours" || blockType === "collapsible") && (
        <div className="flex items-center gap-0.5 pr-1.5 border-r border-slate-200">
          {blockType === "text" && (
            <>
              <button
                type="button"
                onClick={(e) => { e.stopPropagation(); onUpdate?.((b) => ({ ...b, align: "left" })); }}
                className={`w-7 h-7 rounded-lg flex items-center justify-center transition-colors ${
                  (block?.align || "left") === "left" ? "bg-slate-900 text-white shadow-2xs font-bold" : "text-slate-600 hover:bg-slate-100"
                }`}
                title="Align text left"
              >
                <AlignLeft className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={(e) => { e.stopPropagation(); onUpdate?.((b) => ({ ...b, align: "center" })); }}
                className={`w-7 h-7 rounded-lg flex items-center justify-center transition-colors ${
                  block?.align === "center" ? "bg-slate-900 text-white shadow-2xs font-bold" : "text-slate-600 hover:bg-slate-100"
                }`}
                title="Align text center"
              >
                <AlignCenter className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={(e) => { e.stopPropagation(); onUpdate?.((b) => ({ ...b, align: "right" })); }}
                className={`w-7 h-7 rounded-lg flex items-center justify-center transition-colors ${
                  block?.align === "right" ? "bg-slate-900 text-white shadow-2xs font-bold" : "text-slate-600 hover:bg-slate-100"
                }`}
                title="Align text right"
              >
                <AlignRight className="w-3.5 h-3.5" />
              </button>
            </>
          )}
          <CustomColorButton
            color={block?.color}
            onChange={(newCol) => onUpdate?.((b) => ({ ...b, color: newCol }))}
            title="Custom text colour for this block"
          />
        </div>
      )}

      {/* Resize Option for Text & Image Blocks */}
      {(blockType === "text" || blockType === "image") && (
        <div className="relative">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setShowSizeMenu((prev) => !prev);
            }}
            className={`w-7 h-7 rounded-lg flex items-center justify-center transition-colors ${
              showSizeMenu || block?.fontSize || block?.imageWidth
                ? "bg-blue-600 text-white shadow-2xs font-bold"
                : "text-slate-600 hover:bg-slate-100 hover:text-slate-950"
            }`}
            title="Resize size of this element"
          >
            <Maximize2 className="w-3.5 h-3.5" />
          </button>

          {showSizeMenu && (
            <div
              onClick={(e) => e.stopPropagation()}
              className="absolute right-0 top-full mt-1.5 p-2.5 bg-white/98 backdrop-blur-md rounded-xl shadow-xl border border-slate-200 z-50 w-48 text-xs animate-in fade-in zoom-in-95 duration-100"
            >
              <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2">
                {blockType === "text" ? "Font Size" : "Image Width"}
              </div>

              {blockType === "text" ? (
                <div className="grid grid-cols-2 gap-1.5">
                  {[
                    { label: "Small", val: "14px" },
                    { label: "Medium", val: "18px" },
                    { label: "Large", val: "26px" },
                    { label: "Display", val: "40px" },
                  ].map((s) => (
                    <button
                      key={s.val}
                      type="button"
                      onClick={() => {
                        onUpdate?.((b) => ({ ...b, fontSize: s.val }));
                        setShowSizeMenu(false);
                      }}
                      className={`p-1.5 rounded-lg text-center font-medium transition-colors ${
                        (block?.fontSize || "18px") === s.val
                          ? "bg-slate-900 text-white font-bold"
                          : "bg-slate-100 hover:bg-slate-200 text-slate-700"
                      }`}
                    >
                      <div className="font-bold text-[11px]">{s.label}</div>
                      <div className="text-[9px] opacity-75">{s.val}</div>
                    </button>
                  ))}
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-1.5">
                  {[
                    { label: "Compact", val: "260px" },
                    { label: "Medium", val: "440px" },
                    { label: "Wide", val: "680px" },
                    { label: "Full", val: "100%" },
                  ].map((w) => (
                    <button
                      key={w.val}
                      type="button"
                      onClick={() => {
                        onUpdate?.((b) => ({ ...b, imageWidth: w.val }));
                        setShowSizeMenu(false);
                      }}
                      className={`p-1.5 rounded-lg text-center font-medium transition-colors ${
                        (block?.imageWidth || "440px") === w.val
                          ? "bg-slate-900 text-white font-bold"
                          : "bg-slate-100 hover:bg-slate-200 text-slate-700"
                      }`}
                    >
                      <div className="font-bold text-[11px]">{w.label}</div>
                      <div className="text-[9px] opacity-75">{w.val}</div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Move Up */}
      <button
        type="button"
        onClick={(e) => { e.stopPropagation(); onMoveUp?.(); }}
        disabled={isFirst}
        className={`w-7 h-7 rounded-lg flex items-center justify-center transition-all ${
          isFirst ? "text-slate-300 cursor-not-allowed" : "text-slate-600 hover:bg-slate-100 hover:text-slate-900 active:scale-95"
        }`}
        title={isFirst ? "At top of page" : "Move block up"}
      >
        <ChevronUp className="w-4 h-4" />
      </button>

      {/* Move Down */}
      <button
        type="button"
        onClick={(e) => { e.stopPropagation(); onMoveDown?.(); }}
        disabled={isLast}
        className={`w-7 h-7 rounded-lg flex items-center justify-center transition-all ${
          isLast ? "text-slate-300 cursor-not-allowed" : "text-slate-600 hover:bg-slate-100 hover:text-slate-900 active:scale-95"
        }`}
        title={isLast ? "At bottom of page" : "Move block down"}
      >
        <ChevronDown className="w-4 h-4" />
      </button>

      {/* Duplicate */}
      <button
        type="button"
        onClick={(e) => { e.stopPropagation(); onDuplicate?.(); }}
        className="w-7 h-7 rounded-lg flex items-center justify-center text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-all active:scale-95"
        title="Duplicate block"
      >
        <Copy className="w-3.5 h-3.5" />
      </button>

      <div className="w-px h-4 bg-slate-200 mx-0.5" />

      {/* Delete / Remove */}
      <button
        type="button"
        onClick={(e) => { e.stopPropagation(); onDelete?.(); }}
        className="w-7 h-7 rounded-lg flex items-center justify-center text-rose-500 hover:bg-rose-50 hover:text-rose-700 transition-all active:scale-95"
        title="Delete block"
      >
        <Trash2 className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}

// In-app replacement for window.prompt()/window.confirm() — instead of the
// browser's native "localhost:5173 says" dialog, this shows a themed modal
// that matches the rest of the editor. Any component can call
// `useContext(PromptContext)` to get an async `requestPrompt(message, defaultValue)`
// function that resolves to the entered string, or null if cancelled — same
// contract as window.prompt(), just await it since it's a promise now.
const PromptContext = createContext(async (message, defaultValue = "") => window.prompt(message, defaultValue));

// One inserted content block on the canvas
function CanvasBlock({
  block,
  onDelete,
  onUpdate,
  onBrowseImage,
  pageBlocks,
  onMoveUp,
  onMoveDown,
  onDuplicate,
  isFirst,
  isLast,
  themeTextColor = "#000000",
  previewMode = false,
  siteId = null,
  onOpenSectionBg = null,
  siteBgColor = "",
  heroData = null,
}) {
  const requestPrompt = useContext(PromptContext);
  const toolbarProps = {
    onDelete,
    onMoveUp,
    onMoveDown,
    onDuplicate,
    isFirst,
    isLast,
    blockType: block.type,
    block,
    onUpdate,
    onOpenSectionBg,
  };

  // ── STICKER & DUOTONE ICON BLOCK ──
  if (block.type === "sticker" || block.type === "icon") {
    const size = block.size || "md";
    const sizeMap = {
      sm: { w: 76, h: 76 },
      md: { w: 128, h: 128 },
      lg: { w: 180, h: 180 },
      xl: { w: 240, h: 240 },
    };
    const currentSize = sizeMap[size] || sizeMap.md;
    const align = block.align || "center";
    let alignClass = "justify-center";
    if (align === "left") alignClass = "justify-start";
    else if (align === "right") alignClass = "justify-end";

    const tilt = block.tilt ?? -3;
    const isPeeledSticker = block.subType && block.subType.startsWith("sticker-");

    return (
      <div className="relative group px-10 py-6 border-b border-gray-100 hover:bg-slate-50/40 transition-colors">
        {/* Floating Sticker Customization Controls */}
        <div className="opacity-0 group-hover:opacity-100 transition-opacity absolute top-2 right-14 z-20 flex items-center gap-1.5 bg-white/95 backdrop-blur-md px-2.5 py-1 rounded-xl shadow-md border border-slate-200">
          {/* Size buttons */}
          <div className="flex items-center gap-0.5 bg-slate-100 p-0.5 rounded-lg text-[10px] font-bold text-slate-600">
            {["sm", "md", "lg", "xl"].map((s) => (
              <button
                key={s}
                onClick={() => onUpdate((b) => ({ ...b, size: s }))}
                className={`px-1.5 py-0.5 rounded transition-colors ${size === s ? "bg-white text-blue-600 shadow-2xs font-black" : "hover:text-slate-900"}`}
                title={`Size ${s.toUpperCase()}`}
              >
                {s.toUpperCase()}
              </button>
            ))}
          </div>

          <div className="w-px h-3.5 bg-slate-200" />

          {/* Alignment */}
          <div className="flex items-center gap-0.5 text-slate-500">
            <button
              onClick={() => onUpdate((b) => ({ ...b, align: "left" }))}
              className={`p-1 rounded hover:bg-slate-100 ${align === "left" ? "text-blue-600 bg-slate-100" : ""}`}
              title="Align Left"
            >
              <AlignLeft className="w-3 h-3" />
            </button>
            <button
              onClick={() => onUpdate((b) => ({ ...b, align: "center" }))}
              className={`p-1 rounded hover:bg-slate-100 ${align === "center" ? "text-blue-600 bg-slate-100" : ""}`}
              title="Align Center"
            >
              <AlignCenter className="w-3 h-3" />
            </button>
            <button
              onClick={() => onUpdate((b) => ({ ...b, align: "right" }))}
              className={`p-1 rounded hover:bg-slate-100 ${align === "right" ? "text-blue-600 bg-slate-100" : ""}`}
              title="Align Right"
            >
              <AlignRight className="w-3 h-3" />
            </button>
          </div>

          <div className="w-px h-3.5 bg-slate-200" />

          {/* Playful Tilt angle */}
          <button
            onClick={() => onUpdate((b) => ({ ...b, tilt: ((b.tilt ?? -3) + 6 > 12 ? -12 : (b.tilt ?? -3) + 6) }))}
            className="text-[10px] font-bold text-slate-600 hover:text-blue-600 px-1.5 py-0.5 rounded bg-slate-100 hover:bg-blue-50 flex items-center gap-1"
            title="Tilt sticker angle"
          >
            <RotateCcw className="w-2.5 h-2.5" />
            <span>{tilt}°</span>
          </button>

          <div className="w-px h-3.5 bg-slate-200" />

          {/* Layer Z-Index Control */}
          <div className="flex items-center gap-1 bg-slate-100 px-1.5 py-0.5 rounded text-[10px] font-bold text-slate-600">
            <span className="text-[9px] text-slate-400">Z</span>
            <button
              onClick={() => onUpdate((b) => ({ ...b, zIndex: Math.max(1, (b.zIndex || 20) - 5) }))}
              className="hover:text-blue-600 px-0.5"
              title="Decrease layer z-index"
            >
              -
            </button>
            <span className="font-mono text-teal-600">{block.zIndex || 20}</span>
            <button
              onClick={() => onUpdate((b) => ({ ...b, zIndex: Math.min(99, (b.zIndex || 20) + 5) }))}
              className="hover:text-blue-600 px-0.5"
              title="Increase layer z-index"
            >
              +
            </button>
          </div>

          <div className="w-px h-3.5 bg-slate-200" />

          {/* Switch to Floating Anywhere (Canva Style) */}
          <button
            onClick={() =>
              onUpdate((b) => ({
                ...b,
                mode: "floating",
                position: b.position || { x: 380, y: 220 },
                zIndex: b.zIndex || 35,
              }))
            }
            className="px-2 py-0.5 rounded-md bg-teal-50 hover:bg-teal-100 text-teal-700 text-[10px] font-bold flex items-center gap-1 transition-colors"
            title="Switch to Canva-style free floating placement anywhere on page"
          >
            <Move className="w-2.5 h-2.5" />
            <span>Float Anywhere</span>
          </button>
        </div>

        {/* The Sticker / Icon Viewport */}
        <div className={`w-full flex items-center ${alignClass}`}>
          <div
            style={{
              width: `${currentSize.w}px`,
              height: `${currentSize.h}px`,
              transform: `rotate(${tilt}deg)`,
              transition: "transform 0.15s ease-out, width 0.15s ease-out, height 0.15s ease-out",
            }}
            className="relative cursor-pointer group/sticker hover:scale-105"
          >
            {renderStickerOrIcon(block, {
              fill: block.fill,
              accent: block.accent,
              stroke: block.stroke,
              companyName: block.companyName,
              slogan: block.slogan,
              estYear: block.estYear,
              subText: block.subText,
              src: block.src,
            })}

            {/* In-place edit trigger for peeled stickers */}
            {isPeeledSticker && (
              <button
                onClick={async (e) => {
                  e.stopPropagation();
                  const nextName = await requestPrompt("Edit Sticker Title / Name", block.companyName || "COMPANY NAME");
                  if (nextName !== null) {
                    const nextSlogan = await requestPrompt("Edit Sticker Slogan / Tagline", block.slogan || "YOUR SLOGAN GOES HERE");
                    const nextYear = await requestPrompt("Edit Sticker Badge / Year", block.estYear || "EST. 2026");
                    onUpdate((b) => ({
                      ...b,
                      companyName: nextName.trim() || b.companyName,
                      slogan: nextSlogan !== null ? nextSlogan.trim() : b.slogan,
                      estYear: nextYear !== null ? nextYear.trim() : b.estYear,
                    }));
                  }
                }}
                className="opacity-0 group-hover/sticker:opacity-100 absolute -bottom-3 left-1/2 -translate-x-1/2 bg-slate-900/90 text-white text-[9px] font-semibold px-2.5 py-0.5 rounded-full shadow-lg transition-all whitespace-nowrap hover:bg-slate-900 flex items-center gap-1"
              >
                <Pencil className="w-2.5 h-2.5" />
                <span>Edit Text</span>
              </button>
            )}
          </div>
        </div>

        <BlockToolbar {...toolbarProps} />
      </div>
    );
  }

  if (block.type === "hospital-doctors") {
    return (
      <div className="relative group">
        <HospitalDoctorsBlock block={block} onUpdate={onUpdate} previewMode={false} />
        <BlockToolbar {...toolbarProps} />
      </div>
    );
  }

  if (block.type === "cafe-menu") {
    return (
      <div className="relative group">
        <CafeMenuBoardBlock block={block} onUpdate={onUpdate} previewMode={false} />
        <BlockToolbar {...toolbarProps} />
      </div>
    );
  }

  if (block.type === "hotel-suites") {
    return (
      <div className="relative group">
        <HotelSuitesBlock block={block} onUpdate={onUpdate} previewMode={false} />
        <BlockToolbar {...toolbarProps} />
      </div>
    );
  }

  if (block.type === "saas-cloud") {
    return (
      <div className="relative group">
        <SaasCloudBlock block={block} onUpdate={onUpdate} previewMode={false} />
        <BlockToolbar {...toolbarProps} />
      </div>
    );
  }

  if (block.type === "menu") {
    const updateItem = (itemId, field, value) => {
      onUpdate((b) => ({
        ...b,
        items: b.items.map((it) => (it.id === itemId ? { ...it, [field]: value } : it)),
      }));
    };

    const titleLower = (block.title || "").toLowerCase();
    let itemLabel = block.itemLabel;
    if (!itemLabel) {
      if (titleLower.includes("program") || titleLower.includes("training") || titleLower.includes("fitness") || titleLower.includes("athletic") || titleLower.includes("powerlifting")) itemLabel = "program";
      else if (titleLower.includes("service") || titleLower.includes("clinical") || titleLower.includes("health") || titleLower.includes("doctor")) itemLabel = "service";
      else if (titleLower.includes("suite") || titleLower.includes("resort") || titleLower.includes("hotel") || titleLower.includes("villa") || titleLower.includes("room")) itemLabel = "suite";
      else if (titleLower.includes("work") || titleLower.includes("case") || titleLower.includes("project") || titleLower.includes("built") || titleLower.includes("design")) itemLabel = "project";
      else if (titleLower.includes("plan") || titleLower.includes("tier") || titleLower.includes("cloud") || titleLower.includes("pricing")) itemLabel = "plan";
      else if (titleLower.includes("dish") || titleLower.includes("menu") || titleLower.includes("food") || titleLower.includes("bake") || titleLower.includes("cafe") || titleLower.includes("roastery")) itemLabel = "dish";
      else itemLabel = "item";
    }

    let SectionIcon = UtensilsCrossed;
    if (titleLower.includes("program") || titleLower.includes("training") || titleLower.includes("fitness") || titleLower.includes("athletic") || titleLower.includes("powerlifting")) {
      SectionIcon = Dumbbell;
    } else if (titleLower.includes("service") || titleLower.includes("clinical") || titleLower.includes("health") || titleLower.includes("doctor")) {
      SectionIcon = ShieldCheck;
    } else if (titleLower.includes("suite") || titleLower.includes("resort") || titleLower.includes("hotel") || titleLower.includes("villa")) {
      SectionIcon = Crown;
    } else if (titleLower.includes("work") || titleLower.includes("case") || titleLower.includes("project") || titleLower.includes("built") || titleLower.includes("design")) {
      SectionIcon = Layers;
    } else if (titleLower.includes("cloud") || titleLower.includes("platform") || titleLower.includes("tier") || titleLower.includes("plan")) {
      SectionIcon = Cloud;
    } else if (!titleLower.includes("dish") && !titleLower.includes("menu") && !titleLower.includes("food") && !titleLower.includes("cafe") && !titleLower.includes("roastery")) {
      SectionIcon = Sparkles;
    }

    const addItem = () => {
      onUpdate((b) => ({
        ...b,
        items: [...b.items, { id: Date.now(), name: `New ${itemLabel}`, desc: "Description", price: "$0" }],
      }));
    };
    const removeItem = (itemId) => {
      onUpdate((b) => ({ ...b, items: b.items.filter((it) => it.id !== itemId) }));
    };
    return (
      <div className="relative group px-10 py-8 border-b border-gray-100 hover:bg-slate-50/40 transition-colors">
        <div className="flex items-center gap-2 mb-5">
          <SectionIcon className="w-5 h-5 text-gray-500" />
          <div
            contentEditable
            suppressContentEditableWarning
            onBlur={(e) => onUpdate((b) => ({ ...b, title: e.currentTarget.textContent }))}
            className="outline-none text-2xl font-bold text-black"
          >
            {block.title}
          </div>
        </div>
        <div className="space-y-4 max-w-2xl">
          {block.items.map((item) => (
            <div key={item.id} className="relative group/item flex items-start justify-between gap-4 pb-3 border-b border-dashed border-gray-200">
              <div className="flex-1 min-w-0">
                <div
                  contentEditable
                  suppressContentEditableWarning
                  onBlur={(e) => updateItem(item.id, "name", e.currentTarget.textContent)}
                  className="outline-none text-black font-semibold"
                >
                  {item.name}
                </div>
                <div
                  contentEditable
                  suppressContentEditableWarning
                  onBlur={(e) => updateItem(item.id, "desc", e.currentTarget.textContent)}
                  className="outline-none text-sm text-black/85 mt-0.5"
                >
                  {item.desc}
                </div>
              </div>
              <div
                contentEditable
                suppressContentEditableWarning
                onBlur={(e) => updateItem(item.id, "price", e.currentTarget.textContent)}
                className="outline-none text-black font-bold shrink-0"
              >
                {item.price}
              </div>
              <button
                onClick={() => removeItem(item.id)}
                className="hidden group-hover/item:flex w-6 h-6 rounded hover:bg-red-50 hover:text-red-600 items-center justify-center text-gray-400 shrink-0 transition-colors"
                title={`Remove ${itemLabel}`}
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
          <button
            onClick={addItem}
            className="flex items-center gap-1.5 text-sm text-blue-600 hover:text-blue-700 pt-1 font-semibold"
          >
            <Plus className="w-4 h-4" /> Add {itemLabel}
          </button>
        </div>
        <BlockToolbar {...toolbarProps} />
      </div>
    );
  }

  if (block.type === "hours") {
    const updateRow = (idx, field, value) => {
      onUpdate((b) => ({
        ...b,
        rows: b.rows.map((r, i) => (i === idx ? { ...r, [field]: value } : r)),
      }));
    };
    const addRow = () => {
      onUpdate((b) => ({ ...b, rows: [...b.rows, { day: "Day", time: "Hours" }] }));
    };
    const removeRow = (idx) => {
      onUpdate((b) => ({ ...b, rows: b.rows.filter((_, i) => i !== idx) }));
    };
    return (
      <div className="relative group px-10 py-8 border-b border-gray-100 hover:bg-slate-50/40 transition-colors">
        <div className="flex items-center gap-2 mb-4">
          <Clock className="w-5 h-5 text-gray-500" />
          <div className="text-2xl font-bold text-black">Hours</div>
        </div>
        <div className="max-w-md divide-y divide-gray-100">
          {block.rows.map((row, idx) => (
            <div key={idx} className="group/row flex items-center justify-between py-2.5 gap-4">
              <div
                contentEditable
                suppressContentEditableWarning
                onBlur={(e) => updateRow(idx, "day", e.currentTarget.textContent)}
                className="outline-none text-black font-semibold"
              >
                {row.day}
              </div>
              <div className="flex items-center gap-2">
                <div
                  contentEditable
                  suppressContentEditableWarning
                  onBlur={(e) => updateRow(idx, "time", e.currentTarget.textContent)}
                  className="outline-none text-black font-medium text-right"
                >
                  {row.time}
                </div>
                <button
                  onClick={() => removeRow(idx)}
                  className="hidden group-hover/row:flex w-5 h-5 rounded hover:bg-red-50 hover:text-red-600 items-center justify-center text-gray-400 shrink-0 transition-colors"
                  title="Remove row"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            </div>
          ))}
        </div>
        <button onClick={addRow} className="flex items-center gap-1.5 text-sm text-blue-600 hover:text-blue-700 mt-3 font-semibold">
          <Plus className="w-4 h-4" /> Add row
        </button>
        <BlockToolbar {...toolbarProps} />
      </div>
    );
  }

  if (block.type === "reservation") {
    return (
      <div className="relative group px-10 py-8 border-b border-gray-100 hover:bg-slate-50/40 transition-colors">
        <div className="flex items-center gap-2 mb-5">
          <CalendarCheck className="w-5 h-5 text-gray-400" />
          <div className="text-2xl font-light text-gray-900">Reserve a table</div>
        </div>
        <ReservationForm />
        <BlockToolbar {...toolbarProps} />
      </div>
    );
  }

  if (block.type === "form") {
    return (
      <div className="relative group">
        <SiteFormBlock
          block={block}
          onUpdate={onUpdate}
          previewMode={previewMode}
          siteId={siteId}
          themeTextColor={themeTextColor}
          siteBgColor={siteBgColor}
          heroData={heroData}
          onMoveUp={toolbarProps.onMoveUp}
          onMoveDown={toolbarProps.onMoveDown}
          onDuplicate={toolbarProps.onDuplicate}
          onDelete={toolbarProps.onDelete}
          isFirst={toolbarProps.isFirst}
          isLast={toolbarProps.isLast}
          onOpenSectionBg={toolbarProps.onOpenSectionBg}
        />
        <BlockToolbar {...toolbarProps} />
      </div>
    );
  }

  if (block.type === "gallery") {
    const images = block.images && block.images.length ? block.images : Array.from({ length: block.count || 3 }, () => null);
    const setImageAt = (idx, url) => {
      onUpdate((b) => {
        const base = b.images && b.images.length ? [...b.images] : Array.from({ length: b.count || 3 }, () => null);
        base[idx] = url;
        return { images: base };
      });
    };
    const removeImageAt = (idx) => {
      onUpdate((b) => {
        const base = b.images && b.images.length ? [...b.images] : Array.from({ length: b.count || 3 }, () => null);
        if (base.length <= 1) {
          base[idx] = null;
          return { images: base };
        }
        const next = base.filter((_, i) => i !== idx);
        return { images: next };
      });
    };
    const addSlot = () => {
      onBrowseImage((dataUrl) => {
        onUpdate((b) => {
          const base = b.images && b.images.length ? [...b.images] : Array.from({ length: b.count || 3 }, () => null);
          return { images: [...base, dataUrl] };
        });
      });
    };
    return (
      <div className="relative group px-10 py-8 border-b border-gray-100 hover:bg-slate-50/40 transition-colors">
        <div className="flex items-center gap-2 mb-4">
          <Images className="w-5 h-5 text-gray-400" />
          <div className="text-2xl font-light text-gray-900">Gallery</div>
        </div>
        <div className="flex gap-3 flex-wrap sm:flex-nowrap">
          {images.map((url, i) =>
            url ? (
              <div key={i} className="relative group/tile flex-1 min-w-[120px] aspect-square rounded-xl overflow-hidden border border-gray-200 shadow-xs">
                <img src={url} alt="" className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-black/0 group-hover/tile:bg-black/40 flex items-center justify-center gap-2 opacity-0 group-hover/tile:opacity-100 transition-all">
                  <button
                    onClick={() => onBrowseImage((dataUrl) => setImageAt(i, dataUrl))}
                    className="w-8 h-8 rounded-full bg-white/90 hover:bg-white text-gray-800 flex items-center justify-center shadow"
                    title="Replace photo"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => removeImageAt(i)}
                    className="w-8 h-8 rounded-full bg-white/90 hover:bg-red-50 text-red-600 flex items-center justify-center shadow"
                    title="Remove photo"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ) : (
              <button
                key={i}
                onClick={() => onBrowseImage((dataUrl) => setImageAt(i, dataUrl))}
                className="flex-1 min-w-[120px] aspect-square bg-gray-50 border border-dashed border-gray-300 rounded-xl flex flex-col items-center justify-center gap-1.5 text-gray-400 hover:border-blue-400 hover:text-blue-500 hover:bg-blue-50/20 transition-all"
              >
                <ImageIcon className="w-6 h-6" />
                <span className="text-[11px] font-medium">Browse photo</span>
              </button>
            )
          )}
        </div>
        {images.length < 6 && (
          <button onClick={addSlot} className="flex items-center gap-1.5 text-sm text-blue-600 hover:text-blue-700 mt-3 font-medium">
            <Plus className="w-4 h-4" /> Add photo
          </button>
        )}
        <BlockToolbar {...toolbarProps} />
      </div>
    );
  }

  // Text Box Block — with horizontal alignment, fluid moving, and rich typography
  if (block.type === "text") {
    const align = block.align || "left";
    let alignClass = "text-left";
    if (align === "center") alignClass = "text-center";
    else if (align === "right") alignClass = "text-right";

    return (
      <div className="relative group px-10 py-6 border-b border-gray-100 hover:bg-slate-50/40 transition-colors">
        <div
          contentEditable
          suppressContentEditableWarning
          data-custom-color={block.color ? "true" : undefined}
          onBlur={(e) => onUpdate(() => ({ content: e.currentTarget.textContent }))}
          className={`outline-none text-lg rounded-xl px-3 py-2 -mx-3 -my-2 border border-transparent hover:border-gray-200 focus:border-blue-400 focus:ring-2 focus:ring-blue-100 cursor-text transition-all ${alignClass}`}
          style={{
            fontSize: block.fontSize || undefined,
            color: block.color || themeTextColor || "#000000",
            "--custom-text-color": block.color || themeTextColor || "#000000",
          }}
        >
          {block.content}
        </div>
        <BlockToolbar {...toolbarProps} />
      </div>
    );
  }

  if (block.type === "image") {
    return (
      <div className="relative group px-10 py-6 border-b border-gray-100 hover:bg-slate-50/40 transition-colors">
        {block.src ? (
          <div
            style={{ width: block.imageWidth || undefined, maxWidth: "100%" }}
            className="relative inline-block max-w-md group/img rounded-xl overflow-hidden border border-gray-200"
          >
            <img src={block.src} alt="" className="max-w-full h-auto block object-cover" />
            <div className="absolute inset-0 bg-black/0 group-hover/img:bg-black/35 flex items-center justify-center gap-2 opacity-0 group-hover/img:opacity-100 transition-all rounded">
              <button
                onClick={() => onBrowseImage((dataUrl) => onUpdate(() => ({ src: dataUrl })))}
                className="flex items-center gap-1.5 bg-white/95 hover:bg-white px-3 py-1.5 rounded-full text-sm text-gray-800 shadow transition-colors"
                title="Replace image"
              >
                <Pencil className="w-3.5 h-3.5" /> Replace
              </button>
              <button
                onClick={() => onUpdate(() => ({ src: null }))}
                className="flex items-center gap-1.5 bg-white/95 hover:bg-red-50 px-3 py-1.5 rounded-full text-sm text-red-600 shadow transition-colors"
                title="Remove image"
              >
                <Trash2 className="w-3.5 h-3.5" /> Remove
              </button>
            </div>
          </div>
        ) : (
          <button
            onClick={() => onBrowseImage((dataUrl) => onUpdate(() => ({ src: dataUrl })))}
            className="aspect-video max-w-md w-full bg-gray-50 border border-dashed border-gray-300 rounded-xl flex flex-col items-center justify-center gap-2 text-gray-400 hover:border-blue-400 hover:text-blue-500 hover:bg-blue-50/20 transition-all"
          >
            <ImageIcon className="w-8 h-8" />
            <span className="text-sm font-medium">Click to browse for an image</span>
          </button>
        )}
        <BlockToolbar {...toolbarProps} />
      </div>
    );
  }

  if (block.type === "video") {
    return (
      <div className="relative group px-10 py-6 border-b border-gray-100 hover:bg-slate-50/40 transition-colors">
        {block.src ? (
          <div className="relative inline-block max-w-md group/vid rounded-xl overflow-hidden border border-gray-200 bg-black">
            <video src={block.src} className="max-w-full h-auto block" controls muted loop playsInline />
            <div className="absolute inset-0 bg-black/0 group-hover/vid:bg-black/35 flex items-center justify-center gap-2 opacity-0 group-hover/vid:opacity-100 transition-all rounded pointer-events-none">
              <button
                onClick={() => onBrowseImage((dataUrl) => onUpdate(() => ({ src: dataUrl })), "video/*")}
                className="pointer-events-auto flex items-center gap-1.5 bg-white/95 hover:bg-white px-3 py-1.5 rounded-full text-sm text-gray-800 shadow transition-colors"
                title="Replace video"
              >
                <Pencil className="w-3.5 h-3.5" /> Replace
              </button>
              <button
                onClick={() => onUpdate(() => ({ src: null }))}
                className="pointer-events-auto flex items-center gap-1.5 bg-white/95 hover:bg-red-50 px-3 py-1.5 rounded-full text-sm text-red-600 shadow transition-colors"
                title="Remove video"
              >
                <Trash2 className="w-3.5 h-3.5" /> Remove
              </button>
            </div>
          </div>
        ) : (
          <button
            onClick={() => onBrowseImage((dataUrl) => onUpdate(() => ({ src: dataUrl })), "video/*")}
            className="aspect-video max-w-md w-full bg-gray-50 border border-dashed border-gray-300 rounded-xl flex flex-col items-center justify-center gap-2 text-gray-400 hover:border-blue-400 hover:text-blue-500 hover:bg-blue-50/20 transition-all"
          >
            <Video className="w-8 h-8" />
            <span className="text-sm font-medium">Click to browse for a video</span>
          </button>
        )}
        <BlockToolbar {...toolbarProps} />
      </div>
    );
  }

  if (block.type === "embed") {
    return (
      <div className="relative group px-10 py-6 border-b border-gray-100 hover:bg-slate-50/40 transition-colors">
        {block.url ? (
          <div className="max-w-2xl">
            <div className="aspect-video w-full rounded-xl border border-gray-200 overflow-hidden bg-gray-50 shadow-xs">
              <iframe src={toEmbeddable(block.url)} className="w-full h-full" title="Embedded content" />
            </div>
            <button
              onClick={async () => {
                const url = await requestPrompt("Change embed URL", block.url);
                if (url && url.trim()) onUpdate(() => ({ url: url.trim() }));
              }}
              className="mt-2 flex items-center gap-1.5 text-sm text-blue-600 hover:text-blue-700 font-medium"
            >
              <Pencil className="w-3.5 h-3.5" /> Change embed
            </button>
          </div>
        ) : (
          <button
            onClick={async () => {
              const url = await requestPrompt("Paste a URL to embed (YouTube, Google Maps, etc.)");
              if (url && url.trim()) onUpdate(() => ({ url: url.trim() }));
            }}
            className="max-w-md w-full bg-gray-50 border border-dashed border-gray-300 rounded-xl p-6 flex items-center gap-3 text-gray-500 hover:border-blue-400 hover:text-blue-500 transition-colors"
          >
            <Code2 className="w-5 h-5" /> Click to paste an embed URL
          </button>
        )}
        <BlockToolbar {...toolbarProps} />
      </div>
    );
  }

  if (block.type === "drive") {
    return (
      <div className="relative group px-10 py-6 border-b border-gray-100 hover:bg-slate-50/40 transition-colors">
        {block.url ? (
          <a
            href={block.url}
            target="_blank"
            rel="noreferrer"
            className="max-w-md bg-gray-50 border border-gray-200 rounded-xl p-4 flex items-center gap-3 text-gray-700 hover:border-blue-400 transition-colors shadow-xs"
          >
            <Triangle className="w-5 h-5 text-green-600 shrink-0" fill="#34A853" />
            <span className="truncate font-medium">{block.name || "Drive file"}</span>
          </a>
        ) : (
          <button
            onClick={async () => {
              const url = await requestPrompt("Paste a Google Drive file link");
              if (!url || !url.trim()) return;
              const name = (await requestPrompt("File name to display", "Drive file")) || "Drive file";
              onUpdate(() => ({ url: url.trim(), name: name.trim() }));
            }}
            className="max-w-md w-full bg-gray-50 border border-dashed border-gray-300 rounded-xl p-6 flex items-center gap-3 text-gray-500 hover:border-blue-400 hover:text-blue-500 transition-colors"
          >
            <Triangle className="w-5 h-5 text-green-600" fill="#34A853" /> Click to attach a Drive file
          </button>
        )}
        <BlockToolbar {...toolbarProps} />
      </div>
    );
  }

  if (block.type === "layout") {
    const images = block.images || [];
    const texts = block.texts || [];

    const setImageAt = (idx, url) => {
      onUpdate((b) => {
        const imgs = [...(b.images || [])];
        imgs[idx] = url;
        return { images: imgs };
      });
    };
    const removeImageAt = (idx) => {
      onUpdate((b) => {
        const imgs = [...(b.images || [])];
        imgs[idx] = null;
        return { images: imgs };
      });
    };
    const setTextAt = (idx, field, value) => {
      onUpdate((b) => {
        const t = (b.texts || []).map((x) => ({ ...x }));
        t[idx] = { ...t[idx], [field]: value };
        return { texts: t };
      });
    };

    const ImgSlot = ({ idx, className = "" }) =>
      images[idx] ? (
        <div className={`relative group/img overflow-hidden rounded-xl border border-gray-200 shadow-xs ${className}`}>
          <img src={images[idx]} alt="" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-black/0 group-hover/img:bg-black/35 flex items-center justify-center gap-2 opacity-0 group-hover/img:opacity-100 transition-all">
            <button
              onClick={() => onBrowseImage((dataUrl) => setImageAt(idx, dataUrl))}
              className="w-8 h-8 rounded-full bg-white/90 hover:bg-white text-gray-800 flex items-center justify-center shadow"
              title="Replace image"
            >
              <Pencil className="w-4 h-4" />
            </button>
            <button
              onClick={() => removeImageAt(idx)}
              className="w-8 h-8 rounded-full bg-white/90 hover:bg-red-50 text-red-600 flex items-center justify-center shadow"
              title="Remove image"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      ) : (
        <button
          onClick={() => onBrowseImage((dataUrl) => setImageAt(idx, dataUrl))}
          className={`bg-gray-50 border border-dashed border-gray-300 rounded-xl flex flex-col items-center justify-center gap-1.5 text-gray-400 hover:border-blue-400 hover:text-blue-500 hover:bg-blue-50/20 transition-all ${className}`}
        >
          <ImageIcon className="w-6 h-6" />
          <span className="text-xs font-medium">Click to browse</span>
        </button>
      );

    const TextSlot = ({ idx, className = "" }) => (
      <div className={className}>
        <div
          contentEditable
          suppressContentEditableWarning
          onBlur={(e) => setTextAt(idx, "heading", e.currentTarget.textContent)}
          className="outline-none text-xl font-bold text-black rounded-lg px-2 -mx-2 py-0.5 -my-0.5 border border-transparent hover:border-gray-200 focus:border-blue-400 focus:ring-2 focus:ring-blue-100 cursor-text transition-colors"
        >
          {texts[idx]?.heading}
        </div>
        <div
          contentEditable
          suppressContentEditableWarning
          onBlur={(e) => setTextAt(idx, "body", e.currentTarget.textContent)}
          className="outline-none text-sm text-black/90 mt-2 rounded-lg px-2 -mx-2 py-0.5 -my-0.5 border border-transparent hover:border-gray-200 focus:border-blue-400 focus:ring-2 focus:ring-blue-100 cursor-text transition-colors leading-relaxed"
        >
          {texts[idx]?.body}
        </div>
      </div>
    );

    let content;
    switch (block.variant) {
      case "img-left-text-right":
        content = (
          <div className="flex gap-8 items-center">
            <ImgSlot idx={0} className="w-1/2 aspect-[4/3]" />
            <TextSlot idx={0} className="w-1/2" />
          </div>
        );
        break;
      case "img-img-row":
        content = (
          <div className="flex gap-4">
            <ImgSlot idx={0} className="w-1/2 aspect-square" />
            <ImgSlot idx={1} className="w-1/2 aspect-square" />
          </div>
        );
        break;
      case "img-img-col-left":
        content = (
          <div className="flex gap-4">
            <div className="w-1/2 flex flex-col gap-4">
              <ImgSlot idx={0} className="aspect-video" />
              <ImgSlot idx={1} className="aspect-video" />
            </div>
            <ImgSlot idx={2} className="w-1/2" />
          </div>
        );
        break;
      case "img-center":
        content = (
          <div className="flex justify-center">
            <ImgSlot idx={0} className="w-2/3 aspect-video" />
          </div>
        );
        break;
      case "img-row-3":
        content = (
          <div className="flex gap-4">
            <ImgSlot idx={0} className="flex-1 aspect-square" />
            <ImgSlot idx={1} className="flex-1 aspect-square" />
            <ImgSlot idx={2} className="flex-1 aspect-square" />
          </div>
        );
        break;
      case "img-2col-text":
        content = (
          <div className="flex gap-8">
            <div className="w-1/2 flex flex-col gap-3">
              <ImgSlot idx={0} className="aspect-video" />
              <TextSlot idx={0} />
            </div>
            <div className="w-1/2 flex flex-col gap-3">
              <ImgSlot idx={1} className="aspect-video" />
              <TextSlot idx={1} />
            </div>
          </div>
        );
        break;
      default:
        content = null;
    }

    return (
      <div className="relative group px-10 py-8 border-b border-gray-100 hover:bg-slate-50/40 transition-colors">
        {content}
        <BlockToolbar {...toolbarProps} />
      </div>
    );
  }

  if (block.type === "collapsible") {
    const expanded = block.expanded !== false;
    return (
      <div className="relative group px-10 py-6 border-b border-gray-100 hover:bg-slate-50/40 transition-colors">
        <button
          onClick={() => onUpdate((b) => ({ expanded: !(b.expanded !== false) }))}
          className="w-full flex items-center gap-2 text-left"
        >
          <ChevronsUpDown className={`w-4 h-4 text-gray-500 shrink-0 transition-transform ${expanded ? "" : "-rotate-90"}`} />
          <div
            contentEditable
            suppressContentEditableWarning
            onClick={(e) => e.stopPropagation()}
            onBlur={(e) => onUpdate(() => ({ title: e.currentTarget.textContent }))}
            className="outline-none text-lg font-bold text-black rounded px-1 -mx-1 hover:bg-gray-50 focus:ring-2 focus:ring-blue-100 flex-1"
          >
            {block.title}
          </div>
        </button>
        {expanded && (
          <div
            contentEditable
            suppressContentEditableWarning
            onBlur={(e) => onUpdate(() => ({ content: e.currentTarget.textContent }))}
            className="outline-none text-black text-sm mt-2 pl-6 rounded px-1 -mx-1 py-0.5 -my-0.5 border border-transparent hover:border-gray-200 focus:border-blue-400 focus:ring-2 focus:ring-blue-100 cursor-text transition-colors"
          >
            {block.content}
          </div>
        )}
        <BlockToolbar {...toolbarProps} />
      </div>
    );
  }

  if (block.type === "toc") {
    const LABELERS = {
      text: (b) => (b.content || "").slice(0, 40) || "Text",
      menu: (b) => b.title || "Menu",
      hours: () => "Hours",
      reservation: () => "Reservations",
      gallery: () => "Gallery",
      image: () => "Photo",
      embed: () => "Embedded content",
      drive: (b) => b.name || "Drive file",
      layout: (b) => (b.texts && b.texts[0] && b.texts[0].heading) || "Section",
      collapsible: (b) => b.title || "Section",
      button: (b) => b.label || "Button",
      social: () => "Follow us",
      youtube: () => "Video",
      calendar: (b) => b.name || "Calendar",
      carousel: () => "Photo carousel",
    };
    const entries = (pageBlocks || [])
      .filter((b) => b.id !== block.id && LABELERS[b.type])
      .map((b) => ({ id: b.id, label: LABELERS[b.type](b) }));

    return (
      <div className="relative group px-10 py-6 border-b border-gray-100 hover:bg-slate-50/40 transition-colors">
        <div className="flex items-center gap-2 mb-3">
          <List className="w-5 h-5 text-gray-500" />
          <div className="text-lg font-bold text-black">Table of contents</div>
        </div>
        {entries.length === 0 ? (
          <p className="text-sm text-slate-600">Add more blocks to this page and they'll show up here.</p>
        ) : (
          <ul className="space-y-1.5">
            {entries.map((e) => (
              <li key={e.id}>
                <button
                  onClick={() => document.getElementById(`block-${e.id}`)?.scrollIntoView({ behavior: "smooth", block: "start" })}
                  className="text-sm text-blue-600 hover:underline text-left font-medium"
                >
                  {e.label}
                </button>
              </li>
            ))}
          </ul>
        )}
        <BlockToolbar {...toolbarProps} />
      </div>
    );
  }

  if (block.type === "carousel") {
    const images = block.images && block.images.length ? block.images : [null, null, null];
    const index = Math.min(block.index || 0, images.length - 1);
    const goTo = (i) => onUpdate(() => ({ index: (i + images.length) % images.length }));
    const setImageAt = (idx, url) => {
      onUpdate((b) => {
        const imgs = [...(b.images && b.images.length ? b.images : [null, null, null])];
        imgs[idx] = url;
        return { images: imgs };
      });
    };
    const removeSlide = (idx) => {
      onUpdate((b) => {
        const imgs = [...(b.images && b.images.length ? b.images : [null, null, null])];
        if (imgs.length <= 1) return b;
        imgs.splice(idx, 1);
        const newIndex = Math.min(b.index || 0, imgs.length - 1);
        return { images: imgs, index: newIndex };
      });
    };
    const addSlide = () => onUpdate((b) => ({ images: [...(b.images || images), null] }));
    return (
      <div className="relative group px-10 py-8 border-b border-gray-100 hover:bg-slate-50/40 transition-colors">
        <div className="flex items-center gap-2 mb-4">
          <GalleryHorizontal className="w-5 h-5 text-gray-400" />
          <div className="text-lg font-medium text-gray-900">Image carousel</div>
        </div>
        <div className="relative max-w-xl mx-auto">
          {images[index] ? (
            <div className="relative group/img aspect-video rounded-xl overflow-hidden border border-gray-200 shadow-xs">
              <img src={images[index]} alt="" className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-black/0 group-hover/img:bg-black/30 flex items-center justify-center gap-2 opacity-0 group-hover/img:opacity-100 transition-all">
                <button
                  onClick={() => onBrowseImage((dataUrl) => setImageAt(index, dataUrl))}
                  className="w-8 h-8 rounded-full bg-white/90 hover:bg-white text-gray-800 flex items-center justify-center shadow"
                  title="Replace slide"
                >
                  <Pencil className="w-4 h-4" />
                </button>
                {images.length > 1 && (
                  <button
                    onClick={() => removeSlide(index)}
                    className="w-8 h-8 rounded-full bg-white/90 hover:bg-red-50 text-red-600 flex items-center justify-center shadow"
                    title="Delete slide"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          ) : (
            <button
              onClick={() => onBrowseImage((dataUrl) => setImageAt(index, dataUrl))}
              className="w-full aspect-video bg-gray-50 border border-dashed border-gray-300 rounded-xl flex flex-col items-center justify-center gap-2 text-gray-400 hover:border-blue-400 hover:text-blue-500 hover:bg-blue-50/20 transition-all"
            >
              <ImageIcon className="w-8 h-8" />
              <span className="text-sm font-medium">Click to browse for a photo</span>
            </button>
          )}
          {images.length > 1 && (
            <>
              <button
                onClick={() => goTo(index - 1)}
                className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/90 shadow flex items-center justify-center text-gray-700 hover:bg-white"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                onClick={() => goTo(index + 1)}
                className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/90 shadow flex items-center justify-center text-gray-700 hover:bg-white"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </>
          )}
        </div>
        <div className="flex items-center justify-center gap-1.5 mt-3">
          {images.map((_, i) => (
            <button
              key={i}
              onClick={() => goTo(i)}
              className={`w-2 h-2 rounded-full transition-all ${i === index ? "bg-gray-800 scale-125" : "bg-gray-300 hover:bg-gray-400"}`}
            />
          ))}
        </div>
        {images.length < 6 && (
          <div className="flex justify-center mt-3">
            <button onClick={addSlide} className="flex items-center gap-1.5 text-sm text-blue-600 hover:text-blue-700 font-medium">
              <Plus className="w-4 h-4" /> Add slide
            </button>
          </div>
        )}
        <BlockToolbar {...toolbarProps} />
      </div>
    );
  }

  if (block.type === "button") {
    return (
      <div className="relative group px-10 py-6 border-b border-gray-100 hover:bg-slate-50/40 transition-colors">
        <div className="inline-flex items-center gap-2">
          <div
            contentEditable
            suppressContentEditableWarning
            onBlur={(e) => onUpdate(() => ({ label: e.currentTarget.textContent }))}
            className="outline-none inline-block px-5 py-2.5 rounded-full bg-gray-900 text-white text-sm font-medium cursor-text shadow-sm"
          >
            {block.label}
          </div>
          <button
            onClick={async () => {
              const url = await requestPrompt("Link this button to", block.url || "https://");
              if (url && url.trim()) onUpdate(() => ({ url: url.trim() }));
            }}
            title={block.url ? `Linked to ${block.url}` : "Set link"}
            className="w-7 h-7 rounded-full flex items-center justify-center text-gray-400 hover:bg-gray-100 hover:text-gray-600 opacity-0 group-hover:opacity-100 transition-opacity"
          >
            <Link2 className="w-4 h-4" />
          </button>
        </div>
        <BlockToolbar {...toolbarProps} />
      </div>
    );
  }

  if (block.type === "divider") {
    return (
      <div className="relative group px-10 py-4 border-b border-gray-100 hover:bg-slate-50/40 transition-colors">
        <hr className="border-t border-gray-300" />
        <BlockToolbar {...toolbarProps} />
      </div>
    );
  }

  if (block.type === "spacer") {
    const height = block.height || 56;
    return (
      <div className="relative group px-10 border-b border-gray-100 hover:bg-slate-50/40 transition-colors">
        <div style={{ height }} className="flex items-center justify-center">
          <div className="hidden group-hover:flex items-center gap-1.5 bg-gray-100 rounded-full px-1 py-1 shadow-xs">
            {[24, 56, 120].map((h) => (
              <button
                key={h}
                onClick={() => onUpdate(() => ({ height: h }))}
                className={`px-2.5 py-1 rounded-full text-xs font-medium ${height === h ? "bg-gray-800 text-white" : "text-gray-500 hover:bg-gray-200"}`}
              >
                {h === 24 ? "S" : h === 56 ? "M" : "L"}
              </button>
            ))}
          </div>
        </div>
        <BlockToolbar {...toolbarProps} />
      </div>
    );
  }

  if (block.type === "social") {
    const PLATFORM_ICONS = { instagram: Instagram, facebook: Facebook, twitter: Twitter, linkedin: Linkedin };
    const ALL_PLATFORMS = ["instagram", "facebook", "twitter", "linkedin"];
    const links = block.links && block.links.length ? block.links : [{ platform: "instagram", url: "" }, { platform: "facebook", url: "" }, { platform: "twitter", url: "" }];
    const setLink = async (idx) => {
      const current = links[idx];
      const url = await requestPrompt(`Link for ${current.platform}`, current.url || "https://");
      if (url === null) return;
      onUpdate((b) => {
        const arr = [...(b.links && b.links.length ? b.links : links)];
        arr[idx] = { ...arr[idx], url: url.trim() };
        return { links: arr };
      });
    };
    const removePlatform = (idx) => {
      onUpdate((b) => {
        const arr = (b.links && b.links.length ? b.links : links).filter((_, i) => i !== idx);
        return { links: arr };
      });
    };
    const addPlatform = () => {
      const used = links.map((l) => l.platform);
      const next = ALL_PLATFORMS.find((p) => !used.includes(p));
      if (!next) return;
      onUpdate((b) => ({ links: [...(b.links && b.links.length ? b.links : links), { platform: next, url: "" }] }));
    };
    return (
      <div className="relative group px-10 py-6 border-b border-gray-100 hover:bg-slate-50/40 transition-colors">
        <div className="flex items-center gap-3 flex-wrap">
          {links.map((l, i) => {
            const Icon = PLATFORM_ICONS[l.platform] || Users;
            return (
              <div key={i} className="relative group/social">
                <button
                  onClick={() => setLink(i)}
                  title={l.url ? l.url : `Set ${l.platform} link`}
                  className={`w-9 h-9 rounded-full flex items-center justify-center border ${l.url ? "border-gray-300 text-gray-700 bg-white" : "border-dashed border-gray-300 text-gray-300"} hover:border-blue-400 hover:text-blue-500 transition-colors`}
                >
                  <Icon className="w-4 h-4" />
                </button>
                {links.length > 1 && (
                  <button
                    onClick={(e) => { e.stopPropagation(); removePlatform(i); }}
                    className="hidden group-hover/social:flex absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-gray-600 hover:bg-red-500 text-white items-center justify-center shadow"
                    title="Remove platform"
                  >
                    <X className="w-2.5 h-2.5" />
                  </button>
                )}
              </div>
            );
          })}
          {links.length < ALL_PLATFORMS.length && (
            <button
              onClick={addPlatform}
              title="Add another platform"
              className="w-9 h-9 rounded-full flex items-center justify-center border border-dashed border-gray-300 text-gray-300 hover:border-blue-400 hover:text-blue-500 transition-colors"
            >
              <Plus className="w-4 h-4" />
            </button>
          )}
        </div>
        <BlockToolbar {...toolbarProps} />
      </div>
    );
  }

  if (block.type === "placeholder") {
    return (
      <div className="relative group px-10 py-8 border-b border-gray-100 hover:bg-slate-50/40 transition-colors">
        <div className="w-full aspect-[3/1] rounded-xl border-2 border-dashed border-gray-200 flex flex-col items-center justify-center gap-2 text-gray-300">
          <Frame className="w-7 h-7" />
          <span className="text-sm font-medium">Reserved space — swap this for your own content</span>
        </div>
        <BlockToolbar {...toolbarProps} />
      </div>
    );
  }

  if (block.type === "youtube") {
    return (
      <div className="relative group px-10 py-6 border-b border-gray-100 hover:bg-slate-50/40 transition-colors">
        {block.url ? (
          <div className="max-w-2xl">
            <div className="aspect-video w-full rounded-xl border border-gray-200 overflow-hidden bg-gray-50 shadow-xs">
              <iframe src={toEmbeddable(block.url)} className="w-full h-full" title="YouTube video" allowFullScreen />
            </div>
            <button
              onClick={async () => {
                const url = await requestPrompt("Change YouTube URL", block.url);
                if (url && url.trim()) onUpdate(() => ({ url: url.trim() }));
              }}
              className="mt-2 flex items-center gap-1.5 text-sm text-blue-600 hover:text-blue-700 font-medium"
            >
              <Pencil className="w-3.5 h-3.5" /> Change video
            </button>
          </div>
        ) : (
          <button
            onClick={async () => {
              const url = await requestPrompt("Paste a YouTube video URL");
              if (url && url.trim()) onUpdate(() => ({ url: url.trim() }));
            }}
            className="max-w-md w-full bg-gray-50 border border-dashed border-gray-300 rounded-xl p-6 flex items-center gap-3 text-gray-500 hover:border-red-400 hover:text-red-500 transition-colors"
          >
            <Youtube className="w-5 h-5 text-red-500" /> Click to paste a YouTube URL
          </button>
        )}
        <BlockToolbar {...toolbarProps} />
      </div>
    );
  }

  if (block.type === "calendar") {
    return (
      <div className="relative group px-10 py-6 border-b border-gray-100 hover:bg-slate-50/40 transition-colors">
        {block.url ? (
          <a
            href={block.url}
            target="_blank"
            rel="noreferrer"
            className="max-w-md bg-gray-50 border border-gray-200 rounded-xl p-4 flex items-center gap-3 text-gray-700 hover:border-blue-400 transition-colors shadow-xs"
          >
            <Calendar className="w-5 h-5 text-blue-600 shrink-0" />
            <span className="truncate font-medium">{block.name || "Calendar"}</span>
          </a>
        ) : (
          <button
            onClick={async () => {
              const url = await requestPrompt("Paste a Google Calendar link");
              if (!url || !url.trim()) return;
              const name = (await requestPrompt("Calendar name to display", "Restaurant hours calendar")) || "Calendar";
              onUpdate(() => ({ url: url.trim(), name: name.trim() }));
            }}
            className="max-w-md w-full bg-gray-50 border border-dashed border-gray-300 rounded-xl p-6 flex items-center gap-3 text-gray-500 hover:border-blue-400 hover:text-blue-500 transition-colors"
          >
            <Calendar className="w-5 h-5 text-blue-600" /> Click to attach a calendar
          </button>
        )}
        <BlockToolbar {...toolbarProps} />
      </div>
    );
  }

  return null;
}

// Read-only rendering of another page's blocks for single-page mode, so
// About/Services/etc. show up stacked in their section instead of behind a
// separate nav click. Reuses CanvasBlock in preview mode (no drag/edit
// controls) — click "this page" in the Pages tab to actually edit it.
function ReadOnlyPageSection({ page, themeTextColor, siteId, siteBgColor, heroData, anchorId }) {
  const visibleBlocks = (page.blocks || []).filter(
    (b) => !((b.type === "sticker" || b.type === "icon") && b.mode === "floating")
  );
  if (!visibleBlocks.length) return null;
  return (
    <div id={anchorId} className="scroll-mt-20">
      {visibleBlocks.map((block) => (
        <div key={block.id} className="relative w-full overflow-hidden">
          <CanvasBlock
            block={block}
            onUpdate={() => {}}
            pageBlocks={page.blocks}
            themeTextColor={themeTextColor}
            previewMode
            siteId={siteId}
            siteBgColor={siteBgColor}
            heroData={heroData}
          />
        </div>
      ))}
    </div>
  );
}

// Purely visual reservation form — inputs work locally, but nothing is
// sent anywhere. Clicking the button just shows an inline confirmation.
function ReservationForm() {
  const [sent, setSent] = useState(false);

  if (sent) {
    return (
      <div className="max-w-md bg-green-50 border border-green-200 rounded-xl p-6 text-green-800 text-sm animate-in fade-in duration-150">
        Thanks! Your table request has been noted — we'll confirm by email.
        <button onClick={() => setSent(false)} className="block mt-2 text-green-700 underline text-xs font-medium">
          Make another request
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        setSent(true);
      }}
      className="max-w-md grid grid-cols-2 gap-3"
    >
      <input placeholder="Name" className="col-span-2 border border-gray-300 rounded-lg px-3 py-2 text-sm outline-none focus:border-blue-500" />
      <input type="date" className="border border-gray-300 rounded-lg px-3 py-2 text-sm outline-none focus:border-blue-500 text-gray-600" />
      <input type="time" className="border border-gray-300 rounded-lg px-3 py-2 text-sm outline-none focus:border-blue-500 text-gray-600" />
      <select defaultValue="2" className="col-span-2 border border-gray-300 rounded-lg px-3 py-2 text-sm outline-none focus:border-blue-500 text-gray-600">
        {[1, 2, 3, 4, 5, 6, "7+"].map((n) => (
          <option key={n} value={n}>{n} guest{n === 1 ? "" : "s"}</option>
        ))}
      </select>
      <button type="submit" className="col-span-2 mt-1 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium shadow-xs transition-colors">
        Request a table
      </button>
    </form>
  );
}

// Helper to get intelligent site-specific menu titles, item labels, and page names
export function getSiteSpecificMenuMeta(siteName = "", pageTitle = "", initialTitle = "") {
  const combined = `${siteName} ${pageTitle} ${initialTitle}`.toLowerCase();

  if (
    combined.includes("fitness") ||
    combined.includes("ironcore") ||
    combined.includes("gym") ||
    combined.includes("athletic") ||
    combined.includes("workout") ||
    combined.includes("training") ||
    combined.includes("powerlifting")
  ) {
    return {
      title: initialTitle && initialTitle !== "Popular Dishes" ? initialTitle : "Signature Training Programs",
      itemLabel: "program",
      defaultName: "Elite Performance Program",
      defaultDesc: "Custom programming, velocity training & recovery tracking",
      defaultPrice: "$150/mo",
      pageName: "Programs",
      icon: "fitness",
    };
  }

  if (
    combined.includes("hospital") ||
    combined.includes("auracare") ||
    combined.includes("health") ||
    combined.includes("medical") ||
    combined.includes("doctor") ||
    combined.includes("clinic")
  ) {
    return {
      title: initialTitle && initialTitle !== "Popular Dishes" ? initialTitle : "Specialized Clinical Services",
      itemLabel: "service",
      defaultName: "Advanced Clinical Consultation",
      defaultDesc: "Comprehensive specialist diagnostics & treatment plan",
      defaultPrice: "Book Visit",
      pageName: "Services",
      icon: "medical",
    };
  }

  if (
    combined.includes("hotel") ||
    combined.includes("azure") ||
    combined.includes("resort") ||
    combined.includes("villa") ||
    combined.includes("hospitality") ||
    combined.includes("suites")
  ) {
    return {
      title: initialTitle && initialTitle !== "Popular Dishes" ? initialTitle : "Signature Suites & Experiences",
      itemLabel: "suite",
      defaultName: "Oceanfront Horizon Suite",
      defaultDesc: "Panoramic ocean balcony, private plunge pool & butler service",
      defaultPrice: "$450/nt",
      pageName: "Suites",
      icon: "hotel",
    };
  }

  if (
    combined.includes("saas") ||
    combined.includes("nexus") ||
    combined.includes("cloud") ||
    combined.includes("tech") ||
    combined.includes("ai") ||
    combined.includes("software")
  ) {
    return {
      title: initialTitle && initialTitle !== "Popular Dishes" ? initialTitle : "Platform Plans & Services",
      itemLabel: "plan",
      defaultName: "Enterprise Cloud Pro",
      defaultDesc: "Unlimited neural compute clusters & 99.999% SLA",
      defaultPrice: "$99/mo",
      pageName: "Pricing",
      icon: "tech",
    };
  }

  if (
    combined.includes("portfolio") ||
    combined.includes("veloce") ||
    combined.includes("studio") ||
    combined.includes("design") ||
    combined.includes("creative")
  ) {
    return {
      title: initialTitle && initialTitle !== "Popular Dishes" ? initialTitle : "Selected Works & Case Studies",
      itemLabel: "project",
      defaultName: "Spatial Brand Identity",
      defaultDesc: "Complete visual language, generative type & spatial signage",
      defaultPrice: "Case Study",
      pageName: "Portfolio",
      icon: "creative",
    };
  }

  if (
    combined.includes("architecture") ||
    combined.includes("kroma") ||
    combined.includes("estate") ||
    combined.includes("architect")
  ) {
    return {
      title: initialTitle && initialTitle !== "Popular Dishes" ? initialTitle : "Featured Built Works",
      itemLabel: "project",
      defaultName: "Biophilic Timber Residence",
      defaultDesc: "Passive zero-carbon design with integrated interior gardens",
      defaultPrice: "Built 2024",
      pageName: "Works",
      icon: "architecture",
    };
  }

  if (
    combined.includes("shop") ||
    combined.includes("store") ||
    combined.includes("boutique") ||
    combined.includes("verve") ||
    combined.includes("retail") ||
    combined.includes("ecommerce") ||
    combined.includes("e-commerce")
  ) {
    return {
      title: initialTitle && initialTitle !== "Popular Dishes" ? initialTitle : "Best Sellers",
      itemLabel: "product",
      defaultName: "Signature Product",
      defaultDesc: "Thoughtfully made with premium materials",
      defaultPrice: "$48",
      pageName: "Shop",
      icon: "ecommerce",
    };
  }

  if (
    combined.includes("cafe") ||
    combined.includes("lumina") ||
    combined.includes("coffee") ||
    combined.includes("roastery") ||
    combined.includes("restaurant") ||
    combined.includes("dining") ||
    combined.includes("bistro") ||
    combined.includes("bakes")
  ) {
    return {
      title: initialTitle && initialTitle !== "Popular Dishes" ? initialTitle : "Popular Dishes & Specialty Bakes",
      itemLabel: "dish",
      defaultName: "Artisan Specialty",
      defaultDesc: "Freshly prepared with seasonal and organic ingredients",
      defaultPrice: "$14",
      pageName: "Menu",
      icon: "food",
    };
  }

  return {
    title: initialTitle && initialTitle !== "Popular Dishes" ? initialTitle : "Featured Offerings",
    itemLabel: "item",
    defaultName: "Featured Offering",
    defaultDesc: "Handcrafted quality tailored to your requirements",
    defaultPrice: "Inquire",
    pageName: "Offerings",
    icon: "default",
  };
}

// Business-aware copy so pages built from a template (hospital, cafe, hotel, etc.)
// don't inherit mismatched restaurant-style placeholder text.
function getSiteContentCopy(icon) {
  const map = {
    medical: {
      welcome: "Welcome — compassionate, board-certified care whenever you need it, day or night.",
      aboutParagraphs: [
        "Founded to close the gap between advanced clinical science and genuinely human care, our institute brings together specialist physicians, modern diagnostic technology, and a calm, patient-first environment — all under one roof.",
        "What began as a single outpatient clinic has grown into a full-service medical center trusted by thousands of families across the region. Every department, from emergency medicine to long-term rehabilitation, is built around the same principle: listen first, treat precisely, and never rush a patient out the door.",
        "Our care teams collaborate across specialties so nothing falls through the cracks — your primary physician, specialists, and support staff all work from the same treatment plan, with you at the center of every decision.",
      ],
      reservationsIntro: "Book an appointment below — our care coordinators will confirm your visit by email or phone within one business day.",
      contactIntro: "Reach our front desk, request medical records, or find directions to any of our campuses — our team is here to help.",
      hoursTitle: "Department Hours & Emergency",
      galleryIntro: "A look inside our facilities — modern exam rooms, diagnostic labs, and recovery spaces designed around patient comfort.",
    },
    food: {
      welcome: "Welcome — pull up a chair and see what we're all about.",
      aboutParagraphs: [
        "It started with a simple idea: seasonal ingredients, honest technique, and a room that feels like home. Every dish on our menu is built from that same starting point.",
        "Our kitchen works directly with local farms and roasters to source what's freshest each week, which means the menu changes with the seasons — but the care behind every plate never does.",
        "Whether you're stopping in for a quick coffee or settling in for a full evening, our team is here to make sure the experience feels unhurried, warm, and genuinely yours.",
      ],
      reservationsIntro: "Book a table below — we'll confirm by email.",
      contactIntro: "Get in touch or stop by — we'd love to see you.",
      hoursTitle: "Hours",
      galleryIntro: "A peek inside the dining room, the kitchen, and a few of our favorite plates.",
    },
    hotel: {
      welcome: "Welcome — where every stay is crafted around you.",
      aboutParagraphs: [
        "Set against the coastline, our resort was built on a simple belief: true luxury is measured in how well you're taken care of, not just how the room looks.",
        "From private butler service to a curated wellness program, every detail — the linens, the light, the quiet — is considered. Our team knows the property inside and out, so nothing is ever left to guesswork.",
        "Whether you're here for a weekend escape or an extended stay, we tailor the experience to you, from arrival to the moment you check out.",
      ],
      reservationsIntro: "Reserve your stay below — our concierge team will confirm within 24 hours.",
      contactIntro: "Reach our concierge desk or find directions to the resort — we're here to help plan your stay.",
      hoursTitle: "Resort Services & Concierge",
      galleryIntro: "A glimpse of the property — suites, grounds, and a few of the views our guests love most.",
    },
    tech: {
      welcome: "Welcome — the cloud platform built for teams that ship fast.",
      aboutParagraphs: [
        "We started this company because the tools available for deploying and scaling modern applications were either too rigid or too fragile. So we built the platform we wished existed.",
        "Today, engineering teams around the world run their infrastructure on our platform — from single-service startups to multi-region enterprise deployments — because it scales with them instead of getting in their way.",
        "We obsess over uptime, developer experience, and transparent pricing, because the best infrastructure is the kind your team barely has to think about.",
      ],
      reservationsIntro: "Book a demo below — our team will reach out within one business day to set up a walkthrough.",
      contactIntro: "Questions about pricing, integrations, or enterprise plans? Reach out — we typically respond within a few hours.",
      hoursTitle: "Support Hours",
      galleryIntro: "A look at the platform — dashboards, integrations, and the tools your team will use every day.",
    },
    creative: {
      welcome: "Welcome — creative direction with a point of view.",
      aboutParagraphs: [
        "We're a small studio that works on a small number of projects at a time, by design. That focus is what lets us go deep on every brand, space, and story we take on.",
        "Our process starts with research, not templates — understanding who a brand is before we decide what it looks like. The result is work that feels considered, not decorative.",
        "We've partnered with founders, cultural institutions, and established brands alike, always with the same goal: making something that still feels right five years from now.",
      ],
      reservationsIntro: "Schedule a consultation below — we'll follow up to find a time that works.",
      contactIntro: "Have a project in mind? Tell us about it — we read every message.",
      hoursTitle: "Studio Hours",
      galleryIntro: "Selected visuals from recent projects — a closer look at the work.",
    },
    architecture: {
      welcome: "Welcome — architecture rooted in place and material.",
      aboutParagraphs: [
        "Our practice is built around a simple conviction: buildings should respond to their site, their climate, and the people who live in them — not the other way around.",
        "Every project begins with the land — its light, its materials, its constraints — and grows from there. That's why no two projects in our portfolio look alike, even though they share the same discipline.",
        "From early feasibility studies through construction oversight, our team stays involved at every stage, so the built result matches the intent of the drawing.",
      ],
      reservationsIntro: "Schedule a feasibility consultation below — we'll follow up to confirm a time.",
      contactIntro: "Reach our atelier to discuss a project or request a portfolio review.",
      hoursTitle: "Atelier Practice & Consultations",
      galleryIntro: "A closer look at built works — material, light, and site in practice.",
    },
    fitness: {
      welcome: "Welcome — train with purpose, recover with intention.",
      aboutParagraphs: [
        "We built this club for people who take their training seriously, whether that means chasing a new personal record or simply showing up consistently, week after week.",
        "Every program is built on the same foundation: sound coaching, real data, and a community that pushes you further than you'd go alone. Our coaches hold certifications across strength, conditioning, and recovery science.",
        "From the training floor to the recovery lab, every part of this space was designed around one outcome — helping you get measurably better.",
      ],
      reservationsIntro: "Book a session below — our team will confirm within one business day.",
      contactIntro: "Questions about membership or programming? Reach out — we're happy to help.",
      hoursTitle: "Training Hours",
      galleryIntro: "A look inside the club — training floor, equipment, and members putting in the work.",
    },
    ecommerce: {
      welcome: "Welcome — new arrivals dropping weekly, shipped worldwide.",
      aboutParagraphs: [
        "We started this store because we were tired of choosing between quality and price. So we cut out the markup, worked directly with small-batch manufacturers, and passed the savings straight to you.",
        "Every product goes through the same test before it makes the cut: would we actually use this ourselves, every day, for years? If the answer isn't an easy yes, it doesn't make it into the shop.",
        "From the materials we source to the packaging we ship in, we're always looking for ways to do it better — kinder to you, kinder to the planet, and built to actually last.",
      ],
      reservationsIntro: "Need styling advice or help choosing a size? Book a quick chat below and we'll get back to you shortly.",
      contactIntro: "Questions about an order, a return, or just want to say hi? Reach out — we typically reply within a few hours.",
      hoursTitle: "Shipping & Customer Support",
      galleryIntro: "A closer look at the products — materials, details, and how they're made.",
    },
    default: {
      welcome: "Welcome — we're glad you're here.",
      aboutParagraphs: [
        "Tell your story here — how the business started, what problem it set out to solve, and what makes the way you work different.",
        "Add a paragraph about your mission or values — what your customers can count on every time they work with you.",
        "Close with what's next: new offerings, upcoming milestones, or an invitation to get in touch.",
      ],
      reservationsIntro: "Book below — we'll confirm shortly after you submit.",
      contactIntro: "Get in touch — we'd love to hear from you.",
      hoursTitle: "Hours",
      galleryIntro: "A few photos to give visitors a better feel for what you do.",
    },
  };
  return map[icon] || map.default;
}

// Template-specific showcase blocks (rich, business-appropriate content) that should
// be preserved as real page content instead of being dropped in favor of generic text.
const TEMPLATE_SHOWCASE_TYPES = ["hospital-doctors", "cafe-menu", "hotel-suites", "saas-cloud"];

// Splits a template's flat block list into real, non-empty content for each default page
// Turns a page name like "Reservations" into a URL-friendly slug like "reservations".
// If two pages share the same slug (e.g. two pages both named "Menu"), later ones
// get a "-2", "-3"... suffix so every page still resolves to a unique address.
function slugifyPageName(name) {
  return (
    (name || "page")
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-+|-+$)/g, "") || "page"
  );
}

function getPageSlug(page, allPages) {
  const base = slugifyPageName(page.name);
  const sameBase = allPages.filter((p) => slugifyPageName(p.name) === base);
  if (sameBase.length <= 1) return base;
  const position = sameBase.findIndex((p) => p.id === page.id);
  return position <= 0 ? base : `${base}-${position + 1}`;
}

// NOTE: This app now keeps every page inside the same running file/tab —
// navigating between Home/About/Services/etc. just swaps `currentPageId`
// in React state (see `goToPage` below), the same way the rest of the
// editor already works. renderStaticPage()/openPageAsSeparateFile() are
// kept below only in case you want a standalone HTML export later (e.g.
// for a "Download site" feature); they are no longer used for in-app or
// in-preview navigation.
function renderStaticPage(payload, slug) {
  function esc(str) {
    return String(str == null ? "" : str).replace(/[&<>"']/g, (c) => (
      { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]
    ));
  }

  function blockHTML(block) {
    if (block.type === "text") {
      const align = block.align || "left";
      return '<div class="block block-text" style="text-align:' + align + '">' +
        esc(block.content || "").split("\n").map((line) => "<p>" + esc(line) + "</p>").join("") +
        "</div>";
    }
    if (block.type === "menu") {
      const items = (block.items || []).map((it) =>
        '<li class="menu-item"><div class="menu-item-row"><span class="menu-item-name">' +
        esc(it.name) + "</span>" + (it.price ? '<span class="menu-item-price">' + esc(it.price) + "</span>" : "") +
        "</div>" + (it.desc ? '<p class="menu-item-desc">' + esc(it.desc) + "</p>" : "") + "</li>"
      ).join("");
      return '<div class="block block-menu"><h2>' + esc(block.title || "Menu") + '</h2><ul class="menu-list">' + items + "</ul></div>";
    }
    if (block.type === "gallery") {
      const imgs = (block.images || []).filter(Boolean).map((src) =>
        '<div class="gallery-item"><img src="' + esc(src) + '" alt="" loading="lazy" /></div>'
      ).join("");
      return '<div class="block block-gallery"><div class="gallery-grid">' + (imgs || '<p class="muted">No photos yet.</p>') + "</div></div>";
    }
    if (block.type === "hours") {
      const rows = (block.rows || []).map((r) =>
        "<tr><td>" + esc(r.day) + "</td><td>" + esc(r.time) + "</td></tr>"
      ).join("");
      return '<div class="block block-hours"><h2>Hours</h2><table class="hours-table"><tbody>' + rows + "</tbody></table></div>";
    }
    if (block.type === "reservation") {
      return (
        '<div class="block block-reservation"><h2>Make a Reservation</h2>' +
        '<form class="reservation-form" onsubmit="alert(\'Thanks! This is a preview form — connect it to your booking system when you publish for real.\'); return false;">' +
        '<input type="text" placeholder="Full name" required />' +
        '<input type="email" placeholder="Email" required />' +
        '<input type="tel" placeholder="Phone" />' +
        '<input type="date" />' +
        '<button type="submit">Request Reservation</button>' +
        "</form></div>"
      );
    }
    return "";
  }

  const pages = payload.pages || [];
  const page = pages.find((p) => p.slug === slug) || pages[0];
  const homeSlug = pages[0] ? pages[0].slug : slug;

  const navLinks = pages.map((p) =>
    '<a href="#" class="nav-link' + (p.slug === page.slug ? " active" : "") + '" onclick="__goto(' +
    JSON.stringify(p.slug) + "); return false;\">" + esc(p.name) + "</a>"
  ).join("");

  const heroTitle = payload.siteName || page.name;
  const hero = payload.showHero === false ? "" : (
    '<section class="hero" style="' +
    (payload.heroImage ? "background-image:url(" + JSON.stringify(payload.heroImage) + ");" : "background-color:" + esc(payload.heroColor || "#2f3b40") + ";") +
    '">' +
    '<div class="hero-overlay"></div>' +
    '<div class="hero-inner">' +
    (payload.heroData && payload.heroData.showBadge && payload.heroData.badgeText
      ? '<span class="hero-badge">' + esc(payload.heroData.badgeText) + "</span>" : "") +
    "<h1>" + esc(heroTitle) + "</h1>" +
    (payload.heroData && payload.heroData.showSubtitle && payload.heroData.subtitle
      ? "<p>" + esc(payload.heroData.subtitle) + "</p>" : "") +
    "</div></section>"
  );

  const main = (page.blocks || []).map(blockHTML).join("");

  const embeddedScript =
    "window.__SITE_PAYLOAD__ = " + JSON.stringify(payload) + ";\n" +
    renderStaticPage.toString() + "\n" +
    "function __goto(targetSlug) {\n" +
    "  var html = renderStaticPage(window.__SITE_PAYLOAD__, targetSlug);\n" +
    "  var blob = new Blob([html], { type: 'text/html' });\n" +
    "  var url = URL.createObjectURL(blob);\n" +
    "  window.location.href = url;\n" +
    "}\n";

  return (
    "<!DOCTYPE html><html><head><meta charset=\"utf-8\" />" +
    "<meta name=\"viewport\" content=\"width=device-width, initial-scale=1\" />" +
    "<title>" + esc(page.name) + (payload.siteName ? " — " + esc(payload.siteName) : "") + "</title>" +
    "<style>" +
    "*{box-sizing:border-box;} body{margin:0;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:" + esc(payload.themeTextColor || "#1a1a1a") + ";background:" + esc(payload.siteBgColor || "#ffffff") + ";}" +
    "header{position:sticky;top:0;background:#fff;border-bottom:1px solid #eee;display:flex;align-items:center;justify-content:space-between;padding:14px 28px;z-index:10;}" +
    ".brand{font-weight:700;font-size:16px;}" +
    "nav{display:flex;gap:22px;flex-wrap:wrap;}" +
    ".nav-link{color:#333;text-decoration:none;font-size:14px;font-weight:500;cursor:pointer;}" +
    ".nav-link.active{color:#111;border-bottom:2px solid #111;padding-bottom:4px;}" +
    ".hero{position:relative;background-size:cover;background-position:center;padding:90px 28px;color:#fff;background-repeat:no-repeat;}" +
    ".hero-overlay{position:absolute;inset:0;background:rgba(0,0,0,.35);}" +
    ".hero-inner{position:relative;max-width:760px;margin:0 auto;text-align:center;}" +
    ".hero-inner h1{font-size:38px;margin:8px 0;}" +
    ".hero-badge{display:inline-block;background:rgba(255,255,255,.2);padding:4px 12px;border-radius:999px;font-size:12px;}" +
    "main{max-width:760px;margin:0 auto;padding:48px 28px;}" +
    ".block{margin-bottom:40px;}" +
    ".block-text p{line-height:1.7;font-size:16px;margin:0 0 12px;}" +
    ".menu-list{list-style:none;padding:0;margin:16px 0 0;}" +
    ".menu-item{padding:14px 0;border-bottom:1px solid #eee;}" +
    ".menu-item-row{display:flex;justify-content:space-between;font-weight:600;}" +
    ".menu-item-desc{color:#666;font-size:14px;margin:4px 0 0;}" +
    ".gallery-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:10px;}" +
    ".gallery-item img{width:100%;height:120px;object-fit:cover;border-radius:8px;}" +
    ".hours-table{width:100%;border-collapse:collapse;margin-top:12px;}" +
    ".hours-table td{padding:8px 0;border-bottom:1px solid #eee;font-size:14px;}" +
    ".reservation-form{display:flex;flex-direction:column;gap:10px;max-width:360px;margin-top:14px;}" +
    ".reservation-form input{padding:10px 12px;border:1px solid #ddd;border-radius:8px;font-size:14px;}" +
    ".reservation-form button{padding:10px 12px;border:none;border-radius:8px;background:#111;color:#fff;font-weight:600;cursor:pointer;}" +
    ".muted{color:#999;font-size:14px;}" +
    "footer{text-align:center;padding:24px;font-size:12px;color:#999;}" +
    "footer a{color:#666;}" +
    "</style></head><body>" +
    "<header><span class=\"brand\">" + esc(payload.siteName || "Your Site") + "</span><nav>" + navLinks + "</nav></header>" +
    hero +
    "<main>" + main + "</main>" +
    "<footer><a href=\"/\">&larr; Back to editor</a></footer>" +
    "<script>" + embeddedScript + "<\/script>" +
    "</body></html>"
  );
}

function buildDefaultPages(initialBlocks, siteName = "", pageTitle = "") {
  let uid = Date.now();
  const nextId = () => uid++;

  const cloneBlock = (block) => {
    const cloned = { ...block, id: nextId() };
    if (cloned.items) cloned.items = cloned.items.map((it) => ({ ...it, id: nextId() }));
    if (cloned.rows) cloned.rows = cloned.rows.map((r) => ({ ...r }));
    if (cloned.images) cloned.images = [...cloned.images];
    return cloned;
  };

  const byType = (type) => initialBlocks.filter((b) => b.type === type);
  const textBlocks = byType("text");
  const menuBlocks = byType("menu");
  const hoursBlocks = byType("hours");
  const reservationBlocks = byType("reservation");
  const galleryBlocks = byType("gallery");

  const siteMenuMeta = getSiteSpecificMenuMeta(siteName, pageTitle, menuBlocks[0]?.title);
  // Business-aware welcome/about/reservation/contact copy so a hospital, hotel,
  // studio, etc. template doesn't inherit mismatched restaurant-style placeholder text.
  const contentCopy = getSiteContentCopy(siteMenuMeta.icon);

  const homeBlocks = [
    textBlocks.length
      ? cloneBlock(textBlocks[0])
      : { id: nextId(), type: "text", content: contentCopy.welcome, align: "left" },
  ];

  if (menuBlocks.length) {
    const topItems = menuBlocks[0].items.slice(0, 3).map((it) => ({ ...it, id: nextId() }));
    homeBlocks.push({
      id: nextId(),
      type: "menu",
      title: menuBlocks[0].title && menuBlocks[0].title !== "Popular Dishes" ? menuBlocks[0].title : siteMenuMeta.title,
      itemLabel: menuBlocks[0].itemLabel || siteMenuMeta.itemLabel,
      items: topItems,
    });
  }

  if (galleryBlocks.length) {
    const teaserImages = (galleryBlocks[0].images || []).filter(Boolean).slice(0, 3);
    if (teaserImages.length) {
      homeBlocks.push({ id: nextId(), type: "gallery", images: [...teaserImages] });
    }
  }

  const aboutBlocks = [
    ...contentCopy.aboutParagraphs.map((paragraph) => ({
      id: nextId(),
      type: "text",
      content: paragraph,
      align: "left",
    })),
    galleryBlocks.length ? cloneBlock(galleryBlocks[0]) : { id: nextId(), type: "gallery", images: [null, null, null] },
  ];

  const menuPageBlocks = menuBlocks.length
    ? menuBlocks.map(cloneBlock)
    : [
        {
          id: nextId(),
          type: "menu",
          title: siteMenuMeta.title,
          itemLabel: siteMenuMeta.itemLabel,
          items: [{ id: nextId(), name: siteMenuMeta.defaultName, desc: siteMenuMeta.defaultDesc, price: siteMenuMeta.defaultPrice }],
        },
      ];

  const reservationsBlocks = [
    { id: nextId(), type: "text", content: contentCopy.reservationsIntro, align: "left" },
    reservationBlocks.length ? cloneBlock(reservationBlocks[0]) : { id: nextId(), type: "reservation" },
  ];

  const contactBlocks = [
    { id: nextId(), type: "text", content: contentCopy.contactIntro, align: "left" },
    hoursBlocks.length
      ? cloneBlock(hoursBlocks[0])
      : { id: nextId(), type: "hours", rows: [{ day: "Monday – Friday", time: "9:00 AM – 9:00 PM" }] },
  ];

  // A dedicated Gallery page so the header has another real nav link and every
  // photo isn't crammed into the Home teaser strip.
  const galleryImages = (galleryBlocks[0]?.images || []).filter(Boolean);
  const galleryPageBlocks = [
    { id: nextId(), type: "text", content: contentCopy.galleryIntro, align: "left" },
    {
      id: nextId(),
      type: "gallery",
      images: galleryImages.length ? galleryImages : [null, null, null, null, null, null],
    },
  ];

  // Each page gets its own `pageTitle` (the Hero headline shown on that
  // page) so navigating between pages visibly changes the Hero, not just
  // the blocks underneath it.
  return [
    { id: nextId(), name: "Home", pageTitle: pageTitle || "Home", blocks: homeBlocks },
    { id: nextId(), name: "About", pageTitle: "About", blocks: aboutBlocks },
    { id: nextId(), name: siteMenuMeta.pageName || "Menu", pageTitle: siteMenuMeta.pageName || "Menu", blocks: menuPageBlocks },
    { id: nextId(), name: "Gallery", pageTitle: "Gallery", blocks: galleryPageBlocks },
    { id: nextId(), name: "Reservations", pageTitle: "Reservations", blocks: reservationsBlocks },
    { id: nextId(), name: "Contact", pageTitle: "Contact", blocks: contactBlocks },
  ];
}

export const RANDOM_SITE_BG_COLORS = [
  "#ffffff", // Clean Pure White
  "#0f172a", // Deep Midnight Slate
  "#18181b", // Charcoal Zinc
  "#042f2e", // Deep Teal Forest
  "#1e140d", // Dark Roasted Espresso
  "#0b132b", // Obsidian Navy
  "#1a102f", // Royal Dark Plum
  "#0c1a2e", // Deep Oceanic Sapphire
  "#111827", // Gunmetal Black
  "#1c1917", // Dark Smoked Stone
  "#16202c", // Deep Cyber Dusk
  "#1e293b", // Twilight Slate
  "#132a22", // Deep Emerald Pine
  "#26142c", // Midnight Mulberry
  "#1b1f38", // Deep Indigo Abyss
  "#1e1b4b", // Midnight Violet
  "#2e1065", // Deep Purple Nebula
];

export function getRandomSiteBgColor() {
  const nonWhite = RANDOM_SITE_BG_COLORS.filter((c) => c !== "#ffffff");
  return nonWhite[Math.floor(Math.random() * nonWhite.length)];
}

export default function Editor({
  onBack,
  siteId = null,
  initialSiteName = "Untitled site",
  initialPageTitle = "Your page title",
  initialHeroColor = "#2f3b40",
  initialHeroImage = null,
  initialHeroVideo = null,
  initialBlocks = [],
  initialSiteBgColor = null,
}) {
  const currentSiteIdRef = useRef(siteId || Date.now());
  const sId = currentSiteIdRef.current;
  const [siteName, setSiteName] = useState(initialSiteName === "Untitled site" ? "" : initialSiteName);
  // NOTE: pageTitle itself is NOT declared here — it's per-page (see the
  // "Multi-page navigation" section below, next to `pages`/`currentPageId`).
  // That's what makes each page's Hero headline actually change when you
  // navigate, instead of every page showing the exact same title.
  const [pageTitleAlign, setPageTitleAlign] = useState("left"); // "left" | "center" | "right"
  const [heroColor, setHeroColor] = useState(initialHeroColor);
  const [heroImage, setHeroImage] = useState(initialHeroImage);
  const [heroVideo, setHeroVideo] = useState(initialHeroVideo);
  const [logo, setLogo] = useState(() => {
    try {
      return localStorage.getItem(`sites_clone_logo_${sId}`) || null;
    } catch {
      return null;
    }
  });

  const updateLogo = (newLogo) => {
    setLogo(newLogo);
    try {
      if (newLogo) {
        localStorage.setItem(`sites_clone_logo_${sId}`, newLogo);
      } else {
        localStorage.removeItem(`sites_clone_logo_${sId}`);
      }
    } catch {}
  };

  const [siteLogoModalOpen, setSiteLogoModalOpen] = useState(false);
  const [festivalFilter, setFestivalFilter] = useState("all"); // "all" | "india" | "world"

  // Site background colour (defaults to white, supports all hues)
  const [siteBgColor, setSiteBgColor] = useState(() => {
    try {
      const saved = localStorage.getItem(`sites_clone_site_bg_${sId}`);
      if (saved) return saved;
    } catch {}
    if (initialSiteBgColor) {
      return initialSiteBgColor;
    }
    return "#ffffff";
  });

  const updateSiteBgColor = (color) => {
    setSiteBgColor(color);
    try {
      localStorage.setItem(`sites_clone_site_bg_${sId}`, color);
    } catch {}
  };

  // Default site footer state with social media embeds (Facebook, Instagram, YouTube)
  const [footerData, setFooterData] = useState(() => ({
    copyright: `© ${new Date().getFullYear()} ${initialSiteName || "Site"}. All rights reserved.`,
    tagline: "Follow us on social media for daily specials and updates.",
    theme: "light",
    align: "center",
    styleVariant: "brand",
    socialLinks: [
      { id: "fb", platform: "facebook", label: "Facebook", url: "https://facebook.com", active: true },
      { id: "ig", platform: "instagram", label: "Instagram", url: "https://instagram.com", active: true },
      { id: "yt", platform: "youtube", label: "YouTube", url: "https://youtube.com", active: true },
    ],
    embeddedVideoUrl: "",
  }));

  // Header configuration state (per-site isolation)
  const [headerData, setHeaderData] = useState(() => {
    try {
      const saved = localStorage.getItem(`sites_clone_header_data_${sId}`);
      return saved
        ? JSON.parse(saved)
        : {
            theme: "minimal",
            layout: "standard",
            customBgColor: "#ffffff",
            customTextColor: "#1e293b",
            showTagline: false,
            tagline: "Modern Dining & Experiences",
            showSearch: true,
            showCta: false,
            ctaText: "Get in Touch",
            ctaUrl: "#",
            ctaStyle: "solid",
            ctaColor: "#2563eb",
            ctaTextColor: "#ffffff",
            isSticky: false,
          };
    } catch {
      return {
        theme: "minimal",
        layout: "standard",
        customBgColor: "#ffffff",
        customTextColor: "#1e293b",
        showTagline: false,
        tagline: "Modern Dining & Experiences",
        showSearch: true,
        showCta: true,
        ctaText: "Get in Touch",
        ctaUrl: "#",
        ctaStyle: "solid",
        ctaColor: "#2563eb",
        ctaTextColor: "#ffffff",
        isSticky: false,
      };
    }
  });

  const updateHeaderData = (patchOrUpdater) => {
    setHeaderData((prev) => {
      const next = typeof patchOrUpdater === "function" ? patchOrUpdater(prev) : { ...prev, ...patchOrUpdater };
      try {
        localStorage.setItem(`sites_clone_header_data_${sId}`, JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  // Header section visibility state (per-site isolation)
  const [showSiteHeader, setShowSiteHeader] = useState(() => {
    try {
      const saved = localStorage.getItem(`sites_clone_show_header_${sId}`);
      return saved !== null ? saved === "true" : true;
    } catch {
      return true;
    }
  });

  const updateShowSiteHeader = (val) => {
    setShowSiteHeader(val);
    try {
      localStorage.setItem(`sites_clone_show_header_${sId}`, val.toString());
    } catch {}
  };

  // Hero configuration state (per-site isolation)
  const [heroData, setHeroData] = useState(() => {
    try {
      const saved = localStorage.getItem(`sites_clone_hero_data_${sId}`);
      return saved
        ? JSON.parse(saved)
        : {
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
            overlayOpacity: 60,
            customBgColor: initialHeroColor || "#2f3b40",
            showSpotlight: true,
            spotlightTag: "Featured Spotlight",
            spotlightTitle: initialSiteName || "",
            spotlightDesc: "Curated culinary elegance, crafted with passion and precision.",
            spotlightInfo: "Open Everyday",
            spotlightAction: "Reserve Table →",
            spotlightActionUrl: "#",
          };
    } catch {
      return {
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
        overlayOpacity: 60,
        customBgColor: initialHeroColor || "#2f3b40",
        showSpotlight: true,
        spotlightTag: "Featured Spotlight",
        spotlightTitle: initialSiteName || "",
        spotlightDesc: "Curated culinary elegance, crafted with passion and precision.",
        spotlightInfo: "Open Everyday",
        spotlightAction: "Reserve Table →",
        spotlightActionUrl: "#",
      };
    }
  });

  const updateHeroData = (patchOrUpdater) => {
    setHeroData((prev) => {
      const next = typeof patchOrUpdater === "function" ? patchOrUpdater(prev) : { ...prev, ...patchOrUpdater };
      try {
        localStorage.setItem(`sites_clone_hero_data_${sId}`, JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  // Themes Sidebar SubTab: "all" | "header" | "hero" | "typography"
  const [themesSubTab, setThemesSubTab] = useState("all");

  // Theme Typography & Text Size State (per-site isolation)
  const [themeFont, setThemeFont] = useState(() => {
    try {
      return localStorage.getItem(`sites_clone_theme_font_${sId}`) || "google-sans";
    } catch {
      return "google-sans";
    }
  });
  const [themeTitleSize, setThemeTitleSize] = useState(() => {
    try {
      const saved = localStorage.getItem(`sites_clone_title_size_${sId}`);
      return saved ? parseInt(saved, 10) : 56;
    } catch {
      return 56;
    }
  });
  const [themeFontWeight, setThemeFontWeight] = useState(() => {
    try {
      return localStorage.getItem(`sites_clone_font_weight_${sId}`) || "300";
    } catch {
      return "300";
    }
  });
  const [themeFontStyle, setThemeFontStyle] = useState(() => {
    try {
      return localStorage.getItem(`sites_clone_font_style_${sId}`) || "normal";
    } catch {
      return "normal";
    }
  });
  const [themeBodySize, setThemeBodySize] = useState(() => {
    try {
      return localStorage.getItem(`sites_clone_body_size_${sId}`) || "text-base";
    } catch {
      return "text-base";
    }
  });
  const [themeTextColor, setThemeTextColor] = useState(() => {
    try {
      return localStorage.getItem(`sites_clone_text_color_${sId}`) || "#000000";
    } catch {
      return "#000000";
    }
  });
  const [showTextColorPicker, setShowTextColorPicker] = useState(false);

  // Hero section visibility (allows deleting / hiding and restoring the hero)
  const [showHero, setShowHero] = useState(() => {
    try {
      const saved = localStorage.getItem(`sites_clone_show_hero_${sId}`);
      return saved !== null ? saved === "true" : true;
    } catch {
      return true;
    }
  });

  const updateShowHero = (val) => {
    setShowHero(val);
    try {
      localStorage.setItem(`sites_clone_show_hero_${sId}`, val.toString());
    } catch {}
  };

  // Selected element & Draggable position states for each hero element
  const [selectedElementId, setSelectedElementId] = useState(null);
  const [heroTitlePos, setHeroTitlePos] = useState(() => {
    try {
      const saved = localStorage.getItem(`sites_clone_hero_title_pos_${sId}`);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [heroSubtitlePos, setHeroSubtitlePos] = useState(() => {
    try {
      const saved = localStorage.getItem(`sites_clone_hero_subtitle_pos_${sId}`);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [heroBadgePos, setHeroBadgePos] = useState(() => {
    try {
      const saved = localStorage.getItem(`sites_clone_hero_badge_pos_${sId}`);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [heroButtonsPos, setHeroButtonsPos] = useState(() => {
    try {
      const saved = localStorage.getItem(`sites_clone_hero_buttons_pos_${sId}`);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [heroSiteNamePos, setHeroSiteNamePos] = useState(() => {
    try {
      const saved = localStorage.getItem(`sites_clone_hero_sitename_pos_${sId}`);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [heroSpotlightPos, setHeroSpotlightPos] = useState(() => {
    try {
      const saved = localStorage.getItem(`sites_clone_hero_spotlight_pos_${sId}`);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  // Custom domain connection scoped per site
  const [customDomain, setCustomDomain] = useState(() => {
    try {
      return localStorage.getItem(`sites_clone_custom_domain_${sId}`) || "";
    } catch {
      return "";
    }
  });
  const [domainModalOpen, setDomainModalOpen] = useState(false);

  // Free subdomain used to publish the site — required before publishing
  const [subdomain, setSubdomain] = useState(() => {
    try {
      return localStorage.getItem(`sites_clone_subdomain_${sId}`) || slugify(siteName);
    } catch {
      return slugify(siteName);
    }
  });
  const [publishModalOpen, setPublishModalOpen] = useState(false);
  const [publishError, setPublishError] = useState("");

  const handleSaveDomain = (domain) => {
    setCustomDomain(domain);
    try {
      localStorage.setItem(`sites_clone_custom_domain_${sId}`, domain);
    } catch {}
    if (domain) {
      showToast(`Domain "${domain}" connected successfully!`);
    } else {
      showToast("Custom domain disconnected");
    }
  };

  const heroContainerRef = useRef(null);
  const siteCanvasRef = useRef(null);
  const siteContentScrollRef = useRef(null);
  const stickerTimersRef = useRef([]);

  // Helper for active font configuration
  const activeFontObj = THEME_FONTS.find((f) => f.id === themeFont) || THEME_FONTS[0];

  const updateThemeFont = (fontId) => {
    setThemeFont(fontId);
    try {
      localStorage.setItem(`sites_clone_theme_font_${sId}`, fontId);
    } catch {}
    const fontObj = THEME_FONTS.find((f) => f.id === fontId);
    showToast(`Font style "${fontObj?.name}" applied`);
  };

  const updateThemeTitleSize = (size) => {
    const numSize = typeof size === "number" ? size : parseInt(size, 10);
    setThemeTitleSize(numSize);
    try {
      localStorage.setItem(`sites_clone_title_size_${sId}`, numSize.toString());
    } catch {}
  };

  const updateThemeFontWeight = (weight) => {
    setThemeFontWeight(weight);
    try {
      localStorage.setItem(`sites_clone_font_weight_${sId}`, weight);
    } catch {}
  };

  const updateThemeFontStyle = (style) => {
    setThemeFontStyle(style);
    try {
      localStorage.setItem(`sites_clone_font_style_${sId}`, style);
    } catch {}
  };

  const updateThemeBodySize = (size) => {
    setThemeBodySize(size);
    try {
      localStorage.setItem(`sites_clone_body_size_${sId}`, size);
    } catch {}
  };

  const updateThemeTextColor = (color) => {
    setThemeTextColor(color);
    try {
      localStorage.setItem(`sites_clone_text_color_${sId}`, color);
    } catch {}
    updateHeaderData((prev) => ({ ...prev, textColor: color, customTextColor: color }));
    updateHeroData((prev) => ({ ...prev, textColor: color }));
    showToast(`Text color updated to ${color}`);
  };

  const updateHeroTitlePos = (pos) => {
    setHeroTitlePos(pos);
    try {
      localStorage.setItem(`sites_clone_hero_title_pos_${sId}`, JSON.stringify(pos));
    } catch {}
  };

  const resetHeroTitlePos = () => {
    setHeroTitlePos(null);
    try {
      localStorage.removeItem(`sites_clone_hero_title_pos_${sId}`);
    } catch {}
    showToast("Title position reset to default flow");
  };

  const updateHeroSubtitlePos = (pos) => {
    setHeroSubtitlePos(pos);
    try {
      localStorage.setItem(`sites_clone_hero_subtitle_pos_${sId}`, JSON.stringify(pos));
    } catch {}
  };

  const resetHeroSubtitlePos = () => {
    setHeroSubtitlePos(null);
    try {
      localStorage.removeItem(`sites_clone_hero_subtitle_pos_${sId}`);
    } catch {}
    showToast("Subtitle position reset to default flow");
  };

  const updateHeroBadgePos = (pos) => {
    setHeroBadgePos(pos);
    try {
      localStorage.setItem(`sites_clone_hero_badge_pos_${sId}`, JSON.stringify(pos));
    } catch {}
  };

  const resetHeroBadgePos = () => {
    setHeroBadgePos(null);
    try {
      localStorage.removeItem(`sites_clone_hero_badge_pos_${sId}`);
    } catch {}
    showToast("Badge position reset to default flow");
  };

  const updateHeroButtonsPos = (pos) => {
    setHeroButtonsPos(pos);
    try {
      localStorage.setItem(`sites_clone_hero_buttons_pos_${sId}`, JSON.stringify(pos));
    } catch {}
  };

  const resetHeroButtonsPos = () => {
    setHeroButtonsPos(null);
    try {
      localStorage.removeItem(`sites_clone_hero_buttons_pos_${sId}`);
    } catch {}
    showToast("Buttons position reset to default flow");
  };

  const updateHeroSiteNamePos = (pos) => {
    setHeroSiteNamePos(pos);
    try {
      localStorage.setItem(`sites_clone_hero_sitename_pos_${sId}`, JSON.stringify(pos));
    } catch {}
  };

  const resetHeroSiteNamePos = () => {
    setHeroSiteNamePos(null);
    try {
      localStorage.removeItem(`sites_clone_hero_sitename_pos_${sId}`);
    } catch {}
    showToast("Site name position reset to default flow");
  };

  const updateHeroSpotlightPos = (pos) => {
    setHeroSpotlightPos(pos);
    try {
      if (pos) {
        localStorage.setItem(`sites_clone_hero_spotlight_pos_${sId}`, JSON.stringify(pos));
      } else {
        localStorage.removeItem(`sites_clone_hero_spotlight_pos_${sId}`);
      }
    } catch {}
  };

  const resetHeroSpotlightPos = () => {
    setHeroSpotlightPos(null);
    try {
      localStorage.removeItem(`sites_clone_hero_spotlight_pos_${sId}`);
    } catch {}
    showToast("Spotlight card position reset to default flow");
  };

  // Multi-page navigation. Pages are persisted to localStorage (same pattern as
  // the rest of the editor's data) so a fresh page/file always has the content.
  const [pages, setPages] = useState(() => {
    try {
      const saved = localStorage.getItem(`sites_clone_pages_${sId}`);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length) return parsed;
      }
    } catch {}
    return buildDefaultPages(initialBlocks, initialSiteName, initialPageTitle);
  });
  useEffect(() => {
    try {
      localStorage.setItem(`sites_clone_pages_${sId}`, JSON.stringify(pages));
    } catch {}
  }, [pages, sId]);

  // Whether this site is locked to a single page or allowed to have many.
  // null = not decided yet (user will be asked the first time they try to add a page).
  const [siteMode, setSiteMode] = useState(() => {
    try {
      const saved = localStorage.getItem(`sites_clone_mode_${sId}`);
      if (saved === "single" || saved === "multi") return saved;
    } catch {}
    return pages.length > 1 ? "multi" : null;
  });
  useEffect(() => {
    try {
      if (siteMode) localStorage.setItem(`sites_clone_mode_${sId}`, siteMode);
    } catch {}
  }, [siteMode, sId]);

  const [currentPageId, setCurrentPageId] = useState(() => {
    try {
      const hash = window.location.hash.replace("#", "");
      if (hash) {
        const matched = pages.find((p) => getPageSlug(p, pages) === hash);
        if (matched) return matched.id;
      }
    } catch {}
    return pages[0].id;
  });
  const currentPageIndex = Math.max(0, pages.findIndex((p) => p.id === currentPageId));
  const currentPage = pages[currentPageIndex] || pages[0];
  const blocks = currentPage.blocks;

  // Single-page mode: every page's content stacks in one continuous scroll
  // instead of swapping out when you click a nav link. The page you're
  // actively editing (currentPage) keeps full drag/edit controls; the other
  // pages render read-only so their content still shows in the right order.
  const isSinglePageSite = siteMode === "single";
  const pagesBeforeCurrent = isSinglePageSite ? pages.slice(0, currentPageIndex) : [];
  const pagesAfterCurrent = isSinglePageSite ? pages.slice(currentPageIndex + 1) : [];
  const pageSectionAnchorId = (page) => `page-section-${getPageSlug(page, pages)}`;

  // The Hero headline is PER PAGE (not a single shared value) — this is what
  // makes navigating to About/Services/etc. actually look and feel like a
  // different page, instead of the exact same Hero sitting above whatever
  // blocks happen to be loaded underneath it. Falls back to the page's own
  // name so pages created before this field existed still show something
  // sensible instead of a blank headline.
  const pageTitle = currentPage.pageTitle ?? currentPage.name ?? initialPageTitle;
  const setPageTitle = (valueOrUpdater) => {
    setPages((ps) =>
      ps.map((p) => {
        if (p.id !== currentPageId) return p;
        const prevTitle = p.pageTitle ?? p.name;
        const nextTitle = typeof valueOrUpdater === "function" ? valueOrUpdater(prevTitle) : valueOrUpdater;
        return { ...p, pageTitle: nextTitle };
      })
    );
  };

  // Builds the data package renderStaticPage() needs to generate any page of
  // the site as a standalone HTML document (kept only for a possible future
  // "export/download site" feature — not used for in-app navigation).
  const buildSitePayload = () => ({
    siteName,
    heroImage,
    heroColor,
    heroData,
    showHero,
    themeTextColor,
    siteBgColor,
    pages: pages.map((p) => ({ id: p.id, name: p.name, slug: getPageSlug(p, pages), blocks: p.blocks })),
  });

  // Kept for a possible future "download/export site" feature. Not called by
  // goToPage/enterPreview any more — navigation stays inside this same file/tab.
  const openPageAsSeparateFile = (slug) => {
    const html = renderStaticPage(buildSitePayload(), slug);
    const win = window.open("", "_blank");
    if (!win) {
      showToast("Your browser blocked the new tab — please allow pop-ups to preview pages.");
      return;
    }
    win.document.open();
    win.document.write(html);
    win.document.close();
  };

  // Navigating between pages (Home/About/Services/etc.) always happens inside
  // this same running app — no new tabs, no separate documents/files.
  // Clicking any page link, whether it's in the header nav or the
  // browser-mockup tab bar at the top of the canvas, swaps which page's
  // blocks are shown AND updates the address bar (e.g. "#about"), so each
  // page feels like a real, distinct page — shareable, bookmarkable, and
  // navigable with the browser's Back/Forward buttons — while staying in
  // this same file/tab/component the whole time.
  const goToPage = (pageId) => {
    const page = pages.find((p) => p.id === pageId);
    if (!page) return;
    if (isSinglePageSite) {
      // Single page site: don't swap content out — scroll to that page's
      // section in place, right where it already sits in the stacked layout.
      setCurrentPageId(pageId);
      try {
        const el = document.getElementById(pageSectionAnchorId(page));
        el?.scrollIntoView({ behavior: "smooth", block: "start" });
      } catch {}
      return;
    }
    setCurrentPageId(pageId);
    try {
      const slug = getPageSlug(page, pages);
      const newUrl = `${window.location.pathname}${window.location.search}#${slug}`;
      window.history.pushState({ pageId }, "", newUrl);
    } catch {}
  };

  // Support the browser's Back/Forward buttons so they move between pages
  // the same way real multi-page navigation would.
  useEffect(() => {
    const onPopState = () => {
      try {
        const hash = window.location.hash.replace("#", "");
        const matched = pages.find((p) => getPageSlug(p, pages) === hash);
        if (matched) setCurrentPageId(matched.id);
        else if (!hash) setCurrentPageId(pages[0].id);
      } catch {}
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, [pages]);

  // Preview mode just hides the editing chrome (side panel, drag handles,
  // block toolbars) and renders the current page the way a visitor would
  // see it — still the same file, same tab, same component.
  const enterPreview = () => {
    setPreviewMode(true);
  };
  const exitPreview = () => {
    setPreviewMode(false);
  };

  // Whenever the visitor/editor switches pages (e.g. clicking a header nav link
  // like "Home" or "Services"), jump the content area back to the top so the
  // page change is immediately visible instead of landing mid-scroll.
  useEffect(() => {
    if (isSinglePageSite) return; // goToPage already smooth-scrolls to the right section
    if (siteContentScrollRef.current) {
      if (typeof siteContentScrollRef.current.scrollTo === "function") {
        siteContentScrollRef.current.scrollTo({ top: 0, behavior: "smooth" });
      } else {
        siteContentScrollRef.current.scrollTop = 0;
      }
    }
  }, [currentPageId]);

  const setBlocks = (updaterOrValue) => {
    setPages((ps) =>
      ps.map((p) =>
        p.id === currentPageId
          ? { ...p, blocks: typeof updaterOrValue === "function" ? updaterOrValue(p.blocks) : updaterOrValue }
          : p
      )
    );
  };

  // Remove existing stickers when theme changes (keeps custom uploaded logo-sticker)
  const clearThemeStickers = () => {
    if (stickerTimersRef.current && stickerTimersRef.current.length > 0) {
      stickerTimersRef.current.forEach((t) => clearTimeout(t));
      stickerTimersRef.current = [];
    }
    setBlocks((prev) =>
      prev.filter(
        (b) =>
          (b.type !== "sticker" && b.type !== "icon") ||
          b.subType === "logo-sticker"
      )
    );
    setSelectedElementId(null);
  };

  const handleApplyFestivalTheme = (fest) => {
    // 1. Remove previous stickers when the theme changes!
    clearThemeStickers();

    const prevHero = { ...heroData };
    const prevHeader = { ...headerData };
    const prevSiteBg = siteBgColor;
    const prevFont = themeFont;
    const prevTextColor = themeTextColor;

    updateHeroData({
      theme: "custom",
      customBgGradient: fest.siteTheme.heroBg,
      textColor: fest.siteTheme.heroTextColor,
      subtitleColor: fest.siteTheme.heroSubtitleColor,
      badgeText: fest.siteTheme.badgeText,
      badgeTextColor: fest.siteTheme.badgeTextColor,
      badgeBg: fest.siteTheme.badgeBg,
      badgeBorder: fest.siteTheme.badgeBorder,
      primaryBtnText: fest.siteTheme.primaryBtnText,
      primaryBtnClass: fest.siteTheme.primaryBtnClass,
      secondaryBtnClass: fest.siteTheme.secondaryBtnClass,
      showBadge: true,
      showSubtitle: true,
      showPrimaryBtn: true,
    });

    updateHeaderData({
      theme: fest.siteTheme.headerTheme || "custom",
      customBgColor: fest.siteTheme.headerBg,
      customTextColor: fest.siteTheme.headerText,
      textColor: fest.siteTheme.headerText,
      ctaCustomBg: fest.siteTheme.headerCtaBg,
      ctaCustomColor: fest.siteTheme.headerCtaText,
      showLogo: true,
    });

    updateSiteBgColor(fest.siteTheme.siteBgColor);
    updateThemeTextColor(fest.siteTheme.siteTextColor || fest.siteTheme.heroTextColor || "#ffffff");

    // Automatically place default festive stickers onto page canvas
    if (fest.id === "eid") {
      // 1. Eid Crescent Moon sticker on upper-left of Hero
      insertSticker({
        id: "sticker-eid-moon-auto",
        name: "Eid Crescent Moon & Lantern",
        subType: "sticker-eid-moon",
        category: "festive",
        size: "lg",
      }, {
        size: "lg",
        lockMode: "page",
        position: { x: 55, y: 150 },
        tilt: -5,
      });

      // 2. Eid Grand Mosque sticker on upper-right of Hero
      const timerId = setTimeout(() => {
        insertSticker({
          id: "sticker-eid-mosque-auto",
          name: "Eid Grand Mosque & Minarets",
          subType: "sticker-eid-mosque",
          category: "festive",
          size: "lg",
        }, {
          size: "lg",
          lockMode: "page",
          position: { x: 560, y: 150 },
          tilt: 4,
        });
      }, 100);
      stickerTimersRef.current.push(timerId);
    } else if (fest.id === "christmas") {
      // Iceman sticker on the right of Hero
      insertSticker({
        id: "sticker-iceman",
        name: "Frosty Iceman",
        subType: "sticker-iceman",
        category: "festive",
        size: "lg",
      }, {
        size: "lg",
        lockMode: "page",
        position: { x: 580, y: 150 },
        tilt: 2,
      });

      // Snow flurry sticker on the left
      const timerId = setTimeout(() => {
        insertSticker({
          id: "sticker-snowfall",
          name: "Snow Flurry",
          subType: "sticker-snowfall",
          category: "festive",
          size: "md",
        }, {
          size: "md",
          lockMode: "page",
          position: { x: 45, y: 180 },
          tilt: -5,
        });
      }, 100);
      stickerTimersRef.current.push(timerId);
    } else if (fest.id === "diwali") {
      // 3 Diwali Crackers stickers placed randomly across the page canvas
      const crackerPositions = [
        { x: Math.floor(50 + Math.random() * 90), y: Math.floor(130 + Math.random() * 70), tilt: -8 },
        { x: Math.floor(520 + Math.random() * 100), y: Math.floor(160 + Math.random() * 90), tilt: 6 },
        { x: Math.floor(250 + Math.random() * 150), y: Math.floor(320 + Math.random() * 80), tilt: -3 }
      ];

      crackerPositions.forEach((cPos, idx) => {
        const timerId = setTimeout(() => {
          insertSticker({
            id: `sticker-diwali-crackers-${idx + 1}`,
            name: `Diwali Crackers #${idx + 1}`,
            subType: "sticker-diwali-crackers",
            category: "festive",
            size: idx === 1 ? "lg" : "md",
          }, {
            size: idx === 1 ? "lg" : "md",
            lockMode: "page",
            position: { x: cPos.x, y: cPos.y },
            tilt: cPos.tilt,
          });
        }, idx * 100);
        stickerTimersRef.current.push(timerId);
      });
    }

    showToast(`🎉 ${fest.name} theme applied across your entire site!`, () => {
      clearThemeStickers();
      updateHeroData(prevHero);
      updateHeaderData(prevHeader);
      updateSiteBgColor(prevSiteBg);
      updateThemeFont(prevFont);
      updateThemeTextColor(prevTextColor);
      showToast("Reverted to previous theme");
    });
  };

  const createNewPage = async () => {
    const name = await requestPrompt("New page name", "New page");
    if (!name || !name.trim()) return;
    const id = Date.now();
    setPages((ps) => [...ps, { id, name: name.trim(), pageTitle: name.trim(), blocks: [] }]);
    setCurrentPageId(id);
    try {
      const slug = slugifyPageName(name.trim());
      const newUrl = `${window.location.pathname}${window.location.search}#${slug}`;
      window.history.pushState({ pageId: id }, "", newUrl);
    } catch {}
    showToast(`Page "${name.trim()}" created`);
  };

  const addPage = () => {
    if (siteMode === "single") {
      showToast("This site is set to a single page — switch to \"Multiple pages\" above to add more.");
      return;
    }
    if (siteMode !== "multi") setSiteMode("multi");
    createNewPage();
  };

  // Switches between a locked single-page site and a full multi-page site.
  // Going single no longer deletes anything — About/Services/etc. stay as
  // sections that stack in one scroll, with nav links scrolling to them
  // instead of navigating away. It just turns off Add/Delete page.
  const setSiteModeChoice = (mode) => {
    if (mode === siteMode) return;
    setSiteMode(mode);
    showToast(
      mode === "single"
        ? "Site set to a single page — other pages now show as sections you scroll to"
        : "Site set to multiple pages"
    );
  };

  const renamePage = async (id) => {
    const page = pages.find((p) => p.id === id);
    const name = await requestPrompt("Rename page", page.name);
    if (!name || !name.trim()) return;
    setPages((ps) => ps.map((p) => (p.id === id ? { ...p, name: name.trim() } : p)));
    showToast(`Page renamed to "${name.trim()}"`);
  };

  const removePage = (id) => {
    if (siteMode === "single") {
      showToast("This site is set to a single page — switch to \"Multiple pages\" to delete sections.");
      return;
    }
    if (pages.length <= 1) {
      showToast("Cannot delete the only page");
      return;
    }
    const pageToDelete = pages.find((p) => p.id === id);
    const remaining = pages.filter((p) => p.id !== id);
    setPages(remaining);
    if (currentPageId === id) setCurrentPageId(remaining[0].id);
    showToast(`Page "${pageToDelete?.name || ""}" deleted`);
  };

  const historyRef = useRef([]);
  const redoRef = useRef([]);

  // Shared file picker
  const fileInputRef = useRef(null);
  const fileCallbackRef = useRef(null);

  // accept defaults to images; pass "video/*" to browse for background videos instead
  const openFileBrowser = (callback, accept = "image/*") => {
    fileCallbackRef.current = callback;
    if (fileInputRef.current) {
      fileInputRef.current.accept = accept;
      fileInputRef.current.value = "";
      fileInputRef.current.click();
    }
  };

  const MAX_VIDEO_SIZE_MB = 15;

  const handleFileChange = (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    if (file.type.startsWith("video/") && file.size > MAX_VIDEO_SIZE_MB * 1024 * 1024) {
      showToast(`Video is too large (max ${MAX_VIDEO_SIZE_MB}MB). Please choose a shorter/smaller clip.`);
      fileCallbackRef.current = null;
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (fileCallbackRef.current) fileCallbackRef.current(reader.result);
      fileCallbackRef.current = null;
    };
    reader.readAsDataURL(file);
  };

  const [tab, setTab] = useState("insert");
  const [isEditDrawerOpen, setIsEditDrawerOpen] = useState(false);
  const [blocksOpen, setBlocksOpen] = useState(true);
  const [previewMode, setPreviewMode] = useState(false);

  const [deviceMode, setDeviceMode] = useState("desktop"); // "desktop" | "tablet" | "mobile"
  const [modal, setModal] = useState(null); // null | "share" | "settings" | "history"

  // In-app replacement for window.prompt(): resolves the promise handed out
  // by requestPrompt() with the typed value (OK) or null (Cancel/close).
  const [promptState, setPromptState] = useState(null); // { message, resolve } | null
  const [promptValue, setPromptValue] = useState("");
  const requestPrompt = useCallback((message, defaultValue = "") => {
    return new Promise((resolve) => {
      setPromptState({ message, resolve });
      setPromptValue(defaultValue ?? "");
    });
  }, []);
  const resolvePrompt = (value) => {
    promptState?.resolve(value);
    setPromptState(null);
  };
  const [toast, setToast] = useState(null); // { message: string, onUndo?: () => void } | null
  const [published, setPublished] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [collaborators, setCollaborators] = useState([]); // [{ email, role: "Editor" | "Viewer" }]
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState("Editor");
  const [visibility, setVisibility] = useState("Restricted");
  const [linkAccessRole, setLinkAccessRole] = useState("Viewer");
  const [moreOpen, setMoreOpen] = useState(false);
const [appsOpen, setAppsOpen] = useState(false);
const [iconsModalOpen, setIconsModalOpen] = useState(false);
  const [selectedStickerCat, setSelectedStickerCat] = useState("stickers");
  const [modalSearchQuery, setModalSearchQuery] = useState("");
  const [modalActiveItem, setModalActiveItem] = useState(() => STICKERS_AND_ICONS_DATA[0]);
  const [activeSectionBgBlock, setActiveSectionBgBlock] = useState(null);

  const showToast = useCallback((message, onUndo = null) => {
    setToast({ message, onUndo });
    window.clearTimeout(_editorToastTimer);
    _editorToastTimer = window.setTimeout(() => setToast(null), 3500);
  }, []);  // stable — only created once

  const pushBlock = (block) => {
    historyRef.current.push(blocks);
    redoRef.current = [];
    setBlocks((b) => [...b, block]);
    showToast("Block added");
  };

  const removeBlock = (id) => {
    const targetBlock = blocks.find((b) => b.id === id);
    const targetIndex = blocks.findIndex((b) => b.id === id);
    historyRef.current.push(blocks);
    redoRef.current = [];
    setBlocks((b) => b.filter((blk) => blk.id !== id));
    showToast("Block deleted", () => {
      if (targetBlock) {
        setBlocks((b) => {
          const arr = [...b];
          arr.splice(targetIndex, 0, targetBlock);
          return arr;
        });
      }
    });
  };

  const updateBlock = (id, updater) => {
    setBlocks((b) => b.map((blk) => (blk.id === id ? { ...blk, ...updater(blk) } : blk)));
  };

  // Drag-and-drop reordering with visual drop indicators.
  // dragIndexRef is a ref (not state) so event handlers always read the
  // current value — drag events fire between React renders and would
  // otherwise see a stale null from the previous render cycle.
  const dragIndexRef = useRef(null);
  const [dragIndex, setDragIndex] = useState(null); // mirror for visual opacity
  const [dropTarget, setDropTarget] = useState(null); // { index: number, position: 'before' | 'after' } | null

  const reorderBlocks = (from, to) => {
    if (from === to || from == null || to == null) return;
    historyRef.current.push(blocks);
    redoRef.current = [];
    setBlocks((b) => {
      const arr = [...b];
      const [moved] = arr.splice(from, 1);
      arr.splice(to, 0, moved);
      return arr;
    });
  };

  const handleDragStart = (e, index) => {
    if (previewMode) return;
    dragIndexRef.current = index;
    setDragIndex(index);
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/plain", `${index}`);
  };

  const handleDragOver = (e, index) => {
    if (previewMode || dragIndexRef.current === null) return;
    e.preventDefault();
    e.stopPropagation();
    e.dataTransfer.dropEffect = "move";

    const rect = e.currentTarget.getBoundingClientRect();
    const relY = e.clientY - rect.top;
    const position = relY < rect.height / 2 ? "before" : "after";

    setDropTarget((prev) => {
      if (prev && prev.index === index && prev.position === position) return prev;
      return { index, position };
    });
  };

  const handleDrop = (e, index) => {
    if (previewMode) return;
    e.preventDefault();
    e.stopPropagation();

    const fromIndex = dragIndexRef.current;
    const dt = dropTarget; // capture before clearing

    dragIndexRef.current = null;
    setDragIndex(null);
    setDropTarget(null);

    if (fromIndex === null || dt === null) return;

    // Compute the true destination index.
    // When we splice `fromIndex` out, indices shift — account for that.
    let toIndex = dt.index;
    if (dt.position === "after") toIndex += 1;

    // If dragging downward, removing the source shifts later items up by 1.
    if (fromIndex < toIndex) toIndex -= 1;

    if (fromIndex !== toIndex && toIndex >= 0 && toIndex < blocks.length) {
      reorderBlocks(fromIndex, toIndex);
      showToast("Block moved");
    }
  };

  const handleDragEnd = () => {
    dragIndexRef.current = null;
    setDragIndex(null);
    setDropTarget(null);
  };

  const moveBlockUp = (index) => {
    if (index <= 0) return;
    reorderBlocks(index, index - 1);
    showToast("Moved up");
  };

  const moveBlockDown = (index) => {
    if (index >= blocks.length - 1) return;
    reorderBlocks(index, index + 1);
    showToast("Moved down");
  };

  const duplicateBlock = (index) => {
    const block = blocks[index];
    let uid = Date.now();
    const nextId = () => uid++;
    const cloned = { ...block, id: nextId() };
    if (cloned.items) cloned.items = cloned.items.map((it) => ({ ...it, id: nextId() }));
    if (cloned.rows) cloned.rows = cloned.rows.map((r) => ({ ...r }));
    if (cloned.images) cloned.images = [...cloned.images];

    historyRef.current.push(blocks);
    redoRef.current = [];
    setBlocks((b) => {
      const arr = [...b];
      arr.splice(index + 1, 0, cloned);
      return arr;
    });
    showToast("Block duplicated");
  };

  const undo = () => {
    if (historyRef.current.length === 0) {
      showToast("Nothing to undo");
      return;
    }
    const prev = historyRef.current.pop();
    redoRef.current.push(blocks);
    setBlocks(prev);
    showToast("Action undone");
  };

  const redo = () => {
    if (redoRef.current.length === 0) {
      showToast("Nothing to redo");
      return;
    }
    const next = redoRef.current.pop();
    historyRef.current.push(blocks);
    setBlocks(next);
    showToast("Action redone");
  };

  const insertForm = (presetType = "contact") => {
    const preset = FORM_PRESETS.find((p) => p.id === presetType) || FORM_PRESETS[0];
    pushBlock({
      id: Date.now(),
      type: "form",
      title: preset.title,
      description: preset.description,
      submitText: preset.submitText,
      buttonColor: preset.buttonColor,
      fields: preset.fields,
    });
  };

  const insertText = () => pushBlock({ id: Date.now(), type: "text", content: "New text block — click to edit", align: "left" });
  const insertImage = () => {
    openFileBrowser((dataUrl) => {
      pushBlock({ id: Date.now(), type: "image", src: dataUrl });
    });
  };
  const insertVideo = () => {
    openFileBrowser((dataUrl) => {
      pushBlock({ id: Date.now(), type: "video", src: dataUrl });
    }, "video/*");
  };
  const insertEmbed = async () => {
    const url = await requestPrompt("Paste a URL to embed (YouTube, Google Maps, etc.)");
    if (!url || !url.trim()) return;
    pushBlock({ id: Date.now(), type: "embed", url: url.trim() });
  };
  const insertDrive = async () => {
    const url = await requestPrompt("Paste a Google Drive file link");
    if (!url || !url.trim()) return;
    const name = (await requestPrompt("File name to display", "Drive file")) || "Drive file";
    pushBlock({ id: Date.now(), type: "drive", url: url.trim(), name: name.trim() });
  };
  const insertLayout = (variant) => {
    const defaults = LAYOUT_DEFAULTS[variant] || {};
    pushBlock({
      id: Date.now(),
      type: "layout",
      variant,
      images: defaults.images ? [...defaults.images] : [],
      texts: defaults.texts ? defaults.texts.map((t) => ({ ...t })) : [],
    });
  };
  const insertMenu = () => {
    const uid = Date.now();
    const meta = getSiteSpecificMenuMeta(siteName, pageTitle);
    pushBlock({
      id: uid,
      type: "menu",
      title: meta.title,
      itemLabel: meta.itemLabel,
      items: [{ id: uid + 1, name: meta.defaultName, desc: meta.defaultDesc, price: meta.defaultPrice }],
    });
  };
  const insertHours = () =>
    pushBlock({ id: Date.now(), type: "hours", rows: [{ day: "Monday – Friday", time: "9:00 AM – 9:00 PM" }] });
  const insertReservation = () => pushBlock({ id: Date.now(), type: "reservation" });
  const insertGallery = () => pushBlock({ id: Date.now(), type: "gallery", count: 3 });

  const insertSticker = (preset, overrides = {}) => {
    const newId = Date.now();
    const fallbackLogo = headerData?.logo || (typeof festivalTheme !== "undefined" ? festivalTheme?.logoUrl : null) || SAMPLE_BRAND_LOGOS[0]?.src || SAMPLE_BRAND_LOGOS[0]?.svg;
    const resolvedLogo = overrides.logoSrc || preset.logoSrc || (preset.subType === "logo-sticker" ? fallbackLogo : undefined);
    
    // Position relative to current content viewport scroll so it appears directly where the user is looking
    const isScreenLocked = overrides.lockMode === "screen";
    const currentScrollY = isScreenLocked ? 0 : (siteContentScrollRef.current?.scrollTop || 0);
    const defaultY = overrides.position?.y !== undefined ? overrides.position.y : (180 + currentScrollY);
    const defaultX = overrides.position?.x !== undefined ? overrides.position.x : 380;

    pushBlock({
      id: newId,
      type: "sticker",
      subType: preset.subType,
      name: preset.name,
      src: overrides.src || preset.src,
      fill: overrides.fill || preset.fill,
      accent: overrides.accent || preset.accent,
      peelColor: overrides.peelColor || preset.peelColor,
      companyName: overrides.companyName || preset.companyName || (preset.subType === "logo-sticker" ? (headerData?.siteTitle || "BRAND LOGO") : "COMPANY NAME"),
      slogan: overrides.slogan || preset.slogan || "YOUR SLOGAN GOES HERE",
      estYear: overrides.estYear || preset.estYear || "EST. 2026",
      subText: overrides.subText || preset.subText || (preset.subType === "logo-sticker" ? "OFFICIAL LOGO" : "WWW.YOURWEBSITE.COM"),
      logoSrc: resolvedLogo,
      size: overrides.size || preset.size || (preset.subType === "logo-sticker" ? "lg" : "md"),
      align: "center",
      tilt: overrides.tilt !== undefined ? overrides.tilt : (preset.subType === "logo-sticker" ? 0 : -3),
      mode: "floating", // Canva-style floating placement anywhere!
      lockMode: overrides.lockMode || "page", // "page" (anchored to page section, scrolls with content) or "screen" (pinned to screen viewport)
      isLocked: overrides.isLocked || false, // true = freeze coordinates
      position: { x: defaultX, y: defaultY },
      zIndex: overrides.zIndex || (preset.subType === "logo-sticker" ? 50 : 35),
    });
    setSelectedElementId(`sticker-${newId}`);
    showToast(`Added ${preset.name} — Anchored to page content!`);
  };

  const insertLogoSticker = (customLogoUrl = null) => {
    const fallbackLogo = headerData?.logo || (typeof festivalTheme !== "undefined" ? festivalTheme?.logoUrl : null) || SAMPLE_BRAND_LOGOS[0]?.src || SAMPLE_BRAND_LOGOS[0]?.svg;
    const defaultLogo = customLogoUrl || fallbackLogo;
    const currentScrollY = siteContentScrollRef.current?.scrollTop || 0;
    insertSticker({
      id: "sticker-brand-logo-custom",
      name: "Brand Logo (Floating)",
      subType: "logo-sticker",
      category: "logos",
      companyName: headerData?.siteTitle || "BRAND LOGO",
      subText: "OFFICIAL LOGO",
      fill: "#ffffff",
      accent: "#2563eb",
      stroke: "#cbd5e1",
      logoSrc: defaultLogo,
    }, {
      logoSrc: defaultLogo,
      size: "lg",
      lockMode: "page",
      position: { x: 260, y: 180 + currentScrollY },
      zIndex: 50,
      tilt: 0,
    });
  };

  const insertCollapsible = () =>
    pushBlock({ id: Date.now(), type: "collapsible", title: "Section title", content: "Add details here.", expanded: true });
  const insertToc = () => pushBlock({ id: Date.now(), type: "toc" });
  const insertCarousel = () => pushBlock({ id: Date.now(), type: "carousel", images: [null, null, null], index: 0 });
  const insertButton = () => pushBlock({ id: Date.now(), type: "button", label: "Button", url: "" });
  const insertDivider = () => pushBlock({ id: Date.now(), type: "divider" });
  const insertSpacer = () => pushBlock({ id: Date.now(), type: "spacer", height: 56 });
  const insertSocial = () =>
    pushBlock({
      id: Date.now(), type: "social",
      links: [{ platform: "instagram", url: "" }, { platform: "facebook", url: "" }, { platform: "twitter", url: "" }],
    });
  const insertPlaceholder = () => pushBlock({ id: Date.now(), type: "placeholder" });
  const insertYoutube = async () => {
    const url = await requestPrompt("Paste a YouTube video URL");
    if (!url || !url.trim()) return;
    pushBlock({ id: Date.now(), type: "youtube", url: url.trim() });
  };
  const insertCalendar = async () => {
    const url = await requestPrompt("Paste a Google Calendar link");
    if (!url || !url.trim()) return;
    const name = (await requestPrompt("Calendar name to display", "Restaurant hours calendar")) || "Calendar";
    pushBlock({ id: Date.now(), type: "calendar", url: url.trim(), name: name.trim() });
  };

  const copyLink = async () => {
    const url = `https://sites.google.com/view/${slugify(siteName)}`;
    try {
      await navigator.clipboard.writeText(url);
      showToast("Link copied to clipboard");
    } catch {
      showToast(url);
    }
    setMoreOpen(false);
  };

  const handlePublish = () => {
    setPublishError("");
    setPublishModalOpen(true);
  };

  const confirmPublish = (e) => {
    e?.preventDefault();
    const cleanSubdomain = slugify((subdomain || "").trim());
    if (!cleanSubdomain) {
      setPublishError("A subdomain is required to publish your site.");
      return;
    }
    setSubdomain(cleanSubdomain);
    try {
      localStorage.setItem(`sites_clone_subdomain_${sId}`, cleanSubdomain);
    } catch {}
    if (customDomain) {
      try {
        localStorage.setItem(`sites_clone_custom_domain_${sId}`, customDomain);
      } catch {}
    }
    setPublished(true);
    setPublishModalOpen(false);
    const liveUrl = customDomain || `${cleanSubdomain}.sitesapp.io`;
    showToast(`Published! Live at ${liveUrl}`);
  };

  const sendInvite = () => {
    if (!inviteEmail.trim()) return;
    setCollaborators((c) => [...c, { email: inviteEmail.trim(), role: inviteRole }]);
    setInviteEmail("");
    showToast(`Invited as ${inviteRole}`);
  };

  // Auto-sync working site back to recent sites in localStorage
  const syncWorkingSiteToRecent = useCallback(() => {
    try {
      const saved = localStorage.getItem("sites_clone_recent_sites");
      let list = saved ? JSON.parse(saved) : [];
      if (!Array.isArray(list)) list = [];
      const currentId = currentSiteIdRef.current;
      const existingIdx = list.findIndex((s) => s.id === currentId);
      const siteObj = {
        id: currentId,
        title: siteName || initialSiteName || "Untitled site",
        opened: "Edited just now",
        thumb: "blank",
        pageTitle: pageTitle || "",
        heroColor: heroColor || "#2f3b40",
        heroImage: heroImage || null,
        // Background video is intentionally left out of the lightweight "recent sites"
        // snapshot — as a base64 data URL it can easily blow past localStorage's quota.
        blocks: blocks || [],
      };
      if (existingIdx >= 0) {
        list[existingIdx] = { ...list[existingIdx], ...siteObj };
      } else {
        list.unshift(siteObj);
      }
      localStorage.setItem("sites_clone_recent_sites", JSON.stringify(list));
    } catch (e) {
      console.error("Failed to save site to recent:", e);
    }
  }, [siteName, initialSiteName, pageTitle, heroColor, heroImage, blocks]);

  useEffect(() => {
    syncWorkingSiteToRecent();
  }, [syncWorkingSiteToRecent]);

  const handleBack = () => {
    syncWorkingSiteToRecent();
    if (onBack) onBack();
  };

  return (
    <PromptContext.Provider value={requestPrompt}>
    <div className="w-full h-screen flex flex-col bg-white font-sans text-gray-900 overflow-hidden select-none sm:select-auto">
      {/* Hidden native file picker shared by every "browse for an image" action */}
      <input ref={fileInputRef} type="file" accept="image/*" onChange={handleFileChange} className="hidden" />

      {/* Top bar */}
      <div className="h-14 sm:h-16 flex items-center px-2 sm:px-4 gap-1.5 sm:gap-3 border-b border-slate-200/90 shrink-0 bg-white/95 backdrop-blur-md z-30 shadow-[0_1px_2px_rgba(0,0,0,0.02)]">
        <button onClick={handleBack} title="Back to Marqwon Sites" className="shrink-0 transition-transform active:scale-95 group flex items-center gap-2">
          <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-gradient-to-br from-indigo-500 via-purple-600 to-indigo-700 flex items-center justify-center shadow-xs group-hover:shadow-md transition-all">
            <svg viewBox="0 0 24 24" className="w-4 h-4 sm:w-5 sm:h-5 text-white" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <rect width="18" height="18" x="3" y="3" rx="2" />
              <path d="M3 9h18" />
              <path d="M9 21V9" />
            </svg>
          </div>
        </button>
        <div className="flex items-center gap-1 min-w-0">
          <input
            value={siteName}
            onChange={(e) => setSiteName(e.target.value)}
            placeholder="Untitled site"
            className="text-xs sm:text-base font-semibold text-slate-800 outline-none bg-transparent hover:bg-slate-100/80 focus:bg-white focus:ring-2 focus:ring-slate-300 px-1.5 sm:px-2.5 py-1 rounded-lg border border-transparent hover:border-slate-200 transition-all w-24 xs:w-36 sm:w-56 truncate placeholder:text-slate-400"
          />
        </div>

        <div className="flex-1" />

        {/* Center: Device Viewport Switcher (hidden on mobile, available on desktop/tablet) */}
        <div className="hidden md:flex items-center bg-slate-100/90 p-1 rounded-xl border border-slate-200/70 gap-0.5 shadow-2xs">
          <button
            type="button"
            onClick={() => setDeviceMode("desktop")}
            className={`px-2.5 py-1 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-all ${
              deviceMode === "desktop"
                ? "bg-white text-slate-900 shadow-xs font-semibold"
                : "text-slate-500 hover:text-slate-900"
            }`}
            title="Desktop View"
          >
            <Monitor className="w-3.5 h-3.5" />
            <span className="hidden lg:inline">Desktop</span>
          </button>
          <button
            type="button"
            onClick={() => setDeviceMode("tablet")}
            className={`px-2.5 py-1 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-all ${
              deviceMode === "tablet"
                ? "bg-white text-slate-900 shadow-xs font-semibold"
                : "text-slate-500 hover:text-slate-900"
            }`}
            title="Tablet View"
          >
            <Tablet className="w-3.5 h-3.5" />
            <span className="hidden lg:inline">Tablet</span>
          </button>
          <button
            type="button"
            onClick={() => setDeviceMode("mobile")}
            className={`px-2.5 py-1 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-all ${
              deviceMode === "mobile"
                ? "bg-white text-slate-900 shadow-xs font-semibold"
                : "text-slate-500 hover:text-slate-900"
            }`}
            title="Mobile View"
          >
            <Smartphone className="w-3.5 h-3.5" />
            <span className="hidden lg:inline">Mobile</span>
          </button>
        </div>

        <div className="flex-1" />

        {!previewMode && (
          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            <div className="hidden xl:flex items-center gap-1.5 text-xs text-slate-500 bg-slate-100/90 px-2.5 py-1 rounded-full border border-slate-200/70 mr-1">
              <Cloud className="w-3.5 h-3.5 text-emerald-600" />
              <span className="font-medium">Saved</span>
            </div>
            
            <TopIconBtn title="Undo" onClick={undo}><Undo2 className="w-4 h-4" /></TopIconBtn>
            <TopIconBtn title="Redo" onClick={redo}><Redo2 className="w-4 h-4" /></TopIconBtn>

            {/* Desktop Direct Action Icons */}
            <div className="hidden lg:flex items-center gap-1">
              <TopIconBtn title="Preview" active={previewMode} onClick={() => setPreviewMode(true)}>
                <Eye className="w-4 h-4" />
              </TopIconBtn>
              <TopIconBtn title="Copy link" onClick={copyLink}><Link2 className="w-4 h-4" /></TopIconBtn>
              <TopIconBtn title="Share" onClick={() => setModal("share")}><UserPlus className="w-4 h-4" /></TopIconBtn>
              <TopIconBtn title="Settings" onClick={() => setModal("settings")}><Settings className="w-4 h-4" /></TopIconBtn>
            </div>

            {/* More menu (visible across all screen sizes, enriched for mobile) */}
            <div className="relative">
              <TopIconBtn
                title="More options"
                onClick={(e) => {
                  e.stopPropagation();
                  setMoreOpen((o) => !o);
                }}
              >
                <MoreVertical className="w-4 h-4" />
              </TopIconBtn>
              {moreOpen && (
                <div
                  onClick={(e) => e.stopPropagation()}
                  className="absolute right-0 top-11 w-56 bg-white rounded-xl shadow-xl border border-slate-200/90 py-1.5 z-50 animate-in fade-in zoom-in-95 duration-100"
                >
                  <div className="lg:hidden border-b border-slate-100 pb-1 mb-1">
                    <button
                      onClick={() => { setPreviewMode(true); setMoreOpen(false); }}
                      className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 text-left transition-colors"
                    >
                      <Eye className="w-4 h-4 text-slate-500" /> Preview site
                    </button>
                    <button
                      onClick={() => { copyLink(); setMoreOpen(false); }}
                      className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 text-left transition-colors"
                    >
                      <Link2 className="w-4 h-4 text-slate-500" /> Copy site link
                    </button>
                    <button
                      onClick={() => { setModal("share"); setMoreOpen(false); }}
                      className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 text-left transition-colors"
                    >
                      <UserPlus className="w-4 h-4 text-slate-500" /> Share with people
                    </button>
                    <button
                      onClick={() => { setAppsOpen(true); setMoreOpen(false); }}
                      className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 text-left transition-colors"
                    >
                      <Grid3x3 className="w-4 h-4 text-slate-500" /> Google Workspace
                    </button>
                  </div>

                  <button
                    onClick={() => { setModal("history"); setMoreOpen(false); }}
                    className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 text-left transition-colors"
                  >
                    <Clock className="w-4 h-4 text-slate-500" /> Version history
                  </button>
                  <button
                    onClick={() => { setModal("settings"); setMoreOpen(false); }}
                    className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 text-left transition-colors"
                  >
                    <FileCog className="w-4 h-4 text-slate-500" /> Page settings
                  </button>
                </div>
              )}
            </div>

            {/* Google Apps Launcher (3x3 grid) - Desktop only */}
            <div className="relative hidden lg:block">
              <TopIconBtn
                title="Google apps"
                active={appsOpen}
                onClick={(e) => {
                  e.stopPropagation();
                  setAppsOpen((o) => !o);
                }}
              >
                <Grid3x3 className="w-4 h-4" />
              </TopIconBtn>
              {appsOpen && (
                <div
                  onClick={(e) => e.stopPropagation()}
                  className="absolute right-0 top-11 w-80 bg-white rounded-2xl shadow-2xl border border-slate-200/90 p-4 z-50 animate-in fade-in slide-in-from-top-2 duration-150"
                >
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-3 px-1">
                    Google Workspace
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {GOOGLE_APPS.map((app) => (
                      <button
                        key={app.name}
                        onClick={() => {
                          setAppsOpen(false);
                          showToast(`Opening Google ${app.name}...`);
                        }}
                        className="flex flex-col items-center justify-center p-2.5 rounded-xl hover:bg-slate-100 transition-all group"
                      >
                        <span className="text-2xl mb-1 group-hover:scale-110 transition-transform">
                          {app.icon}
                        </span>
                        <span className="text-xs text-slate-700 group-hover:text-slate-900 font-medium">
                          {app.name}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Publish Button */}
            <button
              onClick={enterPreview}
              title="Preview"
              className="ml-1.5 px-4 sm:px-5 py-2 rounded-xl text-xs sm:text-sm font-semibold tracking-tight transition-all shadow-xs flex items-center gap-1.5 active:scale-95 bg-slate-900 hover:bg-slate-800 text-white shadow-slate-900/15"
            >
              <Eye className="w-4 h-4 text-emerald-400" />
              <span>Preview</span>
            </button>
            <button
              onClick={handlePublish}
              className={`px-2.5 sm:px-4 py-1.5 sm:py-2 rounded-xl text-xs sm:text-sm font-semibold tracking-tight transition-all shadow-xs flex items-center gap-1.5 active:scale-95 shrink-0 ${
                published
                  ? "bg-emerald-600 text-white shadow-emerald-600/20"
                  : "bg-slate-900 hover:bg-slate-800 text-white shadow-slate-900/15"
              }`}
            >
              {published ? <CheckCircle2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" /> : <Sparkles className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-300" />}
              <span className="hidden xs:inline">{published ? "Published" : "Publish"}</span>
            </button>
            <div className="relative ml-1">
              <button
                type="button"
                onClick={() => setAccountMenuOpen((v) => !v)}
                className="w-8 h-8 rounded-xl bg-gradient-to-tr from-slate-800 to-slate-700 text-white flex items-center justify-center text-xs font-semibold shrink-0 shadow-xs border border-slate-600 hover:ring-2 hover:ring-blue-300 transition-all"
                title="Account"
              >
                H
              </button>

              {accountMenuOpen && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setAccountMenuOpen(false)} />
                  <div className="absolute right-0 top-11 w-72 sm:w-80 bg-white rounded-3xl shadow-2xl border border-gray-100 p-4 z-50 animate-in fade-in slide-in-from-top-2 duration-150 text-slate-900">
                    <div className="flex flex-col items-center text-center pb-4 border-b border-gray-100">
                      <div className="w-16 h-16 rounded-full bg-gradient-to-tr from-slate-800 to-slate-700 text-white flex items-center justify-center text-2xl font-bold shadow-md mb-2">
                        H
                      </div>
                      <h3 className="font-semibold text-gray-900 text-base">Admin</h3>
                      <button
                        onClick={() => setAccountMenuOpen(false)}
                        className="mt-3 px-4 py-1.5 text-xs font-medium text-blue-700 border border-gray-300 rounded-full hover:bg-blue-50 transition-colors"
                      >
                        Manage your Account
                      </button>
                    </div>

                    <div className="py-2 space-y-1">
                      <button
                        onClick={() => setAccountMenuOpen(false)}
                        className="w-full flex items-center gap-3 px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded-xl transition-colors text-left"
                      >
                        <ShieldCheck className="w-4 h-4 text-gray-500" />
                        <span>Permissions</span>
                      </button>
                      <button
                        onClick={() => setAccountMenuOpen(false)}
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
                </>
              )}
            </div>
          </div>
        )}

        {previewMode && (
          <div className="flex items-center gap-3">
            <button
              onClick={exitPreview}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-900 text-white text-xs sm:text-sm font-semibold hover:bg-slate-800 shadow-md transition-all active:scale-95"
            >
              <X className="w-4 h-4" /> Exit preview
            </button>
          </div>
        )}
      </div>

      {/* Body: canvas + right panel */}
      <div className="flex-1 flex overflow-hidden min-h-0">
        {/* Canvas */}
        <div
          onClick={(e) => {
            if (!e.target.closest("[data-dragbox]") && !e.target.closest("[data-hero-container]")) {
              setSelectedElementId(null);
            }
          }}
          className="flex-1 overflow-auto bg-[#0a0a0c] p-1.5 sm:p-6 transition-all min-h-0 flex justify-center"
        >
          <div
            id="site-canvas-container"
            ref={siteCanvasRef}
            data-site-canvas="true"
            data-device-mode={deviceMode}
            className={`relative mx-auto flex flex-col shadow-[0_20px_50px_rgba(0,0,0,0.5),0_1px_4px_rgba(255,255,255,0.05)] rounded-2xl overflow-hidden border border-slate-800/80 transition-all duration-300 ease-in-out h-full w-full ${
              deviceMode === "mobile"
                ? "max-w-[390px] min-h-[720px] my-1 sm:my-3 ring-4 sm:ring-8 ring-slate-900/5 rounded-2xl sm:rounded-3xl"
                : deviceMode === "tablet"
                ? "max-w-[768px] min-h-[640px] my-2 ring-4 ring-slate-900/5 rounded-2xl"
                : "max-w-5xl"
            }`}
            style={{
              background: siteBgColor,
              backgroundColor: siteBgColor?.startsWith("#") ? siteBgColor : undefined,
              fontFamily: activeFontObj.family,
              fontSize: deviceMode === "mobile" ? "13.5px" : (BODY_SIZE_PX[themeBodySize] || "16px"),
              fontWeight: themeFontWeight,
              fontStyle: themeFontStyle,
              color: themeTextColor,
            }}
          >
            <style>{`
              /* Global canvas text colour enforcement (excluding modals, popups, form cards & edit toolbars) */
              #site-canvas-container:not([data-modal="true"]):not([data-header-modal="true"]):not([data-hero-modal="true"]):not([data-form-card="true"]),
              #site-canvas-container h1:not([data-custom-color="true"]):not([data-custom-color="true"] *):not([data-modal="true"] *):not([data-header-modal="true"] *):not([data-hero-modal="true"] *):not([data-form-card="true"] *):not([data-form-chrome="true"] *),
              #site-canvas-container h2:not([data-custom-color="true"]):not([data-custom-color="true"] *):not([data-modal="true"] *):not([data-header-modal="true"] *):not([data-hero-modal="true"] *):not([data-form-card="true"] *):not([data-form-chrome="true"] *),
              #site-canvas-container h3:not([data-custom-color="true"]):not([data-custom-color="true"] *):not([data-modal="true"] *):not([data-header-modal="true"] *):not([data-hero-modal="true"] *):not([data-form-card="true"] *):not([data-form-chrome="true"] *),
              #site-canvas-container h4:not([data-custom-color="true"]):not([data-custom-color="true"] *):not([data-modal="true"] *):not([data-header-modal="true"] *):not([data-hero-modal="true"] *):not([data-form-card="true"] *):not([data-form-chrome="true"] *),
              #site-canvas-container h5:not([data-custom-color="true"]):not([data-custom-color="true"] *):not([data-modal="true"] *):not([data-header-modal="true"] *):not([data-hero-modal="true"] *):not([data-form-card="true"] *):not([data-form-chrome="true"] *),
              #site-canvas-container h6:not([data-custom-color="true"]):not([data-custom-color="true"] *):not([data-modal="true"] *):not([data-header-modal="true"] *):not([data-hero-modal="true"] *):not([data-form-card="true"] *):not([data-form-chrome="true"] *),
              #site-canvas-container p:not([data-custom-color="true"]):not([data-custom-color="true"] *):not([data-modal="true"] *):not([data-header-modal="true"] *):not([data-hero-modal="true"] *):not([data-form-card="true"] *):not([data-form-chrome="true"] *),
              #site-canvas-container [contenteditable="true"]:not([data-custom-color="true"]):not([data-custom-color="true"] *),
              #site-canvas-container [data-hero-title]:not([data-custom-color="true"]),
              #site-canvas-container [data-hero-subtitle]:not([data-custom-color="true"]),
              #site-canvas-container [data-sitename-text]:not(#editable-site-header *):not([data-custom-color="true"]),
              #site-canvas-container .text-black:not(#editable-site-header *):not([data-custom-color="true"]):not([data-custom-color="true"] *):not([data-modal="true"] *):not([data-header-modal="true"] *):not([data-hero-modal="true"] *):not([data-form-card="true"] *):not([data-form-chrome="true"] *),
              #site-canvas-container .text-slate-900:not(#editable-site-header *):not([data-custom-color="true"]):not([data-custom-color="true"] *):not([data-modal="true"] *):not([data-header-modal="true"] *):not([data-hero-modal="true"] *):not([data-header-chrome="true"] *):not([data-hero-chrome="true"] *):not([data-element-toolbar="true"] *):not([data-form-card="true"] *):not([data-form-chrome="true"] *),
              #site-canvas-container .text-slate-800:not(#editable-site-header *):not([data-custom-color="true"]):not([data-custom-color="true"] *):not([data-modal="true"] *):not([data-header-modal="true"] *):not([data-hero-modal="true"] *):not([data-header-chrome="true"] *):not([data-hero-chrome="true"] *):not([data-element-toolbar="true"] *):not([data-form-card="true"] *):not([data-form-chrome="true"] *),
              #site-canvas-container .text-slate-700:not(#editable-site-header *):not([data-custom-color="true"]):not([data-custom-color="true"] *):not([data-modal="true"] *):not([data-header-modal="true"] *):not([data-hero-modal="true"] *):not([data-header-chrome="true"] *):not([data-hero-chrome="true"] *):not([data-element-toolbar="true"] *):not([data-form-card="true"] *):not([data-form-chrome="true"] *),
              #site-canvas-container .text-gray-900:not(#editable-site-header *):not([data-custom-color="true"]):not([data-custom-color="true"] *):not([data-modal="true"] *):not([data-header-modal="true"] *):not([data-hero-modal="true"] *):not([data-header-chrome="true"] *):not([data-hero-chrome="true"] *):not([data-element-toolbar="true"] *):not([data-form-card="true"] *):not([data-form-chrome="true"] *),
              #site-canvas-container .text-gray-800:not(#editable-site-header *):not([data-custom-color="true"]):not([data-custom-color="true"] *):not([data-modal="true"] *):not([data-header-modal="true"] *):not([data-hero-modal="true"] *):not([data-header-chrome="true"] *):not([data-hero-chrome="true"] *):not([data-element-toolbar="true"] *):not([data-form-card="true"] *):not([data-form-chrome="true"] *),
              #site-canvas-container .text-amber-950:not(#editable-site-header *):not([data-custom-color="true"]):not([data-custom-color="true"] *):not([data-modal="true"] *):not([data-header-modal="true"] *):not([data-hero-modal="true"] *):not([data-form-card="true"] *):not([data-form-chrome="true"] *),
              #site-canvas-container .text-amber-900:not(#editable-site-header *):not([data-custom-color="true"]):not([data-custom-color="true"] *):not([data-modal="true"] *):not([data-header-modal="true"] *):not([data-hero-modal="true"] *):not([data-form-card="true"] *):not([data-form-chrome="true"] *) {
                color: ${themeTextColor} !important;
              }

              /* When an element has custom color chosen in the toolbar or header, its custom color wins */
              #site-canvas-container [data-custom-color="true"]:not([data-header-cta]):not([data-header-cta] *):not([data-header-chrome]):not([data-header-chrome] *):not([data-hero-chrome]):not([data-hero-chrome] *):not([data-modal="true"] *):not([data-form-card="true"] *),
              #site-canvas-container [data-custom-color="true"] *:not([data-header-cta]):not([data-header-cta] *):not([data-header-chrome]):not([data-header-chrome] *):not([data-hero-chrome]):not([data-hero-chrome] *):not([data-modal="true"] *):not([data-form-card="true"] *) {
                color: var(--custom-text-color) !important;
              }

              /* Form Chrome text & button styling */
              [data-form-chrome="true"] button {
                color: #334155 !important;
              }
              [data-form-chrome="true"] button:hover {
                color: #0f172a !important;
              }

              /* Header CTA Button & Hover Chrome Protection */
              #site-canvas-container [data-header-cta],
              #site-canvas-container [data-header-cta] * {
                color: ${headerData.ctaTextColor || "#ffffff"} !important;
              }

              ${((headerData.theme === "custom" && headerData.customTextColor) || headerData.textColor) ? `
              #site-canvas-container #editable-site-header:not([data-header-cta]):not([data-header-cta] *):not([data-header-chrome]):not([data-header-chrome] *):not([data-modal="true"]):not([data-modal="true"] *):not([data-header-modal="true"]):not([data-header-modal="true"] *),
              #site-canvas-container #editable-site-header *:not([data-header-cta]):not([data-header-cta] *):not([data-header-chrome]):not([data-header-chrome] *):not([data-modal="true"]):not([data-modal="true"] *):not([data-header-modal="true"]):not([data-header-modal="true"] *),
              #site-canvas-container #editable-site-header button:not([data-header-cta]):not([data-header-cta] *):not([data-header-chrome]):not([data-header-chrome] *):not([data-modal="true"]):not([data-modal="true"] *):not([data-header-modal="true"]):not([data-header-modal="true"] *),
              #site-canvas-container #editable-site-header input:not([data-header-cta]):not([data-header-cta] *):not([data-header-chrome]):not([data-header-chrome] *):not([data-modal="true"]):not([data-modal="true"] *):not([data-header-modal="true"]):not([data-header-modal="true"] *) {
                color: ${(headerData.theme === "custom" && headerData.customTextColor) ? headerData.customTextColor : (headerData.textColor || headerData.customTextColor)} !important;
                --custom-text-color: ${(headerData.theme === "custom" && headerData.customTextColor) ? headerData.customTextColor : (headerData.textColor || headerData.customTextColor)} !important;
              }
              ` : ""}

              /* ── 🛡️ MODALS, POPUPS & EDIT TOOLBARS HIGH-CONTRAST PROTECTION ── */
              [data-modal="true"],
              [data-modal="true"] *,
              [data-header-modal="true"],
              [data-header-modal="true"] *,
              [data-hero-modal="true"],
              [data-hero-modal="true"] *,
              [data-header-chrome="true"],
              [data-header-chrome="true"] *,
              [data-hero-chrome="true"],
              [data-hero-chrome="true"] *,
              [data-element-toolbar="true"],
              [data-element-toolbar="true"] * {
                --custom-text-color: initial !important;
              }

              /* Crisp dark text inside all modal surfaces */
              [data-modal="true"] h1, [data-modal="true"] h2, [data-modal="true"] h3, [data-modal="true"] h4,
              [data-header-modal="true"] h1, [data-header-modal="true"] h2, [data-header-modal="true"] h3, [data-header-modal="true"] h4,
              [data-hero-modal="true"] h1, [data-hero-modal="true"] h2, [data-hero-modal="true"] h3, [data-hero-modal="true"] h4,
              [data-modal="true"] .text-slate-900, [data-header-modal="true"] .text-slate-900, [data-hero-modal="true"] .text-slate-900,
              [data-modal="true"] .text-gray-900, [data-header-modal="true"] .text-gray-900, [data-hero-modal="true"] .text-gray-900,
              [data-modal="true"] .text-slate-800, [data-header-modal="true"] .text-slate-800, [data-hero-modal="true"] .text-slate-800,
              [data-modal="true"] .text-gray-800, [data-header-modal="true"] .text-gray-800, [data-hero-modal="true"] .text-gray-800,
              [data-modal="true"] .font-bold, [data-header-modal="true"] .font-bold, [data-hero-modal="true"] .font-bold,
              [data-modal="true"] .font-semibold, [data-header-modal="true"] .font-semibold, [data-hero-modal="true"] .font-semibold {
                color: #0f172a !important;
              }

              [data-modal="true"] p, [data-header-modal="true"] p, [data-hero-modal="true"] p,
              [data-modal="true"] label, [data-header-modal="true"] label, [data-hero-modal="true"] label {
                color: #334155 !important;
              }

              [data-modal="true"] .text-slate-500, [data-header-modal="true"] .text-slate-500, [data-hero-modal="true"] .text-slate-500,
              [data-modal="true"] .text-gray-500, [data-header-modal="true"] .text-gray-500, [data-hero-modal="true"] .text-gray-500,
              [data-modal="true"] .text-slate-400, [data-header-modal="true"] .text-slate-400, [data-hero-modal="true"] .text-slate-400,
              [data-modal="true"] .text-gray-400, [data-header-modal="true"] .text-gray-400, [data-hero-modal="true"] .text-gray-400 {
                color: #64748b !important;
              }

              [data-modal="true"] input:not([type="color"]):not([type="checkbox"]),
              [data-header-modal="true"] input:not([type="color"]):not([type="checkbox"]),
              [data-hero-modal="true"] input:not([type="color"]):not([type="checkbox"]),
              [data-modal="true"] textarea, [data-header-modal="true"] textarea, [data-hero-modal="true"] textarea {
                color: #0f172a !important;
                background-color: #ffffff !important;
              }

              /* High contrast for edit chromes and contextual toolbars */
              [data-header-chrome="true"] button,
              [data-hero-chrome="true"] button,
              [data-element-toolbar="true"] button {
                color: #334155 !important;
              }
              [data-header-chrome="true"] button:hover,
              [data-hero-chrome="true"] button:hover,
              [data-element-toolbar="true"] button:hover {
                color: #0f172a !important;
              }
              [data-header-chrome="true"] svg,
              [data-hero-chrome="true"] svg:not(.text-red-500):not(.text-blue-600),
              [data-element-toolbar="true"] svg:not(.text-blue-500) {
                stroke: currentColor !important;
              }

              /* Mobile View Mode: Auto-Scaling Typography */
              #site-canvas-container[data-device-mode="mobile"] [data-hero-title] {
                font-size: min(24px, 6.2vw) !important;
                line-height: 1.22 !important;
                word-break: normal !important;
                overflow-wrap: break-word !important;
                letter-spacing: -0.01em !important;
              }

              #site-canvas-container[data-device-mode="mobile"] [data-hero-subtitle] {
                font-size: 13px !important;
                line-height: 1.45 !important;
              }

              #site-canvas-container[data-device-mode="mobile"] h1,
              #site-canvas-container[data-device-mode="mobile"] .text-3xl,
              #site-canvas-container[data-device-mode="mobile"] .text-4xl,
              #site-canvas-container[data-device-mode="mobile"] .text-5xl,
              #site-canvas-container[data-device-mode="mobile"] .text-6xl {
                font-size: 20px !important;
                line-height: 1.25 !important;
              }

              #site-canvas-container[data-device-mode="mobile"] h2,
              #site-canvas-container[data-device-mode="mobile"] .text-2xl {
                font-size: 18px !important;
                line-height: 1.3 !important;
              }

              #site-canvas-container[data-device-mode="mobile"] h3,
              #site-canvas-container[data-device-mode="mobile"] .text-xl {
                font-size: 15px !important;
                line-height: 1.35 !important;
              }

              #site-canvas-container[data-device-mode="mobile"] h4,
              #site-canvas-container[data-device-mode="mobile"] .text-lg {
                font-size: 13.5px !important;
                line-height: 1.4 !important;
              }

              #site-canvas-container[data-device-mode="mobile"] p,
              #site-canvas-container[data-device-mode="mobile"] .text-base {
                font-size: 13px !important;
                line-height: 1.5 !important;
              }

              #site-canvas-container[data-device-mode="mobile"] .text-sm {
                font-size: 11.5px !important;
              }

              /* Collapse multi-column grid layouts inside 390px mobile canvas */
              #site-canvas-container[data-device-mode="mobile"] .md\\:grid-cols-12,
              #site-canvas-container[data-device-mode="mobile"] .md\\:grid-cols-4,
              #site-canvas-container[data-device-mode="mobile"] .md\\:grid-cols-3,
              #site-canvas-container[data-device-mode="mobile"] .md\\:grid-cols-2,
              #site-canvas-container[data-device-mode="mobile"] .sm\\:grid-cols-2,
              #site-canvas-container[data-device-mode="mobile"] .grid-cols-2,
              #site-canvas-container[data-device-mode="mobile"] .grid-cols-3,
              #site-canvas-container[data-device-mode="mobile"] .grid-cols-4 {
                grid-template-columns: 1fr !important;
              }

              #site-canvas-container[data-device-mode="mobile"] .md\\:col-span-7,
              #site-canvas-container[data-device-mode="mobile"] .md\\:col-span-5,
              #site-canvas-container[data-device-mode="mobile"] .md\\:col-span-6,
              #site-canvas-container[data-device-mode="mobile"] .md\\:col-span-8,
              #site-canvas-container[data-device-mode="mobile"] .md\\:col-span-4 {
                grid-column: span 1 / span 1 !important;
                width: 100% !important;
              }

              #site-canvas-container[data-device-mode="mobile"] .md\\:flex-row {
                flex-direction: column !important;
              }

              /* Spotlight Card: compact, small, not stretched */
              #site-canvas-container[data-device-mode="mobile"] #draggable-hero-spotlight,
              #site-canvas-container[data-device-mode="mobile"] [id*="hero-spotlight"] {
                max-width: 270px !important;
                width: 100% !important;
                margin-left: auto !important;
                margin-right: auto !important;
              }

              #site-canvas-container[data-device-mode="mobile"] #draggable-hero-spotlight > div,
              #site-canvas-container[data-device-mode="mobile"] [id*="hero-spotlight"] > div {
                max-width: 270px !important;
                aspect-ratio: auto !important;
                height: auto !important;
                min-height: 0 !important;
                padding: 12px 14px !important;
              }

              /* Site Outer Layer (Browser Window Chrome) Protection */
              #site-canvas-container [data-site-outerlayer="true"],
              #site-canvas-container [data-site-outerlayer="true"] * {
                color: initial;
              }

              /* Tablet View Mode Typography Auto-Scaling */
              #site-canvas-container[data-device-mode="tablet"] [data-hero-title] {
                font-size: min(34px, 5vw) !important;
                line-height: 1.15 !important;
              }

              /* Snowfall animation for Christmas Theme */
              @keyframes snowfall {
                0% {
                  transform: translateY(-20px) translateX(0);
                  opacity: 0;
                }
                20% {
                  opacity: 0.9;
                }
                80% {
                  opacity: 0.8;
                }
                100% {
                  transform: translateY(900px) translateX(35px);
                  opacity: 0.2;
                }
              }

              .snow-particle {
                position: absolute;
                top: -10px;
                border-radius: 50%;
                background: radial-gradient(circle, #ffffff 40%, rgba(224,242,254,0.8) 100%);
                pointer-events: none;
                animation: snowfall linear infinite;
              }
            `}</style>

            {/* Christmas Falling Snowflakes Particle Overlay */}
            {(heroData?.customBgGradient?.includes("snowfall") || siteBgColor?.includes("snowfall")) && (
              <div className="absolute inset-0 pointer-events-none overflow-hidden z-20">
                {Array.from({ length: 28 }).map((_, i) => (
                  <div
                    key={i}
                    className="snow-particle"
                    style={{
                      left: `${(i * 3.6 + (i % 4) * 1.5)}%`,
                      width: `${(i % 3 === 0 ? 6 : i % 2 === 0 ? 4 : 3)}px`,
                      height: `${(i % 3 === 0 ? 6 : i % 2 === 0 ? 4 : 3)}px`,
                      opacity: 0.35 + (i % 5) * 0.14,
                      animationDuration: `${3.5 + (i % 4) * 1.3}s`,
                      animationDelay: `${(i * 0.3) % 3}s`,
                    }}
                  />
                ))}
              </div>
            )}

            {/* Screen-Pinned Floating Stickers (fixed viewport overlay badges) */}
            {blocks
              .filter((b) => (b.type === "sticker" || b.type === "icon") && b.mode === "floating" && b.lockMode === "screen")
              .map((b) => (
                <FloatingCanvasSticker
                  key={b.id}
                  block={b}
                  containerRef={siteCanvasRef}
                  isSelected={selectedElementId === `sticker-${b.id}`}
                  onSelect={() => setSelectedElementId(`sticker-${b.id}`)}
                  onUpdate={(updater) => updateBlock(b.id, updater)}
                  onDelete={() => removeBlock(b.id)}
                  previewMode={previewMode}
                />
              ))}

            {/* Browser Window Outer Layer Frame Bar (matching user reference) */}
            <SiteOuterLayerBar
              pages={pages}
              currentPageId={currentPageId}
              onSelectPage={goToPage}
              onAddPage={addPage}
              deviceMode={deviceMode}
              onChangeDeviceMode={setDeviceMode}
              customDomain={customDomain}
              onOpenDomainModal={() => setDomainModalOpen(true)}
              previewMode={previewMode}
            />

            {/* Site navigation header: fully editable, themes, text color & element deletions */}
            {showSiteHeader ? (
              <EditableSiteHeader
                headerData={headerData}
                onUpdateHeader={updateHeaderData}
                themeTextColor={themeTextColor}
                siteName={siteName}
                onUpdateSiteName={setSiteName}
                logo={logo}
                onUpdateLogo={updateLogo}
                pages={pages}
                currentPageId={currentPageId}
                onSelectPage={goToPage}
                onAddPage={addPage}
                onRenamePage={renamePage}
                onRemovePage={removePage}
                blocks={blocks}
                previewMode={previewMode}
                deviceMode={deviceMode}
                openFileBrowser={openFileBrowser}
                showToast={showToast}
                onDeleteHeader={() => {
                  updateShowSiteHeader(false);
                  showToast("Header section deleted", () => updateShowSiteHeader(true));
                }}
              />
            ) : !previewMode ? (
              <div className="p-3.5 mx-6 my-3 border-2 border-dashed border-gray-200 rounded-2xl bg-gray-50/60 flex items-center justify-between text-xs text-gray-500 animate-in fade-in duration-150">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-gray-300" />
                  <span>Header navigation is currently hidden / deleted from this page</span>
                </div>
                <button
                  onClick={() => {
                    updateShowSiteHeader(true);
                    showToast("Header section restored");
                  }}
                  className="px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-semibold shadow-xs flex items-center gap-1.5 transition-all"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add / Restore Header</span>
                </button>
              </div>
            ) : null}

            {/* Everything below the site header scrolls in its own boxed region */}
            <div
              ref={siteContentScrollRef}
              className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden site-content-scroll relative"
            >
              {/* Page-Locked Floating Stickers (scroll with page content, anchored to their section!) */}
              {blocks
                .filter((b) => (b.type === "sticker" || b.type === "icon") && b.mode === "floating" && b.lockMode !== "screen")
                .map((b) => (
                  <FloatingCanvasSticker
                    key={b.id}
                    block={b}
                    containerRef={siteContentScrollRef}
                    isSelected={selectedElementId === `sticker-${b.id}`}
                    onSelect={() => setSelectedElementId(`sticker-${b.id}`)}
                    onUpdate={(updater) => updateBlock(b.id, updater)}
                    onDelete={() => removeBlock(b.id)}
                    previewMode={previewMode}
                  />
                ))}

            {/* Site Hero Banner: fully editable, themes, layout & subtitle/buttons */}
            {showHero ? (
              <SiteHero
                heroData={heroData}
                onUpdateHero={updateHeroData}
                pageTitle={pageTitle}
                onUpdatePageTitle={setPageTitle}
                pageTitleAlign={pageTitleAlign}
                onUpdatePageTitleAlign={setPageTitleAlign}
                heroTitlePos={heroTitlePos}
                onUpdateHeroTitlePos={updateHeroTitlePos}
                onResetHeroTitlePos={resetHeroTitlePos}
                heroSubtitlePos={heroSubtitlePos}
                onUpdateHeroSubtitlePos={updateHeroSubtitlePos}
                onResetHeroSubtitlePos={resetHeroSubtitlePos}
                heroBadgePos={heroBadgePos}
                onUpdateHeroBadgePos={updateHeroBadgePos}
                onResetHeroBadgePos={resetHeroBadgePos}
                heroButtonsPos={heroButtonsPos}
                onUpdateHeroButtonsPos={updateHeroButtonsPos}
                onResetHeroButtonsPos={resetHeroButtonsPos}
                heroSiteNamePos={heroSiteNamePos}
                onUpdateHeroSiteNamePos={updateHeroSiteNamePos}
                onResetHeroSiteNamePos={resetHeroSiteNamePos}
                heroSpotlightPos={heroSpotlightPos}
                onUpdateHeroSpotlightPos={updateHeroSpotlightPos}
                onResetHeroSpotlightPos={resetHeroSpotlightPos}
                heroColor={heroColor}
                onUpdateHeroColor={setHeroColor}
                heroImage={heroImage}
                onUpdateHeroImage={setHeroImage}
                heroVideo={heroVideo}
                onUpdateHeroVideo={setHeroVideo}
                siteName={siteName}
                onUpdateSiteName={setSiteName}
                themeFont={themeFont}
                activeFontObj={activeFontObj}
                themeTitleSize={themeTitleSize}
                themeFontWeight={themeFontWeight}
                themeFontStyle={themeFontStyle}
                themeTextColor={themeTextColor}
                previewMode={previewMode}
                deviceMode={deviceMode}
                selectedElementId={selectedElementId}
                onSelectElement={setSelectedElementId}
                openFileBrowser={openFileBrowser}
                showToast={showToast}
                onDuplicateTitle={() => {
                  pushBlock({ id: Date.now(), type: "text", content: pageTitle || "Title copy", align: pageTitleAlign, color: themeTextColor });
                  showToast("Title cloned to page");
                }}
                onDeleteHero={() => {
                  updateShowHero(false);
                  showToast("Hero section deleted", () => updateShowHero(true));
                }}
              />
            ) : !previewMode ? (
              <div className="p-4 mx-6 my-4 border-2 border-dashed border-gray-200 rounded-2xl bg-gray-50/60 flex items-center justify-between text-xs text-gray-500 animate-in fade-in duration-150">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-gray-300" />
                  <span>Hero section is currently hidden / deleted from this page</span>
                </div>
                <button
                  onClick={() => {
                    updateShowHero(true);
                    showToast("Hero section restored");
                  }}
                  className="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-semibold shadow-xs flex items-center gap-1.5 transition-all"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add / Restore Hero Section</span>
                </button>
              </div>
            ) : null}

            {/* Inserted content blocks — draggable to reorder with visual drop line */}
            {isSinglePageSite &&
              pagesBeforeCurrent.map((page) => (
                <ReadOnlyPageSection
                  key={page.id}
                  page={page}
                  themeTextColor={themeTextColor}
                  siteId={sId}
                  siteBgColor={siteBgColor}
                  heroData={heroData}
                  anchorId={pageSectionAnchorId(page)}
                />
              ))}

            <div id={isSinglePageSite ? pageSectionAnchorId(currentPage) : undefined} className="scroll-mt-20">
            {blocks.map((block, idx) => {
              if ((block.type === "sticker" || block.type === "icon") && block.mode === "floating") {
                // In floating mode, sticker is rendered absolutely above with z-index; no in-flow space taken
                return null;
              }
              return (
              <div
                key={block.id}
                id={`block-${block.id}`}
                className={`relative group/dragwrap transition-all duration-150 ${dragIndex === idx ? "opacity-30 scale-[0.99]" : ""}`}
                onDragOver={(e) => handleDragOver(e, idx)}
                onDrop={(e) => handleDrop(e, idx)}
              >
                {/* Drop indicator line before */}
                {dropTarget && dropTarget.index === idx && dropTarget.position === "before" && dragIndex !== idx && (
                  <div className="absolute -top-1 left-0 right-0 h-1 bg-blue-500 rounded-full shadow-md shadow-blue-500/50 z-30 flex items-center justify-between pointer-events-none animate-in fade-in duration-100">
                    <div className="w-3 h-3 rounded-full bg-blue-600 -ml-1 border-2 border-white shadow"></div>
                    <span className="bg-blue-600 text-white text-[10px] font-semibold px-2 py-0.5 rounded-full shadow">Move here</span>
                    <div className="w-3 h-3 rounded-full bg-blue-600 -mr-1 border-2 border-white shadow"></div>
                  </div>
                )}

                {/* Dedicated Google Sites-style Left Section Hover Controls */}
                {!previewMode && (
                  <div className="absolute left-2 top-1/2 -translate-y-1/2 z-20 flex flex-col items-center gap-1 p-1 rounded-xl bg-white/95 backdrop-blur-md border border-slate-200/90 shadow-md opacity-0 group-hover/dragwrap:opacity-100 transition-all hover:scale-105">
                    {/* Drag Handle */}
                    <div
                      draggable
                      onDragStart={(e) => handleDragStart(e, idx)}
                      onDragEnd={handleDragEnd}
                      title="Drag to reorder this section"
                      className="w-6 h-6 rounded-lg flex items-center justify-center text-slate-400 hover:text-blue-600 hover:bg-blue-50 cursor-grab active:cursor-grabbing transition-colors"
                    >
                      <GripVertical className="w-3.5 h-3.5" />
                    </div>

                    {/* Section Background (Palette) Button */}
                    <button
                      type="button"
                      onClick={() => setActiveSectionBgBlock(block)}
                      title="Section background colour & image"
                      className="w-6 h-6 rounded-lg flex items-center justify-center text-blue-600 hover:bg-blue-50 transition-colors"
                    >
                      <Palette className="w-3.5 h-3.5" />
                    </button>

                    {/* Duplicate Section Button */}
                    <button
                      type="button"
                      onClick={() => duplicateBlock(idx)}
                      title="Duplicate section"
                      className="w-6 h-6 rounded-lg flex items-center justify-center text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
                    >
                      <Copy className="w-3 h-3" />
                    </button>

                    {/* Delete Section Button */}
                    <button
                      type="button"
                      onClick={() => removeBlock(block.id)}
                      title="Delete section"
                      className="w-6 h-6 rounded-lg flex items-center justify-center text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                )}

                {/* Section Container with Custom Background Colour & Image */}
                <div
                  className="relative w-full overflow-hidden transition-all duration-200"
                  style={{
                    backgroundColor: block.bgColor && block.bgColor !== "transparent" ? block.bgColor : undefined,
                    backgroundImage: block.bgImage
                      ? (block.bgImage.startsWith("url") || block.bgImage.startsWith("linear-gradient") || block.bgImage.startsWith("radial-gradient")
                          ? block.bgImage
                          : `url("${block.bgImage}")`)
                      : undefined,
                    backgroundSize: block.bgSize || "cover",
                    backgroundPosition: block.bgPosition || "center",
                    backgroundRepeat: block.bgRepeat || "no-repeat",
                  }}
                >
                  {/* Background Tint Overlay */}
                  {block.bgImage && (
                    <div
                      className="absolute inset-0 pointer-events-none transition-opacity duration-200"
                      style={{
                        backgroundColor: block.bgOverlayColor || "#000000",
                        opacity: (block.bgOverlayOpacity ?? 40) / 100,
                      }}
                    />
                  )}

                  <div className="relative z-10">
                    <CanvasBlock
                      block={block}
                      onDelete={() => removeBlock(block.id)}
                      onUpdate={(updater) => updateBlock(block.id, updater)}
                      onBrowseImage={openFileBrowser}
                      pageBlocks={blocks}
                      onMoveUp={() => moveBlockUp(idx)}
                      onMoveDown={() => moveBlockDown(idx)}
                      onDuplicate={() => duplicateBlock(idx)}
                      isFirst={idx === 0}
                      isLast={idx === blocks.length - 1}
                      themeTextColor={themeTextColor}
                      previewMode={previewMode}
                      siteId={sId}
                      onOpenSectionBg={(b) => setActiveSectionBgBlock(b)}
                      siteBgColor={siteBgColor}
                      heroData={heroData}
                    />
                  </div>
                </div>

                {/* Drop indicator line after */}
                {dropTarget && dropTarget.index === idx && dropTarget.position === "after" && dragIndex !== idx && (
                  <div className="absolute -bottom-1 left-0 right-0 h-1 bg-blue-500 rounded-full shadow-md shadow-blue-500/50 z-30 flex items-center justify-between pointer-events-none animate-in fade-in duration-100">
                    <div className="w-3 h-3 rounded-full bg-blue-600 -ml-1 border-2 border-white shadow"></div>
                    <span className="bg-blue-600 text-white text-[10px] font-semibold px-2 py-0.5 rounded-full shadow">Move here</span>
                    <div className="w-3 h-3 rounded-full bg-blue-600 -mr-1 border-2 border-white shadow"></div>
                  </div>
                )}
              </div>
              );
            })}
            </div>

            {isSinglePageSite &&
              pagesAfterCurrent.map((page) => (
                <ReadOnlyPageSection
                  key={page.id}
                  page={page}
                  themeTextColor={themeTextColor}
                  siteId={sId}
                  siteBgColor={siteBgColor}
                  heroData={heroData}
                  anchorId={pageSectionAnchorId(page)}
                />
              ))}

            {blocks.length === 0 && (
              <div className="min-h-[220px] flex flex-col items-center justify-center text-sm text-gray-400 gap-2 p-8">
                {previewMode ? (
                  <span>This page is empty.</span>
                ) : (
                  <>
                    <p className="font-medium text-gray-500">This page has no blocks yet.</p>
                    <button
                      onClick={insertText}
                      className="px-4 py-2 bg-blue-50 text-blue-600 rounded-xl hover:bg-blue-100 text-sm font-medium transition-colors flex items-center gap-1.5"
                    >
                      <Type className="w-4 h-4" /> Add a Text box
                    </button>
                  </>
                )}
              </div>
            )}

            {/* Default site footer with embed options for Facebook, Instagram, YouTube */}
            <SiteFooter
              data={footerData}
              onUpdate={setFooterData}
              previewMode={previewMode}
              deviceMode={deviceMode}
              siteName={siteName || initialSiteName}
              showToast={showToast}
            />
            </div>
          </div>
        </div>

        {/* Mobile Backdrop Overlay for Edit Options Drawer */}
        {!previewMode && isEditDrawerOpen && (
          <div
            onClick={() => setIsEditDrawerOpen(false)}
            className="fixed inset-0 bg-black/50 backdrop-blur-xs z-40 lg:hidden animate-in fade-in duration-200"
          />
        )}

        {/* Right panel - Responsive Slide-out Drawer on Mobile / Docked on Desktop */}
        {!previewMode && (
          <div
            className={`fixed inset-y-0 right-0 z-50 w-[88vw] max-w-[380px] bg-[#f0f4f9] shadow-2xl flex flex-col transition-transform duration-300 ease-in-out lg:relative lg:inset-auto lg:z-auto lg:w-[360px] lg:border-l lg:border-white/80 lg:shadow-[-8px_0_30px_rgba(15,23,42,0.05)] lg:shrink-0 lg:translate-x-0 ${
              isEditDrawerOpen ? "translate-x-0" : "translate-x-full lg:translate-x-0"
            } overflow-hidden`}
          >
            {/* Mobile-only drawer header with close button */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-slate-200/80 bg-white/80 lg:hidden shrink-0">
              <div className="flex items-center gap-2">
                <Menu className="w-4 h-4 text-indigo-600" />
                <span className="text-sm font-bold text-slate-800">Site Edit Options</span>
              </div>
              <button
                type="button"
                onClick={() => setIsEditDrawerOpen(false)}
                className="w-8 h-8 rounded-xl bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-600 transition-colors"
                title="Close Edit Options"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-3 border-b border-slate-200/60 bg-[#f0f4f9] shrink-0">
              <div className="clay-inset flex p-1 rounded-2xl gap-1 border border-white/60">
                {[
                  { id: "insert", label: "Insert", icon: Plus },
                  { id: "pages", label: "Pages", icon: Layers },
                  { id: "themes", label: "Themes", icon: Palette },
                ].map(({ id, label, icon: TabIcon }) => (
                  <button
                    key={id}
                    onClick={() => setTab(id)}
                    className={`flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-semibold transition-all ${
                      tab === id
                        ? "clay-card text-slate-900 font-bold shadow-xs scale-[1.02]"
                        : "text-slate-500 hover:text-slate-800 hover:bg-white/40"
                    }`}
                  >
                    <TabIcon className="w-3.5 h-3.5" />
                    <span>{label}</span>
                  </button>
                ))}
              </div>
            </div>

            {tab === "insert" && (
              <div className="flex-1 overflow-y-auto no-scrollbar p-4 space-y-4">
                {/* 6 Primary Creation Tools with Clay Bubbles */}
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    onClick={insertText}
                    className="clay-card clay-card-interactive flex flex-col items-center gap-2 p-3 rounded-2xl border border-slate-200/80 text-slate-700 hover:text-indigo-600 transition-all group"
                  >
                    <div className="clay-bubble w-9 h-9 bg-indigo-50 text-indigo-600 flex items-center justify-center group-hover:scale-110 transition-transform">
                      <TextCursorInput className="w-5 h-5" />
                    </div>
                    <span className="text-xs font-bold">Text Box</span>
                  </button>
                  <button
                    onClick={insertImage}
                    className="clay-card clay-card-interactive flex flex-col items-center gap-2 p-3 rounded-2xl border border-slate-200/80 text-slate-700 hover:text-rose-600 transition-all group"
                  >
                    <div className="clay-bubble w-9 h-9 bg-rose-50 text-rose-600 flex items-center justify-center group-hover:scale-110 transition-transform">
                      <Images className="w-5 h-5" />
                    </div>
                    <span className="text-xs font-bold">Images</span>
                  </button>
                  <button
                    onClick={insertEmbed}
                    className="clay-card clay-card-interactive flex flex-col items-center gap-2 p-3 rounded-2xl border border-slate-200/80 text-slate-700 hover:text-amber-600 transition-all group"
                  >
                    <div className="clay-bubble w-9 h-9 bg-amber-50 text-amber-600 flex items-center justify-center group-hover:scale-110 transition-transform">
                      <CodeXml className="w-5 h-5" />
                    </div>
                    <span className="text-xs font-bold">Embed</span>
                  </button>
                  <button
                    onClick={insertVideo}
                    className="clay-card clay-card-interactive flex flex-col items-center gap-2 p-3 rounded-2xl border border-slate-200/80 text-slate-700 hover:text-violet-600 transition-all group"
                  >
                    <div className="clay-bubble w-9 h-9 bg-violet-50 text-violet-600 flex items-center justify-center group-hover:scale-110 transition-transform">
                      <Clapperboard className="w-5 h-5" />
                    </div>
                    <span className="text-xs font-bold">Video</span>
                  </button>
                  <button
                    onClick={() => insertForm("contact")}
                    className="clay-card clay-card-interactive flex flex-col items-center gap-2 p-3 rounded-2xl border border-slate-200/80 text-slate-700 hover:text-purple-600 transition-all group"
                  >
                    <div className="clay-bubble w-9 h-9 bg-purple-50 text-purple-600 flex items-center justify-center group-hover:scale-110 transition-transform">
                      <FileSignature className="w-5 h-5" />
                    </div>
                    <span className="text-xs font-bold">Forms</span>
                  </button>
                </div>

                {/* 🏷️ BRAND LOGO STICKER (FREE PLACEMENT ANYWHERE) */}
                <div className="clay-card-tinted p-3.5 rounded-2xl border border-blue-200/70 shadow-xs space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="clay-bubble w-7 h-7 bg-blue-600 text-white flex items-center justify-center text-xs font-black shadow-xs">
                        🏷️
                      </div>
                      <div>
                        <div className="text-xs font-black text-slate-800">
                          Brand Logo Sticker
                        </div>
                        <div className="text-[10px] text-slate-500 font-medium">
                          Freely drag, scale &amp; tilt anywhere on canvas
                        </div>
                      </div>
                    </div>
                    <span className="clay-pill text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-blue-100 text-blue-800 border border-blue-200/50">
                      Floatable
                    </span>
                  </div>

                  {/* Logo Live Visual Preview Banner */}
                  <div className="clay-inset flex items-center gap-3 p-2.5 rounded-xl border border-white/80 bg-white/70">
                    <div className="w-12 h-12 rounded-xl bg-white border border-slate-200/80 p-1 flex items-center justify-center shrink-0 shadow-2xs overflow-hidden">
                      {headerData?.logo || SAMPLE_BRAND_LOGOS[0]?.src ? (
                        <img
                          src={headerData?.logo || SAMPLE_BRAND_LOGOS[0]?.src}
                          alt="Brand Logo"
                          className="w-full h-full object-contain"
                        />
                      ) : (
                        <span className="text-lg">🏷️</span>
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-bold text-slate-900 truncate">
                        {headerData?.siteTitle || "Your Brand Logo"}
                      </div>
                      <div className="text-[10px] text-slate-500 truncate">
                        {headerData?.logo ? "Custom Brand Logo" : "Default Vector Brand Mark"}
                      </div>
                    </div>
                  </div>

                  {/* Placement Buttons */}
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => insertLogoSticker()}
                      className="clay-btn-primary py-2 px-2.5 rounded-xl text-[11px] font-bold flex items-center justify-center gap-1.5 shadow-sm active:scale-95 transition-transform"
                      title="Drop this logo directly on canvas to drag anywhere"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Drop on Canvas</span>
                    </button>

                    <label
                      className="clay-btn py-2 px-2.5 rounded-xl text-[11px] font-bold text-slate-700 hover:text-blue-700 flex items-center justify-center gap-1.5 cursor-pointer active:scale-95 transition-transform"
                      title="Upload custom logo file and drop on canvas"
                    >
                      <Upload className="w-3.5 h-3.5 text-blue-600" />
                      <span>Upload &amp; Drop</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            const reader = new FileReader();
                            reader.onload = (ev) => {
                              insertLogoSticker(ev.target.result);
                            };
                            reader.readAsDataURL(file);
                          }
                        }}
                      />
                    </label>
                  </div>

                  {/* Preset Brand Styles Quick Pick */}
                  <div className="space-y-1.5 pt-1 border-t border-blue-100/60">
                    <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider flex items-center justify-between">
                      <span>Sample Logo Designs</span>
                      <span className="text-[9px] text-blue-600 font-medium">Click to drop</span>
                    </div>
                    <div className="grid grid-cols-4 gap-1.5">
                      {SAMPLE_BRAND_LOGOS.slice(0, 4).map((logoPreset) => {
                        const logoSrc = logoPreset.src || logoPreset.svg;
                        const logoName = logoPreset.title || logoPreset.name || "Brand";
                        return (
                          <button
                            key={logoPreset.id}
                            type="button"
                            onClick={() => insertLogoSticker(logoSrc)}
                            className="clay-card-interactive p-1 rounded-xl flex flex-col items-center justify-center bg-white border border-slate-200/80 aspect-square group"
                            title={`Drop ${logoName} on Canvas`}
                          >
                            <div className="w-8 h-8 rounded-lg p-0.5 flex items-center justify-center group-hover:scale-110 transition-transform">
                              <img src={logoSrc} alt={logoName} className="max-w-full max-h-full object-contain" />
                            </div>
                            <span className="text-[8.5px] font-semibold text-slate-700 truncate w-full text-center mt-0.5">
                              {logoName.split(" ")[0]}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Stickers & DuoTone Icons Pack Section */}
                <div className="clay-card p-3.5 rounded-2xl border border-teal-200/70 shadow-xs space-y-2.5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-teal-600" />
                      <span className="text-xs font-bold text-slate-800">Stickers &amp; DuoTone Icons</span>
                    </div>
                    <span className="clay-pill text-[10px] font-bold text-teal-700 bg-teal-100/70 px-2 py-0.5 rounded-full">
                      {STICKERS_AND_ICONS_DATA.length} Items
                    </span>
                  </div>

                  {/* Category Pills */}
                  <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none text-[10px]">
                    {STICKER_ICON_CATEGORIES.map((cat) => (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => setSelectedStickerCat(cat.id)}
                        className={`clay-pill px-2.5 py-1 rounded-full font-semibold whitespace-nowrap transition-all ${
                          selectedStickerCat === cat.id
                            ? "bg-slate-900 text-white shadow-xs font-bold"
                            : "bg-white text-slate-600 hover:bg-slate-100 border border-slate-200/80"
                        }`}
                      >
                        {cat.name}
                      </button>
                    ))}
                  </div>

                  {/* Quick Pick 4-Item Grid */}
                  <div className="grid grid-cols-4 gap-1.5">
                    {STICKERS_AND_ICONS_DATA
                      .filter((item) => (selectedStickerCat === "all" ? true : item.category === selectedStickerCat))
                      .slice(0, 4)
                      .map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => insertSticker(item)}
                          className="clay-card-interactive flex flex-col items-center justify-center p-2 rounded-xl bg-white border border-slate-200/80 hover:border-teal-500 transition-all group aspect-square"
                          title={`Insert ${item.name}`}
                        >
                          <div className="w-8 h-8 flex items-center justify-center group-hover:scale-110 transition-transform">
                            {renderStickerOrIcon(item, {
                              fill: item.fill,
                              accent: item.accent,
                              stroke: item.stroke,
                              companyName: "BRAND",
                              slogan: "EST. 2026",
                            })}
                          </div>
                          <span className="text-[9px] font-semibold text-slate-700 truncate w-full text-center mt-1">
                            {item.name.replace(/^(Peeled\s*|Badge\s*|Icon\s*)/i, "")}
                          </span>
                        </button>
                      ))}
                  </div>

                  {/* Open Full Collection Library Modal Button */}
                  <button
                    type="button"
                    onClick={() => setIconsModalOpen(true)}
                    className="clay-btn w-full py-2 px-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold flex items-center justify-center gap-1.5 shadow-sm active:scale-95 transition-transform group"
                  >
                    <span>Browse All Stickers &amp; Icons</span>
                    <ArrowRight className="w-3.5 h-3.5 text-teal-400 group-hover:translate-x-0.5 transition-transform" />
                  </button>

                  {/* Clear Stickers from Canvas Button if stickers present */}
                  {blocks.some((b) => (b.type === "sticker" || b.type === "icon") && b.subType !== "logo-sticker") && (
                    <button
                      type="button"
                      onClick={() => {
                        clearThemeStickers();
                        showToast("All stickers cleared from page");
                      }}
                      className="w-full py-1.5 px-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-[11px] font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Remove Stickers from Page</span>
                    </button>
                  )}
                </div>

                {/* Restaurant Section */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    <span>Restaurant Widgets</span>
                    <span className="clay-pill text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full font-mono">4 items</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={insertMenu}
                      className="clay-card clay-card-interactive flex items-center gap-2.5 p-2.5 rounded-xl border border-slate-200/80 hover:border-orange-400 text-slate-700 hover:text-orange-600 transition-all group text-left"
                    >
                      <div className="clay-bubble w-7 h-7 bg-orange-50 text-orange-600 flex items-center justify-center shrink-0">
                        <UtensilsCrossed className="w-3.5 h-3.5" />
                      </div>
                      <span className="text-xs font-medium">Menu</span>
                    </button>
                    <button
                      onClick={insertHours}
                      className="clay-card clay-card-interactive flex items-center gap-2.5 p-2.5 rounded-xl border border-slate-200/80 hover:border-blue-400 text-slate-700 hover:text-blue-600 transition-all group text-left"
                    >
                      <div className="clay-bubble w-7 h-7 bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                        <Clock className="w-3.5 h-3.5" />
                      </div>
                      <span className="text-xs font-medium">Hours</span>
                    </button>
                    <button
                      onClick={insertReservation}
                      className="clay-card clay-card-interactive flex items-center gap-2.5 p-2.5 rounded-xl border border-slate-200/80 hover:border-emerald-400 text-slate-700 hover:text-emerald-600 transition-all group text-left"
                    >
                      <div className="clay-bubble w-7 h-7 bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                        <CalendarCheck className="w-3.5 h-3.5" />
                      </div>
                      <span className="text-xs font-medium">Book Table</span>
                    </button>
                    <button
                      onClick={insertGallery}
                      className="clay-card clay-card-interactive flex items-center gap-2.5 p-2.5 rounded-xl border border-slate-200/80 hover:border-purple-400 text-slate-700 hover:text-purple-600 transition-all group text-left"
                    >
                      <div className="clay-bubble w-7 h-7 bg-purple-50 text-purple-600 flex items-center justify-center shrink-0">
                        <Images className="w-3.5 h-3.5" />
                      </div>
                      <span className="text-xs font-medium">Gallery</span>
                    </button>
                  </div>
                </div>

                {/* More Blocks list */}
                <div className="space-y-1.5 pt-1 border-t border-slate-200/60">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">
                    Components &amp; Media
                  </div>
                  <div className="space-y-1">
                    {[
                      { onClick: () => insertForm("contact"), Icon: ClipboardList, label: "Form Filling (Contact & Leads)" },
                      { onClick: insertCollapsible, Icon: ChevronsUpDown, label: "Collapsible Group" },
                      { onClick: insertToc, Icon: List, label: "Table of Contents" },
                      { onClick: insertCarousel, Icon: GalleryHorizontal, label: "Image Carousel" },
                      { onClick: insertButton, Icon: RectangleHorizontal, label: "Button Component" },
                      { onClick: insertDivider, Icon: Minus, label: "Divider Line" },
                      { onClick: insertSpacer, Icon: Space, label: "Spacer" },
                      { onClick: insertSocial, Icon: Share2, label: "Social Links" },
                      { onClick: insertPlaceholder, Icon: SquareDashedBottom, label: "Placeholder Box" },
                      { onClick: insertYoutube, Icon: Youtube, label: "YouTube Embed" },
                      { onClick: insertCalendar, Icon: Calendar, label: "Calendar Event" },
                    ].map(({ onClick, Icon, label }) => (
                      <button
                        key={label}
                        onClick={onClick}
                        className="clay-card-interactive w-full flex items-center justify-between px-3 py-2 rounded-xl bg-white/70 hover:bg-white text-slate-700 text-left transition-all border border-slate-200/50 group"
                      >
                        <div className="flex items-center gap-2.5">
                          <Icon className="w-4 h-4 text-slate-400 group-hover:text-slate-900 transition-colors" />
                          <span className="text-xs font-medium text-slate-700 group-hover:text-slate-900">{label}</span>
                        </div>
                        <Plus className="w-3.5 h-3.5 text-slate-300 group-hover:text-slate-700 opacity-0 group-hover:opacity-100 transition-all" />
                      </button>
                    ))}
                  </div>
                </div>

                {/* Layout Blocks */}
                <div className="pt-2 border-t border-slate-200/60">
                  <button
                    onClick={() => setBlocksOpen((o) => !o)}
                    className="w-full flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2.5 hover:text-slate-700 transition-colors"
                  >
                    <span>Layout Blocks</span>
                    <ChevronUp className={`w-3.5 h-3.5 transition-transform ${blocksOpen ? "" : "rotate-180"}`} />
                  </button>

                  {blocksOpen && (
                    <div className="grid grid-cols-2 gap-2.5 animate-in fade-in duration-150">
                      {BLOCK_VARIANTS.map((variant) => (
                        <div
                          key={variant}
                          onClick={() => insertLayout(variant)}
                          className="clay-card clay-card-interactive aspect-[4/3] border border-slate-200/90 rounded-2xl hover:border-slate-800 cursor-pointer transition-all overflow-hidden bg-white group p-1"
                        >
                          <BlockThumb variant={variant} />
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {tab === "pages" && (
              <div className="flex-1 p-4 overflow-y-auto no-scrollbar space-y-4">
                <div>
                  <span className="text-xs font-extrabold tracking-wider text-slate-800 uppercase">Site Pages</span>
                  <p className="text-[11px] text-slate-400">Manage structure &amp; navigation</p>
                </div>

                <div className="clay-inset flex p-1 rounded-2xl gap-1 border border-white/60">
                  <button
                    type="button"
                    onClick={() => setSiteModeChoice("single")}
                    className={`flex-1 py-1.5 px-2 text-xs font-semibold rounded-xl whitespace-nowrap transition-all ${
                      siteMode === "single"
                        ? "clay-card text-slate-900 shadow-xs font-bold scale-[1.02]"
                        : "text-slate-500 hover:text-slate-900"
                    }`}
                  >
                    Single page website
                  </button>
                  <button
                    type="button"
                    onClick={() => setSiteModeChoice("multi")}
                    className={`flex-1 py-1.5 px-2 text-xs font-semibold rounded-xl whitespace-nowrap transition-all ${
                      siteMode !== "single"
                        ? "clay-card text-slate-900 shadow-xs font-bold scale-[1.02]"
                        : "text-slate-500 hover:text-slate-900"
                    }`}
                  >
                    Multiple page website
                  </button>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-[11px] text-slate-400">
                    {siteMode === "single"
                      ? `${pages.length} section${pages.length === 1 ? "" : "s"} · locked`
                      : `${pages.length} page${pages.length === 1 ? "" : "s"}`}
                  </span>
                  <button
                    onClick={addPage}
                    disabled={siteMode === "single"}
                    title={siteMode === "single" ? "This site is locked to a single page" : "Add page"}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-xs transition-transform active:scale-95 ${
                      siteMode === "single"
                        ? "bg-slate-100 text-slate-400 cursor-not-allowed"
                        : "clay-btn-primary"
                    }`}
                  >
                    <Plus className="w-3.5 h-3.5" /> Add page
                  </button>
                </div>
                <div className="space-y-2">
                  {pages.map((p) => {
                    const isCurrent = p.id === currentPageId;
                    return (
                      <div
                        key={p.id}
                        onClick={() => goToPage(p.id)}
                        className={`clay-card-interactive flex items-center justify-between p-3 rounded-2xl cursor-pointer transition-all ${
                          isCurrent
                            ? "clay-card-tinted border-blue-400/80 shadow-xs ring-2 ring-blue-500/20"
                            : "bg-white border-slate-200/80 text-slate-700 hover:border-slate-300"
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className={`clay-bubble w-7 h-7 flex items-center justify-center shrink-0 ${isCurrent ? "bg-blue-600 text-white" : "bg-slate-100 text-slate-500"}`}>
                            <Layers className="w-3.5 h-3.5" />
                          </div>
                          <div className="min-w-0">
                            <span className="text-xs font-bold truncate block">{p.name}</span>
                            {isCurrent && (
                              <span className="text-[9px] font-semibold text-blue-600">Active Page</span>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center gap-1">
                          <button
                            onClick={(e) => { e.stopPropagation(); renamePage(p.id); }}
                            className="clay-btn w-7 h-7 rounded-xl flex items-center justify-center text-slate-500 hover:text-slate-800 transition-colors"
                            title="Rename page"
                          >
                            <Pencil className="w-3 h-3" />
                          </button>
                          {pages.length > 1 && siteMode !== "single" && (
                            <button
                              onClick={(e) => { e.stopPropagation(); removePage(p.id); }}
                              className="clay-btn w-7 h-7 rounded-xl flex items-center justify-center text-slate-400 hover:text-rose-600 transition-colors"
                              title="Delete page"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
                <div className="clay-card p-3 rounded-2xl text-[11px] text-slate-500 border border-slate-200/60 bg-white/60 flex items-center gap-2">
                  <span className="text-sm">💡</span>
                  <span>
                    {siteMode === "single"
                      ? "Click any page above to jump straight to that section and edit it — visitors scroll to it instead of leaving the page."
                      : "Click any page above to switch views and customize individual layout content."}
                  </span>
                </div>
              </div>
            )}

            {tab === "themes" && (
              <div className="flex-1 p-4 overflow-y-auto no-scrollbar space-y-4">
                <div className="clay-inset flex p-1 rounded-2xl gap-1 border border-white/60 overflow-x-auto">
                  {[
                    { id: "all", label: "All" },
                    { id: "festivals", label: "Festivals 🎉" },
                    { id: "header", label: "Header" },
                    { id: "hero", label: "Hero" },
                    { id: "typography", label: "Fonts" },
                  ].map((st) => (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => setThemesSubTab(st.id)}
                      className={`flex-1 py-1.5 px-2 text-xs font-semibold rounded-xl whitespace-nowrap transition-all ${
                        themesSubTab === st.id
                          ? "clay-card text-slate-900 shadow-xs font-bold scale-[1.02]"
                          : "text-slate-500 hover:text-slate-900"
                      }`}
                    >
                      {st.label}
                    </button>
                  ))}
                </div>

                {/* Active Theme Summary Card */}
                <div className="clay-card p-4 rounded-2xl border border-slate-200/80 shadow-xs">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Current Theme Overview</span>
                    <span className="clay-pill flex items-center gap-1 text-[11px] font-semibold text-slate-900 bg-white border border-slate-200/80 px-2 py-0.5 rounded-full shadow-2xs">
                      <Sparkles className="w-3 h-3 text-amber-500" /> Live
                    </span>
                  </div>
                  <div className="space-y-2 pt-1 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="text-slate-500">Header Theme:</span>
                      <span className="font-semibold text-slate-800 capitalize">
                        {HEADER_THEMES.find((t) => t.id === headerData.theme)?.name || headerData.theme}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                        <span className="text-slate-500">Hero Theme:</span>
                      <span className="font-semibold text-slate-800 capitalize">
                        {HERO_THEMES.find((t) => t.id === heroData.theme)?.name || heroData.theme}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-500">Font Typography:</span>
                      <span className="font-semibold text-slate-800" style={{ fontFamily: activeFontObj.family }}>
                        {activeFontObj.name} ({themeTitleSize}px)
                      </span>
                    </div>
                  </div>
                </div>

                {/* ── POPULAR FESTIVAL THEMES (INDIA & WORLD) ── */}
                {(themesSubTab === "all" || themesSubTab === "festivals") && (
                  <div className="clay-card-tinted p-4 rounded-2xl border border-amber-200/80 shadow-xs space-y-3.5">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="clay-bubble w-7 h-7 bg-amber-500 text-white flex items-center justify-center shadow-xs">
                          <Sparkles className="w-4 h-4" />
                        </div>
                        <div>
                          <div className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                            Popular Festival Themes
                          </div>
                          <div className="text-[10px] text-slate-500 font-medium">
                            1-click themes for India &amp; World popular festivals
                          </div>
                        </div>
                      </div>
                      <span className="clay-pill text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-amber-200/70 text-amber-900">
                        {FESTIVAL_THEMES.length} Themes
                      </span>
                    </div>

                    {/* Region Filter Buttons */}
                    <div className="clay-inset flex items-center gap-1 p-1 rounded-xl border border-slate-200/80 shadow-2xs">
                      {[
                        { id: "all", label: "All (12)" },
                        { id: "india", label: "🇮🇳 India (6)" },
                        { id: "world", label: "🌍 World (6)" },
                      ].map((rf) => (
                        <button
                          key={rf.id}
                          type="button"
                          onClick={() => setFestivalFilter(rf.id)}
                          className={`flex-1 py-1 text-[11px] font-semibold rounded-lg transition-all ${
                            festivalFilter === rf.id
                              ? "clay-card text-white bg-slate-900 shadow-2xs font-bold"
                              : "text-slate-500 hover:text-slate-900 hover:bg-slate-100"
                          }`}
                        >
                          {rf.label}
                        </button>
                      ))}
                    </div>

                    {/* Festival Cards */}
                    <div className="space-y-2.5 max-h-[460px] overflow-y-auto pr-1">
                      {FESTIVAL_THEMES.filter((f) => festivalFilter === "all" || f.region === festivalFilter).map((fest) => {
                        return (
                          <div
                            key={fest.id}
                            className="clay-card clay-card-interactive p-3 rounded-2xl border border-slate-200/90 bg-white hover:border-amber-400 transition-all space-y-2 group"
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div className="flex items-center gap-2">
                                <span className="text-2xl select-none" role="img" aria-label={fest.name}>
                                  {fest.emoji}
                                </span>
                                <div>
                                  <div className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                                    <span>{fest.name}</span>
                                    <span className="text-[10px] text-slate-400 font-normal">({fest.flag})</span>
                                  </div>
                                  <div className="text-[10px] text-slate-500 line-clamp-1">
                                    {fest.tagline}
                                  </div>
                                </div>
                              </div>
                              <span className="clay-pill text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 shrink-0">
                                {fest.region === "india" ? "India" : "World"}
                              </span>
                            </div>

                            <div className="flex items-center justify-between gap-2 pt-1 border-t border-slate-100">
                              <div className="flex items-center gap-1.5">
                                <span
                                  className="clay-bubble w-4 h-4 rounded-full border border-slate-300 shadow-2xs"
                                  style={{ backgroundColor: fest.colors.primary }}
                                  title="Primary Color"
                                />
                                <span
                                  className="clay-bubble w-4 h-4 rounded-full border border-slate-300 shadow-2xs"
                                  style={{ backgroundColor: fest.colors.secondary }}
                                  title="Secondary Color"
                                />
                                <span
                                  className="clay-bubble w-4 h-4 rounded-full border border-slate-300 shadow-2xs"
                                  style={{ backgroundColor: fest.colors.accent }}
                                  title="Accent Color"
                                />
                                <span
                                  className="clay-bubble w-4 h-4 rounded-full border border-slate-300 shadow-2xs"
                                  style={{ backgroundColor: fest.colors.bg }}
                                  title="Canvas Bg"
                                />
                              </div>
                              <div className="flex items-center gap-1.5">
                                {fest.id === "eid" ? (
                                  <div className="flex items-center gap-1">
                                    <button
                                      type="button"
                                      onClick={() =>
                                        insertSticker({
                                          id: `sticker-eid-moon-${Date.now()}`,
                                          name: "Eid Crescent Moon & Lantern",
                                          subType: "sticker-eid-moon",
                                          category: "festivals",
                                          size: "lg",
                                        }, {
                                          size: "lg",
                                          lockMode: "page",
                                        })
                                      }
                                      className="clay-pill px-2 py-1 rounded-xl text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-300 text-[10px] font-bold transition-all shadow-2xs flex items-center gap-1 cursor-pointer"
                                      title="Add Eid Crescent Moon sticker to page"
                                    >
                                      <span>🌙 Moon</span>
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        insertSticker({
                                          id: `sticker-eid-mosque-${Date.now()}`,
                                          name: "Eid Grand Mosque & Minarets",
                                          subType: "sticker-eid-mosque",
                                          category: "festivals",
                                          size: "lg",
                                        }, {
                                          size: "lg",
                                          lockMode: "page",
                                        })
                                      }
                                      className="clay-pill px-2 py-1 rounded-xl text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-300 text-[10px] font-bold transition-all shadow-2xs flex items-center gap-1 cursor-pointer"
                                      title="Add Eid Grand Mosque sticker to page"
                                    >
                                      <span>🕌 Mosque</span>
                                    </button>
                                  </div>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      insertSticker({
                                        id: `fest-sticker-${fest.id}`,
                                        name: `${fest.name} Sticker`,
                                        subType: "image-sticker",
                                        category: "festivals",
                                        src: `/stickers/sticker-${fest.id}.png`,
                                      })
                                    }
                                    className="clay-pill px-2.5 py-1 rounded-xl text-teal-700 bg-teal-50 hover:bg-teal-100 border border-teal-200 text-[10px] font-bold transition-all shadow-2xs flex items-center gap-1 cursor-pointer"
                                    title={`Add ${fest.name} sticker to page`}
                                  >
                                    <span>🏷️ Add Sticker</span>
                                  </button>
                                )}
                                <button
                                  type="button"
                                  onClick={() => handleApplyFestivalTheme(fest)}
                                  className="clay-btn-primary px-3 py-1 rounded-xl text-white text-[11px] font-bold transition-all shadow-xs flex items-center gap-1 active:scale-95 cursor-pointer"
                                >
                                  <Sparkles className="w-3 h-3 text-amber-400" />
                                  <span>Apply to Site</span>
                                </button>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Site Canvas Background Colour Control */}
                <div className="bg-slate-50 border border-slate-200/90 rounded-2xl p-4 shadow-xs space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                      <Palette className="w-4 h-4 text-slate-800" />
                      <span className="text-xs font-bold uppercase tracking-wider text-slate-800">
                        Site Canvas Background
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        const nextBg = getRandomSiteBgColor();
                        updateSiteBgColor(nextBg);
                        showToast(`Random background applied: ${nextBg}`);
                      }}
                      className="px-2.5 py-1 rounded-lg bg-white hover:bg-slate-100 text-slate-800 border border-slate-200 text-[11px] font-bold shadow-2xs flex items-center gap-1 transition-all active:scale-95"
                      title="Shuffle a new random background color"
                    >
                      <span>🎲 Shuffle</span>
                    </button>
                  </div>
                  <div className="flex items-center gap-2">
                    <label className="flex items-center gap-2 text-xs text-slate-600 cursor-pointer bg-white border border-slate-200 px-3 py-1.5 rounded-lg flex-1">
                      <input
                        type="color"
                        value={siteBgColor && siteBgColor.startsWith("#") ? siteBgColor.slice(0, 7) : "#ffffff"}
                        onChange={(e) => updateSiteBgColor(e.target.value)}
                        className="w-5 h-5 rounded cursor-pointer border-0 p-0"
                      />
                      <span className="font-mono text-xs uppercase font-semibold text-slate-800 truncate max-w-[130px]" title={siteBgColor}>
                        {siteBgColor?.startsWith("linear-gradient") ? "🌈 Gradient" : siteBgColor}
                      </span>
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        updateSiteBgColor("#ffffff");
                        showToast("Canvas background set to White");
                      }}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-all flex items-center gap-1.5 ${
                        siteBgColor?.toLowerCase() === "#ffffff" || siteBgColor?.toLowerCase() === "white"
                          ? "bg-white text-blue-600 border-blue-500 ring-2 ring-blue-500/20 shadow-xs"
                          : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
                      }`}
                      title="Set canvas background to white"
                    >
                      <span className="w-3.5 h-3.5 rounded-full bg-white border border-slate-400 shadow-2xs inline-block shrink-0" />
                      <span>White</span>
                    </button>
                  </div>
                  {/* Preset quick colors */}
                  <div className="flex items-center gap-1.5 flex-wrap pt-1">
                    {RANDOM_SITE_BG_COLORS.slice(0, 12).map((c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => {
                          updateSiteBgColor(c);
                          showToast(`Canvas background set to ${c === "#ffffff" ? "White" : c}`);
                        }}
                        style={{ backgroundColor: c }}
                        className={`w-6 h-6 rounded-full border transition-all ${
                          c === "#ffffff" ? "border-slate-400 shadow-xs" : "border-slate-300/60"
                        } ${
                          siteBgColor.toLowerCase() === c.toLowerCase() ? "ring-2 ring-blue-500 scale-110 border-blue-500" : "hover:scale-105"
                        }`}
                        title={c === "#ffffff" ? "White (#ffffff)" : c}
                      />
                    ))}
                  </div>
                </div>

                {/* ── SECTION 1: HEADER THEMES & LAYOUTS ── */}
                {(themesSubTab === "all" || themesSubTab === "header") && (
                  <div className="border-t border-slate-100 pt-4 space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        <Sparkles className="w-4 h-4 text-slate-800" />
                        <span className="text-xs font-bold tracking-wider text-slate-800 uppercase">
                          Header Themes
                        </span>
                      </div>
                      <span className="text-[11px] text-slate-400 font-medium">
                        {HEADER_THEMES.length} styles
                      </span>
                    </div>

                    {/* Header Section Visibility Toggle */}
                    <div className="p-3 bg-slate-50 border border-slate-200/80 rounded-xl flex items-center justify-between">
                      <div>
                        <div className="text-xs font-semibold text-slate-900">Header Visibility</div>
                        <div className="text-[11px] text-slate-500">Show or delete header navigation on this page</div>
                      </div>
                      <input
                        type="checkbox"
                        checked={showSiteHeader}
                        onChange={(e) => {
                          updateShowSiteHeader(e.target.checked);
                          showToast(e.target.checked ? "Header displayed" : "Header hidden");
                        }}
                        className="w-4 h-4 accent-slate-900 rounded cursor-pointer"
                      />
                    </div>

                    {/* Header Text Colour Control */}
                    <div className="p-3 bg-slate-50 border border-slate-200/80 rounded-xl space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-slate-900">Header Text Colour</span>
                        {headerData.textColor && (
                          <button
                            type="button"
                            onClick={() => {
                              updateHeaderData({ textColor: "" });
                              showToast("Header text colour reset to theme default");
                            }}
                            className="text-[10px] text-slate-500 hover:text-slate-800 font-medium"
                          >
                            Reset
                          </button>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        <label className="flex items-center gap-2 text-xs text-slate-600 cursor-pointer bg-white border border-slate-200 px-3 py-1.5 rounded-lg flex-1">
                          <input
                            type="color"
                            value={headerData.textColor || "#1f2937"}
                            onChange={(e) => updateHeaderData({ textColor: e.target.value })}
                            className="w-5 h-5 rounded cursor-pointer border-0 p-0"
                          />
                          <span className="font-mono text-xs uppercase">
                            {headerData.textColor || "Theme Default"}
                          </span>
                        </label>
                      </div>
                    </div>

                    {/* Header Theme Presets Grid */}
                    <div className="grid grid-cols-1 gap-2">
                      {HEADER_THEMES.map((th) => {
                        const isSelected = headerData.theme === th.id;
                        return (
                          <button
                            key={th.id}
                            type="button"
                            onClick={() => {
                              clearThemeStickers();
                              updateHeaderData({ theme: th.id });
                              showToast(`Header theme "${th.name}" applied`);
                            }}
                            className={`p-2.5 rounded-xl border text-left flex items-center gap-2.5 transition-all shadow-2xs ${
                              isSelected
                                ? "border-slate-900 bg-slate-50/80 ring-2 ring-slate-900/10 font-medium"
                                : "border-slate-200 hover:border-slate-300 hover:bg-slate-50"
                            }`}
                          >
                            <span
                              className="w-5 h-5 rounded-full border border-slate-300 shrink-0 shadow-2xs"
                              style={{ background: th.previewBg }}
                            />
                            <div className="min-w-0 flex-1">
                              <div className="text-xs font-semibold text-slate-900 truncate">{th.name}</div>
                              <div className="text-[10px] text-slate-400 truncate">{th.desc}</div>
                            </div>
                            {isSelected && <Check className="w-3.5 h-3.5 text-slate-900 shrink-0" />}
                          </button>
                        );
                      })}
                    </div>

                    {/* Custom Header Colors if Custom */}
                    {headerData.theme === "custom" && (
                      <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-2.5">
                        <div className="text-[11px] font-bold text-slate-700">Custom Header Colors</div>
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className="text-[10px] text-slate-500 block mb-1">Background</label>
                            <div className="flex items-center gap-1.5">
                              <input
                                type="color"
                                value={headerData.customBgColor}
                                onChange={(e) => updateHeaderData({ customBgColor: e.target.value })}
                                className="w-6 h-6 rounded cursor-pointer border-0 p-0"
                              />
                              <input
                                type="text"
                                value={headerData.customBgColor}
                                onChange={(e) => updateHeaderData({ customBgColor: e.target.value })}
                                className="w-full text-xs font-mono px-1.5 py-1 border rounded"
                              />
                            </div>
                          </div>
                          <div>
                            <label className="text-[10px] text-slate-500 block mb-1">Text Color</label>
                            <div className="flex items-center gap-1.5">
                              <input
                                type="color"
                                value={headerData.customTextColor || "#1e293b"}
                                onChange={(e) => updateHeaderData({ customTextColor: e.target.value, textColor: e.target.value })}
                                className="w-6 h-6 rounded cursor-pointer border-0 p-0"
                              />
                              <input
                                type="text"
                                value={headerData.customTextColor || "#1e293b"}
                                onChange={(e) => updateHeaderData({ customTextColor: e.target.value, textColor: e.target.value })}
                                className="w-full text-xs font-mono px-1.5 py-1 border rounded"
                              />
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Header Layout */}
                    <div>
                      <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                        Header Layout
                      </label>
                      <div className="grid grid-cols-2 gap-1.5">
                        {HEADER_LAYOUTS.map((lay) => {
                          const isSelected = headerData.layout === lay.id;
                          return (
                            <button
                              key={lay.id}
                              type="button"
                              onClick={() => {
                                updateHeaderData({ layout: lay.id });
                                showToast(`Header layout: ${lay.label}`);
                              }}
                              className={`py-1.5 px-2 rounded-lg text-xs font-medium border transition-all ${
                                isSelected
                                  ? "bg-slate-900 text-white border-slate-900 shadow-xs"
                                  : "border-slate-200 text-slate-700 hover:bg-slate-50"
                              }`}
                            >
                              {lay.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Header CTA & Tagline Toggles */}
                    <div className="space-y-2 pt-1 border-t border-slate-100">
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-slate-700 font-medium">Header CTA Button</span>
                        <input
                          type="checkbox"
                          checked={headerData.showCta}
                          onChange={(e) => updateHeaderData({ showCta: e.target.checked })}
                          className="w-4 h-4 accent-slate-900 rounded cursor-pointer"
                        />
                      </div>
                      {headerData.showCta && (
                        <div className="space-y-2 pt-1 pl-2 border-l-2 border-slate-300">
                          <input
                            type="text"
                            value={headerData.ctaText}
                            onChange={(e) => updateHeaderData({ ctaText: e.target.value })}
                            placeholder="Button label"
                            className="w-full text-xs border border-slate-200 rounded-lg px-2 py-1.5 outline-none focus:border-slate-400"
                          />
                          <div>
                            <label className="text-[11px] text-slate-500 block mb-1">Links to</label>
                            <select
                              value={headerData.ctaPageId || ""}
                              onChange={(e) => updateHeaderData({ ctaPageId: e.target.value || null })}
                              className="w-full text-xs border border-slate-200 rounded-lg px-2 py-1.5 outline-none focus:border-slate-400 bg-white"
                            >
                              <option value="">Auto-detect (Contact page, if any)</option>
                              {pages.map((p) => (
                                <option key={p.id} value={p.id}>
                                  {p.name}
                                </option>
                              ))}
                            </select>
                          </div>
                          <div className="grid grid-cols-4 gap-1">
                            {["solid", "outline", "pill", "gradient"].map((st) => (
                              <button
                                key={st}
                                type="button"
                                onClick={() => updateHeaderData({ ctaStyle: st })}
                                className={`py-1 text-[11px] capitalize rounded border ${
                                  headerData.ctaStyle === st
                                    ? "bg-slate-900 border-slate-900 text-white font-bold"
                                    : "border-slate-200 text-slate-600 hover:bg-slate-50"
                                }`}
                              >
                                {st}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}

                      <div className="flex items-center justify-between pt-1">
                        <span className="text-xs text-slate-700 font-medium">Brand Tagline</span>
                        <input
                          type="checkbox"
                          checked={headerData.showTagline}
                          onChange={(e) => updateHeaderData({ showTagline: e.target.checked })}
                          className="w-4 h-4 accent-slate-900 rounded cursor-pointer"
                        />
                      </div>
                      {headerData.showTagline && (
                        <input
                          type="text"
                          value={headerData.tagline}
                          onChange={(e) => updateHeaderData({ tagline: e.target.value })}
                          placeholder="Brand tagline"
                          className="w-full text-xs border border-slate-200 rounded-lg px-2 py-1.5 outline-none focus:border-slate-400"
                        />
                      )}
                    </div>
                  </div>
                )}

                {/* ── SECTION 2: HERO SECTION THEMES & PRESETS ── */}
                {(themesSubTab === "all" || themesSubTab === "hero") && (
                  <div className="border-t border-slate-100 pt-4 space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        <Sparkles className="w-4 h-4 text-slate-800" />
                        <span className="text-xs font-bold tracking-wider text-slate-800 uppercase">
                          Hero Banner Themes
                        </span>
                      </div>
                      <span className="text-[11px] text-slate-400 font-medium">
                        {HERO_THEMES.length} presets
                      </span>
                    </div>

                    {/* Hero Section Visibility Toggle */}
                    <div className="p-3 bg-slate-50 border border-slate-200/80 rounded-xl flex items-center justify-between">
                      <div>
                        <div className="text-xs font-semibold text-slate-900">Hero Section Visibility</div>
                        <div className="text-[11px] text-slate-500">Show or delete hero banner on this page</div>
                      </div>
                      <input
                        type="checkbox"
                        checked={showHero}
                        onChange={(e) => {
                          updateShowHero(e.target.checked);
                          showToast(e.target.checked ? "Hero section displayed" : "Hero section hidden");
                        }}
                        className="w-4 h-4 accent-slate-900 rounded cursor-pointer"
                      />
                    </div>

                    {/* Hero Text Colour Control */}
                    <div className="p-3 bg-slate-50 border border-slate-200/80 rounded-xl space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-slate-900">Hero Text Colour</span>
                        {heroData.textColor && (
                          <button
                            type="button"
                            onClick={() => {
                              updateHeroData({ textColor: "" });
                              showToast("Hero text colour reset to theme default");
                            }}
                            className="text-[10px] text-slate-500 hover:text-slate-800 font-medium"
                          >
                            Reset
                          </button>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        <label className="flex items-center gap-2 text-xs text-slate-600 cursor-pointer bg-white border border-slate-200 px-3 py-1.5 rounded-lg flex-1">
                          <input
                            type="color"
                            value={heroData.textColor || themeTextColor || "#000000"}
                            onChange={(e) => updateHeroData({ textColor: e.target.value })}
                            className="w-5 h-5 rounded cursor-pointer border-0 p-0"
                          />
                          <span className="font-mono text-xs uppercase">
                            {heroData.textColor || themeTextColor || "Theme Default"}
                          </span>
                        </label>
                      </div>
                    </div>

                    {/* Hero Theme Presets Grid */}
                    <div className="grid grid-cols-1 gap-2">
                      {HERO_THEMES.map((th) => {
                        const isSelected = heroData.theme === th.id;
                        return (
                          <button
                            key={th.id}
                            type="button"
                            onClick={() => {
                              clearThemeStickers();
                              updateHeroData({ theme: th.id });
                              showToast(`Hero theme "${th.name}" applied`);
                            }}
                            className={`p-2.5 rounded-xl border text-left flex items-center gap-2.5 transition-all shadow-2xs ${
                              isSelected
                                ? "border-slate-900 bg-slate-50/80 ring-2 ring-slate-900/10 font-medium"
                                : "border-slate-200 hover:border-slate-300 hover:bg-slate-50"
                            }`}
                          >
                            <span
                              className="w-5 h-5 rounded-full border border-slate-300 shrink-0 shadow-2xs"
                              style={{ background: th.previewBg }}
                            />
                            <div className="min-w-0 flex-1">
                              <div className="text-xs font-semibold text-slate-900 truncate">{th.name}</div>
                              <div className="text-[10px] text-slate-400 truncate">{th.desc}</div>
                            </div>
                            {isSelected && <Check className="w-3.5 h-3.5 text-slate-900 shrink-0" />}
                          </button>
                        );
                      })}
                    </div>

                    {/* Hero Layout */}
                    <div>
                      <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                        Hero Layout
                      </label>
                      <div className="grid grid-cols-2 gap-1.5">
                        {HERO_LAYOUTS.map((lay) => {
                          const isSelected = heroData.layout === lay.id;
                          return (
                            <button
                              key={lay.id}
                              type="button"
                              onClick={() => {
                                updateHeroData({ layout: lay.id });
                                showToast(`Hero layout: ${lay.label}`);
                              }}
                              className={`py-1.5 px-2 rounded-lg text-xs font-medium border transition-all ${
                                isSelected
                                  ? "bg-slate-900 text-white border-slate-900 shadow-xs"
                                  : "border-slate-200 text-slate-700 hover:bg-slate-50"
                              }`}
                            >
                              {lay.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Hero Height */}
                    <div>
                      <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                        Hero Height
                      </label>
                      <div className="grid grid-cols-4 gap-1.5">
                        {HERO_HEIGHTS.map((h) => {
                          const isSelected = heroData.height === h.id;
                          return (
                            <button
                              key={h.id}
                              type="button"
                              onClick={() => {
                                updateHeroData({ height: h.id });
                                showToast(`Hero height: ${h.label}`);
                              }}
                              className={`py-1.5 px-1 rounded-lg text-xs font-medium border transition-all text-center ${
                                isSelected
                                  ? "bg-slate-900 text-white border-slate-900 shadow-xs"
                                  : "border-slate-200 text-slate-700 hover:bg-slate-50"
                              }`}
                            >
                              {h.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Hero Elements Toggles */}
                    <div className="space-y-2 pt-1 border-t border-slate-100">
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-slate-700 font-medium">Hero Badge</span>
                        <input
                          type="checkbox"
                          checked={heroData.showBadge}
                          onChange={(e) => updateHeroData({ showBadge: e.target.checked })}
                          className="w-4 h-4 accent-slate-900 rounded cursor-pointer"
                        />
                      </div>
                      {heroData.showBadge && (
                        <input
                          type="text"
                          value={heroData.badgeText}
                          onChange={(e) => updateHeroData({ badgeText: e.target.value })}
                          placeholder="Badge text"
                          className="w-full text-xs border border-slate-200 rounded-lg px-2 py-1.5 outline-none focus:border-slate-400"
                        />
                      )}

                      <div className="flex items-center justify-between pt-1">
                        <span className="text-xs text-slate-700 font-medium">Hero Subtitle</span>
                        <input
                          type="checkbox"
                          checked={heroData.showSubtitle}
                          onChange={(e) => updateHeroData({ showSubtitle: e.target.checked })}
                          className="w-4 h-4 accent-slate-900 rounded cursor-pointer"
                        />
                      </div>
                      {heroData.showSubtitle && (
                        <textarea
                          rows={2}
                          value={heroData.subtitle}
                          onChange={(e) => updateHeroData({ subtitle: e.target.value })}
                          placeholder="Hero description"
                          className="w-full text-xs border border-slate-200 rounded-lg p-2 outline-none focus:border-slate-400 resize-none"
                        />
                      )}

                      <div className="flex items-center justify-between pt-1">
                        <span className="text-xs text-slate-700 font-medium">Primary CTA Button</span>
                        <input
                          type="checkbox"
                          checked={heroData.showPrimaryBtn}
                          onChange={(e) => updateHeroData({ showPrimaryBtn: e.target.checked })}
                          className="w-4 h-4 accent-slate-900 rounded cursor-pointer"
                        />
                      </div>
                      {heroData.showPrimaryBtn && (
                        <input
                          type="text"
                          value={heroData.primaryBtnText}
                          onChange={(e) => updateHeroData({ primaryBtnText: e.target.value })}
                          placeholder="Primary button text"
                          className="w-full text-xs border border-slate-200 rounded-lg px-2 py-1.5 outline-none focus:border-slate-400"
                        />
                      )}

                      <div className="flex items-center justify-between pt-1">
                        <span className="text-xs text-slate-700 font-medium">Secondary Button</span>
                        <input
                          type="checkbox"
                          checked={heroData.showSecondaryBtn}
                          onChange={(e) => updateHeroData({ showSecondaryBtn: e.target.checked })}
                          className="w-4 h-4 accent-slate-900 rounded cursor-pointer"
                        />
                      </div>
                      {heroData.showSecondaryBtn && (
                        <input
                          type="text"
                          value={heroData.secondaryBtnText}
                          onChange={(e) => updateHeroData({ secondaryBtnText: e.target.value })}
                          placeholder="Secondary button text"
                          className="w-full text-xs border border-slate-200 rounded-lg px-2 py-1.5 outline-none focus:border-slate-400"
                        />
                      )}

                      {/* Split Showcase Card options when layout is split */}
                      {heroData.layout === "split" && (
                        <div className="pt-2 border-t border-slate-100 space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="text-xs text-slate-700 font-medium">Showcase Spotlight Card</span>
                            <input
                              type="checkbox"
                              checked={heroData.showSpotlight !== false}
                              onChange={(e) => updateHeroData({ showSpotlight: e.target.checked })}
                              className="w-4 h-4 accent-slate-900 rounded cursor-pointer"
                            />
                          </div>
                          {heroData.showSpotlight !== false && (
                            <div className="space-y-2 pt-1 bg-slate-50 p-2.5 rounded-xl border border-slate-200/80">
                              <div>
                                <label className="text-[10px] uppercase font-bold text-slate-500">Spotlight Tagline</label>
                                <input
                                  type="text"
                                  value={heroData.spotlightTag || ""}
                                  onChange={(e) => updateHeroData({ spotlightTag: e.target.value })}
                                  placeholder="Featured Spotlight"
                                  className="w-full text-xs border border-slate-200 rounded-lg px-2 py-1 bg-white outline-none focus:border-slate-400"
                                />
                              </div>
                              <div>
                                <label className="text-[10px] uppercase font-bold text-slate-500">Card Title</label>
                                <input
                                  type="text"
                                  value={heroData.spotlightTitle ?? ""}
                                  onChange={(e) => updateHeroData({ spotlightTitle: e.target.value })}
                                  placeholder={siteName || "The Grand Azure"}
                                  className="w-full text-xs border border-slate-200 rounded-lg px-2 py-1 bg-white outline-none focus:border-slate-400"
                                />
                              </div>
                              <div>
                                <label className="text-[10px] uppercase font-bold text-slate-500">Description</label>
                                <textarea
                                  rows={2}
                                  value={heroData.spotlightDesc || ""}
                                  onChange={(e) => updateHeroData({ spotlightDesc: e.target.value })}
                                  placeholder="Curated culinary elegance, crafted with passion and precision."
                                  className="w-full text-xs border border-slate-200 rounded-lg p-2 bg-white outline-none focus:border-slate-400 resize-none"
                                />
                              </div>
                              <div className="grid grid-cols-2 gap-1.5">
                                <div>
                                  <label className="text-[10px] uppercase font-bold text-slate-500">Info Note</label>
                                  <input
                                    type="text"
                                    value={heroData.spotlightInfo || ""}
                                    onChange={(e) => updateHeroData({ spotlightInfo: e.target.value })}
                                    placeholder="Open Everyday"
                                    className="w-full text-xs border border-slate-200 rounded-lg px-2 py-1 bg-white outline-none focus:border-slate-400"
                                  />
                                </div>
                                <div>
                                  <label className="text-[10px] uppercase font-bold text-slate-500">Action Text</label>
                                  <input
                                    type="text"
                                    value={heroData.spotlightAction || ""}
                                    onChange={(e) => updateHeroData({ spotlightAction: e.target.value })}
                                    placeholder="Reserve Table →"
                                    className="w-full text-xs border border-slate-200 rounded-lg px-2 py-1 bg-white outline-none focus:border-slate-400"
                                  />
                                </div>
                              </div>
                              <div>
                                <label className="text-[10px] uppercase font-bold text-slate-500">Action Link URL</label>
                                <input
                                  type="text"
                                  value={heroData.spotlightActionUrl || "#"}
                                  onChange={(e) => updateHeroData({ spotlightActionUrl: e.target.value })}
                                  placeholder="#reservations or https://..."
                                  className="w-full text-xs border border-slate-200 rounded-lg px-2 py-1 bg-white outline-none focus:border-slate-400"
                                />
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Hero Photo & Background */}
                    <div className="border-t border-slate-100 pt-3 space-y-2.5">
                      <div className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                        Hero Photo & Scrim
                      </div>
                      {heroImage ? (
                        <div>
                          <button
                            onClick={() => openFileBrowser((dataUrl) => setHeroImage(dataUrl))}
                            className="relative group/hphoto w-full aspect-[16/7] rounded-xl bg-cover bg-center border border-slate-200 block overflow-hidden shadow-xs"
                            style={{ backgroundImage: `url(${heroImage})` }}
                            title="Replace hero photo"
                          >
                            <span className="absolute inset-0 rounded-xl bg-black/35 flex items-center justify-center opacity-0 group-hover/hphoto:opacity-100 transition-all">
                              <span className="flex items-center gap-1.5 bg-white/95 px-3 py-1.5 rounded-full text-xs text-slate-800 shadow font-medium">
                                <Pencil className="w-3 h-3" /> Replace photo
                              </span>
                            </span>
                          </button>
                          <div className="flex items-center justify-between mt-2">
                            <button
                              onClick={() => {
                                const prev = heroImage;
                                setHeroImage(null);
                                showToast("Hero photo removed", () => setHeroImage(prev));
                              }}
                              className="flex items-center gap-1 text-xs text-rose-600 hover:text-rose-700 font-medium"
                            >
                              <Trash2 className="w-3.5 h-3.5" /> Remove photo
                            </button>
                            <span className="text-[11px] text-slate-500">
                              Scrim: {heroData.overlayOpacity ?? 60}%
                            </span>
                          </div>
                          <input
                            type="range"
                            min="0"
                            max="90"
                            step="5"
                            value={heroData.overlayOpacity ?? 60}
                            onChange={(e) => updateHeroData({ overlayOpacity: parseInt(e.target.value, 10) })}
                            className="w-full accent-slate-900 h-1.5 bg-slate-200 rounded-lg cursor-pointer mt-1"
                          />
                        </div>
                      ) : (
                        <button
                          onClick={() => openFileBrowser((dataUrl) => setHeroImage(dataUrl))}
                          className="w-full aspect-[16/7] rounded-xl border border-dashed border-slate-300 flex flex-col items-center justify-center gap-2 text-slate-400 hover:border-slate-800 hover:text-slate-800 hover:bg-slate-50 transition-all"
                        >
                          <ImageIcon className="w-5 h-5" />
                          <span className="text-xs font-medium">Browse for hero background photo</span>
                        </button>
                      )}
                    </div>

                    {/* Hero Video & Background */}
                    <div className="border-t border-slate-100 pt-3 space-y-2.5">
                      <div className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                        Hero Background Video
                      </div>
                      {heroVideo ? (
                        <div>
                          <div className="relative w-full aspect-[16/7] rounded-xl border border-slate-200 overflow-hidden shadow-xs bg-black">
                            <video
                              src={heroVideo}
                              className="w-full h-full object-cover"
                              muted
                              loop
                              autoPlay
                              playsInline
                            />
                          </div>
                          <div className="flex items-center justify-between mt-2">
                            <button
                              onClick={() => {
                                const prev = heroVideo;
                                setHeroVideo(null);
                                showToast("Hero video removed", () => setHeroVideo(prev));
                              }}
                              className="flex items-center gap-1 text-xs text-rose-600 hover:text-rose-700 font-medium"
                            >
                              <Trash2 className="w-3.5 h-3.5" /> Remove video
                            </button>
                            <button
                              onClick={() => openFileBrowser((dataUrl) => setHeroVideo(dataUrl), "video/*")}
                              className="text-xs text-slate-700 hover:text-slate-900 font-medium"
                            >
                              Replace video
                            </button>
                          </div>
                          <p className="text-[11px] text-slate-400 mt-1">
                            Video plays behind the hero content; the scrim opacity above still applies on top of it.
                          </p>
                        </div>
                      ) : (
                        <button
                          onClick={() => openFileBrowser((dataUrl) => setHeroVideo(dataUrl), "video/*")}
                          className="w-full aspect-[16/7] rounded-xl border border-dashed border-slate-300 flex flex-col items-center justify-center gap-2 text-slate-400 hover:border-slate-800 hover:text-slate-800 hover:bg-slate-50 transition-all"
                        >
                          <Video className="w-5 h-5" />
                          <span className="text-xs font-medium">Browse for hero background video</span>
                          <span className="text-[10px] text-slate-300">MP4 recommended, up to {MAX_VIDEO_SIZE_MB}MB</span>
                        </button>
                      )}
                    </div>
                  </div>
                )}

                {/* ── SECTION 3: TYPOGRAPHY & FONT STYLES ── */}
                {(themesSubTab === "all" || themesSubTab === "typography") && (
                  <div className="border-t border-slate-100 pt-4 space-y-5">
                    {/* Text Style (Font Family) */}
                    <div>
                      <div className="flex items-center justify-between mb-2.5">
                        <div className="flex items-center gap-1.5">
                          <Type className="w-4 h-4 text-slate-800" />
                          <span className="text-xs font-bold tracking-wider text-slate-700 uppercase">
                            Font Style
                          </span>
                        </div>
                        <span className="text-xs text-slate-400 font-medium">{THEME_FONTS.length} styles</span>
                      </div>

                      <div className="grid grid-cols-2 gap-2.5">
                        {THEME_FONTS.map((f) => {
                          const isActive = themeFont === f.id;
                          return (
                            <button
                              key={f.id}
                              onClick={() => updateThemeFont(f.id)}
                              className={`relative text-left p-3 rounded-xl border transition-all shadow-2xs group ${
                                isActive
                                  ? "border-slate-900 bg-slate-50/80 ring-2 ring-slate-900/10"
                                  : "border-slate-200 hover:border-slate-300 hover:bg-slate-50"
                              }`}
                            >
                              <div className="flex items-center justify-between mb-1">
                                <span
                                  className={`text-2xl leading-none font-medium transition-transform group-hover:scale-105 ${
                                    isActive ? "text-slate-900 font-bold" : "text-slate-700"
                                  }`}
                                  style={{ fontFamily: f.family }}
                                >
                                  {f.preview}
                                </span>
                                {isActive && (
                                  <div className="w-4 h-4 rounded-full bg-slate-900 text-white flex items-center justify-center">
                                    <Check className="w-2.5 h-2.5 stroke-[3]" />
                                  </div>
                                )}
                              </div>
                              <div
                                className="font-semibold text-xs text-slate-900 truncate"
                                style={{ fontFamily: f.family }}
                              >
                                {f.name}
                              </div>
                              <div className="text-[10px] text-slate-400 truncate mt-0.5">{f.category}</div>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Title Text Size */}
                    <div className="border-t border-slate-100 pt-4">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-1.5">
                          <CaseUpper className="w-4 h-4 text-slate-800" />
                          <span className="text-xs font-bold tracking-wider text-slate-700 uppercase">
                            Title Size
                          </span>
                        </div>
                        <span className="text-xs font-semibold text-slate-900 bg-slate-100 px-2 py-0.5 rounded-full">
                          {themeTitleSize} px
                        </span>
                      </div>

                      <div className="grid grid-cols-4 gap-1.5 mb-3">
                        {TITLE_SIZE_PRESETS.map((p) => {
                          const isSelected = themeTitleSize === p.value;
                          return (
                            <button
                              type="button"
                              key={p.value}
                              onClick={() => {
                                updateThemeTitleSize(p.value);
                                showToast(`Title size set to ${p.value}px`);
                              }}
                              className={`py-1.5 px-2 rounded-lg text-xs font-semibold transition-all ${
                                isSelected
                                  ? "bg-slate-900 text-white shadow-xs"
                                  : "bg-slate-100 hover:bg-slate-200 text-slate-700"
                              }`}
                            >
                              {p.label}
                            </button>
                          );
                        })}
                      </div>

                      <div className="flex items-center gap-3">
                        <span className="text-[11px] text-slate-400 font-medium">28px</span>
                        <input
                          type="range"
                          min="28"
                          max="96"
                          step="2"
                          value={themeTitleSize}
                          onChange={(e) => updateThemeTitleSize(parseInt(e.target.value, 10))}
                          className="flex-1 accent-slate-900 cursor-pointer h-1.5 bg-slate-200 rounded-lg appearance-none"
                        />
                        <span className="text-[11px] text-slate-400 font-medium">96px</span>
                      </div>
                    </div>

                    {/* Font Weight & Italic */}
                    <div className="border-t border-slate-100 pt-4">
                      <div className="text-xs font-bold tracking-wider text-slate-700 uppercase mb-2.5">
                        Font Weight & Style
                      </div>
                      <div className="flex gap-1.5 flex-wrap mb-2.5">
                        {FONT_WEIGHT_OPTIONS.map((w) => {
                          const isSelected = themeFontWeight === w.value;
                          return (
                            <button
                              type="button"
                              key={w.value}
                              onClick={() => {
                                updateThemeFontWeight(w.value);
                                showToast(`Weight: ${w.label}`);
                              }}
                              className={`flex-1 min-w-[50px] py-1.5 text-xs rounded-lg font-semibold transition-all text-center ${
                                isSelected
                                  ? "bg-slate-900 text-white shadow-xs"
                                  : "bg-slate-100 hover:bg-slate-200 text-slate-700"
                              }`}
                              style={{ fontWeight: w.value }}
                            >
                              {w.label}
                            </button>
                          );
                        })}
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          const next = themeFontStyle === "italic" ? "normal" : "italic";
                          updateThemeFontStyle(next);
                          showToast(next === "italic" ? "Italic style enabled" : "Normal font style");
                        }}
                        className={`w-full py-2 px-3 rounded-lg text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 ${
                          themeFontStyle === "italic"
                            ? "bg-slate-900 text-white"
                            : "bg-slate-100 hover:bg-slate-200 text-slate-700"
                        }`}
                      >
                        <span className="italic font-serif">I</span>
                        <span>{themeFontStyle === "italic" ? "Italic (Active)" : "Italic (Off)"}</span>
                      </button>
                    </div>

                    {/* Body Text Size */}
                    <div className="border-t border-slate-100 pt-4">
                      <div className="text-xs font-bold tracking-wider text-slate-700 uppercase mb-2.5">
                        Body Text Size
                      </div>
                      <div className="grid grid-cols-3 gap-1.5">
                        {BODY_SIZE_PRESETS.map((b) => {
                          const isSelected = themeBodySize === b.value;
                          return (
                            <button
                              type="button"
                              key={b.value}
                              onClick={() => {
                                updateThemeBodySize(b.value);
                                showToast(`Body text: ${b.label}`);
                              }}
                              className={`py-2 px-2.5 rounded-xl border text-left transition-all ${
                                isSelected
                                  ? "border-slate-900 bg-slate-50 text-slate-900 ring-1 ring-slate-900/10 font-medium"
                                  : "border-slate-200 hover:bg-slate-50 text-slate-700"
                              }`}
                            >
                              <div className="font-semibold text-xs">{b.label}</div>
                              <div className="text-[10px] text-slate-400">{b.desc}</div>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Text Colour */}
                    <div className="border-t border-slate-100 pt-4">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-1.5">
                          <TextColorIcon className="w-4 h-4 text-slate-800" />
                          <span className="text-xs font-bold tracking-wider text-slate-700 uppercase">Text Colour</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <span
                            className="w-3.5 h-3.5 rounded-full border border-slate-300 shadow-xs"
                            style={{ backgroundColor: themeTextColor }}
                          />
                          <span className="text-xs font-mono text-slate-500 uppercase">{themeTextColor}</span>
                        </div>
                      </div>

                      <div className="flex gap-2 flex-wrap mb-3">
                        {TEXT_COLOR_PRESETS.map((c) => (
                          <button
                            type="button"
                            key={c}
                            onClick={() => updateThemeTextColor(c)}
                            className={`w-7 h-7 rounded-full border shadow-2xs transition-transform hover:scale-110 flex items-center justify-center ${
                              themeTextColor.toLowerCase() === c.toLowerCase()
                                ? "border-slate-900 ring-2 ring-slate-900/20 scale-110"
                                : "border-slate-200"
                            }`}
                            style={{ backgroundColor: c }}
                            title={c}
                          >
                            {themeTextColor.toLowerCase() === c.toLowerCase() && (
                              <Check className={`w-3.5 h-3.5 ${c === "#ffffff" || c === "#f8fafc" ? "text-black" : "text-white"}`} />
                            )}
                          </button>
                        ))}
                      </div>

                      <div className="flex items-center gap-2">
                        <label className="flex items-center gap-2 text-xs text-slate-600 cursor-pointer bg-slate-50 hover:bg-slate-100 border border-slate-200 px-3 py-1.5 rounded-xl flex-1 transition-colors">
                          <input
                            type="color"
                            value={themeTextColor}
                            onChange={(e) => updateThemeTextColor(e.target.value)}
                            className="w-5 h-5 rounded cursor-pointer border-0 p-0 bg-transparent"
                          />
                          <span className="font-medium">Custom colour</span>
                        </label>
                        <button
                          type="button"
                          onClick={() => updateThemeTextColor("#000000")}
                          className="text-xs text-slate-500 hover:text-slate-800 px-2 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 font-medium"
                          title="Reset text colour to black"
                        >
                          Reset
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {/* Reset All Theme Defaults */}
                <div className="border-t border-slate-100 pt-5 pb-2">
                  <button
                    type="button"
                    onClick={() => {
                      updateThemeFont("google-sans");
                      updateThemeTitleSize(56);
                      updateThemeFontWeight("300");
                      updateThemeFontStyle("normal");
                      updateThemeBodySize("text-base");
                      updateThemeTextColor("#000000");
                      updateHeaderData({
                        theme: "minimal",
                        layout: "standard",
                        showTagline: false,
                        showCta: true,
                        ctaText: "Get in Touch",
                        ctaStyle: "solid",
                        isSticky: false,
                      });
                      updateHeroData({
                        theme: "midnight",
                        layout: "center",
                        height: "medium",
                        showBadge: true,
                        showSubtitle: true,
                        showPrimaryBtn: true,
                        showSecondaryBtn: true,
                        overlayOpacity: 60,
                      });
                      setHeroColor(initialHeroColor || "#2f3b40");
                      updateSiteBgColor("#ffffff");
                      updateShowHero(true);
                      updateShowSiteHeader(true);
                      resetHeroTitlePos();
                      resetHeroSubtitlePos();
                      resetHeroBadgePos();
                      resetHeroButtonsPos();
                      resetHeroSiteNamePos();
                      resetHeroSpotlightPos();
                      clearThemeStickers();
                      showToast("All themes & settings reset to defaults");
                    }}
                    className="w-full py-2.5 px-3 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-600 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors shadow-2xs"
                  >
                    <RotateCcw className="w-3.5 h-3.5" /> Reset all themes to defaults
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Floating Toast Notification with Undo */}
      {toast && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-slate-900 text-white text-xs sm:text-sm font-medium px-4 py-2.5 rounded-xl shadow-2xl z-50 flex items-center gap-3 animate-in fade-in slide-in-from-bottom-2 duration-150 border border-slate-700/50">
          <span>{typeof toast === "string" ? toast : toast.message}</span>
          {toast.onUndo && (
            <button
              onClick={() => {
                toast.onUndo();
                setToast(null);
              }}
              className="text-blue-400 hover:text-blue-300 font-semibold text-xs uppercase tracking-wider pl-2 border-l border-slate-700"
            >
              Undo
            </button>
          )}
        </div>
      )}

      {/* Share modal */}
      {modal === "share" && (
        <Modal title="Share with people" onClose={() => setModal(null)}>
          <input
            value={inviteEmail}
            onChange={(e) => setInviteEmail(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && sendInvite()}
            placeholder="Add people by email"
            className="w-full mb-2 border border-slate-200 rounded-xl px-3.5 py-2 text-xs sm:text-sm outline-none focus:border-slate-400"
          />
          <div className="flex gap-2 mb-1.5">
            <select
              value={inviteRole}
              onChange={(e) => setInviteRole(e.target.value)}
              title="Permission this person gets on the site"
              data-bs-toggle="tooltip"
              data-bs-placement="top"
              className="flex-1 border border-slate-200 rounded-xl px-3.5 py-2 text-xs sm:text-sm outline-none focus:border-slate-400 bg-white cursor-pointer"
            >
              <option value="Editor">Editor</option>
              <option value="Viewer">Viewer</option>
            </select>
            <button onClick={sendInvite} className="w-28 shrink-0 px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl flex items-center justify-center gap-1.5 text-xs sm:text-sm font-semibold transition-all shadow-xs active:scale-95">
              <Send className="w-3.5 h-3.5" /> Send
            </button>
          </div>
          <p className="text-[11px] text-slate-400 mb-4">
            Editors can make changes to the site; Viewers can only preview it.
          </p>

          {collaborators.length > 0 ? (
            <div className="space-y-1.5 mb-4">
              {collaborators.map((collab, i) => {
                const { email, role } = typeof collab === "string" ? { email: collab, role: "Editor" } : collab;
                return (
                  <div key={i} className="flex items-center justify-between gap-2 text-xs text-slate-700 py-2 px-3 rounded-xl hover:bg-slate-50 border border-slate-200/80">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-6 h-6 rounded-full bg-slate-900 text-white flex items-center justify-center text-[11px] font-bold shrink-0">
                        {email[0]?.toUpperCase()}
                      </div>
                      <span className="truncate font-medium">{email}</span>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <select
                        value={role}
                        onChange={(e) => {
                          const newRole = e.target.value;
                          setCollaborators((c) => c.map((item, idx) => {
                            if (idx !== i) return item;
                            const cur = typeof item === "string" ? { email: item, role: "Editor" } : item;
                            return { ...cur, role: newRole };
                          }));
                        }}
                        title="Change this person's permission"
                        data-bs-toggle="tooltip"
                        data-bs-placement="top"
                        className="w-20 shrink-0 border border-slate-200 rounded-lg px-2 py-1 text-[11px] font-semibold outline-none focus:border-slate-400 bg-white cursor-pointer text-slate-600"
                      >
                        <option value="Editor">Editor</option>
                        <option value="Viewer">Viewer</option>
                      </select>
                      <button
                        onClick={() => {
                          setCollaborators((c) => c.filter((_, idx) => idx !== i));
                          showToast(`Removed ${email}`);
                        }}
                        className="w-6 h-6 rounded-lg hover:bg-rose-50 hover:text-rose-600 text-slate-400 flex items-center justify-center transition-colors"
                        title="Remove collaborator"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="text-xs text-slate-400 py-2 mb-2">No one else has access yet. Invite collaborators above.</p>
          )}

          {/* General access — Google Docs-style link permissions, right inside Share */}
          <div className="pt-3 border-t border-slate-100">
            <div className="flex items-center gap-1.5 mb-2">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">General access</p>
              <span
                className="text-slate-400"
                data-bs-toggle="tooltip"
                data-bs-placement="top"
                title="Controls who else, beyond the people invited above, can open this site"
              >
                <AlertCircle className="w-3 h-3" />
              </span>
            </div>
            <div className="flex items-center gap-2">
              <select
                value={visibility}
                onChange={(e) => setVisibility(e.target.value)}
                className="flex-1 border border-slate-200 rounded-xl px-3.5 py-2 text-xs sm:text-sm outline-none focus:border-slate-400 bg-white cursor-pointer"
              >
                <option>Restricted</option>
                <option>Anyone with the link</option>
                <option>Public on the web</option>
              </select>
              {visibility !== "Restricted" && (
                <select
                  value={linkAccessRole}
                  onChange={(e) => setLinkAccessRole(e.target.value)}
                  title="Permission granted to anyone who opens the link"
                  data-bs-toggle="tooltip"
                  data-bs-placement="top"
                  className="w-28 shrink-0 border border-slate-200 rounded-xl px-2.5 py-2 text-xs sm:text-sm outline-none focus:border-slate-400 bg-white cursor-pointer"
                >
                  <option value="Viewer">Viewer</option>
                  <option value="Editor">Editor</option>
                </select>
              )}
            </div>
            <p className="text-[11px] text-slate-400 mt-1.5">
              {visibility === "Restricted"
                ? "Only people added above can open this site."
                : `Anyone with the link can open it as ${linkAccessRole === "Editor" ? "an Editor" : "a Viewer"}.`}
            </p>
          </div>
        </Modal>
      )}

      {/* Settings modal */}
      {modal === "settings" && (
        <Modal title="Site settings" onClose={() => setModal(null)}>
          {/* Brand Logo Section */}
          <div className="mb-4 p-3 bg-slate-50 border border-slate-200/80 rounded-2xl">
            <div className="flex items-center justify-between mb-2">
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                Brand Logo
              </label>
              <span className="text-[10px] text-slate-400">Header &amp; Branding</span>
            </div>
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-11 h-11 rounded-xl bg-white border border-slate-200 shadow-2xs flex items-center justify-center overflow-hidden p-1">
                  {logo ? (
                    <img src={logo} alt="Brand Logo" className="w-full h-full object-contain" />
                  ) : (
                    <Upload className="w-4 h-4 text-slate-400" />
                  )}
                </div>
                <div>
                  <div className="text-xs font-bold text-slate-800">
                    {logo ? "Custom Logo Configured" : "No Custom Logo"}
                  </div>
                  <div className="text-[11px] text-slate-500">
                    {logo ? "Displayed on site header" : "Upload an emblem or monogram"}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setSiteLogoModalOpen(true)}
                  className="px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition-all shadow-xs flex items-center gap-1 cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>{logo ? "Change" : "Upload Logo"}</span>
                </button>
                {logo && (
                  <button
                    type="button"
                    onClick={() => {
                      updateLogo(null);
                      showToast("Brand logo removed");
                    }}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                    title="Remove logo"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          </div>

          <label className="block text-xs font-semibold text-slate-600 mb-1">Site name</label>
          <input
            value={siteName}
            onChange={(e) => setSiteName(e.target.value)}
            className="w-full border border-slate-200 rounded-xl px-3.5 py-2 text-xs sm:text-sm outline-none focus:border-slate-400 mb-4"
          />
          <label className="block text-xs font-semibold text-slate-600 mb-1">Visibility</label>
          <select
            value={visibility}
            onChange={(e) => setVisibility(e.target.value)}
            className="w-full border border-slate-200 rounded-xl px-3.5 py-2 text-xs sm:text-sm outline-none focus:border-slate-400 mb-5 bg-white cursor-pointer"
          >
            <option>Restricted</option>
            <option>Anyone with the link</option>
            <option>Public on the web</option>
          </select>
          <button
            onClick={() => { setModal(null); showToast("Settings saved"); }}
            className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs sm:text-sm font-semibold transition-all shadow-xs active:scale-95"
          >
            Save Settings
          </button>
        </Modal>
      )}

      {/* Dedicated Site Logo Upload Modal */}
      <SiteLogoUploadModal
        isOpen={siteLogoModalOpen}
        onClose={() => setSiteLogoModalOpen(false)}
        currentLogo={logo}
        onSaveLogo={(newLogo) => {
          updateLogo(newLogo);
          updateHeaderData({ showLogo: true });
          showToast("Brand logo updated successfully");
        }}
        onRemoveLogo={() => {
          updateLogo(null);
          showToast("Brand logo removed");
        }}
      />

      {/* Version history modal */}
      {modal === "history" && (
        <Modal title="Version history" onClose={() => setModal(null)}>
          <ul className="text-xs text-slate-600 space-y-3">
            <li className="flex justify-between font-medium items-center p-2 rounded-lg bg-slate-50 border border-slate-200/60">
              <span className="font-semibold text-slate-900">Current version</span>
              <span className="text-slate-400 text-[11px]">Just now</span>
            </li>
            {blocks.length > 0 && (
              <li className="flex justify-between font-medium items-center p-2 rounded-lg hover:bg-slate-50">
                <span>{blocks.length} block{blocks.length > 1 ? "s" : ""} active</span>
                <span className="text-slate-400 text-[11px]">This session</span>
              </li>
            )}
            <li className="flex justify-between font-medium items-center p-2 rounded-lg hover:bg-slate-50">
              <span>Site created</span>
              <span className="text-slate-400 text-[11px]">Today</span>
            </li>
          </ul>
        </Modal>
      )}

      {/* Stickers & DuoTone Icons Collection Modal */}
      {iconsModalOpen && (
        <IconsAndStickersModal
          onClose={() => setIconsModalOpen(false)}
          onInsert={(preset, overrides) => {
            insertSticker(preset, overrides);
            setIconsModalOpen(false);
          }}
        />
      )}

      {/* Connect Custom Domain Modal */}
      <ConnectDomainModal
        isOpen={domainModalOpen}
        onClose={() => setDomainModalOpen(false)}
        currentDomain={customDomain}
        onSaveDomain={handleSaveDomain}
        siteName={siteName}
      />

      {/* Publish Modal — collects a required subdomain (and optional custom domain) before going live */}
      {publishModalOpen && (
        <Modal title="Publish your website" onClose={() => setPublishModalOpen(false)}>
          <form onSubmit={confirmPublish} className="space-y-4">
            <div>
              <label className="flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                <span>Subdomain</span>
                <span
                  className="text-rose-500"
                  data-bs-toggle="tooltip"
                  data-bs-placement="top"
                  title="This field is required — your site needs a subdomain to go live"
                >
                  *
                </span>
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={subdomain}
                  onChange={(e) => {
                    setSubdomain(e.target.value);
                    if (publishError) setPublishError("");
                  }}
                  placeholder="e.g. lumina-artisan-cafe"
                  required
                  className={`w-full pl-3 pr-24 py-2.5 text-xs sm:text-sm border rounded-xl outline-none focus:ring-2 transition-all font-medium text-slate-800 ${
                    publishError ? "border-rose-400 focus:border-rose-500 focus:ring-rose-500/20" : "border-slate-200 focus:border-blue-500 focus:ring-blue-500/20"
                  }`}
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[11px] text-slate-400 font-mono">
                  .sitesapp.io
                </span>
              </div>
              {publishError ? (
                <p className="mt-1.5 text-[11px] text-rose-600 font-medium">{publishError}</p>
              ) : (
                <p className="mt-1.5 text-[11px] text-slate-400">Your free live link — always included.</p>
              )}
            </div>

            <div>
              <label className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                <span>Custom Domain</span>
                <span className="normal-case font-medium text-slate-400">(optional)</span>
                <span
                  className="text-slate-400"
                  data-bs-toggle="tooltip"
                  data-bs-placement="top"
                  title="Connect a domain you already own instead of using the free subdomain"
                >
                  <AlertCircle className="w-3 h-3" />
                </span>
              </label>
              <input
                type="text"
                value={customDomain}
                onChange={(e) => setCustomDomain(e.target.value)}
                placeholder="e.g. www.luminaartisancafe.com"
                className="w-full px-3 py-2.5 text-xs sm:text-sm border border-slate-200 rounded-xl outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all font-medium text-slate-800"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setPublishModalOpen(false)}
                className="px-3.5 py-2 text-xs font-semibold text-slate-600 hover:text-slate-800 rounded-xl border border-slate-200 hover:bg-slate-50 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-xs active:scale-95 transition-all flex items-center gap-1.5"
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                <span>Publish</span>
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* Section Background Customization Modal */}
      <SectionBackgroundModal
        isOpen={Boolean(activeSectionBgBlock)}
        onClose={() => setActiveSectionBgBlock(null)}
        block={activeSectionBgBlock}
        onUpdateBlock={(updater) => {
          if (!activeSectionBgBlock) return;
          updateBlock(activeSectionBgBlock.id, updater);
          setActiveSectionBgBlock((prev) => (prev ? { ...prev, ...updater(prev) } : null));
        }}
      />

      {/* In-app prompt dialog — replaces the native browser "localhost says"
          popup for every URL/name entry across the editor. */}
      {promptState && (
        <Modal title="Enter a value" onClose={() => resolvePrompt(null)}>
          <p className="text-xs text-slate-500 mb-3 whitespace-pre-line">{promptState.message}</p>
          <input
            autoFocus
            value={promptValue}
            onChange={(e) => setPromptValue(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") resolvePrompt(promptValue);
              if (e.key === "Escape") resolvePrompt(null);
            }}
            className="w-full border border-slate-200 rounded-xl px-3.5 py-2 text-xs sm:text-sm outline-none focus:border-slate-400 mb-4"
          />
          <div className="flex justify-end gap-2">
            <button
              onClick={() => resolvePrompt(null)}
              className="px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold text-slate-600 hover:bg-slate-100 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={() => resolvePrompt(promptValue)}
              className="px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-slate-900 hover:bg-slate-800 text-white transition-all shadow-xs active:scale-95"
            >
              OK
            </button>
          </div>
        </Modal>
      )}
    </div>
    </PromptContext.Provider>
  );
}

function Modal({ title, onClose, children }) {
  return (
    <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center z-50 p-4" onClick={onClose}>
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6 border border-slate-200/90 animate-in zoom-in-95 duration-150"
      >
        <div className="flex items-center justify-between mb-4 pb-2 border-b border-slate-100">
          <h3 className="text-sm sm:text-base font-bold text-slate-900">{title}</h3>
          <button onClick={onClose} className="w-7 h-7 rounded-lg hover:bg-slate-100 flex items-center justify-center text-slate-400 hover:text-slate-700 transition-colors">
            <X className="w-4 h-4" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

/**
 * IconsAndStickersModal
 * Inspired by the user reference screenshots:
 * - DuoTone Vector Icon Collection browser (Search, Categories, Card Grid)
 * - Deep navy inspector card with live sticker preview, peeled badge text customizer, and 1-click insert!
 */
function IconsAndStickersModal({ onClose, onInsert }) {
  const [activeCategory, setActiveCategory] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedItem, setSelectedItem] = useState(() => STICKERS_AND_ICONS_DATA[0]);

  // Live overrides for inspector
  const [companyName, setCompanyName] = useState("COMPANY NAME");
  const [slogan, setSlogan] = useState("YOUR SLOGAN GOES HERE");
  const [estYear, setEstYear] = useState("EST. 2026");
  const [accentColor, setAccentColor] = useState("#00e5a3");
  const [strokeColor, setStrokeColor] = useState("#0d1b2a");
  const [fillColor, setFillColor] = useState("#ffffff");
  const [tilt, setTilt] = useState(-3);
  const [size, setSize] = useState("md");

  // When selection changes, update defaults
  const handleSelectItem = (item) => {
    setSelectedItem(item);
    if (item.accent) setAccentColor(item.accent);
    if (item.stroke) setStrokeColor(item.stroke);
    if (item.fill) setFillColor(item.fill);
  };

  const filteredItems = STICKERS_AND_ICONS_DATA.filter((item) => {
    const matchesCat =
      activeCategory === "all"
        ? true
        : item.category === activeCategory;
    const matchesSearch =
      !searchQuery.trim() ||
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (item.tags && item.tags.some((t) => t.toLowerCase().includes(searchQuery.toLowerCase())));
    return matchesCat && matchesSearch;
  });

  const isSticker = selectedItem?.type === "sticker";

  return (
    <div
      className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-3xl shadow-2xl w-full max-w-5xl h-[88vh] max-h-[760px] flex flex-col overflow-hidden border border-slate-200 animate-in zoom-in-95 duration-200"
      >
        {/* Top Header Bar */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between gap-4 shrink-0 bg-slate-50/50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-teal-500 to-emerald-400 text-white flex items-center justify-center shadow-md shadow-teal-500/20">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900 leading-tight">Icons & Stickers Collection</h2>
              <p className="text-xs text-slate-500">Vector duo-tone icons & realistic peeled badge stickers</p>
            </div>
          </div>

          {/* Search bar */}
          <div className="relative flex-1 max-w-xs">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={`Search ${STICKERS_AND_ICONS_DATA.length} assets...`}
              className="w-full pl-9 pr-3 py-1.5 text-xs rounded-xl bg-white border border-slate-200 focus:outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-100 transition-all placeholder:text-slate-400 text-slate-800"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-slate-600 bg-slate-100 px-2.5 py-1 rounded-full border border-slate-200">
              {filteredItems.length} items
            </span>
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-xl hover:bg-slate-200/80 flex items-center justify-center text-slate-500 hover:text-slate-800 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Categories Bar */}
        <div className="px-6 py-2.5 border-b border-slate-100 bg-white flex items-center gap-2 overflow-x-auto scrollbar-none shrink-0">
          <button
            onClick={() => setActiveCategory("all")}
            className={`px-3 py-1 rounded-xl text-xs font-semibold transition-all ${
              activeCategory === "all"
                ? "bg-slate-900 text-white shadow-xs"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            }`}
          >
            All Assets ({STICKERS_AND_ICONS_DATA.length})
          </button>
          {STICKER_ICON_CATEGORIES.filter((c) => c.id !== "all").map((cat) => {
            const count = STICKERS_AND_ICONS_DATA.filter((i) => i.category === cat.id).length;
            const isActive = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className={`px-3 py-1 rounded-xl text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-1.5 ${
                  isActive
                    ? "bg-teal-600 text-white shadow-xs"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                <span>{cat.name || cat.label}</span>
                <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${isActive ? "bg-teal-700/60 text-white" : "bg-slate-200 text-slate-500"}`}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Modal Main Content: Left Grid + Right Inspector */}
        <div className="flex-1 flex overflow-hidden">
          {/* Left Grid */}
          <div className="flex-1 p-6 overflow-y-auto bg-slate-50/40">
            {filteredItems.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-8">
                <Search className="w-10 h-10 text-slate-300 mb-2" />
                <p className="text-sm font-semibold text-slate-700">No assets found</p>
                <p className="text-xs text-slate-400 mt-0.5">Try searching with a different term or select another category</p>
              </div>
            ) : (
              <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-3.5">
                {filteredItems.map((item) => {
                  const isSelected = selectedItem?.id === item.id;
                  return (
                    <div
                      key={item.id}
                      onClick={() => handleSelectItem(item)}
                      className={`group relative p-3 rounded-2xl bg-white border cursor-pointer transition-all flex flex-col items-center text-center ${
                        isSelected
                          ? "border-teal-500 ring-2 ring-teal-500/20 shadow-md scale-[1.02]"
                          : "border-slate-200/90 hover:border-slate-300 hover:shadow-xs"
                      }`}
                    >
                      {/* Badge indicator */}
                      {item.type === "sticker" && (
                        <span className="absolute top-1.5 right-1.5 text-[8px] font-bold uppercase tracking-wider bg-amber-100 text-amber-800 px-1.5 py-0.5 rounded-md">
                          Badge
                        </span>
                      )}

                      {/* Icon Viewport */}
                      <div className="w-16 h-16 flex items-center justify-center group-hover:scale-105 transition-transform my-1">
                        {renderStickerOrIcon(item, {
                          fill: item.fill,
                          accent: item.accent,
                          stroke: item.stroke,
                          companyName: "BRAND",
                          slogan: "EST. 2026",
                        })}
                      </div>

                      <span className="text-[11px] font-semibold text-slate-700 truncate w-full mt-1.5 group-hover:text-teal-700 transition-colors">
                        {item.name}
                      </span>

                      {/* Quick Add Button on hover */}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onInsert(item, {
                            accent: item.accent,
                            stroke: item.stroke,
                            fill: item.fill,
                            companyName,
                            slogan,
                            estYear,
                          });
                        }}
                        className="opacity-0 group-hover:opacity-100 absolute inset-x-2 bottom-2 py-1 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-[10px] font-bold transition-all shadow-sm flex items-center justify-center gap-1"
                        title="Quick Insert"
                      >
                        <Plus className="w-3 h-3" />
                        <span>Add</span>
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Right Inspector Drawer (Inspired by Image 1's dark collection card) */}
          <div className="w-80 md:w-96 bg-[#0d1b2a] text-slate-200 p-5 flex flex-col justify-between border-l border-slate-800 overflow-y-auto">
            <div className="space-y-4">
              {/* Header */}
              <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full bg-teal-400 animate-pulse" />
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-300">Inspector & Preview</span>
                </div>
                <span className="text-[10px] font-semibold text-teal-300 bg-teal-950/80 border border-teal-800/60 px-2 py-0.5 rounded-full">
                  {selectedItem?.type === "sticker" ? "Peeled Sticker" : "DuoTone Icon"}
                </span>
              </div>

              {/* Live Preview Stage */}
              <div className="w-full h-44 rounded-2xl bg-gradient-to-b from-[#132338] to-[#0d1724] border border-slate-700/60 flex items-center justify-center relative overflow-hidden shadow-inner">
                {/* Subtle checkered pattern */}
                <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:12px_12px] pointer-events-none" />

                <div
                  style={{
                    width: size === "sm" ? "80px" : size === "md" ? "120px" : size === "lg" ? "150px" : "170px",
                    height: size === "sm" ? "80px" : size === "md" ? "120px" : size === "lg" ? "150px" : "170px",
                    transform: `rotate(${tilt}deg)`,
                    transition: "transform 0.15s ease-out, width 0.15s ease-out, height 0.15s ease-out",
                  }}
                  className="flex items-center justify-center filter drop-shadow-xl"
                >
                  {renderStickerOrIcon(selectedItem, {
                    fill: fillColor,
                    accent: accentColor,
                    stroke: strokeColor,
                    companyName,
                    slogan,
                    estYear,
                    subText: "WWW.YOURWEBSITE.COM",
                  })}
                </div>
              </div>

              {/* Title & Tag */}
              <div>
                <h3 className="text-sm font-bold text-white">{selectedItem?.name}</h3>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  {isSticker ? "Circular badge with photorealistic paper peel effect" : "High quality DuoTone vector graphic"}
                </p>
              </div>

              {/* Size & Tilt Controls */}
              <div className="space-y-2 pt-1">
                <div className="flex items-center justify-between text-[11px] text-slate-400 font-semibold">
                  <span>Size Preset</span>
                  <div className="flex items-center gap-1">
                    {["sm", "md", "lg", "xl"].map((s) => (
                      <button
                        key={s}
                        onClick={() => setSize(s)}
                        className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase transition-colors ${
                          size === s ? "bg-teal-500 text-slate-950" : "bg-slate-800 text-slate-400 hover:bg-slate-700"
                        }`}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-between text-[11px] text-slate-400 font-semibold">
                  <span>Playful Tilt</span>
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => setTilt((t) => Math.max(-15, t - 3))}
                      className="w-5 h-5 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 flex items-center justify-center text-xs"
                    >
                      -
                    </button>
                    <span className="font-mono text-[10px] text-teal-300 w-8 text-center">{tilt}°</span>
                    <button
                      onClick={() => setTilt((t) => Math.min(15, t + 3))}
                      className="w-5 h-5 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 flex items-center justify-center text-xs"
                    >
                      +
                    </button>
                    <button
                      onClick={() => setTilt(0)}
                      className="text-[9px] text-slate-500 hover:text-slate-300 px-1 py-0.5 rounded ml-1"
                    >
                      0°
                    </button>
                  </div>
                </div>
              </div>

              {/* Color Presets */}
              <div className="space-y-1.5 pt-1">
                <span className="text-[11px] text-slate-400 font-semibold block">DuoTone Color Schemes</span>
                <div className="grid grid-cols-4 gap-1.5">
                  {[
                    { label: "Teal", accent: "#00e5a3", stroke: "#0d1b2a", fill: "#ffffff" },
                    { label: "Cyan", accent: "#00d2ff", stroke: "#0f172a", fill: "#ffffff" },
                    { label: "Amber", accent: "#f59e0b", stroke: "#1c1917", fill: "#ffffff" },
                    { label: "Dark", accent: "#ffffff", stroke: "#111827", fill: "#111827" },
                  ].map((scheme) => (
                    <button
                      key={scheme.label}
                      onClick={() => {
                        setAccentColor(scheme.accent);
                        setStrokeColor(scheme.stroke);
                        setFillColor(scheme.fill);
                      }}
                      className="p-1.5 rounded-lg bg-slate-800/80 hover:bg-slate-700 border border-slate-700/60 flex items-center gap-1.5 transition-colors"
                    >
                      <div className="w-3.5 h-3.5 rounded-full border border-white/20 flex items-center justify-center overflow-hidden shrink-0">
                        <div className="w-1/2 h-full" style={{ backgroundColor: scheme.stroke }} />
                        <div className="w-1/2 h-full" style={{ backgroundColor: scheme.accent }} />
                      </div>
                      <span className="text-[10px] text-slate-300 font-medium">{scheme.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* If Peeled Sticker: Text customization */}
              {isSticker && (
                <div className="space-y-2 pt-2 border-t border-slate-800">
                  <span className="text-[11px] text-slate-300 font-bold block">Customize Sticker Copy</span>
                  <div className="space-y-1.5">
                    <div>
                      <label className="text-[10px] text-slate-400 block mb-0.5">Company / Badge Name</label>
                      <input
                        type="text"
                        value={companyName}
                        onChange={(e) => setCompanyName(e.target.value)}
                        className="w-full px-2 py-1 text-xs rounded bg-slate-900 border border-slate-700 text-white focus:outline-none focus:border-teal-500 font-bold"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] text-slate-400 block mb-0.5">Slogan / Arc Tagline</label>
                      <input
                        type="text"
                        value={slogan}
                        onChange={(e) => setSlogan(e.target.value)}
                        className="w-full px-2 py-1 text-xs rounded bg-slate-900 border border-slate-700 text-white focus:outline-none focus:border-teal-500"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] text-slate-400 block mb-0.5">Badge Year</label>
                      <input
                        type="text"
                        value={estYear}
                        onChange={(e) => setEstYear(e.target.value)}
                        className="w-full px-2 py-1 text-xs rounded bg-slate-900 border border-slate-700 text-white focus:outline-none focus:border-teal-500"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Bottom Action Button (styled exactly like the "Download collection" button in reference Image 1) */}
            <div className="pt-4 border-t border-slate-800 mt-4">
              <button
                onClick={() =>
                  onInsert(selectedItem, {
                    accent: accentColor,
                    stroke: strokeColor,
                    fill: fillColor,
                    companyName,
                    slogan,
                    estYear,
                    size,
                    tilt,
                  })
                }
                className="w-full py-3 px-4 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-teal-500/20 transition-all active:scale-98"
              >
                <Download className="w-4 h-4" />
                <span>Insert into Page</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * FloatingCanvasSticker
 * Free-floating vector sticker / icon with Canva-style drag & drop positioning and Z-Index layering.
 */
function FloatingCanvasSticker({
  block,
  containerRef,
  isSelected,
  onSelect,
  onUpdate,
  onDelete,
  previewMode,
}) {
  const requestPrompt = useContext(PromptContext);
  const [pos, setPos] = useState(() => block.position || { x: 380, y: 220 });
  const [isDragging, setIsDragging] = useState(false);
  const dragStartRef = useRef(null);

  useEffect(() => {
    if (block.position) {
      setPos(block.position);
    }
  }, [block.position]);

  const size = block.size || "md";
  const sizeMap = {
    sm: { w: 76, h: 76 },
    md: { w: 128, h: 128 },
    lg: { w: 180, h: 180 },
    xl: { w: 240, h: 240 },
  };
  const currentSize = sizeMap[size] || sizeMap.md;
  const tilt = block.tilt ?? -3;
  const zIndex = block.zIndex ?? 35;
  const isPeeledSticker = block.subType && block.subType.startsWith("sticker-");

  const handlePointerDown = (e) => {
    if (previewMode || block.isLocked) return;
    if (e.button !== 0) return; // left click only
    if (e.target.closest("button") || e.target.closest("input") || e.target.closest("label")) return;

    e.preventDefault();
    e.stopPropagation();
    onSelect();

    const container = containerRef?.current;
    if (!container) return;

    const containerRect = container.getBoundingClientRect();

    dragStartRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      initialX: pos.x,
      initialY: pos.y,
      containerRect,
    };

    setIsDragging(true);

    const onPointerMove = (moveEvent) => {
      if (!dragStartRef.current) return;
      const dx = moveEvent.clientX - dragStartRef.current.startX;
      const dy = moveEvent.clientY - dragStartRef.current.startY;

      const maxW = Math.max(100, dragStartRef.current.containerRect.width - currentSize.w);
      const newX = Math.max(0, Math.min(maxW, dragStartRef.current.initialX + dx));
      const newY = Math.max(0, dragStartRef.current.initialY + dy);

      setPos({ x: Math.round(newX), y: Math.round(newY) });
    };

    const onPointerUp = () => {
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      setIsDragging(false);
      dragStartRef.current = null;
      setPos((finalPos) => {
        onUpdate((b) => ({ ...b, position: finalPos }));
        return finalPos;
      });
    };

    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
  };

  const changeZIndex = (delta) => {
    const nextZ = Math.max(1, Math.min(99, zIndex + delta));
    onUpdate((b) => ({ ...b, zIndex: nextZ }));
  };

  return (
    <div
      style={{
        position: "absolute",
        left: `${pos.x}px`,
        top: `${pos.y}px`,
        zIndex,
        width: `${currentSize.w}px`,
        height: `${currentSize.h}px`,
        cursor: previewMode ? "default" : block.isLocked ? "pointer" : isDragging ? "grabbing" : "grab",
        userSelect: "none",
        touchAction: "none",
        transition: isDragging ? "none" : "box-shadow 0.15s",
      }}
      onPointerDown={handlePointerDown}
      onClick={(e) => {
        e.stopPropagation();
        if (!previewMode) onSelect();
      }}
      className={`group/floating-sticker ${
        isSelected && !previewMode ? "ring-2 ring-teal-500 ring-offset-2 ring-offset-transparent rounded-2xl" : ""
      }`}
    >
      {/* Position Freeze Lock Badge */}
      {block.isLocked && !previewMode && (
        <div
          className="absolute top-1 right-1 z-20 w-5 h-5 rounded-full bg-amber-500/90 text-slate-950 flex items-center justify-center shadow-md cursor-pointer pointer-events-auto"
          title="Sticker position is locked. Click sticker to unlock."
          onClick={(e) => {
            e.stopPropagation();
            onUpdate((b) => ({ ...b, isLocked: false }));
          }}
        >
          <Lock className="w-2.5 h-2.5" />
        </div>
      )}

      {/* Visual Canvas Element */}
      <div
        style={{
          width: "100%",
          height: "100%",
          transform: `rotate(${tilt}deg)`,
          transition: "transform 0.15s ease-out",
        }}
        className="relative hover:scale-105 transition-transform filter drop-shadow-xl"
      >
        {renderStickerOrIcon(block, {
          fill: block.fill,
          accent: block.accent,
          stroke: block.stroke,
          companyName: block.companyName,
          slogan: block.slogan,
          estYear: block.estYear,
          subText: block.subText,
          src: block.src,
        })}
      </div>

      {/* Floating Canva-style Toolbar (visible when selected or on hover) */}
      {!previewMode && (
        <div
          onClick={(e) => e.stopPropagation()}
          className={`absolute -top-12 left-1/2 -translate-x-1/2 z-50 flex items-center gap-1.5 bg-slate-900/95 text-white px-2.5 py-1 rounded-xl shadow-2xl border border-slate-700/80 backdrop-blur-md transition-opacity whitespace-nowrap text-xs ${
            isSelected || isDragging ? "opacity-100 pointer-events-auto" : "opacity-0 group-hover/floating-sticker:opacity-100 pointer-events-auto"
          }`}
        >
          {/* Grab Drag Indicator */}
          <div className="flex items-center gap-1 pr-1.5 border-r border-slate-700 text-slate-300 font-semibold cursor-grab active:cursor-grabbing">
            <Move className="w-3 h-3 text-teal-400" />
            <span className="text-[10px]">{block.isLocked ? "Frozen" : "Move"}</span>
          </div>

          {/* Position Lock / Unlock Toggle */}
          <button
            type="button"
            onClick={() => {
              const nextLocked = !block.isLocked;
              onUpdate((b) => ({ ...b, isLocked: nextLocked }));
            }}
            className={`flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded transition-all ${
              block.isLocked
                ? "bg-amber-500/25 text-amber-300 border border-amber-400/50 shadow-xs"
                : "text-slate-300 hover:text-white hover:bg-slate-800"
            }`}
            title={
              block.isLocked
                ? "Sticker position is locked in place. Click to unlock"
                : "Lock sticker position to freeze drag movement"
            }
          >
            {block.isLocked ? (
              <>
                <Lock className="w-3 h-3 text-amber-400" />
                <span>Locked</span>
              </>
            ) : (
              <>
                <Unlock className="w-3 h-3 text-slate-400" />
                <span>Lock</span>
              </>
            )}
          </button>

          {/* Scroll Anchor Toggle: Lock to Page (scrolls with section) vs Pin to Viewport */}
          <button
            type="button"
            onClick={() => {
              const isCurrentlyScreen = block.lockMode === "screen";
              const nextLockMode = isCurrentlyScreen ? "page" : "screen";
              if (nextLockMode === "screen") {
                const scrollY = containerRef?.current?.scrollTop || 0;
                const screenY = Math.max(60, pos.y - scrollY);
                onUpdate((b) => ({ ...b, lockMode: "screen", position: { x: pos.x, y: screenY } }));
              } else {
                const scrollY = containerRef?.current?.scrollTop || 0;
                const pageY = Math.max(0, pos.y + scrollY);
                onUpdate((b) => ({ ...b, lockMode: "page", position: { x: pos.x, y: pageY } }));
              }
            }}
            className={`flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded transition-all ${
              block.lockMode === "screen"
                ? "bg-purple-500/25 text-purple-300 border border-purple-400/50"
                : "bg-blue-500/25 text-blue-300 border border-blue-400/50"
            }`}
            title={
              block.lockMode === "screen"
                ? "Pinned to Viewport (stays fixed on screen as page scrolls). Click to lock to page content."
                : "Locked to Page (stays in its section, scrolls naturally with page). Click to pin to viewport."
            }
          >
            {block.lockMode === "screen" ? (
              <>
                <Pin className="w-2.5 h-2.5 text-purple-400" />
                <span>Pinned to Screen</span>
              </>
            ) : (
              <>
                <Anchor className="w-2.5 h-2.5 text-blue-400" />
                <span>Locked to Page</span>
              </>
            )}
          </button>

          {/* Z-Index Controls */}
          <div className="flex items-center gap-1 px-1 border-r border-slate-700">
            <span className="text-[9px] uppercase font-bold text-slate-400">Layer</span>
            <button
              type="button"
              onClick={() => changeZIndex(-5)}
              className="w-4 h-4 rounded bg-slate-800 hover:bg-slate-700 flex items-center justify-center text-[10px] font-bold text-slate-300"
              title="Send layer backwards (-5)"
            >
              -
            </button>
            <span className="font-mono text-[10px] font-bold text-teal-300 min-w-[28px] text-center bg-slate-800/80 px-1 py-0.5 rounded border border-slate-700">
              z:{zIndex}
            </span>
            <button
              type="button"
              onClick={() => changeZIndex(5)}
              className="w-4 h-4 rounded bg-slate-800 hover:bg-slate-700 flex items-center justify-center text-[10px] font-bold text-slate-300"
              title="Bring layer forward (+5)"
            >
              +
            </button>
            <button
              type="button"
              onClick={() => onUpdate((b) => ({ ...b, zIndex: 60 }))}
              className="text-[9px] font-bold text-teal-400 hover:text-white px-1"
              title="Bring to Front (z: 60)"
            >
              Front
            </button>
          </div>

          {/* Tilt */}
          <button
            type="button"
            onClick={() => onUpdate((b) => ({ ...b, tilt: ((b.tilt ?? -3) + 6 > 15 ? -15 : (b.tilt ?? -3) + 6) }))}
            className="flex items-center gap-1 text-[10px] font-semibold text-slate-300 hover:text-teal-300 px-1"
            title="Tilt angle"
          >
            <RotateCcw className="w-2.5 h-2.5" />
            <span>{tilt}°</span>
          </button>

          {/* Size */}
          <div className="flex items-center gap-0.5 bg-slate-800 p-0.5 rounded text-[9px] font-bold text-slate-400">
            {["sm", "md", "lg", "xl"].map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => onUpdate((b) => ({ ...b, size: s }))}
                className={`px-1 py-0.5 rounded uppercase ${
                  size === s ? "bg-teal-500 text-slate-950 font-black" : "hover:text-white"
                }`}
              >
                {s}
              </button>
            ))}
          </div>

          {/* Upload / Replace custom logo image */}
          {(block.subType === "logo-sticker" || block.logoSrc) && (
            <label
              className="flex items-center gap-1 text-[10px] font-semibold text-teal-300 hover:text-teal-200 px-1.5 py-0.5 rounded bg-slate-800 hover:bg-slate-700 cursor-pointer"
              title="Replace brand logo with an image file"
            >
              <Upload className="w-2.5 h-2.5" />
              <span>Logo</span>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    const reader = new FileReader();
                    reader.onload = (ev) => {
                      onUpdate((b) => ({ ...b, logoSrc: ev.target.result }));
                    };
                    reader.readAsDataURL(file);
                  }
                }}
              />
            </label>
          )}

          {/* Edit text for peeled stickers or logo stickers */}
          {(isPeeledSticker || block.subType === "logo-sticker") && (
            <button
              type="button"
              onClick={async () => {
                const nextName = await requestPrompt("Edit Sticker / Brand Title", block.companyName || "BRAND NAME");
                if (nextName !== null) {
                  const nextSlogan = await requestPrompt("Edit Slogan / Tagline", block.slogan || block.subText || "OFFICIAL LOGO");
                  onUpdate((b) => ({
                    ...b,
                    companyName: nextName.trim() || b.companyName,
                    slogan: nextSlogan !== null ? nextSlogan.trim() : b.slogan,
                    subText: nextSlogan !== null ? nextSlogan.trim() : b.subText,
                  }));
                }
              }}
              className="flex items-center gap-1 text-[10px] font-semibold text-amber-300 hover:text-amber-200 px-1"
              title="Edit sticker text"
            >
              <Pencil className="w-2.5 h-2.5" />
              <span>Edit</span>
            </button>
          )}

          {/* Mode toggle to Pin as section block */}
          <button
            type="button"
            onClick={() => onUpdate((b) => ({ ...b, mode: "inline" }))}
            className="flex items-center gap-1 text-[9px] font-semibold text-slate-400 hover:text-white px-1"
            title="Pin as standard section block"
          >
            <Pin className="w-2.5 h-2.5" />
            <span>Pin</span>
          </button>

          {/* Delete */}
          <button
            type="button"
            onClick={onDelete}
            className="w-5 h-5 rounded hover:bg-red-500/20 text-slate-400 hover:text-red-400 flex items-center justify-center"
            title="Delete sticker"
          >
            <Trash2 className="w-3 h-3" />
          </button>
        </div>
      )}

      {/* Interactive Corner Resize Handles */}
      {!previewMode && isSelected && !block.isLocked && (
        <>
          <div
            onPointerDown={(e) => {
              e.stopPropagation();
              e.preventDefault();
              const nextSizes = ["sm", "md", "lg", "xl"];
              const currentIdx = nextSizes.indexOf(size);
              const nextIdx = (currentIdx + 1) % nextSizes.length;
              onUpdate((b) => ({ ...b, size: nextSizes[nextIdx] }));
            }}
            className="absolute -bottom-2.5 -right-2.5 w-7 h-7 flex items-center justify-center cursor-nwse-resize z-40 touch-none select-none group/sh"
            title="Touch / click to resize sticker"
          >
            <span className="w-3.5 h-3.5 rounded-full bg-teal-500 border-2 border-white shadow-md group-hover/sh:scale-125 transition-transform pointer-events-none" />
          </div>
          <div
            onPointerDown={(e) => {
              e.stopPropagation();
              e.preventDefault();
              const nextSizes = ["sm", "md", "lg", "xl"];
              const currentIdx = nextSizes.indexOf(size);
              const prevIdx = (currentIdx - 1 + nextSizes.length) % nextSizes.length;
              onUpdate((b) => ({ ...b, size: nextSizes[prevIdx] }));
            }}
            className="absolute -top-2.5 -left-2.5 w-7 h-7 flex items-center justify-center cursor-nwse-resize z-40 touch-none select-none group/sh"
            title="Touch / click to resize sticker"
          >
            <span className="w-3.5 h-3.5 rounded-full bg-teal-500 border-2 border-white shadow-md group-hover/sh:scale-125 transition-transform pointer-events-none" />
          </div>
        </>
      )}
    </div>
  );
}