// Expanded Design Library Assets: Vector Stickers, Badges, Ribbons, Frames,
// Decorative Shapes, Price Tags, CTAs, Contact Elements, and Patterns.
// Fully compatible with Canva Canvas drag-and-drop & SVG export.

export const DESIGN_LIBRARY_CATEGORIES = [
  { id: "all", label: "All Elements", icon: "Sparkles" },
  { id: "badges", label: "Badges & Seals 🏷️", icon: "Award" },
  { id: "ribbons", label: "Ribbons & Banners 🎗️", icon: "Ribbon" },
  { id: "frames", label: "Frames & Borders 🖼️", icon: "Square" },
  { id: "price_tags", label: "Price & Discount 💰", icon: "Tag" },
  { id: "cta_buttons", label: "CTA Elements 🚀", icon: "ArrowRight" },
  { id: "stickers", label: "Industry Stickers 🎨", icon: "Sticker" },
  { id: "shapes", label: "Geometric & Shapes 📐", icon: "Circle" },
  { id: "contact", label: "Contact & Location 📍", icon: "Phone" },
];

export const EXPANDED_DESIGN_ASSETS = [
  // ── BADGES & SEALS ──────────────────────────────────────────────────────────
  {
    id: "badge-starburst-50",
    category: "badges",
    name: "50% Off Starburst",
    type: "vector-graphic",
    subType: "badge-starburst",
    width: 110,
    height: 110,
    fill: "#ef4444",
    accent: "#ffffff",
    text: "50%\nOFF",
    subText: "LIMITED",
    desc: "16-point bold retail promotional starburst"
  },
  {
    id: "badge-certified-gold",
    category: "badges",
    name: "Certified Gold Seal",
    type: "vector-graphic",
    subType: "badge-seal-gold",
    width: 120,
    height: 120,
    fill: "#d97706",
    accent: "#fef3c7",
    text: "CERTIFIED",
    subText: "100% AUTHENTIC",
    desc: "Embossed scalloped gold seal with twin stars"
  },
  {
    id: "badge-vip-black",
    category: "badges",
    name: "VIP Elite Pass",
    type: "vector-graphic",
    subType: "badge-vip",
    width: 115,
    height: 115,
    fill: "#09090b",
    accent: "#fbbf24",
    text: "VIP",
    subText: "ALL ACCESS",
    desc: "Black obsidian medallion with metallic gold rim"
  },
  {
    id: "badge-bestseller-crimson",
    category: "badges",
    name: "Bestseller Rosette",
    type: "vector-graphic",
    subType: "badge-rosette",
    width: 110,
    height: 130,
    fill: "#e11d48",
    accent: "#ffffff",
    text: "#1 BEST",
    subText: "SELLER",
    desc: "Championship rosette ribbon with hanging tails"
  },
  {
    id: "badge-verified-blue",
    category: "badges",
    name: "Verified Checkmark Badge",
    type: "vector-graphic",
    subType: "badge-verified",
    width: 95,
    height: 95,
    fill: "#0284c7",
    accent: "#ffffff",
    text: "VERIFIED",
    desc: "Official scalloped verification badge with checkmark"
  },
  {
    id: "badge-organic-green",
    category: "badges",
    name: "100% Organic Eco Seal",
    type: "vector-graphic",
    subType: "badge-organic",
    width: 110,
    height: 110,
    fill: "#059669",
    accent: "#d1fae5",
    text: "100% ORGANIC",
    subText: "NATURAL & PURE",
    desc: "Botanical leaf emblem in fresh emerald green"
  },
  {
    id: "badge-admissions-open",
    category: "badges",
    name: "Admissions Open Stamp",
    type: "vector-graphic",
    subType: "badge-admissions",
    width: 130,
    height: 65,
    fill: "#1e3a8a",
    accent: "#facc15",
    text: "ADMISSIONS OPEN",
    subText: "SESSION 2026-27",
    desc: "Collegiate pill stamp badge with gold border"
  },

  // ── RIBBONS & BANNERS ───────────────────────────────────────────────────────
  {
    id: "ribbon-corner-sale",
    category: "ribbons",
    name: "Corner Diagonal Ribbon",
    type: "vector-graphic",
    subType: "ribbon-corner",
    width: 130,
    height: 130,
    fill: "#ef4444",
    accent: "#ffffff",
    text: "SPECIAL OFFER",
    desc: "Diagonal corner ribbon banner for top artboard corner"
  },
  {
    id: "ribbon-grand-opening",
    category: "ribbons",
    name: "Grand Opening Ribbon Banner",
    type: "vector-graphic",
    subType: "ribbon-banner-swallow",
    width: 220,
    height: 48,
    fill: "#d97706",
    accent: "#ffffff",
    text: "✦ GRAND OPENING ✦",
    desc: "Folded swallowtail banner with 3D shadow folds"
  },
  {
    id: "ribbon-limited-edition",
    category: "ribbons",
    name: "Limited Edition Streamer",
    type: "vector-graphic",
    subType: "ribbon-streamer",
    width: 190,
    height: 42,
    fill: "#7c3aed",
    accent: "#ffffff",
    text: "LIMITED EDITION",
    desc: "Purple dual-point ribbon with drop shadow"
  },
  {
    id: "ribbon-exclusive-deal",
    category: "ribbons",
    name: "Exclusive Deal Ribbon",
    type: "vector-graphic",
    subType: "ribbon-exclusive",
    width: 200,
    height: 44,
    fill: "#0d9488",
    accent: "#ccfbf1",
    text: "EXCLUSIVE SAVINGS",
    desc: "Teal geometric ribbon banner with angled tips"
  },

  // ── FRAMES & BORDERS ────────────────────────────────────────────────────────
  {
    id: "frame-luxury-gold-double",
    category: "frames",
    name: "Luxury Gold Double Border",
    type: "vector-graphic",
    subType: "frame-luxury-gold",
    width: 440,
    height: 580,
    fill: "transparent",
    accent: "#d97706",
    desc: "Bespoke double-line gold border with elegant corner notches"
  },
  {
    id: "frame-arch-classic",
    category: "frames",
    name: "Architectural Arch Frame",
    type: "vector-graphic",
    subType: "frame-arch",
    width: 240,
    height: 310,
    fill: "#f8fafc",
    accent: "#0f172a",
    desc: "Graceful semicircular arch container for photo placement"
  },
  {
    id: "frame-polaroid-vintage",
    category: "frames",
    name: "Polaroid Photo Frame",
    type: "vector-graphic",
    subType: "frame-polaroid",
    width: 180,
    height: 220,
    fill: "#ffffff",
    accent: "#e2e8f0",
    desc: "Classic white instant photo frame with taped top"
  },
  {
    id: "frame-brutalist-offset",
    category: "frames",
    name: "Brutalist Offset Frame",
    type: "vector-graphic",
    subType: "frame-brutalist",
    width: 260,
    height: 200,
    fill: "#ffffff",
    accent: "#000000",
    desc: "Thick 4px black outline with sharp offset drop shadow"
  },

  // ── PRICE TAGS & DISCOUNT BADGES ────────────────────────────────────────────
  {
    id: "price-tag-starburst",
    category: "price_tags",
    name: "Price Starburst Tag",
    type: "vector-graphic",
    subType: "price-tag-starburst",
    width: 100,
    height: 100,
    fill: "#facc15",
    accent: "#000000",
    text: "FROM\n$49",
    desc: "High-contrast yellow starburst price callout"
  },
  {
    id: "price-tag-hang",
    category: "price_tags",
    name: "Retail Hang Tag",
    type: "vector-graphic",
    subType: "price-tag-hang",
    width: 80,
    height: 120,
    fill: "#ffffff",
    accent: "#e11d48",
    text: "$99",
    subText: "ONLY",
    desc: "Die-cut paper retail price tag with brass grommet"
  },
  {
    id: "price-tag-pill-discount",
    category: "price_tags",
    name: "Discount Pill Badge",
    type: "vector-graphic",
    subType: "price-tag-pill",
    width: 150,
    height: 46,
    fill: "#dc2626",
    accent: "#ffffff",
    text: "SAVE $200 TODAY",
    desc: "Vibrant rounded pill badge highlighting price savings"
  },

  // ── CTA ELEMENTS & BUTTONS ──────────────────────────────────────────────────
  {
    id: "cta-pill-gradient",
    category: "cta_buttons",
    name: "Gradient Action Capsule",
    type: "vector-graphic",
    subType: "cta-pill-gradient",
    width: 220,
    height: 50,
    fill: "#2563eb",
    accent: "#ffffff",
    text: "BOOK VIP APPOINTMENT →",
    desc: "High-conversion pill CTA button with arrow indicator"
  },
  {
    id: "cta-gold-luxury",
    category: "cta_buttons",
    name: "Luxury Embossed CTA",
    type: "vector-graphic",
    subType: "cta-gold-luxury",
    width: 230,
    height: 48,
    fill: "#d97706",
    accent: "#09090b",
    text: "RESERVE SUITE NOW",
    desc: "Gilded luxury button with subtle bevel and wide kerning"
  },
  {
    id: "cta-brutalist-block",
    category: "cta_buttons",
    name: "Brutalist Bold CTA",
    type: "vector-graphic",
    subType: "cta-brutalist-block",
    width: 200,
    height: 48,
    fill: "#84cc16",
    accent: "#000000",
    text: "CLAIM 50% OFF ↗",
    desc: "High energy neon green block button with 3D drop border"
  },

  // ── INDUSTRY STICKERS ───────────────────────────────────────────────────────
  {
    id: "sticker-gym-dumbbell",
    category: "stickers",
    name: "Cast Iron Dumbbell",
    type: "vector-graphic",
    subType: "sticker-gym-dumbbell",
    width: 120,
    height: 90,
    fill: "#3b82f6",
    accent: "#0f172a",
    desc: "Heavy hex dumbbell with knurled steel handle"
  },
  {
    id: "sticker-kettlebell",
    category: "stickers",
    name: "Competition Kettlebell",
    type: "vector-graphic",
    subType: "sticker-kettlebell",
    width: 95,
    height: 110,
    fill: "#f97316",
    accent: "#18181b",
    desc: "Heavy competition kettlebell with powder coat"
  },
  {
    id: "sticker-chef-hat",
    category: "stickers",
    name: "Toque Blanche Chef Hat",
    type: "vector-graphic",
    subType: "sticker-chef-hat",
    width: 100,
    height: 100,
    fill: "#ffffff",
    accent: "#b45309",
    desc: "Artisan tall French chef hat with gold trim"
  },
  {
    id: "sticker-coffee-cup",
    category: "stickers",
    name: "Artisan Latte Cup",
    type: "vector-graphic",
    subType: "sticker-coffee-cup",
    width: 110,
    height: 95,
    fill: "#d97706",
    accent: "#2c1810",
    desc: "Ceramic espresso cup with delicate foam latte art"
  },
  {
    id: "sticker-house-key",
    category: "stickers",
    name: "Real Estate Gold Key",
    type: "vector-graphic",
    subType: "sticker-house-key",
    width: 110,
    height: 110,
    fill: "#d97706",
    accent: "#fde68a",
    desc: "Vintage skeleton key with house silhouette fob"
  },
  {
    id: "sticker-diamond",
    category: "stickers",
    name: "Brilliant Cut Diamond",
    type: "vector-graphic",
    subType: "sticker-diamond",
    width: 105,
    height: 95,
    fill: "#38bdf8",
    accent: "#e0f2fe",
    desc: "Sparkling multifaceted brilliant cut solitaire gemstone"
  },
  {
    id: "sticker-medical-cross",
    category: "stickers",
    name: "Clinical Red Cross",
    type: "vector-graphic",
    subType: "sticker-medical-cross",
    width: 95,
    height: 95,
    fill: "#0d9488",
    accent: "#ffffff",
    desc: "Clinical emergency cross badge with rounded caps"
  },
  {
    id: "sticker-stethoscope",
    category: "stickers",
    name: "Cardiology Stethoscope",
    type: "vector-graphic",
    subType: "sticker-stethoscope",
    width: 110,
    height: 110,
    fill: "#0284c7",
    accent: "#0f172a",
    desc: "Stainless cardiology stethoscope with dual tubing"
  },
  {
    id: "sticker-grad-cap",
    category: "stickers",
    name: "Academic Graduation Cap",
    type: "vector-graphic",
    subType: "sticker-grad-cap",
    width: 115,
    height: 90,
    fill: "#1e3a8a",
    accent: "#facc15",
    desc: "Mortarboard graduation cap with flowing golden tassel"
  },
  {
    id: "sticker-camera",
    category: "stickers",
    name: "Vintage Rangefinder Camera",
    type: "vector-graphic",
    subType: "sticker-camera",
    width: 115,
    height: 95,
    fill: "#18181b",
    accent: "#e2e8f0",
    desc: "Classic mechanical 35mm rangefinder camera"
  },
  {
    id: "sticker-car-sports",
    category: "stickers",
    name: "Aerodynamic Supercar",
    type: "vector-graphic",
    subType: "sticker-car-sports",
    width: 140,
    height: 75,
    fill: "#dc2626",
    accent: "#09090b",
    desc: "Low-slung aerodynamic GT sports car silhouette"
  },
  {
    id: "sticker-wedding-rings",
    category: "stickers",
    name: "Intertwined Wedding Rings",
    type: "vector-graphic",
    subType: "sticker-wedding-rings",
    width: 110,
    height: 85,
    fill: "#d97706",
    accent: "#fef3c7",
    desc: "Dual platinum & 24K gold intertwined bands with diamond"
  },
  {
    id: "sticker-shopping-cart",
    category: "stickers",
    name: "Modern Shopping Trolley",
    type: "vector-graphic",
    subType: "sticker-shopping-cart",
    width: 100,
    height: 95,
    fill: "#16a34a",
    accent: "#ffffff",
    desc: "Streamlined retail shopping basket with wheels"
  },
  {
    id: "sticker-microchip",
    category: "stickers",
    name: "Quantum AI Processor",
    type: "vector-graphic",
    subType: "sticker-microchip",
    width: 100,
    height: 100,
    fill: "#06b6d4",
    accent: "#020617",
    desc: "Square gold pin CPU chip with circuit traces"
  },
  {
    id: "sticker-lightning",
    category: "stickers",
    name: "High Voltage Lightning",
    type: "vector-graphic",
    subType: "sticker-lightning",
    width: 75,
    height: 120,
    fill: "#facc15",
    accent: "#ca8a04",
    desc: "Double-angle yellow electric lightning bolt with bevel"
  },

  // ── CONTACT & LOCATION ELEMENTS ─────────────────────────────────────────────
  {
    id: "contact-pill-duotone",
    category: "contact",
    name: "Location & Phone Capsule",
    type: "vector-graphic",
    subType: "contact-pill-duotone",
    width: 280,
    height: 42,
    fill: "#ffffff",
    accent: "#0f172a",
    text: "+1 (800) 123-4567 · 14 GRAND AVENUE",
    desc: "Dual-tone contact bar with location pin and phone icons"
  },
  {
    id: "contact-social-bar",
    category: "contact",
    name: "Social Handle Badge",
    type: "vector-graphic",
    subType: "contact-social-bar",
    width: 200,
    height: 36,
    fill: "#0f172a",
    accent: "#ffffff",
    text: "@YOURBRAND · WWW.SITE.COM",
    desc: "Minimalist dark pill containing brand social handles"
  },
];

// Helper to render expanded SVG vector graphics for any of the new items
export function renderExpandedDesignAsset(asset, options = {}) {
  const primary = options.primary || options.fill || asset?.fill || "#0284c7";
  const secondary = options.secondary || options.accent || asset?.accent || "#0f172a";
  const width = options.width || asset?.width || 120;
  const height = options.height || asset?.height || 120;
  const subType = asset.subType || asset.id;

  // 1. STARBURST BADGE
  if (subType === "badge-starburst" || subType === "price-tag-starburst") {
    return (
      <svg viewBox="0 0 100 100" width={width} height={height} className="w-full h-full pointer-events-none select-none">
        <path
          d="M 50 0 L 61 16 L 79 7 L 81 27 L 100 29 L 91 47 L 100 65 L 82 72 L 79 92 L 61 85 L 50 100 L 39 85 L 21 92 L 18 72 L 0 65 L 9 47 L 0 29 L 19 27 L 21 7 L 39 16 Z"
          fill={primary}
          stroke={secondary}
          strokeWidth="2"
        />
        <circle cx="50" cy="50" r="34" fill={primary} stroke="#ffffff" strokeWidth="1.5" strokeDasharray="3 2" />
        <text x="50" y="44" fontFamily="'Impact', 'Bebas Neue', sans-serif" fontSize="18" fontWeight="900" fill="#ffffff" textAnchor="middle">
          {asset.text ? asset.text.split("\n")[0] : "50%"}
        </text>
        <text x="50" y="62" fontFamily="'Impact', 'Bebas Neue', sans-serif" fontSize="18" fontWeight="900" fill="#ffffff" textAnchor="middle">
          {asset.text && asset.text.includes("\n") ? asset.text.split("\n")[1] : "OFF"}
        </text>
      </svg>
    );
  }

  // 2. CERTIFIED GOLD SEAL
  if (subType === "badge-seal-gold") {
    return (
      <svg viewBox="0 0 120 120" width={width} height={height} className="w-full h-full pointer-events-none select-none">
        <circle cx="60" cy="60" r="54" fill="#d97706" />
        <circle cx="60" cy="60" r="48" fill="#f59e0b" stroke="#fef3c7" strokeWidth="2" strokeDasharray="4 2" />
        <circle cx="60" cy="60" r="40" fill="#b45309" />
        <text x="60" y="52" fontFamily="'Cinzel', serif" fontSize="9" fontWeight="900" fill="#ffffff" textAnchor="middle" letterSpacing="1.5">
          CERTIFIED
        </text>
        <text x="60" y="66" fontFamily="'Inter', sans-serif" fontSize="12" fill="#fef08a" textAnchor="middle">
          ★★★★★
        </text>
        <text x="60" y="78" fontFamily="'Inter', sans-serif" fontSize="6.5" fontWeight="700" fill="#fef3c7" textAnchor="middle" letterSpacing="1">
          100% QUALITY
        </text>
      </svg>
    );
  }

  // 3. VIP BADGE
  if (subType === "badge-vip") {
    return (
      <svg viewBox="0 0 110 110" width={width} height={height} className="w-full h-full pointer-events-none select-none">
        <polygon points="55,5 102,32 102,78 55,105 8,78 8,32" fill="#09090b" stroke="#f59e0b" strokeWidth="3" />
        <polygon points="55,12 95,35 95,75 55,98 15,75 15,35" fill="#18181b" stroke="#d97706" strokeWidth="1" strokeDasharray="3 2" />
        <text x="55" y="56" fontFamily="'Montserrat', 'Cinzel', sans-serif" fontSize="24" fontWeight="900" fill="#fbbf24" textAnchor="middle" letterSpacing="2">
          VIP
        </text>
        <text x="55" y="72" fontFamily="'Inter', sans-serif" fontSize="7" fontWeight="700" fill="#ffffff" textAnchor="middle" letterSpacing="1">
          ALL ACCESS
        </text>
      </svg>
    );
  }

  // 4. VERIFIED BADGE
  if (subType === "badge-verified") {
    return (
      <svg viewBox="0 0 95 95" width={width} height={height} className="w-full h-full pointer-events-none select-none">
        <circle cx="47.5" cy="47.5" r="42" fill="#0284c7" />
        <path d="M 30 48 L 42 60 L 68 34" fill="none" stroke="#ffffff" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="47.5" cy="47.5" r="45" fill="none" stroke="#38bdf8" strokeWidth="2" strokeDasharray="3 3" />
      </svg>
    );
  }

  // 5. CORNER RIBBON
  if (subType === "ribbon-corner") {
    return (
      <svg viewBox="0 0 120 120" width={width} height={height} className="w-full h-full pointer-events-none select-none">
        <polygon points="0,0 120,0 120,35 35,120 0,120" fill={primary} />
        <polygon points="0,15 105,0 120,0 0,120 0,105" fill="#000000" fillOpacity="0.18" />
        <text
          x="60"
          y="42"
          transform="rotate(-45 60 42)"
          fontFamily="'Inter', sans-serif"
          fontSize="9"
          fontWeight="900"
          fill="#ffffff"
          textAnchor="middle"
          letterSpacing="1"
        >
          {asset.text || "SPECIAL OFFER"}
        </text>
      </svg>
    );
  }

  // 6. SWALLOWTAIL BANNER
  if (subType === "ribbon-banner-swallow") {
    return (
      <svg viewBox="0 0 220 48" width={width} height={height} className="w-full h-full pointer-events-none select-none">
        <polygon points="15,4 205,4 220,24 205,44 15,44 0,24" fill={primary} />
        <polygon points="15,4 205,4 205,44 15,44" fill={primary} />
        <rect x="22" y="9" width="176" height="30" fill="none" stroke="#ffffff" strokeWidth="1" strokeDasharray="4 2" />
        <text x="110" y="29" fontFamily="'Montserrat', sans-serif" fontSize="11" fontWeight="900" fill="#ffffff" textAnchor="middle" letterSpacing="1.5">
          {asset.text || "✦ GRAND OPENING ✦"}
        </text>
      </svg>
    );
  }

  // 7. DUMBBELL STICKER
  if (subType === "sticker-gym-dumbbell") {
    return (
      <svg viewBox="0 0 120 90" width={width} height={height} className="w-full h-full pointer-events-none select-none">
        <rect x="42" y="38" width="36" height="14" rx="2" fill="#cbd5e1" stroke="#475569" strokeWidth="2" />
        {/* Left weight plates */}
        <rect x="28" y="22" width="14" height="46" rx="4" fill={primary} stroke="#0f172a" strokeWidth="2.5" />
        <rect x="14" y="15" width="14" height="60" rx="5" fill={primary} stroke="#0f172a" strokeWidth="2.5" />
        {/* Right weight plates */}
        <rect x="78" y="22" width="14" height="46" rx="4" fill={primary} stroke="#0f172a" strokeWidth="2.5" />
        <rect x="92" y="15" width="14" height="60" rx="5" fill={primary} stroke="#0f172a" strokeWidth="2.5" />
        <line x1="48" y1="41" x2="48" y2="49" stroke="#94a3b8" strokeWidth="1.5" />
        <line x1="56" y1="41" x2="56" y2="49" stroke="#94a3b8" strokeWidth="1.5" />
        <line x1="64" y1="41" x2="64" y2="49" stroke="#94a3b8" strokeWidth="1.5" />
      </svg>
    );
  }

  // 8. COFFEE CUP STICKER
  if (subType === "sticker-coffee-cup") {
    return (
      <svg viewBox="0 0 110 95" width={width} height={height} className="w-full h-full pointer-events-none select-none">
        <path d="M 22 28 C 22 68 35 78 55 78 C 75 78 88 68 88 28 Z" fill={primary} stroke="#2c1810" strokeWidth="3" />
        <path d="M 85 36 C 102 36 102 62 85 62" fill="none" stroke={primary} strokeWidth="6" strokeLinecap="round" />
        <ellipse cx="55" cy="28" rx="33" ry="10" fill="#fef3c7" stroke="#2c1810" strokeWidth="2.5" />
        <ellipse cx="55" cy="28" rx="27" ry="7" fill="#78350f" />
        <ellipse cx="55" cy="28" rx="14" ry="4" fill="#fae8b3" />
        {/* Steam */}
        <path d="M 45 16 Q 42 10 47 4" fill="none" stroke="#d97706" strokeWidth="2" strokeLinecap="round" opacity="0.7" />
        <path d="M 55 18 Q 58 11 54 3" fill="none" stroke="#d97706" strokeWidth="2" strokeLinecap="round" opacity="0.7" />
        <path d="M 65 16 Q 62 10 67 4" fill="none" stroke="#d97706" strokeWidth="2" strokeLinecap="round" opacity="0.7" />
      </svg>
    );
  }

  // 9. REAL ESTATE HOUSE KEY
  if (subType === "sticker-house-key") {
    return (
      <svg viewBox="0 0 110 110" width={width} height={height} className="w-full h-full pointer-events-none select-none">
        <circle cx="35" cy="35" r="22" fill="none" stroke="#d97706" strokeWidth="7" />
        <polygon points="35,18 47,30 23,30" fill="#d97706" />
        <line x1="51" y1="51" x2="90" y2="90" stroke="#d97706" strokeWidth="8" strokeLinecap="round" />
        <line x1="75" y1="75" x2="84" y2="66" stroke="#d97706" strokeWidth="6" strokeLinecap="round" />
        <line x1="85" y1="85" x2="94" y2="76" stroke="#d97706" strokeWidth="6" strokeLinecap="round" />
        <circle cx="35" cy="35" r="6" fill="#ffffff" />
      </svg>
    );
  }

  // 10. WEDDING RINGS
  if (subType === "sticker-wedding-rings") {
    return (
      <svg viewBox="0 0 110 85" width={width} height={height} className="w-full h-full pointer-events-none select-none">
        <ellipse cx="42" cy="46" rx="26" ry="24" fill="none" stroke="#d97706" strokeWidth="6" />
        <ellipse cx="68" cy="46" rx="26" ry="24" fill="none" stroke="#f59e0b" strokeWidth="6" />
        {/* Diamond on left ring */}
        <polygon points="42,16 48,22 42,28 36,22" fill="#38bdf8" stroke="#ffffff" strokeWidth="1" />
      </svg>
    );
  }

  // Default fallback badge
  return (
    <svg viewBox="0 0 100 100" width={width} height={height} className="w-full h-full pointer-events-none select-none">
      <circle cx="50" cy="50" r="42" fill={primary} stroke={secondary} strokeWidth="3" />
      <circle cx="50" cy="50" r="35" fill="none" stroke="#ffffff" strokeWidth="1" strokeDasharray="3 2" />
      <text x="50" y="54" fontFamily="'Inter', sans-serif" fontSize="10" fontWeight="900" fill="#ffffff" textAnchor="middle">
        {(asset.text || asset.name).slice(0, 10).toUpperCase()}
      </text>
    </svg>
  );
}
