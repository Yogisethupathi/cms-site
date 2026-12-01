// Comprehensive Industry Knowledge Base & Design Logic for Automated Poster Generation.
// Supporting 47 distinct industries with tailored color palettes, typography pairings,
// layout archetypes, authentic copy sets, sticker/icon suggestions, and visual rules.

export const INDUSTRY_CATEGORIES = [
  { id: "all", label: "All Industries" },
  { id: "fitness", label: "Fitness & Sports 🏋️" },
  { id: "food", label: "Food & Hospitality 🍽️" },
  { id: "retail", label: "Retail & Shopping 🛍️" },
  { id: "corporate", label: "Corporate & Tech 💼" },
  { id: "education", label: "Education & Academy 🎓" },
  { id: "healthcare", label: "Healthcare & Wellness 🏥" },
  { id: "realestate", label: "Real Estate & Home 🏡" },
  { id: "events", label: "Events & Entertainment 🎟️" },
  { id: "spiritual", label: "Spiritual & Community 🕊️" },
  { id: "creative", label: "Creative & Media 🎨" },
  { id: "automotive", label: "Automotive & Mobility 🚗" },
];

export const POSTER_STYLES = [
  { id: "all", label: "All Styles" },
  { id: "modern", label: "Modern & Clean" },
  { id: "professional", label: "Professional" },
  { id: "minimal", label: "Minimal & Swiss" },
  { id: "luxury", label: "Luxury & Editorial" },
  { id: "bold", label: "Bold & High Impact" },
  { id: "festival", label: "Festival & Celebration" },
  { id: "promotional", label: "Promotional & Sale" },
  { id: "event", label: "Event & Conference" },
];

// Layout archetypes ensure every poster has a unique structural composition
export const LAYOUT_ARCHETYPES = [
  "split-diagonal-hero",     // Slanted angle image + bold typography on contrasting base
  "luxury-framed-editorial", // Double line gold border + elegant serif + centered medallion
  "bold-starburst-promo",    // High energy angled banners + starburst badges + discount ribbon
  "asymmetric-card-grid",    // Staggered value prop cards + floating badge + top badge
  "arch-medallion-showcase", // Elegant curved arch container + pill badges + bottom CTA bar
  "minimalist-swiss",        // Clean grid + heavy display type + ample whitespace + red accent
  "duotone-spotlight",       // High contrast dual-tone wash + punchy oversized headline
  "floating-glass-capsule",  // Modern frosted glass card + vibrant gradient backdrop
  "brutalist-block-poster",  // Bold black borders + vibrant neon fills + monospace accents
  "event-ticket-pass",       // Perforated ticket aesthetic + date badge + speaker badges
];

export const INDUSTRY_DATABASE = {
  // ── FITNESS & SPORTS ────────────────────────────────────────────────────────
  gym: {
    id: "gym",
    name: "Gym",
    category: "fitness",
    tagline: "Iron, Cardio & High-Intensity Athletic Training",
    fonts: {
      headline: "'Bebas Neue', 'Impact', sans-serif",
      subhead: "'Inter', sans-serif",
      accent: "'Montserrat', sans-serif",
      letterSpacing: "2px",
      uppercase: true,
    },
    layouts: ["bold-starburst-promo", "split-diagonal-hero", "brutalist-block-poster"],
    palettes: [
      { name: "Iron Flame", primary: "#f97316", secondary: "#09090b", accent: "#fb923c", bg: "#09090b", text: "#ffffff", highlight: "#ef4444" },
      { name: "Volt Electric", primary: "#84cc16", secondary: "#0f172a", accent: "#a3e635", bg: "#020617", text: "#ffffff", highlight: "#eab308" },
      { name: "Bloodline Red", primary: "#ef4444", secondary: "#18181b", accent: "#f87171", bg: "#000000", text: "#ffffff", highlight: "#f59e0b" },
    ],
    imagery: {
      hero: "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=800&q=80",
      fallbackText: "IRON GYM",
    },
    suggestedStickers: ["sticker-gym-dumbbell", "sticker-kettlebell", "sticker-badge-vip", "sticker-lightning"],
    suggestedIcons: ["flame", "dumbbell", "trophy", "timer"],
    badgeText: "NO EXCUSES · 24/7 OPEN",
    offerTag: "50% OFF ANNUAL PASS",
    cta: "JOIN THE ELITE SQUAD",
    contactText: "+1 (800) 456-IRON · WWW.IRONGYM.FIT",
    content: {
      brand: "IRON FORGE ATHLETICS",
      headline: "UNLEASH YOUR PEAK POWER",
      subhead: "Olympic lifting, functional HIIT circuits, and certified 1-on-1 strength coaching.",
      quote: "CRUSH YOUR LIMITS EVERY SINGLE DAY",
      steps: [
        { step: "01", title: "Free 3-Day Pass", desc: "Full access to recovery sauna, free weights & functional turf." },
        { step: "02", title: "Custom Macros", desc: "Body scan analysis and precision biomechanics nutrition." },
        { step: "03", title: "Elite Coaches", desc: "Certified performance trainers pushing you to your best." },
      ],
    }
  },

  fitness_centre: {
    id: "fitness_centre",
    name: "Fitness Centre",
    category: "fitness",
    tagline: "Holistic Wellness, Yoga, Pilates & Functional Movement",
    fonts: {
      headline: "'Outfit', 'Montserrat', sans-serif",
      subhead: "'Inter', sans-serif",
      accent: "'Poppins', sans-serif",
      letterSpacing: "1px",
      uppercase: true,
    },
    layouts: ["arch-medallion-showcase", "split-diagonal-hero", "floating-glass-capsule"],
    palettes: [
      { name: "Teal Vitality", primary: "#0d9488", secondary: "#042f2e", accent: "#99f6e4", bg: "#f0fdfa", text: "#042f2e", highlight: "#14b8a6" },
      { name: "Sunset Energy", primary: "#f43f5e", secondary: "#1e1b4b", accent: "#fda4af", bg: "#fff1f2", text: "#1e1b4b", highlight: "#fb7185" },
      { name: "Zen Harmony", primary: "#059669", secondary: "#064e3b", accent: "#a7f3d0", bg: "#ecfdf5", text: "#064e3b", highlight: "#34d399" },
    ],
    imagery: {
      hero: "https://images.unsplash.com/photo-1518611012118-696072aa579a?auto=format&fit=crop&w=800&q=80",
      fallbackText: "VITALITY HUB",
    },
    suggestedStickers: ["sticker-yoga-pose", "sticker-peeled-organic", "sticker-heart-pulse"],
    suggestedIcons: ["activity", "heart", "sun", "sparkles"],
    badgeText: "WELLNESS & RECOVERY",
    offerTag: "FIRST CLASS FREE",
    cta: "BOOK YOUR COMPLIMENTARY SESSION",
    contactText: "DOWNTOWN WELLNESS HUB · WWW.VITALITYCENTRE.COM",
    content: {
      brand: "AURA ACTIVE WELLNESS",
      headline: "TRANSFORM BODY & MIND",
      subhead: "Mindful yoga, reformer pilates, and high-energy metabolic conditioning in natural light studios.",
      quote: "BREATHE DEEP · MOVE FREELY · THRIVE",
      steps: [
        { step: "01", title: "Reformer Pilates", desc: "Core stability, posture alignment, and low-impact toning." },
        { step: "02", title: "Hot Vinyasa Flow", desc: "Detoxifying heat sessions guided by master instructors." },
        { step: "03", title: "Cryo Recovery", desc: "Cold plunge therapy and infrared sauna contrast lounge." },
      ],
    }
  },

  sports_club: {
    id: "sports_club",
    name: "Sports Club",
    category: "fitness",
    tagline: "Competitive Leagues, Courts, Swimming & Coaching",
    fonts: {
      headline: "'Oswald', 'Bebas Neue', sans-serif",
      subhead: "'Inter', sans-serif",
      accent: "'Montserrat', sans-serif",
      letterSpacing: "1.5px",
      uppercase: true,
    },
    layouts: ["split-diagonal-hero", "bold-starburst-promo", "asymmetric-card-grid"],
    palettes: [
      { name: "Navy Champion", primary: "#0284c7", secondary: "#0f172a", accent: "#38bdf8", bg: "#0f172a", text: "#ffffff", highlight: "#facc15" },
      { name: "Stadium Gold", primary: "#eab308", secondary: "#1e293b", accent: "#fef08a", bg: "#0f172a", text: "#ffffff", highlight: "#38bdf8" },
      { name: "Crimson Varsity", primary: "#dc2626", secondary: "#111827", accent: "#fca5a5", bg: "#030712", text: "#ffffff", highlight: "#f59e0b" },
    ],
    imagery: {
      hero: "https://images.unsplash.com/photo-1574629810360-7efbbe195018?auto=format&fit=crop&w=800&q=80",
      fallbackText: "SPORTS CLUB",
    },
    suggestedStickers: ["sticker-trophy-gold", "sticker-sports-ball", "sticker-badge-vip"],
    suggestedIcons: ["trophy", "medal", "zap", "award"],
    badgeText: "SUMMER LEAGUE ENROLLMENT",
    offerTag: "EARLY BIRD REGISTRATION",
    cta: "REGISTER YOUR TEAM TODAY",
    contactText: "+1 (800) PLAY-NOW · WWW.OLYMPICSPORTSCLUB.ORG",
    content: {
      brand: "TITAN ATHLETIC CLUB",
      headline: "WHERE CHAMPIONS TRAIN",
      subhead: "Olympic swimming pools, indoor tennis courts, turf soccer leagues & junior development academies.",
      quote: "SPEED · PRECISION · TEAM SPIRIT",
      steps: [
        { step: "01", title: "Pro Coaching", desc: "Former national athletes leading technical skill clinics." },
        { step: "02", title: "Premium Courts", desc: "Championship-grade tennis, pickleball & squash courts." },
        { step: "03", title: "Youth League", desc: "Weekend tournament ladders with live digital scoring." },
      ],
    }
  },

  // ── FOOD & HOSPITALITY ──────────────────────────────────────────────────────
  restaurant: {
    id: "restaurant",
    name: "Restaurant",
    category: "food",
    tagline: "Fine Dining, Artisan Culinary & Chef Specialties",
    fonts: {
      headline: "'Playfair Display', 'Cinzel', serif",
      subhead: "'Lora', serif",
      accent: "'Montserrat', sans-serif",
      letterSpacing: "1px",
      uppercase: false,
    },
    layouts: ["luxury-framed-editorial", "arch-medallion-showcase", "asymmetric-card-grid"],
    palettes: [
      { name: "Burgundy Luxe", primary: "#991b1b", secondary: "#1c1917", accent: "#fef08a", bg: "#1c1917", text: "#fafaf9", highlight: "#d97706" },
      { name: "Gold Truffle", primary: "#d97706", secondary: "#292524", accent: "#fde68a", bg: "#1c1917", text: "#f5f5f4", highlight: "#b45309" },
      { name: "Emerald Bistro", primary: "#065f46", secondary: "#064e3b", accent: "#a7f3d0", bg: "#f0fdf4", text: "#064e3b", highlight: "#059669" },
    ],
    imagery: {
      hero: "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=800&q=80",
      fallbackText: "FINE BISTRO",
    },
    suggestedStickers: ["sticker-chef-hat", "sticker-peeled-star", "sticker-wine-glass"],
    suggestedIcons: ["utensils", "star", "wine", "clock"],
    badgeText: "MICHELIN GUIDE 2026",
    offerTag: "CHEF'S TASTING MENU",
    cta: "RESERVE YOUR TABLE ONLINE",
    contactText: "RESERVATIONS: +1 (555) 789-DINE · 14 GRAND AVE",
    content: {
      brand: "L'ATELIER GOURMAND",
      headline: "An Unforgettable Culinary Journey",
      subhead: "Seasonal 7-course tasting menus, dry-aged heritage steaks, and rare cellar vintages.",
      quote: "ARTISANAL FLAVORS · TIMELESS HOSPITALITY",
      steps: [
        { step: "01", title: "Farm to Table", desc: "Locally foraged organic herbs and heirloom heritage produce." },
        { step: "02", title: "Sommelier Cellar", desc: "Over 450 biodynamic wines curated from Old & New Worlds." },
        { step: "03", title: "Private Dining", desc: "Intimate chef counter dining for up to 16 guests." },
      ],
    }
  },

  cafe: {
    id: "cafe",
    name: "Cafe",
    category: "food",
    tagline: "Specialty Espresso, Pour-Over & Artisan Bakes",
    fonts: {
      headline: "'Outfit', 'Montserrat', sans-serif",
      subhead: "'Inter', sans-serif",
      accent: "'Poppins', sans-serif",
      letterSpacing: "0.5px",
      uppercase: true,
    },
    layouts: ["arch-medallion-showcase", "asymmetric-card-grid", "minimalist-swiss"],
    palettes: [
      { name: "Espresso Roast", primary: "#b45309", secondary: "#2c1810", accent: "#fef3c7", bg: "#2c1810", text: "#fffbeb", highlight: "#f59e0b" },
      { name: "Warm Oat Milk", primary: "#78350f", secondary: "#451a03", accent: "#fae8b3", bg: "#fffdfa", text: "#292524", highlight: "#d97706" },
      { name: "Matcha Botanical", primary: "#15803d", secondary: "#14532d", accent: "#dcfce7", bg: "#f0fdf4", text: "#14532d", highlight: "#22c55e" },
    ],
    imagery: {
      hero: "https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&w=800&q=80",
      fallbackText: "ARTISAN COFFEE",
    },
    suggestedStickers: ["sticker-coffee-cup", "sticker-peeled-organic", "sticker-croissant"],
    suggestedIcons: ["coffee", "heart", "smile", "clock"],
    badgeText: "SINGLE ORIGIN ROASTS",
    offerTag: "BUY 1 GET 1 FREE BEVERAGE",
    cta: "ORDER PICKUP ON MOBILE",
    contactText: "OPEN DAILY 6:30 AM · 24 CORNWALL STREET",
    content: {
      brand: "LUMINA ARTISAN ROASTERY",
      headline: "CRAFTED COFFEE & MORNING BAKES",
      subhead: "Direct trade micro-lots roasted in small batches, ceremonial matcha, and warm laminated croissants.",
      quote: "SAVOR EVERY DROP · BREWED WITH HEART",
      steps: [
        { step: "01", title: "Direct Trade Beans", desc: "Ethically sourced from high-altitude Ethiopian farms." },
        { step: "02", title: "Sourdough Pastries", desc: "Laminated French croissants baked fresh every morning." },
        { step: "03", title: "Cold Brew On Tap", desc: "Steeped for 20 hours with smooth cocoa notes." },
      ],
    }
  },

  bakery: {
    id: "bakery",
    name: "Bakery",
    category: "food",
    tagline: "Artisan Sourdough, Custom Cakes & French Pastries",
    fonts: {
      headline: "'Playfair Display', 'Outfit', serif",
      subhead: "'Lora', serif",
      accent: "'Poppins', sans-serif",
      letterSpacing: "0.5px",
      uppercase: false,
    },
    layouts: ["arch-medallion-showcase", "luxury-framed-editorial", "asymmetric-card-grid"],
    palettes: [
      { name: "Warm Brioche", primary: "#d97706", secondary: "#451a03", accent: "#fef3c7", bg: "#fffdf9", text: "#451a03", highlight: "#f59e0b" },
      { name: "Strawberry Tart", primary: "#e11d48", secondary: "#4c0519", accent: "#ffe4e6", bg: "#fff1f2", text: "#4c0519", highlight: "#fb7185" },
      { name: "Pistachio Cream", primary: "#059669", secondary: "#064e3b", accent: "#d1fae5", bg: "#ecfdf5", text: "#064e3b", highlight: "#10b981" },
    ],
    imagery: {
      hero: "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=800&q=80",
      fallbackText: "FRESH BAKES",
    },
    suggestedStickers: ["sticker-croissant", "sticker-peeled-organic", "sticker-birthday-cake"],
    suggestedIcons: ["cake", "heart", "gift", "sparkles"],
    badgeText: "BAKED FRESH DAILY AT 5 AM",
    offerTag: "20% OFF WEEKEND BOXES",
    cta: "PRE-ORDER CUSTOM CAKES",
    contactText: "CALL TO ORDER: (555) 342-BAKE · ROSEWOOD LANE",
    content: {
      brand: "MAISON DU PAIN",
      headline: "Artisanal Breads & French Pâtisserie",
      subhead: "Wild sourdough loaves, delicate fruit tarts, and handcrafted celebration cakes made with organic butter.",
      quote: "SLOW CRUST · TENDER CRUMB · PURE JOY",
      steps: [
        { step: "01", title: "Natural Levain", desc: "48-hour slow fermented country sourdough loaves." },
        { step: "02", title: "Custom Wedding Cakes", desc: "Bespoke buttercream and sugar flower tiered designs." },
        { step: "03", title: "Morning Viennoiserie", desc: "Pain au chocolat, almond croissants & kouign-amann." },
      ],
    }
  },

  hotel: {
    id: "hotel",
    name: "Hotel",
    category: "food",
    tagline: "Luxury Suites, Sky Lounges & 5-Star Hospitality",
    fonts: {
      headline: "'Cinzel', 'Playfair Display', serif",
      subhead: "'Montserrat', sans-serif",
      accent: "'Inter', sans-serif",
      letterSpacing: "2px",
      uppercase: true,
    },
    layouts: ["luxury-framed-editorial", "arch-medallion-showcase", "split-diagonal-hero"],
    palettes: [
      { name: "Royal Midnight", primary: "#0284c7", secondary: "#0b132b", accent: "#e0f2fe", bg: "#0b132b", text: "#f8fafc", highlight: "#38bdf8" },
      { name: "Gold Imperial", primary: "#d97706", secondary: "#18181b", accent: "#fef3c7", bg: "#09090b", text: "#ffffff", highlight: "#fbbf24" },
      { name: "Emerald Palace", primary: "#047857", secondary: "#064e3b", accent: "#d1fae5", bg: "#ffffff", text: "#064e3b", highlight: "#10b981" },
    ],
    imagery: {
      hero: "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=800&q=80",
      fallbackText: "GRAND HOTEL",
    },
    suggestedStickers: ["sticker-peeled-star", "sticker-badge-vip", "sticker-champagne"],
    suggestedIcons: ["star", "crown", "map-pin", "compass"],
    badgeText: "WORLD LUXURY HOTEL AWARDS",
    offerTag: "COMPLIMENTARY ROOM UPGRADE",
    cta: "BOOK YOUR GETAWAY SUITE",
    contactText: "CONCIERGE: 1800 298 7321 · HARBOR BOULEVARD",
    content: {
      brand: "THE GRAND AZURE RESIDENCES",
      headline: "ELEVATE YOUR ESCAPE",
      subhead: "Oceanfront penthouse terraces, Michelin-starred gastronomy, and round-the-clock bespoke butler service.",
      quote: "WHERE TIMELESS LUXURY MEETS THE OCEAN",
      steps: [
        { step: "01", title: "Infinity Pool Penthouse", desc: "Private rooftop plunge pool with 360° coastal panoramas." },
        { step: "02", title: "Hydrotherapy Spa", desc: "Signature cedar saunas and botanical restorative baths." },
        { step: "03", title: "Private Yacht Charters", desc: "Sunset catamaran excursions with vintage champagne." },
      ],
    }
  },

  resort: {
    id: "resort",
    name: "Resort",
    category: "food",
    tagline: "Tropical Overwater Villas, Private Lagoons & Spa",
    fonts: {
      headline: "'Playfair Display', 'Outfit', serif",
      subhead: "'Inter', sans-serif",
      accent: "'Montserrat', sans-serif",
      letterSpacing: "1px",
      uppercase: true,
    },
    layouts: ["arch-medallion-showcase", "luxury-framed-editorial", "split-diagonal-hero"],
    palettes: [
      { name: "Ocean Lagoon", primary: "#0891b2", secondary: "#083344", accent: "#a5f3fc", bg: "#083344", text: "#ecfeff", highlight: "#06b6d4" },
      { name: "Coral Sunset", primary: "#f97316", secondary: "#1e1b4b", accent: "#fed7aa", bg: "#fff7ed", text: "#1e1b4b", highlight: "#fb923c" },
    ],
    imagery: {
      hero: "https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=800&q=80",
      fallbackText: "PARADISE RESORT",
    },
    suggestedStickers: ["sticker-peeled-star", "sticker-palm-tree", "sticker-badge-vip"],
    suggestedIcons: ["sun", "anchor", "compass", "map"],
    badgeText: "ALL-INCLUSIVE ISLAND ESCAPE",
    offerTag: "STAY 4 NIGHTS GET 1 FREE",
    cta: "EXPLORE VILLA PACKAGES",
    contactText: "RESERVATIONS@PARADISIORESORT.COM · MALDIVES ATOLL",
    content: {
      brand: "PARADISIO PRIVATE ATOLL",
      headline: "UNWIND IN PARADISE",
      subhead: "Glass-bottom overwater bungalows, coral reef diving safaris, and sunset cocktail lounges.",
      quote: "SERENITY · SUNSHINE · BAREFOOT LUXURY",
      steps: [
        { step: "01", title: "Overwater Villas", desc: "Private lagoon ladders and glass floor marine observation." },
        { step: "02", title: "Coral Snorkeling", desc: "Guided sea turtle and manta ray reef expeditions." },
        { step: "03", title: "Beachfront Dining", desc: "Daily grilled seafood banquets under the starlit sky." },
      ],
    }
  },

  // ── RETAIL & LUXURY ────────────────────────────────────────────────────────
  clothing_store: {
    id: "clothing_store",
    name: "Clothing Store",
    category: "retail",
    tagline: "Haute Couture, Streetwear & Seasonal Collections",
    fonts: {
      headline: "'Space Grotesk', 'Montserrat', sans-serif",
      subhead: "'Inter', sans-serif",
      accent: "'Bebas Neue', sans-serif",
      letterSpacing: "2px",
      uppercase: true,
    },
    layouts: ["minimalist-swiss", "split-diagonal-hero", "bold-starburst-promo"],
    palettes: [
      { name: "Monochrome Noir", primary: "#18181b", secondary: "#09090b", accent: "#f4f4f5", bg: "#ffffff", text: "#09090b", highlight: "#e11d48" },
      { name: "Cobalt Street", primary: "#2563eb", secondary: "#0f172a", accent: "#93c5fd", bg: "#0f172a", text: "#ffffff", highlight: "#38bdf8" },
      { name: "Sage Minimal", primary: "#166534", secondary: "#14532d", accent: "#bbf7d0", bg: "#f0fdf4", text: "#14532d", highlight: "#22c55e" },
    ],
    imagery: {
      hero: "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=800&q=80",
      fallbackText: "FASHION STUDIO",
    },
    suggestedStickers: ["sticker-peeled-sale", "sticker-hanger", "sticker-badge-vip"],
    suggestedIcons: ["shopping-bag", "sparkles", "tag", "arrow-right"],
    badgeText: "AUTUMN/WINTER '26 DROPS",
    offerTag: "UP TO 40% OFF STOREWIDE",
    cta: "SHOP THE NEW ARRIVALS",
    contactText: "FLAGSHIP STORE: 5TH AVE NY · SHOP ONLINE: WWW.VERVESTUDIO.COM",
    content: {
      brand: "VERVE ATELIER",
      headline: "REDEFINE YOUR STYLE",
      subhead: "Architectural tailoring, sustainable organic cotton knits, and statement oversized outerwear.",
      quote: "CONFIDENT · CONTEMPORARY · EFFORTLESS",
      steps: [
        { step: "01", title: "Capsule Drop", desc: "Limited run of 250 numbered pieces made in Italy." },
        { step: "02", title: "Sustainable Cotton", desc: "100% GOTS certified organic fibers and natural dyes." },
        { step: "03", title: "Complimentary Tailoring", desc: "Bespoke fit adjustments on all flagship coats." },
      ],
    }
  },

  jewellery_shop: {
    id: "jewellery_shop",
    name: "Jewellery Shop",
    category: "retail",
    tagline: "Certified Diamonds, 24K Gold & Bespoke Heirlooms",
    fonts: {
      headline: "'Cinzel', 'Playfair Display', serif",
      subhead: "'Montserrat', sans-serif",
      accent: "'Lora', serif",
      letterSpacing: "3px",
      uppercase: true,
    },
    layouts: ["luxury-framed-editorial", "arch-medallion-showcase", "minimalist-swiss"],
    palettes: [
      { name: "Champagne Gold", primary: "#d97706", secondary: "#1c1917", accent: "#fef3c7", bg: "#0c0a09", text: "#f5f5f4", highlight: "#fbbf24" },
      { name: "Platinum Noir", primary: "#94a3b8", secondary: "#09090b", accent: "#f1f5f9", bg: "#000000", text: "#ffffff", highlight: "#e2e8f0" },
      { name: "Ruby Royale", primary: "#be123c", secondary: "#1e1b4b", accent: "#fecdd3", bg: "#1e1b4b", text: "#fff1f2", highlight: "#fb7185" },
    ],
    imagery: {
      hero: "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=800&q=80",
      fallbackText: "FINE JEWELLERY",
    },
    suggestedStickers: ["sticker-peeled-star", "sticker-diamond", "sticker-badge-vip"],
    suggestedIcons: ["gem", "shield", "sparkles", "award"],
    badgeText: "GIA CERTIFIED CONFLICT-FREE",
    offerTag: "COMPLIMENTARY CUSTOM ENGRAVING",
    cta: "BOOK PRIVATE JEWELLER CONSULTATION",
    contactText: "MADISON AVE SALON: +1 (800) DIAMOND · WWW.AURUMGEMS.COM",
    content: {
      brand: "AURUM & CO. FINE JEWELLERS",
      headline: "TIMELESS BRILLIANCE",
      subhead: "Hand-set solitaires, eternal platinum bands, and antique gemstone cocktail rings.",
      quote: "CRAFTED FOR GENERATIONS · CHERISHED FOREVER",
      steps: [
        { step: "01", title: "Custom Bespoke Design", desc: "Collaborate 1-on-1 with master goldsmiths in 3D CAD." },
        { step: "02", title: "Conflict-Free Sourcing", desc: "Traceable ethical diamonds with Kimberley certification." },
        { step: "03", title: "Lifetime Warranty", desc: "Annual complimentary steam cleaning and prong inspection." },
      ],
    }
  },

  supermarket: {
    id: "supermarket",
    name: "Supermarket",
    category: "retail",
    tagline: "Fresh Farm Produce, Pantry Staples & Big Weekly Savings",
    fonts: {
      headline: "'Impact', 'Oswald', sans-serif",
      subhead: "'Inter', sans-serif",
      accent: "'Montserrat', sans-serif",
      letterSpacing: "1px",
      uppercase: true,
    },
    layouts: ["bold-starburst-promo", "asymmetric-card-grid", "split-diagonal-hero"],
    palettes: [
      { name: "Fresh Harvest", primary: "#16a34a", secondary: "#14532d", accent: "#bbf7d0", bg: "#ffffff", text: "#14532d", highlight: "#ea580c" },
      { name: "Super Saver", primary: "#dc2626", secondary: "#1e3a8a", accent: "#fef08a", bg: "#ffffff", text: "#0f172a", highlight: "#facc15" },
    ],
    imagery: {
      hero: "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=800&q=80",
      fallbackText: "SUPERMARKET",
    },
    suggestedStickers: ["sticker-peeled-sale", "sticker-shopping-cart", "sticker-grocery-basket"],
    suggestedIcons: ["shopping-cart", "tag", "percent", "clock"],
    badgeText: "MEGA WEEKEND DEALS",
    offerTag: "FLAT 30% OFF FRESH ORGANIC",
    cta: "DOWNLOAD WEEKLY SAVINGS CIRCULAR",
    contactText: "OPEN 7 AM - 11 PM DAILY · FREE HOME DELIVERY ON $50+",
    content: {
      brand: "GREENVALE SUPERSTORE",
      headline: "FRESH FLAVORS · BIG SAVINGS",
      subhead: "Direct from regional organic farms: crisp orchard apples, artisan dairy, and premium butcher cuts.",
      quote: "QUALITY YOU TRUST · PRICES YOU LOVE",
      steps: [
        { step: "01", title: "Farm Direct Apples", desc: "Crisp Gala & Honeycrisp apples starting at $1.49/lb." },
        { step: "02", title: "Artisan Bakery", desc: "French baguettes and brioche buns baked twice daily." },
        { step: "03", title: "Butcher Counter", desc: "Choice Angus ribeyes cut to order by expert butchers." },
      ],
    }
  },

  electronics_store: {
    id: "electronics_store",
    name: "Electronics Store",
    category: "retail",
    tagline: "Smartphones, Laptops, 4K Smart TVs & Smart Home Tech",
    fonts: {
      headline: "'Space Grotesk', 'Outfit', sans-serif",
      subhead: "'Inter', sans-serif",
      accent: "'Montserrat', sans-serif",
      letterSpacing: "1px",
      uppercase: true,
    },
    layouts: ["split-diagonal-hero", "bold-starburst-promo", "floating-glass-capsule"],
    palettes: [
      { name: "Cyber Blue", primary: "#0284c7", secondary: "#0f172a", accent: "#38bdf8", bg: "#020617", text: "#f8fafc", highlight: "#06b6d4" },
      { name: "Electric Amber", primary: "#f59e0b", secondary: "#18181b", accent: "#fef08a", bg: "#09090b", text: "#ffffff", highlight: "#ea580c" },
    ],
    imagery: {
      hero: "https://images.unsplash.com/photo-1550009158-9ebf69173e03?auto=format&fit=crop&w=800&q=80",
      fallbackText: "TECH MEGASTORE",
    },
    suggestedStickers: ["sticker-microchip", "sticker-peeled-sale", "sticker-badge-vip"],
    suggestedIcons: ["cpu", "smartphone", "tv", "headphones"],
    badgeText: "OFFICIAL AUTHORIZED RESELLER",
    offerTag: "UP TO $400 OFF FLAGSHIP LAPTOPS",
    cta: "GRAB LIMITED TECH DEALS",
    contactText: "TECH ZONE MALL · EXPRESS 2-HOUR HOME DELIVERY",
    content: {
      brand: "NEXUS TECH SUPERSTORE",
      headline: "NEXT-GEN TECH IS HERE",
      subhead: "AI-powered ultrabooks, OLED cinema displays, noise-canceling audio, and smart home appliances.",
      quote: "SMARTER LIVING · UNBEATABLE PRICES",
      steps: [
        { step: "01", title: "0% APR Financing", desc: "Flexible 12 to 24 month interest-free payment options." },
        { step: "02", title: "Trade-In & Save", desc: "Get instant credit for your old smartphone or laptop." },
        { step: "03", title: "Free Tech Setup", desc: "In-store data migration and device configuration." },
      ],
    }
  },

  furniture_shop: {
    id: "furniture_shop",
    name: "Furniture Shop",
    category: "retail",
    tagline: "Scandinavian Minimalist, Teak Wood & Modern Living",
    fonts: {
      headline: "'Outfit', 'Playfair Display', sans-serif",
      subhead: "'Inter', sans-serif",
      accent: "'Montserrat', sans-serif",
      letterSpacing: "1px",
      uppercase: true,
    },
    layouts: ["arch-medallion-showcase", "luxury-framed-editorial", "asymmetric-card-grid"],
    palettes: [
      { name: "Warm Walnut", primary: "#b45309", secondary: "#292524", accent: "#fef3c7", bg: "#fffdf9", text: "#292524", highlight: "#d97706" },
      { name: "Nordic Grey", primary: "#475569", secondary: "#1e293b", accent: "#e2e8f0", bg: "#f8fafc", text: "#0f172a", highlight: "#0284c7" },
    ],
    imagery: {
      hero: "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=800&q=80",
      fallbackText: "MODERN LIVING",
    },
    suggestedStickers: ["sticker-armchair", "sticker-peeled-organic", "sticker-badge-vip"],
    suggestedIcons: ["home", "heart", "sparkles", "truck"],
    badgeText: "HANDCRAFTED SOLID TIMBER",
    offerTag: "SPRING LIVING ROOM SALE 25% OFF",
    cta: "EXPLORE SHOWROOM COLLECTIONS",
    contactText: "VISIT OUR 20,000 SQ FT DESIGN STUDIO · WWW.LIVEMODERN.COM",
    content: {
      brand: "KROMA HOME LIVING",
      headline: "DESIGNED FOR LIVING BEAUTIFULLY",
      subhead: "Top-grain leather sectionals, solid white oak dining tables, and modular architectural shelving.",
      quote: "COMFORT · CRAFTSMANSHIP · ENDURING DESIGN",
      steps: [
        { step: "01", title: "Custom Upholstery", desc: "Select from over 120 stain-resistant performance fabrics." },
        { step: "02", title: "White Glove Delivery", desc: "Full assembly and packaging removal right in your home." },
        { step: "03", title: "10-Year Frame Warranty", desc: "Kiln-dried hardwood frames built to last decades." },
      ],
    }
  },

  // ── HEALTHCARE & WELLNESS ──────────────────────────────────────────────────
  hospital: {
    id: "hospital",
    name: "Hospital",
    category: "healthcare",
    tagline: "Multispeciality Medical Institute, Robotic Surgery & ICU",
    fonts: {
      headline: "'Montserrat', 'Outfit', sans-serif",
      subhead: "'Inter', sans-serif",
      accent: "'Roboto', sans-serif",
      letterSpacing: "1px",
      uppercase: true,
    },
    layouts: ["asymmetric-card-grid", "arch-medallion-showcase", "minimalist-swiss"],
    palettes: [
      { name: "Clinical Teal", primary: "#0d9488", secondary: "#042f2e", accent: "#ccfbf1", bg: "#f0fdfa", text: "#042f2e", highlight: "#14b8a6" },
      { name: "Trust Cobalt", primary: "#0284c7", secondary: "#0f172a", accent: "#e0f2fe", bg: "#ffffff", text: "#0f172a", highlight: "#38bdf8" },
      { name: "Medical Navy", primary: "#2563eb", secondary: "#1e1b4b", accent: "#dbeafe", bg: "#f8fafc", text: "#1e1b4b", highlight: "#60a5fa" },
    ],
    imagery: {
      hero: "https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&w=800&q=80",
      fallbackText: "MEDICAL CARE",
    },
    suggestedStickers: ["sticker-stethoscope", "sticker-medical-cross", "sticker-heart-pulse"],
    suggestedIcons: ["activity", "heart", "shield", "clock"],
    badgeText: "JCI ACCREDITED EXCELLENCE",
    offerTag: "24/7 EMERGENCY & TRAUMA ICU",
    cta: "BOOK APPOINTMENT WITH SPECIALIST",
    contactText: "24/7 HELPLINE: 1800 999 4325 · MEDICAL CAMPUS",
    content: {
      brand: "AURACARE HEALTH INSTITUTE",
      headline: "PRECISION CLINICAL CARE",
      subhead: "Board-certified surgical directors, rapid diagnostic imaging, and compassionate patient rehabilitation.",
      quote: "YOUR HEALTH IS OUR GREATEST COMMITMENT",
      steps: [
        { step: "01", title: "Robotic Surgery", desc: "Minimally invasive operations ensuring rapid recovery." },
        { step: "02", title: "Comprehensive Diagnostics", desc: "Ultra-high tesla MRI, CT scans, and same-day lab tests." },
        { step: "03", title: "Cardiac & Neuro ICU", desc: "Dedicated round-the-clock intensive specialist monitoring." },
      ],
    }
  },

  clinic: {
    id: "clinic",
    name: "Clinic",
    category: "healthcare",
    tagline: "Dental Care, Dermatology & Outpatient Consultation",
    fonts: {
      headline: "'Outfit', 'Poppins', sans-serif",
      subhead: "'Inter', sans-serif",
      accent: "'Montserrat', sans-serif",
      letterSpacing: "0.5px",
      uppercase: true,
    },
    layouts: ["arch-medallion-showcase", "asymmetric-card-grid", "minimalist-swiss"],
    palettes: [
      { name: "Cyan Pure", primary: "#06b6d4", secondary: "#164e63", accent: "#cffafe", bg: "#ecfeff", text: "#164e63", highlight: "#0891b2" },
      { name: "Teal Glow", primary: "#0d9488", secondary: "#134e4a", accent: "#99f6e4", bg: "#ffffff", text: "#134e4a", highlight: "#14b8a6" },
    ],
    imagery: {
      hero: "https://images.unsplash.com/photo-1629909613654-28e377c37b09?auto=format&fit=crop&w=800&q=80",
      fallbackText: "DENTAL CARE",
    },
    suggestedStickers: ["sticker-tooth", "sticker-peeled-star", "sticker-medical-cross"],
    suggestedIcons: ["smile", "shield", "sparkles", "calendar"],
    badgeText: "PAIN-FREE MODERN DENTISTRY",
    offerTag: "FREE DIGITAL SMILE SCAN",
    cta: "SCHEDULE YOUR CONSULTATION",
    contactText: "CALL (555) 789-SMILE · SUITE 300 CLINIC TOWER",
    content: {
      brand: "LUMINA DENTAL & COSMETIC",
      headline: "A HEALTHIER, BRIGHTER SMILE",
      subhead: "Invisible clear aligners, laser teeth whitening, dental implants, and gentle preventive care.",
      quote: "GENTLE TOUCH · RADIANT RESULTS",
      steps: [
        { step: "01", title: "3D Digital Scan", desc: "Instant virtual simulation of your straightened smile." },
        { step: "02", title: "Laser Whitening", desc: "Safe, 45-minute treatment lightening teeth up to 8 shades." },
        { step: "03", title: "Gentle Cleaning", desc: "Ultrasonic technology for a painless, spotless hygiene clean." },
      ],
    }
  },

  spa: {
    id: "spa",
    name: "Spa",
    category: "healthcare",
    tagline: "Hydrotherapy, Aromatherapy & Deep Restorative Rituals",
    fonts: {
      headline: "'Playfair Display', 'Cinzel', serif",
      subhead: "'Lora', serif",
      accent: "'Montserrat', sans-serif",
      letterSpacing: "1.5px",
      uppercase: true,
    },
    layouts: ["arch-medallion-showcase", "luxury-framed-editorial", "minimalist-swiss"],
    palettes: [
      { name: "Sage Tranquil", primary: "#059669", secondary: "#064e3b", accent: "#d1fae5", bg: "#f0fdf4", text: "#064e3b", highlight: "#10b981" },
      { name: "Rose Quartz", primary: "#be185d", secondary: "#500724", accent: "#fce7f3", bg: "#fff1f2", text: "#500724", highlight: "#f472b6" },
      { name: "Warm Amber Sand", primary: "#b45309", secondary: "#292524", accent: "#fef3c7", bg: "#fffdfa", text: "#292524", highlight: "#d97706" },
    ],
    imagery: {
      hero: "https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=800&q=80",
      fallbackText: "WELLNESS SPA",
    },
    suggestedStickers: ["sticker-lotus", "sticker-peeled-organic", "sticker-essential-oil"],
    suggestedIcons: ["heart", "sun", "sparkles", "droplet"],
    badgeText: "HOLISTIC RESTORATIVE THERAPY",
    offerTag: "COMPLIMENTARY FACIAL WITH FULL MASSAGE",
    cta: "RESERVE RETREAT EXPERIENCE",
    contactText: "DAILY: 9 AM - 9 PM · WWW.SERENITYSPA.COM",
    content: {
      brand: "SERENITY BOTANICAL SPA",
      headline: "DISCOVER INNER TRANQUILITY",
      subhead: "Hot stone volcanic massages, organic rose quartz facials, and cedar hydrotherapy plunge pools.",
      quote: "RESTORE · REBALANCE · REJUVENATE",
      steps: [
        { step: "01", title: "Deep Tissue Massage", desc: "Warm arnica oils to melt away chronic muscular tension." },
        { step: "02", title: "Organic Botanical Facial", desc: "Antioxidant cellular serums restoring a youthful glow." },
        { step: "03", title: "Herbal Steam Sanctuary", desc: "Eucalyptus mist chamber opening pores and clearing breath." },
      ],
    }
  },

  salon: {
    id: "salon",
    name: "Salon",
    category: "healthcare",
    tagline: "Balayage, Precision Cuts & Luxury Hair Care",
    fonts: {
      headline: "'Montserrat', 'Playfair Display', sans-serif",
      subhead: "'Inter', sans-serif",
      accent: "'Poppins', sans-serif",
      letterSpacing: "1px",
      uppercase: true,
    },
    layouts: ["split-diagonal-hero", "arch-medallion-showcase", "luxury-framed-editorial"],
    palettes: [
      { name: "Blush Noir", primary: "#ec4899", secondary: "#18181b", accent: "#fce7f3", bg: "#09090b", text: "#ffffff", highlight: "#f472b6" },
      { name: "Gold Chic", primary: "#d97706", secondary: "#1c1917", accent: "#fef3c7", bg: "#ffffff", text: "#1c1917", highlight: "#f59e0b" },
    ],
    imagery: {
      hero: "https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=800&q=80",
      fallbackText: "HAIR SALON",
    },
    suggestedStickers: ["sticker-scissors", "sticker-hairdryer", "sticker-peeled-star"],
    suggestedIcons: ["scissors", "sparkles", "smile", "calendar"],
    badgeText: "MASTER COLORISTS & STYLISTS",
    offerTag: "25% OFF FIRST COLOR & BLOWOUT",
    cta: "BOOK YOUR STYLIST ONLINE",
    contactText: "+1 (555) 321-GLAM · SOHO DESIGN DISTRICT",
    content: {
      brand: "VELOCE HAIR ATELIER",
      headline: "HAUTE COUTURE HAIR & BEAUTY",
      subhead: "Custom dimensional balayage, keratin smoothing treatments, and runway precision haircuts.",
      quote: "BOLD EXPRESSION · IMPECCABLE GLOSS",
      steps: [
        { step: "01", title: "Custom Color Consultation", desc: "Skin undertone matching and custom gloss formulations." },
        { step: "02", title: "Bond Building Treatment", desc: "Olaplex deep structural repair leaving strands silk-soft." },
        { step: "03", title: "Signature Blowout", desc: "Voluminous bouncy finish lasting for up to 4 days." },
      ],
    }
  },

  // ── REAL ESTATE & HOME ──────────────────────────────────────────────────────
  real_estate: {
    id: "real_estate",
    name: "Real Estate",
    category: "realestate",
    tagline: "Prime Residences, Architectural Villas & Investment Assets",
    fonts: {
      headline: "'Cinzel', 'Outfit', serif",
      subhead: "'Inter', sans-serif",
      accent: "'Montserrat', sans-serif",
      letterSpacing: "1.5px",
      uppercase: true,
    },
    layouts: ["luxury-framed-editorial", "asymmetric-card-grid", "split-diagonal-hero"],
    palettes: [
      { name: "Architectural Navy", primary: "#0284c7", secondary: "#0f172a", accent: "#e0f2fe", bg: "#0f172a", text: "#f8fafc", highlight: "#38bdf8" },
      { name: "Warm Slate & Gold", primary: "#d97706", secondary: "#1c1917", accent: "#fef3c7", bg: "#ffffff", text: "#1c1917", highlight: "#f59e0b" },
      { name: "Forest Estate", primary: "#047857", secondary: "#064e3b", accent: "#d1fae5", bg: "#064e3b", text: "#ecfdf5", highlight: "#10b981" },
    ],
    imagery: {
      hero: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=800&q=80",
      fallbackText: "LUXURY REALTY",
    },
    suggestedStickers: ["sticker-house-key", "sticker-badge-vip", "sticker-peeled-star"],
    suggestedIcons: ["home", "map-pin", "dollar-sign", "shield"],
    badgeText: "EXCLUSIVE WATERFRONT RESIDENCES",
    offerTag: "STARTING FROM $1.25M",
    cta: "SCHEDULE PRIVATE PROPERTY TOUR",
    contactText: "PRIVATE ADVISOR: +1 (800) 450-PROP · WWW.VANGUARDREALTY.COM",
    content: {
      brand: "VANGUARD LUXURY PROPERTIES",
      headline: "TIMELESS COASTAL LIVING",
      subhead: "Architectural residences with floor-to-ceiling glass, private boat slips, and bespoke Italian kitchens.",
      quote: "PRESTIGE · PRIVACY · UNMATCHED VIEWS",
      steps: [
        { step: "01", title: "Panoramic Bay Views", desc: "Unobstructed sunrise and sunset horizons over deep water." },
        { step: "02", title: "Smart Home Automation", desc: "Integrated Crestron climate, security and acoustic systems." },
        { step: "03", title: "Private Marina Slip", desc: "Accommodates yachts up to 65 ft with deepwater access." },
      ],
    }
  },

  construction: {
    id: "construction",
    name: "Construction",
    category: "realestate",
    tagline: "Commercial Building, Civil Engineering & Project Delivery",
    fonts: {
      headline: "'Oswald', 'Impact', sans-serif",
      subhead: "'Inter', sans-serif",
      accent: "'Montserrat', sans-serif",
      letterSpacing: "1.5px",
      uppercase: true,
    },
    layouts: ["split-diagonal-hero", "bold-starburst-promo", "brutalist-block-poster"],
    palettes: [
      { name: "Safety Yellow & Slate", primary: "#eab308", secondary: "#0f172a", accent: "#fef08a", bg: "#0f172a", text: "#ffffff", highlight: "#f97316" },
      { name: "Industrial Steel", primary: "#f97316", secondary: "#18181b", accent: "#fdba74", bg: "#09090b", text: "#ffffff", highlight: "#eab308" },
    ],
    imagery: {
      hero: "https://images.unsplash.com/photo-1541888946425-d0fbb186c5f7?auto=format&fit=crop&w=800&q=80",
      fallbackText: "CONSTRUCTION",
    },
    suggestedStickers: ["sticker-hard-hat", "sticker-crane", "sticker-blueprint"],
    suggestedIcons: ["tool", "shield", "check-circle", "clock"],
    badgeText: "ISO 9001 CERTIFIED CONTRACTORS",
    offerTag: "FREE SITE ESTIMATE & 3D BLUEPRINT",
    cta: "REQUEST PROJECT TENDER CONSULTATION",
    contactText: "COMMERCIAL INQUIRIES: +1 (800) BUILD-PRO · USA",
    content: {
      brand: "VERTEX ENGINEERING & INFRASTRUCTURE",
      headline: "BUILDING THE FUTURE OF CITIES",
      subhead: "Turnkey structural steel construction, sustainable LEED architecture, and master civil contracting.",
      quote: "ENGINEERED WITH RIGOR · DELIVERED ON TIME",
      steps: [
        { step: "01", title: "3D BIM Modeling", desc: "Zero-clash structural coordination prior to ground break." },
        { step: "02", title: "LEED Gold Standards", desc: "Energy-efficient envelopes and recycled steel fabrication." },
        { step: "03", title: "Zero Incident Record", desc: "Over 2 million consecutive hours of certified safety." },
      ],
    }
  },

  interior_design: {
    id: "interior_design",
    name: "Interior Design",
    category: "realestate",
    tagline: "Bespoke Spatial Design, Materiality & Lighting",
    fonts: {
      headline: "'Outfit', 'Playfair Display', serif",
      subhead: "'Inter', sans-serif",
      accent: "'Montserrat', sans-serif",
      letterSpacing: "1px",
      uppercase: true,
    },
    layouts: ["luxury-framed-editorial", "arch-medallion-showcase", "asymmetric-card-grid"],
    palettes: [
      { name: "Warm Terracotta", primary: "#c2410c", secondary: "#292524", accent: "#fed7aa", bg: "#fffdf9", text: "#292524", highlight: "#ea580c" },
      { name: "Limestone Minimal", primary: "#78716c", secondary: "#1c1917", accent: "#f5f5f4", bg: "#fafaf9", text: "#1c1917", highlight: "#b45309" },
    ],
    imagery: {
      hero: "https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=800&q=80",
      fallbackText: "INTERIOR STUDIO",
    },
    suggestedStickers: ["sticker-lamp", "sticker-peeled-star", "sticker-blueprint"],
    suggestedIcons: ["home", "eye", "sparkles", "feather"],
    badgeText: "ARCHITECTURAL DIGEST FEATURED",
    offerTag: "COMPLIMENTARY MOODBOARD & 3D RENDERS",
    cta: "BOOK SPATIAL DESIGN CONSULTATION",
    contactText: "STUDIO: DESIGN DISTRICT · WWW.ATELIERKROMA.COM",
    content: {
      brand: "ATELIER KROMA SPATIAL DESIGN",
      headline: "SPACES THAT INSPIRE LIFE",
      subhead: "Custom acoustic woodwork, organic travertine stones, and curated European architectural fixtures.",
      quote: "PROPORTION · LIGHT · SOULFUL TEXTURES",
      steps: [
        { step: "01", title: "Concept Moodboard", desc: "Curated tactile material palettes and natural lighting studies." },
        { step: "02", title: "Photoreal 3D Virtual Renders", desc: "Walk through your finished home before ordering a single item." },
        { step: "03", title: "Bespoke Furnishing", desc: "Custom millwork and Italian lighting made to measure." },
      ],
    }
  },

  // ── CORPORATE & TECH ────────────────────────────────────────────────────────
  corporate: {
    id: "corporate",
    name: "Corporate",
    category: "corporate",
    tagline: "Global Enterprise Strategy, Annual Summit & Governance",
    fonts: {
      headline: "'Montserrat', 'Inter', sans-serif",
      subhead: "'Inter', sans-serif",
      accent: "'Space Grotesk', sans-serif",
      letterSpacing: "1px",
      uppercase: true,
    },
    layouts: ["event-ticket-pass", "asymmetric-card-grid", "split-diagonal-hero"],
    palettes: [
      { name: "Executive Navy", primary: "#0284c7", secondary: "#0f172a", accent: "#38bdf8", bg: "#0f172a", text: "#ffffff", highlight: "#0ea5e9" },
      { name: "Clean Slate", primary: "#2563eb", secondary: "#1e293b", accent: "#93c5fd", bg: "#ffffff", text: "#0f172a", highlight: "#1d4ed8" },
    ],
    imagery: {
      hero: "https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=800&q=80",
      fallbackText: "SUMMIT 2026",
    },
    suggestedStickers: ["sticker-badge-vip", "sticker-award-ribbon", "sticker-briefcase"],
    suggestedIcons: ["briefcase", "calendar", "users", "globe"],
    badgeText: "ANNUAL LEADERSHIP SUMMIT",
    offerTag: "KEYNOTE PASSES ON SALE",
    cta: "SECURE YOUR SUMMIT PASS",
    contactText: "CONVENTION CENTER · REGISTRATION@BORCELLECORP.COM",
    content: {
      brand: "BORCELLE GLOBAL LEADERSHIP",
      headline: "2026 ENTERPRISE SUMMIT",
      subhead: "Connecting Fortune 500 executive directors, tech innovators, and global venture partners.",
      quote: "VISION · CAPITAL · EXPONENTIAL IMPACT",
      steps: [
        { step: "01", title: "C-Suite Keynotes", desc: "Actionable strategic forecasts on AI, energy and markets." },
        { step: "02", title: "Networking Roundtables", desc: "Closed-door breakout pods with industry leaders." },
        { step: "03", title: "Gala Dinner", desc: "Formal executive networking and annual leadership honors." },
      ],
    }
  },

  it_company: {
    id: "it_company",
    name: "IT Company",
    category: "corporate",
    tagline: "Cloud Architecture, DevOps, Cybersecurity & AI Systems",
    fonts: {
      headline: "'Space Grotesk', 'Outfit', sans-serif",
      subhead: "'Inter', sans-serif",
      accent: "'Roboto', sans-serif",
      letterSpacing: "1px",
      uppercase: true,
    },
    layouts: ["floating-glass-capsule", "split-diagonal-hero", "brutalist-block-poster"],
    palettes: [
      { name: "Cyber Mesh", primary: "#06b6d4", secondary: "#030712", accent: "#67e8f9", bg: "#030712", text: "#f0fdfa", highlight: "#3b82f6" },
      { name: "Matrix Emerald", primary: "#10b981", secondary: "#064e3b", accent: "#6ee7b7", bg: "#022c22", text: "#ecfdf5", highlight: "#06b6d4" },
    ],
    imagery: {
      hero: "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=800&q=80",
      fallbackText: "CLOUD TECH",
    },
    suggestedStickers: ["sticker-cloud-tech", "sticker-microchip", "sticker-shield-security"],
    suggestedIcons: ["cpu", "cloud", "lock", "terminal"],
    badgeText: "SOC2 TYPE II CERTIFIED",
    offerTag: "FREE INFRASTRUCTURE SECURITY AUDIT",
    cta: "SCHEDULE ARCHITECTURE DISCOVERY",
    contactText: "ENTERPRISE CLOUD · WWW.NEXUSSYSTEMS.IO",
    content: {
      brand: "NEXUS CLOUD & CYBER INFRASTRUCTURE",
      headline: "SCALE YOUR CLOUD SECURELY",
      subhead: "Autonomous Kubernetes orchestration, zero-trust cybersecurity, and high-concurrency microservice meshes.",
      quote: "99.999% UPTIME · ENTERPRISE SLA",
      steps: [
        { step: "01", title: "Cloud Migration", desc: "Zero-downtime database and container workloads transition." },
        { step: "02", title: "Zero-Trust Security", desc: "Automated vulnerability hunting and pen-testing compliance." },
        { step: "03", title: "24/7 SRE NOC", desc: "Dedicated DevOps engineers monitoring latency around the globe." },
      ],
    }
  },

  technology: {
    id: "technology",
    name: "Technology",
    category: "corporate",
    tagline: "Autonomous Agent AI, Neural Networks & Machine Learning",
    fonts: {
      headline: "'Space Grotesk', 'Montserrat', sans-serif",
      subhead: "'Inter', sans-serif",
      accent: "'Outfit', sans-serif",
      letterSpacing: "1px",
      uppercase: true,
    },
    layouts: ["floating-glass-capsule", "brutalist-block-poster", "split-diagonal-hero"],
    palettes: [
      { name: "Quantum Violet", primary: "#a855f7", secondary: "#0f172a", accent: "#c084fc", bg: "#090d16", text: "#faf5ff", highlight: "#38bdf8" },
      { name: "Hyper Cyan", primary: "#06b6d4", secondary: "#020617", accent: "#67e8f9", bg: "#020617", text: "#f8fafc", highlight: "#a855f7" },
    ],
    imagery: {
      hero: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=800&q=80",
      fallbackText: "AI INTELLIGENCE",
    },
    suggestedStickers: ["sticker-ai-spark", "sticker-microchip", "sticker-badge-vip"],
    suggestedIcons: ["cpu", "zap", "activity", "terminal"],
    badgeText: "NEXT-GEN NEURAL RUNTIME",
    offerTag: "START FREE DEVELOPER TIER",
    cta: "DEPLOY FIRST AGENT IN 60 SECONDS",
    contactText: "DOCS & API KEY: DEVELOPER.AI-AGENTS.TECH",
    content: {
      brand: "SYNAPSE AI COMPUTING",
      headline: "THE FUTURE OF AUTONOMOUS AGENTS",
      subhead: "Multi-agent orchestration, ultra-low latency inference, and decentralized reasoning pipelines.",
      quote: "INFINITE COMPUTE · REAL-TIME INTELLIGENCE",
      steps: [
        { step: "01", title: "Sub-10ms Inference", desc: "Edge deployment across 280 global latency regions." },
        { step: "02", title: "Zero Code Connectors", desc: "Plug directly into Postgres, GitHub, Slack and Stripe." },
        { step: "03", title: "Self-Healing Workflows", desc: "Automatic error interception and resilient fallback loops." },
      ],
    }
  },

  recruitment: {
    id: "recruitment",
    name: "Recruitment",
    category: "corporate",
    tagline: "Career Openings, Culture, Benefits & Talent Acquisition",
    fonts: {
      headline: "'Montserrat', 'Outfit', sans-serif",
      subhead: "'Inter', sans-serif",
      accent: "'Space Grotesk', sans-serif",
      letterSpacing: "1px",
      uppercase: true,
    },
    layouts: ["asymmetric-card-grid", "split-diagonal-hero", "minimalist-swiss"],
    palettes: [
      { name: "Talent Sky", primary: "#0284c7", secondary: "#0f172a", accent: "#bae6fd", bg: "#ffffff", text: "#0f172a", highlight: "#38bdf8" },
      { name: "Bold Plum", primary: "#9333ea", secondary: "#1e1b4b", accent: "#e9d5ff", bg: "#faf5ff", text: "#1e1b4b", highlight: "#c084fc" },
    ],
    imagery: {
      hero: "https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=800&q=80",
      fallbackText: "WE ARE HIRING",
    },
    suggestedStickers: ["sticker-peeled-star", "sticker-megaphone", "sticker-badge-vip"],
    suggestedIcons: ["users", "award", "briefcase", "check-circle"],
    badgeText: "JOIN OUR WORLD-CLASS TEAM",
    offerTag: "COMPETITIVE EQUITY & REMOTE WORK",
    cta: "APPLY NOW · VIEW ALL ROLES",
    contactText: "SEND RESUMES TO: CAREERS@COMPANY.COM",
    content: {
      brand: "LICERIA GLOBAL LABS",
      headline: "WE ARE HIRING TALENT",
      subhead: "We are expanding our product, engineering, design and go-to-market teams worldwide.",
      quote: "WORK ON WHAT MATTERS · THRIVE TOGETHER",
      steps: [
        { step: "01", title: "Senior Full-Stack Engineer", desc: "React, Node.js, distributed databases & cloud scaling." },
        { step: "02", title: "Staff Product Designer", desc: "Vector systems, interactive prototypes & design tokens." },
        { step: "03", title: "Enterprise Growth Director", desc: "SaaS revenue funnels, customer success & expansion." },
      ],
    }
  },

  product_launch: {
    id: "product_launch",
    name: "Product Launch",
    category: "corporate",
    tagline: "Hardware Reveal, Kickstarter Debut & VIP Pre-Orders",
    fonts: {
      headline: "'Space Grotesk', 'Impact', sans-serif",
      subhead: "'Inter', sans-serif",
      accent: "'Montserrat', sans-serif",
      letterSpacing: "1.5px",
      uppercase: true,
    },
    layouts: ["bold-starburst-promo", "split-diagonal-hero", "floating-glass-capsule"],
    palettes: [
      { name: "Neon Voltage", primary: "#84cc16", secondary: "#09090b", accent: "#bef264", bg: "#09090b", text: "#ffffff", highlight: "#f59e0b" },
      { name: "Cyan Shock", primary: "#06b6d4", secondary: "#030712", accent: "#a5f3fc", bg: "#020617", text: "#ffffff", highlight: "#3b82f6" },
    ],
    imagery: {
      hero: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80",
      fallbackText: "NEW LAUNCH",
    },
    suggestedStickers: ["sticker-peeled-sale", "sticker-lightning", "sticker-badge-vip"],
    suggestedIcons: ["zap", "star", "tag", "gift"],
    badgeText: "WORLD PREMIERE REVEAL",
    offerTag: "EARLY SUPPORTER 35% OFF",
    cta: "PRE-ORDER WITH FOUNDERS PERK",
    contactText: "SHIPS WORLDWIDE FALL 2026 · WWW.LAUNCHPREVIEW.COM",
    content: {
      brand: "AURA ACOUSTICS LAB",
      headline: "MEET THE AURA PRO ONE",
      subhead: "Planar magnetic wireless transducers, lossless spatial audio, and 48-hour aerospace titanium chassis.",
      quote: "PURE SOUND · ZERO COMPROMISE",
      steps: [
        { step: "01", title: "Planar Driver Technology", desc: "Ultra-wide 5Hz to 52kHz acoustic dynamic range." },
        { step: "02", title: "Hybrid Adaptive ANC", desc: "6 microphones canceling ambient decibels seamlessly." },
        { step: "03", title: "Early Bird Guarantee", desc: "Custom engraved aluminum case and VIP warranty." },
      ],
    }
  },

  // ── EDUCATION & ACADEMY ────────────────────────────────────────────────────
  school: {
    id: "school",
    name: "School",
    category: "education",
    tagline: "Holistic Learning, STEM, Arts & Character Development",
    fonts: {
      headline: "'Outfit', 'Poppins', sans-serif",
      subhead: "'Inter', sans-serif",
      accent: "'Montserrat', sans-serif",
      letterSpacing: "0.5px",
      uppercase: true,
    },
    layouts: ["arch-medallion-showcase", "asymmetric-card-grid", "split-diagonal-hero"],
    palettes: [
      { name: "Collegiate Blue & Gold", primary: "#1d4ed8", secondary: "#1e3a8a", accent: "#facc15", bg: "#ffffff", text: "#1e3a8a", highlight: "#eab308" },
      { name: "Forest Academy", primary: "#15803d", secondary: "#14532d", accent: "#86efac", bg: "#f0fdf4", text: "#14532d", highlight: "#16a34a" },
    ],
    imagery: {
      hero: "https://images.unsplash.com/photo-1580582932707-520aed937b7b?auto=format&fit=crop&w=800&q=80",
      fallbackText: "ACADEMY",
    },
    suggestedStickers: ["sticker-grad-cap", "sticker-books", "sticker-award-ribbon"],
    suggestedIcons: ["book-open", "award", "users", "smile"],
    badgeText: "ADMISSIONS OPEN 2026-2027",
    offerTag: "SCHOLARSHIPS AVAILABLE",
    cta: "APPLY FOR CAMPUS TOUR TODAY",
    contactText: "OFFICE OF ADMISSIONS: (555) 789-LEARN · VALLEY CAMPUS",
    content: {
      brand: "VALLEY VIEW PREPARATORY SCHOOL",
      headline: "INSPIRING FUTURE LEADERS",
      subhead: "State-of-the-art STEM robotics laboratories, bilingual immersion, and championship athletics.",
      quote: "CURIOSITY · KINDNESS · EXCELLENCE",
      steps: [
        { step: "01", title: "Inquiry-Based STEM", desc: "Hands-on robotics, coding, and environmental science." },
        { step: "02", title: "Creative & Performing Arts", desc: "Orchestra, theater stage production & digital media labs." },
        { step: "03", title: "100% University Placement", desc: "Dedicated college counselors guiding every senior." },
      ],
    }
  },

  college: {
    id: "college",
    name: "College",
    category: "education",
    tagline: "Undergraduate Degrees, Research Labs & Campus Life",
    fonts: {
      headline: "'Cinzel', 'Montserrat', serif",
      subhead: "'Inter', sans-serif",
      accent: "'Playfair Display', serif",
      letterSpacing: "1px",
      uppercase: true,
    },
    layouts: ["asymmetric-card-grid", "luxury-framed-editorial", "split-diagonal-hero"],
    palettes: [
      { name: "Crimson College", primary: "#991b1b", secondary: "#450a0a", accent: "#fde047", bg: "#ffffff", text: "#450a0a", highlight: "#eab308" },
      { name: "Navy University", primary: "#1e3a8a", secondary: "#0f172a", accent: "#93c5fd", bg: "#ffffff", text: "#0f172a", highlight: "#3b82f6" },
    ],
    imagery: {
      hero: "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?auto=format&fit=crop&w=800&q=80",
      fallbackText: "COLLEGE",
    },
    suggestedStickers: ["sticker-grad-cap", "sticker-trophy-gold", "sticker-badge-vip"],
    suggestedIcons: ["graduation-cap", "compass", "book", "award"],
    badgeText: "TOP RANKED REGIONAL UNIVERSITY",
    offerTag: "APPLY BY NOV 15 FOR MERIT GRANTS",
    cta: "SUBMIT YOUR ONLINE APPLICATION",
    contactText: "ADMISSIONS@WESTLAKECOMMUNITY.EDU · (800) 234-UNIV",
    content: {
      brand: "WESTLAKE UNIVERSITY",
      headline: "KNOWLEDGE THAT TRANSFORMS",
      subhead: "Over 85 majors in engineering, business, fine arts & pre-med with guaranteed internship placement.",
      quote: "EMPOWERING MINDS · SHAPING TOMORROWS",
      steps: [
        { step: "01", title: "Undergraduate Research", desc: "Over $40M in funded laboratories accessible to undergraduates." },
        { step: "02", title: "Global Study Abroad", desc: "Partner exchange campuses in Tokyo, London, and Paris." },
        { step: "03", title: "Vibrant Campus Life", desc: "Over 200 student organizations, clubs, and NCAA sports." },
      ],
    }
  },

  coaching_centre: {
    id: "coaching_centre",
    name: "Coaching Centre",
    category: "education",
    tagline: "Competitive Exams, IIT-JEE, NEET, SAT & Board Mastery",
    fonts: {
      headline: "'Oswald', 'Outfit', sans-serif",
      subhead: "'Inter', sans-serif",
      accent: "'Montserrat', sans-serif",
      letterSpacing: "1px",
      uppercase: true,
    },
    layouts: ["bold-starburst-promo", "split-diagonal-hero", "asymmetric-card-grid"],
    palettes: [
      { name: "Scholar Navy & Orange", primary: "#f97316", secondary: "#1e3a8a", accent: "#fed7aa", bg: "#ffffff", text: "#1e3a8a", highlight: "#ea580c" },
      { name: "Success Emerald", primary: "#059669", secondary: "#064e3b", accent: "#a7f3d0", bg: "#f0fdf4", text: "#064e3b", highlight: "#10b981" },
    ],
    imagery: {
      hero: "https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=800&q=80",
      fallbackText: "COACHING HUB",
    },
    suggestedStickers: ["sticker-peeled-star", "sticker-books", "sticker-trophy-gold"],
    suggestedIcons: ["award", "zap", "check-circle", "clock"],
    badgeText: "TOP 1% RANK GUARANTEE CRASH COURSE",
    offerTag: "FREE SCHOLARSHIP DIAGNOSTIC TEST",
    cta: "ENROLL FOR UPCOMING BATCH",
    contactText: "+91 98765 43210 · CENTRAL TOWER CAMPUS",
    content: {
      brand: "APEX CAREER ACADEMY",
      headline: "CRACK COMPETITIVE EXAMS WITH CONFIDENCE",
      subhead: "Daily mock tests, personalized rank tracking, and mentorship by former top rankers and PhD faculty.",
      quote: "DEDICATION · STRATEGY · VICTORY",
      steps: [
        { step: "01", title: "Daily Practice Problem Sets", desc: "Over 15,000 curated questions with detailed video solutions." },
        { step: "02", title: "1-on-1 Doubt Resolution", desc: "Dedicated mentor stations available 8 am to 9 pm daily." },
        { step: "03", title: "All-India Mock Series", desc: "Simulated computer-based testing mirroring exam conditions." },
      ],
    }
  },

  education: {
    id: "education",
    name: "Education",
    category: "education",
    tagline: "Online Certificates, Coding Bootcamps & Professional Upskilling",
    fonts: {
      headline: "'Space Grotesk', 'Outfit', sans-serif",
      subhead: "'Inter', sans-serif",
      accent: "'Montserrat', sans-serif",
      letterSpacing: "1px",
      uppercase: true,
    },
    layouts: ["floating-glass-capsule", "minimalist-swiss", "split-diagonal-hero"],
    palettes: [
      { name: "Electric Indigo", primary: "#6366f1", secondary: "#1e1b4b", accent: "#a5b4fc", bg: "#1e1b4b", text: "#e0e7ff", highlight: "#818cf8" },
      { name: "Modern Teal", primary: "#0d9488", secondary: "#042f2e", accent: "#99f6e4", bg: "#ffffff", text: "#042f2e", highlight: "#14b8a6" },
    ],
    imagery: {
      hero: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=800&q=80",
      fallbackText: "LEARN TECH",
    },
    suggestedStickers: ["sticker-peeled-star", "sticker-microchip", "sticker-books"],
    suggestedIcons: ["laptop", "terminal", "award", "sparkles"],
    badgeText: "ACCREDITED PROFESSIONAL CERTIFICATION",
    offerTag: "30% OFF ALL ENROLLMENTS THIS MONTH",
    cta: "ENROLL IN FREE INTRO MODULE",
    contactText: "JOIN OVER 50,000 GRADUATES · WWW.EDUTECHPRO.IO",
    content: {
      brand: "EDUTECH GLOBAL INSTITUTE",
      headline: "MASTER IN-DEMAND SKILLS",
      subhead: "Interactive software engineering, machine learning pipelines, and product leadership programs.",
      quote: "LEARN BY BUILDING · LEVEL UP YOUR CAREER",
      steps: [
        { step: "01", title: "Live Mentor Sessions", desc: "Weekly code teardowns and architectural masterclasses." },
        { step: "02", title: "Real Production Projects", desc: "Build full-stack applications deployed to live clouds." },
        { step: "03", title: "Hiring Partner Network", desc: "Direct interview pipelines with over 200 tech companies." },
      ],
    }
  },

  // ── EVENTS & ENTERTAINMENT ──────────────────────────────────────────────────
  event_management: {
    id: "event_management",
    name: "Event Management",
    category: "events",
    tagline: "Corporate Galas, Exhibitions, Weddings & Concert Stages",
    fonts: {
      headline: "'Montserrat', 'Playfair Display', sans-serif",
      subhead: "'Inter', sans-serif",
      accent: "'Poppins', sans-serif",
      letterSpacing: "1px",
      uppercase: true,
    },
    layouts: ["luxury-framed-editorial", "event-ticket-pass", "asymmetric-card-grid"],
    palettes: [
      { name: "Gala Midnight & Gold", primary: "#d97706", secondary: "#0f172a", accent: "#fde68a", bg: "#0f172a", text: "#ffffff", highlight: "#f59e0b" },
      { name: "Velvet Magenta", primary: "#c026d3", secondary: "#4c0519", accent: "#f5d0fe", bg: "#4c0519", text: "#fae8ff", highlight: "#e879f9" },
    ],
    imagery: {
      hero: "https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=800&q=80",
      fallbackText: "LIVE EVENT",
    },
    suggestedStickers: ["sticker-champagne", "sticker-confetti", "sticker-badge-vip"],
    suggestedIcons: ["calendar", "sparkles", "music", "map-pin"],
    badgeText: "PREMIER EVENT PLANNERS",
    offerTag: "BOOK 2026 EVENT FOR EARLY REBATE",
    cta: "REQUEST PROPOSAL & PORTFOLIO",
    contactText: "+1 (800) GALA-VIBE · NEW YORK & MIAMI",
    content: {
      brand: "ILLUMINA EVENT EXPERIENCES",
      headline: "SPECTACULAR UNFORGETTABLE MOMENTS",
      subhead: "Immersive audio-visual staging, luxury decor curation, and flawless celebrity production.",
      quote: "DREAM IT · DESIGN IT · CELEBRATE IT",
      steps: [
        { step: "01", title: "Spatial Stage Design", desc: "Custom lighting rigs, 3D mapping, and crystal clear sound." },
        { step: "02", title: "Gourmet Hospitality", desc: "Bespoke mixology and multi-course chef catering." },
        { step: "03", title: "VIP Concierge Protocol", desc: "Seamless red carpet check-in and security management." },
      ],
    }
  },

  wedding: {
    id: "wedding",
    name: "Wedding",
    category: "events",
    tagline: "Bridal Couture, Fairytale Venues & Romantic Nuptials",
    fonts: {
      headline: "'Cinzel', 'Playfair Display', serif",
      subhead: "'Lora', serif",
      accent: "'Montserrat', sans-serif",
      letterSpacing: "2px",
      uppercase: true,
    },
    layouts: ["luxury-framed-editorial", "arch-medallion-showcase", "minimalist-swiss"],
    palettes: [
      { name: "Blush Rose & Ivory", primary: "#be185d", secondary: "#831843", accent: "#fce7f3", bg: "#fffdf9", text: "#831843", highlight: "#f472b6" },
      { name: "Champagne Elegance", primary: "#b45309", secondary: "#292524", accent: "#fae8b3", bg: "#fffdfa", text: "#292524", highlight: "#d97706" },
      { name: "Sage Botanical", primary: "#047857", secondary: "#064e3b", accent: "#d1fae5", bg: "#f0fdf4", text: "#064e3b", highlight: "#10b981" },
    ],
    imagery: {
      hero: "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=800&q=80",
      fallbackText: "ROYAL WEDDING",
    },
    suggestedStickers: ["sticker-wedding-rings", "sticker-floral-garland", "sticker-champagne"],
    suggestedIcons: ["heart", "sparkles", "gift", "camera"],
    badgeText: "EXCLUSIVE LUXURY WEDDINGS",
    offerTag: "2026 BRIDAL DATES NOW OPEN",
    cta: "SCHEDULE BRIDAL CONSULTATION",
    contactText: "BELLA SPOSA ATELIER · HELLO@BELLASPOSAWEDDINGS.COM",
    content: {
      brand: "BELLA SPOSA WEDDING ATELIER",
      headline: "YOUR DREAM WEDDING AWAITS",
      subhead: "Floral installations, vintage ballroom ambiance, bespoke gown coordination, and timeless photography.",
      quote: "TWO HEARTS · ONE ETERNAL PROMISE",
      steps: [
        { step: "01", title: "Romantic Floral Arch", desc: "Fresh imported peonies, English garden roses and baby's breath." },
        { step: "02", title: "Full Coordination", desc: "Day-of bridal director ensuring every cue happens on time." },
        { step: "03", title: "Cinema Photography", desc: "Drone cinematography capturing heartfelt moments forever." },
      ],
    }
  },

  concert: {
    id: "concert",
    name: "Concert",
    category: "events",
    tagline: "Live Arena Tour, Indie Rock & Electronic Festival",
    fonts: {
      headline: "'Bebas Neue', 'Impact', sans-serif",
      subhead: "'Space Grotesk', sans-serif",
      accent: "'Montserrat', sans-serif",
      letterSpacing: "2px",
      uppercase: true,
    },
    layouts: ["event-ticket-pass", "split-diagonal-hero", "bold-starburst-promo"],
    palettes: [
      { name: "Neon Acid", primary: "#a855f7", secondary: "#09090b", accent: "#f472b6", bg: "#09090b", text: "#ffffff", highlight: "#22d3ee" },
      { name: "Electric Fire", primary: "#ef4444", secondary: "#030712", accent: "#fbbf24", bg: "#000000", text: "#ffffff", highlight: "#f97316" },
    ],
    imagery: {
      hero: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&w=800&q=80",
      fallbackText: "LIVE CONCERT",
    },
    suggestedStickers: ["sticker-guitar", "sticker-headphones", "sticker-badge-vip"],
    suggestedIcons: ["music", "volume-2", "calendar", "map-pin"],
    badgeText: "ONE NIGHT ONLY ARENA TOUR",
    offerTag: "EARLY BIRD PASSES FROM $49",
    cta: "GET YOUR TICKETS ON TICKETMESH",
    contactText: "METRO COLISEUM ARENA · DOORS OPEN 7:00 PM",
    content: {
      brand: "SONIC HORIZONS LIVE",
      headline: "SUMMER STADIUM SOUNDWAVE",
      subhead: "Headlining performances by international platinum chart-toppers with laser pyrotechnics and spatial surround audio.",
      quote: "FEEL THE BASS · LIVE THE ENERGY",
      steps: [
        { step: "01", title: "Main Stage Headliner", desc: "2.5-hour exclusive greatest hits live spectacle." },
        { step: "02", title: "Laser Pyrotechnics", desc: "Synchronized stadium cryo jets and aerial lighting." },
        { step: "03", title: "VIP Pit Access", desc: "Front-row standing wristbands with private bar access." },
      ],
    }
  },

  music: {
    id: "music",
    name: "Music",
    category: "events",
    tagline: "Music Academy, Instrument Classes & Audio Production",
    fonts: {
      headline: "'Outfit', 'Montserrat', sans-serif",
      subhead: "'Inter', sans-serif",
      accent: "'Poppins', sans-serif",
      letterSpacing: "1px",
      uppercase: true,
    },
    layouts: ["split-diagonal-hero", "arch-medallion-showcase", "minimalist-swiss"],
    palettes: [
      { name: "Indigo Sound", primary: "#6366f1", secondary: "#1e1b4b", accent: "#c7d2fe", bg: "#1e1b4b", text: "#ffffff", highlight: "#a855f7" },
      { name: "Golden Horn", primary: "#d97706", secondary: "#1c1917", accent: "#fef3c7", bg: "#1c1917", text: "#fef3c7", highlight: "#f59e0b" },
    ],
    imagery: {
      hero: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=800&q=80",
      fallbackText: "MUSIC SCHOOL",
    },
    suggestedStickers: ["sticker-musical-note", "sticker-guitar", "sticker-peeled-star"],
    suggestedIcons: ["music", "headphones", "mic", "award"],
    badgeText: "CERTIFIED CONSERVATORY FACULTY",
    offerTag: "FREE 30-MIN TRIAL LESSON",
    cta: "ENROLL IN MUSIC LESSONS",
    contactText: "+1 (800) HARMONY · WWW.HARMONYMUSICACADEMY.COM",
    content: {
      brand: "HARMONY MUSIC ACADEMY",
      headline: "DISCOVER YOUR MUSICAL VOICE",
      subhead: "Piano, acoustic guitar, violin, drum kit and digital audio production for all ages and skill levels.",
      quote: "PASSION · EXPRESSION · MASTERY",
      steps: [
        { step: "01", title: "Individual Mentorship", desc: "Tailored repertoire matching classical or modern styles." },
        { step: "02", title: "Acoustic Recitals", desc: "Quarterly live performances on professional concert grand pianos." },
        { step: "03", title: "Pro Tools & Ableton Lab", desc: "Learn beat-making, vocal tuning and mixing masterclasses." },
      ],
    }
  },

  movie: {
    id: "movie",
    name: "Movie",
    category: "events",
    tagline: "Film Premiere, Cinema Showcase & Film Festival",
    fonts: {
      headline: "'Cinzel', 'Impact', sans-serif",
      subhead: "'Montserrat', sans-serif",
      accent: "'Space Grotesk', sans-serif",
      letterSpacing: "3px",
      uppercase: true,
    },
    layouts: ["split-diagonal-hero", "luxury-framed-editorial", "brutalist-block-poster"],
    palettes: [
      { name: "Cinema Noir & Crimson", primary: "#dc2626", secondary: "#09090b", accent: "#fca5a5", bg: "#000000", text: "#ffffff", highlight: "#eab308" },
      { name: "Hollywood Gold", primary: "#d97706", secondary: "#0f172a", accent: "#fde68a", bg: "#0f172a", text: "#ffffff", highlight: "#fbbf24" },
    ],
    imagery: {
      hero: "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=800&q=80",
      fallbackText: "PREMIERE",
    },
    suggestedStickers: ["sticker-movie-clapper", "sticker-peeled-star", "sticker-badge-vip"],
    suggestedIcons: ["film", "video", "star", "award"],
    badgeText: "OFFICIAL CANNES & VENICE SELECTION",
    offerTag: "IN THEATERS NATIONWIDE FRIDAY",
    cta: "BOOK PREMIERE SCREENING PASSES",
    contactText: "RATED PG-13 · IMAX 70MM EXPERIENCES",
    content: {
      brand: "SOLARIS PICTURES PRESENTS",
      headline: "SHADOWS OF THE PACIFIC",
      subhead: "A psychological coastal neo-noir masterpiece directed by Academy Award Winner Julian Croft.",
      quote: "SOME SECRETS CAN NEVER BE BURIED",
      steps: [
        { step: "01", title: "IMAX 70MM Format", desc: "Filmed with ultra-high resolution analog cameras." },
        { step: "02", title: "Orchestral Score", desc: "Recorded at Abbey Road Studios with the London Symphony." },
        { step: "03", title: "Exclusive Q&A", desc: "Director panel after the opening night showing." },
      ],
    }
  },

  festival: {
    id: "festival",
    name: "Festival",
    category: "events",
    tagline: "Diwali, Eid, Christmas, Holi, New Year Celebrations",
    fonts: {
      headline: "'Playfair Display', 'Cinzel', serif",
      subhead: "'Montserrat', sans-serif",
      accent: "'Poppins', sans-serif",
      letterSpacing: "1px",
      uppercase: true,
    },
    layouts: ["arch-medallion-showcase", "luxury-framed-editorial", "bold-starburst-promo"],
    palettes: [
      { name: "Golden Festive", primary: "#f59e0b", secondary: "#78350f", accent: "#fef3c7", bg: "#451a03", text: "#fffbeb", highlight: "#ef4444" },
      { name: "Carnival Glow", primary: "#ec4899", secondary: "#1e1b4b", accent: "#f472b6", bg: "#1e1b4b", text: "#fdf4ff", highlight: "#06b6d4" },
    ],
    imagery: {
      hero: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=800&q=80",
      fallbackText: "CELEBRATION",
    },
    suggestedStickers: ["sticker-diwali-crackers", "sticker-confetti", "sticker-eid-moon"],
    suggestedIcons: ["sparkles", "heart", "gift", "sun"],
    badgeText: "GRAND COMMUNITY CELEBRATION",
    offerTag: "SPECIAL HOLIDAY DISCOUNTS",
    cta: "JOIN THE FESTIVE CELEBRATIONS",
    contactText: "FREE ADMISSION FOR FAMILIES · CITY SQUARE",
    content: {
      brand: "CITY FESTIVAL ALLIANCE",
      headline: "LIGHTS, JOY & COMMUNITY",
      subhead: "Spectacular fireworks, street food carnivals, cultural dance performances and artisan markets.",
      quote: "CELEBRATING UNITY, HOPE & LIGHT",
      steps: [
        { step: "01", title: "Grand Fireworks Finale", desc: "Synchronized pyrotechnic show over the central river." },
        { step: "02", title: "World Street Food Court", desc: "Over 40 regional culinary stalls serving festive delicacies." },
        { step: "03", title: "Live Cultural Ensembles", desc: "Traditional dance and folk acoustic acts on the main stage." },
      ],
    }
  },

  // ── SPIRITUAL & COMMUNITY ──────────────────────────────────────────────────
  temple: {
    id: "temple",
    name: "Temple",
    category: "spiritual",
    tagline: "Sacred Darshan, Pujas, Prasadam & Spiritual Discourses",
    fonts: {
      headline: "'Cinzel', 'Playfair Display', serif",
      subhead: "'Lora', serif",
      accent: "'Montserrat', sans-serif",
      letterSpacing: "1.5px",
      uppercase: true,
    },
    layouts: ["arch-medallion-showcase", "luxury-framed-editorial", "asymmetric-card-grid"],
    palettes: [
      { name: "Sacred Saffron & Gold", primary: "#d97706", secondary: "#78350f", accent: "#fef3c7", bg: "#fffbeb", text: "#78350f", highlight: "#ea580c" },
      { name: "Royal Saffron Maroon", primary: "#dc2626", secondary: "#7f1d1d", accent: "#fde047", bg: "#450a0a", text: "#fef08a", highlight: "#f59e0b" },
    ],
    imagery: {
      hero: "https://images.unsplash.com/photo-1609342122563-a43ac8917a3a?auto=format&fit=crop&w=800&q=80",
      fallbackText: "HOLY TEMPLE",
    },
    suggestedStickers: ["sticker-diwali-crackers", "sticker-lotus", "sticker-peeled-star"],
    suggestedIcons: ["sun", "heart", "award", "sparkles"],
    badgeText: "MAHA KUMBHA ABHISHEKAM 2026",
    offerTag: "ALL DEVOTEES CORDIALLY WELCOME",
    cta: "CONTRIBUTE SEVA OR BOOK ARCHANA",
    contactText: "TEMPLE TRUST OFFICE · DAILY DARSHAN: 6 AM - 8:30 PM",
    content: {
      brand: "SRI ANANDHA KRISHNA TEMPLE TRUST",
      headline: "AUSPICIOUS MAHA UTSAVAM",
      subhead: "Vedic chanting, sacred homams, daily evening aarti and distribution of holy mahaprasadam.",
      quote: "PEACE · DEVOTION · DIVINE BLESSINGS",
      steps: [
        { step: "01", title: "Suprabhata Seva", desc: "Auspicious morning awakening rituals and holy milk abhishekam." },
        { step: "02", title: "Grand Rathotsavam", desc: "Majestic chariot procession of deities through city streets." },
        { step: "03", title: "Annadanam Mahaprasadam", desc: "Wholesome sanctified feast served daily to over 3,000 devotees." },
      ],
    }
  },

  church: {
    id: "church",
    name: "Church",
    category: "spiritual",
    tagline: "Sunday Worship, Gospel Choirs, Youth Fellowship & Charity",
    fonts: {
      headline: "'Cinzel', 'Playfair Display', serif",
      subhead: "'Lora', serif",
      accent: "'Montserrat', sans-serif",
      letterSpacing: "1px",
      uppercase: true,
    },
    layouts: ["luxury-framed-editorial", "arch-medallion-showcase", "asymmetric-card-grid"],
    palettes: [
      { name: "Grace Navy & Gold", primary: "#1d4ed8", secondary: "#1e3a8a", accent: "#fef08a", bg: "#ffffff", text: "#1e3a8a", highlight: "#d97706" },
      { name: "Warm Burgundy Sanctuary", primary: "#991b1b", secondary: "#450a0a", accent: "#fef3c7", bg: "#450a0a", text: "#fffbeb", highlight: "#f59e0b" },
    ],
    imagery: {
      hero: "https://images.unsplash.com/photo-1548625361-195fe5790a88?auto=format&fit=crop&w=800&q=80",
      fallbackText: "SANCTUARY",
    },
    suggestedStickers: ["sticker-peeled-star", "sticker-candle", "sticker-dove"],
    suggestedIcons: ["heart", "sun", "book-open", "users"],
    badgeText: "JOIN OUR SUNDAY FAMILY WORSHIP",
    offerTag: "ALL ARE WELCOME WITH OPEN HEARTS",
    cta: "JOIN US THIS SUNDAY AT 10:00 AM",
    contactText: "CORNERSTONE COMMUNITY CHURCH · 45 CHURCH ST",
    content: {
      brand: "GRACE COMMUNITY CHURCH",
      headline: "HOPE, FELLOWSHIP & GRACE",
      subhead: "Inspiring biblical teachings, contemporary choir worship, and uplifting children's Sunday school.",
      quote: "FAITH · HOPE · LOVE IN ACTION",
      steps: [
        { step: "01", title: "Sunday Worship Service", desc: "Soul-stirring gospel choir and uplifting biblical messages." },
        { step: "02", title: "Children & Youth Club", desc: "Fun, engaging interactive scripture lessons and activities." },
        { step: "03", title: "Community Food Pantry", desc: "Supporting local families in need every Saturday morning." },
      ],
    }
  },

  ngo: {
    id: "ngo",
    name: "NGO",
    category: "spiritual",
    tagline: "Clean Water, Children's Education, Wildlife & Hunger Relief",
    fonts: {
      headline: "'Outfit', 'Montserrat', sans-serif",
      subhead: "'Inter', sans-serif",
      accent: "'Poppins', sans-serif",
      letterSpacing: "0.5px",
      uppercase: true,
    },
    layouts: ["asymmetric-card-grid", "split-diagonal-hero", "minimalist-swiss"],
    palettes: [
      { name: "Hope Emerald", primary: "#059669", secondary: "#064e3b", accent: "#a7f3d0", bg: "#f0fdf4", text: "#064e3b", highlight: "#10b981" },
      { name: "Sunray Orange", primary: "#ea580c", secondary: "#7c2d12", accent: "#ffedd5", bg: "#ffffff", text: "#7c2d12", highlight: "#f97316" },
    ],
    imagery: {
      hero: "https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?auto=format&fit=crop&w=800&q=80",
      fallbackText: "HOPE RELIEF",
    },
    suggestedStickers: ["sticker-heart-pulse", "sticker-peeled-organic", "sticker-globe"],
    suggestedIcons: ["heart", "globe", "users", "smile"],
    badgeText: "100% PROCEEDS REACH BENEFICIARIES",
    offerTag: "TAX-DEDUCTIBLE 501(C)(3) CHARITY",
    cta: "DONATE NOW & EMPOWER A CHILD",
    contactText: "SUPPORT@GLOBALHOPEFOUNDATION.ORG · WWW.GLOBALHOPE.ORG",
    content: {
      brand: "GLOBAL HOPE INITIATIVE",
      headline: "TOGETHER, WE CAN CHANGE LIVES",
      subhead: "Providing clean drinking water wells, primary school education kits, and nutritious meals to vulnerable communities.",
      quote: "COMPASSION IN ACTION · DIGNITY FOR ALL",
      steps: [
        { step: "01", title: "Solar Water Wells", desc: "Bringing clean perennial drinking water to remote villages." },
        { step: "02", title: "School Supply Kits", desc: "Equipping 10,000 children with backpacks, books, and uniforms." },
        { step: "03", title: "Mobile Health Clinics", desc: "Free medical checkups and vaccinations for rural families." },
      ],
    }
  },

  government: {
    id: "government",
    name: "Government",
    category: "spiritual",
    tagline: "Public Health, Civic Services, Smart Cities & Citizen Welfare",
    fonts: {
      headline: "'Montserrat', 'Cinzel', sans-serif",
      subhead: "'Inter', sans-serif",
      accent: "'Roboto', sans-serif",
      letterSpacing: "1px",
      uppercase: true,
    },
    layouts: ["minimalist-swiss", "asymmetric-card-grid", "luxury-framed-editorial"],
    palettes: [
      { name: "Civic Navy", primary: "#1e3a8a", secondary: "#0f172a", accent: "#93c5fd", bg: "#ffffff", text: "#0f172a", highlight: "#d97706" },
      { name: "Seal Emerald", primary: "#047857", secondary: "#064e3b", accent: "#a7f3d0", bg: "#f8fafc", text: "#064e3b", highlight: "#10b981" },
    ],
    imagery: {
      hero: "https://images.unsplash.com/photo-1541872703-74c5e44368f9?auto=format&fit=crop&w=800&q=80",
      fallbackText: "CIVIC NOTICE",
    },
    suggestedStickers: ["sticker-peeled-star", "sticker-shield-security", "sticker-badge-vip"],
    suggestedIcons: ["shield", "check-circle", "file-text", "globe"],
    badgeText: "OFFICIAL PUBLIC CITIZEN INITIATIVE",
    offerTag: "FREE COMMUNITY REGISTRATION",
    cta: "ACCESS CITIZEN PORTAL ONLINE",
    contactText: "CITIZEN HELPLINE: 311 · WWW.CITYGOV.SERVICES.GOV",
    content: {
      brand: "DEPARTMENT OF CITIZEN SERVICES",
      headline: "CLEANER, GREENER, SMARTER CITIES",
      subhead: "Expanding municipal public transport, solar rooftops, digitized civic permits, and urban green parks.",
      quote: "TRANSPARENT · ACCOUNTABLE · PROGRESSIVE",
      steps: [
        { step: "01", title: "Digital Civic Permits", desc: "Apply for trade licenses and building permits online in 48h." },
        { step: "02", title: "Clean Energy Rebates", desc: "Up to $3,500 subsidies for residential solar panel installations." },
        { step: "03", title: "Rapid Electric Transit", desc: "New zero-emission bus transit lines across 12 civic corridors." },
      ],
    }
  },

  political_campaign: {
    id: "political_campaign",
    name: "Political Campaign",
    category: "spiritual",
    tagline: "Elections, Grassroots Democracy, Integrity & Progress",
    fonts: {
      headline: "'Oswald', 'Impact', sans-serif",
      subhead: "'Inter', sans-serif",
      accent: "'Montserrat', sans-serif",
      letterSpacing: "1.5px",
      uppercase: true,
    },
    layouts: ["split-diagonal-hero", "bold-starburst-promo", "brutalist-block-poster"],
    palettes: [
      { name: "Patriotic Navy & Crimson", primary: "#dc2626", secondary: "#1e3a8a", accent: "#93c5fd", bg: "#ffffff", text: "#1e3a8a", highlight: "#ef4444" },
      { name: "Progressive Slate", primary: "#0284c7", secondary: "#0f172a", accent: "#bae6fd", bg: "#0f172a", text: "#ffffff", highlight: "#38bdf8" },
    ],
    imagery: {
      hero: "https://images.unsplash.com/photo-1540910419892-4a36d2c3266c?auto=format&fit=crop&w=800&q=80",
      fallbackText: "VOTE FOR PROGRESS",
    },
    suggestedStickers: ["sticker-peeled-star", "sticker-megaphone", "sticker-badge-vip"],
    suggestedIcons: ["check-square", "users", "award", "flag"],
    badgeText: "GENERAL ELECTION 2026",
    offerTag: "YOUR VOTE · YOUR FUTURE · YOUR VOICE",
    cta: "JOIN OUR VOLUNTEER COALITION",
    contactText: "PAID FOR BY CITIZENS FOR PROGRESS CAMPAIGN COMMITTEE",
    content: {
      brand: "CITIZENS FOR PROGRESS",
      headline: "A PROVEN VOICE FOR ALL WORKING FAMILIES",
      subhead: "Investing in affordable healthcare, modern public schools, clean energy jobs, and government transparency.",
      quote: "LEADERSHIP WITH INTEGRITY AND VISION",
      steps: [
        { step: "01", title: "Economic Prosperity", desc: "Lowering middle-class taxes and supporting local small businesses." },
        { step: "02", title: "World-Class Schools", desc: "Boosting classroom teacher pay and expanding vocational tech." },
        { step: "03", title: "Community Safety", desc: "Modernizing emergency services and community policing initiatives." },
      ],
    }
  },

  // ── CREATIVE & MEDIA ───────────────────────────────────────────────────────
  photography_studio: {
    id: "photography_studio",
    name: "Photography Studio",
    category: "creative",
    tagline: "Portraits, Fashion Editorials, Headshots & Commercial Shoot",
    fonts: {
      headline: "'Playfair Display', 'Space Grotesk', serif",
      subhead: "'Inter', sans-serif",
      accent: "'Montserrat', sans-serif",
      letterSpacing: "1px",
      uppercase: true,
    },
    layouts: ["minimalist-swiss", "split-diagonal-hero", "luxury-framed-editorial"],
    palettes: [
      { name: "Minimalist Monochrome", primary: "#18181b", secondary: "#09090b", accent: "#f4f4f5", bg: "#ffffff", text: "#09090b", highlight: "#e11d48" },
      { name: "Warm Bronze", primary: "#b45309", secondary: "#1c1917", accent: "#fef3c7", bg: "#1c1917", text: "#fafaf9", highlight: "#f59e0b" },
    ],
    imagery: {
      hero: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=80",
      fallbackText: "PHOTO STUDIO",
    },
    suggestedStickers: ["sticker-camera", "sticker-peeled-star", "sticker-polaroid-frame"],
    suggestedIcons: ["camera", "eye", "sparkles", "sun"],
    badgeText: "AWARD WINNING PORTRAIT STUDIO",
    offerTag: "SPRING HEADSHOT MINI-SESSIONS $199",
    cta: "BOOK YOUR STUDIO SESSION",
    contactText: "+1 (555) 890-FOTO · WEST VILLAGE LOFT NYC",
    content: {
      brand: "STUDIO VELOCE PHOTOGRAPHY",
      headline: "STORIES CAPTURED IN LIGHT",
      subhead: "High-end corporate headshots, editorial fashion lookbooks, and timeless generational family portraits.",
      quote: "AUTHENTIC · TIMELESS · CINEMATIC",
      steps: [
        { step: "01", title: "Natural Light Loft", desc: "Over 3,000 sq ft of south-facing industrial window studio." },
        { step: "02", title: "Wardrobe & Hair Stylist", desc: "On-site glam team ensuring you look camera-ready." },
        { step: "03", title: "Retouched Master Files", desc: "Private digital gallery with full commercial print release." },
      ],
    }
  },

  photography: {
    id: "photography",
    name: "Photography",
    category: "creative",
    tagline: "Landscape, Destination Weddings, Drone & Commercial Media",
    fonts: {
      headline: "'Cinzel', 'Outfit', serif",
      subhead: "'Inter', sans-serif",
      accent: "'Montserrat', sans-serif",
      letterSpacing: "1px",
      uppercase: true,
    },
    layouts: ["minimalist-swiss", "arch-medallion-showcase", "split-diagonal-hero"],
    palettes: [
      { name: "Obsidian Noir", primary: "#27272a", secondary: "#09090b", accent: "#f4f4f5", bg: "#09090b", text: "#f4f4f5", highlight: "#f59e0b" },
      { name: "Sand & Stone", primary: "#78716c", secondary: "#1c1917", accent: "#e7e5e4", bg: "#ffffff", text: "#1c1917", highlight: "#d97706" },
    ],
    imagery: {
      hero: "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=800&q=80",
      fallbackText: "FINE ART PHOTO",
    },
    suggestedStickers: ["sticker-camera", "sticker-badge-vip", "sticker-peeled-star"],
    suggestedIcons: ["camera", "compass", "film", "image"],
    badgeText: "NAT GEO CONTRIBUTOR PHOTOGRAPHER",
    offerTag: "LIMITED EDITION MUSEUM PRINTS AVAILABLE",
    cta: "INQUIRE ABOUT COMMISSIONS",
    contactText: "WWW.ELENAMILLERPHOTO.COM · HELLO@ELENAPHOTO.COM",
    content: {
      brand: "ELENA MILLER VISUALS",
      headline: "THE ART OF VISUAL PERSPECTIVE",
      subhead: "Architectural documentation, destination editorial assignments, and fine art landscape museum prints.",
      quote: "FRAME THE UNSEEN · CHRONICLE WONDER",
      steps: [
        { step: "01", title: "Medium Format Cameras", desc: "100MP Hasselblad digital capture with unmatched detail." },
        { step: "02", title: "Drone Aerials", desc: "Licensed commercial drone pilot for cinematic perspectives." },
        { step: "03", title: "Archival Pigment Prints", desc: "Hahnemühle cotton rag paper rated for 150+ years longevity." },
      ],
    }
  },

  // ── AUTOMOTIVE & MOBILITY ──────────────────────────────────────────────────
  automobile: {
    id: "automobile",
    name: "Automobile",
    category: "automotive",
    tagline: "Certified Pre-Owned, Luxury Sedans, SUVs & Car Financing",
    fonts: {
      headline: "'Oswald', 'Bebas Neue', sans-serif",
      subhead: "'Space Grotesk', sans-serif",
      accent: "'Montserrat', sans-serif",
      letterSpacing: "1.5px",
      uppercase: true,
    },
    layouts: ["split-diagonal-hero", "bold-starburst-promo", "brutalist-block-poster"],
    palettes: [
      { name: "Carbon & Crimson", primary: "#dc2626", secondary: "#09090b", accent: "#fca5a5", bg: "#09090b", text: "#ffffff", highlight: "#ef4444" },
      { name: "Titanium Blue", primary: "#0284c7", secondary: "#0f172a", accent: "#38bdf8", bg: "#020617", text: "#ffffff", highlight: "#0ea5e9" },
    ],
    imagery: {
      hero: "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=800&q=80",
      fallbackText: "LUXURY MOTORS",
    },
    suggestedStickers: ["sticker-car-sports", "sticker-speedometer", "sticker-badge-vip"],
    suggestedIcons: ["zap", "shield", "check-circle", "dollar-sign"],
    badgeText: "150-POINT CERTIFIED INSPECTION",
    offerTag: "0% APR FINANCING UP TO 60 MONTHS",
    cta: "SCHEDULE A VIP TEST DRIVE",
    contactText: "+1 (800) AUTO-DRIVE · 800 MOTORWAY BLVD",
    content: {
      brand: "VORTEX MOTORS GROUP",
      headline: "EXPERIENCE THE THRILL OF PRECISION",
      subhead: "German precision engineering, hybrid torque acceleration, and bespoke leather comfort interiors.",
      quote: "BORN FOR THE ROAD · CRAFTED FOR CONTROL",
      steps: [
        { step: "01", title: "Complimentary Warranty", desc: "5-year comprehensive bumper-to-bumper vehicle coverage." },
        { step: "02", title: "Instant Trade-In Valuation", desc: "Top dollar market value given on your current vehicle." },
        { step: "03", title: "7-Day Exchange Policy", desc: "100% money back satisfaction guarantee on all inventory." },
      ],
    }
  },

  bike_car_showroom: {
    id: "bike_car_showroom",
    name: "Bike/Car Showroom",
    category: "automotive",
    tagline: "Superbikes, Cruisers, Electric Scooters & Helmets",
    fonts: {
      headline: "'Impact', 'Bebas Neue', sans-serif",
      subhead: "'Montserrat', sans-serif",
      accent: "'Space Grotesk', sans-serif",
      letterSpacing: "1.5px",
      uppercase: true,
    },
    layouts: ["split-diagonal-hero", "bold-starburst-promo", "brutalist-block-poster"],
    palettes: [
      { name: "Racing Orange", primary: "#f97316", secondary: "#09090b", accent: "#fdba74", bg: "#09090b", text: "#ffffff", highlight: "#eab308" },
      { name: "Neon Lime Beast", primary: "#84cc16", secondary: "#020617", accent: "#bef264", bg: "#020617", text: "#ffffff", highlight: "#38bdf8" },
    ],
    imagery: {
      hero: "https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=800&q=80",
      fallbackText: "SUPERBIKES",
    },
    suggestedStickers: ["sticker-motorcycle", "sticker-speedometer", "sticker-lightning"],
    suggestedIcons: ["zap", "shield", "compass", "activity"],
    badgeText: "AUTHORISED FACTORY DEALERSHIP",
    offerTag: "FREE HELMET & RIDING JACKET WITH BIKE",
    cta: "TEST RIDE THE NEW SUPERSPORT",
    contactText: "+1 (800) RIDE-FAST · SPEEDWAY AVENUE SHOWROOM",
    content: {
      brand: "VELOCE MOTOSPORT SHOWROOM",
      headline: "PURE ADRENALINE ON TWO WHEELS",
      subhead: "Inline-four 1000cc superbikes, classic V-twin tourers, and urban electric commuters ready to ride.",
      quote: "UNLEASH THE ROAR · COMMAND THE HIGHWAY",
      steps: [
        { step: "01", title: "Track-Ready Spec", desc: "Quickshifter, cornering ABS, and programmable riding modes." },
        { step: "02", title: "Low Down-Payment", desc: "Affordable monthly payment plans with low interest." },
        { step: "03", title: "Free 3 Services", desc: "Factory trained technicians for oil, brakes and tuning." },
      ],
    }
  },

  // ── TRAVEL & TOURISM ───────────────────────────────────────────────────────
  travel_agency: {
    id: "travel_agency",
    name: "Travel Agency",
    category: "food",
    tagline: "Flight Bookings, Worldwide Tours, Cruises & Visas",
    fonts: {
      headline: "'Outfit', 'Playfair Display', serif",
      subhead: "'Inter', sans-serif",
      accent: "'Montserrat', sans-serif",
      letterSpacing: "1px",
      uppercase: true,
    },
    layouts: ["arch-medallion-showcase", "split-diagonal-hero", "event-ticket-pass"],
    palettes: [
      { name: "Sky Azure & Coral", primary: "#0284c7", secondary: "#075985", accent: "#fb923c", bg: "#f0f9ff", text: "#075985", highlight: "#f97316" },
      { name: "Tropical Emerald", primary: "#059669", secondary: "#064e3b", accent: "#fde047", bg: "#ffffff", text: "#064e3b", highlight: "#10b981" },
    ],
    imagery: {
      hero: "https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=800&q=80",
      fallbackText: "TRAVEL EXPEDITION",
    },
    suggestedStickers: ["sticker-airplane", "sticker-passport-stamp", "sticker-compass"],
    suggestedIcons: ["globe", "compass", "map-pin", "sun"],
    badgeText: "VOTED #1 TOUR OPERATOR 2026",
    offerTag: "SAVE UP TO $600 ON EUROPE PACKAGES",
    cta: "DISCOVER DREAM VACATIONS",
    contactText: "+1 (800) GO-EXPLORE · WWW.WANDERLUSTTRAVEL.COM",
    content: {
      brand: "WANDERLUST GLOBAL TOURS",
      headline: "DISCOVER THE WONDERS OF THE WORLD",
      subhead: "Curated itineraries to the Swiss Alps, Greek Isles, Bali retreats, and Japanese cherry blossom trails.",
      quote: "COLLECT EXPERIENCES · MAKE LIFELONG MEMORIES",
      steps: [
        { step: "01", title: "All-Inclusive Flights & Stays", desc: "4-star & 5-star handpicked hotels with daily breakfast." },
        { step: "02", title: "Local Bilingual Guides", desc: "Skip-the-line museum tickets and authentic cultural tours." },
        { step: "03", title: "Hassle-Free Visa Support", desc: "Complete documentation assistance and travel insurance." },
      ],
    }
  },

  tourism: {
    id: "tourism",
    name: "Tourism",
    category: "food",
    tagline: "Heritage Walks, Mountain Treks & Local Experiences",
    fonts: {
      headline: "'Montserrat', 'Cinzel', sans-serif",
      subhead: "'Lora', serif",
      accent: "'Outfit', sans-serif",
      letterSpacing: "1px",
      uppercase: true,
    },
    layouts: ["arch-medallion-showcase", "split-diagonal-hero", "luxury-framed-editorial"],
    palettes: [
      { name: "Ocean Breeze", primary: "#0891b2", secondary: "#155e75", accent: "#a5f3fc", bg: "#ecfeff", text: "#155e75", highlight: "#06b6d4" },
      { name: "Alpine Forest", primary: "#15803d", secondary: "#14532d", accent: "#bbf7d0", bg: "#f0fdf4", text: "#14532d", highlight: "#22c55e" },
    ],
    imagery: {
      hero: "https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?auto=format&fit=crop&w=800&q=80",
      fallbackText: "EXPLORE NATURE",
    },
    suggestedStickers: ["sticker-mountain-peak", "sticker-compass", "sticker-peeled-star"],
    suggestedIcons: ["map", "compass", "sun", "camera"],
    badgeText: "OFFICIAL REGIONAL TOURISM BOARD",
    offerTag: "WEEKEND PASSES WITH FREE BUS ACCESS",
    cta: "PLAN YOUR ADVENTURE TODAY",
    contactText: "VISITOR INFORMATION CENTER · VISITREGIONALTOURISM.ORG",
    content: {
      brand: "ALPINE HORIZONS TOURISM",
      headline: "ESCAPE INTO THE WILD BEAUTY",
      subhead: "Glacial lakes, majestic hiking trails, ancient castles, and authentic farm-to-table culinary experiences.",
      quote: "NATURE · FREEDOM · DISCOVERY",
      steps: [
        { step: "01", title: "Scenic Cable Car Pass", desc: "Ascend to panoramic 3,000m summits in panoramic glass gondolas." },
        { step: "02", title: "Guided Alpine Treks", desc: "Certified wilderness guides taking you to hidden crystal waterfalls." },
        { step: "03", title: "Traditional Mountain Chalets", desc: "Enjoy warm wood fires and fresh fondue at alpine huts." },
      ],
    }
  },

  // ── E-COMMERCE & DIGITAL ───────────────────────────────────────────────────
  ecommerce: {
    id: "ecommerce",
    name: "E-commerce",
    category: "retail",
    tagline: "Flash Sale, Free Express Shipping & Trendy Products",
    fonts: {
      headline: "'Impact', 'Space Grotesk', sans-serif",
      subhead: "'Inter', sans-serif",
      accent: "'Montserrat', sans-serif",
      letterSpacing: "1.5px",
      uppercase: true,
    },
    layouts: ["bold-starburst-promo", "split-diagonal-hero", "brutalist-block-poster"],
    palettes: [
      { name: "Flash Neon Pink", primary: "#ec4899", secondary: "#09090b", accent: "#f472b6", bg: "#09090b", text: "#ffffff", highlight: "#38bdf8" },
      { name: "Electric Purple Sale", primary: "#9333ea", secondary: "#1e1b4b", accent: "#c084fc", bg: "#0f172a", text: "#ffffff", highlight: "#facc15" },
    ],
    imagery: {
      hero: "https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?auto=format&fit=crop&w=800&q=80",
      fallbackText: "FLASH SALE",
    },
    suggestedStickers: ["sticker-peeled-sale", "sticker-lightning", "sticker-shopping-cart"],
    suggestedIcons: ["shopping-bag", "zap", "tag", "truck"],
    badgeText: "LIMITED TIME 48-HOUR FLASH DEALS",
    offerTag: "FLAT 60% OFF + FREE WORLDWIDE DELIVERY",
    cta: "SHOP THE MEGA SALE NOW",
    contactText: "USE CODE 'FLASH60' AT CHECKOUT · WWW.SHOPNOVA.COM",
    content: {
      brand: "NOVA COMMERCE DEALS",
      headline: "THE CRAZIEST SALE OF THE SEASON",
      subhead: "Over 5,000 viral gadgets, fashion accessories, beauty products and lifestyle electronics at record lows.",
      quote: "DON'T MISS OUT · WHEN IT'S GONE, IT'S GONE",
      steps: [
        { step: "01", title: "Free 2-Day Express Delivery", desc: "On all qualifying orders over $35 with real-time GPS tracking." },
        { step: "02", title: "30-Day Money Back Guarantee", desc: "No questions asked easy returns and instant wallet refunds." },
        { step: "03", title: "Secure One-Click Pay", desc: "Encrypted checkout via Apple Pay, Google Pay, and Klarna." },
      ],
    }
  },
};

// Aliases ensure all 47 user-requested category names map to rich industry logic
export const INDUSTRY_ALIASES = {
  gym: "gym",
  school: "school",
  college: "college",
  restaurant: "restaurant",
  cafe: "cafe",
  hotel: "hotel",
  hospital: "hospital",
  clinic: "clinic",
  clothing_store: "clothing_store",
  jewellery_shop: "jewellery_shop",
  supermarket: "supermarket",
  electronics_store: "electronics_store",
  real_estate: "real_estate",
  travel_agency: "travel_agency",
  resort: "resort",
  salon: "salon",
  spa: "spa",
  bakery: "bakery",
  sports_club: "sports_club",
  event_management: "event_management",
  movie: "movie",
  music: "music",
  concert: "concert",
  corporate: "corporate",
  it_company: "it_company",
  coaching_centre: "coaching_centre",
  ngo: "ngo",
  government: "government",
  political_campaign: "political_campaign",
  temple: "temple",
  church: "church",
  festival: "festival",
  photography_studio: "photography_studio",
  furniture_shop: "furniture_shop",
  automobile: "automobile",
  bike_car_showroom: "bike_car_showroom",
  ecommerce: "ecommerce",
  tourism: "tourism",
  fitness_centre: "fitness_centre",
  wedding: "wedding",
  photography: "photography",
  construction: "construction",
  interior_design: "interior_design",
  recruitment: "recruitment",
  education: "education",
  technology: "technology",
  product_launch: "product_launch",
};

export const ALL_SUPPORTED_INDUSTRIES = Object.keys(INDUSTRY_DATABASE).map((k) => ({
  id: k,
  name: INDUSTRY_DATABASE[k].name,
  category: INDUSTRY_DATABASE[k].category,
  tagline: INDUSTRY_DATABASE[k].tagline,
}));

export function getIndustryConfig(industryKey) {
  if (!industryKey) return INDUSTRY_DATABASE.gym;
  const cleanKey = industryKey.toLowerCase().replace(/[\s\-\/]/g, "_");
  const targetId = INDUSTRY_ALIASES[cleanKey] || INDUSTRY_ALIASES[industryKey] || cleanKey;
  return INDUSTRY_DATABASE[targetId] || INDUSTRY_DATABASE.gym;
}
