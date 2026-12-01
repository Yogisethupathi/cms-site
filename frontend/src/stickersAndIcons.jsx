// Comprehensive Stickers & DuoTone Modern Icons Pack
// Inspired by modern vector asset collections (DuoTone outline + teal/mint accents)
// and peeled circular badge stickers with realistic paper curl/peel effects.

import { SAMPLE_BRAND_LOGOS } from "./festivalThemes.js";
import { EXPANDED_DESIGN_ASSETS, renderExpandedDesignAsset } from "./posterEngine/designLibraryAssets.jsx";

export const STICKER_ICON_CATEGORIES = [
  { id: "all", label: "All Items", name: "All Items" },
  { id: "festivals", label: "Festive Stickers 🎉", name: "Festive Stickers" },
  { id: "badges", label: "Badges & Seals 🏷️", name: "Badges & Seals" },
  { id: "ribbons", label: "Ribbons & Banners 🎗️", name: "Ribbons & Banners" },
  { id: "price_tags", label: "Price & Discount 💰", name: "Price & Discount" },
  { id: "frames", label: "Frames & Borders 🖼️", name: "Frames & Borders" },
  { id: "cta_buttons", label: "CTA Elements 🚀", name: "CTA Elements" },
  { id: "stickers", label: "Industry Stickers 🎨", name: "Industry Stickers" },
  { id: "logos", label: "Brand Logos 🏷️", name: "Brand Logos" },
  { id: "vectors", label: "Modern Vectors", name: "Modern Vectors" },
  { id: "commerce", label: "Commerce & Shop", name: "Commerce & Shop" },
  { id: "interface", label: "Interface & Web", name: "Interface & Web" },
  { id: "business", label: "Business & Stats", name: "Business & Stats" },
  { id: "files", label: "Files & Media", name: "Files & Media" },
  { id: "contact", label: "Contact & Location 📍", name: "Contact & Location" },
];

export const STICKERS_AND_ICONS_DATA = [
  ...EXPANDED_DESIGN_ASSETS,
  // ── 0. FESTIVAL STICKER PACKS & INDIVIDUAL FESTIVAL STICKERS (Freely Movable) ──
  {
    id: "sticker-pack-diwali",
    name: "Diwali Sticker Pack",
    category: "festivals",
    type: "sticker",
    subType: "image-sticker",
    src: "/stickers/sticker-diwali.png",
    width: 170,
    height: 125,
    desc: "Diwali celebration pack: Rangoli, Diyas, Ganesha, Sweets & Sky Lantern"
  },
  {
    id: "sticker-pack-holi",
    name: "Holi Sticker Pack",
    category: "festivals",
    type: "sticker",
    subType: "image-sticker",
    src: "/stickers/sticker-holi.png",
    width: 170,
    height: 125,
    desc: "Holi color splash pack: Gulal, Pichkari, Dhol Drum & Gujiya"
  },
  {
    id: "sticker-pack-eid",
    name: "Eid Mubarak Sticker Pack",
    category: "festivals",
    type: "sticker",
    subType: "image-sticker",
    src: "/stickers/sticker-eid.png",
    width: 170,
    height: 125,
    desc: "Eid Mubarak pack: Crescent Moon, Mosque Dome, Dates & Fanous"
  },
  {
    id: "sticker-pack-navratri",
    name: "Navratri Sticker Pack",
    category: "festivals",
    type: "sticker",
    subType: "image-sticker",
    src: "/stickers/sticker-navratri.png",
    width: 170,
    height: 125,
    desc: "Navratri & Dussehra pack: Ravana, Maa Durga, Garba & Dandiya"
  },
  {
    id: "sticker-pack-pongal",
    name: "Happy Pongal Sticker Pack",
    category: "festivals",
    type: "sticker",
    subType: "image-sticker",
    src: "/stickers/sticker-pongal.png",
    width: 170,
    height: 125,
    desc: "Pongal harvest pack: Clay Pot, Sugarcane, Sun & Holy Cow"
  },
  {
    id: "sticker-pack-tiranga",
    name: "Independence & Republic Day Pack",
    category: "festivals",
    type: "sticker",
    subType: "image-sticker",
    src: "/stickers/sticker-tiranga.png",
    width: 170,
    height: 125,
    desc: "Tiranga patriotic pack: Flag, Ashoka Chakra, Red Fort & Peacock"
  },
  {
    id: "sticker-pack-christmas",
    name: "Merry Christmas Sticker Pack",
    category: "festivals",
    type: "sticker",
    subType: "image-sticker",
    src: "/stickers/sticker-christmas.png",
    width: 170,
    height: 125,
    desc: "Christmas holiday pack: Pine Tree, Santa, Reindeer & Gift Box"
  },
  {
    id: "sticker-pack-halloween",
    name: "Halloween Spooky Sticker Pack",
    category: "festivals",
    type: "sticker",
    subType: "image-sticker",
    src: "/stickers/sticker-halloween.png",
    width: 170,
    height: 125,
    desc: "Halloween pack: Jack-o-Lantern, Witch Cat, Haunted Castle & Ghost"
  },
  {
    id: "sticker-pack-lunar",
    name: "Lunar New Year Sticker Pack",
    category: "festivals",
    type: "sticker",
    subType: "image-sticker",
    src: "/stickers/sticker-lunar-new-year.png",
    width: 170,
    height: 125,
    desc: "Lunar New Year pack: Golden Dragon, Lanterns, Firecrackers & Tiger"
  },
  {
    id: "sticker-pack-carnival",
    name: "Mardi Gras Carnival Sticker Pack",
    category: "festivals",
    type: "sticker",
    subType: "image-sticker",
    src: "/stickers/sticker-mardi-gras.png",
    width: 170,
    height: 125,
    desc: "Carnival pack: Venetian Mask, Samba Drums, Dancer & Trumpet"
  },
  {
    id: "sticker-pack-patricks",
    name: "St. Patrick's Day Sticker Pack",
    category: "festivals",
    type: "sticker",
    subType: "image-sticker",
    src: "/stickers/sticker-st-patricks.png",
    width: 170,
    height: 125,
    desc: "St. Patrick's pack: Shamrock Clover, Leprechaun Hat & Pot of Gold"
  },
  {
    id: "sticker-pack-nye",
    name: "New Year's Eve Sticker Pack",
    category: "festivals",
    type: "sticker",
    subType: "image-sticker",
    src: "/stickers/sticker-new-years-eve.png",
    width: 170,
    height: 125,
    desc: "NYE celebration pack: Midnight Clock, Fireworks, Champagne Toast"
  },
  {
    id: "sticker-iceman",
    name: "Frosty Iceman Sticker",
    category: "festivals",
    type: "sticker",
    subType: "sticker-iceman",
    width: 130,
    height: 140,
    desc: "Festive cute snowman with top hat, red knit scarf and mittens"
  },
  {
    id: "sticker-snowfall",
    name: "Winter Snowfall & Flakes",
    category: "festivals",
    type: "sticker",
    subType: "sticker-snowfall",
    width: 130,
    height: 130,
    desc: "Magical crystalline snowflakes cluster and frost flurry badge"
  },
  {
    id: "sticker-diwali-crackers",
    name: "Diwali Sparklers & Crackers",
    category: "festivals",
    type: "sticker",
    subType: "sticker-diwali-crackers",
    width: 130,
    height: 140,
    desc: "Authentic Diwali firecrackers: anar flowerpot, rocket, sparklers & ladi"
  },
  {
    id: "sticker-eid-moon",
    name: "Eid Crescent Moon & Lantern",
    category: "festivals",
    type: "sticker",
    subType: "sticker-eid-moon",
    width: 130,
    height: 140,
    desc: "Auspicious golden crescent moon with hanging decorative fanous lantern & stars"
  },
  {
    id: "sticker-eid-mosque",
    name: "Eid Grand Mosque & Minarets",
    category: "festivals",
    type: "sticker",
    subType: "sticker-eid-mosque",
    width: 130,
    height: 140,
    desc: "Majestic illuminated Islamic mosque dome, crescent finials and twin minarets"
  },

  // ── 0. BRAND LOGO STICKERS (Freely Movable on Page) ──
  {
    id: "sticker-brand-logo-custom",
    name: "Your Custom Logo (Floating)",
    category: "logos",
    type: "sticker",
    subType: "logo-sticker",
    width: 140,
    height: 90,
    desc: "Freely place and drag your brand logo anywhere on the page canvas"
  },
  {
    id: "sticker-brand-monogram",
    name: "Modern Monogram Logo",
    category: "logos",
    type: "sticker",
    subType: "logo-sticker",
    logoSrc: SAMPLE_BRAND_LOGOS[0]?.svg,
    width: 120,
    height: 120,
    desc: "Geometric tech monogram badge"
  },
  {
    id: "sticker-brand-crest",
    name: "Luxury Gold Crest Logo",
    category: "logos",
    type: "sticker",
    subType: "logo-sticker",
    logoSrc: SAMPLE_BRAND_LOGOS[1]?.svg,
    width: 120,
    height: 120,
    desc: "Executive gold foil emblem"
  },
  {
    id: "sticker-brand-bistro",
    name: "Bistro Culinary Shield Logo",
    category: "logos",
    type: "sticker",
    subType: "logo-sticker",
    logoSrc: SAMPLE_BRAND_LOGOS[2]?.svg,
    width: 120,
    height: 120,
    desc: "Artisan dining & culinary shield"
  },
  {
    id: "sticker-brand-diya",
    name: "Festive Golden Diya Logo",
    category: "logos",
    type: "sticker",
    subType: "logo-sticker",
    logoSrc: SAMPLE_BRAND_LOGOS[3]?.svg,
    width: 120,
    height: 120,
    desc: "Indian festival golden diya badge"
  },
  {
    id: "sticker-brand-wreath",
    name: "Holiday Pine Wreath Logo",
    category: "logos",
    type: "sticker",
    subType: "logo-sticker",
    logoSrc: SAMPLE_BRAND_LOGOS[4]?.svg,
    width: 120,
    height: 120,
    desc: "Festive holiday evergreen wreath"
  },

  // ── 1. PEELED & FOLDED BADGE STICKERS (Original Collection) ──
  {
    id: "sticker-peeled-classic",
    name: "Peeled Round Badge",
    category: "stickers",
    type: "sticker",
    subType: "sticker-peeled-classic",
    width: 140,
    height: 140,
    fill: "#ffffff",
    accent: "#0f172a",
    peelColor: "#e2e8f0",
    peelCorner: "top-right",
    companyName: "COMPANY NAME",
    slogan: "YOUR SLOGAN GOES HERE",
    estYear: "EST. 2026",
    subText: "WWW.YOURWEBSITE.COM",
    desc: "Circular badge sticker with peeled top-right corner"
  },
  {
    id: "sticker-peeled-dark",
    name: "Obsidian Noir Sticker",
    category: "stickers",
    type: "sticker",
    subType: "sticker-peeled-dark",
    width: 140,
    height: 140,
    fill: "#090d16",
    accent: "#ffffff",
    peelColor: "#f8fafc",
    peelCorner: "bottom-left",
    companyName: "COMPANY NAME",
    slogan: "YOUR SLOGAN GOES HERE",
    estYear: "EST. 2017",
    subText: "WWW.YOURWEBSITE.COM",
    desc: "Dark obsidian sticker with bottom-left folded curl"
  },
  {
    id: "sticker-peeled-sale",
    name: "50% Off Promo Sticker",
    category: "stickers",
    type: "sticker",
    subType: "sticker-peeled-sale",
    width: 130,
    height: 130,
    fill: "#dc2626",
    accent: "#ffffff",
    peelColor: "#fee2e2",
    peelCorner: "top-right",
    companyName: "SPECIAL OFFER",
    slogan: "LIMITED TIME ONLY",
    estYear: "50% OFF",
    subText: "CLAIM DISCOUNT",
    desc: "Vibrant red retail sale sticker with corner fold"
  },
  {
    id: "sticker-peeled-organic",
    name: "Organic Eco Seal",
    category: "stickers",
    type: "sticker",
    subType: "sticker-peeled-organic",
    width: 130,
    height: 130,
    fill: "#059669",
    accent: "#ffffff",
    peelColor: "#d1fae5",
    peelCorner: "bottom-right",
    companyName: "100% ORGANIC",
    slogan: "NATURAL & PURE",
    estYear: "CERTIFIED",
    subText: "ARTISAN QUALITY",
    desc: "Emerald green botanical organic guarantee sticker"
  },
  {
    id: "sticker-peeled-star",
    name: "5-Star Award Stamp",
    category: "stickers",
    type: "sticker",
    subType: "sticker-peeled-star",
    width: 130,
    height: 130,
    fill: "#d97706",
    accent: "#ffffff",
    peelColor: "#fef3c7",
    peelCorner: "top-left",
    companyName: "PREMIUM GRADE",
    slogan: "EXCELLENCE GUARANTEED",
    estYear: "★★★★★",
    subText: "TOP RATED CHOICE",
    desc: "Golden 5-star quality emblem with peeled corner"
  },
  {
    id: "sticker-stamp-verified",
    name: "Verified Artisan Stamp",
    category: "stickers",
    type: "sticker",
    subType: "sticker-stamp-verified",
    width: 130,
    height: 130,
    fill: "#0284c7",
    accent: "#ffffff",
    peelColor: "#e0f2fe",
    peelCorner: "bottom-left",
    companyName: "OFFICIAL SEAL",
    slogan: "HANDCRAFTED & VERIFIED",
    estYear: "100% AUTHENTIC",
    subText: "SIGNATURE EDITION",
    desc: "Cyan artisan guarantee rubber stamp seal"
  },

  // ── 2. DIVERSE MODERN CANVA VECTORS & BADGES (Redesigned Collection) ──
  {
    id: "vector-prism-star",
    name: "Prism Spark Star",
    category: "vectors",
    type: "sticker",
    subType: "vector-prism-star",
    width: 140,
    height: 140,
    fill: "#0d9488",
    accent: "#0f172a",
    peelColor: "#e2e8f0",
    companyName: "SPARK",
    slogan: "CREATIVE STUDIO",
    estYear: "★ 2026 ★",
    subText: "PREMIUM VECTOR",
    desc: "8-point faceted geometric prism star emblem"
  },
  {
    id: "vector-isometric-matrix",
    name: "Isometric Cube Matrix",
    category: "vectors",
    type: "sticker",
    subType: "vector-isometric-matrix",
    width: 140,
    height: 140,
    fill: "#06b6d4",
    accent: "#0f172a",
    peelColor: "#f8fafc",
    companyName: "MATRIX 3D",
    slogan: "TECH PLATFORM",
    estYear: "v2.0",
    subText: "ISOMETRIC",
    desc: "Floating multi-tier isometric 3D platform with glowing node"
  },
  {
    id: "vector-retro-banner",
    name: "Wavy Retro Banner",
    category: "vectors",
    type: "sticker",
    subType: "vector-retro-banner",
    width: 140,
    height: 120,
    fill: "#f43f5e",
    accent: "#0f172a",
    peelColor: "#fee2e2",
    companyName: "SPECIAL EDITION",
    slogan: "LIMITED RELEASE",
    estYear: "50% OFF",
    subText: "CLAIM DISCOUNT",
    desc: "Flowing retro wavy banner with folded ribbon ends"
  },
  {
    id: "vector-cyber-shield",
    name: "Cyber Hex Shield",
    category: "vectors",
    type: "sticker",
    subType: "vector-cyber-shield",
    width: 135,
    height: 135,
    fill: "#10b981",
    accent: "#0f172a",
    peelColor: "#d1fae5",
    companyName: "SECURITY",
    slogan: "VERIFIED PROTOCOL",
    estYear: "100%",
    subText: "PROTECTED",
    desc: "Beveled cyber hexagon shield with power core"
  },
  {
    id: "vector-scalloped-seal",
    name: "Scalloped Rosette Seal",
    category: "vectors",
    type: "sticker",
    subType: "vector-scalloped-seal",
    width: 135,
    height: 135,
    fill: "#f59e0b",
    accent: "#0f172a",
    peelColor: "#fef3c7",
    companyName: "EXCELLENCE",
    slogan: "GOLD MEDAL AWARD",
    estYear: "★★★★★",
    subText: "TOP RATED",
    desc: "16-point scalloped starburst rosette medallion"
  },
  {
    id: "vector-neo-brutalist-tag",
    name: "Neo-Brutalist Tag",
    category: "vectors",
    type: "sticker",
    subType: "vector-neo-brutalist-tag",
    width: 140,
    height: 120,
    fill: "#6366f1",
    accent: "#0f172a",
    peelColor: "#e0f2fe",
    companyName: "VERIFIED",
    slogan: "AUTHENTIC QUALITY",
    estYear: "PRO",
    subText: "SIGNATURE EDITION",
    desc: "Slanted pill capsule tag with 3D block shadow & eyelet"
  },

  // ── 2. DUOTONE COMMERCE & SHOPPING ICONS (Picture 1 Inspiration) ──
  {
    id: "icon-chat-bubbles",
    name: "Duo Chat Bubbles",
    category: "interface",
    type: "icon",
    subType: "icon-chat-bubbles",
    width: 80,
    height: 80,
    fill: "#0d9488", // teal accent fill
    accent: "#0f172a", // dark stroke
    desc: "Two-tone speech bubbles with mint fill & navy outline"
  },
  {
    id: "icon-shopping-cart",
    name: "Shopping Cart",
    category: "commerce",
    type: "icon",
    subType: "icon-shopping-cart",
    width: 80,
    height: 80,
    fill: "#06b6d4",
    accent: "#0f172a",
    desc: "DuoTone shopping cart with mint basket accent"
  },
  {
    id: "icon-shopping-bag",
    name: "Shopping Bag +",
    category: "commerce",
    type: "icon",
    subType: "icon-shopping-bag",
    width: 80,
    height: 80,
    fill: "#10b981",
    accent: "#0f172a",
    desc: "Retail shopping bag with add/plus circle badge"
  },
  {
    id: "icon-delivery-trolley",
    name: "Delivery Trolley",
    category: "commerce",
    type: "icon",
    subType: "icon-delivery-trolley",
    width: 80,
    height: 80,
    fill: "#06b6d4",
    accent: "#0f172a",
    desc: "Warehouse cargo trolley with parcel"
  },
  {
    id: "icon-delivery-box",
    name: "Fast Shipping Box",
    category: "commerce",
    type: "icon",
    subType: "icon-delivery-box",
    width: 80,
    height: 80,
    fill: "#14b8a6",
    accent: "#0f172a",
    desc: "Parcel delivery box with motion speed lines"
  },
  {
    id: "icon-credit-card",
    name: "Credit Card",
    category: "commerce",
    type: "icon",
    subType: "icon-credit-card",
    width: 80,
    height: 80,
    fill: "#0284c7",
    accent: "#0f172a",
    desc: "Payment card with EMV chip and stripe"
  },
  {
    id: "icon-money-cash",
    name: "Cash Note [$]",
    category: "commerce",
    type: "icon",
    subType: "icon-money-cash",
    width: 80,
    height: 80,
    fill: "#10b981",
    accent: "#0f172a",
    desc: "Paper currency banknote with dollar center"
  },
  {
    id: "icon-coins-stack",
    name: "Coins Stack",
    category: "commerce",
    type: "icon",
    subType: "icon-coins-stack",
    width: 80,
    height: 80,
    fill: "#14b8a6",
    accent: "#0f172a",
    desc: "Tower stack of dollar coins with ridges"
  },
  {
    id: "icon-ticket-coupon",
    name: "Ticket Voucher",
    category: "commerce",
    type: "icon",
    subType: "icon-ticket-coupon",
    width: 80,
    height: 80,
    fill: "#06b6d4",
    accent: "#0f172a",
    desc: "Coupon voucher with perforated cutout stub"
  },
  {
    id: "icon-gift-box",
    name: "Gift Surprise Box",
    category: "commerce",
    type: "icon",
    subType: "icon-gift-box",
    width: 80,
    height: 80,
    fill: "#2dd4bf",
    accent: "#0f172a",
    desc: "Present gift box wrapped in ribbon with bow"
  },

  // ── 3. DUOTONE INTERFACE & BUSINESS (Picture 1 Inspiration) ──
  {
    id: "icon-monitor-dollar",
    name: "Revenue Screen [$]",
    category: "business",
    type: "icon",
    subType: "icon-monitor-dollar",
    width: 80,
    height: 80,
    fill: "#10b981",
    accent: "#0f172a",
    desc: "Desktop monitor displaying revenue metrics"
  },
  {
    id: "icon-award-medal",
    name: "Award Rosette Medal",
    category: "business",
    type: "icon",
    subType: "icon-award-medal",
    width: 80,
    height: 80,
    fill: "#06b6d4",
    accent: "#0f172a",
    desc: "Honor rosette ribbon medal with star"
  },
  {
    id: "icon-checklist",
    name: "Checklist Clipboard",
    category: "business",
    type: "icon",
    subType: "icon-checklist",
    width: 80,
    height: 80,
    fill: "#10b981",
    accent: "#0f172a",
    desc: "Task checklist with verified green checkmarks"
  },
  {
    id: "icon-iso-cube",
    name: "3D Isometric Cube",
    category: "business",
    type: "icon",
    subType: "icon-iso-cube",
    width: 80,
    height: 80,
    fill: "#0284c7",
    accent: "#0f172a",
    desc: "Isometric geometric block with shaded facet"
  },
  {
    id: "icon-calculator",
    name: "Calculator",
    category: "business",
    type: "icon",
    subType: "icon-calculator",
    width: 80,
    height: 80,
    fill: "#0d9488",
    accent: "#0f172a",
    desc: "Digital keypad calculator with display"
  },
  {
    id: "icon-cursor-click",
    name: "Cursor Arrow Click",
    category: "interface",
    type: "icon",
    subType: "icon-cursor-click",
    width: 80,
    height: 80,
    fill: "#06b6d4",
    accent: "#0f172a",
    desc: "Digital pointer mouse arrow with click pulse"
  },
  {
    id: "icon-location-pin",
    name: "Location Pin Marker",
    category: "interface",
    type: "icon",
    subType: "icon-location-pin",
    width: 80,
    height: 80,
    fill: "#10b981",
    accent: "#0f172a",
    desc: "Geo map pin with contrast teal center"
  },
  {
    id: "icon-globe-grid",
    name: "World Globe Grid",
    category: "interface",
    type: "icon",
    subType: "icon-globe-grid",
    width: 80,
    height: 80,
    fill: "#0284c7",
    accent: "#0f172a",
    desc: "Sphere globe with latitude/longitude lines"
  },
  {
    id: "icon-network-nodes",
    name: "Network Nodes Tree",
    category: "interface",
    type: "icon",
    subType: "icon-network-nodes",
    width: 80,
    height: 80,
    fill: "#14b8a6",
    accent: "#0f172a",
    desc: "Connected data flowchart and network hubs"
  },
  {
    id: "icon-mail-fast",
    name: "Direct Message Envelope",
    category: "interface",
    type: "icon",
    subType: "icon-mail-fast",
    width: 80,
    height: 80,
    fill: "#06b6d4",
    accent: "#0f172a",
    desc: "Flying mail envelope with message flyer"
  },
  {
    id: "icon-analytics-chart",
    name: "Growth Chart Window",
    category: "business",
    type: "icon",
    subType: "icon-analytics-chart",
    width: 80,
    height: 80,
    fill: "#10b981",
    accent: "#0f172a",
    desc: "Analytics graph window with growth bars"
  },

  // ── 4. DUOTONE FILES & MEDIA (Picture 1 Inspiration) ──
  {
    id: "icon-file-audio",
    name: "Audio File [.WAV]",
    category: "files",
    type: "icon",
    subType: "icon-file-audio",
    width: 80,
    height: 80,
    fill: "#0284c7",
    accent: "#0f172a",
    desc: "Sound audio document with note & format pill"
  },
  {
    id: "icon-file-image",
    name: "Image File [.JPG]",
    category: "files",
    type: "icon",
    subType: "icon-file-image",
    width: 80,
    height: 80,
    fill: "#0d9488",
    accent: "#0f172a",
    desc: "Photo image file with landscape graphic"
  },
  {
    id: "icon-file-doc",
    name: "Text Document [.PDF]",
    category: "files",
    type: "icon",
    subType: "icon-file-doc",
    width: 80,
    height: 80,
    fill: "#06b6d4",
    accent: "#0f172a",
    desc: "Document sheet with formatted text rows"
  },
  {
    id: "icon-file-sheet",
    name: "Spreadsheet [.XLS]",
    category: "files",
    type: "icon",
    subType: "icon-file-sheet",
    width: 80,
    height: 80,
    fill: "#10b981",
    accent: "#0f172a",
    desc: "Data spreadsheet file with cell grid"
  },
  {
    id: "icon-file-video",
    name: "Video File [.MP4]",
    category: "files",
    type: "icon",
    subType: "icon-file-video",
    width: 80,
    height: 80,
    fill: "#0284c7",
    accent: "#0f172a",
    desc: "Film reel motion media file"
  },
  {
    id: "icon-folder-media",
    name: "Folder Archive",
    category: "files",
    type: "icon",
    subType: "icon-folder-media",
    width: 80,
    height: 80,
    fill: "#10b981",
    accent: "#0f172a",
    desc: "Directory folder with peek tab"
  },
  {
    id: "icon-camera-lens",
    name: "Camera Photo",
    category: "files",
    type: "icon",
    subType: "icon-camera-lens",
    width: 80,
    height: 80,
    fill: "#2dd4bf",
    accent: "#0f172a",
    desc: "Digital photo camera with flash & teal optic lens"
  },
  {
    id: "icon-recycle-bin",
    name: "Recycle Trash Bin",
    category: "interface",
    type: "icon",
    subType: "icon-recycle-bin",
    width: 80,
    height: 80,
    fill: "#06b6d4",
    accent: "#0f172a",
    desc: "Modern waste container with slotted body"
  },
  {
    id: "icon-sync-refresh",
    name: "Sync Refresh Arrows",
    category: "interface",
    type: "icon",
    subType: "icon-sync-refresh",
    width: 80,
    height: 80,
    fill: "#0284c7",
    accent: "#0f172a",
    desc: "Dual circular synchronization loop arrows"
  },
];

/**
 * Universal SVG Renderer for all Stickers & DuoTone Icons
 */
export function renderStickerOrIcon(item, options = {}) {
  const stroke = options.stroke || item.accent || "#0f172a";
  const fill = options.fill || item.fill || "#06b6d4";
  const peelColor = options.peelColor || item.peelColor || "#f1f5f9";
  const companyName = options.companyName || item.companyName || "COMPANY NAME";
  const slogan = options.slogan || item.slogan || "YOUR SLOGAN GOES HERE";
  const estYear = options.estYear || item.estYear || "EST. 2026";
  const subText = options.subText || item.subText || "WWW.YOURWEBSITE.COM";
  const opacity = options.opacity ?? 1;

  // Check if item belongs to the expanded design library
  if (item?.assetKey || EXPANDED_DESIGN_ASSETS.some((a) => a.id === item.id || a.subType === item.subType || a.id === item.subType)) {
    return renderExpandedDesignAsset(item, options);
  }

  switch (item.subType) {
    // ══════════════════════════════════════════════════════════
    // 1. PEELED ROUND BADGE STICKERS (Original Collection)
    // ══════════════════════════════════════════════════════════

    case "sticker-peeled-classic":
      return (
        <svg viewBox="0 0 160 160" className="w-full h-full pointer-events-none drop-shadow-md select-none" style={{ opacity }}>
          <defs>
            <clipPath id="peel-clip-tr">
              <path d="M 80 15 A 65 65 0 0 0 15 80 A 65 65 0 0 0 80 145 A 65 65 0 0 0 145 80 A 65 65 0 0 0 115 25 L 75 65 Z" />
            </clipPath>
            <filter id="peel-shadow" x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="-2" dy="3" stdDeviation="2.5" floodColor="#000000" floodOpacity="0.25" />
            </filter>
          </defs>

          {/* Sticker Main Body */}
          <circle cx="80" cy="80" r="65" fill={fill} stroke={stroke} strokeWidth="3" />
          <circle cx="80" cy="80" r="58" stroke={stroke} strokeWidth="1.5" strokeDasharray="3,2" fill="none" />
          <circle cx="80" cy="80" r="54" stroke={stroke} strokeWidth="0.75" fill="none" />

          {/* Arched Top Slogan */}
          <path id="arch-top-c" d="M 32 80 A 48 48 0 0 1 128 80" fill="none" />
          <text fontSize="6.5" fontWeight="600" fontFamily="sans-serif" fill={stroke} letterSpacing="0.8">
            <textPath href="#arch-top-c" startOffset="50%" textAnchor="middle">
              {slogan}
            </textPath>
          </text>

          {/* Center Chevron Emblem */}
          <path d="M 68 62 L 74 70 L 80 62 L 86 70 L 92 62" stroke={stroke} strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M 72 74 L 80 66 L 88 74" stroke={stroke} strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />

          {/* Center Company Headline */}
          <text x="80" y="87" fontSize="9.5" fontWeight="900" fontFamily="sans-serif" fill={stroke} textAnchor="middle" letterSpacing="0.5">
            {companyName}
          </text>

          {/* Est. Year */}
          <text x="80" y="97" fontSize="7" fontWeight="bold" fontFamily="sans-serif" fill={stroke} textAnchor="middle" letterSpacing="0.8">
            {estYear}
          </text>

          {/* Bottom URL Arch */}
          <path id="arch-bot-c" d="M 32 80 A 48 48 0 0 0 128 80" fill="none" />
          <text fontSize="6" fontWeight="600" fontFamily="sans-serif" fill={stroke} letterSpacing="0.6">
            <textPath href="#arch-bot-c" startOffset="50%" textAnchor="middle">
              {subText}
            </textPath>
          </text>

          {/* Realistic Peeled Paper Corner Top-Right */}
          <path
            d="M 112 25 Q 98 48 76 65 Q 96 82 142 84 C 145 70 135 40 112 25 Z"
            fill={peelColor}
            filter="url(#peel-shadow)"
            stroke="#cbd5e1"
            strokeWidth="0.75"
          />
          <path
            d="M 112 25 Q 98 48 76 65 Q 96 82 142 84"
            fill="none"
            stroke={stroke}
            strokeWidth="1.5"
          />
        </svg>
      );

    case "sticker-peeled-dark":
      return (
        <svg viewBox="0 0 160 160" className="w-full h-full pointer-events-none drop-shadow-md select-none" style={{ opacity }}>
          <defs>
            <filter id="peel-dark-shadow" x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="3" dy="-2" stdDeviation="3" floodColor="#000000" floodOpacity="0.4" />
            </filter>
          </defs>

          {/* Dark Sticker Body */}
          <circle cx="80" cy="80" r="65" fill="#0f172a" stroke="#ffffff" strokeWidth="2.5" />
          <circle cx="80" cy="80" r="58" stroke="rgba(255,255,255,0.7)" strokeWidth="1.2" strokeDasharray="3,2" fill="none" />

          {/* Top Slogan Arch */}
          <path id="arch-dark-top" d="M 32 80 A 48 48 0 0 1 128 80" fill="none" />
          <text fontSize="6.5" fontWeight="600" fontFamily="sans-serif" fill="#ffffff" letterSpacing="0.8">
            <textPath href="#arch-dark-top" startOffset="50%" textAnchor="middle">
              {slogan}
            </textPath>
          </text>

          {/* Chevron Monogram */}
          <path d="M 68 62 L 74 70 L 80 62 L 86 70 L 92 62" stroke="#ffffff" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M 72 74 L 80 66 L 88 74" stroke="#ffffff" strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />

          {/* Company Name */}
          <text x="80" y="87" fontSize="9.5" fontWeight="900" fontFamily="sans-serif" fill="#ffffff" textAnchor="middle" letterSpacing="0.5">
            {companyName}
          </text>

          {/* Est Year */}
          <text x="80" y="97" fontSize="7" fontWeight="bold" fontFamily="sans-serif" fill="rgba(255,255,255,0.85)" textAnchor="middle" letterSpacing="0.8">
            {estYear}
          </text>

          {/* Bottom URL Arch */}
          <path id="arch-dark-bot" d="M 32 80 A 48 48 0 0 0 128 80" fill="none" />
          <text fontSize="6" fontWeight="600" fontFamily="sans-serif" fill="rgba(255,255,255,0.75)" letterSpacing="0.6">
            <textPath href="#arch-dark-bot" startOffset="50%" textAnchor="middle">
              {subText}
            </textPath>
          </text>

          {/* Peeled Paper Bottom-Left Corner */}
          <path
            d="M 22 92 Q 44 94 65 76 Q 48 98 25 118 C 16 110 18 100 22 92 Z"
            fill={peelColor}
            filter="url(#peel-dark-shadow)"
            stroke="#94a3b8"
            strokeWidth="0.75"
          />
        </svg>
      );

    case "sticker-peeled-sale":
      return (
        <svg viewBox="0 0 160 160" className="w-full h-full pointer-events-none drop-shadow-md select-none" style={{ opacity }}>
          <circle cx="80" cy="80" r="65" fill="#dc2626" stroke="#ffffff" strokeWidth="3" />
          <circle cx="80" cy="80" r="57" stroke="#ffffff" strokeWidth="1.5" strokeDasharray="4,2" fill="none" opacity="0.8" />
          
          <text x="80" y="52" fontSize="7.5" fontWeight="800" fontFamily="sans-serif" fill="#ffffff" textAnchor="middle" letterSpacing="1">
            {slogan}
          </text>
          <text x="80" y="86" fontSize="26" fontWeight="900" fontFamily="sans-serif" fill="#ffffff" textAnchor="middle">
            {estYear}
          </text>
          <text x="80" y="105" fontSize="8.5" fontWeight="bold" fontFamily="sans-serif" fill="#ffffff" textAnchor="middle" letterSpacing="1">
            {companyName}
          </text>
          <text x="80" y="120" fontSize="7" fontWeight="600" fontFamily="sans-serif" fill="#fecaca" textAnchor="middle">
            {subText}
          </text>

          {/* Peeled Corner */}
          <path
            d="M 116 28 Q 98 48 76 66 Q 96 84 142 86 C 145 72 135 42 116 28 Z"
            fill={peelColor}
            stroke="#fca5a5"
            strokeWidth="0.75"
          />
        </svg>
      );

    case "sticker-peeled-organic":
      return (
        <svg viewBox="0 0 160 160" className="w-full h-full pointer-events-none drop-shadow-md select-none" style={{ opacity }}>
          <circle cx="80" cy="80" r="65" fill="#059669" stroke="#ffffff" strokeWidth="3" />
          <circle cx="80" cy="80" r="58" stroke="#ffffff" strokeWidth="1.5" strokeDasharray="3,2" fill="none" opacity="0.7" />
          <circle cx="80" cy="80" r="48" fill="#047857" />

          {/* Leaf Emblem */}
          <path d="M 80 50 C 65 50 60 65 60 76 C 72 76 86 70 86 54 C 86 64 96 74 100 74 C 100 62 94 50 80 50 Z" fill="#6ee7b7" />

          <text x="80" y="93" fontSize="10" fontWeight="900" fontFamily="sans-serif" fill="#ffffff" textAnchor="middle" letterSpacing="0.8">
            {companyName}
          </text>
          <text x="80" y="106" fontSize="7" fontWeight="bold" fontFamily="sans-serif" fill="#a7f3d0" textAnchor="middle" letterSpacing="0.5">
            {estYear} • {slogan}
          </text>

          {/* Folded bottom-right corner */}
          <path
            d="M 142 90 Q 98 94 76 115 Q 94 135 116 142 C 132 135 140 115 142 90 Z"
            fill={peelColor}
            stroke="#6ee7b7"
            strokeWidth="0.75"
          />
        </svg>
      );

    case "sticker-peeled-star":
      return (
        <svg viewBox="0 0 160 160" className="w-full h-full pointer-events-none drop-shadow-md select-none" style={{ opacity }}>
          <circle cx="80" cy="80" r="65" fill="#d97706" stroke="#ffffff" strokeWidth="3" />
          <circle cx="80" cy="80" r="58" stroke="#ffffff" strokeWidth="1.2" strokeDasharray="4,2" fill="none" opacity="0.8" />
          <circle cx="80" cy="80" r="48" fill="#b45309" />

          <text x="80" y="55" fontSize="7" fontWeight="bold" fontFamily="sans-serif" fill="#fef3c7" textAnchor="middle" letterSpacing="1">
            {slogan}
          </text>
          <text x="80" y="76" fontSize="16" fontWeight="bold" fontFamily="sans-serif" fill="#fef08a" textAnchor="middle" letterSpacing="2">
            {estYear}
          </text>
          <text x="80" y="96" fontSize="9" fontWeight="900" fontFamily="sans-serif" fill="#ffffff" textAnchor="middle" letterSpacing="0.5">
            {companyName}
          </text>
          <text x="80" y="112" fontSize="6.5" fontWeight="600" fontFamily="sans-serif" fill="#fde68a" textAnchor="middle">
            {subText}
          </text>

          {/* Folded corner top-left */}
          <path
            d="M 44 28 Q 62 48 84 66 Q 64 84 18 86 C 15 72 25 42 44 28 Z"
            fill={peelColor}
            stroke="#fcd34d"
            strokeWidth="0.75"
          />
        </svg>
      );

    case "sticker-stamp-verified":
      return (
        <svg viewBox="0 0 160 160" className="w-full h-full pointer-events-none drop-shadow-md select-none" style={{ opacity }}>
          <circle cx="80" cy="80" r="65" fill="#0284c7" stroke="#ffffff" strokeWidth="3" />
          <circle cx="80" cy="80" r="58" stroke="#ffffff" strokeWidth="1.5" strokeDasharray="3,2" fill="none" opacity="0.8" />
          <circle cx="80" cy="80" r="46" fill="#0369a1" />

          <path d="M 68 76 L 76 84 L 92 68" stroke="#38bdf8" strokeWidth="4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <text x="80" y="58" fontSize="7" fontWeight="bold" fontFamily="sans-serif" fill="#e0f2fe" textAnchor="middle" letterSpacing="1">
            {companyName}
          </text>
          <text x="80" y="100" fontSize="8.5" fontWeight="900" fontFamily="sans-serif" fill="#ffffff" textAnchor="middle" letterSpacing="0.5">
            {estYear}
          </text>
          <text x="80" y="114" fontSize="6.5" fontWeight="600" fontFamily="sans-serif" fill="#bae6fd" textAnchor="middle">
            {slogan}
          </text>

          {/* Folded bottom-left corner */}
          <path
            d="M 18 90 Q 62 94 84 115 Q 66 135 44 142 C 28 135 20 115 18 90 Z"
            fill={peelColor}
            stroke="#7dd3fc"
            strokeWidth="0.75"
          />
        </svg>
      );

    // ══════════════════════════════════════════════════════════
    // 2. DIVERSE MODERN CANVA VECTORS & BADGES (Redesigned)
    // ══════════════════════════════════════════════════════════

    case "vector-prism-star":
      return (
        <svg viewBox="0 0 160 160" className="w-full h-full pointer-events-none drop-shadow-md select-none" style={{ opacity }}>
          <defs>
            <linearGradient id="prism-grad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={fill} />
              <stop offset="100%" stopColor="#0d9488" />
            </linearGradient>
          </defs>
          {/* 8-point faceted geometric prism star */}
          <polygon
            points="80,10 95,55 140,40 105,75 150,80 105,85 140,120 95,105 80,150 65,105 20,120 55,85 10,80 55,75 20,40 65,55"
            fill="url(#prism-grad)"
            stroke={stroke}
            strokeWidth="3.5"
            strokeLinejoin="round"
          />
          {/* Facet Shading Planes */}
          <polygon points="80,10 80,80 95,55" fill="rgba(255,255,255,0.4)" stroke={stroke} strokeWidth="1.5" />
          <polygon points="140,40 80,80 105,75" fill="rgba(0,0,0,0.2)" stroke={stroke} strokeWidth="1.5" />
          <polygon points="150,80 80,80 105,85" fill="rgba(255,255,255,0.3)" stroke={stroke} strokeWidth="1.5" />
          <polygon points="140,120 80,80 95,105" fill="rgba(0,0,0,0.25)" stroke={stroke} strokeWidth="1.5" />
          <polygon points="80,150 80,80 65,105" fill="rgba(255,255,255,0.35)" stroke={stroke} strokeWidth="1.5" />
          <polygon points="20,120 80,80 55,85" fill="rgba(0,0,0,0.2)" stroke={stroke} strokeWidth="1.5" />
          <polygon points="10,80 80,80 55,75" fill="rgba(255,255,255,0.4)" stroke={stroke} strokeWidth="1.5" />
          <polygon points="20,40 80,80 65,55" fill="rgba(0,0,0,0.25)" stroke={stroke} strokeWidth="1.5" />

          {/* Center Medallion Badge */}
          <circle cx="80" cy="80" r="28" fill="#ffffff" stroke={stroke} strokeWidth="3" />
          <circle cx="80" cy="80" r="23" fill="none" stroke={stroke} strokeWidth="1" strokeDasharray="3,2" />
          {/* Center Star & Text */}
          <path d="M 80 63 L 83 72 L 92 73 L 85 79 L 87 88 L 80 83 L 73 88 L 75 79 L 68 73 L 77 72 Z" fill={fill} stroke={stroke} strokeWidth="1.5" />
          <text x="80" y="87" fontSize="6.5" fontWeight="900" fontFamily="sans-serif" fill={stroke} textAnchor="middle" letterSpacing="0.5">
            {companyName}
          </text>
          <text x="80" y="96" fontSize="5" fontWeight="bold" fontFamily="sans-serif" fill={stroke} textAnchor="middle" letterSpacing="0.6">
            {estYear}
          </text>
        </svg>
      );

    case "vector-isometric-matrix":
      return (
        <svg viewBox="0 0 160 160" className="w-full h-full pointer-events-none drop-shadow-xl select-none" style={{ opacity }}>
          {/* Base Platform Shadow */}
          <ellipse cx="80" cy="140" rx="55" ry="14" fill="rgba(0,0,0,0.25)" />
          
          {/* Lower Isometric Slab */}
          <path d="M 25 105 L 80 135 L 135 105 L 135 116 L 80 146 L 25 116 Z" fill="#090d16" stroke={stroke} strokeWidth="3" strokeLinejoin="round" />
          <path d="M 80 135 L 80 146" stroke={stroke} strokeWidth="3" />
          <polygon points="25,105 80,75 135,105 80,135" fill="#1e293b" stroke={stroke} strokeWidth="3" strokeLinejoin="round" />
          {/* Grid lines on lower slab */}
          <line x1="52" y1="90" x2="107" y2="120" stroke="rgba(255,255,255,0.2)" strokeWidth="1.5" />
          <line x1="107" y1="90" x2="52" y2="120" stroke="rgba(255,255,255,0.2)" strokeWidth="1.5" />

          {/* Upper Floating Slab */}
          <path d="M 38 65 L 80 88 L 122 65 L 122 75 L 80 98 L 38 75 Z" fill={stroke} stroke={stroke} strokeWidth="3" strokeLinejoin="round" />
          <path d="M 80 88 L 80 98" stroke="#ffffff" strokeWidth="1.5" opacity="0.4" />
          <polygon points="38,65 80,42 122,65 80,88" fill={fill} stroke={stroke} strokeWidth="3" strokeLinejoin="round" />

          {/* Floating Neon Data Cube */}
          <polygon points="70,55 80,49 90,55 80,61" fill="rgba(0,0,0,0.3)" />
          <polygon points="80,18 95,27 80,36 65,27" fill="#ffffff" stroke={stroke} strokeWidth="2.5" strokeLinejoin="round" />
          <polygon points="65,27 80,36 80,52 65,43" fill={fill} stroke={stroke} strokeWidth="2.5" strokeLinejoin="round" />
          <polygon points="80,36 95,27 95,43 80,52" fill="#0284c7" stroke={stroke} strokeWidth="2.5" strokeLinejoin="round" />

          <text x="80" y="70" fontSize="7" fontWeight="900" fontFamily="sans-serif" fill="#ffffff" textAnchor="middle" letterSpacing="0.8">
            {companyName}
          </text>
        </svg>
      );

    case "vector-retro-banner":
      return (
        <svg viewBox="0 0 160 160" className="w-full h-full pointer-events-none drop-shadow-md select-none" style={{ opacity }}>
          {/* Left Ribbon Tail */}
          <polygon points="12,78 35,62 35,98 12,114 24,96" fill="#9f1239" stroke={stroke} strokeWidth="3" strokeLinejoin="round" />
          {/* Right Ribbon Tail */}
          <polygon points="148,78 125,62 125,98 148,114 136,96" fill="#9f1239" stroke={stroke} strokeWidth="3" strokeLinejoin="round" />

          {/* Fold Under Shadows */}
          <polygon points="35,90 48,90 48,102" fill="#4c0519" stroke={stroke} strokeWidth="2" strokeLinejoin="round" />
          <polygon points="125,90 112,90 112,102" fill="#4c0519" stroke={stroke} strokeWidth="2" strokeLinejoin="round" />

          {/* Main Flowing Banner Body */}
          <path
            d="M 28 82 Q 80 58 132 82 L 132 110 Q 80 86 28 110 Z"
            fill={fill}
            stroke={stroke}
            strokeWidth="3.5"
            strokeLinejoin="round"
          />
          {/* Top and Bottom Inset Stitching Lines */}
          <path d="M 32 86 Q 80 64 128 86" fill="none" stroke="#ffffff" strokeWidth="1.5" strokeDasharray="4,2" opacity="0.8" />
          <path d="M 32 106 Q 80 84 128 106" fill="none" stroke="#ffffff" strokeWidth="1.5" strokeDasharray="4,2" opacity="0.8" />

          {/* Floating Stars Top */}
          <path d="M 80 34 L 83 42 L 91 43 L 85 49 L 87 57 L 80 52 L 73 57 L 75 49 L 69 43 L 77 42 Z" fill="#fbbf24" stroke={stroke} strokeWidth="2" strokeLinejoin="round" />
          <circle cx="56" cy="46" r="3" fill="#fbbf24" stroke={stroke} strokeWidth="1.5" />
          <circle cx="104" cy="46" r="3" fill="#fbbf24" stroke={stroke} strokeWidth="1.5" />

          {/* Banner Text */}
          <text x="80" y="94" fontSize="10" fontWeight="900" fontFamily="sans-serif" fill="#ffffff" textAnchor="middle" letterSpacing="1">
            {companyName}
          </text>
          <text x="80" y="103" fontSize="6.5" fontWeight="bold" fontFamily="sans-serif" fill="#ffe4e6" textAnchor="middle" letterSpacing="0.8">
            ★ {estYear} • {slogan} ★
          </text>
        </svg>
      );

    case "vector-cyber-shield":
      return (
        <svg viewBox="0 0 160 160" className="w-full h-full pointer-events-none drop-shadow-xl select-none" style={{ opacity }}>
          {/* Outer Cyber Hexagon */}
          <polygon
            points="80,14 138,47 138,113 80,146 22,113 22,47"
            fill="#ffffff"
            stroke={stroke}
            strokeWidth="3.5"
            strokeLinejoin="round"
          />
          {/* Secondary Hex Ring */}
          <polygon
            points="80,24 128,52 128,108 80,136 32,108 32,52"
            fill={fill}
            stroke={stroke}
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          {/* Split Shading Facet (Right half darker) */}
          <polygon points="80,24 128,52 128,108 80,136" fill="rgba(0,0,0,0.15)" />

          {/* Inner Core Shield */}
          <polygon points="80,44 112,62 112,98 80,116 48,98 48,62" fill="#ffffff" stroke={stroke} strokeWidth="2.5" strokeLinejoin="round" />
          
          {/* Dynamic Lightning / Energy Bolt Core */}
          <polygon points="83,52 69,78 79,78 75,106 91,80 81,80" fill="#f59e0b" stroke={stroke} strokeWidth="2" strokeLinejoin="round" />

          {/* Tech Circuit Ticks */}
          <circle cx="80" cy="24" r="3" fill="#ffffff" stroke={stroke} strokeWidth="1.5" />
          <circle cx="128" cy="52" r="3" fill="#ffffff" stroke={stroke} strokeWidth="1.5" />
          <circle cx="128" cy="108" r="3" fill="#ffffff" stroke={stroke} strokeWidth="1.5" />
          <circle cx="80" cy="136" r="3" fill="#ffffff" stroke={stroke} strokeWidth="1.5" />
          <circle cx="32" cy="108" r="3" fill="#ffffff" stroke={stroke} strokeWidth="1.5" />
          <circle cx="32" cy="52" r="3" fill="#ffffff" stroke={stroke} strokeWidth="1.5" />

          {/* Badge Label */}
          <text x="80" y="128" fontSize="7" fontWeight="900" fontFamily="sans-serif" fill="#ffffff" textAnchor="middle" letterSpacing="0.8">
            {companyName}
          </text>
        </svg>
      );

    case "vector-scalloped-seal":
      return (
        <svg viewBox="0 0 160 160" className="w-full h-full pointer-events-none drop-shadow-xl select-none" style={{ opacity }}>
          {/* 16-point Scalloped Rosette */}
          <path
            d="M 80 15 
               L 92 23 L 106 20 L 115 31 L 129 33 L 133 47 L 145 54 L 144 68 L 152 79 L 147 92 L 150 106 L 140 115 L 138 129 L 124 133 L 117 145 L 103 144 L 92 152 L 80 147 L 68 152 L 57 144 L 43 145 L 36 133 L 22 129 L 20 115 L 10 106 L 13 92 L 8 79 L 16 68 L 15 54 L 27 47 L 31 33 L 45 31 L 54 20 L 68 23 Z"
            fill={fill}
            stroke={stroke}
            strokeWidth="3.5"
            strokeLinejoin="round"
          />

          {/* Inner Ring with Concentric Beads */}
          <circle cx="80" cy="80" r="50" fill="#ffffff" stroke={stroke} strokeWidth="3" />
          <circle cx="80" cy="80" r="44" fill="none" stroke={stroke} strokeWidth="1.5" strokeDasharray="3,3" />
          <circle cx="80" cy="80" r="38" fill={fill} stroke={stroke} strokeWidth="2" opacity="0.15" />

          {/* Royal Crown Emblem */}
          <path
            d="M 64 74 L 66 64 L 73 70 L 80 60 L 87 70 L 94 64 L 96 74 Z"
            fill="#f59e0b"
            stroke={stroke}
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <line x1="62" y1="77" x2="98" y2="77" stroke={stroke} strokeWidth="2.5" strokeLinecap="round" />

          {/* Medallion Text */}
          <text x="80" y="90" fontSize="8.5" fontWeight="900" fontFamily="sans-serif" fill={stroke} textAnchor="middle" letterSpacing="0.8">
            {companyName}
          </text>
          <text x="80" y="100" fontSize="6.5" fontWeight="bold" fontFamily="sans-serif" fill={stroke} textAnchor="middle" letterSpacing="0.6">
            {estYear}
          </text>
          <text x="80" y="110" fontSize="5.5" fontWeight="600" fontFamily="sans-serif" fill="#64748b" textAnchor="middle">
            {slogan}
          </text>
        </svg>
      );

    case "vector-neo-brutalist-tag":
      return (
        <svg viewBox="0 0 160 160" className="w-full h-full pointer-events-none drop-shadow-xl select-none" style={{ opacity }}>
          {/* Slanted Container Group (-10deg tilt) */}
          <g transform="rotate(-10 80 80)">
            {/* 3D Heavy Block Shadow */}
            <rect x="25" y="55" width="115" height="54" rx="27" fill={stroke} />

            {/* Main Capsule Tag Body */}
            <rect
              x="20"
              y="50"
              width="115"
              height="54"
              rx="27"
              fill={fill}
              stroke={stroke}
              strokeWidth="3.5"
            />

            {/* Left Punch-hole Ring / Eyelet */}
            <circle cx="38" cy="77" r="7" fill="#ffffff" stroke={stroke} strokeWidth="3" />
            <circle cx="38" cy="77" r="3.5" fill={stroke} />

            {/* Verified Shield / Checkmark Badge */}
            <circle cx="62" cy="77" r="13" fill="#ffffff" stroke={stroke} strokeWidth="2.5" />
            <path d="M 57 77 L 61 81 L 68 73" fill="none" stroke={stroke} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />

            {/* Tag Typography */}
            <text x="82" y="74" fontSize="10" fontWeight="900" fontFamily="sans-serif" fill="#ffffff" letterSpacing="0.5">
              {companyName}
            </text>
            <text x="82" y="86" fontSize="7" fontWeight="bold" fontFamily="sans-serif" fill="#e0e7ff" letterSpacing="0.8">
              {estYear} • {slogan}
            </text>

            {/* Accent Corner Spark */}
            <path d="M 124 50 L 126 55 L 131 57 L 126 59 L 124 64 L 122 59 L 117 57 L 122 55 Z" fill="#fbbf24" stroke={stroke} strokeWidth="1" />
          </g>
        </svg>
      );

    // ══════════════════════════════════════════════════════════
    // DUOTONE ICONS (Picture 1)
    // ══════════════════════════════════════════════════════════

    case "icon-chat-bubbles":
      return (
        <svg viewBox="0 0 80 80" className="w-full h-full pointer-events-none select-none" style={{ opacity }}>
          {/* Back Chat Bubble (Teal Accent Fill) */}
          <path
            d="M 28 20 C 18 20 10 28 10 38 C 10 44 13 49 18 52 L 14 62 L 26 56 C 28 56 30 56 32 56 C 42 56 50 48 50 38 C 50 28 42 20 28 20 Z"
            fill={fill}
            stroke={stroke}
            strokeWidth="3.5"
            strokeLinejoin="round"
          />
          {/* Front Chat Bubble (White fill with dark outline) */}
          <circle cx="48" cy="46" r="18" fill="#ffffff" stroke={stroke} strokeWidth="3.5" />
          <path d="M 40 60 L 36 68 L 47 63" fill="#ffffff" stroke={stroke} strokeWidth="3.5" strokeLinejoin="round" />
        </svg>
      );

    case "icon-shopping-cart":
      return (
        <svg viewBox="0 0 80 80" className="w-full h-full pointer-events-none select-none" style={{ opacity }}>
          <path d="M 14 18 L 22 18 L 32 50 L 64 50 L 70 26 L 24 26" fill="none" stroke={stroke} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
          {/* Cart Fill Basket */}
          <polygon points="26,30 66,30 62,46 31,46" fill={fill} />
          {/* Wheels */}
          <circle cx="34" cy="62" r="5" fill={stroke} />
          <circle cx="58" cy="62" r="5" fill={stroke} />
          <circle cx="34" cy="62" r="2" fill="#ffffff" />
          <circle cx="58" cy="62" r="2" fill="#ffffff" />
        </svg>
      );

    case "icon-shopping-bag":
      return (
        <svg viewBox="0 0 80 80" className="w-full h-full pointer-events-none select-none" style={{ opacity }}>
          {/* Bag Handle */}
          <path d="M 30 30 C 30 18 50 18 50 30" fill="none" stroke={stroke} strokeWidth="3.5" strokeLinecap="round" />
          {/* Main Bag */}
          <path d="M 18 28 L 62 28 L 68 68 L 12 68 Z" fill="#ffffff" stroke={stroke} strokeWidth="3.5" strokeLinejoin="round" />
          {/* Badge Accent Circle with Plus */}
          <circle cx="56" cy="54" r="11" fill={fill} stroke={stroke} strokeWidth="2.5" />
          <line x1="56" y1="48" x2="56" y2="60" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="50" y1="54" x2="62" y2="54" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );

    case "icon-delivery-trolley":
      return (
        <svg viewBox="0 0 80 80" className="w-full h-full pointer-events-none select-none" style={{ opacity }}>
          {/* Trolley Frame */}
          <path d="M 16 16 L 22 62 L 68 62" fill="none" stroke={stroke} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
          {/* Cargo Parcel Box (Filled) */}
          <rect x="30" y="32" width="30" height="26" rx="3" fill={fill} stroke={stroke} strokeWidth="3" />
          <line x1="30" y1="44" x2="60" y2="44" stroke={stroke} strokeWidth="2" strokeDasharray="3,2" />
          {/* Wheels */}
          <circle cx="26" cy="65" r="5" fill={stroke} />
          <circle cx="62" cy="65" r="5" fill={stroke} />
        </svg>
      );

    case "icon-delivery-box":
      return (
        <svg viewBox="0 0 80 80" className="w-full h-full pointer-events-none select-none" style={{ opacity }}>
          {/* Speed Lines */}
          <line x1="8" y1="36" x2="22" y2="36" stroke={stroke} strokeWidth="3" strokeLinecap="round" />
          <line x1="12" y1="46" x2="24" y2="46" stroke={stroke} strokeWidth="3" strokeLinecap="round" />
          {/* Box Cube */}
          <polygon points="46,16 68,26 46,36 24,26" fill={fill} stroke={stroke} strokeWidth="3" strokeLinejoin="round" />
          <polygon points="24,26 46,36 46,64 24,54" fill="#ffffff" stroke={stroke} strokeWidth="3" strokeLinejoin="round" />
          <polygon points="46,36 68,26 68,54 46,64" fill={fill} opacity="0.8" stroke={stroke} strokeWidth="3" strokeLinejoin="round" />
        </svg>
      );

    case "icon-credit-card":
      return (
        <svg viewBox="0 0 80 80" className="w-full h-full pointer-events-none select-none" style={{ opacity }}>
          {/* Card Body */}
          <rect x="12" y="22" width="56" height="38" rx="6" fill="#ffffff" stroke={stroke} strokeWidth="3.5" />
          {/* Magnetic Stripe */}
          <rect x="12" y="32" width="56" height="8" fill={stroke} />
          {/* Smart Chip */}
          <rect x="20" y="46" width="10" height="8" rx="2" fill={fill} stroke={stroke} strokeWidth="1.5" />
          <line x1="38" y1="50" x2="58" y2="50" stroke={stroke} strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );

    case "icon-money-cash":
      return (
        <svg viewBox="0 0 80 80" className="w-full h-full pointer-events-none select-none" style={{ opacity }}>
          <rect x="10" y="24" width="60" height="34" rx="4" fill="#ffffff" stroke={stroke} strokeWidth="3.5" />
          <rect x="16" y="28" width="48" height="26" rx="2" fill={fill} opacity="0.3" stroke={fill} strokeWidth="2" />
          <circle cx="40" cy="41" r="9" fill={fill} stroke={stroke} strokeWidth="2.5" />
          <text x="40" y="45" fontSize="10" fontWeight="bold" fontFamily="sans-serif" fill="#ffffff" textAnchor="middle">
            $
          </text>
        </svg>
      );

    case "icon-coins-stack":
      return (
        <svg viewBox="0 0 80 80" className="w-full h-full pointer-events-none select-none" style={{ opacity }}>
          {/* Bottom Coin */}
          <ellipse cx="40" cy="60" rx="22" ry="7" fill={fill} stroke={stroke} strokeWidth="3" />
          <path d="M 18 52 C 18 56 28 60 40 60 C 52 60 62 56 62 52 L 62 60 C 62 64 52 67 40 67 C 28 67 18 64 18 60 Z" fill={fill} opacity="0.6" stroke={stroke} strokeWidth="2" />
          {/* Middle Coin */}
          <ellipse cx="40" cy="48" rx="22" ry="7" fill="#ffffff" stroke={stroke} strokeWidth="3" />
          <path d="M 18 40 C 18 44 28 48 40 48 C 52 48 62 44 62 40 L 62 48 C 62 52 52 55 40 55 C 28 55 18 52 18 48 Z" fill="#ffffff" stroke={stroke} strokeWidth="2" />
          {/* Top Coin */}
          <ellipse cx="40" cy="36" rx="22" ry="7" fill={fill} stroke={stroke} strokeWidth="3" />
          <text x="40" y="39" fontSize="9" fontWeight="900" fontFamily="sans-serif" fill="#ffffff" textAnchor="middle">
            $
          </text>
        </svg>
      );

    case "icon-ticket-coupon":
      return (
        <svg viewBox="0 0 80 80" className="w-full h-full pointer-events-none select-none" style={{ opacity }}>
          <path
            d="M 14 26 L 66 26 C 66 32 70 34 70 40 C 70 46 66 48 66 54 L 14 54 C 14 48 10 46 10 40 C 10 34 14 32 14 26 Z"
            fill={fill}
            stroke={stroke}
            strokeWidth="3.5"
            strokeLinejoin="round"
          />
          <line x1="32" y1="28" x2="32" y2="52" stroke={stroke} strokeWidth="2.5" strokeDasharray="3,2" />
          <circle cx="50" cy="40" r="6" fill="#ffffff" stroke={stroke} strokeWidth="2" />
        </svg>
      );

    case "icon-gift-box":
      return (
        <svg viewBox="0 0 80 80" className="w-full h-full pointer-events-none select-none" style={{ opacity }}>
          {/* Box Base */}
          <rect x="18" y="34" width="44" height="34" rx="4" fill="#ffffff" stroke={stroke} strokeWidth="3.5" />
          {/* Lid */}
          <rect x="14" y="24" width="52" height="12" rx="3" fill={fill} stroke={stroke} strokeWidth="3.5" />
          {/* Vertical Ribbon */}
          <rect x="36" y="24" width="8" height="44" fill={fill} stroke={stroke} strokeWidth="2" />
          {/* Bow Loops */}
          <path d="M 40 24 C 30 14 20 18 36 24" fill={fill} stroke={stroke} strokeWidth="2.5" strokeLinecap="round" />
          <path d="M 40 24 C 50 14 60 18 44 24" fill={fill} stroke={stroke} strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );

    case "icon-monitor-dollar":
      return (
        <svg viewBox="0 0 80 80" className="w-full h-full pointer-events-none select-none" style={{ opacity }}>
          {/* Screen */}
          <rect x="12" y="16" width="56" height="40" rx="5" fill="#ffffff" stroke={stroke} strokeWidth="3.5" />
          {/* Inner Accent Fill Screen */}
          <rect x="16" y="20" width="48" height="32" rx="2" fill={fill} />
          {/* Dollar & Bars */}
          <text x="26" y="42" fontSize="16" fontWeight="bold" fontFamily="sans-serif" fill="#ffffff">
            $
          </text>
          <rect x="38" y="36" width="5" height="12" rx="1" fill="#ffffff" />
          <rect x="46" y="30" width="5" height="18" rx="1" fill="#ffffff" />
          <rect x="54" y="24" width="5" height="24" rx="1" fill="#ffffff" />
          {/* Stand */}
          <path d="M 40 56 L 40 66 M 28 66 L 52 66" stroke={stroke} strokeWidth="3.5" strokeLinecap="round" />
        </svg>
      );

    case "icon-award-medal":
      return (
        <svg viewBox="0 0 80 80" className="w-full h-full pointer-events-none select-none" style={{ opacity }}>
          {/* Ribbons */}
          <polygon points="32,48 24,70 36,64 42,70 38,48" fill={stroke} />
          <polygon points="48,48 56,70 44,64 38,70 42,48" fill={stroke} />
          {/* Rosette Circle */}
          <circle cx="40" cy="34" r="20" fill={fill} stroke={stroke} strokeWidth="3.5" />
          <circle cx="40" cy="34" r="14" fill="#ffffff" />
          <polygon points="40,24 43,30 50,31 45,36 46,42 40,38 34,42 35,36 30,31 37,30" fill={stroke} />
        </svg>
      );

    case "icon-checklist":
      return (
        <svg viewBox="0 0 80 80" className="w-full h-full pointer-events-none select-none" style={{ opacity }}>
          {/* Board */}
          <rect x="18" y="16" width="44" height="52" rx="5" fill="#ffffff" stroke={stroke} strokeWidth="3.5" />
          <rect x="30" y="12" width="20" height="8" rx="3" fill={stroke} />
          {/* Checks & Lines */}
          <path d="M 24 30 L 28 34 L 36 26" stroke={fill} strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <line x1="42" y1="30" x2="54" y2="30" stroke={stroke} strokeWidth="2.5" strokeLinecap="round" />

          <path d="M 24 44 L 28 48 L 36 40" stroke={fill} strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <line x1="42" y1="44" x2="54" y2="44" stroke={stroke} strokeWidth="2.5" strokeLinecap="round" />

          <path d="M 24 58 L 28 62 L 36 54" stroke={fill} strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <line x1="42" y1="58" x2="54" y2="58" stroke={stroke} strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );

    case "icon-iso-cube":
      return (
        <svg viewBox="0 0 80 80" className="w-full h-full pointer-events-none select-none" style={{ opacity }}>
          <polygon points="40,12 68,26 40,40 12,26" fill={fill} stroke={stroke} strokeWidth="3.5" strokeLinejoin="round" />
          <polygon points="12,26 40,40 40,68 12,54" fill="#ffffff" stroke={stroke} strokeWidth="3.5" strokeLinejoin="round" />
          <polygon points="40,40 68,26 68,54 40,68" fill={fill} opacity="0.6" stroke={stroke} strokeWidth="3.5" strokeLinejoin="round" />
        </svg>
      );

    case "icon-calculator":
      return (
        <svg viewBox="0 0 80 80" className="w-full h-full pointer-events-none select-none" style={{ opacity }}>
          <rect x="18" y="14" width="44" height="54" rx="6" fill="#ffffff" stroke={stroke} strokeWidth="3.5" />
          <rect x="24" y="20" width="32" height="12" rx="2" fill={fill} stroke={stroke} strokeWidth="2" />
          {/* Keypad Buttons */}
          <circle cx="28" cy="40" r="2.5" fill={stroke} />
          <circle cx="40" cy="40" r="2.5" fill={stroke} />
          <circle cx="52" cy="40" r="2.5" fill={stroke} />

          <circle cx="28" cy="49" r="2.5" fill={stroke} />
          <circle cx="40" cy="49" r="2.5" fill={stroke} />
          <circle cx="52" cy="49" r="2.5" fill={stroke} />

          <circle cx="28" cy="58" r="2.5" fill={stroke} />
          <circle cx="40" cy="58" r="2.5" fill={stroke} />
          <circle cx="52" cy="58" r="2.5" fill={fill} />
        </svg>
      );

    case "icon-cursor-click":
      return (
        <svg viewBox="0 0 80 80" className="w-full h-full pointer-events-none select-none" style={{ opacity }}>
          {/* Pulse Waves */}
          <path d="M 28 20 A 16 16 0 0 1 48 20" fill="none" stroke={fill} strokeWidth="2.5" strokeLinecap="round" opacity="0.7" />
          <path d="M 22 14 A 24 24 0 0 1 54 14" fill="none" stroke={fill} strokeWidth="2.5" strokeLinecap="round" opacity="0.4" />
          {/* Pointer Arrow */}
          <polygon points="36,24 58,46 48,48 54,64 46,67 40,51 30,58" fill={fill} stroke={stroke} strokeWidth="3.5" strokeLinejoin="round" />
        </svg>
      );

    case "icon-location-pin":
      return (
        <svg viewBox="0 0 80 80" className="w-full h-full pointer-events-none select-none" style={{ opacity }}>
          <path
            d="M 40 14 C 26 14 16 24 16 38 C 16 52 40 70 40 70 C 40 70 64 52 64 38 C 64 24 54 14 40 14 Z"
            fill="#ffffff"
            stroke={stroke}
            strokeWidth="3.5"
            strokeLinejoin="round"
          />
          <circle cx="40" cy="36" r="10" fill={fill} stroke={stroke} strokeWidth="2.5" />
        </svg>
      );

    case "icon-globe-grid":
      return (
        <svg viewBox="0 0 80 80" className="w-full h-full pointer-events-none select-none" style={{ opacity }}>
          <circle cx="40" cy="40" r="26" fill={fill} stroke={stroke} strokeWidth="3.5" />
          <ellipse cx="40" cy="40" rx="14" ry="26" fill="none" stroke="#ffffff" strokeWidth="2" />
          <line x1="14" y1="40" x2="66" y2="40" stroke="#ffffff" strokeWidth="2" />
          <line x1="18" y1="26" x2="62" y2="26" stroke="#ffffff" strokeWidth="1.5" strokeDasharray="2,2" />
          <line x1="18" y1="54" x2="62" y2="54" stroke="#ffffff" strokeWidth="1.5" strokeDasharray="2,2" />
        </svg>
      );

    case "icon-network-nodes":
      return (
        <svg viewBox="0 0 80 80" className="w-full h-full pointer-events-none select-none" style={{ opacity }}>
          <line x1="24" y1="40" x2="56" y2="24" stroke={stroke} strokeWidth="3" />
          <line x1="24" y1="40" x2="56" y2="56" stroke={stroke} strokeWidth="3" />
          <circle cx="24" cy="40" r="10" fill={fill} stroke={stroke} strokeWidth="3" />
          <circle cx="56" cy="24" r="8" fill="#ffffff" stroke={stroke} strokeWidth="3" />
          <circle cx="56" cy="56" r="8" fill="#ffffff" stroke={stroke} strokeWidth="3" />
        </svg>
      );

    case "icon-mail-fast":
      return (
        <svg viewBox="0 0 80 80" className="w-full h-full pointer-events-none select-none" style={{ opacity }}>
          <line x1="8" y1="36" x2="18" y2="36" stroke={stroke} strokeWidth="3" strokeLinecap="round" />
          <line x1="10" y1="46" x2="20" y2="46" stroke={stroke} strokeWidth="3" strokeLinecap="round" />
          <rect x="22" y="24" width="48" height="34" rx="4" fill="#ffffff" stroke={stroke} strokeWidth="3.5" />
          <path d="M 22 28 L 46 44 L 70 28" fill={fill} stroke={stroke} strokeWidth="3" strokeLinejoin="round" />
        </svg>
      );

    case "icon-analytics-chart":
      return (
        <svg viewBox="0 0 80 80" className="w-full h-full pointer-events-none select-none" style={{ opacity }}>
          <rect x="12" y="16" width="56" height="48" rx="6" fill="#ffffff" stroke={stroke} strokeWidth="3.5" />
          <line x1="12" y1="28" x2="68" y2="28" stroke={stroke} strokeWidth="2" />
          <circle cx="20" cy="22" r="2" fill={stroke} />
          <circle cx="27" cy="22" r="2" fill={stroke} />
          {/* Chart Bars */}
          <rect x="22" y="44" width="7" height="14" rx="1.5" fill={fill} />
          <rect x="34" y="38" width="7" height="20" rx="1.5" fill={fill} />
          <rect x="46" y="32" width="7" height="26" rx="1.5" fill={fill} />
          {/* Growth Trend Arrow */}
          <path d="M 20 42 L 36 34 L 54 26" fill="none" stroke={stroke} strokeWidth="2.5" strokeLinecap="round" />
          <polyline points="50,26 55,26 55,31" stroke={stroke} strokeWidth="2.5" fill="none" strokeLinecap="round" />
        </svg>
      );

    case "icon-file-audio":
      return (
        <svg viewBox="0 0 80 80" className="w-full h-full pointer-events-none select-none" style={{ opacity }}>
          {/* Sheet with Folded Corner */}
          <path d="M 20 16 L 46 16 L 60 30 L 60 64 L 20 64 Z" fill="#ffffff" stroke={stroke} strokeWidth="3.5" strokeLinejoin="round" />
          <path d="M 46 16 L 46 30 L 60 30" fill={fill} stroke={stroke} strokeWidth="2.5" strokeLinejoin="round" />
          {/* Format Badge Pill */}
          <rect x="26" y="24" width="18" height="8" rx="2" fill={fill} />
          <text x="35" y="30" fontSize="5.5" fontWeight="bold" fontFamily="sans-serif" fill="#ffffff" textAnchor="middle">
            .WAV
          </text>
          {/* Musical Note */}
          <path d="M 36 54 C 33 54 30 51 32 47 C 34 44 38 45 38 48 L 38 40 L 48 37 L 48 45" stroke={stroke} strokeWidth="2.5" fill="none" strokeLinecap="round" />
          <circle cx="34" cy="51" r="3" fill={stroke} />
        </svg>
      );

    case "icon-file-image":
      return (
        <svg viewBox="0 0 80 80" className="w-full h-full pointer-events-none select-none" style={{ opacity }}>
          <path d="M 20 16 L 46 16 L 60 30 L 60 64 L 20 64 Z" fill="#ffffff" stroke={stroke} strokeWidth="3.5" strokeLinejoin="round" />
          <path d="M 46 16 L 46 30 L 60 30" fill={fill} stroke={stroke} strokeWidth="2.5" strokeLinejoin="round" />
          <rect x="26" y="24" width="18" height="8" rx="2" fill={fill} />
          <text x="35" y="30" fontSize="5.5" fontWeight="bold" fontFamily="sans-serif" fill="#ffffff" textAnchor="middle">
            .JPG
          </text>
          {/* Sun & Mountain */}
          <circle cx="32" cy="42" r="3.5" fill={fill} />
          <polygon points="26,56 36,46 44,53 54,42 58,56" fill={fill} opacity="0.6" stroke={stroke} strokeWidth="2" strokeLinejoin="round" />
        </svg>
      );

    case "icon-file-doc":
      return (
        <svg viewBox="0 0 80 80" className="w-full h-full pointer-events-none select-none" style={{ opacity }}>
          <path d="M 20 16 L 46 16 L 60 30 L 60 64 L 20 64 Z" fill="#ffffff" stroke={stroke} strokeWidth="3.5" strokeLinejoin="round" />
          <path d="M 46 16 L 46 30 L 60 30" fill={fill} stroke={stroke} strokeWidth="2.5" strokeLinejoin="round" />
          <rect x="26" y="24" width="18" height="8" rx="2" fill={fill} />
          <text x="35" y="30" fontSize="5.5" fontWeight="bold" fontFamily="sans-serif" fill="#ffffff" textAnchor="middle">
            .PDF
          </text>
          <line x1="28" y1="40" x2="52" y2="40" stroke={stroke} strokeWidth="2.5" strokeLinecap="round" />
          <line x1="28" y1="47" x2="48" y2="47" stroke={stroke} strokeWidth="2.5" strokeLinecap="round" />
          <line x1="28" y1="54" x2="42" y2="54" stroke={stroke} strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );

    case "icon-file-sheet":
      return (
        <svg viewBox="0 0 80 80" className="w-full h-full pointer-events-none select-none" style={{ opacity }}>
          <path d="M 20 16 L 46 16 L 60 30 L 60 64 L 20 64 Z" fill="#ffffff" stroke={stroke} strokeWidth="3.5" strokeLinejoin="round" />
          <path d="M 46 16 L 46 30 L 60 30" fill={fill} stroke={stroke} strokeWidth="2.5" strokeLinejoin="round" />
          <rect x="26" y="24" width="18" height="8" rx="2" fill={fill} />
          <text x="35" y="30" fontSize="5.5" fontWeight="bold" fontFamily="sans-serif" fill="#ffffff" textAnchor="middle">
            .XLS
          </text>
          {/* Grid */}
          <rect x="28" y="38" width="24" height="18" fill="none" stroke={stroke} strokeWidth="2" />
          <line x1="40" y1="38" x2="40" y2="56" stroke={stroke} strokeWidth="2" />
          <line x1="28" y1="47" x2="52" y2="47" stroke={stroke} strokeWidth="2" />
        </svg>
      );

    case "icon-file-video":
      return (
        <svg viewBox="0 0 80 80" className="w-full h-full pointer-events-none select-none" style={{ opacity }}>
          <path d="M 20 16 L 46 16 L 60 30 L 60 64 L 20 64 Z" fill="#ffffff" stroke={stroke} strokeWidth="3.5" strokeLinejoin="round" />
          <path d="M 46 16 L 46 30 L 60 30" fill={fill} stroke={stroke} strokeWidth="2.5" strokeLinejoin="round" />
          <rect x="26" y="24" width="18" height="8" rx="2" fill={fill} />
          <text x="35" y="30" fontSize="5.5" fontWeight="bold" fontFamily="sans-serif" fill="#ffffff" textAnchor="middle">
            .MP4
          </text>
          <polygon points="36,40 48,47 36,54" fill={fill} stroke={stroke} strokeWidth="2" strokeLinejoin="round" />
        </svg>
      );

    case "icon-folder-media":
      return (
        <svg viewBox="0 0 80 80" className="w-full h-full pointer-events-none select-none" style={{ opacity }}>
          <path d="M 14 26 L 32 26 L 38 32 L 66 32 C 68 32 70 34 70 36 L 70 60 C 70 62 68 64 66 64 L 14 64 C 12 64 10 62 10 60 L 10 30 C 10 28 12 26 14 26 Z" fill="#ffffff" stroke={stroke} strokeWidth="3.5" strokeLinejoin="round" />
          <path d="M 10 36 L 70 36 L 66 64 L 10 64 Z" fill={fill} stroke={stroke} strokeWidth="3" strokeLinejoin="round" />
        </svg>
      );

    case "icon-camera-lens":
      return (
        <svg viewBox="0 0 80 80" className="w-full h-full pointer-events-none select-none" style={{ opacity }}>
          <path d="M 14 30 L 26 30 L 30 22 L 50 22 L 54 30 L 66 30 C 68 30 70 32 70 34 L 70 62 C 70 64 68 66 66 66 L 14 66 C 12 66 10 64 10 62 L 10 34 C 10 32 12 30 14 30 Z" fill="#ffffff" stroke={stroke} strokeWidth="3.5" strokeLinejoin="round" />
          <circle cx="40" cy="46" r="14" fill={fill} stroke={stroke} strokeWidth="3" />
          <circle cx="40" cy="46" r="7" fill="#ffffff" />
          <circle cx="58" cy="38" r="2.5" fill={stroke} />
        </svg>
      );

    case "icon-recycle-bin":
      return (
        <svg viewBox="0 0 80 80" className="w-full h-full pointer-events-none select-none" style={{ opacity }}>
          <rect x="22" y="22" width="36" height="8" rx="2" fill={fill} stroke={stroke} strokeWidth="3" />
          <path d="M 34 22 L 34 16 L 46 16 L 46 22" fill="none" stroke={stroke} strokeWidth="3" strokeLinecap="round" />
          <path d="M 26 30 L 30 64 C 30 66 32 68 34 68 L 46 68 C 48 68 50 66 50 64 L 54 30 Z" fill="#ffffff" stroke={stroke} strokeWidth="3.5" strokeLinejoin="round" />
          <line x1="34" y1="36" x2="35" y2="60" stroke={stroke} strokeWidth="2.5" strokeLinecap="round" />
          <line x1="40" y1="36" x2="40" y2="60" stroke={stroke} strokeWidth="2.5" strokeLinecap="round" />
          <line x1="46" y1="36" x2="45" y2="60" stroke={stroke} strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );

    case "icon-sync-refresh":
      return (
        <svg viewBox="0 0 80 80" className="w-full h-full pointer-events-none select-none" style={{ opacity }}>
          <path d="M 64 36 A 24 24 0 0 0 20 28 L 14 22" fill="none" stroke={stroke} strokeWidth="4" strokeLinecap="round" />
          <polygon points="12,32 24,32 20,20" fill={fill} stroke={stroke} strokeWidth="2" />

          <path d="M 16 44 A 24 24 0 0 0 60 52 L 66 58" fill="none" stroke={stroke} strokeWidth="4" strokeLinecap="round" />
          <polygon points="68,48 56,48 60,60" fill={fill} stroke={stroke} strokeWidth="2" />
        </svg>
      );

    case "image-sticker": {
      const src = item.src || options.src;
      return (
        <div className="w-full h-full flex items-center justify-center select-none overflow-hidden" style={{ opacity }}>
          {src ? (
            <img
              src={src}
              alt={item.name || "Festival Sticker"}
              className="w-full h-full object-contain pointer-events-none drop-shadow-md transition-transform"
              draggable={false}
            />
          ) : (
            <div className="w-full h-full rounded-2xl bg-white/90 border border-slate-300 flex items-center justify-center p-2 text-slate-500 shadow-sm text-xs font-bold">
              Sticker
            </div>
          )}
        </div>
      );
    }

    case "sticker-iceman":
      return (
        <svg viewBox="0 0 120 130" className="w-full h-full pointer-events-none drop-shadow-xl select-none" style={{ opacity }}>
          <defs>
            <radialGradient id="snowGlow" cx="35%" cy="35%" r="65%">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="70%" stopColor="#e0f2fe" />
              <stop offset="100%" stopColor="#bae6fd" />
            </radialGradient>
          </defs>
          {/* Ground snow shadow */}
          <ellipse cx="60" cy="122" rx="42" ry="8" fill="#bae6fd" opacity="0.6" />
          {/* Bottom Snow Ball */}
          <circle cx="60" cy="94" r="30" fill="url(#snowGlow)" stroke="#7dd3fc" strokeWidth="2.5" />
          {/* Middle Snow Ball */}
          <circle cx="60" cy="58" r="22" fill="url(#snowGlow)" stroke="#7dd3fc" strokeWidth="2.5" />
          {/* Head Snow Ball */}
          <circle cx="60" cy="28" r="16" fill="url(#snowGlow)" stroke="#7dd3fc" strokeWidth="2.5" />
          {/* Twig Branch Arms */}
          <path d="M 39 58 L 12 48 M 18 51 L 10 40 M 16 50 L 8 54" stroke="#78350f" strokeWidth="3" strokeLinecap="round" />
          <path d="M 81 58 L 108 48 M 102 51 L 110 40 M 104 50 L 112 54" stroke="#78350f" strokeWidth="3" strokeLinecap="round" />
          {/* Cozy Red Mittens */}
          <ellipse cx="10" cy="46" rx="6" ry="5" fill="#dc2626" stroke="#991b1b" strokeWidth="1.5" />
          <ellipse cx="110" cy="46" rx="6" ry="5" fill="#dc2626" stroke="#991b1b" strokeWidth="1.5" />
          {/* Top Hat */}
          <ellipse cx="60" cy="16" rx="20" ry="4" fill="#0f172a" />
          <rect x="47" y="1" width="26" height="15" rx="2" fill="#1e293b" />
          <rect x="47" y="12" width="26" height="4" fill="#dc2626" />
          <circle cx="60" cy="14" r="2" fill="#16a34a" />
          {/* Coal Eyes */}
          <circle cx="54" cy="25" r="2.2" fill="#0f172a" />
          <circle cx="66" cy="25" r="2.2" fill="#0f172a" />
          {/* Carrot Nose */}
          <polygon points="60,28 76,32 60,34" fill="#ea580c" stroke="#c2410c" strokeWidth="1" strokeLinejoin="round" />
          {/* Coal Smile */}
          <circle cx="53" cy="36" r="1.3" fill="#0f172a" />
          <circle cx="57" cy="38" r="1.3" fill="#0f172a" />
          <circle cx="63" cy="38" r="1.3" fill="#0f172a" />
          <circle cx="67" cy="36" r="1.3" fill="#0f172a" />
          {/* Red & Green Striped Scarf */}
          <path d="M 45 42 Q 60 48 75 42 Q 77 48 60 50 Q 43 48 45 42 Z" fill="#dc2626" stroke="#b91c1c" strokeWidth="1.5" />
          <path d="M 66 45 L 74 72 L 64 74 L 59 47 Z" fill="#16a34a" stroke="#15803d" strokeWidth="1.5" />
          <line x1="65" y1="74" x2="65" y2="79" stroke="#dc2626" strokeWidth="2" strokeLinecap="round" />
          <line x1="69" y1="73" x2="69" y2="78" stroke="#16a34a" strokeWidth="2" strokeLinecap="round" />
          <line x1="73" y1="72" x2="73" y2="77" stroke="#dc2626" strokeWidth="2" strokeLinecap="round" />
          {/* Coal Buttons */}
          <circle cx="60" cy="62" r="2.5" fill="#0f172a" />
          <circle cx="60" cy="72" r="2.5" fill="#0f172a" />
          <circle cx="60" cy="88" r="2.8" fill="#0f172a" />
          <circle cx="60" cy="100" r="2.8" fill="#0f172a" />
          {/* Ice Sparkles */}
          <path d="M 80 84 Q 84 84 84 80 Q 84 84 88 84 Q 84 84 84 88 Q 84 84 80 84 Z" fill="#38bdf8" />
          <path d="M 36 98 Q 39 98 39 95 Q 39 98 42 98 Q 39 98 39 101 Q 39 98 36 98 Z" fill="#38bdf8" />
        </svg>
      );

    case "sticker-snowfall":
      return (
        <svg viewBox="0 0 120 120" className="w-full h-full pointer-events-none drop-shadow-xl select-none" style={{ opacity }}>
          <defs>
            <linearGradient id="snowBadgeBg" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#0284c7" />
              <stop offset="50%" stopColor="#0369a1" />
              <stop offset="100%" stopColor="#075985" />
            </linearGradient>
          </defs>
          {/* Frosted Circular Badge Backing */}
          <circle cx="60" cy="60" r="54" fill="url(#snowBadgeBg)" stroke="#e0f2fe" strokeWidth="4" strokeDasharray="6,3" />
          <circle cx="60" cy="60" r="48" fill="rgba(255,255,255,0.12)" />
          {/* Main Central Crystalline Snowflake */}
          <g transform="translate(60, 56)" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round">
            <line x1="0" y1="-36" x2="0" y2="36" />
            <line x1="-31.2" y1="-18" x2="31.2" y2="18" />
            <line x1="-31.2" y1="18" x2="31.2" y2="-18" />
            <path d="M0,-24 L-8,-30 M0,-24 L8,-30" />
            <path d="M0,-14 L-6,-18 M0,-14 L6,-18" />
            <path d="M0,24 L-8,30 M0,24 L8,30" />
            <path d="M0,14 L-6,18 M0,14 L6,18" />
            <path d="M-20.8,-12 L-28,-10 M-20.8,-12 L-24,-18" />
            <path d="M20.8,12 L28,10 M20.8,12 L24,18" />
            <path d="M-20.8,12 L-28,10 M-20.8,12 L-24,18" />
            <path d="M20.8,-12 L28,-10 M20.8,-12 L24,-18" />
            <polygon points="0,-8 8,0 0,8 -8,0" fill="#38bdf8" stroke="#ffffff" strokeWidth="1.5" />
            <circle cx="0" cy="0" r="3" fill="#ffffff" />
          </g>
          {/* Floating Accompanying Snowflakes */}
          <g fill="#e0f2fe">
            <circle cx="26" cy="28" r="3" />
            <circle cx="94" cy="30" r="2.5" />
            <circle cx="22" cy="85" r="2.5" />
            <circle cx="98" cy="80" r="3" />
            <circle cx="60" cy="18" r="2" />
          </g>
          {/* Bottom Ribbon */}
          <path d="M 22 96 L 98 96 L 90 110 L 30 110 Z" fill="#dc2626" stroke="#ffffff" strokeWidth="1.5" />
          <text x="60" y="106.5" fill="#ffffff" fontSize="8" fontWeight="bold" fontFamily="sans-serif" textAnchor="middle" letterSpacing="1">
            ❄ SNOWFALL ❄
          </text>
        </svg>
      );

    case "sticker-diwali-crackers":
      return (
        <svg viewBox="0 0 120 130" className="w-full h-full pointer-events-none drop-shadow-xl select-none" style={{ opacity }}>
          <defs>
            <radialGradient id="sparkGold" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="40%" stopColor="#fef08a" />
              <stop offset="80%" stopColor="#f59e0b" />
              <stop offset="100%" stopColor="transparent" />
            </radialGradient>
            <linearGradient id="rocketBody" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#ef4444" />
              <stop offset="50%" stopColor="#dc2626" />
              <stop offset="100%" stopColor="#991b1b" />
            </linearGradient>
            <linearGradient id="anarCone" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#fbbf24" />
              <stop offset="50%" stopColor="#f59e0b" />
              <stop offset="100%" stopColor="#d97706" />
            </linearGradient>
          </defs>
          {/* Background festive circular sticker badge */}
          <circle cx="60" cy="65" r="54" fill="#78101a" stroke="#fbbf24" strokeWidth="3" />
          <circle cx="60" cy="65" r="49" fill="none" stroke="#fef08a" strokeWidth="1" strokeDasharray="3,3" />

          {/* 1. Sparkler Anar Cone */}
          <polygon points="60,62 42,104 78,104" fill="url(#anarCone)" stroke="#78350f" strokeWidth="1.5" />
          <rect x="40" y="100" width="40" height="7" rx="2" fill="#b45309" />
          {/* Anar Spark Fountain */}
          <circle cx="60" cy="56" r="18" fill="url(#sparkGold)" opacity="0.6" />
          <path d="M 60 62 Q 50 36 38 28 M 60 62 Q 56 30 52 20 M 60 62 Q 60 26 60 14 M 60 62 Q 64 30 68 20 M 60 62 Q 70 36 82 28" stroke="#fef08a" strokeWidth="2" strokeLinecap="round" />
          <circle cx="38" cy="28" r="2.5" fill="#ffffff" />
          <circle cx="52" cy="20" r="2.5" fill="#ffffff" />
          <circle cx="60" cy="14" r="3" fill="#ffffff" />
          <circle cx="68" cy="20" r="2.5" fill="#ffffff" />
          <circle cx="82" cy="28" r="2.5" fill="#ffffff" />

          {/* 2. Red & Gold Firecracker Ladi on Left */}
          <g transform="translate(14, 30) rotate(-12)">
            <line x1="12" y1="0" x2="12" y2="70" stroke="#fbbf24" strokeWidth="2" strokeDasharray="2,3" />
            <rect x="2" y="8" width="12" height="6" rx="1.5" fill="#dc2626" stroke="#991b1b" strokeWidth="0.8" />
            <rect x="10" y="18" width="12" height="6" rx="1.5" fill="#dc2626" stroke="#991b1b" strokeWidth="0.8" />
            <rect x="2" y="28" width="12" height="6" rx="1.5" fill="#dc2626" stroke="#991b1b" strokeWidth="0.8" />
            <rect x="10" y="38" width="12" height="6" rx="1.5" fill="#dc2626" stroke="#991b1b" strokeWidth="0.8" />
            <rect x="2" y="48" width="12" height="6" rx="1.5" fill="#dc2626" stroke="#991b1b" strokeWidth="0.8" />
            <rect x="10" y="58" width="12" height="6" rx="1.5" fill="#dc2626" stroke="#991b1b" strokeWidth="0.8" />
          </g>

          {/* 3. Sky Rocket on Right */}
          <g transform="translate(86, 32) rotate(15)">
            <line x1="8" y1="20" x2="8" y2="76" stroke="#78350f" strokeWidth="2.5" strokeLinecap="round" />
            <rect x="2" y="10" width="12" height="28" rx="2" fill="url(#rocketBody)" stroke="#fef08a" strokeWidth="1" />
            <polygon points="8,0 1,10 15,10" fill="#f59e0b" stroke="#fef08a" strokeWidth="1" />
            <path d="M 8 38 Q 6 46 9 52" stroke="#fef08a" strokeWidth="1.5" fill="none" />
            <circle cx="9" cy="52" r="2" fill="#ef4444" />
          </g>

          {/* Bottom Banner */}
          <rect x="18" y="104" width="84" height="18" rx="4" fill="#f59e0b" stroke="#ffffff" strokeWidth="1.5" />
          <text x="60" y="116.5" fill="#78101a" fontSize="8" fontWeight="900" fontFamily="sans-serif" textAnchor="middle" letterSpacing="1">
            💥 DIWALI CRACKERS 💥
          </text>
        </svg>
      );

    case "sticker-eid-moon":
    case "sticker-moon":
      return (
        <svg viewBox="0 0 120 130" className="w-full h-full pointer-events-none drop-shadow-xl select-none" style={{ opacity }}>
          <defs>
            <radialGradient id="eidSkyGlow" cx="50%" cy="45%" r="60%">
              <stop offset="0%" stopColor="#065f46" />
              <stop offset="65%" stopColor="#022c22" />
              <stop offset="100%" stopColor="#011913" />
            </radialGradient>
            <linearGradient id="eidGoldMoon" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="25%" stopColor="#fef08a" />
              <stop offset="60%" stopColor="#f59e0b" />
              <stop offset="100%" stopColor="#b45309" />
            </linearGradient>
            <linearGradient id="eidLanternBody" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#d97706" />
              <stop offset="30%" stopColor="#fbbf24" />
              <stop offset="70%" stopColor="#fef08a" />
              <stop offset="100%" stopColor="#b45309" />
            </linearGradient>
            <radialGradient id="fanousGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="50%" stopColor="#fde047" />
              <stop offset="100%" stopColor="transparent" />
            </radialGradient>
          </defs>

          {/* Outer Badge Ring & Background */}
          <circle cx="60" cy="65" r="54" fill="url(#eidSkyGlow)" stroke="#f59e0b" strokeWidth="3" />
          <circle cx="60" cy="65" r="49" fill="none" stroke="#fef08a" strokeWidth="1" strokeDasharray="3,3" opacity="0.8" />

          {/* Twinkling Night Stars */}
          <g fill="#fef08a">
            <circle cx="28" cy="36" r="1.5" />
            <circle cx="34" cy="52" r="1.2" />
            <circle cx="22" cy="70" r="1.5" />
            <circle cx="48" cy="24" r="1.8" />
            <circle cx="92" cy="32" r="1.5" />
            <circle cx="98" cy="58" r="1.3" />
          </g>
          {/* 4-point sparkle stars */}
          <path d="M 32 30 Q 32 34 36 34 Q 32 34 32 38 Q 32 34 28 34 Q 32 34 32 30" fill="#ffffff" />
          <path d="M 94 44 Q 94 47 97 47 Q 94 47 94 50 Q 94 47 91 47 Q 94 47 94 44" fill="#ffffff" />

          {/* Majestic Golden Crescent Moon */}
          <path
            d="M 68 20 C 44 24 30 46 34 72 C 38 90 54 100 72 98 C 50 94 42 76 44 58 C 46 40 56 26 76 22 C 73 21 70 20 68 20 Z"
            fill="url(#eidGoldMoon)"
            filter="drop-shadow(0 2px 4px rgba(0,0,0,0.4))"
          />

          {/* Hanging Lantern (Fanous) from Upper Tip */}
          <line x1="72" y1="21" x2="72" y2="40" stroke="#fbbf24" strokeWidth="1.5" strokeDasharray="2,2" />
          <circle cx="72" cy="40" r="2" fill="#fbbf24" />

          {/* Lantern Top Cap */}
          <polygon points="72,41 66,46 78,46" fill="#b45309" stroke="#fef08a" strokeWidth="0.8" />
          {/* Lantern Glow */}
          <circle cx="72" cy="53" r="10" fill="url(#fanousGlow)" opacity="0.75" />
          {/* Lantern Glass Body */}
          <polygon points="66,46 78,46 81,59 63,59" fill="url(#eidLanternBody)" stroke="#78350f" strokeWidth="1" />
          <rect x="68" y="48" width="8" height="9" rx="1.5" fill="#ffffff" opacity="0.9" />
          <line x1="72" y1="46" x2="72" y2="59" stroke="#b45309" strokeWidth="1" />
          {/* Lantern Base & Tassel */}
          <polygon points="63,59 81,59 75,64 69,64" fill="#b45309" />
          <line x1="72" y1="64" x2="72" y2="70" stroke="#f59e0b" strokeWidth="1.5" />
          <circle cx="72" cy="70" r="1.8" fill="#fef08a" />

          {/* 8-Point Islamic Star beside the Moon */}
          <g transform="translate(86, 68) scale(0.9)">
            <polygon points="0,-10 7,-7 10,0 7,7 0,10 -7,7 -10,0 -7,-7" fill="#f59e0b" stroke="#fef08a" strokeWidth="1" />
            <circle cx="0" cy="0" r="3" fill="#ffffff" />
          </g>

          {/* Bottom Banner Ribbon */}
          <rect x="16" y="104" width="88" height="18" rx="4" fill="#f59e0b" stroke="#ffffff" strokeWidth="1.5" />
          <text x="60" y="116.5" fill="#022c22" fontSize="8" fontWeight="900" fontFamily="sans-serif" textAnchor="middle" letterSpacing="1">
            🌙 EID MUBARAK 🌙
          </text>
        </svg>
      );

    case "sticker-eid-mosque":
    case "sticker-mosque":
      return (
        <svg viewBox="0 0 120 130" className="w-full h-full pointer-events-none drop-shadow-xl select-none" style={{ opacity }}>
          <defs>
            <radialGradient id="mosqueSky" cx="50%" cy="40%" r="65%">
              <stop offset="0%" stopColor="#047857" />
              <stop offset="60%" stopColor="#022c22" />
              <stop offset="100%" stopColor="#011913" />
            </radialGradient>
            <linearGradient id="mosqueGold" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="30%" stopColor="#fef08a" />
              <stop offset="70%" stopColor="#f59e0b" />
              <stop offset="100%" stopColor="#b45309" />
            </linearGradient>
            <linearGradient id="domeFill" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#10b981" />
              <stop offset="50%" stopColor="#059669" />
              <stop offset="100%" stopColor="#047857" />
            </linearGradient>
          </defs>

          {/* Outer Badge Ring & Background */}
          <circle cx="60" cy="65" r="54" fill="url(#mosqueSky)" stroke="#f59e0b" strokeWidth="3" />
          <circle cx="60" cy="65" r="49" fill="none" stroke="#fef08a" strokeWidth="1" strokeDasharray="3,3" opacity="0.8" />

          {/* Background Crescent & Sky Stars */}
          <g fill="#fef08a">
            <circle cx="28" cy="30" r="1.5" />
            <circle cx="92" cy="30" r="1.5" />
            <circle cx="34" cy="46" r="1.2" />
            <circle cx="86" cy="46" r="1.2" />
          </g>
          {/* Mini Crescent in Night Sky */}
          <path d="M 62 18 C 57 20 54 25 56 30 C 59 27 58 22 64 21 Z" fill="#fef08a" />

          {/* Left Minaret */}
          <g transform="translate(23, 36)">
            {/* Minaret Crescent Finial */}
            <circle cx="6" cy="0" r="1.8" fill="#fef08a" />
            <polygon points="6,2 3,12 9,12" fill="url(#mosqueGold)" />
            {/* Balcony */}
            <rect x="1" y="12" width="10" height="4" rx="1" fill="#f59e0b" />
            {/* Tower Shaft */}
            <rect x="2" y="16" width="8" height="48" fill="#065f46" stroke="#f59e0b" strokeWidth="0.8" />
            {/* Arched Window */}
            <path d="M 4 28 C 4 25 8 25 8 28 L 8 36 L 4 36 Z" fill="#fef08a" />
            <path d="M 4 44 C 4 41 8 41 8 44 L 8 52 L 4 52 Z" fill="#fef08a" />
          </g>

          {/* Right Minaret */}
          <g transform="translate(85, 36)">
            {/* Minaret Crescent Finial */}
            <circle cx="6" cy="0" r="1.8" fill="#fef08a" />
            <polygon points="6,2 3,12 9,12" fill="url(#mosqueGold)" />
            {/* Balcony */}
            <rect x="1" y="12" width="10" height="4" rx="1" fill="#f59e0b" />
            {/* Tower Shaft */}
            <rect x="2" y="16" width="8" height="48" fill="#065f46" stroke="#f59e0b" strokeWidth="0.8" />
            {/* Arched Window */}
            <path d="M 4 28 C 4 25 8 25 8 28 L 8 36 L 4 36 Z" fill="#fef08a" />
            <path d="M 4 44 C 4 41 8 41 8 44 L 8 52 L 4 52 Z" fill="#fef08a" />
          </g>

          {/* Center Main Mosque Dome */}
          {/* Spire & Crescent Finial */}
          <line x1="60" y1="28" x2="60" y2="35" stroke="#fef08a" strokeWidth="1.5" />
          <path d="M 61 24 C 58 25 56 28 57 31 C 59 29 58 26 62 25 Z" fill="#fef08a" />
          <circle cx="60" cy="28" r="1.5" fill="#ffffff" />
          {/* Onion Dome Outline & Fill */}
          <path
            d="M 60 35 C 54 44 41 49 41 68 L 79 68 C 79 49 66 44 60 35 Z"
            fill="url(#domeFill)"
            stroke="#f59e0b"
            strokeWidth="1.5"
          />
          {/* Dome Gold Chevron Ribs */}
          <path d="M 60 36 Q 52 50 45 68" stroke="#fef08a" strokeWidth="1" fill="none" opacity="0.8" />
          <path d="M 60 36 Q 68 50 75 68" stroke="#fef08a" strokeWidth="1" fill="none" opacity="0.8" />

          {/* Mosque Main Facade / Building Base */}
          <rect x="33" y="68" width="54" height="34" fill="#064e3b" stroke="#f59e0b" strokeWidth="1.2" />
          {/* Decorative Arch Cornice */}
          <rect x="31" y="67" width="58" height="4" fill="#f59e0b" />

          {/* Grand Illuminated Central Horseshoe Arch Portal */}
          <path
            d="M 52 102 L 52 82 C 52 72 68 72 68 82 L 68 102 Z"
            fill="#fef08a"
            stroke="#f59e0b"
            strokeWidth="1.5"
          />
          {/* Inner Door Shade */}
          <path d="M 55 102 L 55 84 C 55 77 65 77 65 84 L 65 102 Z" fill="#022c22" />
          {/* Glowing Arch Lamp */}
          <circle cx="60" cy="82" r="2.5" fill="#fef08a" />

          {/* Flanking Arched Windows on Facade */}
          <path d="M 37 94 L 37 81 C 37 77 44 77 44 81 L 44 94 Z" fill="#fef08a" stroke="#f59e0b" strokeWidth="0.8" />
          <path d="M 76 94 L 76 81 C 76 77 83 77 83 81 L 83 94 Z" fill="#fef08a" stroke="#f59e0b" strokeWidth="0.8" />

          {/* Foundation Stepped Base */}
          <rect x="20" y="100" width="80" height="4" rx="1" fill="#f59e0b" />

          {/* Bottom Ribbon Banner */}
          <rect x="16" y="104" width="88" height="18" rx="4" fill="#f59e0b" stroke="#ffffff" strokeWidth="1.5" />
          <text x="60" y="116.5" fill="#022c22" fontSize="8" fontWeight="900" fontFamily="sans-serif" textAnchor="middle" letterSpacing="1">
            🕌 EID MUBARAK 🕌
          </text>
        </svg>
      );

    case "logo-sticker": {
      const src = item.logoSrc || item.src || options.logoSrc;
      return (
        <div className="w-full h-full flex items-center justify-center select-none overflow-hidden" style={{ opacity }}>
          {src ? (
            <img
              src={src}
              alt={item.name || "Brand Logo"}
              className="w-full h-full object-contain pointer-events-none drop-shadow-md transition-transform"
              draggable={false}
            />
          ) : (
            <div className="w-full h-full rounded-2xl bg-white/90 border-2 border-dashed border-blue-300 flex flex-col items-center justify-center p-3 text-blue-500 shadow-sm">
              <span className="text-xs font-bold">🏷️ Brand Logo</span>
              <span className="text-[10px] text-slate-400 mt-0.5">Click to upload</span>
            </div>
          )}
        </div>
      );
    }

    default:
      if (item.src || options.src) {
        return (
          <div className="w-full h-full flex items-center justify-center select-none overflow-hidden" style={{ opacity }}>
            <img
              src={item.src || options.src}
              alt={item.name || "Sticker"}
              className="w-full h-full object-contain pointer-events-none drop-shadow-md transition-transform"
              draggable={false}
            />
          </div>
        );
      }
      return (
        <div className="w-full h-full flex items-center justify-center bg-slate-100 rounded-xl border border-slate-300 text-xs font-bold text-slate-700">
          ★
        </div>
      );
  }
}
