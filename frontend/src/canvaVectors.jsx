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

export const COMIC_STICKER_ITEMS = [
  {
    id: "comic-pow",
    type: "vector-graphic",
    name: "POW! Action Burst",
    subType: "comic-pow",
    width: 140,
    height: 120,
    fill: "#facc15",
    accent: "#ef4444",
    stroke: "#111827",
    text: "POW!",
    desc: "Explosive comic book POW action starburst",
    tags: ["comic", "pow", "action", "burst", "superhero", "cartoon", "popart", "sticker"]
  },
  {
    id: "comic-boom",
    type: "vector-graphic",
    name: "BOOM! Explosion",
    subType: "comic-boom",
    width: 145,
    height: 125,
    fill: "#f97316",
    accent: "#facc15",
    stroke: "#111827",
    text: "BOOM!",
    desc: "Dynamic comic cloud explosion with speed lines",
    tags: ["comic", "boom", "explosion", "fire", "burst", "action", "sticker"]
  },
  {
    id: "comic-wow",
    type: "vector-graphic",
    name: "WOW! Starburst",
    subType: "comic-wow",
    width: 135,
    height: 115,
    fill: "#ec4899",
    accent: "#06b6d4",
    stroke: "#111827",
    text: "WOW!",
    desc: "Retro pop-art halftone WOW bubble starburst",
    tags: ["comic", "wow", "popart", "retro", "surprise", "starburst", "sticker"]
  },
  {
    id: "comic-bang",
    type: "vector-graphic",
    name: "BANG! Sound Effect",
    subType: "comic-bang",
    width: 140,
    height: 115,
    fill: "#dc2626",
    accent: "#fef08a",
    stroke: "#111827",
    text: "BANG!",
    desc: "High-impact action gunshot comic sound effect",
    tags: ["comic", "bang", "action", "sound", "impact", "bullet", "sticker"]
  },
  {
    id: "comic-zap",
    type: "vector-graphic",
    name: "ZAP! Lightning Badge",
    subType: "comic-zap",
    width: 125,
    height: 125,
    fill: "#8b5cf6",
    accent: "#fde047",
    stroke: "#111827",
    text: "ZAP!",
    desc: "Electric high-voltage comic lightning bolt badge",
    tags: ["comic", "zap", "lightning", "electric", "energy", "shock", "sticker"]
  },
  {
    id: "comic-pop",
    type: "vector-graphic",
    name: "POP! Retro Bubble",
    subType: "comic-pop",
    width: 130,
    height: 115,
    fill: "#a855f7",
    accent: "#84cc16",
    stroke: "#111827",
    text: "POP!",
    desc: "Sweet candy pastel retro comic pop badge",
    tags: ["comic", "pop", "bubble", "retro", "candy", "sticker"]
  },
  {
    id: "comic-speech-bubble",
    type: "vector-graphic",
    name: "Comic Speech Bubble",
    subType: "comic-speech-bubble",
    width: 150,
    height: 110,
    fill: "#ffffff",
    accent: "#111827",
    stroke: "#111827",
    text: "SAY SOMETHING!",
    desc: "Classic dialogue speech bubble with editable text",
    tags: ["comic", "speech", "bubble", "dialogue", "talk", "chat", "text", "sticker"]
  },
  {
    id: "comic-hero-shield",
    type: "vector-graphic",
    name: "Superhero Star Shield",
    subType: "comic-hero-shield",
    width: 130,
    height: 130,
    fill: "#2563eb",
    accent: "#dc2626",
    stroke: "#111827",
    desc: "Classic superhero concentric star shield badge",
    tags: ["comic", "hero", "shield", "superhero", "star", "america", "sticker"]
  }
];

export const BUSINESS_STICKER_ITEMS = [
  {
    id: "biz-best-seller",
    type: "vector-graphic",
    name: "Best Seller Gold Ribbon",
    subType: "biz-best-seller",
    width: 135,
    height: 145,
    fill: "#f59e0b",
    accent: "#ffffff",
    stroke: "#b45309",
    text: "BEST SELLER",
    desc: "Golden award medallion with draped dual ribbon tails",
    tags: ["business", "bestseller", "ribbon", "award", "gold", "medal", "sticker"]
  },
  {
    id: "biz-quality-guarantee",
    type: "vector-graphic",
    name: "100% Quality Guaranteed",
    subType: "biz-quality-guarantee",
    width: 130,
    height: 130,
    fill: "#eab308",
    accent: "#1e293b",
    stroke: "#854d0e",
    text: "100% GUARANTEE",
    desc: "Official certification guarantee seal with laurel wreath",
    tags: ["business", "quality", "guarantee", "warranty", "certified", "seal", "sticker"]
  },
  {
    id: "biz-verified-badge",
    type: "vector-graphic",
    name: "Verified & Trusted Shield",
    subType: "biz-verified-badge",
    width: 120,
    height: 135,
    fill: "#0284c7",
    accent: "#ffffff",
    stroke: "#0369a1",
    text: "VERIFIED",
    desc: "Hexagonal trust seal with checkmark for businesses",
    tags: ["business", "verified", "trusted", "shield", "security", "check", "sticker"]
  },
  {
    id: "biz-limited-offer",
    type: "vector-graphic",
    name: "Limited Time Offer Tag",
    subType: "biz-limited-offer",
    width: 140,
    height: 120,
    fill: "#dc2626",
    accent: "#ffffff",
    stroke: "#991b1b",
    text: "LIMITED OFFER",
    desc: "Urgency promo badge with stopwatch clock icon",
    tags: ["business", "limited", "offer", "sale", "urgent", "clock", "discount", "sticker"]
  },
  {
    id: "biz-free-shipping",
    type: "vector-graphic",
    name: "Free Fast Shipping",
    subType: "biz-free-shipping",
    width: 145,
    height: 100,
    fill: "#059669",
    accent: "#ffffff",
    stroke: "#047857",
    text: "FREE SHIPPING",
    desc: "Delivery van express shipping badge",
    tags: ["business", "shipping", "delivery", "free", "truck", "commerce", "sticker"]
  },
  {
    id: "biz-top-rated",
    type: "vector-graphic",
    name: "Top Rated 5-Star Seal",
    subType: "biz-top-rated",
    width: 145,
    height: 90,
    fill: "#0f172a",
    accent: "#fbbf24",
    stroke: "#334155",
    text: "TOP RATED",
    desc: "Customer review trust rating pill with 5 gold stars",
    tags: ["business", "rating", "review", "stars", "trusted", "quality", "sticker"]
  },
  {
    id: "biz-secure-checkout",
    type: "vector-graphic",
    name: "100% Secure Checkout",
    subType: "biz-secure-checkout",
    width: 130,
    height: 125,
    fill: "#10b981",
    accent: "#ffffff",
    stroke: "#065f46",
    text: "SECURE CHECKOUT",
    desc: "Security padlock shield for safe transactions",
    tags: ["business", "secure", "lock", "security", "checkout", "payment", "sticker"]
  },
  {
    id: "biz-new-arrival",
    type: "vector-graphic",
    name: "New Arrival Badge",
    subType: "biz-new-arrival",
    width: 135,
    height: 95,
    fill: "#8b5cf6",
    accent: "#ffffff",
    stroke: "#6d28d9",
    text: "NEW ARRIVAL",
    desc: "Modern trendy retail corner badge with sparkles",
    tags: ["business", "new", "arrival", "trend", "retail", "shop", "tag", "sticker"]
  }
];

export const POSTER_STICKER_ITEMS = [
  {
    id: "poster-big-sale",
    type: "vector-graphic",
    name: "BIG SALE 50% OFF",
    subType: "poster-big-sale",
    width: 140,
    height: 130,
    fill: "#fde047",
    accent: "#e11d48",
    stroke: "#9f1239",
    text: "BIG SALE 50% OFF",
    desc: "High-voltage jagged starburst discount price sticker",
    tags: ["poster", "sale", "discount", "50%", "price", "burst", "sticker"]
  },
  {
    id: "poster-save-the-date",
    type: "vector-graphic",
    name: "Save The Date Calendar",
    subType: "poster-save-the-date",
    width: 125,
    height: 130,
    fill: "#ea580c",
    accent: "#ffffff",
    stroke: "#c2410c",
    text: "SAVE THE DATE",
    desc: "Event calendar reminder badge with pinned heart",
    tags: ["poster", "event", "calendar", "wedding", "party", "date", "invitation", "sticker"]
  },
  {
    id: "poster-special-guest",
    type: "vector-graphic",
    name: "VIP Special Guest Pass",
    subType: "poster-special-guest",
    width: 120,
    height: 140,
    fill: "#1e1e24",
    accent: "#fbbf24",
    stroke: "#d97706",
    text: "VIP PASS",
    desc: "Concert and event VIP special guest access badge",
    tags: ["poster", "vip", "guest", "pass", "event", "concert", "badge", "sticker"]
  },
  {
    id: "poster-coming-soon",
    type: "vector-graphic",
    name: "Coming Soon Rubber Stamp",
    subType: "poster-coming-soon",
    width: 155,
    height: 75,
    fill: "#dc2626",
    accent: "#ffffff",
    stroke: "#991b1b",
    text: "COMING SOON",
    desc: "Angled red retro rubber stamp for upcoming launches",
    tags: ["poster", "coming", "soon", "launch", "stamp", "teaser", "sticker"]
  },
  {
    id: "poster-scan-me",
    type: "vector-graphic",
    name: "Scan Me QR Prompt",
    subType: "poster-scan-me",
    width: 125,
    height: 130,
    fill: "#0f172a",
    accent: "#38bdf8",
    stroke: "#1e293b",
    text: "SCAN ME",
    desc: "Call-to-action smartphone QR code scanning prompt",
    tags: ["poster", "scan", "qr", "menu", "code", "phone", "cta", "sticker"]
  },
  {
    id: "poster-organic-eco",
    type: "vector-graphic",
    name: "100% Natural Organic Seal",
    subType: "poster-organic-eco",
    width: 125,
    height: 125,
    fill: "#15803d",
    accent: "#ffffff",
    stroke: "#166534",
    text: "100% ORGANIC",
    desc: "Eco kraft leaf seal for organic food & natural products",
    tags: ["poster", "organic", "natural", "eco", "green", "healthy", "food", "sticker"]
  },
  {
    id: "poster-handmade",
    type: "vector-graphic",
    name: "Handmade With Love",
    subType: "poster-handmade",
    width: 125,
    height: 125,
    fill: "#f43f5e",
    accent: "#ffffff",
    stroke: "#be123c",
    text: "HANDMADE",
    desc: "Artisan craft stamp with stitched hearts",
    tags: ["poster", "handmade", "love", "craft", "heart", "artisan", "custom", "sticker"]
  },
  {
    id: "poster-hot-deal",
    type: "vector-graphic",
    name: "Hot Deal Flame Badge",
    subType: "poster-hot-deal",
    width: 120,
    height: 135,
    fill: "#ea580c",
    accent: "#facc15",
    stroke: "#9a3412",
    text: "HOT DEAL!",
    desc: "Blazing fire flame badge for promotional hot sales",
    tags: ["poster", "hot", "deal", "fire", "flame", "sale", "promo", "sticker"]
  }
];

export const CALENDAR_STICKER_ITEMS = [
  // ── Months ──
  {
    id: "sticker-january",
    type: "vector-graphic",
    name: "January",
    subType: "cal-january",
    fill: "#0284c7",
    accent: "#38bdf8",
    width: 140,
    height: 90,
    desc: "Frosty winter January bold typography sticker",
    tags: ["january", "month", "winter", "calendar", "new year", "typography", "sticker"]
  },
  {
    id: "sticker-february",
    type: "vector-graphic",
    name: "February",
    subType: "cal-february",
    fill: "#9333ea",
    accent: "#f472b6",
    width: 140,
    height: 90,
    desc: "3D purple dotted bubble February sticker",
    tags: ["february", "month", "valentine", "calendar", "typography", "sticker"]
  },
  {
    id: "sticker-march",
    type: "vector-graphic",
    name: "March",
    subType: "cal-march",
    fill: "#059669",
    accent: "#34d399",
    width: 140,
    height: 90,
    desc: "Green striped 3D cyan shadow March sticker",
    tags: ["march", "month", "spring", "calendar", "typography", "sticker"]
  },
  {
    id: "sticker-april",
    type: "vector-graphic",
    name: "April",
    subType: "cal-april",
    fill: "#f59e0b",
    accent: "#fde047",
    width: 140,
    height: 90,
    desc: "Golden yellow wavy shaded April sticker",
    tags: ["april", "month", "easter", "spring", "calendar", "typography", "sticker"]
  },
  {
    id: "sticker-may",
    type: "vector-graphic",
    name: "May",
    subType: "cal-may",
    fill: "#e11d48",
    accent: "#fda4af",
    width: 140,
    height: 90,
    desc: "Blooming spring May typography sticker",
    tags: ["may", "month", "spring", "calendar", "typography", "sticker"]
  },
  {
    id: "sticker-june",
    type: "vector-graphic",
    name: "June",
    subType: "cal-june",
    fill: "#ea580c",
    accent: "#fbbf24",
    width: 140,
    height: 90,
    desc: "Sunny bright June summer sticker",
    tags: ["june", "month", "summer", "calendar", "typography", "sticker"]
  },
  {
    id: "sticker-july",
    type: "vector-graphic",
    name: "July",
    subType: "cal-july",
    fill: "#0891b2",
    accent: "#22d3ee",
    width: 140,
    height: 90,
    desc: "Vibrant mid-summer July typography sticker",
    tags: ["july", "month", "summer", "vacation", "calendar", "typography", "sticker"]
  },
  {
    id: "sticker-august",
    type: "vector-graphic",
    name: "August",
    subType: "cal-august",
    fill: "#d97706",
    accent: "#fbbf24",
    width: 140,
    height: 90,
    desc: "Golden sunset August sticker",
    tags: ["august", "month", "summer", "calendar", "typography", "sticker"]
  },
  {
    id: "sticker-september",
    type: "vector-graphic",
    name: "September",
    subType: "cal-september",
    fill: "#c2410c",
    accent: "#fbbf24",
    width: 140,
    height: 90,
    desc: "Autumn back-to-school September sticker",
    tags: ["september", "month", "autumn", "fall", "calendar", "typography", "sticker"]
  },
  {
    id: "sticker-october",
    type: "vector-graphic",
    name: "October",
    subType: "cal-october",
    fill: "#ea580c",
    accent: "#facc15",
    width: 140,
    height: 90,
    desc: "Spooky fall pumpkin October sticker",
    tags: ["october", "month", "halloween", "fall", "calendar", "typography", "sticker"]
  },
  {
    id: "sticker-november",
    type: "vector-graphic",
    name: "November",
    subType: "cal-november",
    fill: "#b45309",
    accent: "#fde68a",
    width: 140,
    height: 90,
    desc: "Harvest Thanksgiving November sticker",
    tags: ["november", "month", "thanksgiving", "fall", "calendar", "typography", "sticker"]
  },
  {
    id: "sticker-december",
    type: "vector-graphic",
    name: "December",
    subType: "cal-december",
    fill: "#dc2626",
    accent: "#16a34a",
    width: 140,
    height: 90,
    desc: "Holiday Christmas festive December sticker",
    tags: ["december", "month", "christmas", "holiday", "winter", "calendar", "typography", "sticker"]
  },

  // ── Days of the Week ──
  {
    id: "sticker-monday",
    type: "vector-graphic",
    name: "Monday",
    subType: "cal-monday",
    fill: "#4f46e5",
    accent: "#38bdf8",
    width: 140,
    height: 90,
    desc: "Fresh start Monday typography sticker",
    tags: ["monday", "day", "week", "calendar", "typography", "sticker"]
  },
  {
    id: "sticker-tuesday",
    type: "vector-graphic",
    name: "Tuesday",
    subType: "cal-tuesday",
    fill: "#7c3aed",
    accent: "#c4b5fd",
    width: 140,
    height: 90,
    desc: "Arched dotted purple Tuesday sticker",
    tags: ["tuesday", "day", "week", "calendar", "typography", "sticker"]
  },
  {
    id: "sticker-wednesday",
    type: "vector-graphic",
    name: "Wednesday",
    subType: "cal-wednesday",
    fill: "#0d9488",
    accent: "#5eead4",
    width: 145,
    height: 90,
    desc: "Mid-week hump day Wednesday typography sticker",
    tags: ["wednesday", "day", "week", "calendar", "typography", "sticker"]
  },
  {
    id: "sticker-thursday",
    type: "vector-graphic",
    name: "Thursday",
    subType: "cal-thursday",
    fill: "#ea580c",
    accent: "#fef08a",
    width: 140,
    height: 90,
    desc: "Throwback Thursday typography sticker",
    tags: ["thursday", "day", "week", "calendar", "typography", "sticker"]
  },
  {
    id: "sticker-friday",
    type: "vector-graphic",
    name: "Friday",
    subType: "cal-friday",
    fill: "#db2777",
    accent: "#fde047",
    width: 140,
    height: 90,
    desc: "TGIF Weekend celebration Friday sticker",
    tags: ["friday", "day", "week", "tgif", "weekend", "calendar", "typography", "sticker"]
  },
  {
    id: "sticker-saturday",
    type: "vector-graphic",
    name: "Saturday",
    subType: "cal-saturday",
    fill: "#8b5cf6",
    accent: "#fb7185",
    width: 140,
    height: 90,
    desc: "Party & fun Saturday typography sticker",
    tags: ["saturday", "day", "week", "weekend", "party", "calendar", "typography", "sticker"]
  },
  {
    id: "sticker-sunday",
    type: "vector-graphic",
    name: "Sunday",
    subType: "cal-sunday",
    fill: "#f59e0b",
    accent: "#fef08a",
    width: 140,
    height: 90,
    desc: "Sunny relaxing Sunday typography sticker",
    tags: ["sunday", "day", "week", "weekend", "relax", "calendar", "typography", "sticker"]
  },

  // ── Seasons ──
  {
    id: "sticker-spring",
    type: "vector-graphic",
    name: "Spring",
    subType: "cal-spring",
    fill: "#10b981",
    accent: "#f472b6",
    width: 140,
    height: 90,
    desc: "Fresh floral pastel Spring season sticker",
    tags: ["spring", "season", "bloom", "flowers", "calendar", "typography", "sticker"]
  },
  {
    id: "sticker-summer",
    type: "vector-graphic",
    name: "Summer",
    subType: "cal-summer",
    fill: "#06b6d4",
    accent: "#f59e0b",
    width: 140,
    height: 90,
    desc: "Tropical sunny vacation Summer season sticker",
    tags: ["summer", "season", "sun", "beach", "vacation", "calendar", "typography", "sticker"]
  },
  {
    id: "sticker-autumn",
    type: "vector-graphic",
    name: "Autumn",
    subType: "cal-autumn",
    fill: "#b91c1c",
    accent: "#f59e0b",
    width: 140,
    height: 90,
    desc: "Cozy warm foliage Autumn season sticker",
    tags: ["autumn", "fall", "season", "leaves", "calendar", "typography", "sticker"]
  },
  {
    id: "sticker-winter",
    type: "vector-graphic",
    name: "Winter",
    subType: "cal-winter",
    fill: "#0284c7",
    accent: "#38bdf8",
    width: 140,
    height: 90,
    desc: "Frosty snowflake chilly Winter season sticker",
    tags: ["winter", "season", "snow", "ice", "calendar", "typography", "sticker"]
  }
];

export const CANVA_VECTOR_CATEGORIES = [
  {
    id: "calendar-stickers",
    title: "📅 Days, Months & Seasons",
    items: CALENDAR_STICKER_ITEMS
  },
  {
    id: "comic-stickers",
    title: "💥 Comic Book Stickers",
    items: COMIC_STICKER_ITEMS
  },
  {
    id: "business-stickers",
    title: "💼 Business & Trust Seals",
    items: BUSINESS_STICKER_ITEMS
  },
  {
    id: "poster-stickers",
    title: "🏷️ Poster & Sale Stickers",
    items: POSTER_STICKER_ITEMS
  },
  {
    id: "peeled-stickers",
    title: "Peeled Badges & Stickers",
    items: PEELED_STICKER_ITEMS
  },
  {
    id: "festivals-vectors",
    title: "🎉 Festive SVGs & Motifs",
    items: FESTIVAL_VECTOR_ITEMS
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

  // Intercept calendar sticker items (whether legacy image-sticker, with broken src, or new cal- subType)
  let subType = el?.subType;
  if (!subType || subType === "image-sticker") {
    if (typeof el?.src === "string") {
      const match = el.src.match(/sticker-(january|february|march|april|may|june|july|august|september|october|november|december|monday|tuesday|wednesday|thursday|friday|saturday|sunday|spring|summer|autumn|winter)/);
      if (match) subType = `cal-${match[1]}`;
    } else if (typeof el?.id === "string") {
      const match = el.id.match(/(?:vector-)?sticker-(january|february|march|april|may|june|july|august|september|october|november|december|monday|tuesday|wednesday|thursday|friday|saturday|sunday|spring|summer|autumn|winter)/);
      if (match) subType = `cal-${match[1]}`;
    }
  } else if (subType.startsWith("sticker-") && /sticker-(january|february|march|april|may|june|july|august|september|october|november|december|monday|tuesday|wednesday|thursday|friday|saturday|sunday|spring|summer|autumn|winter)/.test(subType)) {
    subType = subType.replace("sticker-", "cal-");
  }

  // Only render <img> if it is truly an image sticker AND not intercepted by calendar stickers
  if (!subType?.startsWith("cal-") && (el?.subType === "image-sticker" || (el?.type === "sticker" && el?.src))) {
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
    !subType?.startsWith("cal-") &&
    ((el.subType &&
      (el.subType.startsWith("sticker-") ||
        el.subType.startsWith("icon-") ||
        el.subType.startsWith("badge-") ||
        el.subType.startsWith("ribbon-") ||
        el.subType.startsWith("frame-") ||
        el.subType.startsWith("tag-") ||
        el.subType.startsWith("cta-") ||
        el.subType.startsWith("vector-prism") ||
        el.subType.startsWith("vector-isometric") ||
        el.subType.startsWith("vector-retro-banner") ||
        el.subType.startsWith("vector-cyber") ||
        el.subType.startsWith("vector-scalloped") ||
        el.subType.startsWith("vector-neo"))) ||
    el.assetKey)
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

  switch (subType || el.subType) {
    // ══════════════════════════════════════════════════════════
    // ── CALENDAR STICKERS (Months, Days & Seasons) ──
    // ══════════════════════════════════════════════════════════
    case "cal-january":
      return (
        <svg viewBox="0 0 140 90" className="w-full h-full pointer-events-none drop-shadow-md" style={{ opacity }}>
          <defs>
            <linearGradient id={`grad-jan-${el.id || "1"}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#38bdf8" />
              <stop offset="100%" stopColor="#0284c7" />
            </linearGradient>
          </defs>
          <rect x="5" y="10" width="130" height="70" rx="20" fill="#ffffff" stroke="#e0f2fe" strokeWidth="2.5" />
          <rect x="8" y="13" width="124" height="64" rx="17" fill={fill !== "#f59e0b" ? fill : `url(#grad-jan-${el.id || "1"})`} />
          <path d="M 8 26 C 18 28 26 21 34 26 C 44 32 52 22 62 25 C 72 29 80 20 90 26 C 100 31 112 21 122 25 L 122 18 C 122 15 120 13 117 13 L 23 13 C 15 13 8 15 8 20 Z" fill="#ffffff" opacity="0.9" />
          <g stroke="#ffffff" strokeWidth="1.6" strokeLinecap="round" opacity="0.95">
            <line x1="114" y1="28" x2="114" y2="42" />
            <line x1="107" y1="35" x2="121" y2="35" />
            <line x1="109" y1="30" x2="119" y2="40" />
            <line x1="109" y1="40" x2="119" y2="30" />
            <line x1="22" y1="58" x2="22" y2="68" strokeWidth="1.2" />
            <line x1="17" y1="63" x2="27" y2="63" strokeWidth="1.2" />
            <line x1="19" y1="60" x2="25" y2="66" strokeWidth="1.2" />
            <line x1="19" y1="66" x2="25" y2="60" strokeWidth="1.2" />
          </g>
          <polygon points="102,56 104,61 109,63 104,65 102,70 100,65 95,63 100,61" fill="#ffffff" opacity="0.9" />
          <polygon points="32,36 33,39 36,40 33,41 32,44 31,41 28,40 31,39" fill="#f0f9ff" opacity="0.8" />
          <text x="70" y="55" textAnchor="middle" fontFamily="'Impact', 'Arial Black', sans-serif" fontSize="22" fontWeight="900" fill="#0369a1" letterSpacing="1">
            JANUARY
          </text>
          <text x="69" y="53" textAnchor="middle" fontFamily="'Impact', 'Arial Black', sans-serif" fontSize="22" fontWeight="900" fill="#ffffff" letterSpacing="1">
            JANUARY
          </text>
          <text x="70" y="68" textAnchor="middle" fontFamily="'Inter', sans-serif" fontSize="6.5" fontWeight="800" fill="#e0f2fe" letterSpacing="2">
            ❄ WINTER SEASON ❄
          </text>
        </svg>
      );

    case "cal-february":
      return (
        <svg viewBox="0 0 140 90" className="w-full h-full pointer-events-none drop-shadow-md" style={{ opacity }}>
          <defs>
            <linearGradient id={`grad-feb-${el.id || "2"}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#c084fc" />
              <stop offset="100%" stopColor="#9333ea" />
            </linearGradient>
          </defs>
          <rect x="5" y="10" width="130" height="70" rx="22" fill="#ffffff" stroke="#f3e8ff" strokeWidth="2.5" />
          <rect x="8" y="13" width="124" height="64" rx="19" fill={fill !== "#f59e0b" ? fill : `url(#grad-feb-${el.id || "2"})`} />
          {[20, 32, 44, 56, 68, 80, 92, 104, 116].map((cx, i) => (
            <circle key={i} cx={cx} cy="22" r={i % 2 === 0 ? "2.5" : "1.8"} fill="#ffffff" opacity="0.25" />
          ))}
          <path d="M 22 34 C 22 30 25 28 28 28 C 30 28 32 29 33 31 C 34 29 36 28 38 28 C 41 28 44 30 44 34 C 44 40 33 46 33 46 C 33 46 22 40 22 34 Z" fill="#f472b6" stroke="#ffffff" strokeWidth="1.2" />
          <path d="M 104 52 C 104 49 106 47 108 47 C 110 47 111 48 112 49 C 113 48 114 47 116 47 C 118 47 120 49 120 52 C 120 56 112 61 112 61 C 112 61 104 56 104 52 Z" fill="#fb7185" stroke="#ffffff" strokeWidth="1" />
          <text x="70" y="54" textAnchor="middle" fontFamily="'Impact', 'Arial Black', sans-serif" fontSize="21" fontWeight="900" fill="#581c87" letterSpacing="1">
            FEBRUARY
          </text>
          <text x="69" y="52" textAnchor="middle" fontFamily="'Impact', 'Arial Black', sans-serif" fontSize="21" fontWeight="900" fill="#ffffff" letterSpacing="1">
            FEBRUARY
          </text>
          <rect x="42" y="62" width="56" height="11" rx="5.5" fill="#fdf4ff" opacity="0.9" />
          <text x="70" y="70" textAnchor="middle" fontFamily="'Inter', sans-serif" fontSize="6" fontWeight="800" fill="#9333ea" letterSpacing="1">
            ♥ MONTH OF LOVE ♥
          </text>
        </svg>
      );

    case "cal-march":
      return (
        <svg viewBox="0 0 140 90" className="w-full h-full pointer-events-none drop-shadow-md" style={{ opacity }}>
          <defs>
            <linearGradient id={`grad-mar-${el.id || "3"}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#34d399" />
              <stop offset="100%" stopColor="#059669" />
            </linearGradient>
          </defs>
          <polygon points="12,10 132,10 126,80 6,80" fill="#ffffff" stroke="#d1fae5" strokeWidth="2.5" />
          <polygon points="14,12 130,12 124,78 8,78" fill={fill !== "#f59e0b" ? fill : `url(#grad-mar-${el.id || "3"})`} />
          <path d="M 28 12 L 40 12 L 20 78 L 8 78 Z" fill="#ffffff" opacity="0.12" />
          <path d="M 48 12 L 60 12 L 40 78 L 28 78 Z" fill="#ffffff" opacity="0.12" />
          <g transform="translate(18, 26)">
            <circle cx="10" cy="5" r="4.5" fill="#a7f3d0" stroke="#047857" strokeWidth="0.8" />
            <circle cx="15" cy="10" r="4.5" fill="#a7f3d0" stroke="#047857" strokeWidth="0.8" />
            <circle cx="10" cy="15" r="4.5" fill="#a7f3d0" stroke="#047857" strokeWidth="0.8" />
            <circle cx="5" cy="10" r="4.5" fill="#a7f3d0" stroke="#047857" strokeWidth="0.8" />
            <path d="M 10 14 Q 9 22 15 24" stroke="#047857" strokeWidth="1.8" fill="none" strokeLinecap="round" />
          </g>
          <text x="76" y="52" textAnchor="middle" fontFamily="'Impact', 'Arial Black', sans-serif" fontSize="26" fontWeight="900" fill="#064e3b" letterSpacing="1.5">
            MARCH
          </text>
          <text x="74" y="50" textAnchor="middle" fontFamily="'Impact', 'Arial Black', sans-serif" fontSize="26" fontWeight="900" fill="#ffffff" letterSpacing="1.5">
            MARCH
          </text>
          <rect x="44" y="60" width="64" height="12" rx="3" fill="#064e3b" />
          <text x="76" y="69" textAnchor="middle" fontFamily="'Inter', sans-serif" fontSize="6.5" fontWeight="900" fill="#6ee7b7" letterSpacing="1.5">
            ★ FRESH SPRING ★
          </text>
        </svg>
      );

    case "cal-april":
      return (
        <svg viewBox="0 0 140 90" className="w-full h-full pointer-events-none drop-shadow-md" style={{ opacity }}>
          <defs>
            <linearGradient id={`grad-apr-${el.id || "4"}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#fde047" />
              <stop offset="100%" stopColor="#f59e0b" />
            </linearGradient>
          </defs>
          <path d="M 10 25 C 10 16 18 10 28 10 L 112 10 C 122 10 130 16 130 25 L 126 65 C 126 74 118 80 108 80 L 24 80 C 14 80 6 74 6 65 Z" fill="#ffffff" stroke="#fef3c7" strokeWidth="2.5" />
          <path d="M 13 26 C 13 18 20 13 29 13 L 111 13 C 120 13 127 18 127 26 L 123 63 C 123 71 116 77 107 77 L 26 77 C 17 77 10 71 10 63 Z" fill={fill !== "#f59e0b" ? fill : `url(#grad-apr-${el.id || "4"})`} />
          <g transform="translate(108, 16)">
            {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
              <ellipse key={deg} cx="12" cy="12" rx="3.5" ry="8" fill="#ffffff" stroke="#fef08a" strokeWidth="0.8" transform={`rotate(${deg} 12 12)`} />
            ))}
            <circle cx="12" cy="12" r="4.5" fill="#f59e0b" stroke="#ffffff" strokeWidth="1" />
          </g>
          <path d="M 14 62 Q 40 54 68 62 T 122 62" stroke="#ffffff" strokeWidth="2.5" fill="none" opacity="0.4" />
          <text x="64" y="53" textAnchor="middle" fontFamily="'Impact', 'Arial Black', sans-serif" fontSize="28" fontWeight="900" fill="#92400e" letterSpacing="1">
            APRIL
          </text>
          <text x="62" y="51" textAnchor="middle" fontFamily="'Impact', 'Arial Black', sans-serif" fontSize="28" fontWeight="900" fill="#ffffff" letterSpacing="1">
            APRIL
          </text>
          <text x="63" y="68" textAnchor="middle" fontFamily="'Inter', sans-serif" fontSize="6.5" fontWeight="800" fill="#78350f" letterSpacing="1.2">
            BLOOM &amp; SUNSHINE
          </text>
        </svg>
      );

    case "cal-may":
      return (
        <svg viewBox="0 0 140 90" className="w-full h-full pointer-events-none drop-shadow-md" style={{ opacity }}>
          <defs>
            <linearGradient id={`grad-may-${el.id || "5"}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#fb7185" />
              <stop offset="100%" stopColor="#e11d48" />
            </linearGradient>
          </defs>
          <rect x="8" y="10" width="124" height="70" rx="24" fill="#ffffff" stroke="#ffe4e6" strokeWidth="2.5" />
          <rect x="11" y="13" width="118" height="64" rx="21" fill={fill !== "#f59e0b" ? fill : `url(#grad-may-${el.id || "5"})`} />
          <g transform="translate(16, 18)">
            <circle cx="12" cy="12" r="8" fill="#fda4af" />
            <circle cx="12" cy="12" r="5" fill="#f43f5e" />
            <circle cx="12" cy="12" r="2.5" fill="#fff1f2" />
            <path d="M 6 18 C 2 22 4 28 10 26 C 10 26 12 20 6 18 Z" fill="#86efac" />
          </g>
          <polygon points="115,22 117,27 122,29 117,31 115,36 113,31 108,29 113,27" fill="#fef08a" />
          <polygon points="106,62 107,65 110,66 107,67 106,70 105,67 102,66 105,65" fill="#fef08a" opacity="0.8" />
          <text x="74" y="55" textAnchor="middle" fontFamily="'Impact', 'Georgia', serif" fontSize="34" fontWeight="900" fontStyle="italic" fill="#881337" letterSpacing="2">
            MAY
          </text>
          <text x="72" y="53" textAnchor="middle" fontFamily="'Impact', 'Georgia', serif" fontSize="34" fontWeight="900" fontStyle="italic" fill="#ffffff" letterSpacing="2">
            MAY
          </text>
          <text x="73" y="69" textAnchor="middle" fontFamily="'Inter', sans-serif" fontSize="6.5" fontWeight="800" fill="#fff1f2" letterSpacing="2">
            SPRING BLOSSOMS
          </text>
        </svg>
      );

    case "cal-june":
      return (
        <svg viewBox="0 0 140 90" className="w-full h-full pointer-events-none drop-shadow-md" style={{ opacity }}>
          <defs>
            <linearGradient id={`grad-jun-${el.id || "6"}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#fbbf24" />
              <stop offset="100%" stopColor="#ea580c" />
            </linearGradient>
          </defs>
          <rect x="6" y="10" width="128" height="70" rx="18" fill="#ffffff" stroke="#fed7aa" strokeWidth="2.5" />
          <rect x="9" y="13" width="122" height="64" rx="15" fill={fill !== "#f59e0b" ? fill : `url(#grad-jun-${el.id || "6"})`} />
          <g transform="translate(18, 16)">
            {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => (
              <line key={deg} x1="14" y1="14" x2="14" y2="2" stroke="#fde047" strokeWidth="2" strokeLinecap="round" transform={`rotate(${deg} 14 14)`} />
            ))}
            <circle cx="14" cy="14" r="8" fill="#fbbf24" stroke="#ffffff" strokeWidth="1.5" />
            <rect x="9" y="11" width="4.5" height="3.5" rx="1" fill="#1e293b" />
            <rect x="15.5" y="11" width="4.5" height="3.5" rx="1" fill="#1e293b" />
            <line x1="13.5" y1="12.5" x2="15.5" y2="12.5" stroke="#1e293b" strokeWidth="1" />
          </g>
          <path d="M 9 66 Q 30 60 55 66 T 100 66 T 131 66 L 131 77 L 9 77 Z" fill="#ffffff" opacity="0.2" />
          <text x="74" y="53" textAnchor="middle" fontFamily="'Impact', 'Arial Black', sans-serif" fontSize="28" fontWeight="900" fill="#7c2d12" letterSpacing="1.5">
            JUNE
          </text>
          <text x="72" y="51" textAnchor="middle" fontFamily="'Impact', 'Arial Black', sans-serif" fontSize="28" fontWeight="900" fill="#ffffff" letterSpacing="1.5">
            JUNE
          </text>
          <text x="74" y="68" textAnchor="middle" fontFamily="'Inter', sans-serif" fontSize="6.5" fontWeight="900" fill="#fef3c7" letterSpacing="2">
            ☀ SUMMERTIME ☀
          </text>
        </svg>
      );

    case "cal-july":
      return (
        <svg viewBox="0 0 140 90" className="w-full h-full pointer-events-none drop-shadow-md" style={{ opacity }}>
          <defs>
            <linearGradient id={`grad-jul-${el.id || "7"}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#22d3ee" />
              <stop offset="100%" stopColor="#0891b2" />
            </linearGradient>
          </defs>
          <rect x="6" y="10" width="128" height="70" rx="18" fill="#ffffff" stroke="#cffafe" strokeWidth="2.5" />
          <rect x="9" y="13" width="122" height="64" rx="15" fill={fill !== "#f59e0b" ? fill : `url(#grad-jul-${el.id || "7"})`} />
          <g transform="translate(108, 16)">
            <path d="M 12 26 Q 16 12 8 4 Q 18 10 16 26" fill="#15803d" />
            <path d="M 14 14 Q 24 8 22 2 Q 22 10 16 16" fill="#16a34a" />
            <path d="M 11 12 Q 2 6 2 0 Q 6 8 11 14" fill="#16a34a" />
          </g>
          <circle cx="20" cy="24" r="3.5" fill="#fef08a" />
          <circle cx="28" cy="20" r="2" fill="#e0f2fe" opacity="0.8" />
          <circle cx="22" cy="32" r="1.5" fill="#e0f2fe" opacity="0.8" />
          <text x="64" y="53" textAnchor="middle" fontFamily="'Impact', 'Arial Black', sans-serif" fontSize="30" fontWeight="900" fill="#164e63" letterSpacing="2">
            JULY
          </text>
          <text x="62" y="51" textAnchor="middle" fontFamily="'Impact', 'Arial Black', sans-serif" fontSize="30" fontWeight="900" fill="#ffffff" letterSpacing="2">
            JULY
          </text>
          <text x="63" y="68" textAnchor="middle" fontFamily="'Inter', sans-serif" fontSize="6.5" fontWeight="900" fill="#cffafe" letterSpacing="1.5">
            BEACH &amp; VACATION
          </text>
        </svg>
      );

    case "cal-august":
      return (
        <svg viewBox="0 0 140 90" className="w-full h-full pointer-events-none drop-shadow-md" style={{ opacity }}>
          <defs>
            <linearGradient id={`grad-aug-${el.id || "8"}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#f59e0b" />
              <stop offset="50%" stopColor="#ea580c" />
              <stop offset="100%" stopColor="#b45309" />
            </linearGradient>
          </defs>
          <rect x="5" y="10" width="130" height="70" rx="20" fill="#ffffff" stroke="#fed7aa" strokeWidth="2.5" />
          <rect x="8" y="13" width="124" height="64" rx="17" fill={fill !== "#f59e0b" ? fill : `url(#grad-aug-${el.id || "8"})`} />
          <circle cx="70" cy="32" r="18" fill="#fde047" opacity="0.3" />
          <path d="M 52 32 A 18 18 0 0 1 88 32 Z" fill="#fde047" opacity="0.8" />
          <line x1="8" y1="36" x2="132" y2="36" stroke="#ffffff" strokeWidth="1" opacity="0.3" />
          <line x1="16" y1="40" x2="124" y2="40" stroke="#ffffff" strokeWidth="1" opacity="0.2" />
          <text x="70" y="55" textAnchor="middle" fontFamily="'Impact', 'Arial Black', sans-serif" fontSize="22" fontWeight="900" fill="#78350f" letterSpacing="1">
            AUGUST
          </text>
          <text x="69" y="53" textAnchor="middle" fontFamily="'Impact', 'Arial Black', sans-serif" fontSize="22" fontWeight="900" fill="#ffffff" letterSpacing="1">
            AUGUST
          </text>
          <text x="70" y="69" textAnchor="middle" fontFamily="'Inter', sans-serif" fontSize="6.5" fontWeight="900" fill="#fef3c7" letterSpacing="2">
            ★ GOLDEN HOUR ★
          </text>
        </svg>
      );

    case "cal-september":
      return (
        <svg viewBox="0 0 140 90" className="w-full h-full pointer-events-none drop-shadow-md" style={{ opacity }}>
          <defs>
            <linearGradient id={`grad-sep-${el.id || "9"}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#ea580c" />
              <stop offset="100%" stopColor="#9a3412" />
            </linearGradient>
          </defs>
          <rect x="6" y="10" width="128" height="70" rx="16" fill="#ffffff" stroke="#ffedd5" strokeWidth="2.5" />
          <rect x="9" y="13" width="122" height="64" rx="13" fill={fill !== "#f59e0b" ? fill : `url(#grad-sep-${el.id || "9"})`} />
          <rect x="13" y="17" width="114" height="56" rx="9" fill="none" stroke="#fed7aa" strokeWidth="1.2" strokeDasharray="4,2.5" />
          <g transform="translate(18, 22)">
            <path d="M 8 18 C 6 12 1 10 4 6 C 8 8 10 5 12 1 C 14 5 16 8 20 6 C 23 10 18 12 16 18 Z" fill="#fde047" />
            <line x1="12" y1="18" x2="12" y2="24" stroke="#78350f" strokeWidth="1.5" />
          </g>
          <polygon points="118,22 120,25 124,26 120,27 118,30 116,27 112,26 116,25" fill="#fde047" />
          <text x="70" y="53" textAnchor="middle" fontFamily="'Impact', 'Arial Black', sans-serif" fontSize="19" fontWeight="900" fill="#431407" letterSpacing="0.8">
            SEPTEMBER
          </text>
          <text x="69" y="51" textAnchor="middle" fontFamily="'Impact', 'Arial Black', sans-serif" fontSize="19" fontWeight="900" fill="#ffffff" letterSpacing="0.8">
            SEPTEMBER
          </text>
          <text x="70" y="67" textAnchor="middle" fontFamily="'Inter', sans-serif" fontSize="6.5" fontWeight="900" fill="#ffedd5" letterSpacing="1.5">
            AUTUMN VIBES
          </text>
        </svg>
      );

    case "cal-october":
      return (
        <svg viewBox="0 0 140 90" className="w-full h-full pointer-events-none drop-shadow-md" style={{ opacity }}>
          <defs>
            <linearGradient id={`grad-oct-${el.id || "10"}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#f97316" />
              <stop offset="100%" stopColor="#312e81" />
            </linearGradient>
          </defs>
          <rect x="6" y="10" width="128" height="70" rx="20" fill="#ffffff" stroke="#fed7aa" strokeWidth="2.5" />
          <rect x="9" y="13" width="122" height="64" rx="17" fill={fill !== "#f59e0b" ? fill : `url(#grad-oct-${el.id || "10"})`} />
          <g transform="translate(16, 20)">
            <ellipse cx="12" cy="14" rx="10" ry="8" fill="#ea580c" />
            <polygon points="9,12 11,14 8,14" fill="#fef08a" />
            <polygon points="15,12 16,14 13,14" fill="#fef08a" />
            <path d="M 8 17 Q 12 21 16 17 Z" fill="#fef08a" />
            <rect x="11" y="4" width="2" height="3" fill="#15803d" />
          </g>
          <path d="M 112 18 C 108 19 106 22 106 26 C 106 31 110 34 114 34 C 111 34 109 30 110 24 Z" fill="#fde047" />
          <path d="M 118 36 Q 122 32 126 36 Q 124 38 122 36 Q 120 38 118 36 Z" fill="#1e1b4b" />
          <text x="70" y="54" textAnchor="middle" fontFamily="'Impact', 'Arial Black', sans-serif" fontSize="23" fontWeight="900" fill="#1e1b4b" letterSpacing="1">
            OCTOBER
          </text>
          <text x="69" y="52" textAnchor="middle" fontFamily="'Impact', 'Arial Black', sans-serif" fontSize="23" fontWeight="900" fill="#ffffff" letterSpacing="1">
            OCTOBER
          </text>
          <text x="70" y="68" textAnchor="middle" fontFamily="'Inter', sans-serif" fontSize="6.5" fontWeight="900" fill="#fef08a" letterSpacing="1.5">
            ★ SPOOKY SEASON ★
          </text>
        </svg>
      );

    case "cal-november":
      return (
        <svg viewBox="0 0 140 90" className="w-full h-full pointer-events-none drop-shadow-md" style={{ opacity }}>
          <defs>
            <linearGradient id={`grad-nov-${el.id || "11"}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#d97706" />
              <stop offset="100%" stopColor="#78350f" />
            </linearGradient>
          </defs>
          <rect x="5" y="10" width="130" height="70" rx="18" fill="#ffffff" stroke="#fef3c7" strokeWidth="2.5" />
          <rect x="8" y="13" width="124" height="64" rx="15" fill={fill !== "#f59e0b" ? fill : `url(#grad-nov-${el.id || "11"})`} />
          <g transform="translate(16, 22)">
            <ellipse cx="6" cy="14" rx="4" ry="5" fill="#92400e" />
            <path d="M 2 11 Q 6 8 10 11 Z" fill="#78350f" />
            <rect x="5.5" y="6" width="1.5" height="3" fill="#451a03" />
          </g>
          <g transform="translate(108, 18)">
            <line x1="12" y1="26" x2="12" y2="4" stroke="#fde68a" strokeWidth="1.5" />
            <ellipse cx="12" cy="6" rx="2" ry="4" fill="#fde68a" />
            <ellipse cx="9" cy="10" rx="2" ry="4" fill="#fde68a" transform="rotate(-30 9 10)" />
            <ellipse cx="15" cy="10" rx="2" ry="4" fill="#fde68a" transform="rotate(30 15 10)" />
          </g>
          <text x="68" y="53" textAnchor="middle" fontFamily="'Impact', 'Arial Black', sans-serif" fontSize="20" fontWeight="900" fill="#451a03" letterSpacing="1">
            NOVEMBER
          </text>
          <text x="67" y="51" textAnchor="middle" fontFamily="'Impact', 'Arial Black', sans-serif" fontSize="20" fontWeight="900" fill="#ffffff" letterSpacing="1">
            NOVEMBER
          </text>
          <text x="68" y="67" textAnchor="middle" fontFamily="'Inter', sans-serif" fontSize="6.5" fontWeight="900" fill="#fde68a" letterSpacing="1.5">
            THANKS &amp; HARVEST
          </text>
        </svg>
      );

    case "cal-december":
      return (
        <svg viewBox="0 0 140 90" className="w-full h-full pointer-events-none drop-shadow-md" style={{ opacity }}>
          <defs>
            <linearGradient id={`grad-dec-${el.id || "12"}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#ef4444" />
              <stop offset="100%" stopColor="#991b1b" />
            </linearGradient>
          </defs>
          <rect x="5" y="10" width="130" height="70" rx="20" fill="#ffffff" stroke="#fee2e2" strokeWidth="2.5" />
          <rect x="8" y="13" width="124" height="64" rx="17" fill={fill !== "#f59e0b" ? fill : `url(#grad-dec-${el.id || "12"})`} />
          <g transform="translate(18, 16)">
            <ellipse cx="8" cy="10" rx="6" ry="3" fill="#15803d" transform="rotate(-40 8 10)" />
            <ellipse cx="18" cy="10" rx="6" ry="3" fill="#16a34a" transform="rotate(40 18 10)" />
            <circle cx="10" cy="14" r="3" fill="#dc2626" stroke="#ffffff" strokeWidth="0.8" />
            <circle cx="16" cy="14" r="3" fill="#b91c1c" stroke="#ffffff" strokeWidth="0.8" />
            <circle cx="13" cy="17" r="3" fill="#ef4444" stroke="#ffffff" strokeWidth="0.8" />
          </g>
          <polygon points="116,20 118,25 123,26 118,27 116,32 114,27 109,26 114,25" fill="#fde047" />
          <text x="70" y="53" textAnchor="middle" fontFamily="'Impact', 'Arial Black', sans-serif" fontSize="20" fontWeight="900" fill="#450a0a" letterSpacing="1">
            DECEMBER
          </text>
          <text x="69" y="51" textAnchor="middle" fontFamily="'Impact', 'Arial Black', sans-serif" fontSize="20" fontWeight="900" fill="#ffffff" letterSpacing="1">
            DECEMBER
          </text>
          <text x="70" y="67" textAnchor="middle" fontFamily="'Inter', sans-serif" fontSize="6.5" fontWeight="900" fill="#fef08a" letterSpacing="2">
            ❄ HOLIDAY CHEER ❄
          </text>
        </svg>
      );

    // ── DAYS OF THE WEEK ──
    case "cal-monday":
      return (
        <svg viewBox="0 0 140 90" className="w-full h-full pointer-events-none drop-shadow-md" style={{ opacity }}>
          <defs>
            <linearGradient id={`grad-mon-${el.id || "m"}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#6366f1" />
              <stop offset="100%" stopColor="#4338ca" />
            </linearGradient>
          </defs>
          <polygon points="12,10 132,10 126,80 6,80" fill="#ffffff" stroke="#e0e7ff" strokeWidth="2.5" />
          <polygon points="14,12 130,12 124,78 8,78" fill={fill !== "#f59e0b" ? fill : `url(#grad-mon-${el.id || "m"})`} />
          <g transform="translate(18, 20)">
            <rect x="2" y="6" width="10" height="9" rx="2" fill="#ffffff" />
            <path d="M 12 8 C 15 8 15 12 12 12" stroke="#ffffff" strokeWidth="1.5" fill="none" />
            <path d="M 4 3 Q 6 1 4 0" stroke="#fde047" strokeWidth="1" fill="none" strokeLinecap="round" />
            <path d="M 8 3 Q 10 1 8 0" stroke="#fde047" strokeWidth="1" fill="none" strokeLinecap="round" />
          </g>
          <polygon points="116,18 110,28 116,28 112,38 122,26 116,26" fill="#fde047" />
          <text x="74" y="52" textAnchor="middle" fontFamily="'Impact', 'Arial Black', sans-serif" fontSize="25" fontWeight="900" fill="#1e1b4b" letterSpacing="1.5">
            MONDAY
          </text>
          <text x="72" y="50" textAnchor="middle" fontFamily="'Impact', 'Arial Black', sans-serif" fontSize="25" fontWeight="900" fill="#ffffff" letterSpacing="1.5">
            MONDAY
          </text>
          <rect x="42" y="60" width="66" height="12" rx="3" fill="#1e1b4b" />
          <text x="75" y="69" textAnchor="middle" fontFamily="'Inter', sans-serif" fontSize="6.5" fontWeight="900" fill="#a5b4fc" letterSpacing="1.5">
            ⚡ FRESH START ⚡
          </text>
        </svg>
      );

    case "cal-tuesday":
      return (
        <svg viewBox="0 0 140 90" className="w-full h-full pointer-events-none drop-shadow-md" style={{ opacity }}>
          <defs>
            <linearGradient id={`grad-tue-${el.id || "t"}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#a855f7" />
              <stop offset="100%" stopColor="#6b21a8" />
            </linearGradient>
          </defs>
          <rect x="5" y="10" width="130" height="70" rx="20" fill="#ffffff" stroke="#f3e8ff" strokeWidth="2.5" />
          <rect x="8" y="13" width="124" height="64" rx="17" fill={fill !== "#f59e0b" ? fill : `url(#grad-tue-${el.id || "t"})`} />
          {[18, 30, 42, 54, 66, 78, 90, 102, 114, 126].map((cx, i) => (
            <circle key={i} cx={cx} cy="22" r="2" fill="#ffffff" opacity="0.3" />
          ))}
          <polygon points="20,40 22,44 26,45 22,46 20,50 18,46 14,45 18,44" fill="#6ee7b7" />
          <polygon points="120,40 122,44 126,45 122,46 120,50 118,46 114,45 118,44" fill="#6ee7b7" />
          <text x="70" y="53" textAnchor="middle" fontFamily="'Impact', 'Arial Black', sans-serif" fontSize="24" fontWeight="900" fill="#3b0764" letterSpacing="1">
            TUESDAY
          </text>
          <text x="69" y="51" textAnchor="middle" fontFamily="'Impact', 'Arial Black', sans-serif" fontSize="24" fontWeight="900" fill="#ffffff" letterSpacing="1">
            TUESDAY
          </text>
          <text x="70" y="68" textAnchor="middle" fontFamily="'Inter', sans-serif" fontSize="7" fontWeight="900" fill="#e9d5ff" letterSpacing="2">
            KEEP GOING
          </text>
        </svg>
      );

    case "cal-wednesday":
      return (
        <svg viewBox="0 0 145 90" className="w-full h-full pointer-events-none drop-shadow-md" style={{ opacity }}>
          <defs>
            <linearGradient id={`grad-wed-${el.id || "w"}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#14b8a6" />
              <stop offset="100%" stopColor="#0f766e" />
            </linearGradient>
          </defs>
          <rect x="5" y="10" width="135" height="70" rx="18" fill="#ffffff" stroke="#ccfbf1" strokeWidth="2.5" />
          <rect x="8" y="13" width="129" height="64" rx="15" fill={fill !== "#f59e0b" ? fill : `url(#grad-wed-${el.id || "w"})`} />
          <rect x="42" y="16" width="60" height="11" rx="5.5" fill="#fde047" />
          <text x="72" y="24" textAnchor="middle" fontFamily="'Inter', sans-serif" fontSize="6" fontWeight="900" fill="#0f766e" letterSpacing="1">
            HUMP DAY
          </text>
          <polygon points="20,24 22,28 26,29 22,30 20,34 18,30 14,29 18,28" fill="#fde047" />
          <polygon points="124,24 126,28 130,29 126,30 124,34 122,30 118,29 122,28" fill="#fde047" />
          <text x="73" y="54" textAnchor="middle" fontFamily="'Impact', 'Arial Black', sans-serif" fontSize="21" fontWeight="900" fill="#134e4a" letterSpacing="0.8">
            WEDNESDAY
          </text>
          <text x="72" y="52" textAnchor="middle" fontFamily="'Impact', 'Arial Black', sans-serif" fontSize="21" fontWeight="900" fill="#ffffff" letterSpacing="0.8">
            WEDNESDAY
          </text>
          <text x="73" y="68" textAnchor="middle" fontFamily="'Inter', sans-serif" fontSize="6.5" fontWeight="900" fill="#99f6e4" letterSpacing="1.5">
            HALFWAY THERE!
          </text>
        </svg>
      );

    case "cal-thursday":
      return (
        <svg viewBox="0 0 140 90" className="w-full h-full pointer-events-none drop-shadow-md" style={{ opacity }}>
          <defs>
            <linearGradient id={`grad-thu-${el.id || "th"}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#f97316" />
              <stop offset="100%" stopColor="#c2410c" />
            </linearGradient>
          </defs>
          <rect x="5" y="10" width="130" height="70" rx="16" fill="#ffffff" stroke="#ffedd5" strokeWidth="2.5" />
          <rect x="8" y="13" width="124" height="64" rx="13" fill={fill !== "#f59e0b" ? fill : `url(#grad-thu-${el.id || "th"})`} />
          <path d="M 8 20 L 132 20" stroke="#fde047" strokeWidth="2" opacity="0.6" />
          <path d="M 8 24 L 132 24" stroke="#fef08a" strokeWidth="1.5" opacity="0.4" />
          <rect x="16" y="28" width="22" height="10" rx="3" fill="#fde047" />
          <text x="27" y="35" textAnchor="middle" fontFamily="'Inter', sans-serif" fontSize="5.5" fontWeight="900" fill="#9a3412">
            #TBT
          </text>
          <text x="70" y="53" textAnchor="middle" fontFamily="'Impact', 'Arial Black', sans-serif" fontSize="22" fontWeight="900" fill="#431407" letterSpacing="1">
            THURSDAY
          </text>
          <text x="69" y="51" textAnchor="middle" fontFamily="'Impact', 'Arial Black', sans-serif" fontSize="22" fontWeight="900" fill="#ffffff" letterSpacing="1">
            THURSDAY
          </text>
          <text x="70" y="68" textAnchor="middle" fontFamily="'Inter', sans-serif" fontSize="6.5" fontWeight="900" fill="#ffedd5" letterSpacing="1.5">
            THROWBACK VIBES
          </text>
        </svg>
      );

    case "cal-friday":
      return (
        <svg viewBox="0 0 140 90" className="w-full h-full pointer-events-none drop-shadow-md" style={{ opacity }}>
          <defs>
            <linearGradient id={`grad-fri-${el.id || "f"}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#ec4899" />
              <stop offset="100%" stopColor="#be185d" />
            </linearGradient>
          </defs>
          <rect x="5" y="10" width="130" height="70" rx="20" fill="#ffffff" stroke="#fce7f3" strokeWidth="2.5" />
          <rect x="8" y="13" width="124" height="64" rx="17" fill={fill !== "#f59e0b" ? fill : `url(#grad-fri-${el.id || "f"})`} />
          <g transform="translate(104, 14)">
            <polygon points="12,2 15,9 22,9 17,14 19,21 12,17 5,21 7,14 2,9 9,9" fill="#fde047" stroke="#ffffff" strokeWidth="1" />
            <text x="12" y="14" textAnchor="middle" fontFamily="'Impact', sans-serif" fontSize="6.5" fontWeight="900" fill="#831843">
              TGIF!
            </text>
          </g>
          <circle cx="20" cy="24" r="2.5" fill="#fde047" />
          <circle cx="28" cy="30" r="1.5" fill="#ffffff" />
          <polygon points="18,58 20,62 24,63 20,64 18,68 16,64 12,63 16,62" fill="#fde047" />
          <text x="64" y="53" textAnchor="middle" fontFamily="'Impact', 'Arial Black', sans-serif" fontSize="27" fontWeight="900" fill="#500724" letterSpacing="1.5">
            FRIDAY
          </text>
          <text x="62" y="51" textAnchor="middle" fontFamily="'Impact', 'Arial Black', sans-serif" fontSize="27" fontWeight="900" fill="#ffffff" letterSpacing="1.5">
            FRIDAY
          </text>
          <text x="64" y="68" textAnchor="middle" fontFamily="'Inter', sans-serif" fontSize="6.5" fontWeight="900" fill="#fce7f3" letterSpacing="1.5">
            WEEKEND MODE ON
          </text>
        </svg>
      );

    case "cal-saturday":
      return (
        <svg viewBox="0 0 140 90" className="w-full h-full pointer-events-none drop-shadow-md" style={{ opacity }}>
          <defs>
            <linearGradient id={`grad-sat-${el.id || "sa"}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#8b5cf6" />
              <stop offset="100%" stopColor="#6d28d9" />
            </linearGradient>
          </defs>
          <rect x="5" y="10" width="130" height="70" rx="22" fill="#ffffff" stroke="#ede9fe" strokeWidth="2.5" />
          <rect x="8" y="13" width="124" height="64" rx="19" fill={fill !== "#f59e0b" ? fill : `url(#grad-sat-${el.id || "sa"})`} />
          <g transform="translate(18, 18)">
            <polygon points="10,2 12,8 18,10 12,12 10,18 8,12 2,10 8,8" fill="#fde047" />
          </g>
          <g transform="translate(110, 52)">
            <polygon points="8,2 9.5,6 14,7.5 9.5,9 8,14 6.5,9 2,7.5 6.5,6" fill="#fde047" />
          </g>
          <circle cx="118" cy="24" r="2" fill="#ffffff" opacity="0.8" />
          <text x="70" y="52" textAnchor="middle" fontFamily="'Impact', 'Arial Black', sans-serif" fontSize="22" fontWeight="900" fill="#2e1065" letterSpacing="1">
            SATURDAY
          </text>
          <text x="69" y="50" textAnchor="middle" fontFamily="'Impact', 'Arial Black', sans-serif" fontSize="22" fontWeight="900" fill="#ffffff" letterSpacing="1">
            SATURDAY
          </text>
          <rect x="36" y="60" width="68" height="12" rx="4" fill="#fb7185" />
          <text x="70" y="69" textAnchor="middle" fontFamily="'Inter', sans-serif" fontSize="6.5" fontWeight="900" fill="#ffffff" letterSpacing="1.2">
            ★ PARTY &amp; CHILL ★
          </text>
        </svg>
      );

    case "cal-sunday":
      return (
        <svg viewBox="0 0 140 90" className="w-full h-full pointer-events-none drop-shadow-md" style={{ opacity }}>
          <defs>
            <linearGradient id={`grad-sun-${el.id || "su"}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#fde047" />
              <stop offset="100%" stopColor="#f59e0b" />
            </linearGradient>
          </defs>
          <rect x="5" y="10" width="130" height="70" rx="20" fill="#ffffff" stroke="#fef3c7" strokeWidth="2.5" />
          <rect x="8" y="13" width="124" height="64" rx="17" fill={fill !== "#f59e0b" ? fill : `url(#grad-sun-${el.id || "su"})`} />
          <g transform="translate(18, 16)">
            <circle cx="12" cy="12" r="7" fill="#ffffff" />
            <circle cx="12" cy="12" r="5" fill="#f59e0b" />
          </g>
          <path d="M 98 28 C 98 24 102 22 106 24 C 108 21 112 21 114 24 C 117 24 120 26 120 30 L 98 30 Z" fill="#ffffff" opacity="0.8" />
          <text x="70" y="53" textAnchor="middle" fontFamily="'Impact', 'Arial Black', sans-serif" fontSize="26" fontWeight="900" fill="#78350f" letterSpacing="1.5">
            SUNDAY
          </text>
          <text x="68" y="51" textAnchor="middle" fontFamily="'Impact', 'Arial Black', sans-serif" fontSize="26" fontWeight="900" fill="#ffffff" letterSpacing="1.5">
            SUNDAY
          </text>
          <text x="70" y="68" textAnchor="middle" fontFamily="'Inter', sans-serif" fontSize="6.5" fontWeight="900" fill="#78350f" letterSpacing="1.5">
            RELAX &amp; RECHARGE
          </text>
        </svg>
      );

    // ── SEASONS ──
    case "cal-spring":
      return (
        <svg viewBox="0 0 140 90" className="w-full h-full pointer-events-none drop-shadow-md" style={{ opacity }}>
          <defs>
            <linearGradient id={`grad-spr-${el.id || "sp"}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#34d399" />
              <stop offset="100%" stopColor="#059669" />
            </linearGradient>
          </defs>
          <rect x="6" y="10" width="128" height="70" rx="22" fill="#ffffff" stroke="#d1fae5" strokeWidth="2.5" />
          <rect x="9" y="13" width="122" height="64" rx="19" fill={fill !== "#f59e0b" ? fill : `url(#grad-spr-${el.id || "sp"})`} />
          <g transform="translate(18, 16)">
            <circle cx="10" cy="10" r="5" fill="#f472b6" />
            <circle cx="10" cy="10" r="2.5" fill="#fde047" />
            <path d="M 6 15 Q 12 18 16 12" stroke="#ffffff" strokeWidth="1.5" fill="none" strokeLinecap="round" />
          </g>
          <g transform="translate(112, 16)">
            <path d="M 6 4 C 10 2 12 8 8 10 C 12 12 10 18 6 16 Z" fill="#fde047" />
            <path d="M 4 4 C 0 2 -2 8 2 10 C -2 12 0 18 4 16 Z" fill="#fde047" />
          </g>
          <text x="70" y="53" textAnchor="middle" fontFamily="'Impact', 'Arial Black', sans-serif" fontSize="27" fontWeight="900" fill="#064e3b" letterSpacing="1.5">
            SPRING
          </text>
          <text x="68" y="51" textAnchor="middle" fontFamily="'Impact', 'Arial Black', sans-serif" fontSize="27" fontWeight="900" fill="#ffffff" letterSpacing="1.5">
            SPRING
          </text>
          <text x="70" y="68" textAnchor="middle" fontFamily="'Inter', sans-serif" fontSize="6.5" fontWeight="900" fill="#a7f3d0" letterSpacing="2">
            BLOOM &amp; RENEW
          </text>
        </svg>
      );

    case "cal-summer":
      return (
        <svg viewBox="0 0 140 90" className="w-full h-full pointer-events-none drop-shadow-md" style={{ opacity }}>
          <defs>
            <linearGradient id={`grad-sum-${el.id || "sm"}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#06b6d4" />
              <stop offset="100%" stopColor="#0284c7" />
            </linearGradient>
          </defs>
          <rect x="6" y="10" width="128" height="70" rx="20" fill="#ffffff" stroke="#cffafe" strokeWidth="2.5" />
          <rect x="9" y="13" width="122" height="64" rx="17" fill={fill !== "#f59e0b" ? fill : `url(#grad-sum-${el.id || "sm"})`} />
          <circle cx="70" cy="22" r="16" fill="#fde047" />
          <path d="M 9 64 Q 35 56 70 64 T 131 64 L 131 77 L 9 77 Z" fill="#f59e0b" opacity="0.6" />
          <text x="70" y="53" textAnchor="middle" fontFamily="'Impact', 'Arial Black', sans-serif" fontSize="28" fontWeight="900" fill="#0c4a6e" letterSpacing="2">
            SUMMER
          </text>
          <text x="68" y="51" textAnchor="middle" fontFamily="'Impact', 'Arial Black', sans-serif" fontSize="28" fontWeight="900" fill="#ffffff" letterSpacing="2">
            SUMMER
          </text>
          <text x="70" y="68" textAnchor="middle" fontFamily="'Inter', sans-serif" fontSize="6.5" fontWeight="900" fill="#ffffff" letterSpacing="1.5">
            SUN, SURF &amp; FUN
          </text>
        </svg>
      );

    case "cal-autumn":
      return (
        <svg viewBox="0 0 140 90" className="w-full h-full pointer-events-none drop-shadow-md" style={{ opacity }}>
          <defs>
            <linearGradient id={`grad-aut-${el.id || "au"}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#ea580c" />
              <stop offset="100%" stopColor="#991b1b" />
            </linearGradient>
          </defs>
          <rect x="6" y="10" width="128" height="70" rx="20" fill="#ffffff" stroke="#fed7aa" strokeWidth="2.5" />
          <rect x="9" y="13" width="122" height="64" rx="17" fill={fill !== "#f59e0b" ? fill : `url(#grad-aut-${el.id || "au"})`} />
          <g transform="translate(18, 18)">
            <path d="M 8 16 C 4 10 1 8 4 4 C 8 6 9 3 11 0 C 13 3 15 6 18 4 C 21 8 17 10 14 16 Z" fill="#fde047" />
          </g>
          <g transform="translate(108, 48)">
            <path d="M 8 14 C 4 9 1 7 4 3 C 8 5 9 2 11 0 C 13 2 15 5 18 3 C 21 7 17 9 14 14 Z" fill="#fbbf24" opacity="0.8" />
          </g>
          <text x="70" y="53" textAnchor="middle" fontFamily="'Impact', 'Arial Black', sans-serif" fontSize="27" fontWeight="900" fill="#450a0a" letterSpacing="1.5">
            AUTUMN
          </text>
          <text x="68" y="51" textAnchor="middle" fontFamily="'Impact', 'Arial Black', sans-serif" fontSize="27" fontWeight="900" fill="#ffffff" letterSpacing="1.5">
            AUTUMN
          </text>
          <text x="70" y="68" textAnchor="middle" fontFamily="'Inter', sans-serif" fontSize="6.5" fontWeight="900" fill="#fef08a" letterSpacing="2">
            COZY FALL SEASON
          </text>
        </svg>
      );

    case "cal-winter":
      return (
        <svg viewBox="0 0 140 90" className="w-full h-full pointer-events-none drop-shadow-md" style={{ opacity }}>
          <defs>
            <linearGradient id={`grad-win-${el.id || "wi"}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#38bdf8" />
              <stop offset="100%" stopColor="#0369a1" />
            </linearGradient>
          </defs>
          <polygon points="12,10 128,10 134,45 128,80 12,80 6,45" fill="#ffffff" stroke="#e0f2fe" strokeWidth="2.5" />
          <polygon points="14,13 126,13 131,45 126,77 14,77 9,45" fill={fill !== "#f59e0b" ? fill : `url(#grad-win-${el.id || "wi"})`} />
          <g stroke="#ffffff" strokeWidth="1.5" strokeLinecap="round" opacity="0.9">
            <line x1="22" y1="20" x2="22" y2="34" />
            <line x1="15" y1="27" x2="29" y2="27" />
            <line x1="17" y1="22" x2="27" y2="32" />
            <line x1="17" y1="32" x2="27" y2="22" />
            <line x1="118" y1="56" x2="118" y2="70" strokeWidth="1.2" />
            <line x1="111" y1="63" x2="125" y2="63" strokeWidth="1.2" />
          </g>
          <text x="70" y="53" textAnchor="middle" fontFamily="'Impact', 'Arial Black', sans-serif" fontSize="28" fontWeight="900" fill="#082f49" letterSpacing="2">
            WINTER
          </text>
          <text x="68" y="51" textAnchor="middle" fontFamily="'Impact', 'Arial Black', sans-serif" fontSize="28" fontWeight="900" fill="#ffffff" letterSpacing="2">
            WINTER
          </text>
          <text x="70" y="68" textAnchor="middle" fontFamily="'Inter', sans-serif" fontSize="6.5" fontWeight="900" fill="#e0f2fe" letterSpacing="1.5">
            ❄ WINTER WONDERLAND ❄
          </text>
        </svg>
      );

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

    // ─── COMIC BOOK STICKERS ───
    case "comic-pow":
      return (
        <svg viewBox="0 0 140 120" className="w-full h-full pointer-events-none drop-shadow-lg" style={{ opacity }}>
          <polygon
            points="70,5 88,32 120,18 112,50 138,68 110,82 122,112 88,98 70,118 52,98 18,112 30,82 2,68 28,50 20,18 52,32"
            fill={fill || "#facc15"}
            stroke={el.stroke || "#111827"}
            strokeWidth="3.5"
            strokeLinejoin="round"
          />
          <polygon
            points="70,18 84,38 108,28 100,52 122,68 100,80 108,102 82,90 70,105 58,90 32,102 40,80 18,68 40,52 32,28 56,38"
            fill={accent || "#ef4444"}
            stroke={el.stroke || "#111827"}
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <circle cx="28" cy="22" r="3" fill="#facc15" stroke="#111827" strokeWidth="1.5" />
          <circle cx="118" cy="24" r="2.5" fill="#facc15" stroke="#111827" strokeWidth="1.5" />
          <circle cx="124" cy="94" r="3" fill="#facc15" stroke="#111827" strokeWidth="1.5" />
          <g transform="rotate(-5 70 65)">
            <text
              x="72"
              y="74"
              textAnchor="middle"
              fontFamily="'Impact', 'Arial Black', sans-serif"
              fontSize="28"
              fontWeight="900"
              fill="#111827"
              letterSpacing="1"
            >
              {el.text || "POW!"}
            </text>
            <text
              x="70"
              y="72"
              textAnchor="middle"
              fontFamily="'Impact', 'Arial Black', sans-serif"
              fontSize="28"
              fontWeight="900"
              fill="#ffffff"
              stroke="#111827"
              strokeWidth="2"
              strokeLinejoin="round"
              letterSpacing="1"
            >
              {el.text || "POW!"}
            </text>
          </g>
        </svg>
      );

    case "comic-boom":
      return (
        <svg viewBox="0 0 145 125" className="w-full h-full pointer-events-none drop-shadow-lg" style={{ opacity }}>
          <path
            d="M 45 40 C 30 35 15 50 20 68 C 10 80 20 100 38 102 C 50 115 75 118 90 106 C 108 116 130 102 130 85 C 142 70 135 48 118 45 C 120 25 98 18 82 28 C 70 15 48 20 45 40 Z"
            fill={fill || "#f97316"}
            stroke={el.stroke || "#111827"}
            strokeWidth="3.5"
            strokeLinejoin="round"
          />
          <path
            d="M 52 46 C 40 44 32 55 35 68 C 28 78 35 92 48 94 C 58 104 78 106 88 96 C 102 104 118 92 118 80 C 126 68 120 52 108 50 C 108 34 92 28 80 36 C 72 26 56 30 52 46 Z"
            fill={accent || "#facc15"}
            stroke={el.stroke || "#111827"}
            strokeWidth="2"
          />
          <line x1="12" y1="35" x2="28" y2="46" stroke="#111827" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="130" y1="30" x2="116" y2="42" stroke="#111827" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="72" y1="10" x2="72" y2="22" stroke="#111827" strokeWidth="2.5" strokeLinecap="round" />
          <g transform="rotate(-3 72 70)">
            <text
              x="74"
              y="77"
              textAnchor="middle"
              fontFamily="'Impact', 'Arial Black', sans-serif"
              fontSize="29"
              fontWeight="900"
              fill="#dc2626"
              letterSpacing="1"
            >
              {el.text || "BOOM!"}
            </text>
            <text
              x="72"
              y="75"
              textAnchor="middle"
              fontFamily="'Impact', 'Arial Black', sans-serif"
              fontSize="29"
              fontWeight="900"
              fill="#ffffff"
              stroke="#111827"
              strokeWidth="2"
              strokeLinejoin="round"
              letterSpacing="1"
            >
              {el.text || "BOOM!"}
            </text>
          </g>
        </svg>
      );

    case "comic-wow":
      return (
        <svg viewBox="0 0 135 115" className="w-full h-full pointer-events-none drop-shadow-lg" style={{ opacity }}>
          <polygon
            points="68,6 84,32 112,18 104,46 132,60 106,76 122,102 92,94 76,112 60,94 30,102 46,76 20,60 48,46 40,18 68,32"
            fill={fill || "#ec4899"}
            stroke={el.stroke || "#111827"}
            strokeWidth="3.5"
            strokeLinejoin="round"
          />
          <polygon
            points="68,16 80,36 102,26 96,48 118,60 98,72 110,92 86,86 74,100 62,86 38,92 50,72 30,60 52,48 46,26 68,36"
            fill={accent || "#06b6d4"}
            stroke={el.stroke || "#111827"}
            strokeWidth="2"
          />
          <circle cx="56" cy="46" r="2.5" fill="#ffffff" opacity="0.8" />
          <circle cx="66" cy="42" r="2.5" fill="#ffffff" opacity="0.8" />
          <circle cx="76" cy="42" r="2.5" fill="#ffffff" opacity="0.8" />
          <circle cx="86" cy="46" r="2.5" fill="#ffffff" opacity="0.8" />
          <circle cx="52" cy="78" r="2.5" fill="#ffffff" opacity="0.8" />
          <circle cx="62" cy="82" r="2.5" fill="#ffffff" opacity="0.8" />
          <circle cx="72" cy="82" r="2.5" fill="#ffffff" opacity="0.8" />
          <circle cx="82" cy="78" r="2.5" fill="#ffffff" opacity="0.8" />
          <g transform="rotate(4 68 62)">
            <text
              x="70"
              y="68"
              textAnchor="middle"
              fontFamily="'Impact', 'Arial Black', sans-serif"
              fontSize="27"
              fontWeight="900"
              fill="#111827"
              letterSpacing="1"
            >
              {el.text || "WOW!"}
            </text>
            <text
              x="68"
              y="66"
              textAnchor="middle"
              fontFamily="'Impact', 'Arial Black', sans-serif"
              fontSize="27"
              fontWeight="900"
              fill="#fef08a"
              stroke="#111827"
              strokeWidth="2"
              strokeLinejoin="round"
              letterSpacing="1"
            >
              {el.text || "WOW!"}
            </text>
          </g>
        </svg>
      );

    case "comic-bang":
      return (
        <svg viewBox="0 0 140 115" className="w-full h-full pointer-events-none drop-shadow-lg" style={{ opacity }}>
          <polygon
            points="70,4 82,34 116,14 98,46 136,54 98,66 126,98 86,88 74,112 58,88 20,102 44,70 6,56 42,46 26,16 60,34"
            fill={fill || "#dc2626"}
            stroke={el.stroke || "#111827"}
            strokeWidth="3.5"
            strokeLinejoin="round"
          />
          <polygon
            points="70,16 80,38 104,24 92,48 120,54 92,64 110,86 82,80 72,98 60,80 34,90 50,66 22,56 50,48 38,26 62,38"
            fill={accent || "#fef08a"}
            stroke={el.stroke || "#111827"}
            strokeWidth="2"
          />
          <line x1="8" y1="36" x2="22" y2="44" stroke="#111827" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="130" y1="34" x2="114" y2="44" stroke="#111827" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="124" y1="80" x2="136" y2="90" stroke="#111827" strokeWidth="2.5" strokeLinecap="round" />
          <g transform="rotate(-4 70 60)">
            <text
              x="72"
              y="66"
              textAnchor="middle"
              fontFamily="'Impact', 'Arial Black', sans-serif"
              fontSize="28"
              fontWeight="900"
              fill="#111827"
              letterSpacing="1"
            >
              {el.text || "BANG!"}
            </text>
            <text
              x="70"
              y="64"
              textAnchor="middle"
              fontFamily="'Impact', 'Arial Black', sans-serif"
              fontSize="28"
              fontWeight="900"
              fill="#ffffff"
              stroke="#111827"
              strokeWidth="2"
              strokeLinejoin="round"
              letterSpacing="1"
            >
              {el.text || "BANG!"}
            </text>
          </g>
        </svg>
      );

    case "comic-zap":
      return (
        <svg viewBox="0 0 125 125" className="w-full h-full pointer-events-none drop-shadow-lg" style={{ opacity }}>
          <polygon
            points="62,6 82,24 108,20 108,46 122,64 106,84 112,110 86,108 66,122 46,108 20,112 24,84 8,64 24,46 20,20 46,24"
            fill={fill || "#8b5cf6"}
            stroke={el.stroke || "#111827"}
            strokeWidth="3.5"
            strokeLinejoin="round"
          />
          <polygon
            points="68,14 44,56 64,56 46,102 90,48 68,48 84,14"
            fill={accent || "#fde047"}
            stroke={el.stroke || "#111827"}
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <path d="M 28 36 L 36 42 L 32 46" stroke="#fde047" strokeWidth="2.5" fill="none" strokeLinecap="round" />
          <path d="M 96 82 L 104 88 L 100 92" stroke="#fde047" strokeWidth="2.5" fill="none" strokeLinecap="round" />
          <g transform="rotate(6 62 65)">
            <text
              x="64"
              y="74"
              textAnchor="middle"
              fontFamily="'Impact', 'Arial Black', sans-serif"
              fontSize="28"
              fontWeight="900"
              fill="#111827"
              letterSpacing="1"
            >
              {el.text || "ZAP!"}
            </text>
            <text
              x="62"
              y="72"
              textAnchor="middle"
              fontFamily="'Impact', 'Arial Black', sans-serif"
              fontSize="28"
              fontWeight="900"
              fill="#ffffff"
              stroke="#111827"
              strokeWidth="2"
              strokeLinejoin="round"
              letterSpacing="1"
            >
              {el.text || "ZAP!"}
            </text>
          </g>
        </svg>
      );

    case "comic-pop":
      return (
        <svg viewBox="0 0 130 115" className="w-full h-full pointer-events-none drop-shadow-lg" style={{ opacity }}>
          <path
            d="M 38 24 C 20 26 12 42 16 60 C 10 74 20 96 38 98 C 50 106 78 108 92 98 C 110 102 122 84 120 66 C 124 46 110 26 92 24 C 84 14 62 12 50 20 C 44 18 40 20 38 24 Z"
            fill={fill || "#a855f7"}
            stroke={el.stroke || "#111827"}
            strokeWidth="3.5"
          />
          <path
            d="M 44 32 C 30 34 22 46 26 60 C 20 70 28 88 42 90 C 52 96 74 98 86 90 C 100 94 110 80 108 64 C 112 48 100 34 86 32 C 80 24 62 22 52 28 C 48 26 46 28 44 32 Z"
            fill={accent || "#84cc16"}
            stroke={el.stroke || "#111827"}
            strokeWidth="2"
          />
          <ellipse cx="44" cy="38" rx="8" ry="4" fill="#ffffff" opacity="0.8" transform="rotate(-25 44 38)" />
          <g transform="rotate(-5 65 62)">
            <text
              x="67"
              y="68"
              textAnchor="middle"
              fontFamily="'Impact', 'Arial Black', sans-serif"
              fontSize="28"
              fontWeight="900"
              fill="#111827"
              letterSpacing="1"
            >
              {el.text || "POP!"}
            </text>
            <text
              x="65"
              y="66"
              textAnchor="middle"
              fontFamily="'Impact', 'Arial Black', sans-serif"
              fontSize="28"
              fontWeight="900"
              fill="#fef08a"
              stroke="#111827"
              strokeWidth="2"
              strokeLinejoin="round"
              letterSpacing="1"
            >
              {el.text || "POP!"}
            </text>
          </g>
        </svg>
      );

    case "comic-speech-bubble":
      return (
        <svg viewBox="0 0 150 110" className="w-full h-full pointer-events-none drop-shadow-md" style={{ opacity }}>
          <path
            d="M 18 16 C 10 16 6 22 6 32 L 6 68 C 6 78 12 84 22 84 L 38 84 L 28 104 L 56 84 L 132 84 C 142 84 146 78 146 68 L 146 32 C 146 22 142 16 132 16 Z"
            fill={fill || "#ffffff"}
            stroke={el.stroke || "#111827"}
            strokeWidth="3.5"
            strokeLinejoin="round"
          />
          <path
            d="M 12 80 L 140 80"
            stroke={accent || "#e2e8f0"}
            strokeWidth="2"
            strokeLinecap="round"
          />
          <text
            x="76"
            y="54"
            textAnchor="middle"
            fontFamily="'Impact', 'Arial Black', sans-serif"
            fontSize={el.text && el.text.length > 15 ? "12" : "15"}
            fontWeight="900"
            fill={el.color || "#111827"}
            letterSpacing="0.5"
          >
            {el.text || "SAY SOMETHING!"}
          </text>
        </svg>
      );

    case "comic-hero-shield":
      return (
        <svg viewBox="0 0 130 130" className="w-full h-full pointer-events-none drop-shadow-lg" style={{ opacity }}>
          <circle cx="65" cy="65" r="58" fill={accent || "#dc2626"} stroke={el.stroke || "#111827"} strokeWidth="3" />
          <circle cx="65" cy="65" r="46" fill="#ffffff" stroke={el.stroke || "#111827"} strokeWidth="2" />
          <circle cx="65" cy="65" r="34" fill={accent || "#dc2626"} stroke={el.stroke || "#111827"} strokeWidth="2" />
          <circle cx="65" cy="65" r="22" fill={fill || "#2563eb"} stroke={el.stroke || "#111827"} strokeWidth="2" />
          <polygon
            points="65,48 70,59 82,60 73,69 76,81 65,74 54,81 57,69 48,60 60,59"
            fill="#ffffff"
            stroke={el.stroke || "#111827"}
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
        </svg>
      );

    // ─── BUSINESS & TRUST SEALS ───
    case "biz-best-seller":
      return (
        <svg viewBox="0 0 135 145" className="w-full h-full pointer-events-none drop-shadow-lg" style={{ opacity }}>
          <polygon points="45,95 28,140 48,130 60,140 54,95" fill="#d97706" stroke="#b45309" strokeWidth="1.5" />
          <polygon points="90,95 107,140 87,130 75,140 81,95" fill="#d97706" stroke="#b45309" strokeWidth="1.5" />
          <circle cx="67.5" cy="65" r="54" fill={fill || "#f59e0b"} stroke={el.stroke || "#b45309"} strokeWidth="3" />
          <circle cx="67.5" cy="65" r="47" fill="#fbbf24" stroke="#d97706" strokeWidth="1.5" strokeDasharray="3 2" />
          <circle cx="67.5" cy="65" r="41" fill="#78350f" />
          <polygon
            points="67.5,35 70,42 78,42 71.5,47 74,54 67.5,49.5 61,54 63.5,47 57,42 65,42"
            fill="#facc15"
          />
          <text
            x="67.5"
            y="68"
            textAnchor="middle"
            fontFamily="'Inter', sans-serif"
            fontSize="10"
            fontWeight="900"
            fill="#fef08a"
            letterSpacing="0.8"
          >
            {el.text ? el.text.split(" ")[0] : "BEST"}
          </text>
          <text
            x="67.5"
            y="81"
            textAnchor="middle"
            fontFamily="'Inter', sans-serif"
            fontSize="10"
            fontWeight="900"
            fill="#ffffff"
            letterSpacing="0.8"
          >
            {el.text && el.text.includes(" ") ? el.text.substring(el.text.indexOf(" ") + 1) : "SELLER"}
          </text>
          <rect x="25" y="92" width="85" height="18" rx="4" fill="#b45309" stroke="#78350f" strokeWidth="1.5" />
          <text
            x="67.5"
            y="104.5"
            textAnchor="middle"
            fontFamily="'Inter', sans-serif"
            fontSize="9"
            fontWeight="800"
            fill="#fef08a"
            letterSpacing="1"
          >
            ★ TOP CHOICE ★
          </text>
        </svg>
      );

    case "biz-quality-guarantee":
      return (
        <svg viewBox="0 0 130 130" className="w-full h-full pointer-events-none drop-shadow-lg" style={{ opacity }}>
          <circle cx="65" cy="65" r="58" fill={fill || "#eab308"} stroke={el.stroke || "#854d0e"} strokeWidth="2.5" />
          <circle cx="65" cy="65" r="51" fill="#fef08a" stroke="#ca8a04" strokeWidth="1.5" />
          <circle cx="65" cy="65" r="43" fill="#1e293b" stroke="#0f172a" strokeWidth="2" />
          <path d="M 38 78 C 32 68 32 54 40 45" stroke="#fbbf24" strokeWidth="2.5" fill="none" strokeLinecap="round" />
          <circle cx="34" cy="52" r="2" fill="#fbbf24" />
          <circle cx="33" cy="62" r="2" fill="#fbbf24" />
          <circle cx="36" cy="72" r="2" fill="#fbbf24" />
          <path d="M 92 78 C 98 68 98 54 90 45" stroke="#fbbf24" strokeWidth="2.5" fill="none" strokeLinecap="round" />
          <circle cx="96" cy="52" r="2" fill="#fbbf24" />
          <circle cx="97" cy="62" r="2" fill="#fbbf24" />
          <circle cx="94" cy="72" r="2" fill="#fbbf24" />
          <text
            x="65"
            y="58"
            textAnchor="middle"
            fontFamily="'Inter', 'Arial Black', sans-serif"
            fontSize="17"
            fontWeight="900"
            fill="#fbbf24"
            letterSpacing="0.5"
          >
            100%
          </text>
          <text
            x="65"
            y="74"
            textAnchor="middle"
            fontFamily="'Inter', sans-serif"
            fontSize="8.5"
            fontWeight="900"
            fill="#ffffff"
            letterSpacing="1"
          >
            {el.text || "GUARANTEED"}
          </text>
          <text
            x="65"
            y="85"
            textAnchor="middle"
            fontFamily="'Inter', sans-serif"
            fontSize="6.5"
            fontWeight="700"
            fill="#94a3b8"
            letterSpacing="0.8"
          >
            PREMIUM QUALITY
          </text>
        </svg>
      );

    case "biz-verified-badge":
      return (
        <svg viewBox="0 0 120 135" className="w-full h-full pointer-events-none drop-shadow-lg" style={{ opacity }}>
          <path
            d="M 60 8 L 108 24 L 108 68 C 108 100 60 124 60 124 C 60 124 12 100 12 68 L 12 24 Z"
            fill={fill || "#0284c7"}
            stroke={el.stroke || "#0369a1"}
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <path
            d="M 60 16 L 100 30 L 100 67 C 100 94 60 115 60 115 C 60 115 20 94 20 67 L 20 30 Z"
            fill="none"
            stroke="rgba(255,255,255,0.4)"
            strokeWidth="2"
          />
          <circle cx="60" cy="56" r="22" fill="#ffffff" />
          <path
            d="M 48 56 L 56 64 L 72 48"
            stroke="#0284c7"
            strokeWidth="5"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
          <rect x="22" y="90" width="76" height="18" rx="9" fill="#ffffff" />
          <text
            x="60"
            y="102.5"
            textAnchor="middle"
            fontFamily="'Inter', sans-serif"
            fontSize="8.5"
            fontWeight="900"
            fill="#0284c7"
            letterSpacing="1"
          >
            {el.text || "VERIFIED"}
          </text>
        </svg>
      );

    case "biz-limited-offer":
      return (
        <svg viewBox="0 0 140 120" className="w-full h-full pointer-events-none drop-shadow-lg" style={{ opacity }}>
          <rect
            x="8"
            y="26"
            width="124"
            height="86"
            rx="12"
            fill={fill || "#dc2626"}
            stroke={el.stroke || "#991b1b"}
            strokeWidth="3"
          />
          <path
            d="M 8 38 C 8 32 12 26 20 26 L 120 26 C 128 26 132 32 132 38 L 132 50 L 8 50 Z"
            fill="#991b1b"
          />
          <circle cx="70" cy="18" r="14" fill="#ffffff" stroke="#991b1b" strokeWidth="2.5" />
          <rect x="67" y="1" width="6" height="5" rx="1" fill="#991b1b" />
          <line x1="70" y1="18" x2="70" y2="10" stroke="#dc2626" strokeWidth="2" strokeLinecap="round" />
          <line x1="70" y1="18" x2="77" y2="18" stroke="#dc2626" strokeWidth="2" strokeLinecap="round" />
          <text
            x="70"
            y="43"
            textAnchor="middle"
            fontFamily="'Inter', sans-serif"
            fontSize="8.5"
            fontWeight="900"
            fill="#fef08a"
            letterSpacing="1.2"
          >
            ⏳ HURRY UP!
          </text>
          <text
            x="70"
            y="74"
            textAnchor="middle"
            fontFamily="'Impact', 'Arial Black', sans-serif"
            fontSize="15"
            fontWeight="900"
            fill="#ffffff"
            letterSpacing="0.8"
          >
            {el.text || "LIMITED OFFER"}
          </text>
          <rect x="22" y="86" width="96" height="16" rx="4" fill="#fef08a" />
          <text
            x="70"
            y="97.5"
            textAnchor="middle"
            fontFamily="'Inter', sans-serif"
            fontSize="8"
            fontWeight="900"
            fill="#991b1b"
            letterSpacing="0.8"
          >
            ENDS TONIGHT 23:59
          </text>
        </svg>
      );

    case "biz-free-shipping":
      return (
        <svg viewBox="0 0 145 100" className="w-full h-full pointer-events-none drop-shadow-md" style={{ opacity }}>
          <rect
            x="4"
            y="6"
            width="137"
            height="88"
            rx="16"
            fill={fill || "#059669"}
            stroke={el.stroke || "#047857"}
            strokeWidth="3"
          />
          <line x1="14" y1="28" x2="28" y2="28" stroke="#a7f3d0" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="8" y1="36" x2="22" y2="36" stroke="#a7f3d0" strokeWidth="2.5" strokeLinecap="round" />
          <g transform="translate(32, 18) scale(0.9)">
            <path d="M 4 28 L 4 6 L 42 6 L 42 14 L 58 14 L 66 26 L 66 28 Z" fill="#ffffff" />
            <polygon points="46,16 56,16 62,24 46,24" fill="#059669" />
            <circle cx="16" cy="30" r="6" fill="#1e293b" />
            <circle cx="16" cy="30" r="2.5" fill="#ffffff" />
            <circle cx="52" cy="30" r="6" fill="#1e293b" />
            <circle cx="52" cy="30" r="2.5" fill="#ffffff" />
          </g>
          <text
            x="72.5"
            y="67"
            textAnchor="middle"
            fontFamily="'Impact', 'Arial Black', sans-serif"
            fontSize="14"
            fontWeight="900"
            fill="#ffffff"
            letterSpacing="0.8"
          >
            {el.text || "FREE SHIPPING"}
          </text>
          <text
            x="72.5"
            y="81"
            textAnchor="middle"
            fontFamily="'Inter', sans-serif"
            fontSize="7.5"
            fontWeight="800"
            fill="#a7f3d0"
            letterSpacing="0.5"
          >
            ON ALL ORDERS WORLDWIDE
          </text>
        </svg>
      );

    case "biz-top-rated":
      return (
        <svg viewBox="0 0 145 90" className="w-full h-full pointer-events-none drop-shadow-md" style={{ opacity }}>
          <rect
            x="4"
            y="6"
            width="137"
            height="78"
            rx="14"
            fill={fill || "#0f172a"}
            stroke={el.stroke || "#334155"}
            strokeWidth="2.5"
          />
          <g transform="translate(26, 18)">
            {[0, 19, 38, 57, 76].map((offset, i) => (
              <polygon
                key={i}
                points={`${offset + 8},2 ${offset + 10.5},7 ${offset + 16},7.5 ${offset + 12},11.5 ${offset + 13.5},17 ${offset + 8},14 ${offset + 2.5},17 ${offset + 4},11.5 ${offset + 0},7.5 ${offset + 5.5},7`}
                fill={accent || "#fbbf24"}
              />
            ))}
          </g>
          <text
            x="72.5"
            y="54"
            textAnchor="middle"
            fontFamily="'Impact', 'Arial Black', sans-serif"
            fontSize="14"
            fontWeight="900"
            fill="#ffffff"
            letterSpacing="1"
          >
            {el.text || "TOP RATED"}
          </text>
          <text
            x="72.5"
            y="70"
            textAnchor="middle"
            fontFamily="'Inter', sans-serif"
            fontSize="7.5"
            fontWeight="700"
            fill="#94a3b8"
            letterSpacing="0.6"
          >
            ★★★★★ OVER 10,000+ REVIEWS
          </text>
        </svg>
      );

    case "biz-secure-checkout":
      return (
        <svg viewBox="0 0 130 125" className="w-full h-full pointer-events-none drop-shadow-lg" style={{ opacity }}>
          <path
            d="M 65 6 L 114 22 L 114 65 C 114 96 65 118 65 118 C 65 118 16 96 16 65 L 16 22 Z"
            fill={fill || "#10b981"}
            stroke={el.stroke || "#065f46"}
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <path
            d="M 52 46 L 52 34 C 52 27 58 21 65 21 C 72 21 78 27 78 34 L 78 46"
            stroke="#ffffff"
            strokeWidth="5"
            fill="none"
            strokeLinecap="round"
          />
          <rect x="44" y="44" width="42" height="34" rx="6" fill="#ffffff" stroke="#065f46" strokeWidth="2" />
          <circle cx="65" cy="58" r="3.5" fill="#065f46" />
          <polygon points="63.5,58 66.5,58 67.5,67 62.5,67" fill="#065f46" />
          <rect x="18" y="86" width="94" height="18" rx="4" fill="#064e3b" />
          <text
            x="65"
            y="98.5"
            textAnchor="middle"
            fontFamily="'Inter', sans-serif"
            fontSize="7.5"
            fontWeight="900"
            fill="#a7f3d0"
            letterSpacing="0.8"
          >
            {el.text || "100% SECURE CHECKOUT"}
          </text>
        </svg>
      );

    case "biz-new-arrival":
      return (
        <svg viewBox="0 0 135 95" className="w-full h-full pointer-events-none drop-shadow-md" style={{ opacity }}>
          <polygon
            points="6,12 118,12 130,47 118,82 6,82 18,47"
            fill={fill || "#8b5cf6"}
            stroke={el.stroke || "#6d28d9"}
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <polygon
            points="14,18 112,18 122,47 112,76 14,76 24,47"
            fill="none"
            stroke="rgba(255,255,255,0.4)"
            strokeWidth="1.5"
          />
          <polygon points="34,30 36,36 42,38 36,40 34,46 32,40 26,38 32,36" fill="#fde047" />
          <polygon points="106,50 107.5,54 112,55.5 107.5,57 106,61 104.5,57 100,55.5 104.5,54" fill="#fde047" />
          <text
            x="70"
            y="43"
            textAnchor="middle"
            fontFamily="'Impact', 'Arial Black', sans-serif"
            fontSize="14"
            fontWeight="900"
            fill="#ffffff"
            letterSpacing="1"
          >
            {el.text || "NEW ARRIVAL"}
          </text>
          <text
            x="70"
            y="60"
            textAnchor="middle"
            fontFamily="'Inter', sans-serif"
            fontSize="7.5"
            fontWeight="800"
            fill="#fde047"
            letterSpacing="1"
          >
            JUST DROPPED IN STORE
          </text>
        </svg>
      );

    // ─── POSTER MAKING & SALE STICKERS ───
    case "poster-big-sale":
      return (
        <svg viewBox="0 0 140 130" className="w-full h-full pointer-events-none drop-shadow-xl" style={{ opacity }}>
          <polygon
            points="70,4 82,24 104,12 108,36 132,32 124,56 140,68 122,82 130,104 108,104 102,126 80,116 68,130 56,116 34,126 28,104 6,104 14,82 -2,68 14,56 6,32 30,36 34,12 56,24"
            fill={fill || "#fde047"}
            stroke={el.stroke || "#9f1239"}
            strokeWidth="3.5"
            strokeLinejoin="round"
          />
          <circle cx="68" cy="67" r="42" fill={accent || "#e11d48"} stroke="#9f1239" strokeWidth="2" />
          <text
            x="68"
            y="54"
            textAnchor="middle"
            fontFamily="'Impact', 'Arial Black', sans-serif"
            fontSize="16"
            fontWeight="900"
            fill="#fef08a"
            letterSpacing="0.8"
          >
            BIG SALE
          </text>
          <text
            x="68"
            y="76"
            textAnchor="middle"
            fontFamily="'Impact', 'Arial Black', sans-serif"
            fontSize="21"
            fontWeight="900"
            fill="#ffffff"
            letterSpacing="0.5"
          >
            {el.text ? (el.text.includes("OFF") ? el.text.replace("BIG SALE", "").trim() : el.text) : "50% OFF"}
          </text>
          <rect x="42" y="83" width="52" height="12" rx="3" fill="#fde047" />
          <text
            x="68"
            y="92"
            textAnchor="middle"
            fontFamily="'Inter', sans-serif"
            fontSize="6.5"
            fontWeight="900"
            fill="#9f1239"
            letterSpacing="0.5"
          >
            SHOP NOW →
          </text>
        </svg>
      );

    case "poster-save-the-date":
      return (
        <svg viewBox="0 0 125 130" className="w-full h-full pointer-events-none drop-shadow-lg" style={{ opacity }}>
          <rect x="10" y="24" width="105" height="98" rx="10" fill="#ffffff" stroke={el.stroke || "#c2410c"} strokeWidth="2.5" />
          <path d="M 10 34 C 10 28 14 24 20 24 L 105 24 C 111 24 115 28 115 34 L 115 50 L 10 50 Z" fill={fill || "#ea580c"} />
          <rect x="28" y="14" width="8" height="18" rx="4" fill="#64748b" stroke="#334155" strokeWidth="1.5" />
          <rect x="89" y="14" width="8" height="18" rx="4" fill="#64748b" stroke="#334155" strokeWidth="1.5" />
          <text
            x="62.5"
            y="41"
            textAnchor="middle"
            fontFamily="'Inter', sans-serif"
            fontSize="8.5"
            fontWeight="900"
            fill="#ffffff"
            letterSpacing="1"
          >
            {el.text || "SAVE THE DATE"}
          </text>
          <text
            x="62.5"
            y="64"
            textAnchor="middle"
            fontFamily="'Inter', sans-serif"
            fontSize="8.5"
            fontWeight="700"
            fill="#ea580c"
            letterSpacing="1"
          >
            DECEMBER
          </text>
          <path
            d="M 62.5 86 C 62.5 86 44 74 44 68 C 44 62 49 58 55 58 C 59 58 62.5 61 62.5 61 C 62.5 61 66 58 70 58 C 76 58 81 62 81 68 C 81 74 62.5 86 62.5 86 Z"
            fill="#fee2e2"
          />
          <text
            x="62.5"
            y="94"
            textAnchor="middle"
            fontFamily="'Impact', 'Arial Black', sans-serif"
            fontSize="24"
            fontWeight="900"
            fill="#ea580c"
          >
            25
          </text>
          <text
            x="62.5"
            y="112"
            textAnchor="middle"
            fontFamily="'Inter', sans-serif"
            fontSize="7"
            fontWeight="800"
            fill="#64748b"
            letterSpacing="0.8"
          >
            JOIN OUR CELEBRATION
          </text>
        </svg>
      );

    case "poster-special-guest":
      return (
        <svg viewBox="0 0 120 140" className="w-full h-full pointer-events-none drop-shadow-xl" style={{ opacity }}>
          <rect
            x="10"
            y="16"
            width="100"
            height="116"
            rx="12"
            fill={fill || "#1e1e24"}
            stroke={el.stroke || "#d97706"}
            strokeWidth="3"
          />
          <rect x="46" y="8" width="28" height="12" rx="6" fill="#334155" stroke="#1e1e24" strokeWidth="2" />
          <circle cx="60" cy="14" r="3" fill="#cbd5e1" />
          <rect x="18" y="30" width="84" height="20" rx="4" fill="#fbbf24" />
          <text
            x="60"
            y="44"
            textAnchor="middle"
            fontFamily="'Impact', 'Arial Black', sans-serif"
            fontSize="12"
            fontWeight="900"
            fill="#1e1e24"
            letterSpacing="1.5"
          >
            ★ ALL ACCESS ★
          </text>
          <text
            x="60"
            y="76"
            textAnchor="middle"
            fontFamily="'Impact', 'Arial Black', sans-serif"
            fontSize="25"
            fontWeight="900"
            fill={accent || "#fbbf24"}
            letterSpacing="1"
          >
            {el.text || "VIP PASS"}
          </text>
          <g transform="translate(24, 94)">
            {[0, 5, 8, 14, 18, 22, 28, 32, 38, 44, 48, 54, 58, 64, 68].map((x, i) => (
              <line key={i} x1={x} y1="0" x2={x} y2="18" stroke="#fbbf24" strokeWidth={i % 3 === 0 ? "2.5" : "1.2"} />
            ))}
          </g>
          <text
            x="60"
            y="124"
            textAnchor="middle"
            fontFamily="'Courier New', monospace"
            fontSize="6.5"
            fontWeight="700"
            fill="#94a3b8"
            letterSpacing="1"
          >
            #SPECIAL-GUEST-001
          </text>
        </svg>
      );

    case "poster-coming-soon":
      return (
        <svg viewBox="0 0 155 75" className="w-full h-full pointer-events-none drop-shadow-md" style={{ opacity }}>
          <g transform="rotate(-6 77.5 37.5)">
            <rect
              x="6"
              y="6"
              width="143"
              height="63"
              rx="6"
              fill="none"
              stroke={fill || "#dc2626"}
              strokeWidth="3.5"
              strokeDasharray="18 3 12 4"
            />
            <rect
              x="11"
              y="11"
              width="133"
              height="53"
              rx="4"
              fill="rgba(220, 38, 38, 0.08)"
              stroke={fill || "#dc2626"}
              strokeWidth="1.5"
            />
            <text
              x="77.5"
              y="38"
              textAnchor="middle"
              fontFamily="'Impact', 'Arial Black', sans-serif"
              fontSize="16"
              fontWeight="900"
              fill={fill || "#dc2626"}
              letterSpacing="2"
            >
              {el.text || "COMING SOON"}
            </text>
            <text
              x="77.5"
              y="54"
              textAnchor="middle"
              fontFamily="'Inter', sans-serif"
              fontSize="7"
              fontWeight="900"
              fill={fill || "#dc2626"}
              letterSpacing="1.5"
            >
              ★ OFFICIAL TEASER RELEASE ★
            </text>
          </g>
        </svg>
      );

    case "poster-scan-me":
      return (
        <svg viewBox="0 0 125 130" className="w-full h-full pointer-events-none drop-shadow-lg" style={{ opacity }}>
          <rect
            x="12"
            y="6"
            width="101"
            height="118"
            rx="14"
            fill={fill || "#0f172a"}
            stroke={el.stroke || "#1e293b"}
            strokeWidth="3"
          />
          <rect x="20" y="16" width="85" height="84" rx="8" fill="#ffffff" />
          <rect x="28" y="24" width="18" height="18" fill="#0f172a" />
          <rect x="31" y="27" width="12" height="12" fill="#ffffff" />
          <rect x="34" y="30" width="6" height="6" fill="#0f172a" />
          <rect x="79" y="24" width="18" height="18" fill="#0f172a" />
          <rect x="82" y="27" width="12" height="12" fill="#ffffff" />
          <rect x="85" y="30" width="6" height="6" fill="#0f172a" />
          <rect x="28" y="72" width="18" height="18" fill="#0f172a" />
          <rect x="31" y="75" width="12" height="12" fill="#ffffff" />
          <rect x="34" y="78" width="6" height="6" fill="#0f172a" />
          <rect x="52" y="25" width="5" height="5" fill="#0f172a" />
          <rect x="62" y="25" width="6" height="6" fill="#0f172a" />
          <rect x="54" y="36" width="16" height="5" fill="#0f172a" />
          <rect x="52" y="48" width="8" height="8" fill="#0f172a" />
          <rect x="66" y="48" width="6" height="6" fill="#0f172a" />
          <rect x="78" y="48" width="14" height="6" fill="#0f172a" />
          <rect x="52" y="62" width="10" height="10" fill="#0f172a" />
          <rect x="68" y="68" width="6" height="16" fill="#0f172a" />
          <rect x="80" y="66" width="12" height="6" fill="#0f172a" />
          <rect x="82" y="78" width="10" height="12" fill="#0f172a" />
          <path d="M 24 32 L 24 22 L 34 22" stroke={accent || "#38bdf8"} strokeWidth="2.5" fill="none" strokeLinecap="round" />
          <path d="M 101 32 L 101 22 L 91 22" stroke={accent || "#38bdf8"} strokeWidth="2.5" fill="none" strokeLinecap="round" />
          <path d="M 24 84 L 24 94 L 34 94" stroke={accent || "#38bdf8"} strokeWidth="2.5" fill="none" strokeLinecap="round" />
          <path d="M 101 84 L 101 94 L 91 94" stroke={accent || "#38bdf8"} strokeWidth="2.5" fill="none" strokeLinecap="round" />
          <text
            x="62.5"
            y="114"
            textAnchor="middle"
            fontFamily="'Impact', 'Arial Black', sans-serif"
            fontSize="11"
            fontWeight="900"
            fill="#38bdf8"
            letterSpacing="1.5"
          >
            {el.text || "SCAN ME"}
          </text>
        </svg>
      );

    case "poster-organic-eco":
      return (
        <svg viewBox="0 0 125 125" className="w-full h-full pointer-events-none drop-shadow-lg" style={{ opacity }}>
          <circle cx="62.5" cy="62.5" r="54" fill={fill || "#15803d"} stroke={el.stroke || "#166534"} strokeWidth="3" />
          <circle cx="62.5" cy="62.5" r="47" fill="none" stroke="#86efac" strokeWidth="2" strokeDasharray="4 3" />
          <g transform="translate(62.5, 52)">
            <path
              d="M 0 16 C 0 16 -16 6 -16 -8 C -16 -18 -4 -20 0 -8 C 4 -20 16 -18 16 -8 C 16 6 0 16 0 16 Z"
              fill="#86efac"
              stroke="#166534"
              strokeWidth="1.5"
            />
            <path d="M 0 16 L 0 -12" stroke="#166534" strokeWidth="2" strokeLinecap="round" />
          </g>
          <text
            x="62.5"
            y="82"
            textAnchor="middle"
            fontFamily="'Impact', 'Arial Black', sans-serif"
            fontSize="12"
            fontWeight="900"
            fill="#ffffff"
            letterSpacing="1"
          >
            {el.text || "100% ORGANIC"}
          </text>
          <text
            x="62.5"
            y="95"
            textAnchor="middle"
            fontFamily="'Inter', sans-serif"
            fontSize="7"
            fontWeight="800"
            fill="#bbf7d0"
            letterSpacing="0.8"
          >
            NATURAL &amp; HEALTHY
          </text>
        </svg>
      );

    case "poster-handmade":
      return (
        <svg viewBox="0 0 125 125" className="w-full h-full pointer-events-none drop-shadow-lg" style={{ opacity }}>
          <circle cx="62.5" cy="62.5" r="54" fill={fill || "#f43f5e"} stroke={el.stroke || "#be123c"} strokeWidth="3" />
          <circle cx="62.5" cy="62.5" r="47" fill="none" stroke="#fecdd3" strokeWidth="2" strokeDasharray="3 3" />
          <path
            d="M 62.5 54 C 62.5 54 48 40 48 30 C 48 22 54 18 60 18 C 64 18 62.5 22 62.5 22 C 62.5 22 61 18 65 18 C 71 18 77 22 77 30 C 77 40 62.5 54 62.5 54 Z"
            fill="#ffffff"
          />
          <text
            x="62.5"
            y="74"
            textAnchor="middle"
            fontFamily="'Impact', 'Arial Black', sans-serif"
            fontSize="13"
            fontWeight="900"
            fill="#ffffff"
            letterSpacing="1"
          >
            {el.text || "HANDMADE"}
          </text>
          <text
            x="62.5"
            y="88"
            textAnchor="middle"
            fontFamily="'Inter', cursive, sans-serif"
            fontSize="8"
            fontWeight="700"
            fill="#fecdd3"
            letterSpacing="0.5"
          >
            WITH LOVE &amp; CARE
          </text>
          <circle cx="40" cy="98" r="2" fill="#fecdd3" />
          <circle cx="62.5" cy="98" r="2" fill="#fecdd3" />
          <circle cx="85" cy="98" r="2" fill="#fecdd3" />
        </svg>
      );

    case "poster-hot-deal":
      return (
        <svg viewBox="0 0 120 135" className="w-full h-full pointer-events-none drop-shadow-xl" style={{ opacity }}>
          <path
            d="M 60 8 C 60 8 78 28 78 48 C 78 52 86 46 90 40 C 90 40 108 64 108 84 C 108 110 86 128 60 128 C 34 128 12 110 12 84 C 12 60 30 38 46 26 C 46 36 52 42 56 42 C 56 34 60 8 60 8 Z"
            fill={fill || "#ea580c"}
            stroke={el.stroke || "#9a3412"}
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <path
            d="M 60 48 C 60 48 72 62 72 74 C 72 78 78 72 82 68 C 82 68 92 82 92 94 C 92 110 78 122 60 122 C 42 122 28 110 28 94 C 28 78 40 64 50 56 C 50 62 54 66 58 66 C 58 60 60 48 60 48 Z"
            fill={accent || "#facc15"}
          />
          <g transform="rotate(-6 60 92)">
            <rect x="10" y="80" width="100" height="24" rx="6" fill="#dc2626" stroke="#991b1b" strokeWidth="2" />
            <text
              x="60"
              y="97"
              textAnchor="middle"
              fontFamily="'Impact', 'Arial Black', sans-serif"
              fontSize="14"
              fontWeight="900"
              fill="#ffffff"
              letterSpacing="1"
            >
              {el.text || "HOT DEAL!"}
            </text>
          </g>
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
