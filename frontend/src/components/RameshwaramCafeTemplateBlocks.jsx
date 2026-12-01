import { useState, useMemo, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import {
  UtensilsCrossed, Utensils, Coffee, Award, ShieldCheck, Sparkles,
  Heart, Globe, Star, MapPin, Phone, Clock, Search, ChevronRight,
  ExternalLink, Check, Plus, Minus, ShoppingBag, X, Send, Calendar,
  ArrowRight, Flame, ChefHat, Compass, Users, Sparkle, Tag,
  Building2, MessageSquare, Info, Video, Sliders,
  Share2, CheckCircle2, ChevronDown, Camera, Upload, Image as ImageIcon,
  Menu as MenuIcon
} from "lucide-react";
import {
  addToCart,
  updateCartQty,
  getCartItems,
  subscribeCart
} from "../utils/cartStore.js";
import ToolkitText from "./ToolkitText.jsx";
import ToolkitImage, { AddPictureCard } from "./ToolkitImage.jsx";

// ─────────────────────────────────────────────────────────────────────────────
// AUTHENTIC ASSETS FROM therameshwaramcafe.org
// ─────────────────────────────────────────────────────────────────────────────
export const DEFAULT_DISH_FALLBACK = "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=800&q=75";
export const DEFAULT_OUTLET_FALLBACK = "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=800&q=75";

export const RAMESHWARAM_ASSETS = {
  logo: "https://therameshwaramcafe.org/wp-content/uploads/2025/10/Rameshwaram-Cafe-Logo.svg",
  heroVideo: "https://therameshwaramcafe.org/wp-content/uploads/2026/01/Pudi-Dosa-and-idlee.mp4",
  butterMasala: "https://therameshwaramcafe.org/wp-content/uploads/2026/01/Butter-Masala.png",
  gheePudiMasalaDosa: "https://therameshwaramcafe.org/wp-content/uploads/2026/01/Ghee-pudi-masala-dosa-790x1024.jpg",
  gheeSambarButtonIdli: "https://therameshwaramcafe.org/wp-content/uploads/2026/01/Ghee-sambar-Buttun-idli.jpg",
  drKalam: "https://therameshwaramcafe.org/wp-content/uploads/2025/10/Dr.-Abdul-Kalam-682x1024.png",
  pambanBridge: "https://therameshwaramcafe.org/wp-content/uploads/2025/10/Bridge1-1024x725.png",
  founders: "https://therameshwaramcafe.org/wp-content/uploads/2026/01/Rameshwaram-Cafe-Founders.png",
  dishes: {
    gheePudiIdli: "https://therameshwaramcafe.org/wp-content/uploads/2026/01/Ghee-Pudi-Idli-Carousel.png",
    gheeMasalaDosa: "https://therameshwaramcafe.org/wp-content/uploads/2026/01/Ghee-Masala-Dosa-Carousel.png",
    gheeButtonIdli: "https://therameshwaramcafe.org/wp-content/uploads/2026/01/Ghee-Button-Idli-Carousel.png",
    miniVadaSambar: "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=800&q=75",
    gheePudiMasalaDosaCarousel: "https://therameshwaramcafe.org/wp-content/uploads/2026/01/Ghee-Pudi-Masala-Dosa-Carousel.png",
    filterCoffee: "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=800&q=75",
    venPongal: "https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?auto=format&fit=crop&w=800&q=75",
    openButterMasala: "https://therameshwaramcafe.org/wp-content/uploads/2026/01/Butter-Masala.png"
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// DATA: Signature Menu Items with Uniform Sizing & Official Details
// ─────────────────────────────────────────────────────────────────────────────
export const RAMESHWARAM_MENU_ITEMS = [
  {
    id: "rc-1",
    name: "Ghee Pudi Thatte Idli",
    kannadaName: "ತುಪ್ಪ ಪುಡಿ ತಟ್ಟೆ ಇಡ್ಲಿ",
    category: "idli-vada",
    price: "₹120",
    desc: "Soft, spongy Karnataka-style plate idli drenched in aromatic pure cow ghee and blanketed with fiery, stone-ground garlic podi chutney.",
    image: RAMESHWARAM_ASSETS.dishes.gheePudiIdli,
    badge: "Most Viral",
    isChefSpecial: true,
    tags: ["Pure Cow Ghee", "Stone Ground Podi", "Bestseller"],
    spiceLevel: "Spicy",
    calories: "280 kcal"
  },
  {
    id: "rc-2",
    name: "Ghee Pudi Masala Dosa",
    kannadaName: "ತುಪ್ಪ ಪುಡಿ ಮಸಾಲೆ ದೋಸೆ",
    category: "dosa",
    price: "₹160",
    desc: "Golden crispy crepe roasted in desi ghee, layered with signature spicy red chutney, gunpowder podi, and stuffed with spiced potato mash.",
    image: RAMESHWARAM_ASSETS.dishes.gheePudiMasalaDosaCarousel,
    badge: "Crown Jewel",
    isChefSpecial: true,
    tags: ["Signature Dish", "Cast Iron Roasted", "Pure Desi Ghee"],
    spiceLevel: "Medium Spicy",
    calories: "390 kcal"
  },
  {
    id: "rc-3",
    name: "Open Butter Masala Dosa",
    kannadaName: "ಓಪನ್ ಬೆಣ್ಣೆ ಮಸಾಲೆ ದೋಸೆ",
    category: "dosa",
    price: "₹165",
    desc: "Thick spongy Davangere-style golden dosa served open-face, slathered with homemade butter, spiced aloo palya, and fiery chutney podi.",
    image: RAMESHWARAM_ASSETS.butterMasala,
    badge: "Butter Rich",
    isChefSpecial: true,
    tags: ["Pure Dairy Butter", "Thick Sponge Crepe", "Authentic"],
    spiceLevel: "Medium",
    calories: "440 kcal"
  },
  {
    id: "rc-4",
    name: "Ghee Sambar Button Idli (14 Pcs)",
    kannadaName: "ತುಪ್ಪ ಸಾಂಬಾರ್ ಬಟನ್ ಇಡ್ಲಿ",
    category: "idli-vada",
    price: "₹130",
    desc: "Fourteen bite-sized button idlis fully immersed in piping-hot, slow-cooked Karnataka sambar, crowned with a generous swirl of melted cow ghee.",
    image: RAMESHWARAM_ASSETS.gheeSambarButtonIdli,
    badge: "Comfort Classic",
    isChefSpecial: false,
    tags: ["14 Mini Idlis", "Slow Cooked Sambar", "Pure Ghee Float"],
    spiceLevel: "Mild-Medium",
    calories: "290 kcal"
  },
  {
    id: "rc-5",
    name: "Mini Vada Sambar Dip (2 Pcs)",
    kannadaName: "ಮಿನಿ ವಡೆ ಸಾಂಬಾರ್ ಡಿಪ್",
    category: "idli-vada",
    price: "₹110",
    desc: "Golden crunchy urad dal medu vadas dipped inside steaming hot tangy sambar, seasoned with curry leaves, mustard seeds, and fresh coriander.",
    image: RAMESHWARAM_ASSETS.dishes.miniVadaSambar,
    badge: "Morning Favorite",
    isChefSpecial: false,
    tags: ["Crunchy Exterior", "Airy Center", "Freshly Fried"],
    spiceLevel: "Medium",
    calories: "320 kcal"
  },
  {
    id: "rc-6",
    name: "Ghee Masala Dosa",
    kannadaName: "ತುಪ್ಪ ಮಸಾಲೆ ದೋಸೆ",
    category: "dosa",
    price: "₹145",
    desc: "Crisp golden crepe roasted to perfection in pure cow ghee, filled with classic turmeric spiced potato bhaji and served with two fresh coconut chutneys.",
    image: RAMESHWARAM_ASSETS.dishes.gheeMasalaDosa,
    badge: "Timeless",
    isChefSpecial: false,
    tags: ["Crispy & Golden", "Authentic Sambar", "Fresh Chutney"],
    spiceLevel: "Mild-Medium",
    calories: "360 kcal"
  },
  {
    id: "rc-7",
    name: "Shahi Ghee Ven Pongal",
    kannadaName: "ಶಾಹಿ ತುಪ್ಪದ ವೆಣ್ ಪೊಂಗಲ್",
    category: "tiffin",
    price: "₹135",
    desc: "Slow-simmered rice and moong dal infused with whole black peppercorns, crushed cumin seeds, fresh ginger, and whole roasted cashews in cow ghee.",
    image: RAMESHWARAM_ASSETS.dishes.venPongal,
    badge: "Temple Tradition",
    isChefSpecial: true,
    tags: ["Whole Cashews", "Crushed Black Pepper", "Melt In Mouth"],
    spiceLevel: "Mild",
    calories: "340 kcal"
  },
  {
    id: "rc-8",
    name: "Rameshwaram Degree Filter Kaapi",
    kannadaName: "ರಾಮೇಶ್ವರಂ ಡಿಗ್ರಿ ಫಿಲ್ಟರ್ ಕಾಫಿ",
    category: "beverages",
    price: "₹50",
    desc: "Freshly brewed first-decoction plantation coffee blended with boiling farm-fresh frothed milk, served in traditional stainless steel dabara and tumbler.",
    image: RAMESHWARAM_ASSETS.dishes.filterCoffee,
    badge: "Iconic Brew",
    isChefSpecial: true,
    tags: ["Chicory Blend", "Frothy & Strong", "Brass/Steel Tumbler"],
    spiceLevel: "Sweet / Strong",
    calories: "90 kcal"
  },
  {
    id: "rc-9",
    name: "Kesari Bath with Saffron & Cashews",
    kannadaName: "ಕೇಸರಿ ಬಾತ್",
    category: "tiffin",
    price: "₹95",
    desc: "Traditional semolina dessert infused with Kashmiri saffron, fragrant green cardamom, plump golden raisins, and rich roasted cashews.",
    image: "https://images.unsplash.com/photo-1599785209707-a456fc1337bb?auto=format&fit=crop&w=800&q=75",
    badge: "Sweet Delight",
    isChefSpecial: false,
    tags: ["Pure Cow Ghee", "Kashmiri Saffron", "Rich Dry Fruits"],
    spiceLevel: "Sweet",
    calories: "260 kcal"
  },
  {
    id: "rc-10",
    name: "Akki Roti with Chutney Podi",
    kannadaName: "ಅಕ್ಕಿ ರೊಟ್ಟಿ",
    category: "tiffin",
    price: "₹115",
    desc: "Hand-patted Karnataka rice flour flatbread speckled with fresh dill leaves, grated coconut, green chilies, and onions, roasted with pure ghee.",
    image: "https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?auto=format&fit=crop&w=800&q=75",
    badge: "Karnataka Heritage",
    isChefSpecial: false,
    tags: ["Hand Patted", "Dill Leaves", "Traditional"],
    spiceLevel: "Medium",
    calories: "230 kcal"
  },
  {
    id: "rc-11",
    name: "Traditional Badam Milk",
    kannadaName: "ಬಾದಾಮಿ ಹಾಲು",
    category: "beverages",
    price: "₹85",
    desc: "Slow-simmered rich whole milk infused with crushed Mamra almonds, saffron strands, and green cardamom, served warm or chilled.",
    image: "https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=800&q=75",
    badge: "Rich & Nourishing",
    isChefSpecial: false,
    tags: ["Real Almonds", "Saffron Infused", "No Preservatives"],
    spiceLevel: "Sweet",
    calories: "180 kcal"
  },
  {
    id: "rc-12",
    name: "Rameshwaram Special Curd Rice",
    kannadaName: "ಮೊಸರನ್ನ",
    category: "tiffin",
    price: "₹105",
    desc: "Cooling tempered rice blended with creamy fresh homemade curd, tempered with mustard seeds, green chilies, ginger, and ruby pomegranate arils.",
    image: "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=800&q=75",
    badge: "Cooling Classic",
    isChefSpecial: false,
    tags: ["Homemade Curd", "Pomegranate Seeds", "Probiotic"],
    spiceLevel: "Mild",
    calories: "210 kcal"
  }
];

// ─────────────────────────────────────────────────────────────────────────────
// OUTLETS DATA (Authentic Bangalore & Hyderabad Hubs)
// ─────────────────────────────────────────────────────────────────────────────
export const RAMESHWARAM_OUTLETS = [
  {
    id: "indiranagar",
    name: "Indiranagar Flagship",
    city: "Bengaluru",
    area: "100 Feet Road",
    address: "2984, 12th Main Rd, HAL 2nd Stage, Indiranagar, Bengaluru, Karnataka 560008",
    timings: "6:30 AM – 1:00 AM (Midnight)",
    status: "Open Now",
    phone: "+91 80 4370 0000",
    rating: "4.9 ★ (42,000+ reviews)",
    features: ["Continuous Kitchen", "Express Token Service", "Kaapi Bar", "Valet Parking"],
    mapUrl: "https://maps.google.com/?q=The+Rameshwaram+Cafe+Indiranagar",
    image: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=800&q=75"
  },
  {
    id: "jpnagar",
    name: "JP Nagar",
    city: "Bengaluru",
    area: "24th Main Road",
    address: "52, 24th Main Rd, 2nd Phase, J. P. Nagar, Bengaluru, Karnataka 560078",
    timings: "6:30 AM – 1:00 AM (Midnight)",
    status: "Open Now",
    phone: "+91 80 4371 1111",
    rating: "4.8 ★ (38,000+ reviews)",
    features: ["Family Seating Zone", "Podi Counter", "Live Dosa Theatre"],
    mapUrl: "https://maps.google.com/?q=The+Rameshwaram+Cafe+JP+Nagar",
    image: "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=800&q=75"
  },
  {
    id: "brookefield",
    name: "Brookefield / Whitefield",
    city: "Bengaluru",
    area: "ITPL Main Road",
    address: "Kundalahalli Gate, ITPL Main Rd, Brookefield, Bengaluru, Karnataka 560037",
    timings: "6:30 AM – 1:00 AM (Midnight)",
    status: "Open Now",
    phone: "+91 80 4372 2222",
    rating: "4.8 ★ (31,000+ reviews)",
    features: ["Tech Park Express", "Dual Counters", "Takeaway Hub"],
    mapUrl: "https://maps.google.com/?q=The+Rameshwaram+Cafe+Brookefield",
    image: "https://images.unsplash.com/photo-1552566626-52f8b828add9?auto=format&fit=crop&w=800&q=75"
  },
  {
    id: "rajajinagar",
    name: "Rajajinagar",
    city: "Bengaluru",
    area: "Dr. Rajkumar Road",
    address: "Dr Rajkumar Rd, 2nd Block, Rajajinagar, Bengaluru, Karnataka 560010",
    timings: "6:30 AM – 1:00 AM (Midnight)",
    status: "Open Now",
    phone: "+91 80 4373 3333",
    rating: "4.9 ★ (26,000+ reviews)",
    features: ["Classic Heritage Vibe", "Continuous Ghee Service", "Quick Tokens"],
    mapUrl: "https://maps.google.com/?q=The+Rameshwaram+Cafe+Rajajinagar",
    image: "https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=800&q=75"
  },
  {
    id: "hyderabad",
    name: "Madhapur (Hitec City)",
    city: "Hyderabad",
    area: "Madhapur Main Road",
    address: "Plot No. 1287, Rd Number 36, Mega Hills, Madhapur, Hyderabad, Telangana 500081",
    timings: "6:30 AM – 1:00 AM (Midnight)",
    status: "Open Now",
    phone: "+91 40 4374 4444",
    rating: "4.9 ★ (35,000+ reviews)",
    features: ["Grand Multi-Level Outpost", "Airy Courtyard", "Live Kaapi Counter"],
    mapUrl: "https://maps.google.com/?q=The+Rameshwaram+Cafe+Madhapur+Hyderabad",
    image: "https://images.unsplash.com/photo-1590846406792-0adc7f938f1d?auto=format&fit=crop&w=800&q=75"
  },
  {
    id: "airport",
    name: "Kempegowda Int'l Airport",
    city: "Bengaluru",
    area: "Terminal 1 & Terminal 2",
    address: "Departures Level, Kempegowda International Airport, Devanahalli, Bengaluru 560300",
    timings: "24 Hours / 7 Days",
    status: "Open 24/7",
    phone: "+91 80 4375 5555",
    rating: "4.9 ★ (19,000+ reviews)",
    features: ["24/7 Service", "Flight Express Pack", "Transit Tiffin Box"],
    mapUrl: "https://maps.google.com/?q=The+Rameshwaram+Cafe+Airport+Bengaluru",
    image: "https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&w=800&q=75"
  }
];

// ─────────────────────────────────────────────────────────────────────────────
// 0. STANDALONE SITE HEADER FOR THE RAMESHWARAM CAFE
// ─────────────────────────────────────────────────────────────────────────────
export function RameshwaramSiteHeader({
  siteName = "The Rameshwaram Cafe",
  pages = [],
  currentPageId,
  onSelectPage,
  cartCount = 0,
  onOpenCart,
  previewMode = false,
  headerData = {},
  onUpdateHeader,
}) {
  const [selectedId, setSelectedId] = useState(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const updateField = (field, value) => {
    onUpdateHeader?.({ ...(headerData || {}), [field]: value });
  };

  const scrollToSection = (id) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <header
      id="rameshwaram-site-header"
      data-no-white-override="true"
      className="w-full bg-[#121212]/95 backdrop-blur-md text-[#FAF5EF] border-b border-amber-500/25 px-4 sm:px-8 py-3.5 relative z-20 transition-all font-sans"
    >
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
        {/* Left: Brand Identity */}
        <div className="flex items-center gap-3 shrink-0">
          <a
            href="#rameshwaram-hero-section"
            onClick={(e) => {
              e.preventDefault();
              scrollToSection("rameshwaram-hero-section");
            }}
            className="flex items-center gap-3 group"
          >
            <ToolkitImage
              src={headerData.logo || RAMESHWARAM_ASSETS.logo}
              alt={siteName}
              label="Header Logo"
              className="h-8 sm:h-9 w-auto object-contain drop-shadow-[0_2px_8px_rgba(217,114,0,0.5)] transition-transform group-hover:scale-105"
              previewMode={previewMode}
              onImageChange={(newImg) => updateField("logo", newImg)}
            />
            <div className="flex flex-col text-left">
              <ToolkitText
                id="rc-header-brand"
                label="Brand"
                value={headerData.brandTitle || siteName || "The Rameshwaram Cafe"}
                onChange={(v) => updateField("brandTitle", v)}
                color={headerData.brandTitleColor || "#FAF5EF"}
                onColorChange={(c) => updateField("brandTitleColor", c)}
                isSelected={!previewMode && selectedId === "rc-header-brand"}
                onSelect={setSelectedId}
                previewMode={previewMode}
                singleLine
                tag="span"
                className="font-serif font-bold text-sm sm:text-base tracking-wide text-[#FAF5EF] leading-tight group-hover:text-amber-400 transition-colors"
                style={{
                  color: headerData.brandTitleColor || "#FAF5EF",
                  "--custom-text-color": headerData.brandTitleColor || "#FAF5EF",
                }}
              />
              <ToolkitText
                id="rc-header-sub"
                label="Subtitle"
                value={headerData.brandSub || "100% Pure Cow Ghee"}
                onChange={(v) => updateField("brandSub", v)}
                color={headerData.brandSubColor || "#F59E0B"}
                onColorChange={(c) => updateField("brandSubColor", c)}
                isSelected={!previewMode && selectedId === "rc-header-sub"}
                onSelect={setSelectedId}
                previewMode={previewMode}
                singleLine
                tag="span"
                className="text-[10px] tracking-wider uppercase text-amber-500 font-semibold"
                style={{
                  color: headerData.brandSubColor || "#F59E0B",
                  "--custom-text-color": headerData.brandSubColor || "#F59E0B",
                }}
              />
            </div>
          </a>
        </div>

        {/* Center: Desktop Navigation Links with ToolkitText for color & text editing */}
        <div className="hidden lg:flex items-center gap-4 xl:gap-7 min-w-0 overflow-x-auto no-scrollbar py-1" data-no-white-override="true" data-custom-color="true">
          {pages && pages.length > 0 ? (
            pages.map((p) => {
              const linkColor =
                headerData[`navColor_${p.id}`] ||
                (currentPageId === p.id
                  ? "#F59E0B"
                  : headerData.navColor || headerData.navLinkColor || "#FAF5EF");
              return (
                <div
                  key={p.id}
                  onClick={() => {
                    if (previewMode) onSelectPage?.(p.id);
                  }}
                  className="py-1 relative group/link cursor-pointer shrink-0 whitespace-nowrap"
                  data-no-white-override="true"
                  data-custom-color="true"
                >
                  <ToolkitText
                    id={`rc-head-page-${p.id}`}
                    label={`Nav: ${p.name}`}
                    value={headerData[`navLabel_${p.id}`] || p.name}
                    onChange={(v) => updateField(`navLabel_${p.id}`, v)}
                    color={linkColor}
                    onColorChange={(c) => {
                      updateField(`navColor_${p.id}`, c);
                      updateField("navColor", c);
                      updateField("navLinkColor", c);
                    }}
                    scale={headerData[`navScale_${p.id}`] || 1}
                    onScaleChange={(s) => updateField(`navScale_${p.id}`, s)}
                    align="center"
                    onAlignChange={(a) => updateField(`navAlign_${p.id}`, a)}
                    isSelected={!previewMode && selectedId === `rc-head-page-${p.id}`}
                    onSelect={setSelectedId}
                    previewMode={previewMode}
                    singleLine
                    tag="span"
                    className={`text-xs uppercase tracking-[0.16em] font-semibold transition-colors ${
                      currentPageId === p.id ? "font-bold text-amber-400" : ""
                    }`}
                    style={{
                      color: linkColor,
                      "--custom-text-color": linkColor,
                    }}
                  />
                  <span
                    className={`absolute bottom-0 left-0 h-0.5 bg-gradient-to-r from-amber-500 to-amber-300 rounded-full transition-all duration-300 pointer-events-none ${
                      currentPageId === p.id ? "w-full" : "w-0 group-hover/link:w-full"
                    }`}
                  />
                </div>
              );
            })
          ) : (
            [
              { id: "rameshwaram-hero-section", label: "Home" },
              { id: "rameshwaram-tradition-section", label: "Tradition" },
              { id: "rameshwaram-kalam-section", label: "Legacy" },
              { id: "rameshwaram-menu-section", label: "Our Menu" },
              { id: "rameshwaram-outlets-section", label: "Outlets" },
              { id: "rameshwaram-accolades-section", label: "Accolades" },
            ].map((link) => {
              const linkColor =
                headerData[`navColor_${link.id}`] ||
                headerData.navColor ||
                headerData.navLinkColor ||
                "#FAF5EF";
              return (
                <div
                  key={link.id}
                  onClick={() => {
                    if (previewMode) scrollToSection(link.id);
                  }}
                  className="py-1 relative group/link cursor-pointer"
                  data-no-white-override="true"
                  data-custom-color="true"
                >
                  <ToolkitText
                    id={`rc-head-link-${link.id}`}
                    label={`Nav: ${link.label}`}
                    value={headerData[`navLabel_${link.id}`] || link.label}
                    onChange={(v) => updateField(`navLabel_${link.id}`, v)}
                    color={linkColor}
                    onColorChange={(c) => {
                      updateField(`navColor_${link.id}`, c);
                      updateField("navColor", c);
                      updateField("navLinkColor", c);
                    }}
                    scale={headerData[`navScale_${link.id}`] || 1}
                    onScaleChange={(s) => updateField(`navScale_${link.id}`, s)}
                    align="center"
                    onAlignChange={(a) => updateField(`navAlign_${link.id}`, a)}
                    isSelected={!previewMode && selectedId === `rc-head-link-${link.id}`}
                    onSelect={setSelectedId}
                    previewMode={previewMode}
                    singleLine
                    tag="span"
                    className="text-xs uppercase tracking-[0.16em] font-semibold transition-colors"
                    style={{
                      color: linkColor,
                      "--custom-text-color": linkColor,
                    }}
                  />
                  <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-gradient-to-r from-amber-500 to-amber-300 group-hover/link:w-full transition-all duration-300 rounded-full pointer-events-none" />
                </div>
              );
            })
          )}
        </div>

        {/* Right: Order CTA, Cart button & Mobile toggle */}
        <div className="flex items-center gap-2.5 sm:gap-3.5">

          {/* Order Online CTA */}
          <button
            type="button"
            onClick={() => scrollToSection("rameshwaram-menu-section")}
            className="px-4 sm:px-5 py-2 rounded-full bg-gradient-to-r from-[#D97200] to-[#E58310] hover:from-[#C06000] hover:to-[#D97200] text-stone-950 font-bold text-xs sm:text-sm tracking-wide shadow-[0_4px_16px_rgba(217,114,0,0.4)] hover:shadow-[0_6px_22px_rgba(217,114,0,0.6)] hover:scale-105 active:scale-95 transition-all flex items-center gap-1.5 cursor-pointer"
          >
            <UtensilsCrossed className="w-3.5 h-3.5 pointer-events-none" />
            <ToolkitText
              id="rc-header-cta"
              label="CTA"
              value={headerData.ctaText || "Order Online"}
              onChange={(v) => updateField("ctaText", v)}
              color={headerData.ctaTextColor || "#0c0a09"}
              onColorChange={(c) => updateField("ctaTextColor", c)}
              isSelected={!previewMode && selectedId === "rc-header-cta"}
              onSelect={setSelectedId}
              previewMode={previewMode}
              singleLine
              tag="span"
              className="outline-none font-bold"
              style={{
                color: headerData.ctaTextColor || "#0c0a09",
                "--custom-text-color": headerData.ctaTextColor || "#0c0a09",
              }}
            />
          </button>

          {/* Cart Drawer Trigger Button */}
          <button
            type="button"
            onClick={() => {
              if (onOpenCart) onOpenCart();
              else window.dispatchEvent(new CustomEvent("open_site_cart_drawer"));
            }}
            title="View Cart"
            className="relative p-2.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 hover:border-amber-400/50 text-[#FAF5EF] hover:text-amber-300 transition-all cursor-pointer"
          >
            <ShoppingBag className="w-4 h-4 pointer-events-none" />
            {cartCount > 0 && (
              <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-gradient-to-br from-[#D97200] to-amber-500 text-stone-950 font-black text-[10px] flex items-center justify-center shadow-lg border border-black/30 animate-pulse">
                {cartCount}
              </span>
            )}
          </button>

          {/* Mobile Hamburger Toggle */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label="Toggle Mobile Menu"
            className="lg:hidden p-2 rounded-lg bg-black/40 border border-white/10 text-stone-200 hover:text-amber-400 hover:border-amber-500/40 transition-all cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <MenuIcon className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Menu Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden mt-3 pt-3 border-t border-white/10 bg-black/95 backdrop-blur-xl rounded-2xl p-4 shadow-2xl space-y-3 rc-fade-up-anim">
          <div className="flex flex-col space-y-2" data-no-white-override="true" data-custom-color="true">
            {pages && pages.length > 0 ? (
              pages.map((p) => {
                const linkColor =
                  headerData[`navColor_${p.id}`] ||
                  (currentPageId === p.id
                    ? "#F59E0B"
                    : headerData.navColor || headerData.navLinkColor || "#FAF5EF");
                return (
                  <button
                    key={p.id}
                    type="button"
                    data-no-white-override="true"
                    data-custom-color="true"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onSelectPage?.(p.id);
                    }}
                    style={{ color: linkColor, "--custom-text-color": linkColor }}
                    className={`w-full text-left px-3 py-2 rounded-lg text-sm font-medium transition-colors flex items-center justify-between ${
                      currentPageId === p.id ? "text-amber-400 bg-amber-500/10 font-bold" : "hover:text-amber-400 hover:bg-amber-500/10"
                    }`}
                  >
                    <span>{headerData[`navLabel_${p.id}`] || p.name}</span>
                    <ChevronRight className="w-4 h-4 text-amber-500/60" />
                  </button>
                );
              })
            ) : (
              [
                { id: "rameshwaram-hero-section", label: "Home" },
                { id: "rameshwaram-tradition-section", label: "Tradition On A Plate" },
                { id: "rameshwaram-kalam-section", label: "Dr. Kalam Legacy" },
                { id: "rameshwaram-menu-section", label: "Signature Menu" },
                { id: "rameshwaram-outlets-section", label: "Outlets (6 Locations)" },
                { id: "rameshwaram-accolades-section", label: "Accolades & Press" },
              ].map((link) => {
                const linkColor =
                  headerData[`navColor_${link.id}`] ||
                  headerData.navColor ||
                  headerData.navLinkColor ||
                  "#FAF5EF";
                return (
                  <button
                    key={link.id}
                    type="button"
                    data-no-white-override="true"
                    data-custom-color="true"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      scrollToSection(link.id);
                    }}
                    style={{ color: linkColor, "--custom-text-color": linkColor }}
                    className="w-full text-left px-3 py-2 rounded-lg text-sm font-medium hover:text-amber-400 hover:bg-amber-500/10 transition-colors flex items-center justify-between"
                  >
                    <span>{headerData[`navLabel_${link.id}`] || link.label}</span>
                    <ChevronRight className="w-4 h-4 text-amber-500/60" />
                  </button>
                );
              })
            )}
          </div>
          <div className="pt-2 border-t border-white/10 flex items-center justify-between text-xs text-stone-400 px-1">
            <span className="flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-amber-400" />
              <span>6:30 AM – 1:00 AM</span>
            </span>
            <span className="text-amber-400 font-semibold">Bengaluru & Hyderabad</span>
          </div>
        </div>
      )}
    </header>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// 1. HERO BLOCK: Video Background, Pure Soul Brand Identity & Fast CTA
// ─────────────────────────────────────────────────────────────────────────────
export function RameshwaramHeroBlock({ block = {}, onUpdate, previewMode }) {
  const [selectedId, setSelectedId] = useState(null);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [isVideoModalOpen, setIsVideoModalOpen] = useState(false);
  const fileInputRef = useRef(null);

  const currentVideo = block.videoUrl || block.heroVideo || block.video || RAMESHWARAM_ASSETS.heroVideo;
  const currentPoster = block.poster || block.posterImage || RAMESHWARAM_ASSETS.butterMasala;
  const overlayDarkness = block.overlayDarkness ?? 65;

  const [videoInput, setVideoInput] = useState(currentVideo);

  useEffect(() => {
    setVideoInput(currentVideo);
  }, [currentVideo]);

  const VIDEO_PRESETS = [
    {
      label: "Rameshwaram Steam & Idli (Default)",
      desc: "Authentic Thatte idli & ghee steam loop",
      url: RAMESHWARAM_ASSETS.heroVideo,
    },
    {
      label: "Sizzling Ghee Pour",
      desc: "Molten cow ghee poured over crisp hot food",
      url: "https://assets.mixkit.co/videos/preview/mixkit-chef-pouring-melted-butter-over-meat-in-a-pan-43098-large.mp4",
    },
    {
      label: "Traditional Degree Kaapi Brew",
      desc: "Fresh frothy South Indian filter coffee pouring",
      url: "https://assets.mixkit.co/videos/preview/mixkit-hot-coffee-being-poured-into-a-cup-43187-large.mp4",
    },
    {
      label: "Live Kitchen Flame & Fire",
      desc: "Wok and flame roasting spices",
      url: "https://assets.mixkit.co/videos/preview/mixkit-spices-being-tossed-in-a-wok-over-fire-43110-large.mp4",
    },
    {
      label: "Clay Oven Glow",
      desc: "Warm glowing hearth embers",
      url: "https://assets.mixkit.co/videos/preview/mixkit-flames-in-a-wood-fired-oven-43202-large.mp4",
    },
  ];

  const handleApplyVideoUrl = (urlToApply) => {
    const val = (urlToApply !== undefined ? urlToApply : videoInput || "").trim();
    if (!val) return;
    updateField("videoUrl", val);
    updateField("heroVideo", val);
    updateField("video", val);
  };

  const handleFileUpload = (e) => {
    const file = e.target?.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    updateField("videoUrl", url);
    updateField("heroVideo", url);
    updateField("video", url);
    setVideoInput(url);
  };

  const [cartCount, setCartCount] = useState(() => {
    try {
      const items = getCartItems("rameshwaram-cafe");
      return items.reduce((sum, it) => sum + (it.qty || 1), 0);
    } catch {
      return 0;
    }
  });

  useEffect(() => {
    const unsub = subscribeCart("rameshwaram-cafe", (items) => {
      setCartCount(items.reduce((sum, it) => sum + (it.qty || 1), 0));
    });
    return unsub;
  }, []);

  const badgeText = block.badgeText ?? "100% Pure Cow Ghee · Continuous Service 6:30 AM – 1:00 AM";
  const eyebrow = block.eyebrow ?? "Welcome to";
  const title = (block.title && block.title !== "Welcome to The Rameshwaram Cafe")
    ? block.title
    : (block.heading || "The Rameshwaram Cafe");
  const tagline = block.tagline ?? "“A taste of south indian soul!”";
  const description = block.description ?? "Bengaluru's celebrated culinary sensation. Piping-hot Thatte Idlis bathed in molten pure cow ghee, crisp buttery dosas with stone-ground podi, and aromatic degree filter kaapi brewed fresh around the clock.";
  const orderBtnText = block.orderBtnText ?? "Order Online Now";
  const outletsBtnText = block.outletsBtnText ?? "Find 6 Outlets";
  const scrollIndicatorText = block.scrollIndicatorText ?? "Scroll To Explore";

  const updateField = (field, value) => {
    if (!onUpdate) return;
    if (typeof onUpdate === "function") {
      onUpdate((prev) => ({ ...(prev || block), [field]: value }));
    }
  };

  const scrollToSection = (id) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  const scrollToMenu = () => {
    scrollToSection("rameshwaram-menu-section");
  };

  const scrollToOutlets = () => {
    scrollToSection("rameshwaram-outlets-section");
  };

  return (
    <section
      id="rameshwaram-hero-section"
      data-block-type="rameshwaram-hero"
      data-custom-color="true"
      data-no-white-override="true"
      onClick={(e) => {
        if (e.target === e.currentTarget) setSelectedId(null);
      }}
      className="relative w-full min-h-[96vh] flex flex-col justify-between overflow-hidden bg-[#121212] text-[#FAF5EF]"
    >
      {/* Scroll animation keyframes & dynamic visual effects */}
      <style>{`
        @keyframes rc-float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-8px); }
        }
        @keyframes rc-float-slow {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          50% { transform: translateY(-10px) rotate(1.5deg); }
        }
        @keyframes rc-pulse-glow {
          0%, 100% {
            box-shadow: 0 0 15px rgba(217, 114, 0, 0.3), inset 0 0 10px rgba(217, 114, 0, 0.2);
            border-color: rgba(217, 114, 0, 0.4);
          }
          50% {
            box-shadow: 0 0 35px rgba(217, 114, 0, 0.65), inset 0 0 15px rgba(217, 114, 0, 0.4);
            border-color: rgba(217, 114, 0, 0.85);
          }
        }
        @keyframes rc-fade-up {
          from {
            opacity: 0;
            transform: translateY(28px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        @keyframes rc-slide-in-left {
          from {
            opacity: 0;
            transform: translateX(-35px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }
        @keyframes rc-slide-in-right {
          from {
            opacity: 0;
            transform: translateX(35px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }
        @keyframes rc-zoom-in {
          from {
            opacity: 0;
            transform: scale(0.93);
          }
          to {
            opacity: 1;
            transform: scale(1);
          }
        }
        @keyframes rc-steam {
          0% {
            opacity: 0;
            transform: translateY(0) scaleX(1);
          }
          50% {
            opacity: 0.6;
          }
          100% {
            opacity: 0;
            transform: translateY(-24px) scaleX(1.4);
          }
        }
        @keyframes rc-spin-slow {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @keyframes rc-shimmer-pan {
          0% { background-position: -200% center; }
          100% { background-position: 200% center; }
        }
        @keyframes rc-scroll-indicator {
          0%, 100% { transform: translateY(0); opacity: 0.85; }
          50% { transform: translateY(7px); opacity: 1; }
        }
        .rc-float-anim {
          animation: rc-float 3.8s ease-in-out infinite;
        }
        .rc-glow-anim {
          animation: rc-pulse-glow 2.8s ease-in-out infinite;
        }
        .rc-fade-up-anim {
          animation: rc-fade-up 0.9s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        .rc-scroll-anim {
          animation: rc-scroll-indicator 1.8s ease-in-out infinite;
        }
        .rc-zoom-anim {
          animation: rc-zoom-in 0.8s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
      `}</style>

      {/* Video Background - Silent Ambient Loop */}
      <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
        <video
          key={currentVideo}
          autoPlay
          loop
          muted
          playsInline
          poster={currentPoster}
          className="w-full h-full object-cover object-center scale-105 transition-transform duration-1000 ease-out"
        >
          <source src={currentVideo} type="video/mp4" />
        </video>
        {/* Cinematic Multi-layer Overlay with Warm Amber Undertone */}
        <div
          className="absolute inset-0 bg-gradient-to-t from-[#121212] via-[#121212]/60 to-[#121212]/75 transition-opacity duration-300"
          style={{ opacity: overlayDarkness / 100 }}
        />
        <div
          className="absolute inset-0 bg-radial-gradient from-transparent via-[#121212]/30 to-[#121212]/80 transition-opacity duration-300"
          style={{ opacity: overlayDarkness / 100 }}
        />
      </div>

      {/* Edit Background Video Floating Control Button (Shown in Editor Mode) */}
      {!previewMode && (
        <div className="absolute top-20 right-4 sm:right-8 z-40">
          <button
            type="button"
            onClick={() => setIsVideoModalOpen(true)}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-black/80 hover:bg-black text-[#FAF5EF] hover:text-amber-300 text-xs font-bold backdrop-blur-md border border-amber-500/40 hover:border-amber-400 shadow-2xl transition-all cursor-pointer group"
            title="Edit Background Video (URL, Upload, Presets)"
          >
            <Video className="w-4 h-4 text-amber-400 group-hover:scale-110 transition-transform" />
            <span>Edit Background Video</span>
          </button>
        </div>
      )}

      {/* ──────────────────────────────────────────────────────────── */}
      {/* TOP BRAND NAVIGATION BAR (Directly overlaying hero video)   */}
      {/* ──────────────────────────────────────────────────────────── */}
      <nav data-no-white-override="true" data-custom-color="true" className="relative z-30 w-full backdrop-blur-md bg-black/45 border-b border-amber-500/20 px-4 sm:px-8 py-3.5 transition-all">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          {/* Left: Brand Identity */}
          <div className="flex items-center gap-3">
            <a
              href="#rameshwaram-hero-section"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection("rameshwaram-hero-section");
              }}
              className="flex items-center gap-3 group"
            >
              <ToolkitImage
                src={block.logo || RAMESHWARAM_ASSETS.logo}
                alt="The Rameshwaram Cafe"
                label="Nav Logo"
                previewMode={previewMode}
                onImageChange={(newLogo) => updateField("logo", newLogo)}
                className="h-8 sm:h-9 w-auto object-contain drop-shadow-[0_2px_8px_rgba(217,114,0,0.5)] transition-transform group-hover:scale-105"
              />
              <div className="flex flex-col text-left">
                <ToolkitText
                  id="r-nav-brand-title"
                  label="Nav Brand"
                  value={block.navBrandTitle ?? "The Rameshwaram Cafe"}
                  onChange={(v) => updateField("navBrandTitle", v)}
                  align="left"
                  color={block.navBrandColor || "#FAF5EF"}
                  onColorChange={(c) => updateField("navBrandColor", c)}
                  isSelected={!previewMode && selectedId === "r-nav-brand-title"}
                  onSelect={setSelectedId}
                  previewMode={previewMode}
                  singleLine
                  tag="span"
                  className="font-serif font-bold text-sm sm:text-base tracking-wide text-[#FAF5EF] leading-tight group-hover:text-amber-400 transition-colors"
                />
                <ToolkitText
                  id="r-nav-brand-sub"
                  label="Nav Subtitle"
                  value={block.navBrandSub ?? "100% Pure Cow Ghee"}
                  onChange={(v) => updateField("navBrandSub", v)}
                  align="left"
                  color={block.navBrandSubColor || "#F59E0B"}
                  onColorChange={(c) => updateField("navBrandSubColor", c)}
                  isSelected={!previewMode && selectedId === "r-nav-brand-sub"}
                  onSelect={setSelectedId}
                  previewMode={previewMode}
                  singleLine
                  tag="span"
                  className="text-[10px] tracking-wider uppercase text-amber-500 font-semibold"
                />
              </div>
            </a>
          </div>

          {/* Center: Desktop Navigation Links with ToolkitText for color & text editing */}
          <div className="hidden lg:flex items-center gap-7" data-no-white-override="true" data-custom-color="true">
            {[
              { id: "rameshwaram-hero-section", label: "Home" },
              { id: "rameshwaram-tradition-section", label: "Tradition" },
              { id: "rameshwaram-kalam-section", label: "Legacy" },
              { id: "rameshwaram-menu-section", label: "Our Menu" },
              { id: "rameshwaram-outlets-section", label: "Outlets" },
              { id: "rameshwaram-accolades-section", label: "Accolades" },
            ].map((link) => {
              const linkColor =
                block[`navColor_${link.id}`] ||
                block.navColor ||
                block.navLinkColor ||
                "#FAF5EF";
              return (
                <div
                  key={link.id}
                  onClick={() => {
                    if (previewMode) scrollToSection(link.id);
                  }}
                  className="py-1 relative group/link cursor-pointer"
                  data-no-white-override="true"
                  data-custom-color="true"
                >
                  <ToolkitText
                    id={`r-nav-link-${link.id}`}
                    label={`Nav: ${link.label}`}
                    value={block[`navLabel_${link.id}`] || link.label}
                    onChange={(v) => updateField(`navLabel_${link.id}`, v)}
                    color={linkColor}
                    onColorChange={(c) => {
                      updateField(`navColor_${link.id}`, c);
                      updateField("navColor", c);
                      updateField("navLinkColor", c);
                    }}
                    scale={block[`navScale_${link.id}`] || 1}
                    onScaleChange={(s) => updateField(`navScale_${link.id}`, s)}
                    align="center"
                    onAlignChange={(a) => updateField(`navAlign_${link.id}`, a)}
                    isSelected={!previewMode && selectedId === `r-nav-link-${link.id}`}
                    onSelect={setSelectedId}
                    previewMode={previewMode}
                    singleLine
                    tag="span"
                    className="text-xs uppercase tracking-[0.16em] font-semibold transition-colors"
                    style={{
                      color: linkColor,
                      "--custom-text-color": linkColor,
                    }}
                  />
                  <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-gradient-to-r from-amber-500 to-amber-300 group-hover/link:w-full transition-all duration-300 rounded-full pointer-events-none" />
                </div>
              );
            })}
          </div>

          {/* Right: Order CTA, Cart button & Mobile toggle */}
          <div className="flex items-center gap-2.5 sm:gap-3.5">

            {/* Order Online CTA */}
            <button
              type="button"
              onClick={scrollToMenu}
              className="px-4 sm:px-5 py-2 rounded-full bg-gradient-to-r from-[#D97200] to-[#E58310] hover:from-[#C06000] hover:to-[#D97200] text-stone-950 font-bold text-xs sm:text-sm tracking-wide shadow-[0_4px_16px_rgba(217,114,0,0.4)] hover:shadow-[0_6px_22px_rgba(217,114,0,0.6)] hover:scale-105 active:scale-95 transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <UtensilsCrossed className="w-3.5 h-3.5 pointer-events-none" />
              <ToolkitText
                id="r-nav-cta"
                label="Nav CTA"
                value={block.navCtaText ?? "Order Online"}
                onChange={(v) => updateField("navCtaText", v)}
                align="center"
                color={block.navCtaColor || "#0c0a09"}
                onColorChange={(c) => updateField("navCtaColor", c)}
                isSelected={!previewMode && selectedId === "r-nav-cta"}
                onSelect={setSelectedId}
                previewMode={previewMode}
                singleLine
                tag="span"
                className="outline-none font-bold"
              />
            </button>

            {/* Cart Drawer Trigger Button */}
            <button
              type="button"
              onClick={() => {
                window.dispatchEvent(new CustomEvent("open_site_cart_drawer"));
              }}
              title="View Cart"
              className="relative p-2.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 hover:border-amber-400/50 text-[#FAF5EF] hover:text-amber-300 transition-all cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4 pointer-events-none" />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-gradient-to-br from-[#D97200] to-amber-500 text-stone-950 font-black text-[10px] flex items-center justify-center shadow-lg border border-black/30 animate-pulse">
                  {cartCount}
                </span>
              )}
            </button>

            {/* Mobile Hamburger Toggle */}
            <button
              type="button"
              onClick={() => setMobileNavOpen((prev) => !prev)}
              aria-label="Toggle Mobile Menu"
              className="lg:hidden p-2 rounded-lg bg-black/40 border border-white/10 text-stone-200 hover:text-amber-400 hover:border-amber-500/40 transition-all cursor-pointer"
            >
              {mobileNavOpen ? <X className="w-5 h-5" /> : <MenuIcon className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Menu Drawer */}
        {mobileNavOpen && (
          <div className="lg:hidden mt-3 pt-3 border-t border-white/10 bg-black/90 backdrop-blur-xl rounded-2xl p-4 shadow-2xl space-y-3 rc-fade-up-anim">
            <div className="flex flex-col space-y-2" data-no-white-override="true" data-custom-color="true">
              {[
                { id: "rameshwaram-hero-section", label: "Home" },
                { id: "rameshwaram-tradition-section", label: "Tradition On A Plate" },
                { id: "rameshwaram-kalam-section", label: "Dr. Kalam Legacy" },
                { id: "rameshwaram-menu-section", label: "Signature Menu" },
                { id: "rameshwaram-outlets-section", label: "Outlets (6 Locations)" },
                { id: "rameshwaram-accolades-section", label: "Accolades & Press" },
              ].map((link) => {
                const linkColor =
                  block[`navColor_${link.id}`] ||
                  block.navColor ||
                  block.navLinkColor ||
                  "#FAF5EF";
                return (
                  <button
                    key={link.id}
                    type="button"
                    data-no-white-override="true"
                    data-custom-color="true"
                    onClick={() => {
                      setMobileNavOpen(false);
                      scrollToSection(link.id);
                    }}
                    style={{ color: linkColor, "--custom-text-color": linkColor }}
                    className="w-full text-left px-3 py-2 rounded-lg text-sm font-medium hover:text-amber-400 hover:bg-amber-500/10 transition-colors flex items-center justify-between"
                  >
                    <span>{block[`navLabel_${link.id}`] || link.label}</span>
                    <ChevronRight className="w-4 h-4 text-amber-500/60" />
                  </button>
                );
              })}
            </div>
            <div className="pt-2 border-t border-white/10 flex items-center justify-between text-xs text-stone-400 px-1">
              <span className="flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-amber-400" />
                <span>6:30 AM – 1:00 AM</span>
              </span>
              <span className="text-amber-400 font-semibold">Bengaluru & Hyderabad</span>
            </div>
          </div>
        )}
      </nav>

      {/* Hero Content (Centered vertically in remaining hero space) */}
      <div className="relative z-10 max-w-5xl mx-auto px-6 py-10 sm:py-16 text-center flex flex-col items-center rc-fade-up-anim my-auto">
        {/* Official Brand Logo */}
        <div className="mb-6 transform hover:scale-105 transition-transform duration-500 relative rc-float-anim">
          <ToolkitImage
            src={block.logo || RAMESHWARAM_ASSETS.logo}
            alt={title}
            label="Hero Brand Logo"
            className="h-20 sm:h-24 md:h-28 w-auto mx-auto drop-shadow-[0_10px_25px_rgba(0,0,0,0.8)] filter brightness-105"
            previewMode={previewMode}
            onImageChange={(newImg) => updateField("logo", newImg)}
          />
        </div>

        {/* Eyebrow Badge */}
        <div className="mb-5 flex justify-center">
          <ToolkitText
            id="r-hero-badge"
            label="Badge"
            value={badgeText}
            onChange={(v) => updateField("badgeText", v)}
            align={block.badgeAlign || "center"}
            onAlignChange={(a) => updateField("badgeAlign", a)}
            color={block.badgeColor || "#fcd34d"}
            onColorChange={(c) => updateField("badgeColor", c)}
            scale={block.badgeScale || 1}
            onScaleChange={(s) => updateField("badgeScale", s)}
            position={block.badgePos || null}
            onPositionChange={(p) => updateField("badgePos", p)}
            isSelected={!previewMode && selectedId === "r-hero-badge"}
            onSelect={setSelectedId}
            previewMode={previewMode}
            singleLine
            tag="span"
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#D97200]/20 border border-[#D97200]/40 text-xs sm:text-sm font-semibold tracking-wider uppercase backdrop-blur-sm rc-glow-anim"
          />
        </div>

        {/* Main Headlines */}
        <div className="mb-2 w-full flex justify-center">
          <ToolkitText
            id="r-hero-eyebrow"
            label="Subtitle"
            value={eyebrow}
            onChange={(v) => updateField("eyebrow", v)}
            align={block.eyebrowAlign || "center"}
            onAlignChange={(a) => updateField("eyebrowAlign", a)}
            color={block.eyebrowColor || "#fde68a"}
            onColorChange={(c) => updateField("eyebrowColor", c)}
            scale={block.eyebrowScale || 1}
            onScaleChange={(s) => updateField("eyebrowScale", s)}
            position={block.eyebrowPos || null}
            onPositionChange={(p) => updateField("eyebrowPos", p)}
            isSelected={!previewMode && selectedId === "r-hero-eyebrow"}
            onSelect={setSelectedId}
            previewMode={previewMode}
            singleLine
            tag="p"
            className="text-lg sm:text-xl font-serif italic tracking-wide"
          />
        </div>

        <div className="mb-4 w-full flex justify-center">
          <ToolkitText
            id="r-hero-title"
            label="Title"
            value={title}
            onChange={(v) => updateField("title", v)}
            align={block.titleAlign || "center"}
            onAlignChange={(a) => updateField("titleAlign", a)}
            color={block.titleColor || "#FAF5EF"}
            onColorChange={(c) => updateField("titleColor", c)}
            scale={block.titleScale || 1}
            onScaleChange={(s) => updateField("titleScale", s)}
            position={block.titlePos || null}
            onPositionChange={(p) => updateField("titlePos", p)}
            isSelected={!previewMode && selectedId === "r-hero-title"}
            onSelect={setSelectedId}
            previewMode={previewMode}
            singleLine
            tag="h1"
            className="text-4xl sm:text-6xl md:text-7xl font-extrabold tracking-tight font-serif leading-[1.1] drop-shadow-md"
          />
        </div>

        <div className="mb-8 w-full flex justify-center">
          <ToolkitText
            id="r-hero-tagline"
            label="Subtitle"
            value={tagline}
            onChange={(v) => updateField("tagline", v)}
            align={block.taglineAlign || "center"}
            onAlignChange={(a) => updateField("taglineAlign", a)}
            color={block.taglineColor || "#fbbf24"}
            onColorChange={(c) => updateField("taglineColor", c)}
            scale={block.taglineScale || 1}
            onScaleChange={(s) => updateField("taglineScale", s)}
            position={block.taglinePos || null}
            onPositionChange={(p) => updateField("taglinePos", p)}
            isSelected={!previewMode && selectedId === "r-hero-tagline"}
            onSelect={setSelectedId}
            previewMode={previewMode}
            singleLine
            tag="p"
            className="text-xl sm:text-2xl md:text-3xl font-serif italic max-w-2xl leading-relaxed drop-shadow"
          />
        </div>

        <div className="mb-10 w-full flex justify-center">
          <ToolkitText
            id="r-hero-desc"
            label="Description"
            value={description}
            onChange={(v) => updateField("description", v)}
            align={block.descAlign || "center"}
            onAlignChange={(a) => updateField("descAlign", a)}
            color={block.descColor || "#d6d3d1"}
            onColorChange={(c) => updateField("descColor", c)}
            scale={block.descScale || 1}
            onScaleChange={(s) => updateField("descScale", s)}
            position={block.descPos || null}
            onPositionChange={(p) => updateField("descPos", p)}
            isSelected={!previewMode && selectedId === "r-hero-desc"}
            onSelect={setSelectedId}
            previewMode={previewMode}
            tag="p"
            className="text-sm sm:text-base max-w-2xl mx-auto leading-relaxed font-light"
          />
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center justify-center gap-4">
          <button
            onClick={scrollToMenu}
            className="px-8 py-3.5 rounded-full bg-gradient-to-r from-[#D97200] to-[#E58310] hover:from-[#C06000] hover:to-[#D97200] text-stone-950 font-bold text-sm sm:text-base tracking-wide uppercase shadow-[0_10px_30px_rgba(217,114,0,0.4)] hover:shadow-[0_15px_35px_rgba(217,114,0,0.6)] hover:scale-105 transition-all flex items-center gap-2 group cursor-pointer"
          >
            <UtensilsCrossed className="w-4 h-4 group-hover:rotate-12 transition-transform pointer-events-none" />
            <ToolkitText
              id="r-hero-order-btn"
              label="Button"
              value={orderBtnText}
              onChange={(v) => updateField("orderBtnText", v)}
              align="center"
              color={block.orderBtnColor || "#0c0a09"}
              onColorChange={(c) => updateField("orderBtnColor", c)}
              isSelected={!previewMode && selectedId === "r-hero-order-btn"}
              onSelect={setSelectedId}
              previewMode={previewMode}
              singleLine
              tag="span"
              className="outline-none"
            />
          </button>

          <button
            onClick={scrollToOutlets}
            className="px-7 py-3.5 rounded-full bg-white/10 hover:bg-white/20 text-[#FAF5EF] font-semibold text-sm sm:text-base tracking-wide backdrop-blur-md border border-white/20 hover:border-amber-400/50 hover:scale-105 transition-all flex items-center gap-2 cursor-pointer"
          >
            <MapPin className="w-4 h-4 text-amber-400 pointer-events-none" />
            <ToolkitText
              id="r-hero-outlets-btn"
              label="Button"
              value={outletsBtnText}
              onChange={(v) => updateField("outletsBtnText", v)}
              align="center"
              color={block.outletsBtnColor || "#FAF5EF"}
              onColorChange={(c) => updateField("outletsBtnColor", c)}
              isSelected={!previewMode && selectedId === "r-hero-outlets-btn"}
              onSelect={setSelectedId}
              previewMode={previewMode}
              singleLine
              tag="span"
              className="outline-none"
            />
          </button>
        </div>

        {/* Scroll Indicator */}
        <div
          className="mt-12 flex flex-col items-center gap-2 opacity-80 hover:opacity-100 cursor-pointer transition-opacity"
          onClick={scrollToMenu}
        >
          <ToolkitText
            id="r-hero-scroll"
            label="Scroll"
            value={scrollIndicatorText}
            onChange={(v) => updateField("scrollIndicatorText", v)}
            align="center"
            color={block.scrollIndicatorColor || "#fde68a"}
            onColorChange={(c) => updateField("scrollIndicatorColor", c)}
            isSelected={!previewMode && selectedId === "r-hero-scroll"}
            onSelect={setSelectedId}
            previewMode={previewMode}
            singleLine
            tag="span"
            className="text-[11px] tracking-[0.25em] uppercase font-medium"
          />
          <ChevronDown className="w-4 h-4 text-amber-400 animate-bounce pointer-events-none" />
        </div>
      </div>

      {/* Subtle Bottom Ambient Gradient */}
      <div className="relative z-10 w-full h-4 bg-gradient-to-t from-[#121212] to-transparent pointer-events-none" />

      {/* Edit Background Video Modal Portal */}
      {isVideoModalOpen && typeof document !== "undefined" && createPortal(
        <div
          className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-[999999] animate-in fade-in"
          onClick={() => setIsVideoModalOpen(false)}
        >
          <div
            className="bg-[#18181b] border border-amber-500/30 text-[#FAF5EF] rounded-2xl max-w-lg w-full p-6 shadow-2xl max-h-[90vh] overflow-y-auto animate-in zoom-in-95"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between pb-3 border-b border-white/10 mb-5">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400">
                  <Video className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">Edit Hero Background Video</h3>
                  <p className="text-[11px] text-stone-400">Custom URL, file upload, or authentic video presets</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsVideoModalOpen(false)}
                className="w-7 h-7 rounded-lg hover:bg-white/10 flex items-center justify-center text-stone-400 hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Live Video Preview */}
            <div className="mb-5">
              <label className="text-[11px] font-bold text-stone-400 uppercase tracking-wider block mb-1.5">
                Current Background Video Preview
              </label>
              <div className="relative w-full aspect-video rounded-xl overflow-hidden bg-black border border-white/10 shadow-inner">
                <video
                  key={currentVideo}
                  src={currentVideo}
                  autoPlay
                  loop
                  muted
                  controls
                  playsInline
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            {/* Video URL Input */}
            <div className="mb-5">
              <label className="text-[11px] font-bold text-stone-400 uppercase tracking-wider block mb-1.5">
                Direct Video URL (MP4 / WebM)
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="url"
                  value={videoInput}
                  onChange={(e) => setVideoInput(e.target.value)}
                  placeholder="https://example.com/video.mp4"
                  className="flex-1 bg-black/50 border border-white/15 focus:border-amber-400 rounded-xl px-3.5 py-2 text-xs text-white placeholder-stone-500 outline-none font-mono"
                />
                <button
                  type="button"
                  onClick={() => handleApplyVideoUrl()}
                  className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-black font-bold text-xs rounded-xl shadow-xs transition-colors shrink-0 cursor-pointer"
                >
                  Apply
                </button>
              </div>
            </div>

            {/* Upload Video File */}
            <div className="mb-5">
              <label className="text-[11px] font-bold text-stone-400 uppercase tracking-wider block mb-1.5">
                Or Upload from Computer
              </label>
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileUpload}
                accept="video/mp4,video/webm,video/ogg,video/*"
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-full py-2.5 px-4 bg-white/5 hover:bg-white/10 border border-dashed border-white/20 hover:border-amber-400/60 rounded-xl text-xs font-semibold text-stone-300 hover:text-white flex items-center justify-center gap-2 transition-all cursor-pointer"
              >
                <Upload className="w-4 h-4 text-amber-400" />
                <span>Upload Local Video File</span>
              </button>
            </div>

            {/* Curated Presets */}
            <div className="mb-5">
              <label className="text-[11px] font-bold text-stone-400 uppercase tracking-wider block mb-2">
                Curated Video Presets
              </label>
              <div className="grid grid-cols-1 gap-2">
                {VIDEO_PRESETS.map((preset, idx) => {
                  const isActive = currentVideo === preset.url;
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        handleApplyVideoUrl(preset.url);
                        setVideoInput(preset.url);
                      }}
                      className={`w-full text-left p-2.5 rounded-xl border text-xs transition-all flex items-center justify-between cursor-pointer ${
                        isActive
                          ? "bg-amber-500/15 border-amber-500/50 text-amber-200"
                          : "bg-white/5 border-white/10 hover:bg-white/10 text-stone-300"
                      }`}
                    >
                      <div>
                        <p className="font-bold text-white">{preset.label}</p>
                        <p className="text-[10.5px] text-stone-400">{preset.desc}</p>
                      </div>
                      {isActive && (
                        <span className="px-2 py-0.5 rounded-full bg-amber-500 text-black text-[10px] font-bold shrink-0">
                          Active
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Overlay Darkness Slider */}
            <div className="mb-5">
              <div className="flex items-center justify-between mb-1.5 text-xs">
                <span className="font-bold text-stone-400 uppercase text-[11px] tracking-wider">
                  Video Overlay Darkness
                </span>
                <span className="text-amber-400 font-bold">{overlayDarkness}%</span>
              </div>
              <input
                type="range"
                min="20"
                max="90"
                value={overlayDarkness}
                onChange={(e) => updateField("overlayDarkness", Number(e.target.value))}
                className="w-full accent-amber-500 cursor-pointer"
              />
            </div>

            {/* Modal Actions */}
            <div className="flex items-center justify-between pt-4 border-t border-white/10">
              <button
                type="button"
                onClick={() => {
                  handleApplyVideoUrl(RAMESHWARAM_ASSETS.heroVideo);
                  setVideoInput(RAMESHWARAM_ASSETS.heroVideo);
                  updateField("overlayDarkness", 65);
                }}
                className="text-xs text-stone-400 hover:text-stone-200 underline cursor-pointer"
              >
                Reset to Default Video
              </button>
              <button
                type="button"
                onClick={() => setIsVideoModalOpen(false)}
                className="px-5 py-2 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-black font-bold text-xs rounded-xl shadow-lg transition-all cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}
    </section>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// 2. TRADITION ON A PLATE BLOCK
// ─────────────────────────────────────────────────────────────────────────────
export function RameshwaramTraditionBlock({ block = {}, onUpdate, previewMode }) {
  const [selectedId, setSelectedId] = useState(null);

  const updateField = (field, value) => {
    if (!onUpdate) return;
    if (typeof onUpdate === "function") {
      onUpdate((prev) => ({ ...(prev || block), [field]: value }));
    }
  };

  const defaultCards = [
    {
      title: "Ghee Pudi Masala Dosa",
      subtitle: "The Signature Gold Standard",
      desc: "Cast-iron roasted until ultra-crisp, brushed with red spicy garlic-chili paste and our secret stone-ground podi, crowned with pure golden desi ghee.",
      img: RAMESHWARAM_ASSETS.gheePudiMasalaDosa,
      highlight: "Pure Desi Ghee"
    },
    {
      title: "Open Butter Masala Dosa",
      subtitle: "Melt-In-Mouth Luxury",
      desc: "Spongy Karnataka-style thick dosa served open, blanketed with generous freshly churned white butter and aromatic spiced potato masala.",
      img: RAMESHWARAM_ASSETS.butterMasala,
      highlight: "Fresh Churned Butter"
    },
    {
      title: "Ghee Sambar Button Idli",
      subtitle: "Submerged in Devotion",
      desc: "Fourteen cloud-like bite-sized idlis soaked deep in slow-simmered, aromatic lentil sambar, overflowing with rich melted cow ghee.",
      img: RAMESHWARAM_ASSETS.gheeSambarButtonIdli,
      highlight: "14 Mini Idlis"
    }
  ];

  const badgeText = block.badgeText ?? "Tradition On A Plate";
  const title = block.title ?? "Tradition on a Plate, Memories in Every Bite";
  const desc = block.description ?? "At The Rameshwaram Cafe, every meal is more than just food — it is an experience steeped in nostalgia, devotion, and authenticity. Prepared right before your eyes with sacred Karnataka temple cooking techniques, uncompromised hygiene, and generous lashings of 100% pure cow ghee.";

  return (
    <section
      id="rameshwaram-tradition-section"
      data-custom-color="true"
      data-no-white-override="true"
      onClick={(e) => {
        if (e.target === e.currentTarget) setSelectedId(null);
      }}
      className="py-20 md:py-28 bg-[#FAF5EF] text-[#131313] border-b border-amber-900/10"
    >
      <div className="max-w-6xl mx-auto px-6">
        {/* Header Title */}
        <div className="text-center max-w-3xl mx-auto mb-16 flex flex-col items-center">
          <div className="mb-3 flex justify-center">
            <ToolkitText
              id="r-trad-badge"
              label="Badge"
              value={badgeText}
              onChange={(v) => updateField("badgeText", v)}
              align={block.badgeAlign || "center"}
              onAlignChange={(a) => updateField("badgeAlign", a)}
              color={block.badgeColor || "#D97200"}
              onColorChange={(c) => updateField("badgeColor", c)}
              scale={block.badgeScale || 1}
              onScaleChange={(s) => updateField("badgeScale", s)}
              position={block.badgePos || null}
              onPositionChange={(p) => updateField("badgePos", p)}
              isSelected={!previewMode && selectedId === "r-trad-badge"}
              onSelect={setSelectedId}
              previewMode={previewMode}
              singleLine
              tag="span"
              className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#D97200]/10 text-[#D97200] font-bold text-xs uppercase tracking-widest"
            />
          </div>

          <div className="mb-5 w-full flex justify-center">
            <ToolkitText
              id="r-trad-title"
              label="Title"
              value={title}
              onChange={(v) => updateField("title", v)}
              align={block.titleAlign || "center"}
              onAlignChange={(a) => updateField("titleAlign", a)}
              color={block.titleColor || "#1B1815"}
              onColorChange={(c) => updateField("titleColor", c)}
              scale={block.titleScale || 1}
              onScaleChange={(s) => updateField("titleScale", s)}
              position={block.titlePos || null}
              onPositionChange={(p) => updateField("titlePos", p)}
              isSelected={!previewMode && selectedId === "r-trad-title"}
              onSelect={setSelectedId}
              previewMode={previewMode}
              singleLine={false}
              tag="h2"
              className="text-3xl sm:text-4xl md:text-5xl font-serif font-extrabold text-[#1B1815] tracking-tight leading-tight"
            />
          </div>

          <div className="w-full flex justify-center">
            <ToolkitText
              id="r-trad-desc"
              label="Description"
              value={desc}
              onChange={(v) => updateField("description", v)}
              align={block.descriptionAlign || "center"}
              onAlignChange={(a) => updateField("descriptionAlign", a)}
              color={block.descriptionColor || "#57534e"}
              onColorChange={(c) => updateField("descriptionColor", c)}
              scale={block.descriptionScale || 1}
              onScaleChange={(s) => updateField("descriptionScale", s)}
              position={block.descriptionPos || null}
              onPositionChange={(p) => updateField("descriptionPos", p)}
              isSelected={!previewMode && selectedId === "r-trad-desc"}
              onSelect={setSelectedId}
              previewMode={previewMode}
              singleLine={false}
              tag="p"
              className="text-stone-600 text-base sm:text-lg leading-relaxed"
            />
          </div>
        </div>

        {/* 3 Showcase Visual Cards with STRICT UNIFORM IMAGE SIZING */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {defaultCards.map((c, i) => {
            const cardSub = block[`card_${i}_sub`] ?? c.subtitle;
            const cardTitle = block[`card_${i}_title`] ?? c.title;
            const cardDesc = block[`card_${i}_desc`] ?? c.desc;
            const cardHl = block[`card_${i}_hl`] ?? c.highlight;

            return (
              <div
                key={i}
                className="group bg-white rounded-2xl overflow-hidden shadow-[0_10px_30px_rgba(0,0,0,0.06)] hover:shadow-[0_20px_40px_rgba(217,114,0,0.15)] transition-all duration-300 border border-amber-900/10 flex flex-col"
              >
                {/* UNIFORM 4:3 IMAGE CONTAINER */}
                <div className="relative w-full aspect-[4/3] overflow-hidden bg-stone-100">
                  <ToolkitImage
                    src={block[`card_${i}_img`] || c.img}
                    alt={cardTitle}
                    label={`Card ${i + 1} Photo`}
                    previewMode={previewMode}
                    onImageChange={(newImg) => updateField(`card_${i}_img`, newImg)}
                    className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700 ease-out"
                    wrapperClassName="w-full h-full"
                  />
                  <div className="absolute top-3 left-3">
                    <ToolkitText
                      id={`r-trad-c${i}-hl`}
                      label="Highlight"
                      value={cardHl}
                      onChange={(v) => updateField(`card_${i}_hl`, v)}
                      align={block[`card_${i}_hl_align`] || "left"}
                      onAlignChange={(a) => updateField(`card_${i}_hl_align`, a)}
                      color={block[`card_${i}_hl_color`] || "#ffffff"}
                      onColorChange={(col) => updateField(`card_${i}_hl_color`, col)}
                      scale={block[`card_${i}_hl_scale`] || 1}
                      onScaleChange={(s) => updateField(`card_${i}_hl_scale`, s)}
                      position={block[`card_${i}_hl_pos`] || null}
                      onPositionChange={(p) => updateField(`card_${i}_hl_pos`, p)}
                      isSelected={!previewMode && selectedId === `r-trad-c${i}-hl`}
                      onSelect={setSelectedId}
                      previewMode={previewMode}
                      singleLine
                      tag="span"
                      className="bg-[#D97200] text-white text-xs font-bold px-3 py-1 rounded-full shadow-md"
                    />
                  </div>
                </div>

                <div className="p-6 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="mb-1">
                      <ToolkitText
                        id={`r-trad-c${i}-sub`}
                        label="Subtitle"
                        value={cardSub}
                        onChange={(v) => updateField(`card_${i}_sub`, v)}
                        align={block[`card_${i}_sub_align`] || "left"}
                        onAlignChange={(a) => updateField(`card_${i}_sub_align`, a)}
                        color={block[`card_${i}_sub_color`] || "#D97200"}
                        onColorChange={(col) => updateField(`card_${i}_sub_color`, col)}
                        scale={block[`card_${i}_sub_scale`] || 1}
                        onScaleChange={(s) => updateField(`card_${i}_sub_scale`, s)}
                        position={block[`card_${i}_sub_pos`] || null}
                        onPositionChange={(p) => updateField(`card_${i}_sub_pos`, p)}
                        isSelected={!previewMode && selectedId === `r-trad-c${i}-sub`}
                        onSelect={setSelectedId}
                        previewMode={previewMode}
                        singleLine
                        tag="p"
                        className="text-xs uppercase tracking-wider text-[#D97200] font-bold"
                      />
                    </div>
                    <div className="mb-2">
                      <ToolkitText
                        id={`r-trad-c${i}-title`}
                        label="Title"
                        value={cardTitle}
                        onChange={(v) => updateField(`card_${i}_title`, v)}
                        align={block[`card_${i}_title_align`] || "left"}
                        onAlignChange={(a) => updateField(`card_${i}_title_align`, a)}
                        color={block[`card_${i}_title_color`] || "#1c1917"}
                        onColorChange={(col) => updateField(`card_${i}_title_color`, col)}
                        scale={block[`card_${i}_title_scale`] || 1}
                        onScaleChange={(s) => updateField(`card_${i}_title_scale`, s)}
                        position={block[`card_${i}_title_pos`] || null}
                        onPositionChange={(p) => updateField(`card_${i}_title_pos`, p)}
                        isSelected={!previewMode && selectedId === `r-trad-c${i}-title`}
                        onSelect={setSelectedId}
                        previewMode={previewMode}
                        singleLine
                        tag="h3"
                        className="text-xl font-serif font-bold text-stone-900"
                      />
                    </div>
                    <div>
                      <ToolkitText
                        id={`r-trad-c${i}-desc`}
                        label="Description"
                        value={cardDesc}
                        onChange={(v) => updateField(`card_${i}_desc`, v)}
                        align={block[`card_${i}_desc_align`] || "left"}
                        onAlignChange={(a) => updateField(`card_${i}_desc_align`, a)}
                        color={block[`card_${i}_desc_color`] || "#57534e"}
                        onColorChange={(col) => updateField(`card_${i}_desc_color`, col)}
                        scale={block[`card_${i}_desc_scale`] || 1}
                        onScaleChange={(s) => updateField(`card_${i}_desc_scale`, s)}
                        position={block[`card_${i}_desc_pos`] || null}
                        onPositionChange={(p) => updateField(`card_${i}_desc_pos`, p)}
                        isSelected={!previewMode && selectedId === `r-trad-c${i}-desc`}
                        onSelect={setSelectedId}
                        previewMode={previewMode}
                        singleLine={false}
                        tag="p"
                        className="text-stone-600 text-sm leading-relaxed"
                      />
                    </div>
                  </div>
                  <div className="mt-5 pt-4 border-t border-stone-100 flex items-center justify-between">
                    <span className="text-xs font-semibold text-emerald-700 flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-emerald-600 inline-block animate-ping" />
                      100% Pure Desi Ghee
                    </span>
                    <button
                      onClick={() => {
                        const el = document.getElementById("rameshwaram-menu-section");
                        if (el) el.scrollIntoView({ behavior: "smooth" });
                      }}
                      className="text-xs font-bold text-[#D97200] hover:text-[#B05500] flex items-center gap-1 group-hover:translate-x-1 transition-transform"
                    >
                      <span>Order Dish</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* 4 Core Commitments Banner */}
        <div className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-4 p-6 rounded-2xl bg-amber-50/70 border border-amber-200/60">
          {[
            { id: "com0", title: "Zero Palm Oil", desc: "Only 100% Pure Cow Ghee", icon: ShieldCheck },
            { id: "com1", title: "6:30 AM to 1:00 AM", desc: "Non-Stop Quick Service", icon: Clock },
            { id: "com2", title: "Stone-Ground Podis", desc: "Fresh daily spice roasts", icon: Sparkles },
            { id: "com3", title: "45,000+ Daily Guests", desc: "India's breakfast pride", icon: Heart },
          ].map((item, idx) => {
            const Icon = item.icon;
            const comTitle = block[`${item.id}_title`] ?? item.title;
            const comDesc = block[`${item.id}_desc`] ?? item.desc;

            return (
              <div key={idx} className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-[#D97200]/15 flex items-center justify-center text-[#D97200] shrink-0">
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <ToolkitText
                    id={`r-trad-${item.id}-title`}
                    label="Commitment Title"
                    value={comTitle}
                    onChange={(v) => updateField(`${item.id}_title`, v)}
                    align={block[`${item.id}_title_align`] || "left"}
                    onAlignChange={(a) => updateField(`${item.id}_title_align`, a)}
                    color={block[`${item.id}_title_color`] || "#1c1917"}
                    onColorChange={(c) => updateField(`${item.id}_title_color`, c)}
                    scale={block[`${item.id}_title_scale`] || 1}
                    onScaleChange={(s) => updateField(`${item.id}_title_scale`, s)}
                    position={block[`${item.id}_title_pos`] || null}
                    onPositionChange={(p) => updateField(`${item.id}_title_pos`, p)}
                    isSelected={!previewMode && selectedId === `r-trad-${item.id}-title`}
                    onSelect={setSelectedId}
                    previewMode={previewMode}
                    singleLine
                    tag="h4"
                    className="text-sm font-bold text-stone-900"
                  />
                  <ToolkitText
                    id={`r-trad-${item.id}-desc`}
                    label="Commitment Desc"
                    value={comDesc}
                    onChange={(v) => updateField(`${item.id}_desc`, v)}
                    align={block[`${item.id}_desc_align`] || "left"}
                    onAlignChange={(a) => updateField(`${item.id}_desc_align`, a)}
                    color={block[`${item.id}_desc_color`] || "#57534e"}
                    onColorChange={(c) => updateField(`${item.id}_desc_color`, c)}
                    scale={block[`${item.id}_desc_scale`] || 1}
                    onScaleChange={(s) => updateField(`${item.id}_desc_scale`, s)}
                    position={block[`${item.id}_desc_pos`] || null}
                    onPositionChange={(p) => updateField(`${item.id}_desc_pos`, p)}
                    isSelected={!previewMode && selectedId === `r-trad-${item.id}-desc`}
                    onSelect={setSelectedId}
                    previewMode={previewMode}
                    singleLine
                    tag="p"
                    className="text-xs text-stone-600"
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// 3. DR. APJ ABDUL KALAM TRIBUTE BLOCK
// ─────────────────────────────────────────────────────────────────────────────
export function RameshwaramKalamBlock({ block = {}, onUpdate, previewMode }) {
  const [selectedId, setSelectedId] = useState(null);

  const updateField = (field, value) => {
    if (!onUpdate) return;
    if (typeof onUpdate === "function") {
      onUpdate((prev) => ({ ...(prev || block), [field]: value }));
    }
  };

  const kalamName = block.kalam_name ?? "Dr. A.P.J. Abdul Kalam";
  const kalamSub = block.kalam_sub ?? "1931 – 2015 · The Missile Man of India";
  const kalamImgQuote = block.kalam_quote_img ?? "“Son of Rameshwaram, Pride of India”";
  const badgeText = block.badgeText ?? "Our Inspiration & Guiding Light";
  const title = block.title ?? "Rooted in Rameshwaram, Inspired by Dr. A.P.J. Abdul Kalam";
  const quote = block.quote ?? "“Dream is not that which you see while sleeping; it is something that does not let you sleep.”";
  const p1 = block.p1 ?? "Named with profound reverence after the sacred birthplace of India's beloved People's President, Dr. A.P.J. Abdul Kalam, The Rameshwaram Cafe was founded to honor his ideals of selfless service, relentless pursuit of excellence, and devotion to national pride.";
  const p2 = block.p2 ?? "Just as Dr. Kalam rose from the humble shores of Rameshwaram to inspire billions across the globe, our culinary journey is guided by uncompromising purity, honesty in every grain of rice, and a sacred commitment to welcoming every guest as divine.";

  return (
    <section
      id="rameshwaram-kalam-section"
      data-custom-color="true"
      data-no-white-override="true"
      onClick={(e) => {
        if (e.target === e.currentTarget) setSelectedId(null);
      }}
      className="py-20 md:py-28 bg-[#181512] text-[#FAF5EF] relative overflow-hidden"
    >
      {/* Background Decorative Pattern */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-[#D97200]/10 rounded-full filter blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-amber-500/5 rounded-full filter blur-3xl pointer-events-none" />

      <div className="max-w-6xl mx-auto px-6 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Dr. Kalam Portrait */}
          <div className="lg:col-span-5 flex justify-center">
            <div className="relative group max-w-sm w-full">
              <div className="absolute -inset-2 bg-gradient-to-r from-[#D97200] to-amber-500 rounded-3xl opacity-30 group-hover:opacity-60 blur-lg transition duration-700" />
              <div className="relative rounded-2xl overflow-hidden border border-amber-500/30 bg-[#121212] shadow-2xl">
                <ToolkitImage
                  src={block.drKalam || RAMESHWARAM_ASSETS.drKalam}
                  alt={kalamName}
                  label="Dr. A.P.J. Abdul Kalam Photo"
                  className="w-full h-auto object-cover object-top filter grayscale contrast-110 group-hover:grayscale-0 transition-all duration-700"
                  wrapperClassName="w-full h-full"
                  previewMode={previewMode}
                  onImageChange={(newImg) => updateField("drKalam", newImg)}
                />
                <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black via-black/80 to-transparent p-6 text-center flex flex-col items-center">
                  <ToolkitText
                    id="r-kalam-img-name"
                    label="Name"
                    value={kalamName}
                    onChange={(v) => updateField("kalam_name", v)}
                    align={block.kalam_name_align || "center"}
                    onAlignChange={(a) => updateField("kalam_name_align", a)}
                    color={block.kalam_name_color || "#fbbf24"}
                    onColorChange={(c) => updateField("kalam_name_color", c)}
                    scale={block.kalam_name_scale || 1}
                    onScaleChange={(s) => updateField("kalam_name_scale", s)}
                    position={block.kalam_name_pos || null}
                    onPositionChange={(p) => updateField("kalam_name_pos", p)}
                    isSelected={!previewMode && selectedId === "r-kalam-img-name"}
                    onSelect={setSelectedId}
                    previewMode={previewMode}
                    singleLine
                    tag="p"
                    className="text-amber-400 font-serif font-bold text-lg"
                  />
                  <ToolkitText
                    id="r-kalam-img-sub"
                    label="Subtitle"
                    value={kalamSub}
                    onChange={(v) => updateField("kalam_sub", v)}
                    align={block.kalam_sub_align || "center"}
                    onAlignChange={(a) => updateField("kalam_sub_align", a)}
                    color={block.kalam_sub_color || "#a8a29e"}
                    onColorChange={(c) => updateField("kalam_sub_color", c)}
                    scale={block.kalam_sub_scale || 1}
                    onScaleChange={(s) => updateField("kalam_sub_scale", s)}
                    position={block.kalam_sub_pos || null}
                    onPositionChange={(p) => updateField("kalam_sub_pos", p)}
                    isSelected={!previewMode && selectedId === "r-kalam-img-sub"}
                    onSelect={setSelectedId}
                    previewMode={previewMode}
                    singleLine
                    tag="p"
                    className="text-stone-400 text-xs tracking-wider uppercase mt-0.5"
                  />
                  <ToolkitText
                    id="r-kalam-img-quote"
                    label="Caption"
                    value={kalamImgQuote}
                    onChange={(v) => updateField("kalam_quote_img", v)}
                    align={block.kalam_quote_img_align || "center"}
                    onAlignChange={(a) => updateField("kalam_quote_img_align", a)}
                    color={block.kalam_quote_img_color || "#d6d3d1"}
                    onColorChange={(c) => updateField("kalam_quote_img_color", c)}
                    scale={block.kalam_quote_img_scale || 1}
                    onScaleChange={(s) => updateField("kalam_quote_img_scale", s)}
                    position={block.kalam_quote_img_pos || null}
                    onPositionChange={(p) => updateField("kalam_quote_img_pos", p)}
                    isSelected={!previewMode && selectedId === "r-kalam-img-quote"}
                    onSelect={setSelectedId}
                    previewMode={previewMode}
                    singleLine
                    tag="p"
                    className="text-stone-300 text-xs italic mt-1"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Tribute Story & Principles */}
          <div className="lg:col-span-7">
            <div className="mb-4">
              <ToolkitText
                id="r-kalam-badge"
                label="Badge"
                value={badgeText}
                onChange={(v) => updateField("badgeText", v)}
                align={block.badgeAlign || "left"}
                onAlignChange={(a) => updateField("badgeAlign", a)}
                color={block.badgeColor || "#fbbf24"}
                onColorChange={(c) => updateField("badgeColor", c)}
                scale={block.badgeScale || 1}
                onScaleChange={(s) => updateField("badgeScale", s)}
                position={block.badgePos || null}
                onPositionChange={(p) => updateField("badgePos", p)}
                isSelected={!previewMode && selectedId === "r-kalam-badge"}
                onSelect={setSelectedId}
                previewMode={previewMode}
                singleLine
                tag="span"
                className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-400 font-bold text-xs uppercase tracking-widest"
              />
            </div>

            <div className="mb-6">
              <ToolkitText
                id="r-kalam-title"
                label="Title"
                value={title}
                onChange={(v) => updateField("title", v)}
                align={block.titleAlign || "left"}
                onAlignChange={(a) => updateField("titleAlign", a)}
                color={block.titleColor || "#FAF5EF"}
                onColorChange={(c) => updateField("titleColor", c)}
                scale={block.titleScale || 1}
                onScaleChange={(s) => updateField("titleScale", s)}
                position={block.titlePos || null}
                onPositionChange={(p) => updateField("titlePos", p)}
                isSelected={!previewMode && selectedId === "r-kalam-title"}
                onSelect={setSelectedId}
                previewMode={previewMode}
                singleLine={false}
                tag="h2"
                className="text-3xl sm:text-4xl md:text-5xl font-serif font-extrabold text-[#FAF5EF] tracking-tight leading-tight"
              />
            </div>

            <div className="border-l-4 border-[#D97200] pl-6 my-6">
              <ToolkitText
                id="r-kalam-quote"
                label="Quote"
                value={quote}
                onChange={(v) => updateField("quote", v)}
                align={block.quoteAlign || "left"}
                onAlignChange={(a) => updateField("quoteAlign", a)}
                color={block.quoteColor || "#fde68a"}
                onColorChange={(c) => updateField("quoteColor", c)}
                scale={block.quoteScale || 1}
                onScaleChange={(s) => updateField("quoteScale", s)}
                position={block.quotePos || null}
                onPositionChange={(p) => updateField("quotePos", p)}
                isSelected={!previewMode && selectedId === "r-kalam-quote"}
                onSelect={setSelectedId}
                previewMode={previewMode}
                singleLine={false}
                tag="div"
                className="italic text-amber-200 text-lg sm:text-xl font-serif leading-relaxed"
              />
            </div>

            <div className="mb-6">
              <ToolkitText
                id="r-kalam-p1"
                label="Paragraph"
                value={p1}
                onChange={(v) => updateField("p1", v)}
                align={block.p1Align || "left"}
                onAlignChange={(a) => updateField("p1Align", a)}
                color={block.p1Color || "#d6d3d1"}
                onColorChange={(c) => updateField("p1Color", c)}
                scale={block.p1Scale || 1}
                onScaleChange={(s) => updateField("p1Scale", s)}
                position={block.p1Pos || null}
                onPositionChange={(p) => updateField("p1Pos", p)}
                isSelected={!previewMode && selectedId === "r-kalam-p1"}
                onSelect={setSelectedId}
                previewMode={previewMode}
                singleLine={false}
                tag="p"
                className="text-stone-300 text-sm sm:text-base leading-relaxed font-light"
              />
            </div>

            <div className="mb-8">
              <ToolkitText
                id="r-kalam-p2"
                label="Paragraph"
                value={p2}
                onChange={(v) => updateField("p2", v)}
                align={block.p2Align || "left"}
                onAlignChange={(a) => updateField("p2Align", a)}
                color={block.p2Color || "#a8a29e"}
                onColorChange={(c) => updateField("p2Color", c)}
                scale={block.p2Scale || 1}
                onScaleChange={(s) => updateField("p2Scale", s)}
                position={block.p2Pos || null}
                onPositionChange={(p) => updateField("p2Pos", p)}
                isSelected={!previewMode && selectedId === "r-kalam-p2"}
                onSelect={setSelectedId}
                previewMode={previewMode}
                singleLine={false}
                tag="p"
                className="text-stone-400 text-sm leading-relaxed font-light"
              />
            </div>

            {/* 3 Pillars */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {[
                { id: "pil0", title: "Uncompromising Purity", desc: "Strict satvik hygiene and 100% pure cow ghee with zero preservatives.", icon: ShieldCheck },
                { id: "pil1", title: "Atithi Devo Bhava", desc: "Treating every single visitor with warmth, reverence, and lightning-fast care.", icon: Heart },
                { id: "pil2", title: "Empowering Youth", desc: "Providing respectful livelihoods, training, and education support.", icon: Users },
              ].map((pil, idx) => {
                const Icon = pil.icon;
                const pilTitle = block[`${pil.id}_title`] ?? pil.title;
                const pilDesc = block[`${pil.id}_desc`] ?? pil.desc;

                return (
                  <div key={idx} className="p-4 rounded-xl bg-white/5 border border-white/10 hover:border-amber-500/40 transition-colors">
                    <div className="w-8 h-8 rounded-lg bg-[#D97200]/20 flex items-center justify-center text-amber-400 mb-2">
                      <Icon className="w-4 h-4" />
                    </div>
                    <ToolkitText
                      id={`r-kalam-${pil.id}-title`}
                      label="Pillar Title"
                      value={pilTitle}
                      onChange={(v) => updateField(`${pil.id}_title`, v)}
                      align={block[`${pil.id}_title_align`] || "left"}
                      onAlignChange={(a) => updateField(`${pil.id}_title_align`, a)}
                      color={block[`${pil.id}_title_color`] || "#ffffff"}
                      onColorChange={(c) => updateField(`${pil.id}_title_color`, c)}
                      scale={block[`${pil.id}_title_scale`] || 1}
                      onScaleChange={(s) => updateField(`${pil.id}_title_scale`, s)}
                      position={block[`${pil.id}_title_pos`] || null}
                      onPositionChange={(p) => updateField(`${pil.id}_title_pos`, p)}
                      isSelected={!previewMode && selectedId === `r-kalam-${pil.id}-title`}
                      onSelect={setSelectedId}
                      previewMode={previewMode}
                      singleLine
                      tag="h4"
                      className="text-sm font-bold text-white mb-1"
                    />
                    <ToolkitText
                      id={`r-kalam-${pil.id}-desc`}
                      label="Pillar Desc"
                      value={pilDesc}
                      onChange={(v) => updateField(`${pil.id}_desc`, v)}
                      align={block[`${pil.id}_desc_align`] || "left"}
                      onAlignChange={(a) => updateField(`${pil.id}_desc_align`, a)}
                      color={block[`${pil.id}_desc_color`] || "#a8a29e"}
                      onColorChange={(c) => updateField(`${pil.id}_desc_color`, c)}
                      scale={block[`${pil.id}_desc_scale`] || 1}
                      onScaleChange={(s) => updateField(`${pil.id}_desc_scale`, s)}
                      position={block[`${pil.id}_desc_pos`] || null}
                      onPositionChange={(p) => updateField(`${pil.id}_desc_pos`, p)}
                      isSelected={!previewMode && selectedId === `r-kalam-${pil.id}-desc`}
                      onSelect={setSelectedId}
                      previewMode={previewMode}
                      singleLine={false}
                      tag="p"
                      className="text-xs text-stone-400"
                    />
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// 4. PAMBAN BRIDGE LEGACY BLOCK
// ─────────────────────────────────────────────────────────────────────────────
export function RameshwaramBridgeBlock({ block = {}, onUpdate, previewMode }) {
  const [selectedId, setSelectedId] = useState(null);

  const updateField = (field, value) => {
    if (!onUpdate) return;
    if (typeof onUpdate === "function") {
      onUpdate((prev) => ({ ...(prev || block), [field]: value }));
    }
  };

  const badgeText = block.badgeText ?? "The Emblem of Connection";
  const title = block.title ?? "Bridging Heritage, Soul & Modern India";
  const p1 = block.p1 ?? "Just like the historic, century-old Pamban Bridge spans the deep sapphire waters of the Indian Ocean to connect the sacred pilgrimage island of Rameshwaram to mainland India, The Rameshwaram Cafe acts as an eternal bridge — carrying ancient South Indian culinary traditions straight to the heart of modern metropolitan life.";
  const p2 = block.p2 ?? "We believe food is sacred devotion. From sunrise till the clock strikes 1:00 AM, our open kitchens unite people across every background, language, and culture over a steaming hot plate of ghee-laden thatte idli and frothy filter coffee.";

  const bridgeImgSub = block.bridge_img_sub ?? "Historic Engineering Marvel";
  const bridgeImgTitle = block.bridge_img_title ?? "Pamban Sea Bridge, Rameshwaram";
  const bridgeImgDesc = block.bridge_img_desc ?? "Connecting sacred traditions across centuries to modern generations.";

  return (
    <section
      data-custom-color="true"
      data-no-white-override="true"
      onClick={(e) => {
        if (e.target === e.currentTarget) setSelectedId(null);
      }}
      className="py-20 md:py-28 bg-[#FAF5EF] text-[#131313] border-b border-amber-900/10 relative overflow-hidden"
    >
      <div className="max-w-6xl mx-auto px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6">
            <div className="mb-3">
              <ToolkitText
                id="r-bridge-badge"
                label="Badge"
                value={badgeText}
                onChange={(v) => updateField("badgeText", v)}
                align={block.badgeAlign || "left"}
                onAlignChange={(a) => updateField("badgeAlign", a)}
                color={block.badgeColor || "#D97200"}
                onColorChange={(c) => updateField("badgeColor", c)}
                scale={block.badgeScale || 1}
                onScaleChange={(s) => updateField("badgeScale", s)}
                position={block.badgePos || null}
                onPositionChange={(p) => updateField("badgePos", p)}
                isSelected={!previewMode && selectedId === "r-bridge-badge"}
                onSelect={setSelectedId}
                previewMode={previewMode}
                singleLine
                tag="span"
                className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#D97200]/10 text-[#D97200] font-bold text-xs uppercase tracking-widest"
              />
            </div>

            <div className="mb-5">
              <ToolkitText
                id="r-bridge-title"
                label="Title"
                value={title}
                onChange={(v) => updateField("title", v)}
                align={block.titleAlign || "left"}
                onAlignChange={(a) => updateField("titleAlign", a)}
                color={block.titleColor || "#1B1815"}
                onColorChange={(c) => updateField("titleColor", c)}
                scale={block.titleScale || 1}
                onScaleChange={(s) => updateField("titleScale", s)}
                position={block.titlePos || null}
                onPositionChange={(p) => updateField("titlePos", p)}
                isSelected={!previewMode && selectedId === "r-bridge-title"}
                onSelect={setSelectedId}
                previewMode={previewMode}
                singleLine={false}
                tag="h2"
                className="text-3xl sm:text-4xl md:text-5xl font-serif font-extrabold text-[#1B1815] tracking-tight leading-tight"
              />
            </div>

            <div className="mb-6">
              <ToolkitText
                id="r-bridge-p1"
                label="Paragraph"
                value={p1}
                onChange={(v) => updateField("p1", v)}
                align={block.p1Align || "left"}
                onAlignChange={(a) => updateField("p1Align", a)}
                color={block.p1Color || "#57534e"}
                onColorChange={(c) => updateField("p1Color", c)}
                scale={block.p1Scale || 1}
                onScaleChange={(s) => updateField("p1Scale", s)}
                position={block.p1Pos || null}
                onPositionChange={(p) => updateField("p1Pos", p)}
                isSelected={!previewMode && selectedId === "r-bridge-p1"}
                onSelect={setSelectedId}
                previewMode={previewMode}
                singleLine={false}
                tag="p"
                className="text-stone-600 text-base sm:text-lg leading-relaxed"
              />
            </div>

            <div className="mb-8">
              <ToolkitText
                id="r-bridge-p2"
                label="Paragraph"
                value={p2}
                onChange={(v) => updateField("p2", v)}
                align={block.p2Align || "left"}
                onAlignChange={(a) => updateField("p2Align", a)}
                color={block.p2Color || "#57534e"}
                onColorChange={(c) => updateField("p2Color", c)}
                scale={block.p2Scale || 1}
                onScaleChange={(s) => updateField("p2Scale", s)}
                position={block.p2Pos || null}
                onPositionChange={(p) => updateField("p2Pos", p)}
                isSelected={!previewMode && selectedId === "r-bridge-p2"}
                onSelect={setSelectedId}
                previewMode={previewMode}
                singleLine={false}
                tag="p"
                className="text-stone-600 text-sm sm:text-base leading-relaxed"
              />
            </div>

            {/* Metrics */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-6 pt-6 border-t border-amber-900/15">
              {[
                { id: "stat0", val: "45,000+", lbl: "Dishes Daily" },
                { id: "stat1", val: "100%", lbl: "Pure Desi Ghee" },
                { id: "stat2", val: "4.9 ★", lbl: "5M+ Happy Diners" },
              ].map((st, idx) => {
                const sVal = block[`${st.id}_val`] ?? st.val;
                const sLbl = block[`${st.id}_lbl`] ?? st.lbl;

                return (
                  <div key={idx}>
                    <ToolkitText
                      id={`r-bridge-${st.id}-val`}
                      label="Stat Value"
                      value={sVal}
                      onChange={(v) => updateField(`${st.id}_val`, v)}
                      align={block[`${st.id}_val_align`] || "left"}
                      onAlignChange={(a) => updateField(`${st.id}_val_align`, a)}
                      color={block[`${st.id}_val_color`] || "#D97200"}
                      onColorChange={(c) => updateField(`${st.id}_val_color`, c)}
                      scale={block[`${st.id}_val_scale`] || 1}
                      onScaleChange={(s) => updateField(`${st.id}_val_scale`, s)}
                      position={block[`${st.id}_val_pos`] || null}
                      onPositionChange={(p) => updateField(`${st.id}_val_pos`, p)}
                      isSelected={!previewMode && selectedId === `r-bridge-${st.id}-val`}
                      onSelect={setSelectedId}
                      previewMode={previewMode}
                      singleLine
                      tag="p"
                      className="text-3xl sm:text-4xl font-extrabold font-serif text-[#D97200]"
                    />
                    <ToolkitText
                      id={`r-bridge-${st.id}-lbl`}
                      label="Stat Label"
                      value={sLbl}
                      onChange={(v) => updateField(`${st.id}_lbl`, v)}
                      align={block[`${st.id}_lbl_align`] || "left"}
                      onAlignChange={(a) => updateField(`${st.id}_lbl_align`, a)}
                      color={block[`${st.id}_lbl_color`] || "#57534e"}
                      onColorChange={(c) => updateField(`${st.id}_lbl_color`, c)}
                      scale={block[`${st.id}_lbl_scale`] || 1}
                      onScaleChange={(s) => updateField(`${st.id}_lbl_scale`, s)}
                      position={block[`${st.id}_lbl_pos`] || null}
                      onPositionChange={(p) => updateField(`${st.id}_lbl_pos`, p)}
                      isSelected={!previewMode && selectedId === `r-bridge-${st.id}-lbl`}
                      onSelect={setSelectedId}
                      previewMode={previewMode}
                      singleLine
                      tag="p"
                      className="text-xs uppercase tracking-wider text-stone-600 font-semibold mt-1"
                    />
                  </div>
                );
              })}
            </div>
          </div>

          {/* Pamban Bridge Image Container */}
          <div className="lg:col-span-6">
            <div className="relative group rounded-3xl overflow-hidden shadow-2xl border-4 border-white bg-stone-900">
              <ToolkitImage
                src={block.pambanBridge || RAMESHWARAM_ASSETS.pambanBridge}
                alt="Historic Pamban Bridge, Rameshwaram"
                label="Historic Pamban Bridge Photo"
                className="w-full h-[380px] sm:h-[460px] object-cover object-center group-hover:scale-105 transition-transform duration-700 ease-out"
                wrapperClassName="w-full h-full"
                previewMode={previewMode}
                onImageChange={(newImg) => updateField("pambanBridge", newImg)}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent" />
              <div className="absolute bottom-6 left-6 right-6 text-white flex flex-col items-start">
                <ToolkitText
                  id="r-bridge-img-sub"
                  label="Subtitle"
                  value={bridgeImgSub}
                  onChange={(v) => updateField("bridge_img_sub", v)}
                  align={block.bridge_img_sub_align || "left"}
                  onAlignChange={(a) => updateField("bridge_img_sub_align", a)}
                  color={block.bridge_img_sub_color || "#fbbf24"}
                  onColorChange={(c) => updateField("bridge_img_sub_color", c)}
                  scale={block.bridge_img_sub_scale || 1}
                  onScaleChange={(s) => updateField("bridge_img_sub_scale", s)}
                  position={block.bridge_img_sub_pos || null}
                  onPositionChange={(p) => updateField("bridge_img_sub_pos", p)}
                  isSelected={!previewMode && selectedId === "r-bridge-img-sub"}
                  onSelect={setSelectedId}
                  previewMode={previewMode}
                  singleLine
                  tag="span"
                  className="text-amber-400 font-serif italic text-sm"
                />
                <ToolkitText
                  id="r-bridge-img-title"
                  label="Title"
                  value={bridgeImgTitle}
                  onChange={(v) => updateField("bridge_img_title", v)}
                  align={block.bridge_img_title_align || "left"}
                  onAlignChange={(a) => updateField("bridge_img_title_align", a)}
                  color={block.bridge_img_title_color || "#ffffff"}
                  onColorChange={(c) => updateField("bridge_img_title_color", c)}
                  scale={block.bridge_img_title_scale || 1}
                  onScaleChange={(s) => updateField("bridge_img_title_scale", s)}
                  position={block.bridge_img_title_pos || null}
                  onPositionChange={(p) => updateField("bridge_img_title_pos", p)}
                  isSelected={!previewMode && selectedId === "r-bridge-img-title"}
                  onSelect={setSelectedId}
                  previewMode={previewMode}
                  singleLine
                  tag="h3"
                  className="text-xl sm:text-2xl font-serif font-bold text-white mt-0.5"
                />
                <ToolkitText
                  id="r-bridge-img-desc"
                  label="Description"
                  value={bridgeImgDesc}
                  onChange={(v) => updateField("bridge_img_desc", v)}
                  align={block.bridge_img_desc_align || "left"}
                  onAlignChange={(a) => updateField("bridge_img_desc_align", a)}
                  color={block.bridge_img_desc_color || "#d6d3d1"}
                  onColorChange={(c) => updateField("bridge_img_desc_color", c)}
                  scale={block.bridge_img_desc_scale || 1}
                  onScaleChange={(s) => updateField("bridge_img_desc_scale", s)}
                  position={block.bridge_img_desc_pos || null}
                  onPositionChange={(p) => updateField("bridge_img_desc_pos", p)}
                  isSelected={!previewMode && selectedId === "r-bridge-img-desc"}
                  onSelect={setSelectedId}
                  previewMode={previewMode}
                  singleLine={false}
                  tag="p"
                  className="text-xs text-stone-300 mt-1"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// 5. FOUNDERS & VISIONARY LEADERSHIP BLOCK
// ─────────────────────────────────────────────────────────────────────────────
export function RameshwaramFoundersBlock({ block = {}, onUpdate, previewMode }) {
  const [selectedId, setSelectedId] = useState(null);

  const updateField = (field, value) => {
    if (!onUpdate) return;
    if (typeof onUpdate === "function") {
      onUpdate((prev) => ({ ...(prev || block), [field]: value }));
    }
  };

  const foundersNames = block.founders_names ?? "Divya Raghavendra Rao & Raghavendra Rao";
  const foundersRole = block.founders_role ?? "Founders & Managing Directors";
  const badgeText = block.badgeText ?? "Guided By Vision, Grounded In Tradition";
  const title = block.title ?? "The Visionaries Behind India's Breakfast Revolution";
  const p1 = block.p1 ?? "Founded by Raghavendra Rao (a seasoned hospitality maestro with 20+ years of traditional food engineering) and Divya Raghavendra Rao (an IIM Ahmedabad alumna and Chartered Accountant), The Rameshwaram Cafe was born from an unyielding desire to offer pure, temple-grade South Indian delicacies in a hyper-hygienic, rapid quick-service format.";
  const p2 = block.p2 ?? "Starting from a modest counter in Indiranagar, Bengaluru, their relentless obsession with quality — stone-ground podis roasted fresh daily, uncompromised pure cow ghee, and standardized live cooking times under 90 seconds — triggered an unprecedented breakfast phenomenon with lines wrapping around blocks from dawn to midnight.";

  const acc0Title = block.acc0_title ?? "Forbes India & CNBC-TV18";
  const acc0Desc = block.acc0_desc ?? "Featured among India's most disruptive homegrown consumer movements.";
  const acc1Title = block.acc1_title ?? "Times Food & Nightlife Awards";
  const acc1Desc = block.acc1_desc ?? "Awarded 'Best Iconic South Indian QSR of the Year'.";

  return (
    <section
      data-custom-color="true"
      data-no-white-override="true"
      onClick={(e) => {
        if (e.target === e.currentTarget) setSelectedId(null);
      }}
      className="py-20 md:py-28 bg-[#121212] text-[#FAF5EF] relative overflow-hidden"
    >
      <div className="max-w-6xl mx-auto px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Founders Photo */}
          <div className="lg:col-span-5 order-2 lg:order-1">
            <div className="relative rounded-3xl overflow-hidden shadow-2xl border border-amber-500/30 group">
              <ToolkitImage
                src={block.founders || RAMESHWARAM_ASSETS.founders}
                alt={foundersNames}
                label="Founders Photo"
                className="w-full h-auto object-cover object-top group-hover:scale-105 transition-transform duration-700"
                wrapperClassName="w-full h-full"
                previewMode={previewMode}
                onImageChange={(newImg) => updateField("founders", newImg)}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent pointer-events-none" />
              <div className="absolute bottom-6 left-6 right-6 text-center flex flex-col items-center">
                <ToolkitText
                  id="r-founders-name"
                  label="Founders Names"
                  value={foundersNames}
                  onChange={(v) => updateField("founders_names", v)}
                  align={block.founders_names_align || "center"}
                  onAlignChange={(a) => updateField("founders_names_align", a)}
                  color={block.founders_names_color || "#fbbf24"}
                  onColorChange={(c) => updateField("founders_names_color", c)}
                  scale={block.founders_names_scale || 1}
                  onScaleChange={(s) => updateField("founders_names_scale", s)}
                  position={block.founders_names_pos || null}
                  onPositionChange={(p) => updateField("founders_names_pos", p)}
                  isSelected={!previewMode && selectedId === "r-founders-name"}
                  onSelect={setSelectedId}
                  previewMode={previewMode}
                  singleLine
                  tag="p"
                  className="text-amber-400 font-serif font-bold text-lg"
                />
                <ToolkitText
                  id="r-founders-role"
                  label="Role"
                  value={foundersRole}
                  onChange={(v) => updateField("founders_role", v)}
                  align={block.founders_role_align || "center"}
                  onAlignChange={(a) => updateField("founders_role_align", a)}
                  color={block.founders_role_color || "#d6d3d1"}
                  onColorChange={(c) => updateField("founders_role_color", c)}
                  scale={block.founders_role_scale || 1}
                  onScaleChange={(s) => updateField("founders_role_scale", s)}
                  position={block.founders_role_pos || null}
                  onPositionChange={(p) => updateField("founders_role_pos", p)}
                  isSelected={!previewMode && selectedId === "r-founders-role"}
                  onSelect={setSelectedId}
                  previewMode={previewMode}
                  singleLine
                  tag="p"
                  className="text-stone-300 text-xs tracking-wider uppercase mt-0.5"
                />
              </div>
            </div>
          </div>

          {/* Founders Story */}
          <div className="lg:col-span-7 order-1 lg:order-2">
            <div className="mb-3">
              <ToolkitText
                id="r-founders-badge"
                label="Badge"
                value={badgeText}
                onChange={(v) => updateField("badgeText", v)}
                align={block.badgeAlign || "left"}
                onAlignChange={(a) => updateField("badgeAlign", a)}
                color={block.badgeColor || "#fbbf24"}
                onColorChange={(c) => updateField("badgeColor", c)}
                scale={block.badgeScale || 1}
                onScaleChange={(s) => updateField("badgeScale", s)}
                position={block.badgePos || null}
                onPositionChange={(p) => updateField("badgePos", p)}
                isSelected={!previewMode && selectedId === "r-founders-badge"}
                onSelect={setSelectedId}
                previewMode={previewMode}
                singleLine
                tag="span"
                className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-400 font-bold text-xs uppercase tracking-widest"
              />
            </div>

            <div className="mb-6">
              <ToolkitText
                id="r-founders-title"
                label="Title"
                value={title}
                onChange={(v) => updateField("title", v)}
                align={block.titleAlign || "left"}
                onAlignChange={(a) => updateField("titleAlign", a)}
                color={block.titleColor || "#FAF5EF"}
                onColorChange={(c) => updateField("titleColor", c)}
                scale={block.titleScale || 1}
                onScaleChange={(s) => updateField("titleScale", s)}
                position={block.titlePos || null}
                onPositionChange={(p) => updateField("titlePos", p)}
                isSelected={!previewMode && selectedId === "r-founders-title"}
                onSelect={setSelectedId}
                previewMode={previewMode}
                singleLine={false}
                tag="h2"
                className="text-3xl sm:text-4xl md:text-5xl font-serif font-extrabold text-[#FAF5EF] tracking-tight leading-tight"
              />
            </div>

            <div className="mb-6">
              <ToolkitText
                id="r-founders-p1"
                label="Paragraph"
                value={p1}
                onChange={(v) => updateField("p1", v)}
                align={block.p1Align || "left"}
                onAlignChange={(a) => updateField("p1Align", a)}
                color={block.p1Color || "#d6d3d1"}
                onColorChange={(c) => updateField("p1Color", c)}
                scale={block.p1Scale || 1}
                onScaleChange={(s) => updateField("p1Scale", s)}
                position={block.p1Pos || null}
                onPositionChange={(p) => updateField("p1Pos", p)}
                isSelected={!previewMode && selectedId === "r-founders-p1"}
                onSelect={setSelectedId}
                previewMode={previewMode}
                singleLine={false}
                tag="p"
                className="text-stone-300 text-base leading-relaxed font-light"
              />
            </div>

            <div className="mb-8">
              <ToolkitText
                id="r-founders-p2"
                label="Paragraph"
                value={p2}
                onChange={(v) => updateField("p2", v)}
                align={block.p2Align || "left"}
                onAlignChange={(a) => updateField("p2Align", a)}
                color={block.p2Color || "#a8a29e"}
                onColorChange={(c) => updateField("p2Color", c)}
                scale={block.p2Scale || 1}
                onScaleChange={(s) => updateField("p2Scale", s)}
                position={block.p2Pos || null}
                onPositionChange={(p) => updateField("p2Pos", p)}
                isSelected={!previewMode && selectedId === "r-founders-p2"}
                onSelect={setSelectedId}
                previewMode={previewMode}
                singleLine={false}
                tag="p"
                className="text-stone-400 text-sm leading-relaxed font-light"
              />
            </div>

            {/* Accolade Badges */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-4 rounded-xl bg-white/5 border border-white/10 flex items-start gap-3">
                <Award className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                <div>
                  <ToolkitText
                    id="r-founders-acc0-title"
                    label="Accolade Title"
                    value={acc0Title}
                    onChange={(v) => updateField("acc0_title", v)}
                    align={block.acc0_title_align || "left"}
                    onAlignChange={(a) => updateField("acc0_title_align", a)}
                    color={block.acc0_title_color || "#ffffff"}
                    onColorChange={(c) => updateField("acc0_title_color", c)}
                    scale={block.acc0_title_scale || 1}
                    onScaleChange={(s) => updateField("acc0_title_scale", s)}
                    position={block.acc0_title_pos || null}
                    onPositionChange={(p) => updateField("acc0_title_pos", p)}
                    isSelected={!previewMode && selectedId === "r-founders-acc0-title"}
                    onSelect={setSelectedId}
                    previewMode={previewMode}
                    singleLine
                    tag="h4"
                    className="text-sm font-bold text-white"
                  />
                  <ToolkitText
                    id="r-founders-acc0-desc"
                    label="Accolade Desc"
                    value={acc0Desc}
                    onChange={(v) => updateField("acc0_desc", v)}
                    align={block.acc0_desc_align || "left"}
                    onAlignChange={(a) => updateField("acc0_desc_align", a)}
                    color={block.acc0_desc_color || "#a8a29e"}
                    onColorChange={(c) => updateField("acc0_desc_color", c)}
                    scale={block.acc0_desc_scale || 1}
                    onScaleChange={(s) => updateField("acc0_desc_scale", s)}
                    position={block.acc0_desc_pos || null}
                    onPositionChange={(p) => updateField("acc0_desc_pos", p)}
                    isSelected={!previewMode && selectedId === "r-founders-acc0-desc"}
                    onSelect={setSelectedId}
                    previewMode={previewMode}
                    singleLine={false}
                    tag="p"
                    className="text-xs text-stone-400 mt-0.5"
                  />
                </div>
              </div>
              <div className="p-4 rounded-xl bg-white/5 border border-white/10 flex items-start gap-3">
                <Star className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                <div>
                  <ToolkitText
                    id="r-founders-acc1-title"
                    label="Accolade Title"
                    value={acc1Title}
                    onChange={(v) => updateField("acc1_title", v)}
                    align={block.acc1_title_align || "left"}
                    onAlignChange={(a) => updateField("acc1_title_align", a)}
                    color={block.acc1_title_color || "#ffffff"}
                    onColorChange={(c) => updateField("acc1_title_color", c)}
                    scale={block.acc1_title_scale || 1}
                    onScaleChange={(s) => updateField("acc1_title_scale", s)}
                    position={block.acc1_title_pos || null}
                    onPositionChange={(p) => updateField("acc1_title_pos", p)}
                    isSelected={!previewMode && selectedId === "r-founders-acc1-title"}
                    onSelect={setSelectedId}
                    previewMode={previewMode}
                    singleLine
                    tag="h4"
                    className="text-sm font-bold text-white"
                  />
                  <ToolkitText
                    id="r-founders-acc1-desc"
                    label="Accolade Desc"
                    value={acc1Desc}
                    onChange={(v) => updateField("acc1_desc", v)}
                    align={block.acc1_desc_align || "left"}
                    onAlignChange={(a) => updateField("acc1_desc_align", a)}
                    color={block.acc1_desc_color || "#a8a29e"}
                    onColorChange={(c) => updateField("acc1_desc_color", c)}
                    scale={block.acc1_desc_scale || 1}
                    onScaleChange={(s) => updateField("acc1_desc_scale", s)}
                    position={block.acc1_desc_pos || null}
                    onPositionChange={(p) => updateField("acc1_desc_pos", p)}
                    isSelected={!previewMode && selectedId === "r-founders-acc1-desc"}
                    onSelect={setSelectedId}
                    previewMode={previewMode}
                    singleLine={false}
                    tag="p"
                    className="text-xs text-stone-400 mt-0.5"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// 6. INTERACTIVE MENU BOARD: Uniform 4:3 Image Sizes, Add to Cart & Filters
// ─────────────────────────────────────────────────────────────────────────────
export function RameshwaramMenuBoardBlock({ block = {}, onUpdate, previewMode, siteId = "rameshwaram-cafe" }) {
  const [selectedId, setSelectedId] = useState(null);
  const [activeCategory, setActiveCategory] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [cartQuantities, setCartQuantities] = useState({});
  const [recentlyAdded, setRecentlyAdded] = useState(null);

  const updateField = (field, value) => {
    if (!onUpdate) return;
    if (typeof onUpdate === "function") {
      onUpdate((prev) => ({ ...(prev || block), [field]: value }));
    }
  };

  const categories = [
    { id: "all", label: "All Delicacies", icon: UtensilsCrossed },
    { id: "dosa", label: "Crispy Dosas", icon: Flame },
    { id: "idli-vada", label: "Ghee Idlis & Vadas", icon: Sparkles },
    { id: "tiffin", label: "Karnataka Tiffin", icon: Utensils },
    { id: "beverages", label: "Kaapi & Drinks", icon: Coffee }
  ];

  // Subscribe to live cart changes
  useEffect(() => {
    const updateLocalCart = () => {
      const items = getCartItems(siteId);
      const qtyMap = {};
      items.forEach((it) => {
        qtyMap[it.id] = it.qty;
      });
      setCartQuantities(qtyMap);
    };

    updateLocalCart();
    return subscribeCart(siteId, () => updateLocalCart());
  }, [siteId]);

  const allItems = block.items || RAMESHWARAM_MENU_ITEMS;

  const updateItemField = (itemId, field, value) => {
    if (!onUpdate) return;
    const curItems = block.items || RAMESHWARAM_MENU_ITEMS;
    const nextItems = curItems.map((it) => (it.id === itemId ? { ...it, [field]: value } : it));
    onUpdate((prev) => ({ ...(prev || block), items: nextItems }));
  };

  const removeItem = (itemId) => {
    if (!onUpdate) return;
    const curItems = block.items || RAMESHWARAM_MENU_ITEMS;
    const nextItems = curItems.filter((it) => it.id !== itemId);
    onUpdate((prev) => ({ ...(prev || block), items: nextItems }));
  };

  const addItem = () => {
    if (!onUpdate) return;
    const curItems = block.items || RAMESHWARAM_MENU_ITEMS;
    const newId = `rc-item-${Date.now()}`;
    const newItem = {
      id: newId,
      name: "New South Indian Specialty",
      kannadaName: "ಹೊಸ ತಿನಿಸು",
      desc: "Freshly prepared with pure ghee, served hot with freshly ground chutneys and sambar.",
      price: 120,
      image: "https://images.unsplash.com/photo-1668236543090-82eba5ee5976?auto=format&fit=crop&w=600&q=80",
      category: activeCategory === "all" ? "dosa" : activeCategory,
      badge: "Chef Special",
      calories: "280 kcal"
    };
    onUpdate((prev) => ({ ...(prev || block), items: [...curItems, newItem] }));
  };

  const filteredItems = useMemo(() => {
    return allItems.filter((item) => {
      const matchesCat = activeCategory === "all" || item.category === activeCategory;
      const matchesSearch =
        (item.name || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
        (item.desc || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
        (item.kannadaName || "").toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCat && matchesSearch;
    });
  }, [allItems, activeCategory, searchQuery]);

  const handleAddToCart = (item) => {
    addToCart(siteId, item);
    setRecentlyAdded(item.id);
    setTimeout(() => setRecentlyAdded(null), 1500);
  };

  const handleUpdateQty = (itemId, delta) => {
    updateCartQty(siteId, itemId, delta);
  };

  const openCartDrawer = () => {
    if (typeof window !== "undefined") {
      window.dispatchEvent(
        new CustomEvent("open_site_cart_drawer", { detail: { siteId } })
      );
    }
  };

  const totalCartCount = useMemo(() => {
    return Object.values(cartQuantities).reduce((a, b) => a + b, 0);
  }, [cartQuantities]);

  const badgeText = block.badgeText ?? "Taste Of South Indian Soul";
  const title = block.title ?? "Our Legendary Menu";
  const description = block.description ?? "Prepared fresh to order with unadulterated pure cow ghee, stone-ground podis, and centuries-old culinary devotion.";

  return (
    <section
      id="rameshwaram-menu-section"
      data-custom-color="true"
      data-no-white-override="true"
      onClick={(e) => {
        if (e.target === e.currentTarget) setSelectedId(null);
      }}
      className="py-20 md:py-28 bg-[#FAF5EF] text-[#131313] border-b border-amber-900/10 scroll-mt-20"
    >
      <div className="max-w-6xl mx-auto px-6">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-12 flex flex-col items-center">
          <div className="mb-3 flex justify-center">
            <ToolkitText
              id="r-menu-badge"
              label="Badge"
              value={badgeText}
              onChange={(v) => updateField("badgeText", v)}
              align={block.badgeAlign || "center"}
              onAlignChange={(a) => updateField("badgeAlign", a)}
              color={block.badgeColor || "#D97200"}
              onColorChange={(c) => updateField("badgeColor", c)}
              scale={block.badgeScale || 1}
              onScaleChange={(s) => updateField("badgeScale", s)}
              position={block.badgePos || null}
              onPositionChange={(p) => updateField("badgePos", p)}
              isSelected={!previewMode && selectedId === "r-menu-badge"}
              onSelect={setSelectedId}
              previewMode={previewMode}
              singleLine
              tag="span"
              className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#D97200]/10 text-[#D97200] font-bold text-xs uppercase tracking-widest"
            />
          </div>
          <div className="mb-4 w-full flex justify-center">
            <ToolkitText
              id="r-menu-title"
              label="Title"
              value={title}
              onChange={(v) => updateField("title", v)}
              align={block.titleAlign || "center"}
              onAlignChange={(a) => updateField("titleAlign", a)}
              color={block.titleColor || "#1B1815"}
              onColorChange={(c) => updateField("titleColor", c)}
              scale={block.titleScale || 1}
              onScaleChange={(s) => updateField("titleScale", s)}
              position={block.titlePos || null}
              onPositionChange={(p) => updateField("titlePos", p)}
              isSelected={!previewMode && selectedId === "r-menu-title"}
              onSelect={setSelectedId}
              previewMode={previewMode}
              singleLine
              tag="h2"
              className="text-3xl sm:text-4xl md:text-5xl font-serif font-extrabold text-[#1B1815] tracking-tight"
            />
          </div>
          <div className="w-full flex justify-center">
            <ToolkitText
              id="r-menu-desc"
              label="Description"
              value={description}
              onChange={(v) => updateField("description", v)}
              align={block.descriptionAlign || "center"}
              onAlignChange={(a) => updateField("descriptionAlign", a)}
              color={block.descriptionColor || "#57534e"}
              onColorChange={(c) => updateField("descriptionColor", c)}
              scale={block.descriptionScale || 1}
              onScaleChange={(s) => updateField("descriptionScale", s)}
              position={block.descriptionPos || null}
              onPositionChange={(p) => updateField("descriptionPos", p)}
              isSelected={!previewMode && selectedId === "r-menu-desc"}
              onSelect={setSelectedId}
              previewMode={previewMode}
              singleLine={false}
              tag="p"
              className="text-stone-600 text-base sm:text-lg leading-relaxed"
            />
          </div>
        </div>

        {/* Filter and Search Bar */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-4 mb-10">
          {/* Category Tabs */}
          <div className="flex items-center gap-2 overflow-x-auto w-full md:w-auto pb-2 md:pb-0 scrollbar-none">
            {categories.map((cat) => {
              const Icon = cat.icon;
              const isActive = activeCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  onClick={() => setActiveCategory(cat.id)}
                  className={`px-4 py-2.5 rounded-full text-xs sm:text-sm font-semibold tracking-wide whitespace-nowrap transition-all flex items-center gap-2 ${
                    isActive
                      ? "bg-[#D97200] text-white shadow-md shadow-[#D97200]/30 scale-105"
                      : "bg-white text-stone-700 hover:bg-amber-50 hover:text-[#D97200] border border-stone-200"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{cat.label}</span>
                </button>
              );
            })}
          </div>

          {/* Search Box */}
          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search idli, dosa, kaapi..."
              className="w-full pl-10 pr-4 py-2.5 rounded-full bg-white border border-stone-200 text-stone-900 text-xs sm:text-sm placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-[#D97200]/40 focus:border-[#D97200]"
            />
          </div>
        </div>

        {/* Menu Items Grid: ALL IMAGES STRICTLY UNIFORM WITH aspect-[4/3] */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          {filteredItems.map((item) => {
            const currentQty = cartQuantities[item.id] || 0;
            const isJustAdded = recentlyAdded === item.id;

            return (
              <div
                key={item.id}
                className="bg-white rounded-2xl overflow-hidden shadow-[0_4px_20px_rgba(0,0,0,0.05)] hover:shadow-[0_12px_32px_rgba(217,114,0,0.15)] transition-all duration-300 border border-stone-200/80 flex flex-col group"
              >
                {/* STRICT UNIFORM 4:3 IMAGE WRAPPER WITH TOOLKIT IMAGE */}
                <div className="relative w-full aspect-[4/3] overflow-hidden bg-stone-100 group/dish-img">
                  <ToolkitImage
                    src={item.image || DEFAULT_DISH_FALLBACK}
                    alt={item.name}
                    label={`${item.name} Photo`}
                    className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500 ease-out"
                    wrapperClassName="w-full h-full"
                    previewMode={previewMode}
                    onImageChange={(newImg) => updateItemField(item.id, "image", newImg)}
                    onRemove={() => removeItem(item.id)}
                  />

                  {/* Veg Indicator Badge */}
                  <div className="absolute top-3 left-3 flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/95 backdrop-blur-sm border border-emerald-600 shadow-sm z-10">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-600 inline-block" />
                    <ToolkitText
                      id={`r-menu-${item.id}-veg`}
                      label="Veg Tag"
                      value={item.vegLabel || "100% Veg"}
                      onChange={(v) => updateItemField(item.id, "vegLabel", v)}
                      color={block[`r-menu-${item.id}-veg-color`] || "#065f46"}
                      onColorChange={(c) => updateField(`r-menu-${item.id}-veg-color`, c)}
                      isSelected={!previewMode && selectedId === `r-menu-${item.id}-veg`}
                      onSelect={setSelectedId}
                      previewMode={previewMode}
                      singleLine
                      tag="span"
                      className="text-[10px] font-bold text-emerald-800 uppercase tracking-wider"
                    />
                  </div>

                  {/* Badge */}
                  {item.badge && (
                    <div className="absolute top-3 right-3 z-10">
                      <ToolkitText
                        id={`r-menu-${item.id}-badge`}
                        label="Badge"
                        value={item.badge}
                        onChange={(v) => updateItemField(item.id, "badge", v)}
                        color={block[`r-menu-${item.id}-badge-color`] || "#ffffff"}
                        onColorChange={(c) => updateField(`r-menu-${item.id}-badge-color`, c)}
                        scale={block[`r-menu-${item.id}-badge-scale`] || 1}
                        onScaleChange={(s) => updateField(`r-menu-${item.id}-badge-scale`, s)}
                        isSelected={!previewMode && selectedId === `r-menu-${item.id}-badge`}
                        onSelect={setSelectedId}
                        previewMode={previewMode}
                        singleLine
                        tag="span"
                        className="px-2.5 py-1 rounded-full bg-[#D97200] text-white text-[10px] font-extrabold uppercase tracking-wider shadow-sm inline-block"
                      />
                    </div>
                  )}

                  {/* Pure Ghee Stamp */}
                  <div className="absolute bottom-2.5 left-3 px-2 py-0.5 rounded bg-black/60 backdrop-blur-sm text-amber-300 text-[10px] font-semibold flex items-center gap-1 z-10">
                    <Flame className="w-2.5 h-2.5 text-amber-400" />
                    <ToolkitText
                      id={`r-menu-${item.id}-ghee`}
                      label="Ghee Stamp"
                      value={item.gheeLabel || "Pure Cow Ghee"}
                      onChange={(v) => updateItemField(item.id, "gheeLabel", v)}
                      color={block[`r-menu-${item.id}-ghee-color`] || "#fcd34d"}
                      onColorChange={(c) => updateField(`r-menu-${item.id}-ghee-color`, c)}
                      isSelected={!previewMode && selectedId === `r-menu-${item.id}-ghee`}
                      onSelect={setSelectedId}
                      previewMode={previewMode}
                      singleLine
                      tag="span"
                    />
                  </div>
                </div>

                {/* Card Content with Fully Editable Text */}
                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between gap-2 mb-1">
                      <div className="flex-1 mr-2">
                        <ToolkitText
                          id={`r-menu-${item.id}-name`}
                          label="Dish Name"
                          value={item.name}
                          onChange={(v) => updateItemField(item.id, "name", v)}
                          color={block[`r-menu-${item.id}-name-color`] || "#1c1917"}
                          onColorChange={(c) => updateField(`r-menu-${item.id}-name-color`, c)}
                          scale={block[`r-menu-${item.id}-name-scale`] || 1}
                          onScaleChange={(s) => updateField(`r-menu-${item.id}-name-scale`, s)}
                          position={block[`r-menu-${item.id}-name-pos`] || null}
                          onPositionChange={(p) => updateField(`r-menu-${item.id}-name-pos`, p)}
                          isSelected={!previewMode && selectedId === `r-menu-${item.id}-name`}
                          onSelect={setSelectedId}
                          previewMode={previewMode}
                          singleLine
                          tag="h3"
                          className="text-base sm:text-lg font-serif font-bold text-stone-900 group-hover:text-[#D97200] transition-colors leading-snug"
                        />
                        {item.kannadaName && (
                          <ToolkitText
                            id={`r-menu-${item.id}-kannada`}
                            label="Kannada Title"
                            value={item.kannadaName}
                            onChange={(v) => updateItemField(item.id, "kannadaName", v)}
                            color={block[`r-menu-${item.id}-kannada-color`] || "#78716c"}
                            onColorChange={(c) => updateField(`r-menu-${item.id}-kannada-color`, c)}
                            scale={block[`r-menu-${item.id}-kannada-scale`] || 1}
                            onScaleChange={(s) => updateField(`r-menu-${item.id}-kannada-scale`, s)}
                            position={block[`r-menu-${item.id}-kannada-pos`] || null}
                            onPositionChange={(p) => updateField(`r-menu-${item.id}-kannada-pos`, p)}
                            isSelected={!previewMode && selectedId === `r-menu-${item.id}-kannada`}
                            onSelect={setSelectedId}
                            previewMode={previewMode}
                            singleLine
                            tag="p"
                            className="text-xs text-stone-500 font-medium mt-0.5"
                          />
                        )}
                      </div>
                      <ToolkitText
                        id={`r-menu-${item.id}-price`}
                        label="Price"
                        value={item.price}
                        onChange={(v) => updateItemField(item.id, "price", v)}
                        align="right"
                        color={block[`r-menu-${item.id}-price-color`] || "#D97200"}
                        onColorChange={(c) => updateField(`r-menu-${item.id}-price-color`, c)}
                        scale={block[`r-menu-${item.id}-price-scale`] || 1}
                        onScaleChange={(s) => updateField(`r-menu-${item.id}-price-scale`, s)}
                        position={block[`r-menu-${item.id}-price-pos`] || null}
                        onPositionChange={(p) => updateField(`r-menu-${item.id}-price-pos`, p)}
                        isSelected={!previewMode && selectedId === `r-menu-${item.id}-price`}
                        onSelect={setSelectedId}
                        previewMode={previewMode}
                        singleLine
                        tag="span"
                        className="text-base sm:text-lg font-extrabold text-[#D97200] whitespace-nowrap"
                      />
                    </div>

                    <ToolkitText
                      id={`r-menu-${item.id}-desc`}
                      label="Description"
                      value={item.desc}
                      onChange={(v) => updateItemField(item.id, "desc", v)}
                      color={block[`r-menu-${item.id}-desc-color`] || "#57534e"}
                      onColorChange={(c) => updateField(`r-menu-${item.id}-desc-color`, c)}
                      scale={block[`r-menu-${item.id}-desc-scale`] || 1}
                      onScaleChange={(s) => updateField(`r-menu-${item.id}-desc-scale`, s)}
                      position={block[`r-menu-${item.id}-desc-pos`] || null}
                      onPositionChange={(p) => updateField(`r-menu-${item.id}-desc-pos`, p)}
                      isSelected={!previewMode && selectedId === `r-menu-${item.id}-desc`}
                      onSelect={setSelectedId}
                      previewMode={previewMode}
                      singleLine={false}
                      tag="p"
                      className="text-stone-600 text-xs sm:text-sm leading-relaxed mt-2"
                    />

                    {/* Tags */}
                    {item.tags && (
                      <div className="flex flex-wrap gap-1.5 mt-3">
                        {item.tags.map((t, idx) => (
                          <span key={idx} className="text-[10px] font-medium px-2 py-0.5 rounded-md bg-stone-100 text-stone-600">
                            {t}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Add to Cart / Quantity Selector */}
                  <div className="mt-5 pt-4 border-t border-stone-100 flex items-center justify-between">
                    <ToolkitText
                      id={`r-menu-${item.id}-spice`}
                      label="Spice Level"
                      value={item.spiceLevel || "Mild"}
                      onChange={(v) => updateItemField(item.id, "spiceLevel", v)}
                      color={block[`r-menu-${item.id}-spice-color`] || "#78716c"}
                      onColorChange={(c) => updateField(`r-menu-${item.id}-spice-color`, c)}
                      isSelected={!previewMode && selectedId === `r-menu-${item.id}-spice`}
                      onSelect={setSelectedId}
                      previewMode={previewMode}
                      singleLine
                      tag="span"
                      className="text-xs text-stone-500 font-medium"
                    />

                    {currentQty > 0 ? (
                      <div className="flex items-center bg-amber-50 border border-amber-300 rounded-full px-2 py-1 shadow-sm">
                        <button
                          onClick={() => handleUpdateQty(item.id, -1)}
                          className="w-7 h-7 rounded-full bg-white hover:bg-amber-100 text-[#D97200] font-bold flex items-center justify-center transition-colors shadow-xs cursor-pointer"
                          title="Decrease Quantity"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="w-8 text-center text-sm font-extrabold text-stone-900">
                          {currentQty}
                        </span>
                        <button
                          onClick={() => handleUpdateQty(item.id, 1)}
                          className="w-7 h-7 rounded-full bg-[#D97200] hover:bg-[#B05500] text-white font-bold flex items-center justify-center transition-colors shadow-xs cursor-pointer"
                          title="Increase Quantity"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => handleAddToCart(item)}
                        className={`px-4 py-2 rounded-full font-bold text-xs uppercase tracking-wider transition-all flex items-center gap-1.5 shadow-sm cursor-pointer ${
                          isJustAdded
                            ? "bg-emerald-600 text-white"
                            : "bg-[#D97200] hover:bg-[#B05500] text-white hover:scale-105"
                        }`}
                      >
                        {isJustAdded ? (
                          <>
                            <Check className="w-3.5 h-3.5" />
                            <span>Added!</span>
                          </>
                        ) : (
                          <>
                            <ShoppingBag className="w-3.5 h-3.5" />
                            <span>Add To Cart</span>
                          </>
                        )}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
          {!previewMode && (
            <AddPictureCard
              onAdd={addItem}
              label="Add Menu Dish"
              previewMode={previewMode}
              className="h-full min-h-[380px]"
            />
          )}
        </div>

        {/* Floating Cart Shortcut Bar if Items Selected */}
        {totalCartCount > 0 && (
          <div className="sticky bottom-6 mt-12 z-30 flex justify-center">
            <div className="bg-[#181512] text-white px-6 py-3.5 rounded-full shadow-[0_15px_40px_rgba(0,0,0,0.4)] border border-amber-500/40 flex items-center gap-5 backdrop-blur-md animate-bounce-short">
              <div className="flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-[#D97200] text-white font-extrabold text-xs flex items-center justify-center">
                  {totalCartCount}
                </span>
                <span className="text-sm font-medium text-amber-200">
                  {totalCartCount === 1 ? "1 delicacy added" : `${totalCartCount} delicacies added`}
                </span>
              </div>
              <button
                onClick={openCartDrawer}
                className="px-5 py-2 rounded-full bg-gradient-to-r from-[#D97200] to-amber-500 hover:from-[#B05500] hover:to-[#D97200] text-stone-950 font-bold text-xs uppercase tracking-wider flex items-center gap-1.5 shadow-md"
              >
                <span>View Cart &amp; Order</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// 7. STORE LOCATOR & OUTLETS BLOCK (6:30 AM to 1:00 AM)
// ─────────────────────────────────────────────────────────────────────────────
export function RameshwaramOutletsBlock({ block = {}, onUpdate, previewMode }) {
  const [selectedId, setSelectedId] = useState(null);
  const [selectedCity, setSelectedCity] = useState("all");

  const updateField = (field, value) => {
    if (!onUpdate) return;
    if (typeof onUpdate === "function") {
      onUpdate((prev) => ({ ...(prev || block), [field]: value }));
    }
  };

  const allOutlets = block.outlets || RAMESHWARAM_OUTLETS;

  const updateOutletField = (outletId, field, value) => {
    if (!onUpdate) return;
    const curOutlets = block.outlets || RAMESHWARAM_OUTLETS;
    const nextOutlets = curOutlets.map((o) => (o.id === outletId ? { ...o, [field]: value } : o));
    onUpdate((prev) => ({ ...(prev || block), outlets: nextOutlets }));
  };

  const removeOutlet = (outletId) => {
    if (!onUpdate) return;
    const curOutlets = block.outlets || RAMESHWARAM_OUTLETS;
    const nextOutlets = curOutlets.filter((o) => o.id !== outletId);
    onUpdate((prev) => ({ ...(prev || block), outlets: nextOutlets }));
  };

  const addOutlet = () => {
    if (!onUpdate) return;
    const curOutlets = block.outlets || RAMESHWARAM_OUTLETS;
    const newId = `outlet-${Date.now()}`;
    const newOutlet = {
      id: newId,
      name: "Whitefield Flagship, Bengaluru",
      city: selectedCity === "all" ? "bengaluru" : selectedCity,
      timing: "6:30 AM - 1:00 AM (Open all 7 days)",
      address: "ITPL Main Road, Prestige Shantiniketan, Whitefield, Bengaluru - 560066",
      phone: "+91 80 4567 8900",
      image: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=800&q=75",
      status: "Open Now",
      rating: "4.9",
      reviews: "18,420 Google Reviews",
      features: ["Pure Cow Ghee", "Express Service Counter", "High-Tech Kitchen", "Ample Parking"],
      mapsUrl: "https://maps.google.com"
    };
    onUpdate((prev) => ({ ...(prev || block), outlets: [...curOutlets, newOutlet] }));
  };

  const filteredOutlets = useMemo(() => {
    if (selectedCity === "all") return allOutlets;
    return allOutlets.filter((o) => (o.city || "").toLowerCase() === selectedCity.toLowerCase());
  }, [allOutlets, selectedCity]);

  const badgeText = block.badgeText ?? "Visit Our Outlets";
  const title = block.title ?? "Continuous Service from 6:30 AM to 1:00 AM";
  const description = block.description ?? "Experience Bengaluru and Hyderabad's most loved breakfast destinations. Express token service with steaming hot ghee delicacies.";

  return (
    <section
      id="rameshwaram-outlets-section"
      data-custom-color="true"
      data-no-white-override="true"
      onClick={(e) => {
        if (e.target === e.currentTarget) setSelectedId(null);
      }}
      className="py-20 md:py-28 bg-white text-stone-900 border-b border-amber-900/10 scroll-mt-20 relative overflow-hidden"
    >
      <div className="max-w-6xl mx-auto px-6">
        <div className="text-center max-w-3xl mx-auto mb-14 flex flex-col items-center">
          <div className="mb-3 flex justify-center">
            <ToolkitText
              id="r-outlets-badge"
              label="Badge"
              value={badgeText}
              onChange={(v) => updateField("badgeText", v)}
              align={block.badgeAlign || "center"}
              onAlignChange={(a) => updateField("badgeAlign", a)}
              color={block.badgeColor || "#D97200"}
              onColorChange={(c) => updateField("badgeColor", c)}
              scale={block.badgeScale || 1}
              onScaleChange={(s) => updateField("badgeScale", s)}
              position={block.badgePos || null}
              onPositionChange={(p) => updateField("badgePos", p)}
              isSelected={!previewMode && selectedId === "r-outlets-badge"}
              onSelect={setSelectedId}
              previewMode={previewMode}
              singleLine
              tag="span"
              className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#D97200]/10 border border-[#D97200]/30 text-[#D97200] font-bold text-xs uppercase tracking-widest"
            />
          </div>
          <div className="mb-4 w-full flex justify-center">
            <ToolkitText
              id="r-outlets-title"
              label="Title"
              value={title}
              onChange={(v) => updateField("title", v)}
              align={block.titleAlign || "center"}
              onAlignChange={(a) => updateField("titleAlign", a)}
              color={block.titleColor || "#1B1815"}
              onColorChange={(c) => updateField("titleColor", c)}
              scale={block.titleScale || 1}
              onScaleChange={(s) => updateField("titleScale", s)}
              position={block.titlePos || null}
              onPositionChange={(p) => updateField("titlePos", p)}
              isSelected={!previewMode && selectedId === "r-outlets-title"}
              onSelect={setSelectedId}
              previewMode={previewMode}
              singleLine
              tag="h2"
              className="text-3xl sm:text-4xl md:text-5xl font-serif font-extrabold text-[#1B1815] tracking-tight"
            />
          </div>
          <div className="w-full flex justify-center">
            <ToolkitText
              id="r-outlets-desc"
              label="Description"
              value={description}
              onChange={(v) => updateField("description", v)}
              align={block.descriptionAlign || "center"}
              onAlignChange={(a) => updateField("descriptionAlign", a)}
              color={block.descriptionColor || "#57534e"}
              onColorChange={(c) => updateField("descriptionColor", c)}
              scale={block.descriptionScale || 1}
              onScaleChange={(s) => updateField("descriptionScale", s)}
              position={block.descriptionPos || null}
              onPositionChange={(p) => updateField("descriptionPos", p)}
              isSelected={!previewMode && selectedId === "r-outlets-desc"}
              onSelect={setSelectedId}
              previewMode={previewMode}
              singleLine={false}
              tag="p"
              className="text-stone-600 text-base sm:text-lg"
            />
          </div>

          {/* City Filter */}
          <div className="flex items-center justify-center gap-3 mt-8">
            <button
              onClick={() => setSelectedCity("all")}
              className={`px-5 py-2.5 rounded-full text-xs sm:text-sm font-bold tracking-wider uppercase transition-all cursor-pointer ${
                selectedCity === "all"
                  ? "bg-[#D97200] text-white shadow-md shadow-[#D97200]/30 scale-105"
                  : "bg-stone-100 hover:bg-amber-50 text-stone-700 hover:text-[#D97200] border border-stone-200"
              }`}
            >
              All Outlets
            </button>
            <button
              onClick={() => setSelectedCity("bengaluru")}
              className={`px-5 py-2.5 rounded-full text-xs sm:text-sm font-bold tracking-wider uppercase transition-all cursor-pointer ${
                selectedCity === "bengaluru"
                  ? "bg-[#D97200] text-white shadow-md shadow-[#D97200]/30 scale-105"
                  : "bg-stone-100 hover:bg-amber-50 text-stone-700 hover:text-[#D97200] border border-stone-200"
              }`}
            >
              Bengaluru
            </button>
            <button
              onClick={() => setSelectedCity("hyderabad")}
              className={`px-5 py-2.5 rounded-full text-xs sm:text-sm font-bold tracking-wider uppercase transition-all cursor-pointer ${
                selectedCity === "hyderabad"
                  ? "bg-[#D97200] text-white shadow-md shadow-[#D97200]/30 scale-105"
                  : "bg-stone-100 hover:bg-amber-50 text-stone-700 hover:text-[#D97200] border border-stone-200"
              }`}
            >
              Hyderabad
            </button>
          </div>
        </div>

        {/* Outlets Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredOutlets.map((outlet) => (
            <div
              key={outlet.id}
              className="rounded-2xl bg-white border border-stone-200 hover:border-[#D97200]/60 shadow-[0_4px_24px_rgba(0,0,0,0.06)] hover:shadow-[0_16px_36px_rgba(217,114,0,0.12)] transition-all duration-300 flex flex-col justify-between group hover:-translate-y-1 overflow-hidden"
            >
              {/* Outlet Photo with ToolkitImage */}
              <div className="relative w-full aspect-[16/9] overflow-hidden bg-stone-100 group/outlet-img">
                <ToolkitImage
                  src={outlet.image || DEFAULT_OUTLET_FALLBACK}
                  alt={outlet.name}
                  label={`${outlet.name} Photo`}
                  className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500 ease-out"
                  wrapperClassName="w-full h-full"
                  previewMode={previewMode}
                  onImageChange={(newImg) => updateOutletField(outlet.id, "image", newImg)}
                  onRemove={() => removeOutlet(outlet.id)}
                />
                {/* Status Badge */}
                <div className="absolute top-3 left-3 z-10">
                  <span className="text-[10px] font-extrabold uppercase px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-300 shadow-sm flex items-center gap-1 backdrop-blur-xs">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    <ToolkitText
                      id={`r-outlet-${outlet.id}-status`}
                      label="Status"
                      value={outlet.status}
                      onChange={(v) => updateOutletField(outlet.id, "status", v)}
                      color={block[`r-outlet-${outlet.id}-status-color`] || "#047857"}
                      onColorChange={(c) => updateField(`r-outlet-${outlet.id}-status-color`, c)}
                      isSelected={!previewMode && selectedId === `r-outlet-${outlet.id}-status`}
                      onSelect={setSelectedId}
                      previewMode={previewMode}
                      singleLine
                      tag="span"
                    />
                  </span>
                </div>

                {/* City Badge */}
                <div className="absolute top-3 right-3 z-10">
                  <ToolkitText
                    id={`r-outlet-${outlet.id}-city`}
                    label="City"
                    value={outlet.city}
                    onChange={(v) => updateOutletField(outlet.id, "city", v)}
                    color={block[`r-outlet-${outlet.id}-city-color`] || "#ffffff"}
                    onColorChange={(c) => updateField(`r-outlet-${outlet.id}-city-color`, c)}
                    isSelected={!previewMode && selectedId === `r-outlet-${outlet.id}-city`}
                    onSelect={setSelectedId}
                    previewMode={previewMode}
                    singleLine
                    tag="span"
                    className="px-2.5 py-1 rounded-full bg-[#D97200] text-white text-[10px] font-extrabold uppercase tracking-wider shadow-sm inline-block"
                  />
                </div>

                {/* Change Photo Overlay Button */}
                {!previewMode && (
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover/outlet-img:opacity-100 transition-opacity flex items-center justify-center gap-2 z-20">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        const url = window.prompt("Enter image link for " + outlet.name + ":", outlet.image || "");
                        if (url !== null && url.trim()) {
                          updateOutletField(outlet.id, "image", url.trim());
                        }
                      }}
                      className="px-3 py-1.5 rounded-full bg-[#D97200] hover:bg-[#b55e00] text-white text-xs font-bold flex items-center gap-1.5 shadow-lg transition-transform hover:scale-105 cursor-pointer"
                    >
                      <Camera className="w-3.5 h-3.5" />
                      <span>Change URL</span>
                    </button>
                    <label
                      onClick={(e) => e.stopPropagation()}
                      className="px-3 py-1.5 rounded-full bg-white/95 hover:bg-white text-stone-900 text-xs font-bold flex items-center gap-1.5 shadow-lg transition-transform hover:scale-105 cursor-pointer"
                    >
                      <Upload className="w-3.5 h-3.5 text-[#D97200]" />
                      <span>Upload</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            const reader = new FileReader();
                            reader.onload = (ev) => {
                              if (ev.target?.result) {
                                updateOutletField(outlet.id, "image", ev.target.result);
                              }
                            };
                            reader.readAsDataURL(file);
                          }
                        }}
                      />
                    </label>
                  </div>
                )}
              </div>

              {/* Details */}
              <div className="p-6 flex-1 flex flex-col justify-between">
                <div>
                  <ToolkitText
                    id={`r-outlet-${outlet.id}-name`}
                    label="Outlet Name"
                    value={outlet.name}
                    onChange={(v) => updateOutletField(outlet.id, "name", v)}
                    color={block[`r-outlet-${outlet.id}-name-color`] || "#1c1917"}
                    onColorChange={(c) => updateField(`r-outlet-${outlet.id}-name-color`, c)}
                    scale={block[`r-outlet-${outlet.id}-name-scale`] || 1}
                    onScaleChange={(s) => updateField(`r-outlet-${outlet.id}-name-scale`, s)}
                    position={block[`r-outlet-${outlet.id}-name-pos`] || null}
                    onPositionChange={(p) => updateField(`r-outlet-${outlet.id}-name-pos`, p)}
                    isSelected={!previewMode && selectedId === `r-outlet-${outlet.id}-name`}
                    onSelect={setSelectedId}
                    previewMode={previewMode}
                    singleLine
                    tag="h3"
                    className="text-xl font-serif font-bold text-stone-900 group-hover:text-[#D97200] transition-colors mb-1"
                  />

                  <ToolkitText
                    id={`r-outlet-${outlet.id}-area`}
                    label="Area"
                    value={outlet.area}
                    onChange={(v) => updateOutletField(outlet.id, "area", v)}
                    color={block[`r-outlet-${outlet.id}-area-color`] || "#D97200"}
                    onColorChange={(c) => updateField(`r-outlet-${outlet.id}-area-color`, c)}
                    scale={block[`r-outlet-${outlet.id}-area-scale`] || 1}
                    onScaleChange={(s) => updateField(`r-outlet-${outlet.id}-area-scale`, s)}
                    position={block[`r-outlet-${outlet.id}-area-pos`] || null}
                    onPositionChange={(p) => updateField(`r-outlet-${outlet.id}-area-pos`, p)}
                    isSelected={!previewMode && selectedId === `r-outlet-${outlet.id}-area`}
                    onSelect={setSelectedId}
                    previewMode={previewMode}
                    singleLine
                    tag="p"
                    className="text-xs text-[#D97200] font-semibold mb-3 tracking-wide"
                  />

                  <div className="flex items-start gap-2 mb-4">
                    <MapPin className="w-3.5 h-3.5 text-[#D97200] shrink-0 mt-0.5" />
                    <ToolkitText
                      id={`r-outlet-${outlet.id}-address`}
                      label="Address"
                      value={outlet.address}
                      onChange={(v) => updateOutletField(outlet.id, "address", v)}
                      color={block[`r-outlet-${outlet.id}-address-color`] || "#57534e"}
                      onColorChange={(c) => updateField(`r-outlet-${outlet.id}-address-color`, c)}
                      scale={block[`r-outlet-${outlet.id}-address-scale`] || 1}
                      onScaleChange={(s) => updateField(`r-outlet-${outlet.id}-address-scale`, s)}
                      position={block[`r-outlet-${outlet.id}-address-pos`] || null}
                      onPositionChange={(p) => updateField(`r-outlet-${outlet.id}-address-pos`, p)}
                      isSelected={!previewMode && selectedId === `r-outlet-${outlet.id}-address`}
                      onSelect={setSelectedId}
                      previewMode={previewMode}
                      singleLine={false}
                      tag="p"
                      className="text-stone-600 text-xs leading-relaxed"
                    />
                  </div>

                  <div className="space-y-2 text-xs text-stone-600 pt-3 border-t border-stone-100">
                    <div className="flex items-center gap-2">
                      <Clock className="w-3.5 h-3.5 text-[#D97200] shrink-0" />
                      <ToolkitText
                        id={`r-outlet-${outlet.id}-timings`}
                        label="Timings"
                        value={outlet.timings}
                        onChange={(v) => updateOutletField(outlet.id, "timings", v)}
                        color={block[`r-outlet-${outlet.id}-timings-color`] || "#44403c"}
                        onColorChange={(c) => updateField(`r-outlet-${outlet.id}-timings-color`, c)}
                        isSelected={!previewMode && selectedId === `r-outlet-${outlet.id}-timings`}
                        onSelect={setSelectedId}
                        previewMode={previewMode}
                        singleLine
                        tag="span"
                      />
                    </div>
                    <div className="flex items-center gap-2">
                      <Phone className="w-3.5 h-3.5 text-[#D97200] shrink-0" />
                      <ToolkitText
                        id={`r-outlet-${outlet.id}-phone`}
                        label="Phone"
                        value={outlet.phone}
                        onChange={(v) => updateOutletField(outlet.id, "phone", v)}
                        color={block[`r-outlet-${outlet.id}-phone-color`] || "#44403c"}
                        onColorChange={(c) => updateField(`r-outlet-${outlet.id}-phone-color`, c)}
                        isSelected={!previewMode && selectedId === `r-outlet-${outlet.id}-phone`}
                        onSelect={setSelectedId}
                        previewMode={previewMode}
                        singleLine
                        tag="span"
                      />
                    </div>
                  </div>

                  {/* Features */}
                  <div className="flex flex-wrap gap-1.5 mt-4">
                    {outlet.features.map((f, i) => (
                      <span key={i} className="text-[10px] px-2 py-0.5 rounded bg-stone-100 text-stone-700 border border-stone-200 font-medium">
                        {f}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-stone-100 flex items-center justify-between">
                  <ToolkitText
                    id={`r-outlet-${outlet.id}-rating`}
                    label="Rating"
                    value={outlet.rating}
                    onChange={(v) => updateOutletField(outlet.id, "rating", v)}
                    color={block[`r-outlet-${outlet.id}-rating-color`] || "#D97200"}
                    onColorChange={(c) => updateField(`r-outlet-${outlet.id}-rating-color`, c)}
                    isSelected={!previewMode && selectedId === `r-outlet-${outlet.id}-rating`}
                    onSelect={setSelectedId}
                    previewMode={previewMode}
                    singleLine
                    tag="span"
                    className="text-xs text-[#D97200] font-bold"
                  />
                  <a
                    href={outlet.mapUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="px-3.5 py-1.5 rounded-full bg-[#D97200]/10 hover:bg-[#D97200] text-[#D97200] hover:text-white border border-[#D97200]/30 text-xs font-bold transition-all flex items-center gap-1 shadow-xs cursor-pointer"
                  >
                    <span>Directions</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>
            </div>
          ))}
          {!previewMode && (
            <AddPictureCard
              onAdd={addOutlet}
              label="Add Outlet Location"
              previewMode={previewMode}
              className="h-full min-h-[380px]"
            />
          )}
        </div>
      </div>
    </section>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// 8. MEDIA RECOGNITION & ACCOLADES BLOCK
// ─────────────────────────────────────────────────────────────────────────────
export function RameshwaramAccoladesBlock({ block = {}, onUpdate, previewMode }) {
  const [selectedId, setSelectedId] = useState(null);

  const updateField = (field, value) => {
    if (!onUpdate) return;
    if (typeof onUpdate === "function") {
      onUpdate((prev) => ({ ...(prev || block), [field]: value }));
    }
  };

  const defaultAccolades = [
    {
      source: "Forbes India",
      quote: "The Rameshwaram Cafe has redefined Bengaluru's breakfast culture with standardization, hygiene, and viral ghee-laden recipes.",
      year: "Special Feature"
    },
    {
      source: "CNBC-TV18",
      quote: "A staggering 45,000+ meals served every single day — how two visionary entrepreneurs engineered India's fastest-growing QSR.",
      year: "Startup Stories"
    },
    {
      source: "Times Food & Nightlife",
      quote: "Best South Indian Iconic Destination — piping hot Podi Thatte Idlis and unmissable filter kaapi that Bangalore wakes up to.",
      year: "Gold Winner"
    }
  ];

  const badgeText = block.badgeText ?? "National Recognition";
  const title = block.title ?? "Loved by Millions, Celebrated by the Nation";

  return (
    <section
      id="rameshwaram-accolades-section"
      data-custom-color="true"
      data-no-white-override="true"
      onClick={(e) => {
        if (e.target === e.currentTarget) setSelectedId(null);
      }}
      className="py-20 md:py-24 bg-[#FAF5EF] text-[#131313] border-b border-amber-900/10"
    >
      <div className="max-w-6xl mx-auto px-6">
        <div className="text-center max-w-3xl mx-auto mb-14 flex flex-col items-center">
          <div className="mb-3 flex justify-center">
            <ToolkitText
              id="r-acco-badge"
              label="Badge"
              value={badgeText}
              onChange={(v) => updateField("badgeText", v)}
              align={block.badgeAlign || "center"}
              onAlignChange={(a) => updateField("badgeAlign", a)}
              color={block.badgeColor || "#D97200"}
              onColorChange={(c) => updateField("badgeColor", c)}
              scale={block.badgeScale || 1}
              onScaleChange={(s) => updateField("badgeScale", s)}
              position={block.badgePos || null}
              onPositionChange={(p) => updateField("badgePos", p)}
              isSelected={!previewMode && selectedId === "r-acco-badge"}
              onSelect={setSelectedId}
              previewMode={previewMode}
              singleLine
              tag="span"
              className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#D97200]/10 text-[#D97200] font-bold text-xs uppercase tracking-widest"
            />
          </div>
          <div className="w-full flex justify-center">
            <ToolkitText
              id="r-acco-title"
              label="Title"
              value={title}
              onChange={(v) => updateField("title", v)}
              align={block.titleAlign || "center"}
              onAlignChange={(a) => updateField("titleAlign", a)}
              color={block.titleColor || "#1B1815"}
              onColorChange={(c) => updateField("titleColor", c)}
              scale={block.titleScale || 1}
              onScaleChange={(s) => updateField("titleScale", s)}
              position={block.titlePos || null}
              onPositionChange={(p) => updateField("titlePos", p)}
              isSelected={!previewMode && selectedId === "r-acco-title"}
              onSelect={setSelectedId}
              previewMode={previewMode}
              singleLine
              tag="h2"
              className="text-3xl sm:text-4xl md:text-5xl font-serif font-extrabold text-[#1B1815]"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {defaultAccolades.map((acc, idx) => {
            const accSource = block[`acc_${idx}_src`] ?? acc.source;
            const accQuote = block[`acc_${idx}_quote`] ?? acc.quote;

            return (
              <div
                key={idx}
                className="p-8 rounded-2xl bg-white border border-stone-200/80 shadow-md hover:shadow-xl transition-all duration-300 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <ToolkitText
                      id={`r-acco-${idx}-src`}
                      label="Source"
                      value={accSource}
                      onChange={(v) => updateField(`acc_${idx}_src`, v)}
                      align="left"
                      color={block[`acc_${idx}_src_color`] || "#D97200"}
                      onColorChange={(c) => updateField(`acc_${idx}_src_color`, c)}
                      scale={block[`acc_${idx}_src_scale`] || 1}
                      onScaleChange={(s) => updateField(`acc_${idx}_src_scale`, s)}
                      position={block[`acc_${idx}_src_pos`] || null}
                      onPositionChange={(p) => updateField(`acc_${idx}_src_pos`, p)}
                      isSelected={!previewMode && selectedId === `r-acco-${idx}-src`}
                      onSelect={setSelectedId}
                      previewMode={previewMode}
                      singleLine
                      tag="span"
                      className="text-xs font-bold text-[#D97200] uppercase tracking-wider"
                    />
                    <span className="text-[10px] font-semibold text-stone-500 bg-stone-100 px-2 py-0.5 rounded">{acc.year}</span>
                  </div>
                  <div className="flex text-amber-500 mb-3">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-amber-500 text-amber-500" />
                    ))}
                  </div>
                  <ToolkitText
                    id={`r-acco-${idx}-quote`}
                    label="Quote"
                    value={accQuote}
                    onChange={(v) => updateField(`acc_${idx}_quote`, v)}
                    align="left"
                    color={block[`acc_${idx}_quote_color`] || "#44403c"}
                    onColorChange={(c) => updateField(`acc_${idx}_quote_color`, c)}
                    scale={block[`acc_${idx}_quote_scale`] || 1}
                    onScaleChange={(s) => updateField(`acc_${idx}_quote_scale`, s)}
                    position={block[`acc_${idx}_quote_pos`] || null}
                    onPositionChange={(p) => updateField(`acc_${idx}_quote_pos`, p)}
                    isSelected={!previewMode && selectedId === `r-acco-${idx}-quote`}
                    onSelect={setSelectedId}
                    previewMode={previewMode}
                    singleLine={false}
                    tag="p"
                    className="text-stone-700 text-sm italic leading-relaxed font-serif"
                  />
                </div>
                <div className="mt-6 pt-4 border-t border-stone-100 text-xs font-semibold text-stone-500">
                  Editorial Review
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// 9. OFFICIAL FOOTER BLOCK
// ─────────────────────────────────────────────────────────────────────────────
export function RameshwaramFooterBlock({ block = {}, onUpdate, previewMode }) {
  const [selectedId, setSelectedId] = useState(null);

  const updateField = (field, value) => {
    if (!onUpdate) return;
    if (typeof onUpdate === "function") {
      onUpdate((prev) => ({ ...(prev || block), [field]: value }));
    }
  };

  const tagline = block.tagline ?? "“A taste of south indian soul!”";
  const description = block.description ?? "Built on the ideals of Dr. A.P.J. Abdul Kalam, serving pure vegetarian South Indian delicacies with 100% pure cow ghee, stone-ground podis, and lightning-fast hospitality from 6:30 AM to 1:00 AM daily.";
  const dailyService = block.dailyService ?? "Daily Service: 6:30 AM – 1:00 AM Midnight (Non-Stop)";
  const copyright = block.copyright ?? `© ${new Date().getFullYear()} The Rameshwaram Cafe. All Rights Reserved. A Taste of South Indian Soul.`;

  return (
    <footer
      data-custom-color="true"
      data-no-white-override="true"
      onClick={(e) => {
        if (e.target === e.currentTarget) setSelectedId(null);
      }}
      className="bg-[#121212] text-[#FAF5EF] pt-16 pb-12 border-t border-amber-500/20"
    >
      <div className="max-w-6xl mx-auto px-6">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-white/10">
          {/* Brand Info */}
          <div className="md:col-span-4">
            <ToolkitImage
              src={block.footerLogo || block.logo || RAMESHWARAM_ASSETS.logo}
              alt="The Rameshwaram Cafe"
              label="Footer Logo"
              className="h-16 w-auto mb-4 filter brightness-110"
              previewMode={previewMode}
              onImageChange={(newImg) => updateField("footerLogo", newImg)}
            />
            <div className="mb-3">
              <ToolkitText
                id="r-foot-tagline"
                label="Tagline"
                value={tagline}
                onChange={(v) => updateField("tagline", v)}
                align={block.taglineAlign || "left"}
                onAlignChange={(a) => updateField("taglineAlign", a)}
                color={block.taglineColor || "#fbbf24"}
                onColorChange={(c) => updateField("taglineColor", c)}
                scale={block.taglineScale || 1}
                onScaleChange={(s) => updateField("taglineScale", s)}
                position={block.taglinePos || null}
                onPositionChange={(p) => updateField("taglinePos", p)}
                isSelected={!previewMode && selectedId === "r-foot-tagline"}
                onSelect={setSelectedId}
                previewMode={previewMode}
                singleLine
                tag="p"
                className="text-amber-400 font-serif italic text-base"
              />
            </div>
            <div className="mb-6">
              <ToolkitText
                id="r-foot-desc"
                label="Description"
                value={description}
                onChange={(v) => updateField("description", v)}
                align={block.descriptionAlign || "left"}
                onAlignChange={(a) => updateField("descriptionAlign", a)}
                color={block.descriptionColor || "#a8a29e"}
                onColorChange={(c) => updateField("descriptionColor", c)}
                scale={block.descriptionScale || 1}
                onScaleChange={(s) => updateField("descriptionScale", s)}
                position={block.descriptionPos || null}
                onPositionChange={(p) => updateField("descriptionPos", p)}
                isSelected={!previewMode && selectedId === "r-foot-desc"}
                onSelect={setSelectedId}
                previewMode={previewMode}
                singleLine={false}
                tag="p"
                className="text-stone-400 text-xs leading-relaxed font-light"
              />
            </div>
            <ToolkitText
              id="r-foot-timing"
              label="Timings"
              value={dailyService}
              onChange={(v) => updateField("dailyService", v)}
              align={block.dailyServiceAlign || "left"}
              onAlignChange={(a) => updateField("dailyServiceAlign", a)}
              color={block.dailyServiceColor || "#fde68a"}
              onColorChange={(c) => updateField("dailyServiceColor", c)}
              scale={block.dailyServiceScale || 1}
              onScaleChange={(s) => updateField("dailyServiceScale", s)}
              position={block.dailyServicePos || null}
              onPositionChange={(p) => updateField("dailyServicePos", p)}
              isSelected={!previewMode && selectedId === "r-foot-timing"}
              onSelect={setSelectedId}
              previewMode={previewMode}
              singleLine
              tag="div"
              className="text-xs text-amber-300/90 font-medium"
            />
          </div>

          {/* Quick Links */}
          <div className="md:col-span-2">
            <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-4 border-b border-amber-500/30 pb-2">
              Navigation
            </h4>
            <ul className="space-y-2 text-xs text-stone-400">
              <li>
                <a href="#welcome" className="hover:text-amber-400 transition-colors">Home</a>
              </li>
              <li>
                <a href="#about" className="hover:text-amber-400 transition-colors">Tradition on a Plate</a>
              </li>
              <li>
                <a href="#kalam" className="hover:text-amber-400 transition-colors">Kalam Legacy</a>
              </li>
              <li>
                <a href="#menu" className="hover:text-amber-400 transition-colors">Legendary Menu</a>
              </li>
              <li>
                <a href="#outlets" className="hover:text-amber-400 transition-colors">Our Outlets</a>
              </li>
            </ul>
          </div>

          {/* Signature Specials */}
          <div className="md:col-span-3">
            <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-4 border-b border-amber-500/30 pb-2">
              Signature Specials
            </h4>
            <ul className="space-y-2 text-xs text-stone-400">
              <li>• Ghee Pudi Thatte Idli</li>
              <li>• Ghee Pudi Masala Dosa</li>
              <li>• Open Butter Masala Dosa</li>
              <li>• 14 Mini Ghee Sambar Button Idli</li>
              <li>• Rameshwaram Degree Filter Kaapi</li>
              <li>• Shahi Ghee Ven Pongal</li>
            </ul>
          </div>

          {/* Connect & Socials */}
          <div className="md:col-span-3">
            <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-4 border-b border-amber-500/30 pb-2">
              Stay Connected
            </h4>
            <p className="text-xs text-stone-400 leading-relaxed mb-4">
              Follow our daily journey across Bengaluru &amp; Hyderabad. Share your ghee dosa moments with #TheRameshwaramCafe.
            </p>
            <div className="flex items-center gap-3">
              <a
                href="https://www.instagram.com/therameshwaramcafe/"
                target="_blank"
                rel="noreferrer"
                className="w-9 h-9 rounded-full bg-white/10 hover:bg-[#D97200] flex items-center justify-center text-white transition-colors"
                title="Instagram"
              >
                <Share2 className="w-4 h-4" />
              </a>
              <a
                href="https://therameshwaramcafe.org"
                target="_blank"
                rel="noreferrer"
                className="w-9 h-9 rounded-full bg-white/10 hover:bg-[#D97200] flex items-center justify-center text-white transition-colors"
                title="Official Website"
              >
                <Globe className="w-4 h-4" />
              </a>
              <a
                href="mailto:contact@therameshwaramcafe.org"
                className="w-9 h-9 rounded-full bg-white/10 hover:bg-[#D97200] flex items-center justify-center text-white transition-colors"
                title="Email Us"
              >
                <Send className="w-4 h-4" />
              </a>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-stone-500 gap-4">
          <ToolkitText
            id="r-foot-copy"
            label="Copyright"
            value={copyright}
            onChange={(v) => updateField("copyright", v)}
            align={block.copyrightAlign || "left"}
            onAlignChange={(a) => updateField("copyrightAlign", a)}
            color={block.copyrightColor || "#78716c"}
            onColorChange={(c) => updateField("copyrightColor", c)}
            scale={block.copyrightScale || 1}
            onScaleChange={(s) => updateField("copyrightScale", s)}
            position={block.copyrightPos || null}
            onPositionChange={(p) => updateField("copyrightPos", p)}
            isSelected={!previewMode && selectedId === "r-foot-copy"}
            onSelect={setSelectedId}
            previewMode={previewMode}
            singleLine
            tag="p"
            className="text-stone-500"
          />
          <p className="flex items-center gap-1.5 text-stone-400">
            <span>Crafted with pure ghee &amp; devotion</span>
            <Heart className="w-3.5 h-3.5 text-red-500 fill-red-500" />
            <span>in Bengaluru, India</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
