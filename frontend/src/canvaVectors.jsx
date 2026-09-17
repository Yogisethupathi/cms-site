// Clean, modular vector presets and custom graphics for Canva Editor.
// Inspired by Canva & Pinterest modern flyer assets and user photo references.
import { STICKERS_AND_ICONS_DATA, renderStickerOrIcon } from "./stickersAndIcons.jsx";

export const FESTIVAL_STICKER_ITEMS = STICKERS_AND_ICONS_DATA.filter((i) => i.category === "festivals").map((item) => ({
  id: `vector-${item.id}`,
  type: "sticker",
  name: item.name,
  subType: item.subType || "image-sticker",
  src: item.src,
  width: item.width || 120,
  height: item.height || 120,
  fill: "#ffffff",
  accent: "#f59e0b",
  desc: item.desc
}));

const PEELED_STICKER_ITEMS = STICKERS_AND_ICONS_DATA.filter((i) => i.category === "stickers").map((item) => ({
  id: `vector-${item.id}`,
  type: "vector-graphic",
  name: item.name,
  subType: item.subType,
  width: item.width,
  height: item.height,
  fill: item.fill,
  accent: item.accent,
  companyName: item.companyName,
  slogan: item.slogan,
  estYear: item.estYear,
  subText: item.subText,
  desc: item.desc
}));

const MODERN_VECTOR_ITEMS = STICKERS_AND_ICONS_DATA.filter((i) => i.category === "vectors").map((item) => ({
  id: `vector-${item.id}`,
  type: "vector-graphic",
  name: item.name,
  subType: item.subType,
  width: item.width,
  height: item.height,
  fill: item.fill,
  accent: item.accent,
  companyName: item.companyName,
  slogan: item.slogan,
  estYear: item.estYear,
  subText: item.subText,
  desc: item.desc
}));

const DUOTONE_COMMERCE_ITEMS = STICKERS_AND_ICONS_DATA.filter((i) => i.category === "commerce").map((item) => ({
  id: `vector-${item.id}`,
  type: "vector-graphic",
  name: item.name,
  subType: item.subType,
  width: item.width,
  height: item.height,
  fill: item.fill,
  accent: item.accent,
  desc: item.desc
}));

const DUOTONE_INTERFACE_ITEMS = STICKERS_AND_ICONS_DATA.filter((i) => i.category === "interface" || i.category === "business").map((item) => ({
  id: `vector-${item.id}`,
  type: "vector-graphic",
  name: item.name,
  subType: item.subType,
  width: item.width,
  height: item.height,
  fill: item.fill,
  accent: item.accent,
  desc: item.desc
}));

const DUOTONE_FILES_ITEMS = STICKERS_AND_ICONS_DATA.filter((i) => i.category === "files").map((item) => ({
  id: `vector-${item.id}`,
  type: "vector-graphic",
  name: item.name,
  subType: item.subType,
  width: item.width,
  height: item.height,
  fill: item.fill,
  accent: item.accent,
  desc: item.desc
}));

export const FESTIVAL_VECTOR_ITEMS = [
  {
    id: "vector-fest-diya",
    type: "vector-graphic",
    name: "Golden Diya Lamp",
    subType: "festival-diya",
    width: 110,
    height: 100,
    fill: "#f59e0b",
    accent: "#ef4444",
    desc: "Diwali festival oil lamp with sacred flame"
  },
  {
    id: "vector-fest-holi",
    type: "vector-graphic",
    name: "Holi Gulal Splash",
    subType: "festival-holi",
    width: 120,
    height: 110,
    fill: "#d946ef",
    accent: "#06b6d4",
    desc: "Vibrant festival color powders and splashes"
  },
  {
    id: "vector-fest-eid",
    type: "vector-graphic",
    name: "Eid Moon & Lantern",
    subType: "festival-eid",
    width: 105,
    height: 115,
    fill: "#10b981",
    accent: "#fbbf24",
    desc: "Crescent moon and hanging Fanous lantern"
  },
  {
    id: "vector-fest-dandiya",
    type: "vector-graphic",
    name: "Navratri Dandiya Sticks",
    subType: "festival-dandiya",
    width: 110,
    height: 110,
    fill: "#f97316",
    accent: "#e11d48",
    desc: "Decorated Garba & Dandiya dance sticks"
  },
  {
    id: "vector-fest-christmas",
    type: "vector-graphic",
    name: "Christmas Pine & Star",
    subType: "festival-christmas",
    width: 100,
    height: 120,
    fill: "#16a34a",
    accent: "#dc2626",
    desc: "Festive pine tree with glowing star"
  },
  {
    id: "vector-fest-fireworks",
    type: "vector-graphic",
    name: "New Year Fireworks",
    subType: "festival-fireworks",
    width: 115,
    height: 115,
    fill: "#f59e0b",
    accent: "#38bdf8",
    desc: "Celebratory burst of sparkling fireworks"
  },
  {
    id: "vector-fest-pumpkin",
    type: "vector-graphic",
    name: "Halloween Jack-o'-Lantern",
    subType: "festival-pumpkin",
    width: 105,
    height: 105,
    fill: "#ea580c",
    accent: "#facc15",
    desc: "Spooky glowing carved pumpkin"
  },
  {
    id: "vector-fest-rangoli",
    type: "vector-graphic",
    name: "Floral Rangoli Mandala",
    subType: "festival-rangoli",
    width: 120,
    height: 120,
    fill: "#ec4899",
    accent: "#f59e0b",
    desc: "Symmetrical auspicious floral mandala"
  },
  {
    id: "vector-fest-garland",
    type: "vector-graphic",
    name: "Marigold Toran Garland",
    subType: "festival-garland",
    width: 140,
    height: 70,
    fill: "#f59e0b",
    accent: "#15803d",
    desc: "Festive door flower garland with mango leaves"
  },
  {
    id: "vector-fest-badge",
    type: "vector-graphic",
    name: "Festive Starburst Badge",
    subType: "festival-badge",
    width: 110,
    height: 110,
    fill: "#f59e0b",
    accent: "#ffffff",
    desc: "Festive celebration special offer starburst"
  },
  {
    id: "vector-fest-kandil",
    type: "vector-graphic",
    name: "Akash Kandil Lantern",
    subType: "festival-kandil",
    width: 110,
    height: 125,
    fill: "#f59e0b",
    accent: "#ec4899",
    desc: "Traditional Diwali hanging lantern with festive tassels"
  },
  {
    id: "vector-fest-sparkler",
    type: "vector-graphic",
    name: "Festive Sparkler (Phooljhadi)",
    subType: "festival-sparkler",
    width: 100,
    height: 120,
    fill: "#fbbf24",
    accent: "#ea580c",
    desc: "Golden sparkling burst with glowing fire particles"
  },
  {
    id: "vector-fest-pichkari",
    type: "vector-graphic",
    name: "Holi Pichkari & Colors",
    subType: "festival-pichkari",
    width: 120,
    height: 110,
    fill: "#06b6d4",
    accent: "#d946ef",
    desc: "Festive color water jet and gulal powder bowl"
  },
  {
    id: "vector-fest-mosque",
    type: "vector-graphic",
    name: "Eid Mosque & Minarets",
    subType: "festival-mosque",
    width: 120,
    height: 110,
    fill: "#10b981",
    accent: "#fbbf24",
    desc: "Grand festive mosque dome and crescent minarets"
  },
  {
    id: "vector-fest-kalash",
    type: "vector-graphic",
    name: "Sacred Puja Kalash",
    subType: "festival-kalash",
    width: 105,
    height: 115,
    fill: "#ea580c",
    accent: "#16a34a",
    desc: "Auspicious harvest kalash with coconut & mango leaves"
  },
  {
    id: "vector-fest-jingle-bells",
    type: "vector-graphic",
    name: "Christmas Holiday Bells",
    subType: "festival-jingle-bells",
    width: 115,
    height: 115,
    fill: "#eab308",
    accent: "#dc2626",
    desc: "Twin golden holiday bells with red ribbon and holly"
  },
  {
    id: "vector-fest-champagne",
    type: "vector-graphic",
    name: "New Year Champagne Toast",
    subType: "festival-champagne",
    width: 115,
    height: 115,
    fill: "#fbbf24",
    accent: "#38bdf8",
    desc: "Celebratory clinking champagne flutes and sparkles"
  },
  {
    id: "vector-fest-puja-bell",
    type: "vector-graphic",
    name: "Diwali Brass Pooja Bell",
    subType: "festival-puja-bell",
    width: 100,
    height: 100,
    fill: "#F57F17",
    accent: "#FBC02D",
    desc: "Sacred Diwali temple pooja bell"
  },
  {
    id: "vector-fest-swastik",
    type: "vector-graphic",
    name: "Auspicious Swastik",
    subType: "festival-swastik",
    width: 100,
    height: 100,
    fill: "#C2185B",
    accent: "#e11d48",
    desc: "Sacred Vedic Shubh Labh symbol for Diwali"
  },
  {
    id: "vector-fest-agarbatti",
    type: "vector-graphic",
    name: "Diwali Agarbatti Incense",
    subType: "festival-agarbatti",
    width: 100,
    height: 100,
    fill: "#6D4C41",
    accent: "#FF5722",
    desc: "Aromatic Diwali puja incense stand with fragrant smoke"
  }
];

export const CANVA_VECTOR_CATEGORIES = [
  {
    id: "festival-stickers",
    title: "🎉 Festival Stickers & Sheets",
    items: FESTIVAL_STICKER_ITEMS
  },
  {
    id: "festivals-vectors",
    title: "🎉 Festive SVGs & Motifs",
    items: FESTIVAL_VECTOR_ITEMS
  },
  {
    id: "peeled-stickers",
    title: "Peeled Badges & Stickers",
    items: PEELED_STICKER_ITEMS
  },
  {
    id: "modern-vectors",
    title: "Diverse Modern Vectors",
    items: MODERN_VECTOR_ITEMS
  },
  {
    id: "duotone-commerce",
    title: "DuoTone Shop & Commerce",
    items: DUOTONE_COMMERCE_ITEMS
  },
  {
    id: "duotone-interface",
    title: "DuoTone Interface & Business",
    items: DUOTONE_INTERFACE_ITEMS
  },
  {
    id: "duotone-files",
    title: "DuoTone Files & Media",
    items: DUOTONE_FILES_ITEMS
  },
  {
    id: "retro-ui",
    title: "Retro Y2K Windows & Icons",
    items: [
      {
        id: "vector-y2k-window",
        type: "vector-graphic",
        name: "Retro Window Card",
        subType: "y2k-window",
        width: 180,
        height: 120,
        fill: "#fce7f3", // Pastel Pink
        accent: "#be185d",
        text: "Window Topic",
        desc: "Classic pastel OS window with titlebar"
      },
      {
        id: "vector-doodle-arrow",
        type: "vector-graphic",
        name: "Curled Doodle Arrow",
        subType: "doodle-arrow",
        width: 90,
        height: 70,
        fill: "#0284c7",
        desc: "Fun hand-drawn loopy pointer"
      },
      {
        id: "vector-iso-cube",
        type: "vector-graphic",
        name: "3D Pastel Cube",
        subType: "iso-cube",
        width: 80,
        height: 80,
        fill: "#f472b6",
        accent: "#60a5fa",
        desc: "Isometric 3D aesthetic cube"
      },
      {
        id: "vector-retro-folder",
        type: "vector-graphic",
        name: "Desktop Folder",
        subType: "retro-folder",
        width: 70,
        height: 60,
        fill: "#fde047",
        desc: "Vintage desktop folder icon"
      },
      {
        id: "vector-sparkle-stars",
        type: "vector-graphic",
        name: "Y2K Sparkle Stars",
        subType: "sparkle-stars",
        width: 70,
        height: 70,
        fill: "#facc15",
        accent: "#c084fc",
        desc: "Cute aesthetic sparkle cluster"
      }
    ]
  },
  {
    id: "badges",
    title: "Badges & Seals",
    items: [
      {
        id: "vector-star-seal",
        type: "vector-badge",
        name: "Gold Star Seal",
        subType: "seal-star",
        width: 100,
        height: 100,
        fill: "#f59e0b",
        accent: "#ffffff",
        text: "★ PREMIUM",
        desc: "Gold award winner seal"
      },
      {
        id: "vector-trust-shield",
        type: "vector-badge",
        name: "Verified Shield",
        subType: "shield",
        width: 90,
        height: 110,
        fill: "#0284c7",
        accent: "#ffffff",
        text: "100% VERIFIED",
        desc: "Trust & security emblem"
      },
      {
        id: "vector-ribbon-banner",
        type: "vector-badge",
        name: "Promo Ribbon",
        subType: "ribbon",
        width: 180,
        height: 48,
        fill: "#ea580c",
        accent: "#ffffff",
        text: "SPECIAL OFFER 50% OFF",
        desc: "Promotional header ribbon"
      },
      {
        id: "vector-stamp-circle",
        type: "vector-badge",
        name: "Stamp Seal",
        subType: "stamp",
        width: 110,
        height: 110,
        fill: "#0f172a",
        accent: "#f59e0b",
        text: "OFFICIAL • QUALITY",
        desc: "Circular guarantee stamp"
      }
    ]
  },
  {
    id: "industry",
    title: "Conference & Industry Vectors",
    items: [
      {
        id: "vector-speaker-frame",
        type: "vector-graphic",
        name: "Speaker Badge Ring",
        subType: "speaker-frame",
        width: 120,
        height: 120,
        fill: "#0284c7",
        accent: "#ffffff",
        text: "Keynote Speaker",
        desc: "Modern conference speaker portrait frame"
      },
      {
        id: "vector-hotel-crown",
        type: "vector-graphic",
        name: "Resort Crown",
        subType: "hotel-crown",
        width: 120,
        height: 80,
        fill: "#d97706",
        desc: "5-Star luxury hospitality crown"
      },
      {
        id: "vector-cafe-roast",
        type: "vector-graphic",
        name: "Artisan Coffee Cup",
        subType: "cafe-cup",
        width: 100,
        height: 90,
        fill: "#78350f",
        desc: "Specialty brew coffee cup & steam"
      },
      {
        id: "vector-health-cross",
        type: "vector-graphic",
        name: "Medical Cross & Heart",
        subType: "health-cross",
        width: 95,
        height: 95,
        fill: "#0d9488",
        desc: "Healthcare clinical cross emblem"
      }
    ]
  },
  {
    id: "geometry",
    title: "Organic Blobs & Matisse Cutouts",
    items: [
      {
        id: "vector-matisse-cutout",
        type: "vector-graphic",
        name: "Matisse Organic Cutout",
        subType: "matisse-cutout",
        width: 160,
        height: 140,
        fill: "#f472b6",
        desc: "Fluid abstract artistic blob shape"
      },
      {
        id: "vector-sun-arch",
        type: "vector-graphic",
        name: "Boho Sun Arch",
        subType: "sun-arch",
        width: 140,
        height: 140,
        fill: "#fbbf24",
        desc: "Aesthetic sunset horizon arch"
      },
      {
        id: "vector-organic-blob",
        type: "vector-graphic",
        name: "Organic Blob Shape",
        subType: "organic-blob",
        width: 160,
        height: 130,
        fill: "#c084fc",
        desc: "Modern fluid abstract backdrop"
      },
      {
        id: "vector-hexagon-frame",
        type: "vector-graphic",
        name: "Cyber Hexagon",
        subType: "hexagon",
        width: 110,
        height: 110,
        fill: "#6366f1",
        desc: "High-tech geometric badge"
      }
    ]
  }
];

// Helper to render vector SVG based on element subType
export function renderCanvaVector(el) {
  if (el?.type === "logo" || el?.type === "image") {
    return null;
  }
  if (el?.subType === "image-sticker" || (el?.type === "sticker" && el?.src)) {
    return (
      <div className="w-full h-full flex items-center justify-center select-none overflow-hidden" style={{ opacity: el.opacity ?? 1 }}>
        <img
          src={el.src}
          alt={el.name || "Sticker"}
          className="w-full h-full object-contain pointer-events-none drop-shadow-md"
          draggable={false}
        />
      </div>
    );
  }

  if (
    el.subType &&
    (el.subType.startsWith("sticker-") ||
      el.subType.startsWith("icon-") ||
      el.subType.startsWith("vector-prism") ||
      el.subType.startsWith("vector-isometric") ||
      el.subType.startsWith("vector-retro-banner") ||
      el.subType.startsWith("vector-cyber") ||
      el.subType.startsWith("vector-scalloped") ||
      el.subType.startsWith("vector-neo"))
  ) {
    return renderStickerOrIcon(el, {
      fill: el.fill,
      accent: el.accent,
      stroke: el.stroke,
      companyName: el.companyName !== undefined && el.companyName !== "" ? el.companyName : (el.text || "COMPANY NAME"),
      slogan: el.slogan !== undefined ? el.slogan : "YOUR SLOGAN GOES HERE",
      estYear: el.estYear !== undefined ? el.estYear : "EST. 2026",
      subText: el.subText !== undefined ? el.subText : "WWW.YOURWEBSITE.COM",
      opacity: el.opacity,
    });
  }

  const fill = el.fill || "#f59e0b";
  const accent = el.accent || "#ffffff";
  const opacity = el.opacity ?? 1;

  switch (el.subType) {
    case "y2k-window":
      return (
        <svg viewBox="0 0 180 120" className="w-full h-full pointer-events-none drop-shadow-md" style={{ opacity }}>
          <rect x="2" y="2" width="176" height="116" rx="6" fill="#ffffff" stroke="#1e293b" strokeWidth="2.5" />
          <path d="M 2 8 C 2 4.5 4.5 2 8 2 L 172 2 C 175.5 2 178 4.5 178 8 L 178 24 L 2 24 Z" fill={fill} stroke="#1e293b" strokeWidth="2.5" />
          {/* Controls */}
          <circle cx="12" cy="13" r="3.5" fill="#ef4444" stroke="#1e293b" strokeWidth="1" />
          <circle cx="22" cy="13" r="3.5" fill="#eab308" stroke="#1e293b" strokeWidth="1" />
          <circle cx="32" cy="13" r="3.5" fill="#22c55e" stroke="#1e293b" strokeWidth="1" />
          <text x="105" y="17" fontSize="9" fontWeight="bold" fontFamily="sans-serif" fill="#1e293b" textAnchor="middle">
            {el.text || "Window Topic"}
          </text>
        </svg>
      );

    case "doodle-arrow":
      return (
        <svg viewBox="0 0 90 70" className="w-full h-full pointer-events-none" style={{ opacity }}>
          <path
            d="M 75 15 C 60 5 40 10 35 28 C 30 46 50 60 65 48 C 75 40 70 25 50 30 L 15 48"
            stroke={fill}
            strokeWidth="4"
            fill="none"
            strokeLinecap="round"
          />
          <polygon points="12,40 10,54 24,52" fill={fill} />
        </svg>
      );

    case "iso-cube":
      return (
        <svg viewBox="0 0 80 80" className="w-full h-full pointer-events-none drop-shadow-md" style={{ opacity }}>
          <polygon points="40,8 70,24 40,40 10,24" fill={fill} stroke="#1e293b" strokeWidth="2" />
          <polygon points="10,24 40,40 40,72 10,56" fill={accent} stroke="#1e293b" strokeWidth="2" />
          <polygon points="40,40 70,24 70,56 40,72" fill="#fde047" stroke="#1e293b" strokeWidth="2" />
        </svg>
      );

    case "retro-folder":
      return (
        <svg viewBox="0 0 70 60" className="w-full h-full pointer-events-none drop-shadow-sm" style={{ opacity }}>
          <path d="M 6 12 L 25 12 L 32 18 L 64 18 C 66 18 68 20 68 22 L 68 52 C 68 54 66 56 64 56 L 6 56 C 4 56 2 54 2 52 L 2 16 C 2 14 4 12 6 12 Z" fill={fill} stroke="#1e293b" strokeWidth="2" />
          <path d="M 2 24 L 68 24 L 64 56 L 2 56 Z" fill="#fef08a" stroke="#1e293b" strokeWidth="1.5" />
        </svg>
      );

    case "sparkle-stars":
      return (
        <svg viewBox="0 0 70 70" className="w-full h-full pointer-events-none" style={{ opacity }}>
          <path d="M 25 5 Q 25 22 8 22 Q 25 22 25 39 Q 25 22 42 22 Q 25 22 25 5 Z" fill={fill} stroke="#1e293b" strokeWidth="1.5" />
          <path d="M 52 28 Q 52 40 40 40 Q 52 40 52 52 Q 52 40 64 40 Q 52 40 52 28 Z" fill={accent} stroke="#1e293b" strokeWidth="1.5" />
          <circle cx="15" cy="55" r="3" fill={fill} stroke="#1e293b" strokeWidth="1" />
        </svg>
      );

    case "speaker-frame":
      return (
        <svg viewBox="0 0 120 120" className="w-full h-full pointer-events-none drop-shadow-md" style={{ opacity }}>
          <circle cx="60" cy="60" r="54" fill="#0f172a" stroke={fill} strokeWidth="4" />
          <circle cx="60" cy="60" r="48" fill="rgba(255,255,255,0.05)" />
          {/* Default Speaker Silhouette */}
          <circle cx="60" cy="48" r="18" fill={fill} />
          <path d="M 32 94 C 32 76 44 68 60 68 C 76 68 88 76 88 94 Z" fill={fill} />
        </svg>
      );

    case "matisse-cutout":
      return (
        <svg viewBox="0 0 160 140" className="w-full h-full pointer-events-none" style={{ opacity }}>
          <path
            d="M 40 20 C 80 -10 140 10 150 50 C 160 90 120 135 70 135 C 20 135 -10 100 5 60 C 15 30 20 35 40 20 Z"
            fill={fill}
          />
        </svg>
      );

    case "seal-star":
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full pointer-events-none drop-shadow-md" style={{ opacity }}>
          <polygon
            points="50,2 62,35 98,35 68,57 79,91 50,70 21,91 32,57 2,35 38,35"
            fill={fill}
          />
          <circle cx="50" cy="50" r="28" fill={accent} />
          <circle cx="50" cy="50" r="24" fill={fill} />
          <text x="50" y="54" fontSize="9" fontWeight="900" fontFamily="sans-serif" fill={accent} textAnchor="middle" letterSpacing="0.5">
            ★ PRO
          </text>
        </svg>
      );

    case "shield":
      return (
        <svg viewBox="0 0 90 110" className="w-full h-full pointer-events-none drop-shadow-md" style={{ opacity }}>
          <path d="M 45 5 L 85 20 L 85 65 C 85 92 45 105 45 105 C 45 105 5 92 5 65 L 5 20 Z" fill={fill} />
          <path d="M 45 12 L 78 24 L 78 63 C 78 86 45 97 45 97 C 45 97 12 86 12 63 L 12 24 Z" fill="rgba(255,255,255,0.15)" />
          <path d="M 32 52 L 42 63 L 62 40" stroke={accent} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        </svg>
      );

    case "ribbon":
      return (
        <svg viewBox="0 0 180 48" className="w-full h-full pointer-events-none drop-shadow-md" style={{ opacity }}>
          <polygon points="10,0 170,0 160,24 170,48 10,48 20,24" fill={fill} />
          <text x="90" y="30" fontSize="11" fontWeight="800" fontFamily="sans-serif" fill={accent} textAnchor="middle" letterSpacing="1">
            {el.text || "SPECIAL OFFER"}
          </text>
        </svg>
      );

    case "stamp":
      return (
        <svg viewBox="0 0 110 110" className="w-full h-full pointer-events-none drop-shadow-md" style={{ opacity }}>
          <circle cx="55" cy="55" r="50" stroke={fill} strokeWidth="4" strokeDasharray="6,3" fill="none" />
          <circle cx="55" cy="55" r="42" stroke={fill} strokeWidth="2" fill="none" />
          <circle cx="55" cy="55" r="32" fill={fill} />
          <text x="55" y="58" fontSize="10" fontWeight="bold" fontFamily="sans-serif" fill={accent} textAnchor="middle">
            ★ VERIFIED ★
          </text>
        </svg>
      );

    case "hotel-crown":
      return (
        <svg viewBox="0 0 120 80" className="w-full h-full pointer-events-none drop-shadow-md" style={{ opacity }}>
          <path d="M 10 65 L 110 65 L 105 25 L 80 50 L 60 10 L 40 50 L 15 25 Z" fill={fill} />
          <circle cx="60" cy="8" r="4" fill={fill} />
          <circle cx="15" cy="23" r="3.5" fill={fill} />
          <circle cx="105" cy="23" r="3.5" fill={fill} />
          <rect x="15" y="69" width="90" height="5" rx="2.5" fill={fill} />
        </svg>
      );

    case "cafe-cup":
      return (
        <svg viewBox="0 0 100 90" className="w-full h-full pointer-events-none drop-shadow-md" style={{ opacity }}>
          <path d="M 20 35 L 75 35 C 75 62 62 75 47 75 C 32 75 20 62 20 35 Z" fill={fill} />
          <path d="M 75 42 Q 92 42 92 53 Q 92 64 72 64" stroke={fill} strokeWidth="5" fill="none" strokeLinecap="round" />
          <path d="M 12 78 L 82 78" stroke={fill} strokeWidth="4" strokeLinecap="round" />
          <path d="M 35 25 Q 30 18 35 10" stroke={fill} strokeWidth="2.5" fill="none" strokeLinecap="round" opacity="0.6" />
          <path d="M 48 25 Q 52 16 48 8" stroke={fill} strokeWidth="2.5" fill="none" strokeLinecap="round" opacity="0.8" />
          <path d="M 60 25 Q 55 18 60 10" stroke={fill} strokeWidth="2.5" fill="none" strokeLinecap="round" opacity="0.6" />
        </svg>
      );

    case "health-cross":
      return (
        <svg viewBox="0 0 95 95" className="w-full h-full pointer-events-none drop-shadow-md" style={{ opacity }}>
          <rect x="5" y="5" width="85" height="85" rx="22" fill={fill} />
          <rect x="38" y="20" width="19" height="55" rx="5" fill={accent} />
          <rect x="20" y="38" width="55" height="19" rx="5" fill={accent} />
        </svg>
      );

    case "sun-arch":
      return (
        <svg viewBox="0 0 140 140" className="w-full h-full pointer-events-none" style={{ opacity }}>
          <path d="M 10 130 A 60 60 0 0 1 130 130 Z" fill={fill} />
          <circle cx="70" cy="130" r="35" fill="rgba(255,255,255,0.3)" />
          <line x1="70" y1="58" x2="70" y2="46" stroke={fill} strokeWidth="4" strokeLinecap="round" />
          <line x1="28" y1="88" x2="18" y2="82" stroke={fill} strokeWidth="4" strokeLinecap="round" />
          <line x1="112" y1="88" x2="122" y2="82" stroke={fill} strokeWidth="4" strokeLinecap="round" />
          <line x1="44" y1="68" x2="36" y2="60" stroke={fill} strokeWidth="4" strokeLinecap="round" />
          <line x1="96" y1="68" x2="104" y2="60" stroke={fill} strokeWidth="4" strokeLinecap="round" />
        </svg>
      );

    case "organic-blob":
      return (
        <svg viewBox="0 0 160 130" className="w-full h-full pointer-events-none" style={{ opacity }}>
          <path d="M 130 35 C 155 60 145 105 115 120 C 85 135 45 125 20 100 C -5 75 5 35 35 15 C 65 -5 105 10 130 35 Z" fill={fill} />
        </svg>
      );

    case "festival-diya":
      return (
        <svg viewBox="0 0 100 90" className="w-full h-full pointer-events-none drop-shadow-md" style={{ opacity }}>
          <defs>
            <radialGradient id={`diya-glow-${el.id || "d"}`} cx="50%" cy="40%" r="50%">
              <stop offset="0%" stopColor="#fef08a" stopOpacity="0.8" />
              <stop offset="60%" stopColor="#f59e0b" stopOpacity="0.3" />
              <stop offset="100%" stopColor="#ea580c" stopOpacity="0" />
            </radialGradient>
            <linearGradient id={`flame-grad-${el.id || "f"}`} x1="0" y1="1" x2="0" y2="0">
              <stop offset="0%" stopColor="#ea580c" />
              <stop offset="50%" stopColor="#f59e0b" />
              <stop offset="100%" stopColor="#fef08a" />
            </linearGradient>
          </defs>
          <circle cx="50" cy="30" r="26" fill={`url(#diya-glow-${el.id || "d"})`} />
          <path d="M 50 8 C 45 22 41 28 44 38 C 47 46 53 46 56 38 C 59 28 55 22 50 8 Z" fill={`url(#flame-grad-${el.id || "f"})`} />
          <path d="M 50 18 C 48 25 46 30 48 35 C 49 39 51 39 52 35 C 54 30 52 25 50 18 Z" fill="#ffffff" opacity="0.9" />
          <path d="M 16 52 C 16 75 30 84 50 84 C 70 84 84 75 84 52 C 84 48 76 52 50 52 C 24 52 16 48 16 52 Z" fill={fill} />
          <ellipse cx="50" cy="52" rx="34" ry="7" fill={accent || "#ea580c"} />
          <ellipse cx="50" cy="52" rx="27" ry="5" fill="#78350f" opacity="0.6" />
          <ellipse cx="50" cy="83" rx="18" ry="4" fill={accent || "#b45309"} />
          <circle cx="34" cy="65" r="2.5" fill="#ffffff" opacity="0.8" />
          <circle cx="42" cy="69" r="2.5" fill="#ffffff" opacity="0.8" />
          <circle cx="50" cy="70" r="2.5" fill="#ffffff" opacity="0.8" />
          <circle cx="58" cy="69" r="2.5" fill="#ffffff" opacity="0.8" />
          <circle cx="66" cy="65" r="2.5" fill="#ffffff" opacity="0.8" />
        </svg>
      );

    case "festival-holi":
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full pointer-events-none drop-shadow-md" style={{ opacity }}>
          <path d="M 50 35 Q 35 15 20 22 Q 10 28 22 40 Q 8 52 25 60 Q 35 65 50 55" fill={fill} opacity="0.9" />
          <path d="M 50 35 Q 65 15 80 20 Q 92 26 82 42 Q 95 55 78 62 Q 65 65 50 55" fill={accent} opacity="0.9" />
          <circle cx="28" cy="18" r="4" fill={fill} />
          <circle cx="12" cy="38" r="3" fill={fill} />
          <circle cx="75" cy="14" r="4" fill={accent} />
          <circle cx="88" cy="35" r="3" fill={accent} />
          <circle cx="85" cy="52" r="3.5" fill={fill} />
          <circle cx="15" cy="58" r="3.5" fill={accent} />
          <circle cx="50" cy="12" r="5" fill="#eab308" />
          <ellipse cx="50" cy="72" rx="36" ry="14" fill="#64748b" />
          <ellipse cx="50" cy="70" rx="34" ry="12" fill={fill} />
          <path d="M 22 70 Q 50 42 78 70 Z" fill={accent} />
          <path d="M 32 70 Q 50 50 68 70 Z" fill="#facc15" />
        </svg>
      );

    case "festival-eid":
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full pointer-events-none drop-shadow-md" style={{ opacity }}>
          <path d="M 58 12 C 34 16 20 38 24 64 C 28 82 44 94 62 90 C 44 86 36 70 38 52 C 40 34 50 20 68 14 C 64 13 61 12 58 12 Z" fill={fill} />
          <polygon points="66,24 68,30 74,30 69,34 71,40 66,36 61,40 63,34 58,30 64,30" fill={accent} />
          <line x1="68" y1="42" x2="68" y2="52" stroke={accent} strokeWidth="1.5" />
          <polygon points="68,52 61,58 75,58" fill={accent} />
          <polygon points="61,58 75,58 78,72 58,72" fill={fill} stroke={accent} strokeWidth="1" />
          <rect x="64" y="61" width="8" height="8" rx="2" fill="#fef08a" />
          <polygon points="58,72 78,72 72,78 64,78" fill={accent} />
          <circle cx="68" cy="80" r="1.5" fill={accent} />
        </svg>
      );

    case "festival-dandiya":
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full pointer-events-none drop-shadow-md" style={{ opacity }}>
          <g transform="rotate(35 50 50)">
            <rect x="46" y="8" width="8" height="84" rx="4" fill={fill} />
            <rect x="46" y="24" width="8" height="6" fill={accent} />
            <rect x="46" y="38" width="8" height="6" fill="#fbbf24" />
            <rect x="46" y="52" width="8" height="6" fill={accent} />
            <rect x="46" y="66" width="8" height="6" fill="#fbbf24" />
            <circle cx="50" cy="12" r="6" fill={accent} />
            <circle cx="50" cy="88" r="5" fill="#fbbf24" />
          </g>
          <g transform="rotate(-35 50 50)">
            <rect x="46" y="8" width="8" height="84" rx="4" fill={accent} />
            <rect x="46" y="24" width="8" height="6" fill={fill} />
            <rect x="46" y="38" width="8" height="6" fill="#fbbf24" />
            <rect x="46" y="52" width="8" height="6" fill={fill} />
            <rect x="46" y="66" width="8" height="6" fill="#fbbf24" />
            <circle cx="50" cy="12" r="6" fill={fill} />
            <circle cx="50" cy="88" r="5" fill="#fbbf24" />
          </g>
          <circle cx="50" cy="50" r="6" fill="#fef08a" />
          <polygon points="50,42 52,48 58,50 52,52 50,58 48,52 42,50 48,48" fill="#ffffff" />
        </svg>
      );

    case "festival-christmas":
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full pointer-events-none drop-shadow-md" style={{ opacity }}>
          <polygon points="50,4 53,13 62,13 55,18 57,27 50,22 43,27 45,18 38,13 47,13" fill="#facc15" />
          <polygon points="50,18 34,36 66,36" fill={fill} />
          <polygon points="50,30 26,52 74,52" fill={fill} />
          <polygon points="50,44 18,72 82,72" fill={fill} />
          <rect x="44" y="72" width="12" height="18" rx="2" fill="#78350f" />
          <circle cx="42" cy="32" r="3" fill={accent} />
          <circle cx="58" cy="34" r="2.5" fill="#facc15" />
          <circle cx="36" cy="48" r="3" fill="#38bdf8" />
          <circle cx="62" cy="46" r="3" fill={accent} />
          <circle cx="30" cy="65" r="3.5" fill="#facc15" />
          <circle cx="50" cy="62" r="3" fill={accent} />
          <circle cx="70" cy="66" r="3.5" fill="#38bdf8" />
        </svg>
      );

    case "festival-fireworks":
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full pointer-events-none drop-shadow-md" style={{ opacity }}>
          <circle cx="50" cy="50" r="5" fill="#ffffff" />
          {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg, i) => (
            <g key={deg} transform={`rotate(${deg} 50 50)`}>
              <line x1="50" y1="42" x2="50" y2="18" stroke={i % 2 === 0 ? fill : accent} strokeWidth="3" strokeLinecap="round" strokeDasharray="6,4" />
              <circle cx="50" cy="12" r={i % 3 === 0 ? 3 : 2} fill={i % 2 === 0 ? accent : "#facc15"} />
            </g>
          ))}
        </svg>
      );

    case "festival-pumpkin":
      return (
        <svg viewBox="0 0 100 95" className="w-full h-full pointer-events-none drop-shadow-md" style={{ opacity }}>
          <path d="M 48 18 C 48 6 58 4 64 6 C 62 10 56 12 54 18 Z" fill="#15803d" />
          <ellipse cx="50" cy="55" rx="42" ry="34" fill={fill} />
          <ellipse cx="50" cy="55" rx="30" ry="34" fill={fill} stroke="#c2410c" strokeWidth="1.5" />
          <ellipse cx="50" cy="55" rx="16" ry="34" fill={fill} stroke="#c2410c" strokeWidth="1.5" />
          <polygon points="34,42 42,48 32,50" fill={accent} />
          <polygon points="66,42 58,48 68,50" fill={accent} />
          <polygon points="50,52 54,58 46,58" fill={accent} />
          <path d="M 28 66 Q 34 72 40 68 Q 45 74 50 68 Q 55 74 60 68 Q 66 72 72 66 Q 62 82 38 80 Z" fill={accent} />
        </svg>
      );

    case "festival-rangoli":
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full pointer-events-none drop-shadow-md" style={{ opacity }}>
          <circle cx="50" cy="50" r="46" fill="none" stroke={fill} strokeWidth="2.5" strokeDasharray="4,3" />
          <circle cx="50" cy="50" r="40" fill={fill} opacity="0.15" />
          <circle cx="50" cy="50" r="36" fill="none" stroke={accent} strokeWidth="2" />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
            <g key={deg} transform={`rotate(${deg} 50 50)`}>
              <path d="M 50 50 Q 42 22 50 16 Q 58 22 50 50 Z" fill={fill} />
              <circle cx="50" cy="18" r="2.5" fill={accent} />
            </g>
          ))}
          <circle cx="50" cy="50" r="14" fill={accent} />
          <circle cx="50" cy="50" r="8" fill="#facc15" />
          <circle cx="50" cy="50" r="3.5" fill="#ffffff" />
        </svg>
      );

    case "festival-garland":
      return (
        <svg viewBox="0 0 140 70" className="w-full h-full pointer-events-none drop-shadow-md" style={{ opacity }}>
          <path d="M 8 18 Q 70 48 132 18" stroke="#15803d" strokeWidth="2.5" fill="none" />
          <polygon points="30,26 36,46 24,46" fill="#15803d" />
          <polygon points="70,33 76,55 64,55" fill="#15803d" />
          <polygon points="110,26 116,46 104,46" fill="#15803d" />
          <circle cx="16" cy="20" r="8" fill={fill} />
          <circle cx="16" cy="20" r="4" fill={accent} />
          <circle cx="48" cy="29" r="8" fill={accent} />
          <circle cx="48" cy="29" r="4" fill={fill} />
          <circle cx="70" cy="33" r="9" fill={fill} />
          <circle cx="70" cy="33" r="4.5" fill={accent} />
          <circle cx="92" cy="29" r="8" fill={accent} />
          <circle cx="92" cy="29" r="4" fill={fill} />
          <circle cx="124" cy="20" r="8" fill={fill} />
          <circle cx="124" cy="20" r="4" fill={accent} />
        </svg>
      );

    case "festival-badge":
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full pointer-events-none drop-shadow-md" style={{ opacity }}>
          <polygon
            points="50,2 62,10 76,4 84,16 98,16 100,30 110,36 106,50 110,64 100,70 98,84 84,84 76,96 62,90 50,98 38,90 24,96 16,84 2,84 0,70 2,56 0,50 2,44 0,30 2,16 16,16 24,4 38,10"
            fill={fill}
          />
          <circle cx="50" cy="50" r="30" fill={accent} />
          <circle cx="50" cy="50" r="26" fill={fill} />
          <text x="50" y="47" fontSize="8" fontWeight="900" fontFamily="sans-serif" fill="#ffffff" textAnchor="middle" letterSpacing="0.5">
            ★ FESTIVE ★
          </text>
          <text x="50" y="58" fontSize="8.5" fontWeight="900" fontFamily="sans-serif" fill="#facc15" textAnchor="middle">
            SPECIAL
          </text>
        </svg>
      );

    case "festival-kandil":
      return (
        <svg viewBox="0 0 100 125" className="w-full h-full pointer-events-none drop-shadow-md" style={{ opacity }}>
          <line x1="50" y1="2" x2="50" y2="16" stroke={fill} strokeWidth="2" />
          <circle cx="50" cy="16" r="3" fill={accent} />
          <polygon points="50,18 78,46 50,74 22,46" fill={fill} />
          <polygon points="50,26 70,46 50,66 30,46" fill="#fbbf24" opacity="0.9" />
          <polygon points="50,33 63,46 50,59 37,46" fill="#ffffff" opacity="0.85" />
          <polygon points="50,18 64,32 50,46 36,32" fill={accent} opacity="0.6" />
          <polygon points="22,46 36,32 36,60" fill={accent} />
          <polygon points="78,46 64,32 64,60" fill={accent} />
          <polygon points="50,6 56,18 44,18" fill={accent} />
          <polygon points="90,46 78,40 78,52" fill={accent} />
          <polygon points="10,46 22,40 22,52" fill={accent} />
          <rect x="36" y="74" width="28" height="6" rx="3" fill={accent} />
          <path d="M 38 80 C 36 96 32 110 30 122" stroke={fill} strokeWidth="2.5" strokeLinecap="round" fill="none" />
          <path d="M 44 80 C 43 96 41 112 40 124" stroke={accent} strokeWidth="2.5" strokeLinecap="round" fill="none" />
          <path d="M 50 80 C 50 96 50 114 50 125" stroke="#fbbf24" strokeWidth="3" strokeLinecap="round" fill="none" />
          <path d="M 56 80 C 57 96 59 112 60 124" stroke={accent} strokeWidth="2.5" strokeLinecap="round" fill="none" />
          <path d="M 62 80 C 64 96 68 110 70 122" stroke={fill} strokeWidth="2.5" strokeLinecap="round" fill="none" />
          <circle cx="30" cy="122" r="2.5" fill={fill} />
          <circle cx="40" cy="124" r="2.5" fill={accent} />
          <circle cx="50" cy="125" r="3" fill="#fbbf24" />
          <circle cx="60" cy="124" r="2.5" fill={accent} />
          <circle cx="70" cy="122" r="2.5" fill={fill} />
        </svg>
      );

    case "festival-sparkler":
      return (
        <svg viewBox="0 0 100 120" className="w-full h-full pointer-events-none drop-shadow-md" style={{ opacity }}>
          <line x1="50" y1="52" x2="50" y2="116" stroke="#94a3b8" strokeWidth="3" strokeLinecap="round" />
          <line x1="50" y1="36" x2="50" y2="52" stroke="#475569" strokeWidth="4" strokeLinecap="round" />
          <circle cx="50" cy="36" r="16" fill="#fef08a" opacity="0.3" />
          <circle cx="50" cy="36" r="8" fill="#ffffff" />
          {[0, 24, 48, 72, 96, 120, 144, 168, 192, 216, 240, 264, 288, 312, 336].map((deg, i) => (
            <g key={deg} transform={`rotate(${deg} 50 36)`}>
              <line x1="50" y1="28" x2="50" y2={i % 2 === 0 ? "8" : "14"} stroke={i % 3 === 0 ? "#ffffff" : fill} strokeWidth={i % 2 === 0 ? "2.5" : "1.8"} strokeLinecap="round" strokeDasharray="3,2" />
              <circle cx="50" cy={i % 2 === 0 ? "6" : "12"} r={i % 3 === 0 ? "2.5" : "1.5"} fill={i % 2 === 0 ? accent : "#fbbf24"} />
            </g>
          ))}
          <polygon points="50,22 53,32 63,36 53,40 50,50 47,40 37,36 47,32" fill="#ffffff" />
        </svg>
      );

    case "festival-pichkari":
      return (
        <svg viewBox="0 0 120 110" className="w-full h-full pointer-events-none drop-shadow-md" style={{ opacity }}>
          <path d="M 28 32 C 16 22 8 20 2 24 C 6 12 18 8 26 14" fill={accent} opacity="0.9" />
          <circle cx="8" cy="14" r="3.5" fill={accent} />
          <circle cx="16" cy="6" r="2.5" fill={fill} />
          <circle cx="22" cy="2" r="3" fill="#eab308" />
          <circle cx="36" cy="10" r="2.5" fill={accent} />
          <g transform="rotate(-38 65 55)">
            <polygon points="32,47 22,44 22,56 32,53" fill="#eab308" />
            <rect x="32" y="44" width="60" height="12" rx="3" fill={fill} stroke="#0f172a" strokeWidth="1.5" />
            <rect x="42" y="44" width="8" height="12" fill={accent} />
            <rect x="62" y="44" width="8" height="12" fill="#fbbf24" />
            <rect x="78" y="44" width="6" height="12" fill={accent} />
            <rect x="92" y="48" width="22" height="4" fill="#94a3b8" />
            <circle cx="118" cy="50" r="7" fill="none" stroke="#eab308" strokeWidth="3" />
          </g>
          <ellipse cx="88" cy="88" rx="26" ry="10" fill="#64748b" />
          <ellipse cx="88" cy="86" rx="24" ry="8" fill={accent} />
          <path d="M 68 86 Q 88 64 108 86 Z" fill={fill} />
          <circle cx="88" cy="74" r="4" fill="#facc15" />
          <circle cx="98" cy="80" r="2.5" fill="#ffffff" />
        </svg>
      );

    case "festival-mosque":
      return (
        <svg viewBox="0 0 120 110" className="w-full h-full pointer-events-none drop-shadow-md" style={{ opacity }}>
          <circle cx="60" cy="10" r="1.5" fill="#ffffff" />
          <circle cx="20" cy="22" r="1.5" fill="#fbbf24" />
          <circle cx="100" cy="22" r="1.5" fill="#fbbf24" />
          <path d="M 62 4 C 55 6 52 13 54 20 C 58 16 57 10 64 8 Z" fill={accent} />
          <path d="M 60 14 C 54 26 38 34 38 56 L 82 56 C 82 34 66 26 60 14 Z" fill={fill} />
          <line x1="60" y1="12" x2="60" y2="16" stroke={accent} strokeWidth="1.5" />
          <circle cx="60" cy="10" r="2" fill={accent} />
          <rect x="36" y="56" width="48" height="38" fill={fill} />
          <path d="M 50 94 L 50 72 C 50 64 70 64 70 72 L 70 94 Z" fill="#022c22" stroke={accent} strokeWidth="1.5" />
          <circle cx="60" cy="68" r="3" fill={accent} />
          <rect x="18" y="34" width="10" height="60" fill={fill} />
          <polygon points="16,34 23,20 30,34" fill={accent} />
          <line x1="23" y1="18" x2="23" y2="22" stroke={accent} strokeWidth="1" />
          <circle cx="23" cy="17" r="1.5" fill="#ffffff" />
          <rect x="21" y="44" width="4" height="7" rx="2" fill="#022c22" />
          <rect x="92" y="34" width="10" height="60" fill={fill} />
          <polygon points="90,34 97,20 104,34" fill={accent} />
          <line x1="97" y1="18" x2="97" y2="22" stroke={accent} strokeWidth="1" />
          <circle cx="97" cy="17" r="1.5" fill="#ffffff" />
          <rect x="95" y="44" width="4" height="7" rx="2" fill="#022c22" />
          <rect x="12" y="94" width="96" height="8" rx="2" fill={accent} />
        </svg>
      );

    case "festival-kalash":
      return (
        <svg viewBox="0 0 100 115" className="w-full h-full pointer-events-none drop-shadow-md" style={{ opacity }}>
          <ellipse cx="50" cy="24" rx="14" ry="18" fill="#78350f" />
          <ellipse cx="50" cy="24" rx="11" ry="15" fill="#92400e" />
          <circle cx="46" cy="18" r="2" fill="#451a03" />
          <circle cx="54" cy="18" r="2" fill="#451a03" />
          <circle cx="50" cy="22" r="2" fill="#451a03" />
          <polygon points="50,6 52,14 48,14" fill="#15803d" />
          <path d="M 50 36 Q 22 24 20 12 Q 34 26 46 36 Z" fill={accent} />
          <path d="M 50 36 Q 78 24 80 12 Q 66 26 54 36 Z" fill={accent} />
          <path d="M 50 36 Q 30 36 24 26 Q 36 38 48 38 Z" fill="#16a34a" />
          <path d="M 50 36 Q 70 36 76 26 Q 64 38 52 38 Z" fill="#16a34a" />
          <ellipse cx="50" cy="40" rx="22" ry="5" fill="#f59e0b" />
          <rect x="34" y="40" width="32" height="10" fill={fill} />
          <ellipse cx="50" cy="45" rx="18" ry="3" fill="#dc2626" />
          <ellipse cx="50" cy="74" rx="34" ry="28" fill={fill} />
          <ellipse cx="50" cy="74" rx="26" ry="22" fill="#ea580c" opacity="0.85" />
          <line x1="50" y1="62" x2="50" y2="82" stroke="#fef08a" strokeWidth="3" strokeLinecap="round" />
          <line x1="40" y1="72" x2="60" y2="72" stroke="#fef08a" strokeWidth="3" strokeLinecap="round" />
          <circle cx="45" cy="67" r="1.5" fill="#dc2626" />
          <circle cx="55" cy="67" r="1.5" fill="#dc2626" />
          <circle cx="45" cy="77" r="1.5" fill="#dc2626" />
          <circle cx="55" cy="77" r="1.5" fill="#dc2626" />
          <ellipse cx="50" cy="98" rx="22" ry="5" fill="#b45309" />
          <rect x="32" y="98" width="36" height="5" rx="2" fill="#f59e0b" />
        </svg>
      );

    case "festival-jingle-bells":
      return (
        <svg viewBox="0 0 115 115" className="w-full h-full pointer-events-none drop-shadow-md" style={{ opacity }}>
          <path d="M 58 26 C 42 12 28 20 40 32 C 48 38 56 32 58 30 Z" fill={accent} />
          <path d="M 58 26 C 74 12 88 20 76 32 C 68 38 60 32 58 30 Z" fill={accent} />
          <circle cx="58" cy="28" r="6" fill="#b91c1c" />
          <polygon points="58,16 62,6 66,16" fill="#15803d" />
          <polygon points="58,16 54,6 50,16" fill="#15803d" />
          <circle cx="54" cy="18" r="3.5" fill="#ef4444" />
          <circle cx="62" cy="18" r="3.5" fill="#ef4444" />
          <circle cx="58" cy="13" r="3.5" fill="#dc2626" />
          <g transform="rotate(-18 42 62)">
            <path d="M 32 44 C 34 36 50 36 52 44 L 56 68 C 60 74 24 74 28 68 Z" fill={fill} />
            <ellipse cx="42" cy="70" rx="16" ry="5" fill="#ca8a04" />
            <circle cx="42" cy="74" r="4.5" fill="#78350f" />
            <line x1="32" y1="56" x2="52" y2="56" stroke="#fef08a" strokeWidth="1.5" />
          </g>
          <g transform="rotate(18 74 62)">
            <path d="M 64 44 C 66 36 82 36 84 44 L 88 68 C 92 74 56 74 60 68 Z" fill={fill} />
            <ellipse cx="74" cy="70" rx="16" ry="5" fill="#ca8a04" />
            <circle cx="74" cy="74" r="4.5" fill="#78350f" />
            <line x1="64" y1="56" x2="84" y2="56" stroke="#fef08a" strokeWidth="1.5" />
          </g>
          <path d="M 52 34 C 44 48 38 60 36 72" stroke={accent} strokeWidth="3.5" strokeLinecap="round" fill="none" />
          <path d="M 64 34 C 72 48 78 60 80 72" stroke={accent} strokeWidth="3.5" strokeLinecap="round" fill="none" />
        </svg>
      );

    case "festival-champagne":
      return (
        <svg viewBox="0 0 115 115" className="w-full h-full pointer-events-none drop-shadow-md" style={{ opacity }}>
          <polygon points="58,6 61,16 71,16 63,22 66,32 58,26 50,32 53,22 45,16 55,16" fill="#facc15" />
          <circle cx="28" cy="18" r="2.5" fill="#ffffff" />
          <circle cx="88" cy="18" r="2.5" fill="#ffffff" />
          <circle cx="58" cy="42" r="3" fill="#ffffff" />
          <circle cx="48" cy="34" r="2" fill="#fbbf24" />
          <circle cx="68" cy="34" r="2" fill="#fbbf24" />
          <g transform="rotate(18 45 65)">
            <path d="M 38 32 L 52 32 L 48 64 C 48 70 42 70 42 64 Z" fill="rgba(255,255,255,0.25)" stroke="#ffffff" strokeWidth="1.5" />
            <path d="M 40 44 L 50 44 L 47 62 C 47 66 43 66 43 62 Z" fill={fill} />
            <line x1="45" y1="68" x2="45" y2="95" stroke="#ffffff" strokeWidth="2" />
            <ellipse cx="45" cy="96" rx="12" ry="3" fill="#ffffff" />
            <circle cx="44" cy="50" r="1.5" fill="#ffffff" />
            <circle cx="46" cy="56" r="1.5" fill="#ffffff" />
          </g>
          <g transform="rotate(-18 70 65)">
            <path d="M 63 32 L 77 32 L 73 64 C 73 70 67 70 67 64 Z" fill="rgba(255,255,255,0.25)" stroke="#ffffff" strokeWidth="1.5" />
            <path d="M 65 44 L 75 44 L 72 62 C 72 66 68 66 68 62 Z" fill={fill} />
            <line x1="70" y1="68" x2="70" y2="95" stroke="#ffffff" strokeWidth="2" />
            <ellipse cx="70" cy="96" rx="12" ry="3" fill="#ffffff" />
            <circle cx="69" cy="50" r="1.5" fill="#ffffff" />
            <circle cx="71" cy="56" r="1.5" fill="#ffffff" />
          </g>
          <path d="M 52 48 Q 58 42 64 48" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" fill="none" />
        </svg>
      );

    case "festival-puja-bell":
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full pointer-events-none drop-shadow-md" style={{ opacity }}>
          <rect x="47" y="10" width="6" height="22" rx="2" fill={fill || "#F57F17"} />
          <path d="M30 68 C30 46 38 34 50 34 C62 34 70 46 70 68 Z" fill={accent || "#FBC02D"} />
          <path d="M22 68 Q50 64 78 68 L76 74 Q50 71 24 74 Z" fill={fill || "#F57F17"} />
          <circle cx="50" cy="80" r="5" fill="#E65100" />
        </svg>
      );

    case "festival-swastik":
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full pointer-events-none drop-shadow-md" style={{ opacity }}>
          <g stroke={fill || "#C2185B"} strokeWidth="7" strokeLinecap="square" fill="none">
            <path d="M50 18 V82 M18 50 H82" />
            <path d="M50 18 H78 M82 50 V78 M50 82 H22 M18 50 V22" />
          </g>
          <circle cx="34" cy="34" r="3" fill={fill || "#C2185B"} />
          <circle cx="66" cy="34" r="3" fill={fill || "#C2185B"} />
          <circle cx="34" cy="66" r="3" fill={fill || "#C2185B"} />
          <circle cx="66" cy="66" r="3" fill={fill || "#C2185B"} />
        </svg>
      );

    case "festival-agarbatti":
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full pointer-events-none drop-shadow-md" style={{ opacity }}>
          <path d="M20 78 Q50 74 80 78 L76 86 Q50 82 24 86 Z" fill={fill || "#6D4C41"} />
          <line x1="42" y1="76" x2="30" y2="28" stroke="#3E2723" strokeWidth="2.5" />
          <line x1="50" y1="76" x2="50" y2="22" stroke="#3E2723" strokeWidth="2.5" />
          <line x1="58" y1="76" x2="70" y2="28" stroke="#3E2723" strokeWidth="2.5" />
          <circle cx="30" cy="27" r="2" fill={accent || "#FF5722"} />
          <circle cx="50" cy="21" r="2" fill={accent || "#FF5722"} />
          <circle cx="70" cy="27" r="2" fill={accent || "#FF5722"} />
          <path d="M49 18 Q45 10 52 5" stroke="#B0BEC5" strokeWidth="1.5" fill="none" strokeLinecap="round" />
        </svg>
      );

    default:
      return (
        <div
          style={{ width: "100%", height: "100%", backgroundColor: fill, borderRadius: 8, opacity }}
        />
      );
  }
}
