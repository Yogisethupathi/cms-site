import React, { useState, useEffect, useRef } from "react";
import { apiGet, apiPost } from "@shared/utils/apiClient.js";

let memoryPrincessWishlistMap = {};
let hasHydratedPrincessWishlist = false;
function hydratePrincessWishlist() {
  if (typeof window === "undefined" || hasHydratedPrincessWishlist) return;
  hasHydratedPrincessWishlist = true;
  apiGet("/api/wishlists/princess-jewelery")
    .then((res) => {
      if (res?.success && res.items && typeof res.items === "object") {
        memoryPrincessWishlistMap = res.items;
        window.dispatchEvent(
          new CustomEvent("princess_wishlist_updated", {
            detail: { wishlistMap: memoryPrincessWishlistMap, count: Object.keys(memoryPrincessWishlistMap).length },
          })
        );
      }
    })
    .catch(() => {});
}
import {
  Search, Heart, ShoppingBag, User, Menu, X, ChevronDown, ChevronRight, ChevronLeft,
  Star, ShieldCheck, Sparkles, Calendar, Clock, Truck, RotateCcw, Phone, Mail,
  MapPin, Check, Copy, Share2, Filter, SlidersHorizontal, Eye, ArrowRight,
  Play, Crown, Lock, Info, AlertCircle, Tag, Gift, HelpCircle, DollarSign,
  Camera, Upload, Trash2, Plus, Image as ImageIcon
} from "lucide-react";
import { PRINCESS_PRODUCTS } from "./princessProductsData.js";
import { QuickAddProductModal } from "./templateEditKit.jsx";
import {
  fetchReferralState,
  evaluatePromoDiscount,
  recordReferralUsage,
  getCachedReferralState,
} from "@shared/utils/referralDiscounts.js";
import ToolkitText from "./ToolkitText.jsx";
import ToolkitImage, { AddPictureCard } from "./ToolkitImage.jsx";
import { usePrincessTheme } from "./PrincessThemeSelector.jsx";
import { addToCart, getCartItems, subscribeCart } from "../utils/cartStore.js";

// CDN base for live authentic assets from princess-jewelery.netlify.app
const ASSET_BASE = "https://princess-jewelery.netlify.app/assets";

export const PRINCESS_ASSETS = {
  logoLight: `${ASSET_BASE}/logo-light-mode.png`,
  logoDark: `${ASSET_BASE}/dark-mode-logo.png`,
  logoRound: `${ASSET_BASE}/princess-logo.jpg`,
  crownEmblem: `${ASSET_BASE}/crown-emblem.png`,
  hero1: `${ASSET_BASE}/hero-banner-1-festive.jpg`,
  hero2: `${ASSET_BASE}/hero-banner-2-bridal.jpg`,
  hero3: `${ASSET_BASE}/hero-banner-3-newarrivals.jpg`,
  hero4: `${ASSET_BASE}/hero-banner-4-rental.jpg`,
  hero5: `${ASSET_BASE}/hero-banner-5-offer.jpg`,
  hero6: `${ASSET_BASE}/hero-banner-6-deserve.jpg`,
  budgetBridalSet: `${ASSET_BASE}/budget_bridal_set.jpg`,
  budgetJhumkas: `${ASSET_BASE}/budget_jhumkas.jpg`,
  budgetChokers: `${ASSET_BASE}/budget_chokers.jpg`,
  weddingWear: `${ASSET_BASE}/wedding%20wear.jpg`,
  occasionWear: `${ASSET_BASE}/occasion%20wear.jpg`,
  partyWear: `${ASSET_BASE}/party%20wear.jpg`,
  regularWear: `${ASSET_BASE}/regular%20wear.jpg`,
  atelierHero: `${ASSET_BASE}/hero%201.jpg`,
  milestoneBride: `${ASSET_BASE}/bridal%205.jpg`,
  milestoneGroom: `${ASSET_BASE}/hero%203.jpg`,
  milestoneRituals: `${ASSET_BASE}/neck%20set%204.jpg`,
  catEarrings: `${ASSET_BASE}/earing%201.jpg`,
  catRings: `${ASSET_BASE}/chocker%201.jpg`,
  catPendants: `${ASSET_BASE}/neck%20set%202.jpg`,
  catMangalsutra: `${ASSET_BASE}/haram%202.jpg`,
  catBracelets: `${ASSET_BASE}/bangles%202.jpg`,
  catBangles: `${ASSET_BASE}/bangles%201.jpg`,
  catChains: `${ASSET_BASE}/neck%20set%203.jpg`,
};

// ── Hero Banner Carousel Slides ──
export const PRINCESS_HERO_SLIDES = [
  {
    id: "hero-festive-edit",
    badge: "FESTIVE JEWELLERY EDIT",
    badgeType: "festive",
    headlineTop: "UP TO",
    headlineMain: "30% OFF",
    headlineSub: "ON SELECTED JEWELLERY",
    tagline: "More sparkle. More you.",
    ctaText: "SHOP NOW",
    ctaCategory: "necklaces",
    image: PRINCESS_ASSETS.hero1,
    cardTheme: "dark-warm",
    btnTheme: "gold"
  },
  {
    id: "hero-bridal-collection",
    badge: "BRIDAL COLLECTION",
    badgeType: "bridal",
    headlineMain: ["YOUR DREAM", "BRIDAL JEWELLERY,", "NOW WITH EASE."],
    tagline: "EXQUISITE DESIGNS • PREMIUM QUALITY • TIMELESS BEAUTY",
    ctaText: "EXPLORE BRIDAL",
    ctaCategory: "bridal",
    image: PRINCESS_ASSETS.hero2,
    cardTheme: "light-rose",
    btnTheme: "wine"
  },
  {
    id: "hero-new-arrivals",
    badge: "NEW ARRIVALS",
    badgeType: "newarrivals",
    headlineMain: ["TRADITION MEETS", "TREND"],
    tagline: "Fresh styles for your every celebration.",
    ctaText: "SHOP NEW ARRIVALS",
    ctaCategory: "all",
    image: PRINCESS_ASSETS.hero3,
    cardTheme: "light-cream",
    btnTheme: "dark"
  },
  {
    id: "hero-luxury-rental",
    badge: "RENT • WEAR • REPEAT",
    badgeType: "rental",
    headlineMain: ["LUXURY JEWELLERY", "ON RENT"],
    tagline: "For weddings, parties, photoshoots & more.",
    ctaText: "RENT NOW",
    ctaCategory: "rental",
    image: PRINCESS_ASSETS.hero4,
    cardTheme: "dark-velvet",
    btnTheme: "gold"
  },
  {
    id: "hero-limited-offer",
    badge: "LIMITED TIME OFFER",
    badgeType: "offer",
    headlineMain: "FLAT 20% OFF",
    headlineSub: "ON ALL RENTAL JEWELLERY",
    tagline: "Same elegance. Lower price.",
    ctaText: "RENT NOW",
    ctaCategory: "rental",
    image: PRINCESS_ASSETS.hero5,
    cardTheme: "dark-maroon",
    btnTheme: "gold"
  },
  {
    id: "hero-because-deserve",
    badge: "BECAUSE YOU DESERVE",
    badgeType: "deserve",
    headlineMain: ["JEWELLERY THAT", "FEELS LIKE YOU."],
    tagline: "Elegant. Timeless. Unforgettable.",
    ctaText: "EXPLORE COLLECTION",
    ctaCategory: "all",
    image: PRINCESS_ASSETS.hero6,
    cardTheme: "light-palace",
    btnTheme: "wine"
  }
];

// ── Real Bride Reviews Data ──
export const PRINCESS_REVIEWS = [
  {
    id: "rev-1",
    name: "Ananya Nambiar",
    location: "Chennai / Kochi",
    role: "South Indian Bride",
    rating: 5,
    date: "14 August 2026",
    productName: "Royal Heritage Temple Haram",
    productSlug: "royal-heritage-temple-haram",
    review: "The craftsmanship of the temple haram took everyone by surprise at my wedding. Nobody could tell it wasn't solid 22K gold! The antique matte finish matched my Kanchipuram silk saree with sublime royalty.",
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80",
    image: `${ASSET_BASE}/bridal%201.jpg`,
    verified: true,
    rentalReview: false,
    category: "bridal",
    likesCount: 142
  },
  {
    id: "rev-2",
    name: "Dr. Radhika Sharma",
    location: "Bangalore",
    role: "Bride & Rental Customer",
    rating: 5,
    date: "02 September 2026",
    productName: "Apsara Complete 9-Piece Bridal Set",
    productSlug: "apsara-complete-bridal-set",
    review: "Renting the 9-piece bridal set was the single best decision for our wedding budget! The jewellery arrived in a regal velvet security box, sanitized and sparkling fresh. The return courier pickup was completely seamless.",
    avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=200&q=80",
    image: `${ASSET_BASE}/rental%202.jpg`,
    verified: true,
    rentalReview: true,
    category: "rentals",
    likesCount: 310
  },
  {
    id: "rev-3",
    name: "Meera Venkataraman",
    location: "Hyderabad",
    role: "Reception Stylist",
    rating: 5,
    date: "28 July 2026",
    productName: "Maharani Kundan & Emerald Choker Set",
    productSlug: "maharani-kundan-emerald-choker-set",
    review: "The emerald stones have a deep, oceanic green tone and the polki cut catches stage light like real diamonds. Princess Jewels has redefined luxury jewellery accessibility in India.",
    avatar: "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=200&q=80",
    image: `${ASSET_BASE}/chocker%201.jpg`,
    verified: true,
    rentalReview: false,
    category: "chokers",
    likesCount: 225
  },
  {
    id: "rev-4",
    name: "Divya Sharma",
    location: "Jaipur / Delhi",
    role: "Festive & Sangeet Connoisseur",
    rating: 5,
    date: "19 September 2026",
    productName: "Padmavathi Kemp Temple Jhumkas",
    productSlug: "padmavathi-kemp-temple-jhumkas",
    review: "These jhumkas are surprisingly comfortable on the ears while being magnificent in size. I wore them through 8 hours of Sangeet festivities without any discomfort or earlobe strain.",
    avatar: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=200&q=80",
    image: `${ASSET_BASE}/earing%202.jpg`,
    verified: true,
    rentalReview: false,
    category: "jhumkas",
    likesCount: 184
  },
  {
    id: "rev-5",
    name: "Kavita Reddy",
    location: "Kochi / Trivandrum",
    role: "Traditional Bride",
    rating: 5,
    date: "22 August 2026",
    productName: "Imperial Nakshi Peacock Kada",
    productSlug: "imperial-nakshi-peacock-kada",
    review: "Heirloom finish with authentic 22K antique matte polish. The intricate peacock and Lakshmi embossing looks like museum-grade heritage jewellery.",
    avatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=200&q=80",
    image: `${ASSET_BASE}/bangles%203.jpg`,
    verified: true,
    rentalReview: false,
    category: "temple",
    likesCount: 165
  },
  {
    id: "rev-6",
    name: "Pooja Hegde",
    location: "Mumbai",
    role: "Muhurtham Bride",
    rating: 5,
    date: "10 September 2026",
    productName: "Kundan Heritage Choker Set",
    productSlug: "kundan-heritage-choker-set",
    review: "From the velvet case packaging to the lustrous polki sheen, everything felt like a million dollars. So grateful to Princess Jewels for making my bridal look unforgettable!",
    avatar: "https://images.unsplash.com/photo-1508214751196-bcfd4ca60f91?auto=format&fit=crop&w=200&q=80",
    image: `${ASSET_BASE}/bridal%203.jpg`,
    verified: true,
    rentalReview: false,
    category: "bridal",
    likesCount: 298
  }
];

// Helper currency formatters
export const CURRENCY_RATES = {
  INR: { symbol: "₹", rate: 1, label: "INR (₹)" },
  USD: { symbol: "$", rate: 0.012, label: "USD ($)" },
  AED: { symbol: "د.إ", rate: 0.044, label: "AED (د.إ)" },
  GBP: { symbol: "£", rate: 0.0095, label: "GBP (£)" },
  EUR: { symbol: "€", rate: 0.011, label: "EUR (€)" },
};

export function formatPrice(amountInINR, currency = "INR") {
  const cfg = CURRENCY_RATES[currency] || CURRENCY_RATES.INR;
  const converted = Math.round(amountInINR * cfg.rate);
  return `${cfg.symbol}${converted.toLocaleString("en-IN")}`;
}

/* ─────────────────────────────────────────────────────────────────────────────
   PRINCESS JEWELLERY CURATED PRESETS
───────────────────────────────────────────────────────────────────────────── */
export const PRINCESS_JEWELLERY_PRESETS = [
  // Bridal Sets
  {
    category: "Bridal Sets",
    name: "Royal Temple Bridal Set",
    url: PRINCESS_ASSETS.budgetBridalSet
  },
  {
    category: "Bridal Sets",
    name: "Uncut Polki Bridal Set",
    url: PRINCESS_ASSETS.hero2
  },
  {
    category: "Bridal Sets",
    name: "Imperial Kundan Choker Suite",
    url: `${ASSET_BASE}/bridal%203.jpg`
  },
  {
    category: "Bridal Sets",
    name: "South Indian Muhurtham Set",
    url: `${ASSET_BASE}/bridal%205.jpg`
  },
  {
    category: "Bridal Sets",
    name: "Festive Edit Bridal Collection",
    url: PRINCESS_ASSETS.hero1
  },

  // Chokers & Necklaces
  {
    category: "Chokers & Necklaces",
    name: "Festive Polki Choker",
    url: PRINCESS_ASSETS.budgetChokers
  },
  {
    category: "Chokers & Necklaces",
    name: "Temple Nakshi Coin Haram",
    url: `${ASSET_BASE}/haram%203.jpg`
  },
  {
    category: "Chokers & Necklaces",
    name: "Emerald Green Choker",
    url: `${ASSET_BASE}/chocker%202.jpg`
  },
  {
    category: "Chokers & Necklaces",
    name: "Layered Pearl Temple Haram",
    url: `${ASSET_BASE}/neck%20set%204.jpg`
  },
  {
    category: "Chokers & Necklaces",
    name: "Sacred Kasu Malai Haram",
    url: `${ASSET_BASE}/haram%202.jpg`
  },
  {
    category: "Chokers & Necklaces",
    name: "Classic Gold Chain Necklace",
    url: PRINCESS_ASSETS.catChains
  },

  // Earrings & Jhumkas
  {
    category: "Earrings & Jhumkas",
    name: "Antique Matte Gold Jhumkas",
    url: PRINCESS_ASSETS.budgetJhumkas
  },
  {
    category: "Earrings & Jhumkas",
    name: "Lotus Kempu Jhumkas",
    url: PRINCESS_ASSETS.catEarrings
  },
  {
    category: "Earrings & Jhumkas",
    name: "Tiered Bridal Chandbali Jhumkas",
    url: `${ASSET_BASE}/earing%202.jpg`
  },

  // Bangles & Kadas
  {
    category: "Bangles & Kadas",
    name: "Imperial Peacock Kada",
    url: `${ASSET_BASE}/bangles%203.jpg`
  },
  {
    category: "Bangles & Kadas",
    name: "Authentic Palakka Bangles",
    url: PRINCESS_ASSETS.catBangles
  },
  {
    category: "Bangles & Kadas",
    name: "Gold Temple Bracelet Stack",
    url: PRINCESS_ASSETS.catBracelets
  },

  // Occasion & Milestones
  {
    category: "Occasion & Milestones",
    name: "Wedding Royale Collection",
    url: PRINCESS_ASSETS.weddingWear
  },
  {
    category: "Occasion & Milestones",
    name: "Cocktail Party Wear",
    url: PRINCESS_ASSETS.partyWear
  },
  {
    category: "Occasion & Milestones",
    name: "Festive Occasion Wear",
    url: PRINCESS_ASSETS.occasionWear
  },
  {
    category: "Occasion & Milestones",
    name: "Everyday Sophistication",
    url: PRINCESS_ASSETS.regularWear
  },
  {
    category: "Occasion & Milestones",
    name: "Bride & Her Milestones",
    url: PRINCESS_ASSETS.milestoneBride
  },
  {
    category: "Occasion & Milestones",
    name: "Groom & Royal Family",
    url: PRINCESS_ASSETS.milestoneGroom
  },
  {
    category: "Occasion & Milestones",
    name: "Sacred Rituals & Haldi",
    url: PRINCESS_ASSETS.milestoneRituals
  },
  {
    category: "Occasion & Milestones",
    name: "Princess Master Atelier",
    url: PRINCESS_ASSETS.atelierHero
  }
];

/**
 * PrincessEditableText
 * Reusable wrapper around ToolkitText providing in-place editing, auto-save to block state,
 * toolbar selection (font color, alignment, resizing, lock/unlock), and clean preview mode display.
 */
export function PrincessEditableText({
  id,
  defaultText = "",
  block = {},
  onUpdate,
  previewMode = true,
  selectedId,
  setSelectedId,
  as = "span",
  className = "",
  wrapperClassName = "",
  style = {},
  label,
  singleLine = false,
}) {
  const [internalSelected, setInternalSelected] = useState(false);
  const isSelected = selectedId !== undefined ? selectedId === id : internalSelected;

  const updateField = (fieldOrVal, maybeVal) => {
    if (!onUpdate) return;
    let field = id;
    let val = fieldOrVal;
    if (maybeVal !== undefined) {
      field = fieldOrVal;
      val = maybeVal;
    }
    if (typeof onUpdate === "function") {
      onUpdate((prev) => ({ ...(prev || block), [field]: val }));
    }
  };

  const handleSelect = (elemId) => {
    if (setSelectedId) {
      setSelectedId(elemId);
    } else {
      setInternalSelected(true);
    }
  };

  const textVal = block?.[id] !== undefined ? block[id] : defaultText;
  const savedAlign = block?.[`${id}_align`];
  const savedColor = block?.[`${id}_color`];
  const savedScale = block?.[`${id}_scale`];
  const savedPos = block?.[`${id}_pos`];
  const isLocked = block?.[`${id}_lock`] || false;

  return (
    <ToolkitText
      id={id}
      label={label || id?.replace(/^princess-|^prod-|^hero-slide-\d+-|^review-/, "").replace(/[-_]/g, " ")}
      isSelected={isSelected}
      onSelect={handleSelect}
      previewMode={previewMode}
      text={textVal}
      onUpdate={updateField}
      align={savedAlign}
      color={savedColor}
      scale={savedScale}
      position={savedPos}
      isLocked={isLocked}
      onLockChange={(locked) => updateField(`${id}_lock`, locked)}
      as={as}
      singleLine={singleLine}
      className={className}
      wrapperClassName={wrapperClassName}
      style={style}
    />
  );
}

/**
 * PrincessEditableImage
 * Universal visual editor component for jewellery images across every section:
 * - Prominent "Change Photo" button with local file upload, image URL & jewellery presets
 * - Prominent "Remove Image" button with confirmation and clean state clearing
 * - In edit mode, if image is removed/empty, renders an elegant "Add Photo" card
 * - In preview mode, clean native image with zero editor chrome
 * - Syncs automatically to block state via id or onImageChange
 */
export function PrincessEditableImage({
  id,
  src,
  defaultSrc = "",
  alt = "Princess Jewellery",
  label = "Photo",
  className = "",
  wrapperClassName = "",
  containerClassName = "",
  block = {},
  onUpdate,
  previewMode = true,
  onImageChange,
  onRemove,
  onDelete,
  fallbackSrc = PRINCESS_ASSETS.hero1,
  presets = PRINCESS_JEWELLERY_PRESETS,
  allowRemove = true,
}) {
  const currentSrc = block?.[id] !== undefined ? block[id] : (src !== undefined ? src : defaultSrc);

  const handleImageChange = (newSrc) => {
    if (onImageChange) onImageChange(newSrc);
    if (onUpdate && id) {
      onUpdate((prev) => ({ ...(prev || block), [id]: newSrc }));
    }
  };

  const handleRemove = () => {
    if (onRemove) onRemove();
    else if (onDelete) onDelete();
    if (onUpdate && id) {
      onUpdate((prev) => ({ ...(prev || block), [id]: "" }));
    } else if (onImageChange) {
      onImageChange("");
    }
  };

  return (
    <ToolkitImage
      src={currentSrc}
      alt={alt}
      label={label}
      className={className}
      wrapperClassName={wrapperClassName || containerClassName}
      previewMode={previewMode}
      onImageChange={handleImageChange}
      onRemove={handleRemove}
      onDelete={handleRemove}
      fallbackSrc={fallbackSrc}
      presets={presets || PRINCESS_JEWELLERY_PRESETS}
      accentColor="#480930"
      allowRemove={allowRemove}
    />
  );
}

// ─────────────────────────────────────────────────────────────
// 1. PRINCESS SITE HEADER & TOP ANNOUNCEMENT BAR
// ─────────────────────────────────────────────────────────────
export function PrincessSiteHeader({
  siteName = "Princess Jewels",
  onNavigate = () => {},
  onOpenSearch = () => {},
  onOpenMobileMenu = () => {},
  onOpenCart = () => {},
  onOpenWishlist = () => {},
  cartCount = 0,
  wishlistCount = 0,
  selectedCurrency = "INR",
  onCurrencyChange = () => {},
  previewMode = true,
  headerData = {},
  onUpdateHeader = () => {},
}) {
  usePrincessTheme(headerData);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isCurrencyOpen, setIsCurrencyOpen] = useState(false);

  const [liveWishlistCount, setLiveWishlistCount] = useState(() => {
    hydratePrincessWishlist();
    return Object.keys(memoryPrincessWishlistMap).length;
  });

  const [liveCartCount, setLiveCartCount] = useState(() => {
    try {
      const items = getCartItems("princess-jewelery");
      return items.reduce((sum, it) => sum + (it.qty || 1), 0);
    } catch {
      return 0;
    }
  });

  useEffect(() => {
    const handleWishlistUpdate = (e) => {
      if (typeof e.detail?.count === "number") {
        setLiveWishlistCount(e.detail.count);
      } else if (e.detail?.wishlistMap) {
        setLiveWishlistCount(Object.keys(e.detail.wishlistMap).length);
      }
    };
    window.addEventListener("princess_wishlist_updated", handleWishlistUpdate);

    const unsub = subscribeCart("princess-jewelery", (items) => {
      setLiveCartCount(items.reduce((sum, it) => sum + (it.qty || 1), 0));
    });

    return () => {
      window.removeEventListener("princess_wishlist_updated", handleWishlistUpdate);
      unsub();
    };
  }, []);

  const displayWishlistCount = wishlistCount || liveWishlistCount;
  const displayCartCount = cartCount || liveCartCount;

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const navItems = [
    { label: "All Jewellery", action: () => onNavigate("shop", { category: "all" }) },
    { label: "Bridal Sets", action: () => onNavigate("shop", { category: "bridal" }) },
    { label: "Rentals", badge: "Exclusive", action: () => onNavigate("shop", { type: "RENTAL" }) },
    { label: "Temple Jewellery", action: () => onNavigate("shop", { category: "necklaces", subcategory: "long-necklace" }) },
    { label: "Kundan & Polki", action: () => onNavigate("shop", { category: "necklaces", subcategory: "chokers" }) },
    { label: "Earrings & Jhumkas", action: () => onNavigate("shop", { category: "accessories", subcategory: "earrings" }) },
    { label: "About Atelier", action: () => onNavigate("about") },
    { label: "Showroom", action: () => onNavigate("contact") },
  ];

  // Default polished, numberless announcement
  const DEFAULT_ANNOUNCEMENT = "✨ Complimentary Insured Express Delivery • Heritage Antique Matte Gold Micro Polish • Insured Bridal Rental Sanctuaries";
  const DEFAULT_CONCIERGE = "Royal Bridal Concierge • Video Consultations";

  // Sanitize any previously cached string that contains arbitrary prices/numbers like "1,999" or "22K"
  const rawAnnouncement = headerData?.announcement;
  const sanitizedAnnouncement = React.useMemo(() => {
    if (!rawAnnouncement) return DEFAULT_ANNOUNCEMENT;
    if (rawAnnouncement.includes("1,999") || rawAnnouncement.includes("₹1,999") || rawAnnouncement.includes("22K")) {
      return rawAnnouncement
        .replace(/Above\s*₹?1[,.]?999\s*•?\s*/gi, "Nationwide • ")
        .replace(/₹?1[,.]?999\s*/gi, "")
        .replace(/22K\s*/gi, "Heritage ");
    }
    return rawAnnouncement;
  }, [rawAnnouncement]);

  const rawConcierge = headerData?.concierge;
  const sanitizedConcierge = React.useMemo(() => {
    if (!rawConcierge || rawConcierge.includes("98765") || rawConcierge.includes("+91 98765")) {
      return DEFAULT_CONCIERGE;
    }
    return rawConcierge;
  }, [rawConcierge]);

  return (
    <header id="princess-site-header" data-princess-scope="true" className="w-full sticky top-0 z-40 bg-[#FFF9F0] border-b border-[#EAE3D2] transition-shadow duration-300 font-sans princess-theme-wrapper">
      {/* Top Royal Marquee Bar */}
      <div className="bg-gradient-to-r from-[#2A0419] via-[#480930] to-[#2A0419] text-[#EFE2D3] px-3 sm:px-6 py-2 text-xs flex items-center justify-between border-b border-[#C49A45]/30 tracking-wide shadow-xs gap-2 sm:gap-4 overflow-hidden">
        {/* Left: Announcement text */}
        <div className="flex items-center min-w-0 flex-1 overflow-hidden pr-2">
          {/* Polished number-free announcement */}
          <div className="min-w-0 flex-1 overflow-hidden">
            <ToolkitText
              id="princess-header-announcement"
              text={sanitizedAnnouncement}
              onUpdate={(id, val) => onUpdateHeader?.({ ...(headerData || {}), announcement: val })}
              previewMode={previewMode}
              as="span"
              wrapperClassName="w-full min-w-0 overflow-hidden block"
              className="text-[11px] sm:text-xs text-[#FFF9F0] truncate block font-medium tracking-wide"
            />
          </div>
        </div>

        {/* Right: Currency Dropdown & Concierge */}
        <div className="flex items-center space-x-2 sm:space-x-3 shrink-0 ml-auto">
          {/* Currency Dropdown */}
          <div className="relative shrink-0">
            <button
              type="button"
              onClick={() => setIsCurrencyOpen(!isCurrencyOpen)}
              className="flex items-center space-x-1.5 text-[11px] font-semibold text-[#DFBD95] hover:text-white px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-full border border-[#DFBD95]/30 hover:border-[#DFBD95] bg-black/30 hover:bg-black/50 transition-all shadow-2xs whitespace-nowrap"
            >
              <span>{CURRENCY_RATES[selectedCurrency]?.label || "INR (₹)"}</span>
              <ChevronDown className={`w-3 h-3 transition-transform ${isCurrencyOpen ? "rotate-180" : ""}`} />
            </button>
            {isCurrencyOpen && (
              <div className="absolute right-0 mt-1.5 w-36 bg-[#240316] border border-[#C49A45]/50 rounded-xl shadow-2xl py-1.5 z-50 text-[11px] backdrop-blur-md animate-in fade-in zoom-in-95 duration-100">
                <div className="px-3 py-1 text-[9.5px] font-bold uppercase tracking-wider text-[#C49A45]/70 border-b border-white/5 mb-1">
                  Currency
                </div>
                {Object.entries(CURRENCY_RATES).map(([code, val]) => (
                  <button
                    key={code}
                    type="button"
                    onClick={() => {
                      onCurrencyChange(code);
                      setIsCurrencyOpen(false);
                    }}
                    className={`w-full text-left px-3 py-1.5 hover:bg-[#480930] flex items-center justify-between transition-colors ${
                      selectedCurrency === code ? "text-[#C49A45] font-bold bg-white/5" : "text-white/85"
                    }`}
                  >
                    <span>{val.label}</span>
                    {selectedCurrency === code && <Check className="w-3 h-3 text-[#C49A45]" />}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Reworked Concierge without fake phone numbers */}
          <div className="hidden xl:inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-full bg-white/5 border border-[#C49A45]/20 hover:border-[#C49A45]/40 transition-colors shrink-0 max-w-[200px] truncate">
            <Sparkles className="w-3 h-3 text-[#E5C158] shrink-0" />
            <ToolkitText
              id="princess-header-concierge"
              text={sanitizedConcierge}
              onUpdate={(id, val) => onUpdateHeader?.({ ...(headerData || {}), concierge: val })}
              previewMode={previewMode}
              as="span"
              className="text-[11px] font-medium text-[#FFF9F0]/90 hover:text-white truncate"
            />
          </div>
        </div>
      </div>

      {/* Main Luxury Brand Header */}
      <div className={`px-3 sm:px-6 lg:px-8 py-2.5 sm:py-3.5 transition-all ${isScrolled ? "bg-white/95 shadow-md backdrop-blur-md" : "bg-[#FFF9F0]"}`}>
        <div className="max-w-[1440px] mx-auto flex items-center justify-between gap-2 sm:gap-4">
          
          {/* Left: Mobile Menu Trigger & Search Input (Desktop) */}
          <div className="flex items-center space-x-2 sm:space-x-3 shrink-0 lg:flex-1 lg:min-w-0 relative z-20">
            <button
              type="button"
              onClick={onOpenMobileMenu}
              className="lg:hidden relative flex items-center justify-center bg-[#480930] hover:bg-[#340522] text-[#E3C77A] w-8 h-8 sm:w-9 sm:h-9 rounded-full transition shadow-sm shrink-0 cursor-pointer"
              aria-label="Open navigation menu"
            >
              <Menu className="w-4 h-4 sm:w-4.5 sm:h-4.5 text-[#E3C77A]" />
            </button>

            <button
              type="button"
              onClick={onOpenSearch}
              className="hidden xl:flex items-center space-x-2 text-xs text-neutral-500 bg-white border border-[#E5E0D8] rounded-full px-3.5 py-1.5 hover:border-[#480930] transition shadow-xs max-w-[200px] w-full truncate shrink"
            >
              <Search className="w-3.5 h-3.5 text-[#C49A45] shrink-0" />
              <span className="truncate">Search harams, chokers...</span>
            </button>
          </div>

          {/* Center: Brand Crest & Royal Title */}
          <div className="flex-1 min-w-0 flex flex-col items-center cursor-pointer select-none text-center sm:max-w-[400px] md:max-w-[520px] px-1.5 sm:px-2 overflow-hidden" onClick={() => onNavigate("home")}>
            {headerData?.logo && (
              <PrincessEditableImage
                id="princess-header-logo"
                src={headerData.logo}
                defaultSrc={headerData.logo}
                alt="Brand Logo"
                label="Brand Logo"
                className="h-8 sm:h-10 w-auto object-contain mx-auto mb-1"
                wrapperClassName="mx-auto"
                block={headerData}
                onUpdate={onUpdateHeader}
                previewMode={previewMode}
              />
            )}
            <div className="flex items-center justify-center space-x-1.5 sm:space-x-2 max-w-full min-w-0 overflow-hidden">
              <Crown className="w-4 h-4 sm:w-5 sm:h-5 text-[#C49A45] shrink-0" />
              <ToolkitText
                id="princess-header-brand"
                text={headerData?.brandName || siteName || "PRINCESS"}
                color={headerData?.brandColor || "#480930"}
                onColorChange={(newCol) => onUpdateHeader?.({ ...(headerData || {}), brandColor: newCol })}
                onUpdate={(id, val) => onUpdateHeader?.({ ...(headerData || {}), brandName: val })}
                previewMode={previewMode}
                as="span"
                wrapperClassName="min-w-0 max-w-full overflow-hidden"
                className="font-serif tracking-[0.08em] sm:tracking-[0.16em] text-sm sm:text-base md:text-xl lg:text-2xl font-bold uppercase text-[#480930] truncate block max-w-full overflow-hidden whitespace-nowrap text-ellipsis"
              />
            </div>
            <ToolkitText
              id="princess-header-slogan"
              text={headerData?.slogan || "Luxury Indian Bridal Jewellery & Heirloom Rentals"}
              onUpdate={(id, val) => onUpdateHeader?.({ ...(headerData || {}), slogan: val })}
              previewMode={previewMode}
              as="span"
              className="font-serif italic text-[9px] sm:text-xs text-[#7A6B60] tracking-wider sm:tracking-widest mt-0.5 truncate max-w-full block overflow-hidden"
            />
          </div>

          {/* Right: Actions (Search, Wishlist, Cart Drawer) */}
          <div className="flex items-center justify-end space-x-1 sm:space-x-3 shrink-0 lg:flex-1 lg:min-w-0 relative z-20">
            <button
              type="button"
              onClick={() => {
                if (typeof window !== "undefined") {
                  window.location.hash = "#customer-portal";
                }
              }}
              className="relative flex items-center justify-center bg-[#480930] hover:bg-[#340522] text-[#E3C77A] w-8 h-8 sm:w-9 sm:h-9 rounded-full transition shadow-sm shrink-0 cursor-pointer"
              title="Customer Portal"
              aria-label="Customer Portal"
            >
              <User className="w-4 h-4 sm:w-4.5 sm:h-4.5 text-[#E3C77A]" stroke="#E3C77A" style={{ color: "#E3C77A" }} />
            </button>

            <button
              type="button"
              onClick={() => {
                if (onOpenWishlist) onOpenWishlist();
                window.dispatchEvent(
                  new CustomEvent("site_cart_notification", {
                    detail: { message: `You have ${displayWishlistCount} saved item(s) in your Wishlist` },
                  })
                );
              }}
              className="relative flex items-center justify-center bg-[#480930] hover:bg-[#340522] text-[#E3C77A] w-8 h-8 sm:w-9 sm:h-9 rounded-full transition shadow-sm shrink-0 cursor-pointer"
              title="Saved Wishlist"
              aria-label="Wishlist"
            >
              <Heart className="w-4 h-4 sm:w-4.5 sm:h-4.5 text-[#E3C77A]" stroke="#E3C77A" style={{ color: "#E3C77A" }} />
              {displayWishlistCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-[#C49A45] text-[#2F1E10] text-[9px] sm:text-[10px] font-bold w-4 h-4 sm:w-4.5 sm:h-4.5 rounded-full flex items-center justify-center border-2 border-[#FFF9F0] shadow-sm">
                  {displayWishlistCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                if (onOpenCart) onOpenCart();
                window.dispatchEvent(new CustomEvent("open_site_cart_drawer", { detail: { siteId: "princess-jewelery" } }));
              }}
              className="relative flex items-center space-x-1 sm:space-x-1.5 bg-[#480930] hover:bg-[#340522] text-[#FFF9F0] px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-full text-[11px] sm:text-xs font-semibold tracking-wider transition shadow-sm shrink-0 cursor-pointer"
              aria-label="Shopping Bag"
            >
              <ShoppingBag className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#E3C77A]" />
              <span className="hidden xs:inline">BAG</span>
              {displayCartCount > 0 && (
                <span className="bg-[#C49A45] text-[#2F1E10] font-bold text-[9px] sm:text-[10px] px-1 sm:px-1.5 py-0.5 rounded-full">
                  {displayCartCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Desktop Navigation Links */}
      <nav className="hidden lg:block bg-[#FAF6EE] border-t border-[#EAE3D2] px-6 py-2.5">
        <ul className="max-w-[1440px] mx-auto flex items-center justify-start sm:justify-center space-x-6 lg:space-x-8 text-xs font-serif tracking-widest uppercase font-semibold text-[#3D2C2E] overflow-x-auto no-scrollbar py-0.5">
          {navItems.map((item, idx) => (
            <li key={idx} className="relative group shrink-0 whitespace-nowrap">
              <button
                type="button"
                onClick={item.action}
                className="hover:text-[#6D144A] transition-colors py-1 flex items-center space-x-1 cursor-pointer"
              >
                <PrincessEditableText
                  id={`princess-nav-${idx}`}
                  defaultText={item.label}
                  block={headerData}
                  onUpdate={onUpdateHeader}
                  previewMode={previewMode}
                  as="span"
                />
                {item.badge && (
                  <span className="bg-[#6D144A] text-[#FFF9F0] text-[9px] px-1.5 py-0.5 rounded-full uppercase tracking-tighter shrink-0 font-sans font-bold">
                    {item.badge}
                  </span>
                )}
              </button>
              <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-[#C49A45] transition-all duration-300 group-hover:w-full" />
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}

// ─────────────────────────────────────────────────────────────
// 2. HERO BANNER CAROUSEL BLOCK
// ─────────────────────────────────────────────────────────────
export function PrincessHeroBlock({
  block = {},
  onUpdate = () => {},
  previewMode = true,
  onNavigate = () => {},
}) {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const timerRef = useRef(null);

  const slides = PRINCESS_HERO_SLIDES;

  useEffect(() => {
    if (isPaused) return;
    timerRef.current = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 6000);
    return () => clearInterval(timerRef.current);
  }, [isPaused, slides.length]);

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % slides.length);
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev === 0 ? slides.length - 1 : prev - 1));
  };

  const current = slides[currentSlide];

  return (
    <section
      id="princess-hero"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      className="relative w-full bg-[#FAF7F2] py-3 sm:py-6 overflow-hidden select-none"
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative rounded-2xl sm:rounded-3xl overflow-hidden shadow-2xl min-h-[420px] sm:min-h-[500px] md:min-h-[540px] flex items-center border border-black/10">
          
          {/* Background Image with Dark/Warm Gradients */}
          <div className="absolute inset-0 z-0">
            <PrincessEditableImage
              id={`hero-slide-${currentSlide}-image`}
              src={block[`hero-slide-${currentSlide}-image`] || current.image}
              defaultSrc={current.image}
              alt={Array.isArray(current.headlineMain) ? current.headlineMain.join(" ") : current.headlineMain}
              label={`Hero Slide ${currentSlide + 1} Image`}
              className="w-full h-full object-cover object-right md:object-center transition-all duration-700 ease-out"
              wrapperClassName="w-full h-full"
              block={block}
              onUpdate={onUpdate}
              previewMode={previewMode}
              fallbackSrc={current.image}
            />
            {current.cardTheme.startsWith("dark") ? (
              <div className="absolute inset-0 bg-gradient-to-r from-black/95 via-black/75 to-transparent sm:w-2/3 pointer-events-none" />
            ) : (
              <div className="absolute inset-0 bg-gradient-to-r from-[#FFF9F0]/95 via-[#FFF9F0]/85 to-transparent sm:w-2/3 pointer-events-none" />
            )}
          </div>

          {/* Navigation Arrows */}
          <button
            type="button"
            onClick={prevSlide}
            aria-label="Previous Slide"
            className="absolute left-3 sm:left-6 top-1/2 -translate-y-1/2 z-30 w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-white/80 hover:bg-white text-[#480930] shadow-lg flex items-center justify-center transition hover:scale-105 active:scale-95 cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5 sm:w-6 sm:h-6" />
          </button>

          <button
            type="button"
            onClick={nextSlide}
            aria-label="Next Slide"
            className="absolute right-3 sm:right-6 top-1/2 -translate-y-1/2 z-30 w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-white/80 hover:bg-white text-[#480930] shadow-lg flex items-center justify-center transition hover:scale-105 active:scale-95 cursor-pointer"
          >
            <ChevronRight className="w-5 h-5 sm:w-6 sm:h-6" />
          </button>

          {/* Hero Content Overlay */}
          <div className="relative z-10 w-full px-8 sm:px-14 lg:px-20 py-10 max-w-2xl" data-custom-color={current.cardTheme.startsWith("dark") ? "true" : undefined} data-princess-hero="true">
            <div className="space-y-3 sm:space-y-4">
              
              {/* Badge */}
              <div className="flex items-center space-x-2">
                <span className="w-4 h-[1px] bg-[#DFBD95]" />
                <PrincessEditableText
                  id={`hero-slide-${currentSlide}-badge`}
                  defaultText={current.badge}
                  block={block}
                  onUpdate={onUpdate}
                  previewMode={previewMode}
                  as="span"
                  className={`text-[11px] sm:text-xs tracking-[0.3em] uppercase font-bold ${current.cardTheme.startsWith("dark") ? "text-[#DFBD95]" : "text-[#6D144A]"}`}
                />
                <span className="w-4 h-[1px] bg-[#DFBD95]" />
              </div>

              {/* Headlines */}
              <div className="space-y-1">
                {current.headlineTop && (
                  <PrincessEditableText
                    id={`hero-slide-${currentSlide}-top`}
                    defaultText={current.headlineTop}
                    block={block}
                    onUpdate={onUpdate}
                    previewMode={previewMode}
                    as="p"
                    className="text-xs sm:text-sm font-serif tracking-[0.25em] uppercase text-[#DFBD95]"
                  />
                )}
                <PrincessEditableText
                  id={`hero-slide-${currentSlide}-main`}
                  defaultText={Array.isArray(current.headlineMain) ? current.headlineMain.join(" ") : current.headlineMain}
                  block={block}
                  onUpdate={onUpdate}
                  previewMode={previewMode}
                  as="h1"
                  className={`font-serif text-3xl sm:text-5xl lg:text-6xl font-normal tracking-tight uppercase leading-[1.1] ${current.cardTheme.startsWith("dark") ? "text-[#FFF9F0]" : "text-[#2C0E1B]"}`}
                />
                {current.headlineSub && (
                  <PrincessEditableText
                    id={`hero-slide-${currentSlide}-sub`}
                    defaultText={current.headlineSub}
                    block={block}
                    onUpdate={onUpdate}
                    previewMode={previewMode}
                    as="p"
                    className={`text-xs sm:text-sm font-sans tracking-[0.2em] uppercase font-semibold pt-1 ${current.cardTheme.startsWith("dark") ? "text-[#DFBD95]" : "text-[#6D144A]"}`}
                  />
                )}
              </div>

              {/* Tagline */}
              <PrincessEditableText
                id={`hero-slide-${currentSlide}-tagline`}
                defaultText={current.tagline}
                block={block}
                onUpdate={onUpdate}
                previewMode={previewMode}
                as="p"
                className={`text-xs sm:text-sm max-w-lg leading-relaxed ${current.cardTheme.startsWith("dark") ? "text-[#F3E5D8]/85 font-light" : "text-[#4A1828]/85 font-normal"}`}
              />

              {/* CTA Button */}
              <div className="pt-3 sm:pt-5">
                <button
                  type="button"
                  onClick={() => onNavigate("shop", { category: current.ctaCategory })}
                  className="group inline-flex items-center space-x-2 bg-[#D9B78F] hover:bg-[#C9A477] text-[#280516] px-6 sm:px-8 py-2.5 sm:py-3 rounded-full font-bold text-xs sm:text-sm tracking-widest uppercase shadow-lg transition-all transform hover:-translate-y-0.5 active:scale-95 cursor-pointer"
                >
                  <PrincessEditableText
                    id={`hero-slide-${currentSlide}-cta`}
                    defaultText={current.ctaText}
                    block={block}
                    onUpdate={onUpdate}
                    previewMode={previewMode}
                    as="span"
                  />
                  <ArrowRight className="w-4 h-4 text-[#280516] group-hover:translate-x-1 transition-transform" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Carousel Indicator Dots */}
        <div className="flex items-center justify-center space-x-2.5 mt-4">
          {slides.map((_, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setCurrentSlide(idx)}
              aria-label={`Go to slide ${idx + 1}`}
              className={`w-2 h-2 rotate-45 transition-all duration-300 cursor-pointer ${currentSlide === idx ? "bg-[#480930] scale-150 shadow-sm" : "bg-[#D1D5DB] hover:bg-[#9CA3AF]"}`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

// ─────────────────────────────────────────────────────────────
// 3. TREAT IN LITTLE DELIGHTS BLOCK (Budget & Quick Shop)
// ─────────────────────────────────────────────────────────────
export function PrincessTreatDelightsBlock({ block = {}, onUpdate = () => {}, previewMode = true, onNavigate = () => {} }) {
  return (
    <section className="py-10 sm:py-14 bg-[#FAF6EE] border-b border-[#EAE3D2]">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto mb-6 sm:mb-8">
          <PrincessEditableText
            id="treat-delights-title"
            defaultText="Treat In Little Delights"
            block={block}
            onUpdate={onUpdate}
            previewMode={previewMode}
            as="h2"
            className="font-serif text-2xl sm:text-3xl lg:text-4xl font-normal text-[#242020] tracking-tight"
          />
          <PrincessEditableText
            id="treat-delights-desc"
            defaultText="Precious handcrafted jewellery curated for every celebration."
            block={block}
            onUpdate={onUpdate}
            previewMode={previewMode}
            as="p"
            className="text-xs sm:text-sm text-[#7A6B60] mt-1 font-normal"
          />
        </div>

        {/* Grid: 1 Big Bridal Card + 2 Stacked Budget Cards */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-5 sm:gap-6 items-stretch">
          
          {/* Main Large Bridal & Rental Feature */}
          <div
            onClick={() => onNavigate("shop", { category: "bridal" })}
            className="md:col-span-6 lg:col-span-7 group bg-white rounded-2xl overflow-hidden cursor-pointer shadow-xs hover:shadow-md transition-all duration-300 border border-neutral-200/80 p-3 flex flex-col"
          >
            <div className="relative w-full flex-1 min-h-[240px] sm:min-h-[290px] lg:min-h-[330px] rounded-xl overflow-hidden bg-[#FAF8F5] border border-black/90 group-hover:border-black transition-colors">
              <PrincessEditableImage
                id="treat-card1-image"
                src={block["treat-card1-image"] || PRINCESS_ASSETS.budgetBridalSet}
                defaultSrc={PRINCESS_ASSETS.budgetBridalSet}
                alt="Bridal Sets & Sanctuary Rentals"
                label="Bridal Set Image"
                className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500 ease-out"
                wrapperClassName="w-full h-full"
                block={block}
                onUpdate={onUpdate}
                previewMode={previewMode}
                fallbackSrc={PRINCESS_ASSETS.budgetBridalSet}
              />
            </div>
            <div className="pt-3 px-1 flex flex-col sm:flex-row sm:items-center justify-between gap-2 mt-auto">
              <div>
                <PrincessEditableText
                  id="treat-card1-title"
                  defaultText="Bridal Sets & Sanctuary Rentals"
                  block={block}
                  onUpdate={onUpdate}
                  previewMode={previewMode}
                  as="h3"
                  className="font-serif text-base sm:text-lg font-medium text-black group-hover:text-[#6D144A] transition"
                />
                <PrincessEditableText
                  id="treat-card1-desc"
                  defaultText="Complete royal temple harams, uncut polki chokers & sanitized bridal rental sets."
                  block={block}
                  onUpdate={onUpdate}
                  previewMode={previewMode}
                  as="p"
                  className="text-xs text-neutral-600 font-light mt-0.5"
                />
              </div>
              <div className="flex items-center space-x-1 text-xs font-semibold text-black group-hover:text-[#6D144A] group-hover:translate-x-1 transition-all shrink-0 self-start sm:self-center">
                <PrincessEditableText
                  id="treat-card1-cta"
                  defaultText="Explore Bridal Edit"
                  block={block}
                  onUpdate={onUpdate}
                  previewMode={previewMode}
                  as="span"
                  className="tracking-wider uppercase text-[11px]"
                />
                <ArrowRight className="w-3.5 h-3.5" />
              </div>
            </div>
          </div>

          {/* Right Column: Jhumkas Under 1500 & Chokers Under 5000 */}
          <div className="md:col-span-6 lg:col-span-5 flex flex-col gap-5 sm:gap-6 justify-between">
            
            {/* Card 1: Under 1500 Jhumkas */}
            <div
              onClick={() => onNavigate("shop", { maxPrice: 1500 })}
              className="group bg-white rounded-2xl overflow-hidden cursor-pointer shadow-xs hover:shadow-md transition-all duration-300 border border-neutral-200/80 p-3 flex flex-col flex-1"
            >
              <div className="relative w-full aspect-[16/9] sm:aspect-[16/8.5] rounded-xl overflow-hidden bg-[#FAF8F5] border border-black/90 group-hover:border-black transition-colors">
                <PrincessEditableImage
                  id="treat-card2-image"
                  src={block["treat-card2-image"] || PRINCESS_ASSETS.budgetJhumkas}
                  defaultSrc={PRINCESS_ASSETS.budgetJhumkas}
                  alt="Jhumkas Under 1500"
                  label="Jhumkas Image"
                  className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500 ease-out"
                  wrapperClassName="w-full h-full"
                  block={block}
                  onUpdate={onUpdate}
                  previewMode={previewMode}
                  fallbackSrc={PRINCESS_ASSETS.budgetJhumkas}
                />
              </div>
              <div className="pt-2.5 px-1 flex items-center justify-between mt-auto">
                <div>
                  <PrincessEditableText
                    id="treat-card2-title"
                    defaultText="Under ₹1,500"
                    block={block}
                    onUpdate={onUpdate}
                    previewMode={previewMode}
                    as="h4"
                    className="font-serif text-sm sm:text-base font-medium text-black group-hover:text-[#6D144A] transition"
                  />
                  <PrincessEditableText
                    id="treat-card2-desc"
                    defaultText="Handcrafted Jhumkas"
                    block={block}
                    onUpdate={onUpdate}
                    previewMode={previewMode}
                    as="p"
                    className="text-[11px] text-neutral-500 font-light mt-0.5"
                  />
                </div>
                <div className="flex items-center space-x-1 text-xs font-semibold text-black group-hover:translate-x-1 transition-transform">
                  <PrincessEditableText
                    id="treat-card2-cta"
                    defaultText="Shop"
                    block={block}
                    onUpdate={onUpdate}
                    previewMode={previewMode}
                    as="span"
                    className="text-[10px] uppercase tracking-wide"
                  />
                  <ArrowRight className="w-3 h-3" />
                </div>
              </div>
            </div>

            {/* Card 2: Under 5000 Chokers */}
            <div
              onClick={() => onNavigate("shop", { maxPrice: 5000 })}
              className="group bg-white rounded-2xl overflow-hidden cursor-pointer shadow-xs hover:shadow-md transition-all duration-300 border border-neutral-200/80 p-3 flex flex-col flex-1"
            >
              <div className="relative w-full aspect-[16/9] sm:aspect-[16/8.5] rounded-xl overflow-hidden bg-[#FAF8F5] border border-black/90 group-hover:border-black transition-colors">
                <PrincessEditableImage
                  id="treat-card3-image"
                  src={block["treat-card3-image"] || PRINCESS_ASSETS.budgetChokers}
                  defaultSrc={PRINCESS_ASSETS.budgetChokers}
                  alt="Festive Chokers Under 5000"
                  label="Chokers Image"
                  className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500 ease-out"
                  wrapperClassName="w-full h-full"
                  block={block}
                  onUpdate={onUpdate}
                  previewMode={previewMode}
                  fallbackSrc={PRINCESS_ASSETS.budgetChokers}
                />
              </div>
              <div className="pt-2.5 px-1 flex items-center justify-between mt-auto">
                <div>
                  <PrincessEditableText
                    id="treat-card3-title"
                    defaultText="Under ₹5,000"
                    block={block}
                    onUpdate={onUpdate}
                    previewMode={previewMode}
                    as="h4"
                    className="font-serif text-sm sm:text-base font-medium text-black group-hover:text-[#6D144A] transition"
                  />
                  <PrincessEditableText
                    id="treat-card3-desc"
                    defaultText="Festive Chokers & Bangles"
                    block={block}
                    onUpdate={onUpdate}
                    previewMode={previewMode}
                    as="p"
                    className="text-[11px] text-neutral-500 font-light mt-0.5"
                  />
                </div>
                <div className="flex items-center space-x-1 text-xs font-semibold text-black group-hover:translate-x-1 transition-transform">
                  <PrincessEditableText
                    id="treat-card3-cta"
                    defaultText="Shop"
                    block={block}
                    onUpdate={onUpdate}
                    previewMode={previewMode}
                    as="span"
                    className="text-[10px] uppercase tracking-wide"
                  />
                  <ArrowRight className="w-3 h-3" />
                </div>
              </div>
            </div>

          </div>
        </div>
      </div>
    </section>
  );
}

// ─────────────────────────────────────────────────────────────
// 4. FIND YOUR PERFECT MATCH (Shop By Categories)
// ─────────────────────────────────────────────────────────────
export function PrincessCategoriesBlock({ block = {}, onUpdate = () => {}, previewMode = true, onNavigate = () => {} }) {
  const categories = [
    { id: "earrings", name: "EARRINGS", category: "accessories", subcategory: "earrings", image: PRINCESS_ASSETS.catEarrings },
    { id: "finger-rings", name: "FINGER RINGS", category: "accessories", subcategory: "finger-rings", image: PRINCESS_ASSETS.catRings },
    { id: "pendants", name: "PENDANTS", category: "necklaces", subcategory: "chokers", image: PRINCESS_ASSETS.catPendants },
    { id: "mangalsutra", name: "MANGALSUTRA", category: "bridal", subcategory: "long-necklace", image: PRINCESS_ASSETS.catMangalsutra },
    { id: "bracelets", name: "BRACELETS", category: "bangles", subcategory: "temple-bangles", image: PRINCESS_ASSETS.catBracelets },
    { id: "bangles", name: "BANGLES", category: "bangles", subcategory: "palakka-bangles", image: PRINCESS_ASSETS.catBangles },
    { id: "chains", name: "CHAINS", category: "necklaces", subcategory: "mid-length-haram", image: PRINCESS_ASSETS.catChains },
    { id: "view-all", name: "VIEW ALL", isViewAll: true }
  ];

  return (
    <section className="py-12 sm:py-16 bg-[#FFFFFF]">
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Title */}
        <div className="text-center mb-8 sm:mb-12">
          <PrincessEditableText
            id="categories-title"
            defaultText="Find Your Perfect Match"
            block={block}
            onUpdate={onUpdate}
            previewMode={previewMode}
            as="h2"
            className="font-serif text-3xl sm:text-4xl md:text-[40px] font-normal text-[#242020] tracking-tight"
          />
          <PrincessEditableText
            id="categories-subtitle"
            defaultText="Shop by Categories"
            block={block}
            onUpdate={onUpdate}
            previewMode={previewMode}
            as="p"
            className="font-serif text-sm sm:text-base md:text-lg text-[#7A6B60] mt-1 font-normal tracking-wide"
          />
        </div>

        {/* 8-card Category Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-5 sm:gap-7 lg:gap-8">
          {categories.map((cat) => (
            <div
              key={cat.id}
              onClick={() => {
                if (cat.isViewAll) onNavigate("shop", { category: "all" });
                else onNavigate("shop", { category: cat.category, subcategory: cat.subcategory });
              }}
              className="group cursor-pointer flex flex-col items-center select-none"
            >
              {cat.isViewAll ? (
                <div className="w-full aspect-square bg-[#FAF8F5] border border-black/90 group-hover:border-black rounded-2xl shadow-xs group-hover:shadow-md flex flex-col items-center justify-center p-4 text-center transition-all duration-300">
                  <PrincessEditableText
                    id="categories-viewall-count"
                    defaultText="10+"
                    block={block}
                    onUpdate={onUpdate}
                    previewMode={previewMode}
                    as="span"
                    className="font-serif text-3xl sm:text-4xl md:text-[42px] font-normal text-black leading-none mb-1.5 sm:mb-2"
                  />
                  <PrincessEditableText
                    id="categories-viewall-desc"
                    defaultText="Categories to choose from"
                    block={block}
                    onUpdate={onUpdate}
                    previewMode={previewMode}
                    as="span"
                    className="text-xs sm:text-[13px] text-neutral-600 font-normal leading-snug max-w-[140px]"
                  />
                </div>
              ) : (
                <div className="relative w-full aspect-square rounded-2xl overflow-hidden bg-[#FAF8F5] border border-black/90 group-hover:border-black shadow-xs group-hover:shadow-md transition-all duration-300">
                  <PrincessEditableImage
                    id={`cat-img-${cat.id}`}
                    src={block[`cat-img-${cat.id}`] || cat.image}
                    defaultSrc={cat.image}
                    alt={cat.name}
                    label={`${cat.name} Image`}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
                    wrapperClassName="w-full h-full"
                    block={block}
                    onUpdate={onUpdate}
                    previewMode={previewMode}
                    fallbackSrc={cat.image}
                  />
                </div>
              )}
              <PrincessEditableText
                id={`cat-item-name-${cat.id}`}
                defaultText={cat.name}
                block={block}
                onUpdate={onUpdate}
                previewMode={previewMode}
                as="h3"
                className="font-serif text-xs sm:text-[13px] md:text-sm font-medium tracking-[0.14em] text-black group-hover:text-[#6D144A] transition-colors uppercase text-center mt-3 sm:mt-3.5"
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─────────────────────────────────────────────────────────────
// 5. PRINCESS WORLD BLOCK (A Companion For Every Occasion)
// ─────────────────────────────────────────────────────────────
export function PrincessWorldBlock({ block = {}, onUpdate = () => {}, previewMode = true, onNavigate = () => {} }) {
  const worldCards = [
    { id: "wedding-wear", title: "Wedding Wear", subtitle: "Royal temple & polki harams", image: PRINCESS_ASSETS.weddingWear, category: "bridal" },
    { id: "party-wear", title: "Party Wear", subtitle: "Chokers & cocktail solitaires", image: PRINCESS_ASSETS.partyWear, category: "necklaces" },
    { id: "occasion-wear", title: "Occasion Wear", subtitle: "Festive jhumkas & harams", image: PRINCESS_ASSETS.occasionWear, category: "bridal" },
    { id: "regular-wear", title: "Regular Wear", subtitle: "Daily pendants & petite studs", image: PRINCESS_ASSETS.regularWear, category: "accessories" },
  ];

  return (
    <section className="py-10 sm:py-14 bg-[#FFFFFF] border-b border-[#EAE3D2]">
      <div className="max-w-[1160px] mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Title */}
        <div className="text-center mb-6 sm:mb-10">
          <PrincessEditableText
            id="world-section-title"
            defaultText="Princess World"
            block={block}
            onUpdate={onUpdate}
            previewMode={previewMode}
            as="h2"
            className="font-serif text-3xl sm:text-4xl md:text-[40px] font-normal text-[#242020] tracking-tight"
          />
          <PrincessEditableText
            id="world-section-sub"
            defaultText="A companion for every occasion"
            block={block}
            onUpdate={onUpdate}
            previewMode={previewMode}
            as="p"
            className="font-serif text-sm sm:text-base md:text-lg text-[#7A6B60] mt-1 font-normal tracking-wide"
          />
        </div>

        {/* 4 Cards Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
          {worldCards.map((card) => (
            <div
              key={card.id}
              onClick={() => onNavigate("shop", { category: card.category })}
              className="group cursor-pointer select-none flex flex-col"
            >
              <div className="relative w-full aspect-[4/5] rounded-2xl overflow-hidden bg-[#FAF8F5] border border-black/90 group-hover:border-black shadow-xs group-hover:shadow-md transition-all duration-300">
                <PrincessEditableImage
                  id={`world-img-${card.id}`}
                  src={block[`world-img-${card.id}`] || card.image}
                  defaultSrc={card.image}
                  alt={card.title}
                  label={`${card.title} Image`}
                  className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500 ease-out"
                  wrapperClassName="w-full h-full"
                  block={block}
                  onUpdate={onUpdate}
                  previewMode={previewMode}
                  fallbackSrc={card.image}
                />
              </div>
              <div className="mt-2.5 text-center">
                <PrincessEditableText
                  id={`world-${card.id}-title`}
                  defaultText={card.title}
                  block={block}
                  onUpdate={onUpdate}
                  previewMode={previewMode}
                  as="h3"
                  className="font-serif text-xs sm:text-sm md:text-base font-medium text-black group-hover:text-[#6D144A] transition-colors"
                />
                <PrincessEditableText
                  id={`world-${card.id}-sub`}
                  defaultText={card.subtitle}
                  block={block}
                  onUpdate={onUpdate}
                  previewMode={previewMode}
                  as="p"
                  className="text-[10px] sm:text-xs text-neutral-600 font-light mt-0.5"
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─────────────────────────────────────────────────────────────
// 6. TRENDING NOW PRODUCTS BLOCK
// ─────────────────────────────────────────────────────────────
export function PrincessTrendingBlock({
  block = {},
  onUpdate = () => {},
  previewMode = true,
  onNavigate = () => {},
  onOpenQuickView = () => {},
  onOpenRentalModal = () => {},
  onAddToCart = () => {},
  onToggleWishlist = () => {},
  wishlistMap = {},
  selectedCurrency = "INR"
}) {
  const [activeTab, setActiveTab] = useState("all");
  const [addOpen, setAddOpen] = useState(false);

  const tabs = [
    { id: "all", label: "All Bestsellers" },
    { id: "necklaces", label: "Neckpieces" },
    { id: "earrings", label: "Jhumkas" },
    { id: "bangles", label: "Bangles & Stacks" },
    { id: "rental", label: "Bridal Rentals" },
  ];

  const customProducts = Array.isArray(block.customProducts) ? block.customProducts : [];
  const allTrending = [...customProducts, ...PRINCESS_PRODUCTS.filter((prod) => prod.isTrending)];

  const filteredProducts = allTrending.filter((prod) => {
    if (activeTab === "all") return true;
    if (activeTab === "rental") return prod.type === "RENTAL";
    if (activeTab === "necklaces") return prod.category === "necklaces";
    if (activeTab === "earrings") return (prod.subcategory || "").includes("earring");
    if (activeTab === "bangles") return prod.category === "bangles";
    return true;
  }).slice(0, 8 + customProducts.length);

  return (
    <section className="py-14 sm:py-18 bg-[#FAF6EE] border-b border-[#EAE3D2]">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header with Tabs */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 pb-4 border-b border-[#EAE3D2] gap-4">
          <div>
            <PrincessEditableText
              id="trending-section-title"
              defaultText="Trending Now"
              block={block}
              onUpdate={onUpdate}
              previewMode={previewMode}
              as="h2"
              className="font-serif text-3xl sm:text-4xl font-bold text-[#4A1228] tracking-tight"
            />
            <PrincessEditableText
              id="trending-section-sub"
              defaultText="Our most coveted handcrafted temple harams, polki chokers, jhumkas, and bridal sets."
              block={block}
              onUpdate={onUpdate}
              previewMode={previewMode}
              as="p"
              className="text-xs sm:text-sm text-[#7A6B60] mt-1 font-normal"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`text-xs font-medium px-3.5 py-1.5 rounded-full transition-all duration-300 cursor-pointer ${activeTab === tab.id ? "bg-[#4A1228] text-[#FFF9F0] shadow-xs font-bold" : "bg-white/80 hover:bg-white text-[#5C4A3C] border border-[#E3D8C3]"}`}
              >
                <PrincessEditableText
                  id={`trending-tab-${tab.id}`}
                  defaultText={tab.label}
                  block={block}
                  onUpdate={onUpdate}
                  previewMode={previewMode}
                  as="span"
                />
              </button>
            ))}

            {!previewMode && (
              <button
                type="button"
                onClick={() => setAddOpen(true)}
                className="inline-flex items-center gap-1 text-xs font-bold px-3.5 py-1.5 rounded-full bg-[#C49A45] text-white hover:brightness-105 shadow-xs cursor-pointer"
                title="Add new product to Trending Now"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Product</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => onNavigate("shop", { category: "all" })}
              className="text-xs font-bold text-[#4A1228] hover:text-[#C49A45] flex items-center space-x-1 ml-2 tracking-wider uppercase transition group cursor-pointer"
            >
              <PrincessEditableText
                id="trending-view-all-btn"
                defaultText="VIEW ALL"
                block={block}
                onUpdate={onUpdate}
                previewMode={previewMode}
                as="span"
              />
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
            </button>
          </div>
        </div>

        {/* 4-column Product Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-7 lg:gap-8">
          {filteredProducts.map((prod) => (
            <div key={prod.id} className="relative">
              {!previewMode && prod.isCustom && (
                <button
                  type="button"
                  title="Delete added product"
                  onClick={() => onUpdate?.({ ...(block || {}), customProducts: customProducts.filter((x) => x.id !== prod.id) })}
                  className="absolute top-2 left-2 z-30 w-6 h-6 rounded-full bg-white/95 shadow flex items-center justify-center text-rose-600 hover:bg-rose-50 cursor-pointer"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              )}
              <PrincessProductCard
                product={prod}
                block={block}
                onUpdate={onUpdate}
                previewMode={previewMode}
                onNavigate={onNavigate}
                onOpenQuickView={onOpenQuickView}
                onOpenRentalModal={onOpenRentalModal}
                onAddToCart={onAddToCart}
                onToggleWishlist={onToggleWishlist}
                isWishlisted={!!wishlistMap[prod.id]}
                selectedCurrency={selectedCurrency}
              />
            </div>
          ))}
        </div>
      </div>

      <QuickAddProductModal
        isOpen={addOpen}
        onClose={() => setAddOpen(false)}
        showCategory
        categories={["necklaces", "earrings", "bangles"]}
        defaultCategory="necklaces"
        defaultName="Royal Kundan Bridal Choker Set"
        defaultRate={3499}
        defaultOldRate={4999}
        defaultRating={4.8}
        defaultImage={PRINCESS_PRODUCTS[0]?.image || ""}
        accentColor="#4A1228"
        onAdd={(prod) => {
          const newProd = {
            id: `pj-custom-${Date.now()}`,
            name: prod.name,
            price: prod.price,
            originalPrice: prod.old || undefined,
            rating: prod.rating,
            reviews: 14,
            category: prod.cat || "necklaces",
            subcategory: prod.cat || "necklaces",
            type: "SALE",
            isTrending: true,
            isCustom: true,
            image: prod.image,
          };
          onUpdate?.({ ...(block || {}), customProducts: [newProd, ...customProducts] });
        }}
      />
    </section>
  );
}

// ─────────────────────────────────────────────────────────────
// PRODUCT CARD COMPONENT (Shared)
// ─────────────────────────────────────────────────────────────
export function PrincessProductCard({
  product,
  block = {},
  onUpdate = () => {},
  previewMode = true,
  onNavigate = () => {},
  onOpenQuickView = () => {},
  onOpenRentalModal = () => {},
  onAddToCart = () => {},
  onToggleWishlist = () => {},
  isWishlisted = false,
  selectedCurrency = "INR"
}) {
  const isRental = product.type === "RENTAL";
  const mainImage = product.images?.[0] || PRINCESS_ASSETS.hero1;
  const secondaryImage = product.images?.[1] || mainImage;

  // Live sync for like / wishlist button backed by MongoDB (/api/wishlists/princess-jewelery)
  const [localWishlisted, setLocalWishlisted] = useState(() => {
    hydratePrincessWishlist();
    return !!memoryPrincessWishlistMap[product?.id];
  });

  useEffect(() => {
    const handleWishlistEvent = (e) => {
      if (e.detail?.wishlistMap && product?.id) {
        setLocalWishlisted(!!e.detail.wishlistMap[product.id]);
      }
    };
    window.addEventListener("princess_wishlist_updated", handleWishlistEvent);
    return () => window.removeEventListener("princess_wishlist_updated", handleWishlistEvent);
  }, [product?.id]);

  const effectiveWishlisted = isWishlisted || localWishlisted;

  const handleToggleLike = (e) => {
    e.stopPropagation();
    const nextState = !effectiveWishlisted;
    setLocalWishlisted(nextState);
    const nextMap = { ...memoryPrincessWishlistMap };
    if (nextState) nextMap[product.id] = product;
    else delete nextMap[product.id];
    memoryPrincessWishlistMap = nextMap;

    window.dispatchEvent(
      new CustomEvent("princess_wishlist_updated", { detail: { wishlistMap: nextMap, count: Object.keys(nextMap).length } })
    );
    window.dispatchEvent(
      new CustomEvent("site_cart_notification", {
        detail: { message: nextState ? `Saved "${product.name}" to Wishlist!` : `Removed from Wishlist` },
      })
    );
    apiPost("/api/wishlists/princess-jewelery/toggle", { itemId: product.id, item: product }).catch(() => {});
    if (onToggleWishlist) {
      onToggleWishlist(product);
    }
  };

  const handleAddToCartClick = (e) => {
    e.stopPropagation();
    try {
      const priceNum =
        typeof product.price === "number"
          ? product.price
          : parseFloat(String(product.price || "0").replace(/[^0-9.]/g, "")) || 2499;
      const itemToAdd = {
        id: product.id,
        name: product.name,
        price: `₹${priceNum.toLocaleString("en-IN")}`,
        numericPrice: priceNum,
        image: (product.images && product.images[0]) || product.image || "",
        qty: 1,
      };
      addToCart("princess-jewelery", itemToAdd);
      window.dispatchEvent(new CustomEvent("open_site_cart_drawer", { detail: { siteId: "princess-jewelery" } }));
      window.dispatchEvent(
        new CustomEvent("site_cart_notification", { detail: { message: `Added "${product.name}" to Bag!` } })
      );
    } catch (err) {
      console.warn("Failed to add to cart:", err);
    }
    if (onAddToCart) {
      onAddToCart(product);
    }
  };

  const handleRentClick = (e) => {
    e.stopPropagation();
    try {
      const priceNum =
        typeof product.price === "number"
          ? product.price
          : parseFloat(String(product.price || "0").replace(/[^0-9.]/g, "")) || 4999;
      const dailyRate = product.rentalRatePerDay || Math.round(priceNum * 0.15);
      const rentalFee = dailyRate * 3;
      const itemToAdd = {
        id: `${product.id}-rental`,
        name: `${product.name} (3-Day Rental)`,
        price: `₹${rentalFee.toLocaleString("en-IN")}`,
        numericPrice: rentalFee,
        image: (product.images && product.images[0]) || product.image || "",
        qty: 1,
        isRental: true,
      };
      addToCart("princess-jewelery", itemToAdd);
      window.dispatchEvent(new CustomEvent("open_site_cart_drawer", { detail: { siteId: "princess-jewelery" } }));
      window.dispatchEvent(
        new CustomEvent("site_cart_notification", { detail: { message: `Added "${product.name}" (3-Day Rental) to Bag!` } })
      );
    } catch (err) {
      console.warn("Failed to add rental to cart:", err);
    }
    if (onOpenRentalModal && typeof onOpenRentalModal === "function") {
      onOpenRentalModal(product);
    }
    if (onAddToCart && typeof onAddToCart === "function") {
      onAddToCart(product);
    }
  };

  return (
    <div className="group bg-white rounded-2xl overflow-hidden border border-[#E3D8C3] hover:border-[#C49A45] shadow-xs hover:shadow-xl transition-all duration-300 flex flex-col justify-between select-none">
      
      {/* Top Image Container */}
      <div
        className="relative aspect-square w-full overflow-hidden bg-[#FAF8F5] cursor-pointer"
        onClick={() => previewMode && onNavigate("product-detail", { slug: product.slug })}
      >
        <PrincessEditableImage
          id={`prod-${product.id}-img`}
          src={block?.[`prod-${product.id}-img`] || mainImage}
          defaultSrc={mainImage}
          label={`${product.name} Photo`}
          block={block}
          onUpdate={onUpdate}
          previewMode={previewMode}
          className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700 ease-out"
          containerClassName="w-full h-full"
          allowRemove={true}
        />

        {/* Badges: SALE vs RENTAL */}
        <div className="absolute top-2.5 left-2.5 flex flex-col gap-1 items-start z-10 pointer-events-auto">
          {isRental ? (
            <PrincessEditableText
              id={`prod-${product.id}-rental-tag`}
              defaultText="Rental Set"
              block={block}
              onUpdate={onUpdate}
              previewMode={previewMode}
              as="span"
              className="bg-[#6D144A] text-white text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md shadow-xs"
            />
          ) : product.discount ? (
            <PrincessEditableText
              id={`prod-${product.id}-discount-tag`}
              defaultText={`${product.discount}% OFF`}
              block={block}
              onUpdate={onUpdate}
              previewMode={previewMode}
              as="span"
              className="bg-[#8F2925] text-white text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md shadow-xs"
            />
          ) : null}
        </div>

        {/* Top Right: Wishlist Heart Button */}
        <button
          type="button"
          onClick={handleToggleLike}
          className="absolute top-2.5 right-2.5 w-8 h-8 rounded-full bg-white/90 hover:bg-white text-[#4A1228] shadow-md flex items-center justify-center transition-all hover:scale-110 active:scale-95 z-10 cursor-pointer"
          aria-label="Wishlist"
        >
          <Heart className={`w-4 h-4 transition-colors ${effectiveWishlisted ? "fill-[#8F2925] text-[#8F2925]" : "text-[#4A1228]"}`} />
        </button>

        {/* Quick View Button (Slide up on hover) */}
        <div className="absolute bottom-2.5 inset-x-2.5 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-10">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onOpenQuickView(product);
            }}
            className="w-full py-2 bg-white/95 hover:bg-white text-[#261C1F] text-xs font-bold uppercase tracking-wider rounded-xl shadow-md backdrop-blur-xs flex items-center justify-center space-x-1.5 transition"
          >
            <Eye className="w-3.5 h-3.5 text-[#C49A45]" />
            <PrincessEditableText
              id={`prod-${product.id}-quickview-btn`}
              defaultText="Quick View"
              block={block}
              onUpdate={onUpdate}
              previewMode={previewMode}
              as="span"
            />
          </button>
        </div>
      </div>

      {/* Card Info Details */}
      <div className="p-3.5 sm:p-4 flex flex-col justify-between flex-1 space-y-2.5">
        <div>
          {/* Star Rating */}
          <div className="flex items-center space-x-1 mb-1">
            <div className="flex text-amber-500">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="w-3 h-3 fill-current" />
              ))}
            </div>
            <PrincessEditableText
              id={`prod-${product.id}-reviews-count`}
              defaultText={`(${product.reviewsCount})`}
              block={block}
              onUpdate={onUpdate}
              previewMode={previewMode}
              as="span"
              className="text-[11px] text-neutral-500 font-medium"
            />
          </div>

          {/* Product Name */}
          <PrincessEditableText
            id={`prod-${product.id}-name`}
            defaultText={product.name}
            block={block}
            onUpdate={onUpdate}
            previewMode={previewMode}
            as="h3"
            className="font-serif text-xs sm:text-sm font-semibold text-[#242020] hover:text-[#6D144A] transition-colors line-clamp-2 cursor-pointer leading-snug"
          />

          <PrincessEditableText
            id={`prod-${product.id}-desc`}
            defaultText={product.shortDescription || product.material}
            block={block}
            onUpdate={onUpdate}
            previewMode={previewMode}
            as="p"
            className="text-[11px] text-neutral-500 font-light truncate mt-0.5"
          />
        </div>

        {/* Pricing & CTA */}
        <div className="pt-2 border-t border-neutral-100 flex items-center justify-between gap-2 mt-auto">
          <div>
            <div
              className="relative group/pjrate flex items-baseline space-x-1.5"
              title={!previewMode ? "Click to edit rate / price" : undefined}
            >
              <PrincessEditableText
                id={`prod-${product.id}-price`}
                defaultText={formatPrice(product.price, selectedCurrency)}
                block={block}
                onUpdate={onUpdate}
                previewMode={previewMode}
                as="span"
                className="font-serif font-bold text-sm sm:text-base text-[#4A1228]"
              />
              {!previewMode && (
                <span className="pointer-events-none opacity-0 group-hover/pjrate:opacity-100 transition-opacity duration-150 absolute -top-7 left-1/2 -translate-x-1/2 z-30 whitespace-nowrap px-2 py-0.5 rounded-md bg-slate-900 text-white text-[10px] font-semibold shadow-lg">
                  Click to edit rate / price
                </span>
              )}
              {product.originalPrice && product.originalPrice > product.price && (
                <span className="text-[11px] text-neutral-400 line-through">
                  {formatPrice(product.originalPrice, selectedCurrency)}
                </span>
              )}
            </div>
            {isRental && (
              <PrincessEditableText
                id={`prod-${product.id}-insured-badge`}
                defaultText="Insured Rental"
                block={block}
                onUpdate={onUpdate}
                previewMode={previewMode}
                as="span"
                className="text-[9px] text-[#C49A45] font-semibold uppercase tracking-wider block"
              />
            )}
          </div>

          {isRental ? (
            <button
              type="button"
              onClick={handleRentClick}
              className="bg-[#6D144A] hover:bg-[#520C36] text-white text-[11px] font-bold uppercase tracking-wider px-3.5 py-1.5 rounded-xl shadow-xs transition cursor-pointer active:scale-95"
            >
              <span>Rent</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={handleAddToCartClick}
              className="bg-[#480930] hover:bg-[#340522] text-[#FFF9F0] text-[11px] font-bold uppercase tracking-wider px-3.5 py-1.5 rounded-xl shadow-xs transition flex items-center space-x-1 cursor-pointer active:scale-95"
            >
              <span>ADD</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// 7. STRIKING STYLES BLOCK (Occasion Styling Tabs)
// ─────────────────────────────────────────────────────────────
export function PrincessStrikingStylesBlock({ block = {}, onUpdate = () => {}, previewMode = true, onNavigate = () => {} }) {
  const [activeIdx, setActiveIdx] = useState(0);

  const occasions = [
    {
      id: "wedding",
      tabTitle: "01. Wedding Royale",
      title: "The Royal Wedding Heirloom Edit",
      subtitle: "Grand Polki, Nakshi Temple Harams & 9-Piece Bridal Sets",
      categorySlug: "bridal",
      heroImage: PRINCESS_ASSETS.weddingWear,
      secondaryImage: `${ASSET_BASE}/bridal%203.jpg`,
      tagline: "Sculpted for the sacred walk under the phoolon ki chaadar. Imbued with 22K antique matte finish and divine Lakshmi blessings.",
      stylingNotes: [
        "Layer a high-neck polki choker with a 28-inch royal temple haram.",
        "Pair with matching sun-ray maang tikka and tiered temple jhumkas.",
        "Available for heirloom purchase or private bridal sanctuary rental."
      ],
      recommendedPieces: "Temple Harams • Antique Vanki • Royal Oddiyanam"
    },
    {
      id: "festive",
      tabTitle: "02. Festive Celebrations",
      title: "Festive Radiance & Pooja Glow",
      subtitle: "Kempu Stones, Dancing Jhumkas & Palakka Leaves",
      categorySlug: "necklaces",
      heroImage: PRINCESS_ASSETS.occasionWear,
      secondaryImage: `${ASSET_BASE}/hero%204.jpg`,
      tagline: "Warm golden hues that capture the joyous light of brass diyas and silk saree rustles.",
      stylingNotes: [
        "Accentuate Kanjeevaram weaves with authentic Kerala Palakka bangles.",
        "Featherlight antique gold jhumkas crafted for all-day comfort.",
        "Floral hair jadabilla pins to crown traditional braids."
      ],
      recommendedPieces: "Palakka Bangles • Lotus Jhumkas • Floral Saree Brooches"
    },
    {
      id: "party",
      tabTitle: "03. Cocktail & Reception",
      title: "Contemporary Cocktail Glamour",
      subtitle: "Russian 5A Zirconia, Baguette Emeralds & Statement Chokers",
      categorySlug: "necklaces",
      heroImage: PRINCESS_ASSETS.partyWear,
      secondaryImage: `${ASSET_BASE}/chocker%202.jpg`,
      tagline: "High-wattage sparkle crafted to dazzle under chandelier lights, gowns, and modern evening lehengas.",
      stylingNotes: [
        "Statement micro-pave baguette emerald choker resting gracefully on the collarbone.",
        "Stackable rose gold eternity bangles for effortless wrist glamour.",
        "Solitaire cocktail rings with delicate hathphool links."
      ],
      recommendedPieces: "Emerald Chokers • Solitaire Rings • Rose Gold Stacks"
    },
    {
      id: "daily",
      tabTitle: "04. Everyday Sophistication",
      title: "Everyday Luxury & Minimalist Charms",
      subtitle: "Petite Gold Drops, Sleek Kadas & Subtle Solitaire Chains",
      categorySlug: "accessories",
      heroImage: PRINCESS_ASSETS.regularWear,
      secondaryImage: `${ASSET_BASE}/daily%20wear%201.jpg`,
      tagline: "Understated elegance designed to transition seamlessly from boardroom meetings to intimate evening dinners.",
      stylingNotes: [
        "Featherlight anti-tarnish 18K gold micro-plated pendant chains.",
        "Hypoallergenic geometric stud earrings for 24/7 comfort.",
        "Sculpted sleek gold kadas with invisible safety clasps."
      ],
      recommendedPieces: "Solitaire Dewdrop Chains • Petite Studs • Daily Kadas"
    }
  ];

  const current = occasions[activeIdx];

  return (
    <section className="py-14 sm:py-20 bg-[#FAF6EE] border-b border-[#EAE3D2] relative overflow-hidden">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header with Horizontal Occasion Pills */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 pb-4 border-b border-[#EAE3D2] gap-4">
          <div>
            <PrincessEditableText
              id="styles-section-title"
              defaultText="Striking Styles"
              block={block}
              onUpdate={onUpdate}
              previewMode={previewMode}
              as="h2"
              className="font-serif text-3xl sm:text-4xl md:text-5xl font-bold text-[#4A1228] tracking-tight"
            />
            <PrincessEditableText
              id="styles-section-sub"
              defaultText="Curated styling edits tailored for every milestone. Experience how our royal heirlooms transform each celebration."
              block={block}
              onUpdate={onUpdate}
              previewMode={previewMode}
              as="p"
              className="text-xs sm:text-sm text-[#7A6B60] mt-1.5 max-w-xl font-normal"
            />
          </div>

          <div className="flex flex-nowrap overflow-x-auto pb-2 sm:pb-0 sm:flex-wrap gap-2 no-scrollbar w-full sm:w-auto">
            {occasions.map((occ, idx) => (
              <button
                key={occ.id}
                type="button"
                onClick={() => setActiveIdx(idx)}
                className={`text-xs font-serif font-bold px-4 py-2 rounded-full transition-all duration-300 whitespace-nowrap shrink-0 cursor-pointer ${activeIdx === idx ? "bg-[#4A1228] text-[#E3C77A] shadow-md scale-105" : "bg-white/80 hover:bg-white text-[#5C4A3C] border border-[#E3D8C3]"}`}
              >
                <PrincessEditableText
                  id={`style-tab-${occ.id}`}
                  defaultText={occ.tabTitle}
                  block={block}
                  onUpdate={onUpdate}
                  previewMode={previewMode}
                  as="span"
                />
              </button>
            ))}
          </div>
        </div>

        {/* Big Interactive Card */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center bg-white rounded-3xl p-4 sm:p-7 lg:p-9 border border-neutral-200/90 shadow-sm w-full min-w-0 overflow-hidden">
          
          {/* Left: Big Model Photo */}
          <div className="lg:col-span-5 w-full min-w-0">
            <div className="relative aspect-[4/5] w-full rounded-2xl overflow-hidden shadow-sm border border-black/90 bg-[#FAF8F5]">
              <PrincessEditableImage
                id={`style-${current.id}-hero-img`}
                src={block?.[`style-${current.id}-hero-img`] || current.heroImage}
                defaultSrc={current.heroImage}
                label={`${current.title} Model Photo`}
                block={block}
                onUpdate={onUpdate}
                previewMode={previewMode}
                className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700 ease-out"
                containerClassName="w-full h-full"
                allowRemove={true}
              />
            </div>
          </div>

          {/* Right: Atelier Notes & Recommendations */}
          <div className="lg:col-span-7 w-full min-w-0 flex flex-col justify-between space-y-5">
            <div className="w-full min-w-0 space-y-3.5">
              <div className="w-full min-w-0">
                <PrincessEditableText
                  id={`style-${current.id}-title`}
                  defaultText={current.title}
                  block={block}
                  onUpdate={onUpdate}
                  previewMode={previewMode}
                  as="h3"
                  wrapperClassName="block w-full max-w-full"
                  className="font-serif text-2xl sm:text-3xl lg:text-4xl font-bold text-[#4A1228] leading-tight w-full break-words"
                />
                <PrincessEditableText
                  id={`style-${current.id}-tagline`}
                  defaultText={current.tagline}
                  block={block}
                  onUpdate={onUpdate}
                  previewMode={previewMode}
                  as="p"
                  wrapperClassName="block w-full max-w-full"
                  className="text-xs sm:text-sm text-neutral-600 mt-2 leading-relaxed font-light w-full break-words"
                />
              </div>

              {/* Recommended Key Pieces Box */}
              <div className="bg-[#FAF8F5] p-3 rounded-xl border border-neutral-200 flex items-center space-x-3 w-full min-w-0">
                <div className="w-8 h-8 rounded-lg bg-black text-[#E3C77A] flex items-center justify-center shrink-0">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <PrincessEditableText
                    id="style-curated-badge"
                    defaultText="Curated Key Pieces"
                    block={block}
                    onUpdate={onUpdate}
                    previewMode={previewMode}
                    as="span"
                    className="text-[10px] font-bold font-sans text-black uppercase tracking-wider block"
                  />
                  <PrincessEditableText
                    id={`style-${current.id}-pieces`}
                    defaultText={current.recommendedPieces}
                    block={block}
                    onUpdate={onUpdate}
                    previewMode={previewMode}
                    as="span"
                    className="text-xs font-serif font-bold text-[#4A1228]"
                  />
                </div>
              </div>

              {/* Styling Notes Checklist */}
              <div className="space-y-2 pt-1">
                <PrincessEditableText
                  id="style-notes-heading"
                  defaultText="Atelier Styling Notes:"
                  block={block}
                  onUpdate={onUpdate}
                  previewMode={previewMode}
                  as="h4"
                  className="text-xs font-bold font-sans uppercase tracking-wider text-black"
                />
                <div className="space-y-1.5">
                  {current.stylingNotes.map((note, nIdx) => (
                    <div key={nIdx} className="flex items-start space-x-2 text-xs text-neutral-700">
                      <Check className="w-3.5 h-3.5 text-black shrink-0 mt-0.5" />
                      <PrincessEditableText
                        id={`style-${current.id}-note-${nIdx}`}
                        defaultText={note}
                        block={block}
                        onUpdate={onUpdate}
                        previewMode={previewMode}
                        as="span"
                        className="leading-snug"
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Bottom: Secondary Thumbnail + CTA */}
            <div className="pt-4 border-t border-neutral-100 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center space-x-3 w-full sm:w-auto">
                <PrincessEditableImage
                  id={`style-${current.id}-secondary-img`}
                  src={block?.[`style-${current.id}-secondary-img`] || current.secondaryImage}
                  defaultSrc={current.secondaryImage}
                  label={`${current.title} Detail Photo`}
                  block={block}
                  onUpdate={onUpdate}
                  previewMode={previewMode}
                  className="w-12 h-12 rounded-xl object-cover border border-black/90 shadow-xs shrink-0"
                  containerClassName="w-12 h-12 shrink-0"
                  allowRemove={true}
                />
                <div>
                  <PrincessEditableText
                    id={`style-${current.id}-explore-tag`}
                    defaultText="Explore Catalogue"
                    block={block}
                    onUpdate={onUpdate}
                    previewMode={previewMode}
                    as="span"
                    className="text-[10px] text-neutral-500 uppercase tracking-wide block font-sans"
                  />
                  <PrincessEditableText
                    id={`style-${current.id}-craft-tag`}
                    defaultText="Authentic Craftsmanship"
                    block={block}
                    onUpdate={onUpdate}
                    previewMode={previewMode}
                    as="span"
                    className="text-xs font-serif font-bold text-black"
                  />
                </div>
              </div>

              <button
                type="button"
                onClick={() => onNavigate("shop", { category: current.categorySlug })}
                className="w-full sm:w-auto inline-flex items-center justify-center space-x-2 bg-black hover:bg-neutral-800 text-white font-semibold text-xs px-6 py-2.5 rounded-xl shadow-sm transition-all group shrink-0 cursor-pointer"
              >
                <PrincessEditableText
                  id={`style-${current.id}-cta`}
                  defaultText="SHOP THIS OCCASION EDIT"
                  block={block}
                  onUpdate={onUpdate}
                  previewMode={previewMode}
                  as="span"
                />
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
              </button>
            </div>

          </div>
        </div>
      </div>
    </section>
  );
}

// ─────────────────────────────────────────────────────────────
// 8. NEW, RARE & TIMELESS DUAL SHOWCASE BLOCK
// ─────────────────────────────────────────────────────────────
export function PrincessRareTimelessBlock({ onNavigate = () => {}, block, onUpdate, previewMode }) {
  return (
    <section className="py-12 sm:py-16 bg-[#FAF6EE] border-b border-[#EAE3D2]">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative rounded-2xl sm:rounded-3xl overflow-hidden shadow-lg border border-[#C49A45]/40 bg-gradient-to-r from-[#380B1E] via-[#4A1228] to-[#260613] text-white p-6 sm:p-12">
          
          <div className="hidden md:block absolute top-0 right-0 w-96 h-96 bg-[#C49A45]/15 rounded-full blur-3xl pointer-events-none" />

          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 pb-6 border-b border-[#E3C77A]/25 gap-4">
            <div className="max-w-xl">
              <PrincessEditableText
                id="rare-title"
                defaultText="New, Rare & Timeless"
                block={block}
                onUpdate={onUpdate}
                previewMode={previewMode}
                as="h2"
                className="font-serif text-2xl sm:text-4xl font-bold text-[#FFF9F0] tracking-tight"
              />
              <PrincessEditableText
                id="rare-subtitle"
                defaultText="Intricately sculpted sacred coins, certified solitaire rings, and imperial uncut polki heirlooms."
                block={block}
                onUpdate={onUpdate}
                previewMode={previewMode}
                as="p"
                className="text-xs sm:text-sm text-white/80 mt-1 font-normal"
              />
            </div>
            <button
              type="button"
              onClick={() => onNavigate("shop", { category: "bridal" })}
              className="inline-flex items-center space-x-2 bg-[#C49A45] hover:bg-[#E3C77A] text-[#2F1E10] px-5 py-2.5 rounded-full text-xs font-bold tracking-wider uppercase transition shadow-md self-start md:self-auto shrink-0"
            >
              <PrincessEditableText
                id="rare-btn"
                defaultText="Explore Collection"
                block={block}
                onUpdate={onUpdate}
                previewMode={previewMode}
                as="span"
              />
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* 2 Feature Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
            
            {/* Card 1: Nakshi Coin & Temple Harams */}
            <div
              onClick={() => previewMode && onNavigate("shop", { category: "necklaces", subcategory: "long-necklace" })}
              className="group relative rounded-xl sm:rounded-2xl overflow-hidden bg-white/5 border border-[#E3C77A]/30 p-5 sm:p-6 hover:bg-white/10 transition-all cursor-pointer flex flex-col sm:flex-row items-center gap-4"
            >
              <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-xl overflow-hidden shrink-0 border border-[#C49A45]/40 bg-black/40">
                <PrincessEditableImage
                  id="rare-card1-image"
                  src={block?.["rare-card1-image"] || `${ASSET_BASE}/haram%203.jpg`}
                  defaultSrc={`${ASSET_BASE}/haram%203.jpg`}
                  label="Sacred Temple Harams Photo"
                  block={block}
                  onUpdate={onUpdate}
                  previewMode={previewMode}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                  containerClassName="w-full h-full"
                  allowRemove={true}
                />
              </div>
              <div className="flex-1 text-center sm:text-left">
                <PrincessEditableText
                  id="rare-card1-title"
                  defaultText="Nakshi Coin & Temple Harams"
                  block={block}
                  onUpdate={onUpdate}
                  previewMode={previewMode}
                  as="h3"
                  className="font-serif text-lg sm:text-xl font-bold text-[#FFF9F0] group-hover:text-[#E3C77A] transition-colors"
                />
                <PrincessEditableText
                  id="rare-card1-desc"
                  defaultText="Micro-gold plated antique coin harams with Lakshmi motifs, ruby kemp stones and adjustable dori."
                  block={block}
                  onUpdate={onUpdate}
                  previewMode={previewMode}
                  as="p"
                  className="text-xs text-white/70 mt-1 line-clamp-2"
                />
                <span className="inline-flex items-center space-x-1 text-xs font-bold text-[#E3C77A] mt-2 group-hover:underline">
                  <PrincessEditableText
                    id="rare-card1-link"
                    defaultText="Shop Temple Collection"
                    block={block}
                    onUpdate={onUpdate}
                    previewMode={previewMode}
                    as="span"
                  />
                  <ArrowRight className="w-3 h-3" />
                </span>
              </div>
            </div>

            {/* Card 2: Uncut Polki & Emerald Chokers */}
            <div
              onClick={() => previewMode && onNavigate("shop", { category: "necklaces", subcategory: "chokers" })}
              className="group relative rounded-xl sm:rounded-2xl overflow-hidden bg-white/5 border border-[#E3C77A]/30 p-5 sm:p-6 hover:bg-white/10 transition-all cursor-pointer flex flex-col sm:flex-row items-center gap-4"
            >
              <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-xl overflow-hidden shrink-0 border border-[#C49A45]/40 bg-black/40">
                <PrincessEditableImage
                  id="rare-card2-image"
                  src={block?.["rare-card2-image"] || `${ASSET_BASE}/chocker%202.jpg`}
                  defaultSrc={`${ASSET_BASE}/chocker%202.jpg`}
                  label="Uncut Kundan Polki Chokers Photo"
                  block={block}
                  onUpdate={onUpdate}
                  previewMode={previewMode}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                  containerClassName="w-full h-full"
                  allowRemove={true}
                />
              </div>
              <div className="flex-1 text-center sm:text-left">
                <PrincessEditableText
                  id="rare-card2-title"
                  defaultText="Uncut Polki & Emerald Chokers"
                  block={block}
                  onUpdate={onUpdate}
                  previewMode={previewMode}
                  as="h3"
                  className="font-serif text-lg sm:text-xl font-bold text-[#FFF9F0] group-hover:text-[#E3C77A] transition-colors"
                />
                <PrincessEditableText
                  id="rare-card2-desc"
                  defaultText="Intricately foiled Kundan stones, hydro emerald drops and matching statement jhumkas."
                  block={block}
                  onUpdate={onUpdate}
                  previewMode={previewMode}
                  as="p"
                  className="text-xs text-white/70 mt-1 line-clamp-2"
                />
                <span className="inline-flex items-center space-x-1 text-xs font-bold text-[#E3C77A] mt-2 group-hover:underline">
                  <PrincessEditableText
                    id="rare-card2-link"
                    defaultText="Explore Polki Chokers"
                    block={block}
                    onUpdate={onUpdate}
                    previewMode={previewMode}
                    as="span"
                  />
                  <ArrowRight className="w-3 h-3" />
                </span>
              </div>
            </div>

          </div>
        </div>
      </div>
    </section>
  );
}

// ─────────────────────────────────────────────────────────────
// 9. REAL BRIDES, REAL BRILLIANCE BLOCK (Photo Reviews & Zoom Modal)
// ─────────────────────────────────────────────────────────────
export function PrincessRealBridesBlock({
  onNavigate = () => {},
  onSelectReview = () => {},
  block,
  onUpdate,
  previewMode
}) {
  const [filter, setFilter] = useState("all");
  const [activePhoto, setActivePhoto] = useState(null);
  const [likedMap, setLikedMap] = useState({});

  const reviews = PRINCESS_REVIEWS;

  const filteredReviews = reviews.filter((r) => {
    if (filter === "all") return true;
    if (filter === "rentals") return r.rentalReview;
    return r.category === filter;
  });

  const toggleLike = (id, e) => {
    e.stopPropagation();
    setLikedMap((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <section className="py-14 sm:py-20 bg-[#FAF6EE] border-b border-[#EAE3D2]">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header with Verified Badge & Filter Pills */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 pb-4 border-b border-[#EAE3D2] gap-4">
          <div>
            <div className="inline-flex items-center space-x-1.5 bg-[#4A1228]/10 text-[#4A1228] px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider mb-2 font-sans">
              <ShieldCheck className="w-3.5 h-3.5 text-[#C49A45]" />
              <PrincessEditableText
                id="real-brides-badge"
                defaultText="100% Real Customer Photos"
                block={block}
                onUpdate={onUpdate}
                previewMode={previewMode}
                as="span"
              />
            </div>
            <PrincessEditableText
              id="real-brides-title"
              defaultText="Real Brides, Real Brilliance"
              block={block}
              onUpdate={onUpdate}
              previewMode={previewMode}
              as="h2"
              className="font-serif text-3xl sm:text-4xl font-bold text-[#4A1228] tracking-tight"
            />
            <PrincessEditableText
              id="real-brides-subtitle"
              defaultText="Authentic bridal portraits and verified reviews from celebrations across India and worldwide."
              block={block}
              onUpdate={onUpdate}
              previewMode={previewMode}
              as="p"
              className="text-xs sm:text-sm text-[#7A6B60] mt-1 font-normal"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
            {[
              { id: "all", label: "All Photo Reviews" },
              { id: "bridal", label: "Bridal Sets" },
              { id: "temple", label: "Temple Jewellery" },
              { id: "chokers", label: "Chokers" },
              { id: "jhumkas", label: "Jhumkas" },
              { id: "rentals", label: "Rental Sanctuary" },
            ].map((btn) => (
              <button
                key={btn.id}
                type="button"
                onClick={() => setFilter(btn.id)}
                className={`text-xs font-medium px-3.5 py-1.5 rounded-full transition-all duration-300 cursor-pointer ${filter === btn.id ? "bg-[#4A1228] text-[#FFF9F0] shadow-xs font-bold" : "bg-white/80 hover:bg-white text-[#5C4A3C] border border-[#E3D8C3]"}`}
              >
                {btn.label}
              </button>
            ))}
          </div>
        </div>

        {/* 3-column Reviews Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          {filteredReviews.map((rev) => (
            <div
              key={rev.id}
              className="bg-white rounded-2xl sm:rounded-3xl border border-[#E3D8C3] hover:border-[#C49A45] overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between group"
            >
              {/* Photo */}
              <div
                onClick={() => previewMode && setActivePhoto(rev)}
                className="relative aspect-[4/3] sm:aspect-[16/11] w-full overflow-hidden bg-[#1E110A] cursor-zoom-in"
              >
                <PrincessEditableImage
                  id={`review-${rev.id}-image`}
                  src={block?.[`review-${rev.id}-image`] || rev.image}
                  defaultSrc={rev.image}
                  label={`${rev.name} Review Photo`}
                  block={block}
                  onUpdate={onUpdate}
                  previewMode={previewMode}
                  className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700 ease-out"
                  containerClassName="w-full h-full"
                  allowRemove={true}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/30 pointer-events-none" />
                
                {/* Verified Tag */}
                <div className="absolute top-3 left-3 flex items-center space-x-1.5 bg-white/95 backdrop-blur-md px-2.5 py-1 rounded-full text-[10px] font-bold text-emerald-800 border border-emerald-200 shadow-sm z-10">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                  <PrincessEditableText
                    id={`review-${rev.id}-verified-badge`}
                    defaultText={rev.rentalReview ? "Verified Rental Patron" : "Verified Buyer"}
                    block={block}
                    onUpdate={onUpdate}
                    previewMode={previewMode}
                    as="span"
                  />
                </div>

                {/* Like Button */}
                <button
                  type="button"
                  onClick={(e) => toggleLike(rev.id, e)}
                  className="absolute top-3 right-3 w-8 h-8 rounded-full bg-black/40 backdrop-blur-md hover:bg-black/70 text-white flex items-center justify-center transition shadow-sm z-10"
                  aria-label="Like review photo"
                >
                  <Heart className={`w-4 h-4 transition-colors ${likedMap[rev.id] ? "fill-rose-500 text-rose-500" : "text-white"}`} />
                </button>

                {/* Rating Badge */}
                <div className="absolute bottom-3 left-3 flex items-center space-x-1 bg-black/60 backdrop-blur-md text-[#E3C77A] px-2.5 py-1 rounded-lg text-xs font-bold z-10">
                  <div className="flex text-amber-400">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="w-3.5 h-3.5 fill-current" />
                    ))}
                  </div>
                  <PrincessEditableText
                    id={`review-${rev.id}-rating-num`}
                    defaultText="5.0"
                    block={block}
                    onUpdate={onUpdate}
                    previewMode={previewMode}
                    as="span"
                    className="text-white text-[11px] ml-1"
                  />
                </div>

                <div className="absolute bottom-3 right-3 bg-black/60 backdrop-blur-md text-white text-[11px] font-medium px-2.5 py-1 rounded-lg flex items-center space-x-1 opacity-0 group-hover:opacity-100 transition-opacity z-10">
                  <Eye className="w-3.5 h-3.5 text-[#E3C77A]" />
                  <PrincessEditableText
                    id="real-brides-zoom-label"
                    defaultText="Zoom Photo"
                    block={block}
                    onUpdate={onUpdate}
                    previewMode={previewMode}
                    as="span"
                  />
                </div>
              </div>

              {/* Review Text & Author */}
              <div className="p-5 sm:p-6 flex flex-col justify-between flex-1 space-y-4">
                <PrincessEditableText
                  id={`review-${rev.id}-text`}
                  defaultText={`"${rev.review}"`}
                  block={block}
                  onUpdate={onUpdate}
                  previewMode={previewMode}
                  as="p"
                  className="font-serif text-sm sm:text-base text-[#24170D] italic leading-relaxed line-clamp-3"
                />

                <div className="pt-3 border-t border-[#EAE3D2] flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <PrincessEditableImage
                      id={`review-${rev.id}-avatar`}
                      src={block?.[`review-${rev.id}-avatar`] || rev.avatar}
                      defaultSrc={rev.avatar}
                      label={`${rev.name} Avatar`}
                      block={block}
                      onUpdate={onUpdate}
                      previewMode={previewMode}
                      className="w-10 h-10 rounded-full object-cover border-2 border-[#C49A45]/50 shadow-xs"
                      containerClassName="w-10 h-10 shrink-0"
                      allowRemove={true}
                    />
                    <div>
                      <PrincessEditableText
                        id={`review-${rev.id}-name`}
                        defaultText={rev.name}
                        block={block}
                        onUpdate={onUpdate}
                        previewMode={previewMode}
                        as="h4"
                        className="font-serif font-bold text-sm text-[#4A1228]"
                      />
                      <PrincessEditableText
                        id={`review-${rev.id}-role`}
                        defaultText={`${rev.role} • ${rev.location}`}
                        block={block}
                        onUpdate={onUpdate}
                        previewMode={previewMode}
                        as="p"
                        className="text-[11px] text-[#7A6B60]"
                      />
                    </div>
                  </div>
                  <PrincessEditableText
                    id={`review-${rev.id}-date`}
                    defaultText={rev.date}
                    block={block}
                    onUpdate={onUpdate}
                    previewMode={previewMode}
                    as="span"
                    className="text-[10px] text-[#9A897B] font-mono shrink-0"
                  />
                </div>

                {/* Product link */}
                <div className="bg-[#FAF6EE] p-3 rounded-xl border border-[#EAE3D2] flex items-center justify-between group/link hover:border-[#C49A45] transition">
                  <div className="min-w-0 pr-2">
                    <PrincessEditableText
                      id="real-brides-adorned-label"
                      defaultText="Adorned Piece:"
                      block={block}
                      onUpdate={onUpdate}
                      previewMode={previewMode}
                      as="span"
                      className="text-[10px] uppercase font-bold text-[#8C2D44] tracking-wider block"
                    />
                    <PrincessEditableText
                      id={`review-${rev.id}-productName`}
                      defaultText={rev.productName}
                      block={block}
                      onUpdate={onUpdate}
                      previewMode={previewMode}
                      as="p"
                      className="text-xs font-serif font-semibold text-[#24170D] truncate"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => onNavigate("product-detail", { slug: rev.productSlug })}
                    className="shrink-0 text-xs font-bold text-[#4A1228] hover:text-[#C49A45] flex items-center space-x-1 transition group-hover/link:translate-x-0.5"
                  >
                    <PrincessEditableText
                      id={`review-${rev.id}-view-btn`}
                      defaultText="View"
                      block={block}
                      onUpdate={onUpdate}
                      previewMode={previewMode}
                      as="span"
                    />
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

            </div>
          ))}
        </div>

        {/* Zoom Lightbox Modal */}
        {activePhoto && (
          <div
            onClick={() => setActivePhoto(null)}
            className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 sm:p-6 cursor-zoom-out"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="relative max-w-2xl w-full bg-[#1E110A] rounded-3xl overflow-hidden border border-[#C49A45]/50 shadow-2xl p-4 sm:p-6 text-white space-y-4 cursor-default"
            >
              <button
                type="button"
                onClick={() => setActivePhoto(null)}
                className="absolute top-4 right-4 z-20 w-9 h-9 rounded-full bg-black/60 hover:bg-white hover:text-black text-white flex items-center justify-center transition"
                aria-label="Close photo preview"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="aspect-[4/3] rounded-2xl overflow-hidden relative bg-black">
                <img
                  src={activePhoto.image}
                  alt={activePhoto.name}
                  className="w-full h-full object-contain"
                />
              </div>

              <div className="space-y-2 pt-1">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <span className="font-serif font-bold text-base text-[#E3C77A]">{activePhoto.name}</span>
                    <span className="text-xs text-white/60">• {activePhoto.location}</span>
                  </div>
                  <div className="flex items-center space-x-1 text-amber-400 text-xs font-bold">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="w-3.5 h-3.5 fill-current" />
                    ))}
                  </div>
                </div>

                <p className="font-serif text-sm text-white/90 italic">
                  "{activePhoto.review}"
                </p>

                <div className="pt-2 flex items-center justify-between">
                  <span className="text-xs text-[#E3C77A] font-semibold">
                    Jewel: {activePhoto.productName}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      const slug = activePhoto.productSlug;
                      setActivePhoto(null);
                      if (slug) onNavigate("product-detail", { slug });
                    }}
                    className="bg-[#C49A45] hover:bg-[#E3C77A] text-[#24170D] px-4 py-1.5 rounded-lg text-xs font-bold uppercase transition flex items-center space-x-1"
                  >
                    <span>View Exact Product</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

      </div>
    </section>
  );
}

// ─────────────────────────────────────────────────────────────
// 10. PRINCESS JEWELS ASSURANCE BLOCK (4 Trust Pillars)
// ─────────────────────────────────────────────────────────────
export function PrincessAssuranceBlock({ block, onUpdate, previewMode }) {
  const assurances = [
    {
      icon: Crown,
      title: "Premium Antique & Micro-Polish",
      description: "Long-lasting micro-gold & matte finish crafted with skin-friendly premium brass-copper alloy."
    },
    {
      icon: ShieldCheck,
      title: "100% Insured Doorstep Delivery",
      description: "Tamper-proof royal transit boxes with full transit insurance coverage across 19,000+ PIN codes."
    },
    {
      icon: RotateCcw,
      title: "Zero-Loss Security Deposit",
      description: "100% prompt refund of rental security deposit within 24 hours of hassle-free reverse pickup."
    },
    {
      icon: Phone,
      title: "24/7 Royal Bridal Concierge",
      description: "Personalized WhatsApp stylist consultations, video call try-ons, and customized bridal sets."
    }
  ];

  return (
    <section className="py-12 sm:py-16 bg-[#FAF6EE] border-b border-[#EAE3D2]">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Title */}
        <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-12">
          <PrincessEditableText
            id="assurance-title"
            defaultText="Princess Jewels Assurance"
            block={block}
            onUpdate={onUpdate}
            previewMode={previewMode}
            as="h2"
            className="font-serif text-3xl sm:text-4xl font-bold text-[#4A1228] tracking-tight"
          />
          <PrincessEditableText
            id="assurance-subtitle"
            defaultText="Delivering royal grandeur with verified quality standards, seamless rentals, and nationwide doorstep service."
            block={block}
            onUpdate={onUpdate}
            previewMode={previewMode}
            as="p"
            className="text-xs sm:text-sm text-[#7A6B60] mt-1.5 font-normal"
          />
        </div>

        {/* 4 Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {assurances.map((item, idx) => {
            const IconComponent = item.icon;
            return (
              <div
                key={idx}
                className="bg-white rounded-2xl p-6 border border-[#E3D8C3] shadow-xs hover:shadow-md hover:border-[#C49A45] transition-all flex flex-col items-center text-center space-y-3"
              >
                <div className="w-12 h-12 rounded-xl bg-[#4A1228]/10 text-[#4A1228] flex items-center justify-center">
                  <IconComponent className="w-6 h-6 text-[#C49A45]" />
                </div>
                <PrincessEditableText
                  id={`assurance-${idx}-title`}
                  defaultText={item.title}
                  block={block}
                  onUpdate={onUpdate}
                  previewMode={previewMode}
                  as="h3"
                  className="font-serif font-bold text-base text-[#261C1F]"
                />
                <PrincessEditableText
                  id={`assurance-${idx}-desc`}
                  defaultText={item.description}
                  block={block}
                  onUpdate={onUpdate}
                  previewMode={previewMode}
                  as="p"
                  className="text-xs text-neutral-600 leading-relaxed font-light"
                />
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

// ─────────────────────────────────────────────────────────────
// 11. BEHIND THE SPARKLE (Atelier Film & Story Block)
// ─────────────────────────────────────────────────────────────
export function PrincessAtelierFilmBlock({ onNavigate = () => {}, block, onUpdate, previewMode }) {
  const [isPlaying, setIsPlaying] = useState(false);

  return (
    <section className="py-12 sm:py-16 bg-[#FAF6EE] border-b border-[#EAE3D2]">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Title */}
        <div className="text-center max-w-2xl mx-auto mb-8 sm:mb-12">
          <PrincessEditableText
            id="atelier-title"
            defaultText="Behind The Sparkle"
            block={block}
            onUpdate={onUpdate}
            previewMode={previewMode}
            as="h2"
            className="font-serif text-2xl sm:text-4xl font-bold text-[#4A1228] tracking-tight"
          />
          <PrincessEditableText
            id="atelier-subtitle"
            defaultText="Every motif is hand-engraved by multi-generational karigars, preserving 300 years of royal goldsmith artistry."
            block={block}
            onUpdate={onUpdate}
            previewMode={previewMode}
            as="p"
            className="text-xs sm:text-sm text-[#7A6B60] mt-1.5 font-normal"
          />
        </div>

        {/* Video / Atelier Hero Card */}
        <div className="relative rounded-2xl sm:rounded-3xl overflow-hidden shadow-xl border border-[#D8C7A5] min-h-[360px] sm:min-h-[460px] flex items-center justify-center text-center p-6 sm:p-12 group">
          <PrincessEditableImage
            id="atelier-hero-img"
            src={block?.["atelier-hero-img"] || PRINCESS_ASSETS.atelierHero}
            defaultSrc={PRINCESS_ASSETS.atelierHero}
            label="Master Atelier Hero Poster"
            block={block}
            onUpdate={onUpdate}
            previewMode={previewMode}
            className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-1000 ease-out"
            containerClassName="absolute inset-0 w-full h-full"
            allowRemove={true}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/50 to-black/30 pointer-events-none" />

          <div className="relative z-10 w-full max-w-2xl space-y-3 sm:space-y-4 text-white">
            <div className="flex justify-center">
              <button
                type="button"
                onClick={() => setIsPlaying(true)}
                className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-[#C49A45] hover:bg-[#E3C77A] text-[#2F1E10] flex items-center justify-center shadow-2xl hover:scale-110 transition-all duration-300 cursor-pointer"
                aria-label="Play Atelier Film"
              >
                <Play className="w-7 h-7 sm:w-9 sm:h-9 fill-current translate-x-1" />
              </button>
            </div>

            <PrincessEditableText
              id="atelier-badge"
              defaultText="Watch Atelier Film (2:30 Min)"
              block={block}
              onUpdate={onUpdate}
              previewMode={previewMode}
              as="span"
              className="inline-block text-[11px] text-[#E3C77A] font-bold uppercase tracking-widest"
            />

            <PrincessEditableText
              id="atelier-headline"
              defaultText={`"The Royal Art of Sacred Nakshi & Bridal Polki Craft"`}
              block={block}
              onUpdate={onUpdate}
              previewMode={previewMode}
              as="h3"
              className="font-serif text-2xl sm:text-4xl font-bold text-[#FFF9F0] tracking-tight"
            />

            <PrincessEditableText
              id="atelier-desc"
              defaultText="Step inside our sanctum of creation. Witness how brass-copper alloys, micro-gold plating, and hand-set kemp stones transform into timeless bridal heirlooms."
              block={block}
              onUpdate={onUpdate}
              previewMode={previewMode}
              as="p"
              className="text-xs sm:text-sm text-white/80 max-w-lg mx-auto font-light leading-relaxed"
            />

            <div className="pt-3">
              <button
                type="button"
                onClick={() => onNavigate("about")}
                className="inline-flex items-center space-x-2 bg-white/20 hover:bg-white text-white hover:text-[#4A1228] border border-white/40 px-4 sm:px-6 py-2.5 rounded-full text-[11px] sm:text-xs font-bold tracking-wider uppercase transition"
              >
                <PrincessEditableText
                  id="atelier-cta"
                  defaultText="Read Our Full Heritage Story"
                  block={block}
                  onUpdate={onUpdate}
                  previewMode={previewMode}
                  as="span"
                />
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Video Player Modal */}
        {isPlaying && (
          <div
            onClick={() => setIsPlaying(false)}
            className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="relative max-w-3xl w-full bg-black rounded-2xl overflow-hidden shadow-2xl"
            >
              <button
                type="button"
                onClick={() => setIsPlaying(false)}
                className="absolute top-4 right-4 z-20 w-8 h-8 rounded-full bg-white/20 hover:bg-white text-white hover:text-black flex items-center justify-center transition"
              >
                <X className="w-5 h-5" />
              </button>
              <div className="aspect-video w-full flex items-center justify-center bg-neutral-900 text-white p-8 text-center">
                <div>
                  <Sparkles className="w-12 h-12 text-[#C49A45] mx-auto mb-3" />
                  <h4 className="font-serif text-xl font-bold">Princess Jewels Master Atelier</h4>
                  <p className="text-xs text-neutral-400 mt-2 max-w-md">
                    Karigar craftsmanship film showcasing Jaipur polki foiling, Chennai temple nakshi embossing, and hygienic 4-stage rental sanitization.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

      </div>
    </section>
  );
}

// ─────────────────────────────────────────────────────────────
// 12. RENTAL SANCTUARY SPOTLIGHT BLOCK
// ─────────────────────────────────────────────────────────────
export function PrincessSanctuarySpotlightBlock({ block, onUpdate, previewMode }) {
  const pillars = [
    { icon: Sparkles, badge: "RENTAL SANCTUARY", title: "Bridal Set Rentals", detail: "Adorn complete 9-piece royal bridal sets with custom dates on inquiry." },
    { icon: Lock, badge: "STRICT HYGIENE POLICY", title: "No Exchange & Returns", detail: "100% untouched fresh jewels with strict precision quality certification." },
    { icon: ShieldCheck, badge: "PREMIUM QUALITY", title: "Micro-Gold Plated", detail: "Long-lasting antique matte polish with lifetime re-polishing support." },
    { icon: Crown, badge: "MASTER CRAFT", title: "100% Handcrafted", detail: "Authentic temple carvings, uncut Kundan polki and hydro stones." }
  ];

  return (
    <section className="py-10 bg-[#FAF6EE] border-b border-[#EAE3D2]">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
          {pillars.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div
                key={idx}
                className="flex flex-col items-center text-center p-4 sm:p-5 rounded-2xl bg-[#FDFBF7] border border-[#E3D8C3] shadow-xs hover:border-[#C49A45] hover:shadow-md transition-all group"
              >
                <div className="w-12 h-12 rounded-full bg-[#F4EFE3] flex items-center justify-center text-[#4A1228] group-hover:bg-[#4A1228] group-hover:text-[#E3C77A] transition-colors mb-3 border border-[#C49A45]/30">
                  <Icon className="w-6 h-6" />
                </div>
                <PrincessEditableText
                  id={`spotlight-${idx}-title`}
                  defaultText={item.title}
                  block={block}
                  onUpdate={onUpdate}
                  previewMode={previewMode}
                  as="h4"
                  className="font-serif text-sm font-bold text-[#4A1228] group-hover:text-[#621B38] transition-colors"
                />
                <PrincessEditableText
                  id={`spotlight-${idx}-detail`}
                  defaultText={item.detail}
                  block={block}
                  onUpdate={onUpdate}
                  previewMode={previewMode}
                  as="p"
                  className="text-[11px] text-[#7A6B60] mt-1 leading-normal max-w-[200px]"
                />
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

// ─────────────────────────────────────────────────────────────
// 13. CURATED MILESTONES BLOCK
// ─────────────────────────────────────────────────────────────
export function PrincessMilestonesBlock({ onNavigate = () => {}, block, onUpdate, previewMode }) {
  const milestones = [
    {
      id: "for-her",
      title: "For The Bride & Her",
      subtitle: "Brides, Mothers, Sisters & Besties",
      image: PRINCESS_ASSETS.milestoneBride,
      category: "bridal",
      tagline: "Grand bridal harams, Kundan chokers, jhumkas and hathphool sets."
    },
    {
      id: "for-him",
      title: "For The Groom & Family",
      subtitle: "Grooms & Festive Celebrations",
      image: PRINCESS_ASSETS.milestoneGroom,
      category: "necklaces",
      tagline: "Royal Sherwani mala, antique kadas, kalgi brooches & pearl chains."
    },
    {
      id: "milestones",
      title: "For Milestones & Rituals",
      subtitle: "Engagements, Haldi, Sangeet & Reception",
      image: PRINCESS_ASSETS.milestoneRituals,
      category: "bangles",
      tagline: "Matching bangle stacks, temple hair jadabillas and lightweight chokers."
    }
  ];

  return (
    <section className="py-12 sm:py-16 bg-[#FFFFFF] border-b border-[#EAE3D2]">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Title */}
        <div className="text-center max-w-2xl mx-auto mb-8 sm:mb-12">
          <PrincessEditableText
            id="milestones-title"
            defaultText="Curated For Life's Precious Milestones"
            block={block}
            onUpdate={onUpdate}
            previewMode={previewMode}
            as="h2"
            className="font-serif text-2xl sm:text-4xl font-bold text-[#4A1228] tracking-tight"
          />
          <PrincessEditableText
            id="milestones-subtitle"
            defaultText="Every celebration deserves royal elegance. Discover heirloom collections designed for each member of your celebration."
            block={block}
            onUpdate={onUpdate}
            previewMode={previewMode}
            as="p"
            className="text-xs sm:text-sm text-[#7A6B60] mt-1.5 font-normal"
          />
        </div>

        {/* 3 Milestone Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
          {milestones.map((item) => (
            <div
              key={item.id}
              onClick={() => previewMode && onNavigate("shop", { category: item.category })}
              className="group bg-[#FAF6EE] rounded-3xl overflow-hidden border border-[#E3D8C3] hover:border-[#C49A45] shadow-xs hover:shadow-xl transition-all duration-300 flex flex-col justify-between cursor-pointer"
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-black">
                <PrincessEditableImage
                  id={`milestone-${item.id}-image`}
                  src={block?.[`milestone-${item.id}-image`] || item.image}
                  defaultSrc={item.image}
                  label={`${item.title} Photo`}
                  block={block}
                  onUpdate={onUpdate}
                  previewMode={previewMode}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                  containerClassName="w-full h-full"
                  allowRemove={true}
                />
              </div>

              <div className="p-5 sm:p-6 flex flex-col justify-between flex-1 space-y-2">
                <div>
                  <PrincessEditableText
                    id={`milestone-${item.id}-sub`}
                    defaultText={item.subtitle}
                    block={block}
                    onUpdate={onUpdate}
                    previewMode={previewMode}
                    as="span"
                    className="text-[10px] font-bold text-[#8C2D44] uppercase tracking-wider block"
                  />
                  <PrincessEditableText
                    id={`milestone-${item.id}-title`}
                    defaultText={item.title}
                    block={block}
                    onUpdate={onUpdate}
                    previewMode={previewMode}
                    as="h3"
                    className="font-serif text-lg sm:text-xl font-bold text-[#24170D] group-hover:text-[#4A1228] transition-colors mt-0.5"
                  />
                  <PrincessEditableText
                    id={`milestone-${item.id}-tagline`}
                    defaultText={item.tagline}
                    block={block}
                    onUpdate={onUpdate}
                    previewMode={previewMode}
                    as="p"
                    className="text-xs text-neutral-600 mt-1.5 leading-relaxed font-light"
                  />
                </div>

                <div className="pt-3 border-t border-[#EAE3D2] flex items-center justify-between">
                  <PrincessEditableText
                    id={`milestone-${item.id}-cta`}
                    defaultText="Explore Milestone Collection"
                    block={block}
                    onUpdate={onUpdate}
                    previewMode={previewMode}
                    as="span"
                    className="text-xs font-serif font-bold text-[#4A1228] group-hover:text-[#C49A45] transition"
                  />
                  <ArrowRight className="w-4 h-4 text-[#4A1228] group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─────────────────────────────────────────────────────────────
// 14. FLASH SALE WITH LIVE COUNTDOWN TIMER BLOCK
// ─────────────────────────────────────────────────────────────
export function PrincessFlashSaleBlock({
  onNavigate = () => {},
  onOpenQuickView = () => {},
  onOpenRentalModal = () => {},
  onAddToCart = () => {},
  onToggleWishlist = () => {},
  wishlistMap = {},
  selectedCurrency = "INR",
  block,
  onUpdate,
  previewMode
}) {
  const [timeLeft, setTimeLeft] = useState({ hours: 4, minutes: 32, seconds: 18 });

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev.seconds > 0) return { ...prev, seconds: prev.seconds - 1 };
        if (prev.minutes > 0) return { ...prev, minutes: prev.minutes - 1, seconds: 59 };
        if (prev.hours > 0) return { hours: prev.hours - 1, minutes: 59, seconds: 59 };
        return { hours: 4, minutes: 0, seconds: 0 };
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const flashSaleProducts = PRINCESS_PRODUCTS.filter((p) => p.discount >= 30).slice(0, 4);

  const pad = (n) => n.toString().padStart(2, "0");

  return (
    <section className="py-14 sm:py-18 bg-gradient-to-b from-[#FFF9F0] via-[#FAF6EE] to-[#FFF9F0] relative overflow-hidden">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Banner with Ticking Countdown */}
        <div className="bg-gradient-to-r from-[#380B1E] via-[#4A1228] to-[#260613] text-[#FFF9F0] rounded-3xl p-6 sm:p-10 border-2 border-[#C49A45]/40 shadow-2xl mb-10 flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden">
          <div className="space-y-2 text-center md:text-left z-10">
            <div className="inline-flex items-center space-x-1.5 bg-[#C49A45] text-[#2F1E10] text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider shadow">
              <Sparkles className="w-3.5 h-3.5 fill-[#2F1E10]" />
              <PrincessEditableText
                id="flash-badge"
                defaultText="Limited Time Festive Offer"
                block={block}
                onUpdate={onUpdate}
                previewMode={previewMode}
                as="span"
              />
            </div>
            <PrincessEditableText
              id="flash-title"
              defaultText="FLASH SALE — UP TO 40% OFF"
              block={block}
              onUpdate={onUpdate}
              previewMode={previewMode}
              as="h2"
              className="font-serif text-3xl sm:text-4xl font-bold text-[#FFF9F0] leading-tight"
            />
            <PrincessEditableText
              id="flash-desc"
              defaultText="Unlock exclusive deals on heirloom temple harams, emerald chokers, and bridal bangle stacks."
              block={block}
              onUpdate={onUpdate}
              previewMode={previewMode}
              as="p"
              className="text-xs sm:text-sm text-white/80 max-w-lg"
            />
          </div>

          {/* Countdown Clock */}
          <div className="flex items-center space-x-2 sm:space-x-3 z-10 shrink-0">
            <div className="flex flex-col items-center bg-black/40 border border-[#C49A45]/40 rounded-xl p-2.5 sm:p-3 min-w-[60px] sm:min-w-[70px]">
              <span className="font-serif text-2xl sm:text-3xl font-bold text-[#E3C77A]">{pad(timeLeft.hours)}</span>
              <span className="text-[9px] uppercase tracking-wider text-white/60 font-medium">Hours</span>
            </div>
            <span className="text-xl font-bold text-[#E3C77A]">:</span>
            <div className="flex flex-col items-center bg-black/40 border border-[#C49A45]/40 rounded-xl p-2.5 sm:p-3 min-w-[60px] sm:min-w-[70px]">
              <span className="font-serif text-2xl sm:text-3xl font-bold text-[#E3C77A]">{pad(timeLeft.minutes)}</span>
              <span className="text-[9px] uppercase tracking-wider text-white/60 font-medium">Minutes</span>
            </div>
            <span className="text-xl font-bold text-[#E3C77A]">:</span>
            <div className="flex flex-col items-center bg-black/40 border border-[#C49A45]/40 rounded-xl p-2.5 sm:p-3 min-w-[60px] sm:min-w-[70px]">
              <span className="font-serif text-2xl sm:text-3xl font-bold text-[#E3C77A]">{pad(timeLeft.seconds)}</span>
              <span className="text-[9px] uppercase tracking-wider text-white/60 font-medium">Seconds</span>
            </div>
          </div>
        </div>

        {/* Products Row */}
        <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-7 lg:gap-8">
          {flashSaleProducts.map((prod) => (
            <PrincessProductCard
              key={prod.id}
              product={prod}
              onNavigate={onNavigate}
              onOpenQuickView={onOpenQuickView}
              onOpenRentalModal={onOpenRentalModal}
              onAddToCart={onAddToCart}
              onToggleWishlist={onToggleWishlist}
              isWishlisted={!!wishlistMap[prod.id]}
              selectedCurrency={selectedCurrency}
              block={block}
              onUpdate={onUpdate}
              previewMode={previewMode}
            />
          ))}
        </div>

      </div>
    </section>
  );
}

// ─────────────────────────────────────────────────────────────
// 15. FAQ ACCORDION BLOCK
// ─────────────────────────────────────────────────────────────
export function PrincessFaqBlock({ block, onUpdate, previewMode }) {
  const [openIdx, setOpenIdx] = useState(0);

  const faqs = [
    {
      q: "How does the Princess Bridal Jewellery Rental process work?",
      a: "Select your desired bridal set from our rental collection, pick your event dates, and complete the reservation with a refundable security deposit. Your sterilized heirloom set arrives 48 hours prior to your wedding day in a locked velvet chest. After your celebration, our courier collects the chest right from your doorstep!"
    },
    {
      q: "When is the rental security deposit refunded?",
      a: "Our zero-loss security deposit is 100% refunded back to your original payment method (or UPI) within 24 hours of the jewellery returning to our atelier and undergoing standard weight verification."
    },
    {
      q: "What metal alloy and plating is used in Princess Jewels?",
      a: "All pieces are sculpted from surgical-grade hypoallergenic brass and copper alloy, electroplated with authentic 22K micro-gold matte plating. They look and feel virtually indistinguishable from solid hallmarked gold."
    },
    {
      q: "Can I book a personalized video consultation or try-on in Chennai?",
      a: "Yes! You can visit our Chennai showroom at 88, Cathedral Road, Gopalapuram, or schedule a 1-on-1 virtual styling consultation over WhatsApp with our bridal jewellery concierges."
    },
    {
      q: "What is your shipping and return policy on purchased pieces?",
      a: "Purchased sale pieces come with free insured express delivery across India. Due to strict hygiene standards for wedding heirlooms, we adhere to a no-exchange policy for opened sets, but provide 100% transit insurance."
    }
  ];

  return (
    <section className="py-14 sm:py-20 bg-[#FAF6EE] border-b border-[#EAE3D2]">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Title */}
        <div className="text-center mb-10 sm:mb-12">
          <div className="inline-flex items-center space-x-1.5 bg-[#4A1228]/10 text-[#4A1228] px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider mb-2 font-sans">
            <HelpCircle className="w-3.5 h-3.5 text-[#C49A45]" />
            <PrincessEditableText
              id="faq-badge"
              defaultText="Got Questions?"
              block={block}
              onUpdate={onUpdate}
              previewMode={previewMode}
              as="span"
            />
          </div>
          <PrincessEditableText
            id="faq-title"
            defaultText="Frequently Asked Questions"
            block={block}
            onUpdate={onUpdate}
            previewMode={previewMode}
            as="h2"
            className="font-serif text-3xl sm:text-4xl font-bold text-[#4A1228] tracking-tight"
          />
          <PrincessEditableText
            id="faq-subtitle"
            defaultText="Everything you need to know about our heirloom jewellery, rental terms, and insured delivery."
            block={block}
            onUpdate={onUpdate}
            previewMode={previewMode}
            as="p"
            className="text-xs sm:text-sm text-[#7A6B60] mt-1.5"
          />
        </div>

        {/* Accordions */}
        <div className="space-y-3.5">
          {faqs.map((item, idx) => (
            <div
              key={idx}
              className="bg-white rounded-2xl border border-[#E3D8C3] overflow-hidden transition-all shadow-xs"
            >
              <button
                type="button"
                onClick={() => setOpenIdx(openIdx === idx ? -1 : idx)}
                className="w-full p-4 sm:p-5 text-left flex items-center justify-between space-x-4 cursor-pointer hover:bg-[#FAF8F5] transition"
              >
                <PrincessEditableText
                  id={`faq-${idx}-q`}
                  defaultText={item.q}
                  block={block}
                  onUpdate={onUpdate}
                  previewMode={previewMode}
                  as="span"
                  className="font-serif font-bold text-sm sm:text-base text-[#261C1F]"
                />
                <ChevronDown className={`w-4 h-4 text-[#4A1228] shrink-0 transition-transform duration-300 ${openIdx === idx ? "rotate-180" : ""}`} />
              </button>

              {openIdx === idx && (
                <div className="px-4 pb-5 sm:px-5 text-xs sm:text-sm text-neutral-600 leading-relaxed border-t border-neutral-100 pt-3 font-light">
                  <PrincessEditableText
                    id={`faq-${idx}-a`}
                    defaultText={item.a}
                    block={block}
                    onUpdate={onUpdate}
                    previewMode={previewMode}
                    as="div"
                  />
                </div>
              )}
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}

// ─────────────────────────────────────────────────────────────
// 16. VIP ROYAL CLUB NEWSLETTER BLOCK
// ─────────────────────────────────────────────────────────────
export function PrincessVipNewsletterBlock({ block, onUpdate, previewMode }) {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (email.trim()) setSubscribed(true);
  };

  return (
    <section className="py-14 sm:py-20 bg-[#FFF9F0] border-t border-[#EAE3D2]">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <div className="relative bg-gradient-to-r from-[#4A1228] to-[#260613] rounded-3xl p-8 sm:p-14 text-white shadow-xl overflow-hidden border border-[#C49A45]/40">
          
          <Crown className="w-12 h-12 text-[#C49A45] mx-auto mb-3" />

          <PrincessEditableText
            id="newsletter-title"
            defaultText="Join The Princess Royal Circle"
            block={block}
            onUpdate={onUpdate}
            previewMode={previewMode}
            as="h2"
            className="font-serif text-2xl sm:text-4xl font-bold text-[#FFF9F0] tracking-tight"
          />

          <PrincessEditableText
            id="newsletter-desc"
            defaultText="Receive exclusive invitations to private bridal preview trunk shows, secret heirloom drops, and an instant 10% coupon code."
            block={block}
            onUpdate={onUpdate}
            previewMode={previewMode}
            as="p"
            className="text-xs sm:text-sm text-white/80 max-w-md mx-auto mt-2 leading-relaxed"
          />

          {subscribed ? (
            <div className="mt-6 bg-[#C49A45]/20 border border-[#C49A45] rounded-2xl p-4 max-w-md mx-auto">
              <Check className="w-6 h-6 text-[#E3C77A] mx-auto mb-1" />
              <p className="font-serif font-bold text-[#E3C77A] text-sm">Welcome to Royal Circle!</p>
              <p className="text-xs text-white/80 mt-0.5">Use promo code <strong className="text-white">PRINCESS10</strong> at checkout for 10% off.</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-6 max-w-md mx-auto flex flex-col sm:flex-row gap-2">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email address..."
                required
                className="flex-1 px-4 py-3 rounded-full bg-white/10 text-white placeholder-white/50 border border-white/20 focus:outline-none focus:border-[#C49A45] text-xs"
              />
              <button
                type="submit"
                className="bg-[#C49A45] hover:bg-[#E3C77A] text-[#2F1E10] font-bold text-xs uppercase tracking-wider px-6 py-3 rounded-full transition shadow-md shrink-0 cursor-pointer"
              >
                <PrincessEditableText
                  id="newsletter-btn"
                  defaultText="Claim 10% Off"
                  block={block}
                  onUpdate={onUpdate}
                  previewMode={previewMode}
                  as="span"
                />
              </button>
            </form>
          )}

        </div>
      </div>
    </section>
  );
}

// ─────────────────────────────────────────────────────────────
// 17. PRINCESS SITE FOOTER
// ─────────────────────────────────────────────────────────────
export function PrincessSiteFooter({
  siteName = "Princess Jewels",
  onNavigate = () => {},
  footerData = {},
  previewMode = false,
  onUpdateFooter = () => {}
}) {
  return (
    <footer id="princess-site-footer" data-princess-scope="true" className="w-full bg-[#18050E] text-white pt-14 pb-8 border-t border-[#380725] font-sans princess-theme-wrapper">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* 4 Footer Columns */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-10 pb-12 border-b border-white/10">
          
          {/* Col 1: Brand & Showroom */}
          <div className="lg:col-span-4 space-y-4">
            <div className="flex items-center space-x-2">
              <Crown className="w-6 h-6 text-[#C49A45]" />
              <PrincessEditableText
                id="footer-brand-title"
                defaultText={siteName || "PRINCESS"}
                block={footerData}
                onUpdate={onUpdateFooter}
                previewMode={previewMode}
                as="span"
                className="font-serif text-2xl font-bold tracking-[0.2em] text-[#FFF9F0]"
              />
            </div>

            <PrincessEditableText
              id="footer-brand-story"
              defaultText="India's premier luxury bridal jewellery and insured heirloom rental sanctuaries. Handcrafted with traditional karigar perfection in 22K antique matte gold finish."
              block={footerData}
              onUpdate={onUpdateFooter}
              previewMode={previewMode}
              as="p"
              className="text-xs text-white/70 leading-relaxed font-light"
            />

            <div className="space-y-2 text-xs text-white/80 pt-1">
              <div className="flex items-start space-x-2">
                <MapPin className="w-4 h-4 text-[#C49A45] shrink-0 mt-0.5" />
                <PrincessEditableText
                  id="footer-address"
                  defaultText="88, Cathedral Road, Gopalapuram, Chennai, Tamil Nadu 600086"
                  block={footerData}
                  onUpdate={onUpdateFooter}
                  previewMode={previewMode}
                  as="span"
                />
              </div>
              <div className="flex items-center space-x-2">
                <Phone className="w-4 h-4 text-[#C49A45] shrink-0" />
                <PrincessEditableText
                  id="footer-phone"
                  defaultText="+91 98765 43210 / +91 44 2811 0000"
                  block={footerData}
                  onUpdate={onUpdateFooter}
                  previewMode={previewMode}
                  as="span"
                />
              </div>
              <div className="flex items-center space-x-2">
                <Mail className="w-4 h-4 text-[#C49A45] shrink-0" />
                <PrincessEditableText
                  id="footer-email"
                  defaultText="concierge@princessjewels.luxury"
                  block={footerData}
                  onUpdate={onUpdateFooter}
                  previewMode={previewMode}
                  as="span"
                />
              </div>
            </div>
          </div>

          {/* Col 2: Heirloom Collections */}
          <div className="lg:col-span-3 space-y-3">
            <PrincessEditableText
              id="footer-col2-heading"
              defaultText="Heirloom Collections"
              block={footerData}
              onUpdate={onUpdateFooter}
              previewMode={previewMode}
              as="h4"
              className="font-serif font-bold text-sm tracking-wider uppercase text-[#E3C77A]"
            />
            <ul className="space-y-2 text-xs text-white/70">
              <li>
                <button type="button" onClick={() => onNavigate("shop", { category: "bridal" })} className="hover:text-white transition">
                  Temple Harams & Nakshi Sets
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate("shop", { category: "necklaces", subcategory: "chokers" })} className="hover:text-white transition">
                  Uncut Kundan Polki Chokers
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate("shop", { category: "accessories", subcategory: "earrings" })} className="hover:text-white transition">
                  Traditional Kemp Jhumkas
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate("shop", { category: "bangles" })} className="hover:text-white transition">
                  Palakka & Temple Kadas
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate("shop", { type: "RENTAL" })} className="hover:text-white transition">
                  9-Piece Bridal Rental Sanctuaries
                </button>
              </li>
            </ul>
          </div>

          {/* Col 3: Customer Care & Services */}
          <div className="lg:col-span-3 space-y-3">
            <PrincessEditableText
              id="footer-col3-heading"
              defaultText="Customer Care & Policy"
              block={footerData}
              onUpdate={onUpdateFooter}
              previewMode={previewMode}
              as="h4"
              className="font-serif font-bold text-sm tracking-wider uppercase text-[#E3C77A]"
            />
            <ul className="space-y-2 text-xs text-white/70">
              <li>
                <button type="button" onClick={() => onNavigate("about")} className="hover:text-white transition">
                  Our Heritage & Master Karigars
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate("contact")} className="hover:text-white transition">
                  Book Bridal Stylist Appointment
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate("shop", { type: "RENTAL" })} className="hover:text-white transition">
                  Rental Guidelines & Deposit Refund
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate("contact")} className="hover:text-white transition">
                  Express Insured Shipping Policy
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate("admin")} className="hover:text-[#C49A45] font-semibold transition">
                  🔐 Executive Admin Suite
                </button>
              </li>
            </ul>
          </div>

          {/* Col 4: Store Hours & Badges */}
          <div className="lg:col-span-2 space-y-3">
            <PrincessEditableText
              id="footer-col4-heading"
              defaultText="Showroom Hours"
              block={footerData}
              onUpdate={onUpdateFooter}
              previewMode={previewMode}
              as="h4"
              className="font-serif font-bold text-sm tracking-wider uppercase text-[#E3C77A]"
            />
            <div className="text-xs text-white/70 space-y-1">
              <PrincessEditableText
                id="footer-hours"
                defaultText="Mon – Sun: 10:00 AM – 9:00 PM"
                block={footerData}
                onUpdate={onUpdateFooter}
                previewMode={previewMode}
                as="p"
                className="font-medium text-white"
              />
              <PrincessEditableText
                id="footer-hours-note"
                defaultText="Private VIP suites available upon appointment"
                block={footerData}
                onUpdate={onUpdateFooter}
                previewMode={previewMode}
                as="p"
                className="text-[11px] text-white/50"
              />
            </div>

            <div className="pt-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#C49A45] block mb-1">
                Verified Security
              </span>
              <div className="flex items-center space-x-2 text-xs text-emerald-400">
                <ShieldCheck className="w-4 h-4 shrink-0" />
                <span className="text-[11px]">256-Bit SSL Encrypted</span>
              </div>
            </div>
          </div>

        </div>

        {/* Bottom Copyright & Disclaimer */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between text-[11px] text-white/50 gap-4">
          <PrincessEditableText
            id="footer-copyright"
            defaultText="© 2026 Princess Jewels Private Limited. All Rights Reserved."
            block={footerData}
            onUpdate={onUpdateFooter}
            previewMode={previewMode}
            as="p"
          />
          <PrincessEditableText
            id="footer-bottom-note"
            defaultText="Handcrafted with 22K antique matte gold finish. Hallmark certified luxury bridal heirlooms."
            block={footerData}
            onUpdate={onUpdateFooter}
            previewMode={previewMode}
            as="p"
            className="text-center sm:text-right"
          />
        </div>

      </div>
    </footer>
  );
}

// ─────────────────────────────────────────────────────────────
// 18. QUICK VIEW MODAL
// ─────────────────────────────────────────────────────────────
export function PrincessQuickViewModal({
  product,
  isOpen = false,
  onClose = () => {},
  onOpenRentalModal = () => {},
  onAddToCart = () => {},
  onNavigateToDetail = () => {},
  selectedCurrency = "INR",
  block = {},
  onUpdate = () => {},
  previewMode = true,
}) {
  const [selectedImg, setSelectedImg] = useState(0);

  if (!isOpen || !product) return null;

  const isRental = product.type === "RENTAL";
  const images = product.images || [];

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative max-w-3xl w-full bg-white rounded-3xl overflow-hidden shadow-2xl p-5 sm:p-8 flex flex-col md:flex-row gap-6 max-h-[90vh] overflow-y-auto"
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 z-20 w-8 h-8 rounded-full bg-neutral-100 hover:bg-neutral-200 text-neutral-800 flex items-center justify-center transition"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Gallery */}
        <div className="md:w-1/2 flex flex-col space-y-3">
          <div className="aspect-square w-full rounded-2xl overflow-hidden bg-[#FAF8F5] border border-neutral-200">
            <PrincessEditableImage
              id={`quickview-${product.id}-img`}
              src={images[selectedImg] || images[0]}
              defaultSrc={images[selectedImg] || images[0]}
              label={`${product.name} Preview Photo`}
              block={block}
              onUpdate={onUpdate}
              previewMode={previewMode}
              className="w-full h-full object-cover"
              containerClassName="w-full h-full"
              allowRemove={true}
            />
          </div>
          {images.length > 1 && (
            <div className="flex gap-2 overflow-x-auto">
              {images.map((img, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setSelectedImg(i)}
                  className={`w-16 h-16 rounded-xl overflow-hidden border-2 shrink-0 ${selectedImg === i ? "border-[#480930]" : "border-neutral-200"}`}
                >
                  <img src={img} alt="Thumb" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Info */}
        <div className="md:w-1/2 flex flex-col justify-between space-y-4">
          <div className="space-y-2">
            <div className="flex items-center space-x-2">
              <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded ${isRental ? "bg-[#6D144A] text-white" : "bg-[#8F2925] text-white"}`}>
                <PrincessEditableText
                  id={`quickview-${product.id}-badge`}
                  defaultText={isRental ? "Bridal Rental Set" : "Authentic Buy"}
                  block={block}
                  onUpdate={onUpdate}
                  previewMode={previewMode}
                  as="span"
                />
              </span>
              <div className="flex text-amber-500 items-center text-xs">
                <Star className="w-3.5 h-3.5 fill-current" />
                <span className="ml-1 font-bold">{product.rating}</span>
                <span className="text-neutral-400 ml-1">({product.reviewsCount} reviews)</span>
              </div>
            </div>

            <PrincessEditableText
              id={`quickview-${product.id}-name`}
              defaultText={product.name}
              block={block}
              onUpdate={onUpdate}
              previewMode={previewMode}
              as="h3"
              className="font-serif text-xl sm:text-2xl font-bold text-[#261C1F]"
            />

            <div className="flex items-baseline space-x-2">
              <PrincessEditableText
                id={`quickview-${product.id}-price`}
                defaultText={formatPrice(product.price, selectedCurrency)}
                block={block}
                onUpdate={onUpdate}
                previewMode={previewMode}
                as="span"
                className="font-serif font-bold text-2xl text-[#480930]"
              />
              {product.originalPrice && product.originalPrice > product.price && (
                <span className="text-sm text-neutral-400 line-through">
                  {formatPrice(product.originalPrice, selectedCurrency)}
                </span>
              )}
            </div>

            <PrincessEditableText
              id={`quickview-${product.id}-desc`}
              defaultText={product.description}
              block={block}
              onUpdate={onUpdate}
              previewMode={previewMode}
              as="p"
              className="text-xs text-neutral-600 leading-relaxed font-light"
            />

            <div className="bg-[#FAF8F5] p-3 rounded-xl border border-neutral-200 text-xs space-y-1">
              <p><strong className="text-neutral-800">Material:</strong> {product.material}</p>
              <p><strong className="text-neutral-800">Occasion:</strong> {product.occasion?.join(", ")}</p>
              {product.specifications?.weight && (
                <p><strong className="text-neutral-800">Weight:</strong> {product.specifications.weight}</p>
              )}
            </div>
          </div>

          <div className="space-y-2 pt-2 border-t border-neutral-100">
            {isRental ? (
              <button
                type="button"
                onClick={() => {
                  try {
                    const priceNum =
                      typeof product.price === "number"
                        ? product.price
                        : parseFloat(String(product.price || "0").replace(/[^0-9.]/g, "")) || 4999;
                    const dailyRate = product.rentalRatePerDay || Math.round(priceNum * 0.15);
                    const rentalFee = dailyRate * 3;
                    const itemToAdd = {
                      id: `${product.id}-rental`,
                      name: `${product.name} (3-Day Rental)`,
                      price: `₹${rentalFee.toLocaleString("en-IN")}`,
                      numericPrice: rentalFee,
                      image: (product.images && product.images[0]) || product.image || "",
                      qty: 1,
                      isRental: true,
                    };
                    addToCart("princess-jewelery", itemToAdd);
                    window.dispatchEvent(new CustomEvent("open_site_cart_drawer", { detail: { siteId: "princess-jewelery" } }));
                    window.dispatchEvent(
                      new CustomEvent("site_cart_notification", { detail: { message: `Reserved "${product.name}" for 3-Day Rental!` } })
                    );
                  } catch (err) {
                    console.warn(err);
                  }
                  onClose();
                  if (onOpenRentalModal) onOpenRentalModal(product);
                }}
                className="w-full bg-[#6D144A] hover:bg-[#520C36] text-white font-bold text-xs uppercase tracking-wider py-3 rounded-xl shadow-md transition"
              >
                <PrincessEditableText
                  id={`quickview-${product.id}-reserve-btn`}
                  defaultText="Reserve Rental Dates"
                  block={block}
                  onUpdate={onUpdate}
                  previewMode={previewMode}
                  as="span"
                />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  try {
                    const priceNum =
                      typeof product.price === "number"
                        ? product.price
                        : parseFloat(String(product.price || "0").replace(/[^0-9.]/g, "")) || 2499;
                    const itemToAdd = {
                      id: product.id,
                      name: product.name,
                      price: `₹${priceNum.toLocaleString("en-IN")}`,
                      numericPrice: priceNum,
                      image: (product.images && product.images[0]) || product.image || "",
                      qty: 1,
                    };
                    addToCart("princess-jewelery", itemToAdd);
                    window.dispatchEvent(new CustomEvent("open_site_cart_drawer", { detail: { siteId: "princess-jewelery" } }));
                    window.dispatchEvent(
                      new CustomEvent("site_cart_notification", { detail: { message: `Added "${product.name}" to Bag!` } })
                    );
                  } catch (err) {
                    console.warn(err);
                  }
                  if (onAddToCart) onAddToCart(product);
                  onClose();
                }}
                className="w-full bg-[#480930] hover:bg-[#340522] text-[#FFF9F0] font-bold text-xs uppercase tracking-wider py-3 rounded-xl shadow-md transition"
              >
                <PrincessEditableText
                  id={`quickview-${product.id}-add-btn`}
                  defaultText="Add To Bag"
                  block={block}
                  onUpdate={onUpdate}
                  previewMode={previewMode}
                  as="span"
                />
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                onClose();
                onNavigateToDetail(product.slug);
              }}
              className="w-full bg-neutral-100 hover:bg-neutral-200 text-[#261C1F] font-bold text-xs uppercase tracking-wider py-2.5 rounded-xl transition"
            >
              <PrincessEditableText
                id={`quickview-${product.id}-detail-btn`}
                defaultText="View Full Product Details"
                block={block}
                onUpdate={onUpdate}
                previewMode={previewMode}
                as="span"
              />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// 19. RENTAL BOOKING MODAL
// ─────────────────────────────────────────────────────────────
export function PrincessRentalBookingModal({
  product,
  isOpen = false,
  onClose = () => {},
  onConfirmRental = () => {},
  selectedCurrency = "INR"
}) {
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [agreedTerms, setAgreedTerms] = useState(false);

  if (!isOpen || !product) return null;

  // Calculate rental days
  let rentalDays = 3; // default minimum
  if (startDate && endDate) {
    const start = new Date(startDate);
    const end = new Date(endDate);
    const diff = Math.ceil((end - start) / (1000 * 60 * 60 * 24));
    if (diff > 0) rentalDays = diff;
  }

  const dailyRate = Math.round(product.price * 0.15); // e.g. 15% of set price per day
  const rentalFee = dailyRate * rentalDays;
  const securityDeposit = Math.round(product.price * 0.4); // 40% refundable deposit
  const totalDue = rentalFee + securityDeposit;

  const handleBooking = (e) => {
    e.preventDefault();
    if (!startDate || !endDate) {
      alert("Please select both your event start and end dates.");
      return;
    }
    if (!agreedTerms) {
      alert("Please agree to the rental terms and sanitized box care guidelines.");
      return;
    }

    try {
      const rentalItem = {
        id: `${product.id}-rental-${Date.now()}`,
        name: `${product.name} (${rentalDays} Days Rental)`,
        price: `₹${totalDue.toLocaleString("en-IN")}`,
        numericPrice: totalDue,
        image: (product.images && product.images[0]) || product.image || "",
        qty: 1,
        isRental: true,
        rentalDays,
        rentalFee,
        securityDeposit,
      };
      addToCart("princess-jewelery", rentalItem);
      window.dispatchEvent(new CustomEvent("open_site_cart_drawer", { detail: { siteId: "princess-jewelery" } }));
      window.dispatchEvent(
        new CustomEvent("site_cart_notification", { detail: { message: `Reserved "${product.name}" for ${rentalDays} Days Rental!` } })
      );
    } catch (err) {
      console.warn("Failed to add rental to cart:", err);
    }

    onConfirmRental({
      product,
      startDate,
      endDate,
      rentalDays,
      dailyRate,
      rentalFee,
      securityDeposit,
      totalDue
    });
    onClose();
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative max-w-xl w-full bg-white rounded-3xl overflow-hidden shadow-2xl p-6 sm:p-8 space-y-5 max-h-[90vh] overflow-y-auto"
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 z-20 w-8 h-8 rounded-full bg-neutral-100 hover:bg-neutral-200 text-neutral-800 flex items-center justify-center transition"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Modal Title */}
        <div className="flex items-center space-x-3 border-b border-neutral-100 pb-3">
          <div className="w-10 h-10 rounded-full bg-[#6D144A]/10 flex items-center justify-center text-[#6D144A]">
            <Crown className="w-5 h-5 text-[#C49A45]" />
          </div>
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#6D144A]">
              Bridal Sanctuary Rental Reservation
            </span>
            <h3 className="font-serif text-lg sm:text-xl font-bold text-[#261C1F]">
              {product.name}
            </h3>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleBooking} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-neutral-700 uppercase tracking-wider mb-1">
                Event / Muhurtham Start Date
              </label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                required
                className="w-full border border-neutral-300 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-[#480930]"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-neutral-700 uppercase tracking-wider mb-1">
                Return / Pickup Date
              </label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                required
                className="w-full border border-neutral-300 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-[#480930]"
              />
            </div>
          </div>

          {/* Pricing Calculation Summary */}
          <div className="bg-[#FAF8F5] p-4 rounded-2xl border border-neutral-200 text-xs space-y-2">
            <div className="flex justify-between text-neutral-600">
              <span>Rental Duration:</span>
              <span className="font-bold text-neutral-800">{rentalDays} Days</span>
            </div>
            <div className="flex justify-between text-neutral-600">
              <span>Daily Rate:</span>
              <span>{formatPrice(dailyRate, selectedCurrency)} / day</span>
            </div>
            <div className="flex justify-between text-neutral-600">
              <span>Rental Fee:</span>
              <span className="font-bold text-neutral-800">{formatPrice(rentalFee, selectedCurrency)}</span>
            </div>
            <div className="flex justify-between text-emerald-700 font-medium">
              <span>Refundable Security Deposit:</span>
              <span>{formatPrice(securityDeposit, selectedCurrency)}</span>
            </div>
            <div className="pt-2 border-t border-neutral-200 flex justify-between font-serif text-sm font-bold text-[#480930]">
              <span>Total Payable Now:</span>
              <span>{formatPrice(totalDue, selectedCurrency)}</span>
            </div>
            <p className="text-[10px] text-neutral-400 italic">
              *The security deposit of {formatPrice(securityDeposit, selectedCurrency)} will be automatically refunded within 24 hours of reverse pickup.
            </p>
          </div>

          {/* Checkbox terms */}
          <label className="flex items-start space-x-2 text-xs text-neutral-600 cursor-pointer">
            <input
              type="checkbox"
              checked={agreedTerms}
              onChange={(e) => setAgreedTerms(e.target.checked)}
              className="mt-0.5 rounded text-[#480930]"
            />
            <span>
              I agree to the sanitized bridal rental sanctuary policy, tamper-proof security chest guidelines, and prompt courier pickup.
            </span>
          </label>

          <button
            type="submit"
            className="w-full bg-[#480930] hover:bg-[#340522] text-[#FFF9F0] font-bold text-xs uppercase tracking-wider py-3.5 rounded-xl shadow-lg transition"
          >
            Confirm Rental & Add To Bag
          </button>
        </form>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// 20. CART / BAG SLIDE-OVER DRAWER
// ─────────────────────────────────────────────────────────────
export function PrincessCartDrawer({
  isOpen = false,
  onClose = () => {},
  cartItems = [],
  onUpdateQty = () => {},
  onRemove = () => {},
  onNavigateToCheckout = () => {},
  onNavigateToShop = () => {},
  appliedCoupon = null,
  onApplyCoupon = () => {},
  onRemoveCoupon = () => {},
  selectedCurrency = "INR"
}) {
  const [couponInput, setCouponInput] = useState("");
  const [referralState, setReferralState] = useState(() => getCachedReferralState());

  useEffect(() => {
    if (isOpen) {
      fetchReferralState().then((fresh) => {
        if (fresh) setReferralState(fresh);
      });
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const subtotal = cartItems.reduce((sum, item) => {
    const price = item.isRental ? item.rentalFee : item.product.price;
    return sum + price * (item.quantity || 1);
  }, 0);

  const securityDepositTotal = cartItems.reduce((sum, item) => {
    if (item.isRental) return sum + (item.securityDeposit || 0);
    return sum;
  }, 0);

  const promoResult = appliedCoupon
    ? evaluatePromoDiscount(appliedCoupon, subtotal, referralState, ["PRINCESS10", "ROYAL20"])
    : { valid: false, discountAmount: 0 };
  const discount = promoResult.valid ? promoResult.discountAmount : 0;

  const grandTotal = Math.max(0, subtotal - discount + securityDepositTotal);

  return (
    <div className="fixed inset-0 z-[99999] flex justify-end">
      <div onClick={onClose} className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity" />

      <div className="relative w-full max-w-md bg-[#FFF9F0] h-full shadow-2xl z-10 flex flex-col justify-between overflow-hidden border-l-2 border-[#C49A45]/40 animate-slide-in">
        
        {/* Header */}
        <div className="p-4 bg-[#480930] text-[#FFF9F0] flex items-center justify-between border-b border-[#C49A45]/30">
          <div className="flex items-center space-x-2">
            <ShoppingBag className="w-5 h-5 text-[#E3C77A]" />
            <h3 className="font-serif text-lg font-bold">Shopping Bag</h3>
            <span className="text-xs bg-[#C49A45] text-[#2F1E10] font-bold px-2 py-0.5 rounded-full">
              {cartItems.length}
            </span>
          </div>
          <button type="button" onClick={onClose} className="p-1 hover:bg-white/10 rounded-full text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Cart Items List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {cartItems.length === 0 ? (
            <div className="py-20 text-center space-y-3">
              <ShoppingBag className="w-12 h-12 text-[#C49A45]/50 mx-auto" />
              <p className="font-serif text-lg font-bold text-[#480930]">Your shopping bag is empty</p>
              <p className="text-xs text-neutral-500 max-w-xs mx-auto">
                Explore our royal bridal harams, polki chokers and rental sanctuaries.
              </p>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onNavigateToShop();
                }}
                className="bg-[#480930] text-[#FFF9F0] text-xs font-bold uppercase tracking-wider px-5 py-2.5 rounded-full shadow-sm"
              >
                Start Shopping
              </button>
            </div>
          ) : (
            cartItems.map((item, idx) => (
              <div
                key={idx}
                className="bg-white rounded-2xl p-3 border border-[#E3D8C3] shadow-xs flex gap-3 relative"
              >
                <img
                  src={item.product.images?.[0] || PRINCESS_ASSETS.hero1}
                  alt={item.product.name}
                  className="w-20 h-20 rounded-xl object-cover border border-neutral-100 shrink-0"
                />
                <div className="flex-1 min-w-0 pr-6">
                  <span className={`text-[9px] font-bold uppercase px-1.5 py-0.5 rounded ${item.isRental ? "bg-[#6D144A] text-white" : "bg-neutral-100 text-neutral-700"}`}>
                    {item.isRental ? `Rental (${item.rentalDays} Days)` : "Purchased Piece"}
                  </span>
                  <h4 className="font-serif font-bold text-xs text-[#261C1F] truncate mt-1">
                    {item.product.name}
                  </h4>
                  <p className="font-serif font-bold text-sm text-[#480930] mt-1">
                    {formatPrice(item.isRental ? item.rentalFee : item.product.price, selectedCurrency)}
                  </p>
                  {item.isRental && (
                    <p className="text-[10px] text-emerald-700">
                      + Deposit: {formatPrice(item.securityDeposit, selectedCurrency)}
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => onRemove(item.id || idx)}
                  className="absolute top-2 right-2 p-1 text-neutral-400 hover:text-rose-600 transition"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ))
          )}
        </div>

        {/* Footer & Checkout Summary */}
        {cartItems.length > 0 && (
          <div className="p-4 bg-white border-t border-[#EAE3D2] space-y-3">
            {/* Coupon Code Input */}
            <div className="flex gap-2">
              <input
                type="text"
                value={couponInput}
                onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                placeholder="PROMO CODE (e.g. PRINCESS10)"
                className="flex-1 border border-neutral-300 rounded-xl px-3 py-2 text-xs uppercase font-mono"
              />
              <button
                type="button"
                onClick={() => {
                  if (couponInput) onApplyCoupon(couponInput);
                  setCouponInput("");
                }}
                className="bg-[#480930] text-white text-xs font-bold px-4 py-2 rounded-xl uppercase tracking-wider"
              >
                Apply
              </button>
            </div>

            {appliedCoupon && (
              <div className="flex items-center justify-between bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs px-3 py-1.5 rounded-lg">
                <span>Coupon <strong>{appliedCoupon}</strong> applied!</span>
                <button type="button" onClick={onRemoveCoupon} className="text-emerald-900 font-bold ml-2">✕</button>
              </div>
            )}

            <div className="space-y-1.5 text-xs text-neutral-600">
              <div className="flex justify-between">
                <span>Subtotal:</span>
                <span className="font-bold text-neutral-800">{formatPrice(subtotal, selectedCurrency)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <span>Coupon Discount:</span>
                  <span>-{formatPrice(discount, selectedCurrency)}</span>
                </div>
              )}
              {securityDepositTotal > 0 && (
                <div className="flex justify-between text-neutral-700">
                  <span>Refundable Security Deposit:</span>
                  <span>{formatPrice(securityDepositTotal, selectedCurrency)}</span>
                </div>
              )}
              <div className="pt-2 border-t border-neutral-200 flex justify-between font-serif text-base font-bold text-[#480930]">
                <span>Grand Total:</span>
                <span>{formatPrice(grandTotal, selectedCurrency)}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                if (promoResult?.isReferral && discount > 0) {
                  recordReferralUsage({
                    code: promoResult.code,
                    subtotal,
                    discountAmount: discount,
                    siteName: "Princess Jewels",
                    rewardPoints: promoResult.rewardPoints,
                    rewardCash: promoResult.rewardPoints,
                  }).catch(() => {});
                }
                onClose();
                onNavigateToCheckout();
              }}
              className="w-full bg-[#480930] hover:bg-[#340522] text-[#FFF9F0] font-bold text-xs uppercase tracking-wider py-3.5 rounded-xl shadow-lg transition flex items-center justify-center space-x-2"
            >
              <span>PROCEED TO ROYAL CHECKOUT</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}

      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// 21. SEARCH MODAL
// ─────────────────────────────────────────────────────────────
export function PrincessSearchModal({
  isOpen = false,
  onClose = () => {},
  onSelectProduct = () => {},
  onSearchSubmit = () => {}
}) {
  const [query, setQuery] = useState("");

  if (!isOpen) return null;

  const results = query.trim()
    ? PRINCESS_PRODUCTS.filter((p) =>
        p.name.toLowerCase().includes(query.toLowerCase()) ||
        p.category.toLowerCase().includes(query.toLowerCase()) ||
        p.subcategory.toLowerCase().includes(query.toLowerCase())
      ).slice(0, 6)
    : [];

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-[99999] bg-black/75 backdrop-blur-sm flex items-start justify-center pt-20 px-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative max-w-2xl w-full bg-white rounded-3xl overflow-hidden shadow-2xl p-5 sm:p-7 space-y-4"
      >
        <div className="flex items-center space-x-3 border-b border-neutral-200 pb-3">
          <Search className="w-5 h-5 text-[#C49A45]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search harams, chokers, jhumkas, bridal sets..."
            autoFocus
            className="flex-1 text-sm sm:text-base text-neutral-800 placeholder-neutral-400 focus:outline-none"
          />
          <button type="button" onClick={onClose} className="p-1 hover:bg-neutral-100 rounded-full">
            <X className="w-5 h-5 text-neutral-500" />
          </button>
        </div>

        {/* Results */}
        <div className="space-y-2 max-h-80 overflow-y-auto">
          {results.length > 0 ? (
            results.map((prod) => (
              <div
                key={prod.id}
                onClick={() => {
                  onClose();
                  onSelectProduct(prod.slug);
                }}
                className="flex items-center space-x-3 p-2 hover:bg-[#FAF8F5] rounded-xl cursor-pointer transition"
              >
                <img src={prod.images?.[0]} alt={prod.name} className="w-12 h-12 rounded-lg object-cover" />
                <div className="flex-1 min-w-0">
                  <h4 className="font-serif font-bold text-xs sm:text-sm text-[#261C1F] truncate">{prod.name}</h4>
                  <p className="text-[11px] text-neutral-500">₹{prod.price.toLocaleString("en-IN")}</p>
                </div>
                <ArrowRight className="w-4 h-4 text-[#480930]" />
              </div>
            ))
          ) : query.trim() ? (
            <p className="text-xs text-neutral-500 text-center py-6">No matching jewellery pieces found.</p>
          ) : (
            <div className="py-4 text-xs text-neutral-500 space-y-2">
              <span className="font-bold text-neutral-700 block uppercase tracking-wider text-[10px]">Popular Searches:</span>
              <div className="flex flex-wrap gap-2">
                {["Temple Haram", "Polki Choker", "Kemp Jhumka", "Bridal Set", "Rental", "Palakka Kada"].map((tag, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setQuery(tag)}
                    className="bg-[#FAF8F5] border border-neutral-200 px-3 py-1 rounded-full hover:border-[#480930] transition"
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
