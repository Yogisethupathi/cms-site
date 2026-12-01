import React, { useState, useEffect, useRef, useMemo } from "react";
import {
  Utensils,
  MapPin,
  Clock,
  Phone,
  Star,
  ChevronLeft,
  ChevronRight,
  ShoppingBag,
  ExternalLink,
  Link2,
  Globe,
  Trash2,
  Plus,
  Minus,
  CheckCircle2,
  Menu as MenuIcon,
  X,
  Instagram,
  Facebook,
  Award,
  Sparkles,
  Heart,
  Share2,
  Calendar,
  Send,
  Check,
  Camera,
  Upload,
  Image as ImageIcon,
  MessageCircle,
  Coffee,
  Flame,
  ShieldCheck,
  Leaf,
  Smile
} from "lucide-react";
import {
  addToCart,
  updateCartQty,
  getCartItems,
  subscribeCart
} from "../utils/cartStore.js";
import ToolkitImage, { AddPictureCard } from "./ToolkitImage.jsx";
import ToolkitText from "./ToolkitText.jsx";

/* ─────────────────────────────────────────────────────────────────────────────
   GEETHAM VEG BRAND CONSTANTS & OFFICIAL ASSETS
   From https://www.geethamveg.com
───────────────────────────────────────────────────────────────────────────── */
export const GEETHAM_COLORS = {
  green: "#2d7738",
  greenDark: "#1a4722",
  greenLight: "#3d964b",
  orange: "#e0561b",
  orangeLight: "#f46a2f",
  cream: "#fffdfa",
  creamDark: "#f7f3ec",
  navy: "#0b1320",
  textGray: "#585858",
  borderGray: "#e5e7eb"
};

export const GEETHAM_ASSETS = {
  logo: "https://www.geethamveg.com/images/logo.png",
  banners: [
    "https://images.unsplash.com/photo-1610192244261-3f33de3f55e4?auto=format&fit=crop&w=1920&q=80",
    "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=1920&q=80",
    "https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?auto=format&fit=crop&w=1920&q=80",
    "https://www.geethamveg.com/images/banner/4.jpg"
  ],
  icons: {
    variety: "https://www.geethamveg.com/images/icons/icon1.png",
    hygienic: "https://www.geethamveg.com/images/icons/icon2.png",
    fresh: "https://www.geethamveg.com/images/icons/icon3.png",
    experience: "https://www.geethamveg.com/images/icons/icon4.png",
    flavours: "https://www.geethamveg.com/images/icons/icon5.png"
  },
  specials: {
    paneerTikka: "https://www.geethamveg.com/images/menu/cheese_panneer_tikka.png",
    dragonRoll: "https://www.geethamveg.com/images/menu/dragan_roll.png",
    falooda: "https://www.geethamveg.com/images/menu/fallooda.png",
    mysoreMasala: "https://www.geethamveg.com/images/menu/mysore_masala.png",
    pineappleKesari: "https://www.geethamveg.com/images/menu/pineapple_kesari.png",
    badamHalwa: "https://www.geethamveg.com/images/menu/badam_halwa.png",
    tandooriPlatter: "https://www.geethamveg.com/images/menu/tandoori_plater.png",
    chatCombo: "https://www.geethamveg.com/images/menu/chat_combo.png"
  },
  trusted: [
    { name: "Ashok Leyland", logo: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=160&q=75" },
    { name: "Ford", logo: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=160&q=75" },
    { name: "IIT Madras", logo: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=160&q=75" },
    { name: "Indian Bank", logo: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=160&q=75" },
    { name: "TCS", logo: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=160&q=75" }
  ]
};

export const GEETHAM_NAV_LINKS = [
  { id: "geetham-home", label: "Home" },
  { id: "geetham-about", label: "About" },
  { id: "geetham-menu", label: "Menu" },
  { id: "geetham-specials", label: "Specials" },
  { id: "geetham-testimonials", label: "Testimonials" },
  { id: "geetham-locations", label: "Locations" },
  { id: "geetham-contact", label: "Contact" }
];

export const CHENNAI_LOCATIONS = [
  { name: "T. Nagar", address: "Thyagaraya Road, Pondy Bazaar, T. Nagar", phone: "044 2815 1111" },
  { name: "Mount Road", address: "Near Thousand Lights, Anna Salai", phone: "044 2829 2222" },
  { name: "Ashok Nagar", address: "1st Avenue, Near Pillar, Ashok Nagar", phone: "044 2471 3333" },
  { name: "Porur", address: "Trunk Road, Near Porur Junction", phone: "044 2482 4444" },
  { name: "ECR", address: "East Coast Road, Thiruvanmiyur", phone: "044 2441 5555" },
  { name: "Purasaiwakkam", address: "Purasawalkam High Road, Kellys", phone: "044 2642 6666" },
  { name: "Urapakkam", address: "GST Road, Near Railway Station", phone: "044 2746 7777" },
  { name: "Navalur", address: "OMR IT Corridor, Near Toll", phone: "044 2743 8888" },
  { name: "Pallavaram", address: "GST Road, Near Airport", phone: "044 2264 9999" },
  { name: "Velachery", address: "100 Feet Bypass Road, Velachery", phone: "044 2243 1212" },
  { name: "Medavakkam", address: "Velachery Main Road, Medavakkam", phone: "044 2277 2323" },
  { name: "Anna Nagar", address: "2nd Avenue, Near Roundtana", phone: "044 2621 3434" },
  { name: "OMR", address: "Old Mahabalipuram Road, Thoraipakkam", phone: "044 2496 4545" },
  { name: "Koyambedu", address: "Near CMBT Bus Terminus", phone: "044 2479 5656" },
  { name: "Injambakkam", address: "ECR Seaside, Injambakkam", phone: "044 2449 6767" },
  { name: "Radial Road", address: "200 Feet Radial Road, Pallavaram", phone: "044 2256 7878" },
  { name: "Thiruverkadu", address: "Near Devi Karumariamman Temple", phone: "044 2680 8989" }
];

/* ─────────────────────────────────────────────────────────────────────────────
   REUSABLE EDITABLE IMAGE COMPONENT
   Allows uploading from disk or changing image URL directly in CMS mode!
───────────────────────────────────────────────────────────────────────────── */
export function GeethamEditableImage({
  src,
  alt = "Image",
  className = "",
  wrapperClassName = "",
  previewMode = false,
  onImageChange,
  onRemove,
  label = "Image"
}) {
  return (
    <ToolkitImage
      src={src}
      alt={alt}
      label={label}
      className={className}
      wrapperClassName={wrapperClassName}
      previewMode={previewMode}
      onImageChange={onImageChange}
      onRemove={onRemove}
    />
  );
}

/* ─────────────────────────────────────────────────────────────────────────────
   0. GEETHAM SITE HEADER
   Top info strip + Brand logo + Navigation + WhatsApp / Call buttons + Cart
───────────────────────────────────────────────────────────────────────────── */
export function GeethamSiteHeader({
  siteName = "Geetham Veg Restaurant",
  pages = [],
  currentPageId,
  onSelectPage,
  cartCount = 0,
  onOpenCart,
  previewMode = false,
  headerData = {},
  onUpdateHeader
}) {
  const [selectedId, setSelectedId] = useState(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const updateHeaderField = (field, val) => {
    onUpdateHeader?.({ ...(headerData || {}), [field]: val });
  };

  const scrollToSection = (id) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <header
      id="geetham-site-header"
      data-custom-color="true"
      data-no-white-override="true"
      className="sticky top-0 z-40 w-full max-w-full overflow-hidden bg-white/95 backdrop-blur-md text-[#585858] border-b border-emerald-900/10 shadow-sm transition-all font-['Poppins']"
    >
      {/* Top Hotline Bar */}
      <div className="bg-gradient-to-r from-[#1a4722] via-[#2d7738] to-[#1a4722] text-white text-xs py-2 px-4 sm:px-6">
        <div className="max-w-[1280px] mx-auto flex flex-wrap items-center justify-between gap-2 sm:gap-4">
          <div className="flex items-center gap-4 sm:gap-6 flex-wrap">
            <span className="flex items-center gap-1.5 font-medium">
              <MessageCircle className="w-3.5 h-3.5 text-emerald-300" />
              <ToolkitText
                id="geetham-head-whatsapp"
                label="WhatsApp Hotline"
                value={headerData?.whatsappText || "WhatsApp: 73976 23777"}
                onChange={(v) => updateHeaderField("whatsappText", v)}
                isSelected={!previewMode && selectedId === "geetham-head-whatsapp"}
                onSelect={setSelectedId}
                previewMode={previewMode}
                singleLine
                tag="span"
              />
            </span>
            <span className="hidden sm:flex items-center gap-1.5 font-medium">
              <Phone className="w-3.5 h-3.5 text-emerald-300" />
              <ToolkitText
                id="geetham-head-call"
                label="Call Hotline"
                value={headerData?.callText || "Call: 73972 22111"}
                onChange={(v) => updateHeaderField("callText", v)}
                isSelected={!previewMode && selectedId === "geetham-head-call"}
                onSelect={setSelectedId}
                previewMode={previewMode}
                singleLine
                tag="span"
              />
            </span>
          </div>

          <div className="flex items-center gap-4 text-emerald-100 text-xs">
            <span className="flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-emerald-300" />
              <ToolkitText
                id="geetham-head-timings"
                label="Opening Hours"
                value={headerData?.timingsText || "Daily 6:00 AM – 12:00 AM"}
                onChange={(v) => updateHeaderField("timingsText", v)}
                isSelected={!previewMode && selectedId === "geetham-head-timings"}
                onSelect={setSelectedId}
                previewMode={previewMode}
                singleLine
                tag="span"
              />
            </span>
          </div>
        </div>
      </div>

      {/* Main Bar */}
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-2.5 flex items-center justify-between gap-4">
        {/* Logo */}
        <div className="shrink-0 flex items-center gap-3">
          <a
            href="#geetham-home"
            onClick={(e) => {
              e.preventDefault();
              scrollToSection("geetham-home");
            }}
            className="flex items-center gap-2"
          >
            <GeethamEditableImage
              src={headerData?.logo || GEETHAM_ASSETS.logo}
              alt={siteName}
              label="Logo"
              className="h-10 sm:h-12 w-auto object-contain"
              previewMode={previewMode}
              onImageChange={(newLogo) => updateHeaderField("logo", newLogo)}
            />
          </a>
        </div>

        {/* Desktop Navigation */}
        <nav className="hidden lg:flex items-center gap-4 xl:gap-6 min-w-0 overflow-x-auto no-scrollbar py-1">
          {pages && pages.length > 0 ? (
            pages.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => onSelectPage?.(p.id)}
                className={`text-sm font-semibold tracking-wide transition-colors cursor-pointer shrink-0 whitespace-nowrap ${
                  currentPageId === p.id
                    ? "text-[#2d7738] font-bold border-b-2 border-[#2d7738]"
                    : "text-[#585858] hover:text-[#2d7738]"
                }`}
              >
                {p.name}
              </button>
            ))
          ) : (
            GEETHAM_NAV_LINKS.map((link) => (
              <button
                key={link.id}
                type="button"
                onClick={() => scrollToSection(link.id)}
                className="text-sm font-semibold tracking-wide text-[#585858] hover:text-[#2d7738] transition-colors cursor-pointer"
              >
                {link.label}
              </button>
            ))
          )}

          {/* Quick Order Button */}
          <div onClick={() => scrollToSection("geetham-menu")}>
            <ToolkitText
              id="geetham-head-order-btn"
              label="Order Button"
              value={headerData?.orderBtnText || "Order Online"}
              onChange={(v) => updateHeaderField("orderBtnText", v)}
              isSelected={!previewMode && selectedId === "geetham-head-order-btn"}
              onSelect={setSelectedId}
              previewMode={previewMode}
              singleLine
              tag="span"
              className="px-5 py-2 rounded-full bg-[#2d7738] hover:bg-[#e0561b] text-white text-xs uppercase font-bold tracking-wider shadow-sm hover:shadow-md transition-all cursor-pointer inline-block"
            />
          </div>

          {/* Cart Trigger */}
          <button
            type="button"
            onClick={() => {
              if (onOpenCart) onOpenCart();
              else window.dispatchEvent(new CustomEvent("open_site_cart_drawer"));
            }}
            title="Cart"
            className="relative p-2.5 rounded-full bg-emerald-50 hover:bg-[#2d7738] hover:text-white text-[#2d7738] transition-all cursor-pointer shrink-0"
          >
            <ShoppingBag className="w-4 h-4 pointer-events-none" />
            {cartCount > 0 && (
              <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-[#e0561b] text-white font-bold text-[10px] flex items-center justify-center shadow">
                {cartCount}
              </span>
            )}
          </button>
        </nav>

        {/* Mobile Right Controls */}
        <div className="flex items-center gap-2 lg:hidden">
          <button
            type="button"
            onClick={() => {
              if (onOpenCart) onOpenCart();
              else window.dispatchEvent(new CustomEvent("open_site_cart_drawer"));
            }}
            title="Cart"
            className="relative p-2 rounded-full bg-emerald-50 text-[#2d7738]"
          >
            <ShoppingBag className="w-5 h-5" />
            {cartCount > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#e0561b] text-white font-bold text-[9px] flex items-center justify-center">
                {cartCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            aria-label="Toggle navigation menu"
            className="p-2 rounded-lg text-gray-800 hover:text-[#2d7738] transition-colors"
          >
            <MenuIcon className="w-7 h-7" />
          </button>
        </div>
      </div>

      {/* Mobile Slide-in Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-sm animate-fadeIn">
          <div className="w-full max-w-xs sm:max-w-sm bg-white h-full shadow-2xl p-6 flex flex-col justify-between overflow-y-auto">
            <div>
              <div className="flex items-center justify-between pb-6 border-b border-gray-100">
                <img
                  src={headerData?.logo || GEETHAM_ASSETS.logo}
                  alt={siteName}
                  className="h-10 w-auto"
                />
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-2 text-gray-500 hover:text-black rounded-lg cursor-pointer"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              <div className="py-6 flex flex-col space-y-4 font-['Poppins']">
                {GEETHAM_NAV_LINKS.map((link) => (
                  <button
                    key={link.id}
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      scrollToSection(link.id);
                    }}
                    className="text-left text-base font-semibold text-gray-800 hover:text-[#2d7738] transition-colors py-2 border-b border-gray-50 cursor-pointer"
                  >
                    {link.label}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    scrollToSection("geetham-menu");
                  }}
                  className="w-full mt-4 py-3 bg-[#2d7738] text-white font-bold uppercase rounded-xl text-center shadow-md hover:bg-[#e0561b] transition-all cursor-pointer text-sm"
                >
                  {headerData?.orderBtnText || "Order Online"}
                </button>
              </div>
            </div>

            <div className="pt-6 border-t border-gray-100 text-xs text-gray-500 font-['Poppins'] text-center">
              Namma Chennai Namma Geetham · 100% Pure Vegetarian
            </div>
          </div>
        </div>
      )}
    </header>
  );
}

/* ─────────────────────────────────────────────────────────────────────────────
   1. GEETHAM HERO SLIDER BLOCK
   Carousel with editable banners, headlines, subtitles, and CTA buttons
───────────────────────────────────────────────────────────────────────────── */
export function GeethamHeroBlock({ block = {}, onUpdate, previewMode = false }) {
  const [selectedId, setSelectedId] = useState(null);
  const [currentSlide, setCurrentSlide] = useState(0);

  const updateField = (key, val) => {
    onUpdate?.({ ...(block || {}), [key]: val });
  };

  const banners = block.banners && block.banners.length > 0 ? block.banners : GEETHAM_ASSETS.banners;

  const updateBanner = (index, newUrl) => {
    const nextBanners = [...banners];
    nextBanners[index] = newUrl;
    updateField("banners", nextBanners);
  };

  const removeBanner = (index) => {
    if (banners.length <= 1) return;
    const nextBanners = banners.filter((_, i) => i !== index);
    updateField("banners", nextBanners);
    setCurrentSlide(Math.max(0, currentSlide - 1));
  };

  const addBanner = () => {
    const newBanner = "https://images.unsplash.com/photo-1610192244261-3f33de3f55e4?auto=format&fit=crop&w=1920&q=80";
    updateField("banners", [...banners, newBanner]);
    setCurrentSlide(banners.length);
  };

  const badge = block.badge ?? "NAMMA CHENNAI NAMMA GEETHAM";
  const title = block.title ?? "Authentic South Indian Vegetarian Delicacies";
  const subtitle =
    block.subtitle ??
    "From crispy golden ghee dosas to steaming brass filter kaapi, celebrate rich heritage in every bite.";
  const cta1 = block.cta1 ?? "Order Online";
  const cta2 = block.cta2 ?? "Explore Menu";

  const scrollToSection = (id) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section
      id="geetham-home"
      data-no-white-override="true"
      className="relative w-full max-w-full min-h-[500px] sm:min-h-[580px] lg:min-h-[640px] overflow-hidden bg-stone-900 font-['Poppins'] flex flex-col justify-between text-white"
      style={{ color: "#ffffff" }}
    >
      {/* Background Carousel Slides */}
      {banners.map((img, idx) => (
        <div
          key={idx}
          className={`absolute inset-0 transition-opacity duration-1000 ${
            idx === currentSlide ? "opacity-100 z-10" : "opacity-0 z-0 pointer-events-none"
          }`}
        >
          <GeethamEditableImage
            src={img}
            alt={`Geetham Banner ${idx + 1}`}
            label={`Banner Slide ${idx + 1}`}
            className="w-full h-full object-cover object-center"
            wrapperClassName="w-full h-full"
            previewMode={previewMode}
            onImageChange={(newImg) => updateBanner(idx, newImg)}
            onRemove={banners.length > 1 ? () => removeBanner(idx) : undefined}
          />
        </div>
      ))}

      {/* Dark Gradient Overlay for Readability */}
      <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/55 to-black/30 z-20 pointer-events-none" />

      {/* Slider Controls */}
      <div className="absolute inset-y-0 left-3 sm:left-6 z-30 flex items-center">
        <button
          type="button"
          onClick={() => setCurrentSlide((prev) => (prev === 0 ? banners.length - 1 : prev - 1))}
          className="w-10 h-10 rounded-full bg-black/50 hover:bg-[#2d7738] text-white flex items-center justify-center backdrop-blur-sm transition-all cursor-pointer shadow-lg"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
      </div>
      <div className="absolute inset-y-0 right-3 sm:right-6 z-30 flex items-center">
        <button
          type="button"
          onClick={() => setCurrentSlide((prev) => (prev === banners.length - 1 ? 0 : prev + 1))}
          className="w-10 h-10 rounded-full bg-black/50 hover:bg-[#2d7738] text-white flex items-center justify-center backdrop-blur-sm transition-all cursor-pointer shadow-lg"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>

      {!previewMode && (
        <div className="absolute top-4 right-4 z-30">
          <button
            type="button"
            onClick={addBanner}
            className="px-3.5 py-1.5 bg-[#2d7738] hover:bg-[#235d2c] text-white text-xs font-semibold rounded-full shadow-lg flex items-center gap-1.5 transition-all cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Banner Slide</span>
          </button>
        </div>
      )}

      {/* Hero Content */}
      <div className="relative z-20 max-w-[1280px] mx-auto px-4 sm:px-8 py-16 sm:py-24 my-auto w-full text-white">
        <div className="max-w-2xl">
          <div className="mb-4">
            <ToolkitText
              id="geetham-hero-badge"
              label="Hero Badge"
              value={badge}
              onChange={(v) => updateField("badge", v)}
              isSelected={!previewMode && selectedId === "geetham-hero-badge"}
              onSelect={setSelectedId}
              previewMode={previewMode}
              singleLine
              tag="span"
              className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-emerald-500/25 border border-emerald-400/40 text-emerald-300 text-xs font-bold tracking-widest uppercase shadow-sm"
            />
          </div>

          <ToolkitText
            id="geetham-hero-title"
            label="Hero Headline"
            value={title}
            color={block.title_color || "#ffffff"}
            style={{ color: block.title_color || "#ffffff" }}
            onChange={(v) => updateField("title", v)}
            onColorChange={(newColor) => updateField("title_color", newColor)}
            isSelected={!previewMode && selectedId === "geetham-hero-title"}
            onSelect={setSelectedId}
            previewMode={previewMode}
            singleLine={false}
            tag="h1"
            className="text-3xl sm:text-5xl lg:text-6xl font-black font-['Playfair_Display'] leading-tight mb-4 drop-shadow-md block text-white"
          />

          <ToolkitText
            id="geetham-hero-subtitle"
            label="Hero Subtitle"
            value={subtitle}
            color={block.subtitle_color || "#e7e5e4"}
            style={{ color: block.subtitle_color || "#e7e5e4" }}
            onChange={(v) => updateField("subtitle", v)}
            onColorChange={(newColor) => updateField("subtitle_color", newColor)}
            isSelected={!previewMode && selectedId === "geetham-hero-subtitle"}
            onSelect={setSelectedId}
            previewMode={previewMode}
            singleLine={false}
            tag="p"
            className="text-stone-200 text-base sm:text-lg mb-8 leading-relaxed max-w-xl block"
          />

          <div className="flex flex-wrap items-center gap-4">
            <div onClick={() => scrollToSection("geetham-menu")}>
              <ToolkitText
                id="geetham-hero-cta1"
                label="Primary Button"
                value={cta1}
                onChange={(v) => updateField("cta1", v)}
                isSelected={!previewMode && selectedId === "geetham-hero-cta1"}
                onSelect={setSelectedId}
                previewMode={previewMode}
                singleLine
                tag="span"
                className="inline-block px-7 py-3 bg-[#e0561b] hover:bg-[#c44512] text-white text-sm font-bold uppercase tracking-wider rounded-xl shadow-lg transition-all cursor-pointer"
              />
            </div>

            <div onClick={() => scrollToSection("geetham-specials")}>
              <ToolkitText
                id="geetham-hero-cta2"
                label="Secondary Button"
                value={cta2}
                onChange={(v) => updateField("cta2", v)}
                isSelected={!previewMode && selectedId === "geetham-hero-cta2"}
                onSelect={setSelectedId}
                previewMode={previewMode}
                singleLine
                tag="span"
                className="inline-block px-7 py-3 bg-white/20 hover:bg-white text-white hover:text-black text-sm font-bold uppercase tracking-wider rounded-xl backdrop-blur-md border border-white/30 transition-all cursor-pointer"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Floating Info Bottom Bar */}
      <div className="relative z-20 bg-emerald-950/85 backdrop-blur-md border-t border-emerald-800/40 text-white py-3.5 px-4 sm:px-8">
        <div className="max-w-[1280px] mx-auto flex flex-wrap items-center justify-between gap-4 text-xs sm:text-sm">
          <div className="flex items-center gap-2">
            <MessageCircle className="w-4 h-4 text-emerald-400" />
            <span className="font-semibold text-emerald-300">WhatsApp Delivery:</span>
            <span>73976 23777</span>
          </div>
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-emerald-400" />
            <span className="font-semibold text-emerald-300">Open Daily:</span>
            <span>6:00 AM – 12:00 AM</span>
          </div>
          <button
            type="button"
            onClick={() => scrollToSection("geetham-locations")}
            className="flex items-center gap-1.5 text-[#e0561b] hover:text-white font-bold transition-colors cursor-pointer"
          >
            <MapPin className="w-4 h-4" />
            <span>Find a Location Near You →</span>
          </button>
        </div>
      </div>
    </section>
  );
}

/* ─────────────────────────────────────────────────────────────────────────────
   2. GEETHAM ABOUT BLOCK
   "Namma Chennai Namma Geetham" + 5 Pillars of Pure Vegetarian Excellence
───────────────────────────────────────────────────────────────────────────── */
const DEFAULT_PILLARS = [
  {
    id: "p-1",
    title: "Unlimited Variety",
    desc: "From South Indian tiffin to North Indian delicacies and Chaat.",
    icon: GEETHAM_ASSETS.icons.variety
  },
  {
    id: "p-2",
    title: "Hygienic & Healthy",
    desc: "Uncompromising standards of cleanliness and food safety.",
    icon: GEETHAM_ASSETS.icons.hygienic
  },
  {
    id: "p-3",
    title: "Fresh Ingredients",
    desc: "Farm fresh vegetables, pure cow ghee, and cold-pressed oils.",
    icon: GEETHAM_ASSETS.icons.fresh
  },
  {
    id: "p-4",
    title: "Ultimate Experience",
    desc: "Warm hospitality, royal seating, and swift cheerful service.",
    icon: GEETHAM_ASSETS.icons.experience
  },
  {
    id: "p-5",
    title: "Rooted Flavours",
    desc: "Ancestral secret spice blends handed down through generations.",
    icon: GEETHAM_ASSETS.icons.flavours
  }
];

export function GeethamAboutBlock({ block = {}, onUpdate, previewMode = false }) {
  const [selectedId, setSelectedId] = useState(null);

  const updateField = (key, val) => {
    onUpdate?.({ ...(block || {}), [key]: val });
  };

  const subtitle = block.subtitle ?? "WELCOME TO";
  const title = block.title ?? "Namma Chennai Namma Geetham";
  const badge = block.badge ?? "Now at 10+ locations across Chennai City";
  const desc =
    block.desc ??
    "Welcome to Geetham, a premier vegetarian hang-out spot in Chennai, offering a wide range of delicious and authentic South Indian cuisine. Our menu features a variety of classic dishes, from crispy dosas and fluffy idlis to flavourful curries and fragrant biryanis.";

  const pillars = block.pillars && block.pillars.length > 0 ? block.pillars : DEFAULT_PILLARS;

  const updatePillar = (id, field, val) => {
    const updated = pillars.map((p) => (p.id === id ? { ...p, [field]: val } : p));
    updateField("pillars", updated);
  };

  return (
    <section
      id="geetham-about"
      data-custom-color="true"
      data-no-white-override="true"
      className="py-16 sm:py-24 bg-[#fffdfa] w-full max-w-full overflow-hidden font-['Poppins'] break-words border-b border-gray-100"
    >
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6">
        {/* Header Text */}
        <div className="text-center max-w-3xl mx-auto mb-14">
          <ToolkitText
            id="geetham-about-sub"
            label="About Subtitle"
            value={subtitle}
            onChange={(v) => updateField("subtitle", v)}
            isSelected={!previewMode && selectedId === "geetham-about-sub"}
            onSelect={setSelectedId}
            previewMode={previewMode}
            singleLine
            tag="span"
            className="text-xs sm:text-sm font-bold tracking-[2px] uppercase text-[#e0561b] mb-2 block"
          />

          <ToolkitText
            id="geetham-about-title"
            label="About Title"
            value={title}
            onChange={(v) => updateField("title", v)}
            isSelected={!previewMode && selectedId === "geetham-about-title"}
            onSelect={setSelectedId}
            previewMode={previewMode}
            singleLine
            tag="h2"
            className="text-3xl sm:text-4xl lg:text-5xl font-black font-['Playfair_Display'] text-[#1a4722] mb-4 block"
          />

          <div className="flex justify-center mb-6">
            <ToolkitText
              id="geetham-about-badge"
              label="Location Badge"
              value={badge}
              onChange={(v) => updateField("badge", v)}
              isSelected={!previewMode && selectedId === "geetham-about-badge"}
              onSelect={setSelectedId}
              previewMode={previewMode}
              singleLine
              tag="span"
              className="inline-block px-4 py-1.5 rounded-full bg-emerald-100 text-[#2d7738] font-bold text-xs uppercase tracking-wider"
            />
          </div>

          <ToolkitText
            id="geetham-about-desc"
            label="About Description"
            value={desc}
            onChange={(v) => updateField("desc", v)}
            isSelected={!previewMode && selectedId === "geetham-about-desc"}
            onSelect={setSelectedId}
            previewMode={previewMode}
            singleLine={false}
            tag="p"
            className="text-stone-600 text-base sm:text-lg leading-relaxed block"
          />
        </div>

        {/* 5 Feature Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
          {pillars.map((p) => (
            <div
              key={p.id}
              className="min-w-0 bg-white p-6 rounded-2xl border border-emerald-100 shadow-sm hover:shadow-md transition-all duration-300 flex flex-col items-center text-center group"
            >
              <div className="w-16 h-16 rounded-2xl bg-emerald-50 group-hover:bg-[#2d7738] p-3 mb-4 flex items-center justify-center transition-colors">
                <GeethamEditableImage
                  src={p.icon}
                  alt={p.title}
                  label={`${p.title} Icon`}
                  className="w-10 h-10 object-contain group-hover:brightness-0 group-hover:invert transition-all"
                  previewMode={previewMode}
                  onImageChange={(newIcon) => updatePillar(p.id, "icon", newIcon)}
                />
              </div>

              <ToolkitText
                id={`geetham-pillar-title-${p.id}`}
                label="Pillar Title"
                value={p.title}
                onChange={(v) => updatePillar(p.id, "title", v)}
                isSelected={!previewMode && selectedId === `geetham-pillar-title-${p.id}`}
                onSelect={setSelectedId}
                previewMode={previewMode}
                singleLine
                tag="h4"
                className="text-base font-bold text-gray-900 mb-2 block"
              />

              <ToolkitText
                id={`geetham-pillar-desc-${p.id}`}
                label="Pillar Description"
                value={p.desc}
                onChange={(v) => updatePillar(p.id, "desc", v)}
                isSelected={!previewMode && selectedId === `geetham-pillar-desc-${p.id}`}
                onSelect={setSelectedId}
                previewMode={previewMode}
                singleLine={false}
                tag="p"
                className="text-xs text-[#585858] leading-relaxed block"
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ─────────────────────────────────────────────────────────────────────────────
   3. GEETHAM MENU BLOCK
   Explore menu categories: Breakfast, Lunch, Chaat, Dinner, Sweets
   Editable dishes, prices, and images + instant cart ordering
───────────────────────────────────────────────────────────────────────────── */
const DEFAULT_MENU_CATEGORIES = {
  breakfast: [
    {
      id: "g-bf-1",
      name: "Idli Sambar (2 Pcs)",
      desc: "Soft steamed rice cakes served with aromatic piping hot drumstick sambar and 3 coconut chutneys.",
      price: "₹85",
      image: "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=600&q=75"
    },
    {
      id: "g-bf-2",
      name: "Ghee Podi Masala Dosa",
      desc: "Golden crispy fermented crepe smeared with pure desi ghee, spicy gunpowder podi and potato masala.",
      price: "₹165",
      image: "https://images.unsplash.com/photo-1668236543090-82eba5ee5976?auto=format&fit=crop&w=600&q=75"
    },
    {
      id: "g-bf-3",
      name: "Crispy Medu Vada (2 Pcs)",
      desc: "Golden crispy lentil doughnuts spiced with black pepper and ginger, served with creamy chutney.",
      price: "₹75",
      image: "https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?auto=format&fit=crop&w=600&q=75"
    },
    {
      id: "g-bf-4",
      name: "Ghee Venn Pongal",
      desc: "Creamy traditional rice and moong lentil porridge infused with roasted cashews, cumin and pepper.",
      price: "₹110",
      image: "https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=600&q=75"
    },
    {
      id: "g-bf-5",
      name: "Special Degree Filter Kaapi",
      desc: "Authentic chicory-coffee decoction blended with hot frothy farm fresh cow milk in brass dabarah.",
      price: "₹55",
      image: "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=600&q=75"
    },
    {
      id: "g-bf-6",
      name: "Rava Upma with Chutney",
      desc: "Wholesome roasted semolina cooked with curry leaves, mustard seeds, green chillies and vegetables.",
      price: "₹90",
      image: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=600&q=75"
    }
  ],
  lunch: [
    {
      id: "g-ln-1",
      name: "Geetham Special South Indian Thali",
      desc: "Grand traditional banana leaf feast with rice, sambar, rasam, kootu, poriyal, appalam, curd and payasam.",
      price: "₹275",
      image: "https://images.unsplash.com/photo-1610057099443-fde8c4d50f91?auto=format&fit=crop&w=600&q=75"
    },
    {
      id: "g-ln-2",
      name: "Sambar Rice with Desi Ghee",
      desc: "Comforting rice cooked in flavorful aromatic lentil broth, served with potato roast and appalam.",
      price: "₹145",
      image: "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=600&q=75"
    },
    {
      id: "g-ln-3",
      name: "Curd Rice with More Milagai",
      desc: "Cooling tempered yoghurt rice garnished with fresh coriander, pomegranate pearls and sun-dried chillies.",
      price: "₹120",
      image: "https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=600&q=75"
    },
    {
      id: "g-ln-4",
      name: "Bisibelebath with Kara Boondi",
      desc: "Karnataka-style spicy rice-lentil blend with exotic vegetables, tamarind, and crispy boondi.",
      price: "₹150",
      image: "https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?auto=format&fit=crop&w=600&q=75"
    }
  ],
  sweets: [
    {
      id: "g-sw-1",
      name: "Geetham Royal Badam Halwa",
      desc: "Slow-cooked almond pudding steeped in pure desi ghee and fragrant saffron strands.",
      price: "₹195",
      image: GEETHAM_ASSETS.specials.badamHalwa
    },
    {
      id: "g-sw-2",
      name: "Pineapple Rava Kesari",
      desc: "Fluffy semolina sweet infused with juicy real pineapple chunks, ghee and roasted cashews.",
      price: "₹95",
      image: GEETHAM_ASSETS.specials.pineappleKesari
    },
    {
      id: "g-sw-3",
      name: "Special Falooda Ice Cream",
      desc: "Layers of rose syrup, basil seeds, vermicelli, rich rabdi and vanilla ice cream scoops.",
      price: "₹185",
      image: GEETHAM_ASSETS.specials.falooda
    }
  ]
};

export function GeethamMenuBlock({ block = {}, onUpdate, previewMode = false }) {
  const [selectedId, setSelectedId] = useState(null);
  const [activeCategory, setActiveCategory] = useState("breakfast");
  const [addedItem, setAddedItem] = useState(null);

  const updateField = (key, val) => {
    onUpdate?.({ ...(block || {}), [key]: val });
  };

  const title = block.title ?? "EXPLORE Our Menu";
  const subtitle =
    block.subtitle ??
    "Prepared fresh daily using pure cow ghee, heirloom spices, and traditional techniques.";

  const menuCategories = block.categories || DEFAULT_MENU_CATEGORIES;
  const currentDishes = menuCategories[activeCategory] || menuCategories.breakfast || [];

  const updateDish = (catKey, dishId, field, val) => {
    const nextCategories = { ...menuCategories };
    const list = nextCategories[catKey] || [];
    nextCategories[catKey] = list.map((d) => (d.id === dishId ? { ...d, [field]: val } : d));
    updateField("categories", nextCategories);
  };

  const removeDish = (catKey, dishId) => {
    const nextCategories = { ...menuCategories };
    const list = nextCategories[catKey] || [];
    nextCategories[catKey] = list.filter((d) => d.id !== dishId);
    updateField("categories", nextCategories);
  };

  const addDish = (catKey, preset) => {
    const nextCategories = { ...menuCategories };
    const list = nextCategories[catKey] || [];
    const newDish = {
      id: `g-${catKey}-${Date.now()}`,
      name: preset?.label || "New Traditional Dish",
      desc: "Prepared fresh daily using pure cow ghee and heirloom spices.",
      price: "₹120",
      image: preset?.url || "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=600&q=75"
    };
    nextCategories[catKey] = [...list, newDish];
    updateField("categories", nextCategories);
  };

  const handleOrder = (dish) => {
    addToCart({
      id: dish.id,
      name: dish.name,
      price: dish.price,
      image: dish.image,
      isVeg: true
    });
    setAddedItem(dish.id);
    setTimeout(() => setAddedItem(null), 2000);
    window.dispatchEvent(new CustomEvent("open_site_cart_drawer"));
  };

  return (
    <section
      id="geetham-menu"
      data-custom-color="true"
      data-no-white-override="true"
      className="py-16 sm:py-24 bg-white w-full max-w-full overflow-hidden font-['Poppins'] break-words"
    >
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6">
        {/* Title */}
        <div className="text-center max-w-2xl mx-auto mb-10">
          <ToolkitText
            id="geetham-menu-title"
            label="Menu Title"
            value={title}
            onChange={(v) => updateField("title", v)}
            isSelected={!previewMode && selectedId === "geetham-menu-title"}
            onSelect={setSelectedId}
            previewMode={previewMode}
            singleLine
            tag="h2"
            className="text-3xl sm:text-5xl font-black font-['Playfair_Display'] text-[#1a4722] mb-3 block"
          />

          <ToolkitText
            id="geetham-menu-subtitle"
            label="Menu Subtitle"
            value={subtitle}
            onChange={(v) => updateField("subtitle", v)}
            isSelected={!previewMode && selectedId === "geetham-menu-subtitle"}
            onSelect={setSelectedId}
            previewMode={previewMode}
            singleLine
            tag="p"
            className="text-[#585858] text-sm sm:text-base leading-relaxed block"
          />
        </div>

        {/* Category Tabs */}
        <div className="flex items-center justify-center flex-wrap gap-2.5 sm:gap-4 mb-12">
          {[
            { key: "breakfast", label: "Breakfast (Tiffin)" },
            { key: "lunch", label: "Lunch (Meals)" },
            { key: "sweets", label: "Sweets & Desserts" }
          ].map((cat) => (
            <button
              key={cat.key}
              type="button"
              onClick={() => setActiveCategory(cat.key)}
              className={`px-6 py-2.5 rounded-full text-xs sm:text-sm font-bold uppercase tracking-wider transition-all cursor-pointer ${
                activeCategory === cat.key
                  ? "bg-[#2d7738] text-white shadow-md scale-105"
                  : "bg-gray-100 hover:bg-emerald-50 text-gray-700"
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Dishes Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          {currentDishes.map((dish) => (
            <div
              key={dish.id}
              className="min-w-0 bg-white rounded-2xl border border-gray-100 shadow-md hover:shadow-xl transition-all duration-300 overflow-hidden flex flex-col justify-between group"
            >
              <div>
                <div className="h-52 w-full overflow-hidden relative bg-stone-100">
                  <GeethamEditableImage
                    src={dish.image}
                    alt={dish.name}
                    label={`${dish.name} Photo`}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    wrapperClassName="w-full h-full"
                    previewMode={previewMode}
                    onImageChange={(newImg) => updateDish(activeCategory, dish.id, "image", newImg)}
                    onRemove={() => removeDish(activeCategory, dish.id)}
                  />
                  <div className="absolute top-3 right-3 shadow z-10">
                    <ToolkitText
                      id={`geetham-dish-price-${dish.id}`}
                      label="Price"
                      value={dish.price}
                      onChange={(v) => updateDish(activeCategory, dish.id, "price", v)}
                      isSelected={!previewMode && selectedId === `geetham-dish-price-${dish.id}`}
                      onSelect={setSelectedId}
                      previewMode={previewMode}
                      singleLine
                      tag="span"
                      className="px-3 py-1 rounded-full bg-white/95 text-[#2d7738] font-black text-sm block"
                    />
                  </div>
                </div>

                <div className="p-5">
                  <ToolkitText
                    id={`geetham-dish-name-${dish.id}`}
                    label="Dish Name"
                    value={dish.name}
                    onChange={(v) => updateDish(activeCategory, dish.id, "name", v)}
                    isSelected={!previewMode && selectedId === `geetham-dish-name-${dish.id}`}
                    onSelect={setSelectedId}
                    previewMode={previewMode}
                    singleLine
                    tag="h4"
                    className="text-lg font-bold text-gray-900 mb-2 block font-['Playfair_Display']"
                  />

                  <ToolkitText
                    id={`geetham-dish-desc-${dish.id}`}
                    label="Dish Description"
                    value={dish.desc}
                    onChange={(v) => updateDish(activeCategory, dish.id, "desc", v)}
                    isSelected={!previewMode && selectedId === `geetham-dish-desc-${dish.id}`}
                    onSelect={setSelectedId}
                    previewMode={previewMode}
                    singleLine={false}
                    tag="p"
                    className="text-xs sm:text-sm text-[#585858] leading-relaxed block"
                  />
                </div>
              </div>

              <div className="p-5 pt-0">
                <button
                  type="button"
                  onClick={() => handleOrder(dish)}
                  className={`w-full py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-2 cursor-pointer ${
                    addedItem === dish.id
                      ? "bg-emerald-600 text-white"
                      : "bg-[#2d7738] hover:bg-[#e0561b] text-white shadow-sm"
                  }`}
                >
                  {addedItem === dish.id ? (
                    <>
                      <Check className="w-4 h-4" /> Added to Order
                    </>
                  ) : (
                    <>
                      <Plus className="w-4 h-4" /> Add to Order
                    </>
                  )}
                </button>
              </div>
            </div>
          ))}
          {!previewMode && (
            <AddPictureCard
              onAdd={(preset) => addDish(activeCategory, preset)}
              label={`Add ${activeCategory === "breakfast" ? "Tiffin" : activeCategory === "lunch" ? "Meal" : "Sweet"} Item`}
              previewMode={previewMode}
              className="min-h-[300px]"
            />
          )}
        </div>
      </div>
    </section>
  );
}

/* ─────────────────────────────────────────────────────────────────────────────
   4. GEETHAM SPECIALS BLOCK
   "Must Try Geetham Specials" (8 Chef specials from geethamveg.com)
   Fully editable text & images + orderable to cart
───────────────────────────────────────────────────────────────────────────── */
const DEFAULT_SPECIALS = [
  {
    id: "sp-1",
    name: "Cheese Paneer Tikka",
    tag: "Popular",
    price: "₹265",
    image: GEETHAM_ASSETS.specials.paneerTikka,
    desc: "Cottage cheese marinated in rich spiced yogurt and baked with melted cheese."
  },
  {
    id: "sp-2",
    name: "Dragon Roll",
    tag: "New",
    price: "₹220",
    image: GEETHAM_ASSETS.specials.dragonRoll,
    desc: "Crispy fried specialty rolls tossed in hot garlic sauce and spring greens."
  },
  {
    id: "sp-3",
    name: "Royal Falooda",
    tag: "Bestseller",
    price: "₹185",
    image: GEETHAM_ASSETS.specials.falooda,
    desc: "Layered rose milk dessert with basil seeds, kulfi ice cream and nuts."
  },
  {
    id: "sp-4",
    name: "Mysore Masala Dosa",
    tag: "Classic",
    price: "₹155",
    image: GEETHAM_ASSETS.specials.mysoreMasala,
    desc: "Crisp dosa lined with spicy red garlic paste and fragrant potato bhaji."
  },
  {
    id: "sp-5",
    name: "Pineapple Kesari",
    tag: "Sweet",
    price: "₹95",
    image: GEETHAM_ASSETS.specials.pineappleKesari,
    desc: "Warm semolina pudding studded with real fruit chunks and roasted cashews."
  },
  {
    id: "sp-6",
    name: "Pure Badam Halwa",
    tag: "Premium",
    price: "₹195",
    image: GEETHAM_ASSETS.specials.badamHalwa,
    desc: "Slow-stirred crushed almond confection rich in desi ghee and saffron."
  },
  {
    id: "sp-7",
    name: "Tandoori Platter",
    tag: "Chef Special",
    price: "₹340",
    image: GEETHAM_ASSETS.specials.tandooriPlatter,
    desc: "Assorted vegetarian tandoor kebabs served with mint dip and lachha onion."
  },
  {
    id: "sp-8",
    name: "Geetham Chat Combo",
    tag: "Combo",
    price: "₹210",
    image: GEETHAM_ASSETS.specials.chatCombo,
    desc: "A delectable platter of pani puri, dahi puri and bhel for evening hangouts."
  }
];

export function GeethamSpecialsBlock({ block = {}, onUpdate, previewMode = false }) {
  const [selectedId, setSelectedId] = useState(null);
  const [addedItem, setAddedItem] = useState(null);

  const updateField = (key, val) => {
    onUpdate?.({ ...(block || {}), [key]: val });
  };

  const subtitle = block.subtitle ?? "MUST TRY";
  const title = block.title ?? "Geetham Specials";
  const desc =
    block.desc ??
    "A light lunch or a quick tiffin, a birthday celebration or a baby shower — our specials make every moment unforgettable.";

  const specials = block.specials && block.specials.length > 0 ? block.specials : DEFAULT_SPECIALS;

  const updateSpecial = (id, field, val) => {
    const updated = specials.map((s) => (s.id === id ? { ...s, [field]: val } : s));
    updateField("specials", updated);
  };

  const removeSpecial = (id) => {
    const updated = specials.filter((s) => s.id !== id);
    updateField("specials", updated);
  };

  const addSpecial = (preset) => {
    const newSpecial = {
      id: `g-spec-${Date.now()}`,
      name: preset?.label || "New Geetham Special",
      tag: "Chef Special",
      price: "₹150",
      desc: "Fresh handcrafted delicacy prepared with traditional South Indian recipes.",
      image: preset?.url || "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=600&q=75"
    };
    updateField("specials", [...specials, newSpecial]);
  };

  const handleOrder = (item) => {
    addToCart({
      id: item.id,
      name: item.name,
      price: item.price,
      image: item.image,
      isVeg: true
    });
    setAddedItem(item.id);
    setTimeout(() => setAddedItem(null), 2000);
    window.dispatchEvent(new CustomEvent("open_site_cart_drawer"));
  };

  return (
    <section
      id="geetham-specials"
      data-custom-color="true"
      data-no-white-override="true"
      className="py-16 sm:py-24 bg-[#fffdfa] w-full max-w-full overflow-hidden font-['Poppins'] break-words border-b border-gray-100"
    >
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 text-center">
        {/* Header */}
        <div className="max-w-2xl mx-auto mb-14">
          <ToolkitText
            id="geetham-specials-sub"
            label="Specials Subtitle"
            value={subtitle}
            onChange={(v) => updateField("subtitle", v)}
            isSelected={!previewMode && selectedId === "geetham-specials-sub"}
            onSelect={setSelectedId}
            previewMode={previewMode}
            singleLine
            tag="span"
            className="text-xs sm:text-sm font-bold tracking-[2px] uppercase text-[#e0561b] mb-2 block"
          />

          <ToolkitText
            id="geetham-specials-title"
            label="Specials Title"
            value={title}
            onChange={(v) => updateField("title", v)}
            isSelected={!previewMode && selectedId === "geetham-specials-title"}
            onSelect={setSelectedId}
            previewMode={previewMode}
            singleLine
            tag="h2"
            className="text-3xl sm:text-5xl font-black font-['Playfair_Display'] text-[#1a4722] mb-4 block"
          />

          <ToolkitText
            id="geetham-specials-desc"
            label="Specials Description"
            value={desc}
            onChange={(v) => updateField("desc", v)}
            isSelected={!previewMode && selectedId === "geetham-specials-desc"}
            onSelect={setSelectedId}
            previewMode={previewMode}
            singleLine={false}
            tag="p"
            className="text-[#585858] text-sm sm:text-base leading-relaxed block"
          />
        </div>

        {/* 8 Specials Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
          {specials.map((item) => (
            <div
              key={item.id}
              className="min-w-0 bg-white rounded-2xl border border-gray-100 shadow-md hover:shadow-xl transition-all duration-300 overflow-hidden flex flex-col justify-between text-left group"
            >
              <div>
                <div className="h-48 sm:h-52 w-full overflow-hidden relative bg-stone-50 flex items-center justify-center p-3">
                  <GeethamEditableImage
                    src={item.image}
                    alt={item.name}
                    label={`${item.name} Image`}
                    className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-500"
                    wrapperClassName="w-full h-full"
                    previewMode={previewMode}
                    onImageChange={(newImg) => updateSpecial(item.id, "image", newImg)}
                    onRemove={() => removeSpecial(item.id)}
                  />

                  {/* Badge */}
                  <div className="absolute top-3 left-3 shadow z-10">
                    <ToolkitText
                      id={`geetham-spec-tag-${item.id}`}
                      label="Special Tag"
                      value={item.tag}
                      onChange={(v) => updateSpecial(item.id, "tag", v)}
                      isSelected={!previewMode && selectedId === `geetham-spec-tag-${item.id}`}
                      onSelect={setSelectedId}
                      previewMode={previewMode}
                      singleLine
                      tag="span"
                      className="px-2.5 py-0.5 rounded-full bg-[#e0561b] text-white font-bold text-[10px] uppercase tracking-wider block"
                    />
                  </div>

                  {/* Price */}
                  <div className="absolute top-3 right-3 shadow z-10">
                    <ToolkitText
                      id={`geetham-spec-price-${item.id}`}
                      label="Price"
                      value={item.price}
                      onChange={(v) => updateSpecial(item.id, "price", v)}
                      isSelected={!previewMode && selectedId === `geetham-spec-price-${item.id}`}
                      onSelect={setSelectedId}
                      previewMode={previewMode}
                      singleLine
                      tag="span"
                      className="px-2.5 py-0.5 rounded-full bg-white text-[#2d7738] font-black text-xs block"
                    />
                  </div>
                </div>

                <div className="p-5">
                  <ToolkitText
                    id={`geetham-spec-name-${item.id}`}
                    label="Special Name"
                    value={item.name}
                    onChange={(v) => updateSpecial(item.id, "name", v)}
                    isSelected={!previewMode && selectedId === `geetham-spec-name-${item.id}`}
                    onSelect={setSelectedId}
                    previewMode={previewMode}
                    singleLine
                    tag="h4"
                    className="text-base font-bold text-gray-900 mb-1 block font-['Playfair_Display']"
                  />

                  <ToolkitText
                    id={`geetham-spec-desc-${item.id}`}
                    label="Special Description"
                    value={item.desc}
                    onChange={(v) => updateSpecial(item.id, "desc", v)}
                    isSelected={!previewMode && selectedId === `geetham-spec-desc-${item.id}`}
                    onSelect={setSelectedId}
                    previewMode={previewMode}
                    singleLine={false}
                    tag="p"
                    className="text-xs text-[#585858] leading-relaxed block"
                  />
                </div>
              </div>

              <div className="p-5 pt-0">
                <button
                  type="button"
                  onClick={() => handleOrder(item)}
                  className={`w-full py-2 rounded-xl font-bold text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                    addedItem === item.id
                      ? "bg-emerald-600 text-white"
                      : "bg-[#2d7738] hover:bg-[#e0561b] text-white shadow-sm"
                  }`}
                >
                  {addedItem === item.id ? (
                    <>
                      <Check className="w-3.5 h-3.5" /> Added
                    </>
                  ) : (
                    <>
                      <Plus className="w-3.5 h-3.5" /> Order
                    </>
                  )}
                </button>
              </div>
            </div>
          ))}
          {!previewMode && (
            <AddPictureCard
              onAdd={addSpecial}
              label="Add Geetham Special"
              previewMode={previewMode}
              className="min-h-[280px]"
            />
          )}
        </div>
      </div>
    </section>
  );
}

/* ─────────────────────────────────────────────────────────────────────────────
   5. GEETHAM CORPORATE TRUST BLOCK
   "Trusted by Leading Organisations" (Ashok Leyland, Ford, IIT, TCS...)
───────────────────────────────────────────────────────────────────────────── */
export function GeethamCorporateTrustBlock({ block = {}, onUpdate, previewMode = false }) {
  const [selectedId, setSelectedId] = useState(null);

  const updateField = (key, val) => {
    onUpdate?.({ ...(block || {}), [key]: val });
  };

  const title = block.title ?? "Trusted by Leading Organisations";
  const subtitle = block.subtitle ?? "Corporate Catering & Bulk Meal Partner of Choice";

  const DEFAULT_PARTNERS = [
    "Ashok Leyland",
    "Ford India",
    "IIT Madras",
    "Indian Bank",
    "Kendriya Vidyalaya",
    "Medall Healthcare",
    "Phoenix Marketcity",
    "Tata Consultancy Services"
  ];

  const partners = Array.isArray(block.partners) && block.partners.length > 0
    ? block.partners
    : DEFAULT_PARTNERS;

  const updatePartner = (idx, newName) => {
    const updated = [...partners];
    updated[idx] = newName;
    updateField("partners", updated);
  };

  const addPartner = () => {
    const updated = [...partners, "New Organisation"];
    updateField("partners", updated);
  };

  const removePartner = (idx) => {
    const updated = partners.filter((_, i) => i !== idx);
    updateField("partners", updated);
  };

  return (
    <section
      data-custom-color="true"
      data-no-white-override="true"
      className="py-12 sm:py-16 bg-emerald-50/50 border-y border-emerald-100 w-full max-w-full overflow-hidden font-['Poppins'] text-center"
    >
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6">
        <ToolkitText
          id="geetham-trust-title"
          label="Trust Title"
          value={title}
          onChange={(v) => updateField("title", v)}
          isSelected={!previewMode && selectedId === "geetham-trust-title"}
          onSelect={setSelectedId}
          previewMode={previewMode}
          singleLine
          tag="h3"
          className="text-xl sm:text-2xl font-bold text-[#1a4722] mb-1 font-['Playfair_Display'] block"
        />

        <ToolkitText
          id="geetham-trust-sub"
          label="Trust Subtitle"
          value={subtitle}
          onChange={(v) => updateField("subtitle", v)}
          isSelected={!previewMode && selectedId === "geetham-trust-sub"}
          onSelect={setSelectedId}
          previewMode={previewMode}
          singleLine
          tag="p"
          className="text-xs sm:text-sm text-[#585858] mb-8 block"
        />

        <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-6">
          {partners.map((p, idx) => {
            const partnerName = typeof p === "object" && p !== null ? p.name || "" : String(p || "");
            return (
              <div
                key={idx}
                className="relative group px-4 py-2.5 rounded-xl bg-white border border-emerald-100 shadow-sm text-xs font-bold text-emerald-950 uppercase tracking-wider transition-all hover:border-emerald-300 hover:shadow-md"
              >
                {!previewMode ? (
                  <input
                    type="text"
                    value={partnerName}
                    onChange={(e) => updatePartner(idx, e.target.value)}
                    className="w-full text-center bg-transparent border-b border-dashed border-transparent hover:border-emerald-300 focus:border-emerald-500 focus:bg-emerald-50/50 rounded px-1 py-0.5 outline-none font-bold text-xs uppercase tracking-wider text-emerald-950 transition-colors"
                    placeholder="ORGANISATION"
                    title="Click to edit organisation name"
                    style={{ minWidth: `${Math.max(partnerName.length, 10)}ch` }}
                  />
                ) : (
                  <span>{partnerName}</span>
                )}

                {!previewMode && partners.length > 1 && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      removePartner(idx);
                    }}
                    className="absolute -top-1.5 -right-1.5 w-4 h-4 bg-rose-500 hover:bg-rose-600 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-xs cursor-pointer text-[10px]"
                    title="Remove organisation"
                  >
                    <X className="w-2.5 h-2.5" />
                  </button>
                )}
              </div>
            );
          })}

          {!previewMode && (
            <button
              type="button"
              onClick={addPartner}
              className="px-4 py-2.5 rounded-xl border border-dashed border-emerald-300 hover:border-emerald-500 bg-white/70 hover:bg-white text-xs font-bold text-emerald-800 hover:text-emerald-950 transition-all flex items-center gap-1.5 shadow-2xs cursor-pointer"
              title="Add new corporate organisation"
            >
              <Plus className="w-3.5 h-3.5 text-emerald-600" />
              <span>Add Organisation</span>
            </button>
          )}
        </div>
      </div>
    </section>
  );
}

/* ─────────────────────────────────────────────────────────────────────────────
   6. GEETHAM TESTIMONIALS BLOCK
   Customer reviews from geethamveg.com
───────────────────────────────────────────────────────────────────────────── */
const DEFAULT_TESTIMONIALS = [
  {
    id: "rev-1",
    name: "Mr. J. Vaidyanathan",
    location: "T. Nagar, Chennai",
    quote:
      "The Ghee Podi Dosa and Degree Filter Coffee here are matchless. Uncompromising hygiene, warm staff, and the true soul of traditional South Indian vegetarian taste.",
    rating: 5,
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=75"
  },
  {
    id: "rev-2",
    name: "Mr. Daniel Jabasundar",
    location: "Saidapet, Chennai",
    quote:
      "Geetham has elevated pure vegetarian dining in Chennai to a whole new benchmark. Whether it's morning tiffin or party catering, the flavor and freshness are always 10/10.",
    rating: 5,
    avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=75"
  },
  {
    id: "rev-3",
    name: "Mrs. Swathi Rajan",
    location: "Mogappair, Chennai",
    quote:
      "Authentic flavors that remind you of traditional home cooking. Their Badam Halwa, Medu Vada and Mini Tiffin have become our family's Sunday ritual.",
    rating: 5,
    avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=200&q=75"
  }
];

export function GeethamTestimonialsBlock({ block = {}, onUpdate, previewMode = false }) {
  const [selectedId, setSelectedId] = useState(null);

  const updateField = (key, val) => {
    onUpdate?.({ ...(block || {}), [key]: val });
  };

  const subtitle = block.subtitle ?? "TESTIMONIALS";
  const title = block.title ?? "Straight From Our Customers";

  const reviews = block.reviews && block.reviews.length > 0 ? block.reviews : DEFAULT_TESTIMONIALS;

  const updateReview = (id, field, val) => {
    const updated = reviews.map((r) => (r.id === id ? { ...r, [field]: val } : r));
    updateField("reviews", updated);
  };

  return (
    <section
      id="geetham-testimonials"
      data-custom-color="true"
      data-no-white-override="true"
      className="py-16 sm:py-24 bg-white w-full max-w-full overflow-hidden font-['Poppins'] break-words border-b border-gray-100"
    >
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 text-center">
        <ToolkitText
          id="geetham-test-sub"
          label="Testimonials Subtitle"
          value={subtitle}
          onChange={(v) => updateField("subtitle", v)}
          isSelected={!previewMode && selectedId === "geetham-test-sub"}
          onSelect={setSelectedId}
          previewMode={previewMode}
          singleLine
          tag="span"
          className="text-xs sm:text-sm font-bold tracking-[2px] uppercase text-[#e0561b] mb-2 block"
        />

        <ToolkitText
          id="geetham-test-title"
          label="Testimonials Title"
          value={title}
          onChange={(v) => updateField("title", v)}
          isSelected={!previewMode && selectedId === "geetham-test-title"}
          onSelect={setSelectedId}
          previewMode={previewMode}
          singleLine
          tag="h2"
          className="text-3xl sm:text-5xl font-black font-['Playfair_Display'] text-[#1a4722] mb-12 sm:mb-16 block"
        />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {reviews.map((r) => (
            <div
              key={r.id}
              className="min-w-0 bg-[#fffdfa] rounded-2xl border border-emerald-100/80 p-8 shadow-sm hover:shadow-md transition-all flex flex-col justify-between text-left group"
            >
              <div>
                {/* 5 Stars */}
                <div className="flex items-center gap-1 text-amber-500 mb-6">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                  ))}
                </div>

                <ToolkitText
                  id={`geetham-rev-quote-${r.id}`}
                  label="Review Quote"
                  value={r.quote}
                  onChange={(v) => updateReview(r.id, "quote", v)}
                  isSelected={!previewMode && selectedId === `geetham-rev-quote-${r.id}`}
                  onSelect={setSelectedId}
                  previewMode={previewMode}
                  singleLine={false}
                  tag="p"
                  className="text-stone-700 text-sm leading-relaxed mb-6 block italic"
                />
              </div>

              <div className="flex items-center gap-3 pt-4 border-t border-emerald-50">
                <div className="w-12 h-12 rounded-full overflow-hidden shrink-0 border border-emerald-200">
                  <GeethamEditableImage
                    src={r.avatar}
                    alt={r.name}
                    label={`${r.name} Avatar`}
                    className="w-full h-full object-cover"
                    previewMode={previewMode}
                    onImageChange={(newAvatar) => updateReview(r.id, "avatar", newAvatar)}
                  />
                </div>
                <div>
                  <ToolkitText
                    id={`geetham-rev-name-${r.id}`}
                    label="Reviewer Name"
                    value={r.name}
                    onChange={(v) => updateReview(r.id, "name", v)}
                    isSelected={!previewMode && selectedId === `geetham-rev-name-${r.id}`}
                    onSelect={setSelectedId}
                    previewMode={previewMode}
                    singleLine
                    tag="h5"
                    className="font-bold text-gray-900 text-sm block"
                  />
                  <ToolkitText
                    id={`geetham-rev-loc-${r.id}`}
                    label="Reviewer Location"
                    value={r.location}
                    onChange={(v) => updateReview(r.id, "location", v)}
                    isSelected={!previewMode && selectedId === `geetham-rev-loc-${r.id}`}
                    onSelect={setSelectedId}
                    previewMode={previewMode}
                    singleLine
                    tag="span"
                    className="text-xs text-[#2d7738] font-medium block"
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ─────────────────────────────────────────────────────────────────────────────
   7. GEETHAM LOCATIONS BLOCK
   17 Outlets across Chennai City + Hotline Cards
───────────────────────────────────────────────────────────────────────────── */
export function GeethamLocationsBlock({ block = {}, onUpdate, previewMode = false }) {
  const [selectedId, setSelectedId] = useState(null);
  const [openTooltipIdx, setOpenTooltipIdx] = useState(null);
  const tooltipRef = useRef(null);

  // Initialize locations with fallback to CHENNAI_LOCATIONS
  const locations = useMemo(() => {
    if (Array.isArray(block.locations) && block.locations.length > 0) {
      return block.locations;
    }
    return CHENNAI_LOCATIONS.map((loc) => ({ ...loc, link: "" }));
  }, [block.locations]);

  const [selectedOutlet, setSelectedOutlet] = useState(() => locations[0] || CHENNAI_LOCATIONS[0]);

  // Keep selectedOutlet synced if locations update
  useEffect(() => {
    if (selectedOutlet) {
      const match = locations.find((l) => l.name === selectedOutlet.name);
      if (match) setSelectedOutlet(match);
      else if (locations.length > 0) setSelectedOutlet(locations[0]);
    }
  }, [locations]);

  // Close tooltip on outside click
  useEffect(() => {
    if (openTooltipIdx === null) return;
    const handleClickOutside = (e) => {
      if (tooltipRef.current && !tooltipRef.current.contains(e.target)) {
        setOpenTooltipIdx(null);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [openTooltipIdx]);

  const updateField = (key, val) => {
    onUpdate?.({ ...(block || {}), [key]: val });
  };

  const updateLocation = (idx, patch) => {
    const updated = locations.map((loc, i) => (i === idx ? { ...loc, ...patch } : loc));
    updateField("locations", updated);
    if (selectedOutlet && (selectedOutlet.name === locations[idx]?.name || selectedOutlet === locations[idx])) {
      setSelectedOutlet({ ...locations[idx], ...patch });
    }
  };

  const getTooltipAlignClass = (idx) => {
    const col6 = idx % 6;
    if (col6 === 0) return "left-0 translate-x-0";
    if (col6 >= 4) return "right-0 left-auto translate-x-0";
    return "left-1/2 -translate-x-1/2";
  };

  const getArrowAlignClass = (idx) => {
    const col6 = idx % 6;
    if (col6 === 0) return "left-6";
    if (col6 >= 4) return "right-6";
    return "left-1/2 -translate-x-1/2";
  };

  const subtitle = block.subtitle ?? "VISIT US";
  const title = block.title ?? "Find Geetham Near You";
  const desc = block.desc ?? "Serving Chennai with authentic vegetarian warmth across 17 landmark locations.";

  return (
    <section
      id="geetham-locations"
      data-custom-color="true"
      data-no-white-override="true"
      className="py-16 sm:py-24 bg-[#fffdfa] w-full max-w-full overflow-visible font-['Poppins'] break-words border-b border-gray-100"
    >
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <ToolkitText
            id="geetham-loc-sub"
            label="Locations Subtitle"
            value={subtitle}
            onChange={(v) => updateField("subtitle", v)}
            isSelected={!previewMode && selectedId === "geetham-loc-sub"}
            onSelect={setSelectedId}
            previewMode={previewMode}
            singleLine
            tag="span"
            className="text-xs sm:text-sm font-bold tracking-[2px] uppercase text-[#e0561b] mb-2 block"
          />

          <ToolkitText
            id="geetham-loc-title"
            label="Locations Title"
            value={title}
            onChange={(v) => updateField("title", v)}
            isSelected={!previewMode && selectedId === "geetham-loc-title"}
            onSelect={setSelectedId}
            previewMode={previewMode}
            singleLine
            tag="h2"
            className="text-3xl sm:text-5xl font-black font-['Playfair_Display'] text-[#1a4722] mb-4 block"
          />

          <ToolkitText
            id="geetham-loc-desc"
            label="Locations Description"
            value={desc}
            onChange={(v) => updateField("desc", v)}
            isSelected={!previewMode && selectedId === "geetham-loc-desc"}
            onSelect={setSelectedId}
            previewMode={previewMode}
            singleLine
            tag="p"
            className="text-[#585858] text-sm sm:text-base leading-relaxed block"
          />
        </div>

        {/* 17 Locations Grid with Editable Text & Custom Tooltip Link Manager */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3 mb-12 relative">
          {locations.map((loc, idx) => {
            const isSelected = selectedOutlet?.name === loc.name;
            const isTooltipOpen = openTooltipIdx === idx;
            const hasLink = Boolean(loc.link && String(loc.link).trim());

            return (
              <div key={idx} className="relative group">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedOutlet(loc);
                    if (previewMode && hasLink) {
                      window.open(loc.link, "_blank", "noopener,noreferrer");
                    }
                  }}
                  className={`w-full p-3 rounded-xl text-center text-xs font-bold transition-all cursor-pointer border relative min-h-[76px] flex flex-col items-center justify-center ${
                    isSelected
                      ? "bg-[#2d7738] text-white border-[#2d7738] shadow-md scale-105"
                      : "bg-white hover:bg-emerald-50 text-stone-700 border-gray-200"
                  }`}
                  title={
                    previewMode
                      ? hasLink
                        ? `${loc.name} — Click to visit: ${loc.link}`
                        : `${loc.name} — Click to view details`
                      : hasLink
                      ? `External link: ${loc.link}`
                      : "Click to select outlet"
                  }
                >
                  <MapPin className="w-4 h-4 mx-auto mb-1 opacity-80 shrink-0" />

                  {/* Editable text in builder, plain text in preview */}
                  {!previewMode ? (
                    <input
                      type="text"
                      value={loc.name}
                      onChange={(e) => updateLocation(idx, { name: e.target.value })}
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedOutlet(loc);
                      }}
                      className={`w-full text-center bg-transparent border-b border-dashed border-transparent hover:border-emerald-300 focus:border-emerald-500 focus:bg-white focus:text-stone-900 rounded px-1 py-0.5 outline-none font-bold text-xs transition-colors ${
                        isSelected ? "text-white focus:text-stone-900" : "text-stone-700"
                      }`}
                      placeholder="Location name"
                      title="Click to edit location text"
                    />
                  ) : (
                    <span className="truncate block max-w-full">{loc.name}</span>
                  )}

                  {/* Indicator badge if external link is attached */}
                  {hasLink && (
                    <span
                      className={`absolute bottom-1 right-1.5 flex items-center ${
                        isSelected ? "text-emerald-200" : "text-emerald-600"
                      }`}
                      title={`Linked to: ${loc.link}`}
                    >
                      <ExternalLink className="w-2.5 h-2.5" />
                    </span>
                  )}
                </button>

                {/* Edit Link Tooltip Trigger Button (shown in Editor mode) */}
                {!previewMode && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setOpenTooltipIdx(isTooltipOpen ? null : idx);
                    }}
                    title={hasLink ? `Edit external link: ${loc.link}` : "Add external link to button"}
                    className={`absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full flex items-center justify-center shadow-xs transition-all z-20 cursor-pointer ${
                      hasLink
                        ? "bg-emerald-600 text-white hover:bg-emerald-700 ring-2 ring-white"
                        : "bg-white hover:bg-emerald-50 text-stone-500 hover:text-emerald-700 border border-stone-200 opacity-70 group-hover:opacity-100"
                    }`}
                  >
                    <Link2 className="w-2.5 h-2.5" />
                  </button>
                )}

                {/* Custom Tooltip Popover for adding/editing external link */}
                {!previewMode && isTooltipOpen && (
                  <div
                    ref={tooltipRef}
                    onClick={(e) => e.stopPropagation()}
                    className={`absolute z-50 bottom-full mb-2 w-72 max-w-[calc(100vw-2rem)] bg-white rounded-2xl shadow-2xl border border-emerald-200 p-3.5 text-left animate-in fade-in zoom-in-95 duration-150 ${getTooltipAlignClass(
                      idx
                    )}`}
                  >
                    <div className="flex items-center justify-between pb-2 mb-2 border-b border-stone-100">
                      <div className="flex items-center gap-1.5 text-xs font-bold text-stone-900">
                        <Link2 className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Button External Link</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setOpenTooltipIdx(null)}
                        className="w-5 h-5 rounded-md hover:bg-stone-100 flex items-center justify-center text-stone-400 hover:text-stone-700 cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="space-y-2.5 text-xs">
                      <div>
                        <label className="text-[10.5px] font-bold text-stone-500 uppercase tracking-wider block mb-1">
                          Button Text
                        </label>
                        <input
                          type="text"
                          value={loc.name}
                          onChange={(e) => updateLocation(idx, { name: e.target.value })}
                          className="w-full text-xs px-2.5 py-1.5 border border-stone-200 rounded-lg focus:border-emerald-500 focus:ring-1 focus:ring-emerald-400 outline-none font-medium text-stone-800"
                          placeholder="e.g. Mount Road"
                        />
                      </div>

                      <div>
                        <div className="flex items-center justify-between mb-1">
                          <label className="text-[10.5px] font-bold text-stone-500 uppercase tracking-wider block">
                            External Link URL
                          </label>
                          {hasLink && (
                            <a
                              href={loc.link}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-[10px] text-emerald-600 hover:underline flex items-center gap-0.5 font-semibold"
                            >
                              Test Link ↗
                            </a>
                          )}
                        </div>
                        <div className="relative">
                          <input
                            type="url"
                            value={loc.link || ""}
                            onChange={(e) => updateLocation(idx, { link: e.target.value })}
                            className="w-full text-xs pl-7 pr-2.5 py-1.5 border border-stone-200 rounded-lg focus:border-emerald-500 focus:ring-1 focus:ring-emerald-400 outline-none font-medium text-stone-800"
                            placeholder="https://maps.google.com/..."
                          />
                          <Globe className="w-3.5 h-3.5 text-stone-400 absolute left-2 top-1/2 -translate-y-1/2" />
                        </div>
                        <p className="text-[9.5px] text-stone-400 mt-1">
                          Visitors clicking this button can open this external link in a new tab.
                        </p>
                      </div>

                      {/* Quick Presets & Actions */}
                      <div className="flex items-center justify-between pt-1 gap-2 border-t border-stone-100">
                        <button
                          type="button"
                          onClick={() => {
                            const query = `Geetham Veg ${loc.name} Chennai`;
                            const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
                            updateLocation(idx, { link: mapsUrl });
                          }}
                          className="text-[10.5px] px-2 py-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 rounded-lg font-medium transition-colors flex items-center gap-1 cursor-pointer"
                        >
                          <MapPin className="w-3 h-3 text-emerald-600" />
                          <span>Auto Maps URL</span>
                        </button>

                        <div className="flex items-center gap-1.5">
                          {hasLink && (
                            <button
                              type="button"
                              onClick={() => updateLocation(idx, { link: "" })}
                              className="text-[10.5px] px-2 py-1 bg-stone-100 hover:bg-stone-200 text-stone-600 rounded-lg font-medium transition-colors cursor-pointer"
                            >
                              Clear
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => setOpenTooltipIdx(null)}
                            className="text-[10.5px] px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-semibold transition-colors flex items-center gap-1 cursor-pointer"
                          >
                            <Check className="w-3 h-3" />
                            <span>Done</span>
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Popover Arrow */}
                    <div
                      className={`absolute top-full -mt-1 w-3 h-3 bg-white border-r border-b border-emerald-200 rotate-45 ${getArrowAlignClass(
                        idx
                      )}`}
                    />
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Selected Outlet Spotlight Card */}
        {selectedOutlet && (
          <div className="max-w-2xl mx-auto p-6 sm:p-8 bg-white rounded-2xl border border-emerald-100 shadow-lg text-center">
            <h4 className="text-xl font-bold text-gray-900 font-['Playfair_Display'] mb-2">
              Geetham Veg — {selectedOutlet.name}
            </h4>
            <p className="text-sm text-stone-600 mb-4">{selectedOutlet.address}</p>
            <div className="flex flex-wrap items-center justify-center gap-4 text-xs font-semibold">
              <a
                href={`tel:${selectedOutlet.phone}`}
                className="px-4 py-2 rounded-full bg-emerald-50 text-[#2d7738] hover:bg-[#2d7738] hover:text-white transition-colors flex items-center gap-1.5"
              >
                <Phone className="w-3.5 h-3.5" /> Call: {selectedOutlet.phone}
              </a>
              <span className="px-4 py-2 rounded-full bg-orange-50 text-[#e0561b] flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5" /> 6:00 AM – 12:00 AM
              </span>
              {selectedOutlet.link && (
                <a
                  href={selectedOutlet.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2 rounded-full bg-emerald-600 text-white hover:bg-emerald-700 shadow-xs transition-colors flex items-center gap-1.5"
                >
                  <ExternalLink className="w-3.5 h-3.5" /> Open External Link / Map
                </a>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

/* ─────────────────────────────────────────────────────────────────────────────
   8. GEETHAM SITE FOOTER
   Official geethamveg.com footer: story, quick links, contact, social, legal
───────────────────────────────────────────────────────────────────────────── */
export function GeethamSiteFooter({
  siteName = "Geetham Veg Restaurant",
  previewMode = false,
  footerData = {},
  onUpdateFooter
}) {
  const [selectedId, setSelectedId] = useState(null);

  const updateFooterField = (field, val) => {
    onUpdateFooter?.({ ...(footerData || {}), [field]: val });
  };

  const aboutText =
    footerData?.aboutText ??
    "Geetham Veg is Chennai’s iconic South Indian vegetarian destination. Serving purity, tradition, and uncompromising taste across 17 thriving locations.";

  const hotlineTitle = footerData?.hotlineTitle ?? "Order Hotline";
  const hotlineNum = footerData?.hotlineNum ?? "73972 22111";
  const whatsappNum = footerData?.whatsappNum ?? "73976 23777";
  const emailText = footerData?.emailText ?? "support@geethamveg.com";

  const copyright =
    footerData?.copyright ??
    `Copyright ${new Date().getFullYear()} © Geetham Veg. All Rights Reserved. Namma Chennai Namma Geetham.`;

  const scrollToSection = (id) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <footer
      id="geetham-contact"
      data-custom-color="true"
      data-no-white-override="true"
      className="w-full max-w-full overflow-hidden bg-[#0b1320] text-stone-300 pt-16 pb-10 border-t border-emerald-950 font-['Poppins'] break-words"
    >
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-10 pb-12 border-b border-gray-800">
          {/* Col 1: Brand Info (4 cols) */}
          <div className="lg:col-span-4 min-w-0">
            <div className="mb-4">
              <GeethamEditableImage
                src={footerData?.logo || GEETHAM_ASSETS.logo}
                alt={siteName}
                label="Footer Logo"
                className="h-12 w-auto object-contain brightness-0 invert"
                previewMode={previewMode}
                onImageChange={(newLogo) => updateFooterField("logo", newLogo)}
              />
            </div>

            <ToolkitText
              id="geetham-foot-about"
              label="Footer About"
              value={aboutText}
              onChange={(v) => updateFooterField("aboutText", v)}
              isSelected={!previewMode && selectedId === "geetham-foot-about"}
              onSelect={setSelectedId}
              previewMode={previewMode}
              singleLine={false}
              tag="p"
              className="text-xs sm:text-sm text-stone-400 leading-relaxed mb-6 block"
            />

            <div className="flex items-center gap-3">
              <a
                href="https://www.facebook.com/geethamveg/"
                target="_blank"
                rel="noreferrer"
                className="w-9 h-9 rounded-full bg-white/10 hover:bg-[#2d7738] flex items-center justify-center text-white transition-colors"
              >
                <Facebook className="w-4 h-4" />
              </a>
              <a
                href="https://www.instagram.com/geethamveg/"
                target="_blank"
                rel="noreferrer"
                className="w-9 h-9 rounded-full bg-white/10 hover:bg-[#2d7738] flex items-center justify-center text-white transition-colors"
              >
                <Instagram className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Col 2: Navigation Links (2 cols) */}
          <div className="lg:col-span-2 min-w-0">
            <h4 className="text-xs font-bold uppercase tracking-widest text-emerald-400 mb-4 font-['Poppins']">
              Quick Links
            </h4>
            <ul className="space-y-2.5 p-0 m-0 list-none text-xs sm:text-sm">
              {GEETHAM_NAV_LINKS.map((link) => (
                <li key={link.id}>
                  <button
                    type="button"
                    onClick={() => scrollToSection(link.id)}
                    className="text-stone-400 hover:text-white transition-colors cursor-pointer"
                  >
                    {link.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Col 3: Prime Locations (3 cols) */}
          <div className="lg:col-span-3 min-w-0">
            <h4 className="text-xs font-bold uppercase tracking-widest text-emerald-400 mb-4 font-['Poppins']">
              Our Locations
            </h4>
            <ul className="space-y-2 p-0 m-0 list-none text-xs text-stone-400">
              <li>• T. Nagar (Pondy Bazaar)</li>
              <li>• Anna Nagar (Roundtana)</li>
              <li>• Velachery (100 Feet Bypass)</li>
              <li>• OMR (Thoraipakkam &amp; Navalur)</li>
              <li>• Porur &amp; Ashok Nagar</li>
              <li>• ECR &amp; Injambakkam</li>
            </ul>
          </div>

          {/* Col 4: Contact & Delivery (3 cols) */}
          <div className="lg:col-span-3 min-w-0">
            <ToolkitText
              id="geetham-foot-hotline-title"
              label="Hotline Title"
              value={hotlineTitle}
              onChange={(v) => updateFooterField("hotlineTitle", v)}
              isSelected={!previewMode && selectedId === "geetham-foot-hotline-title"}
              onSelect={setSelectedId}
              previewMode={previewMode}
              singleLine
              tag="h4"
              className="text-xs font-bold uppercase tracking-widest text-emerald-400 mb-4 font-['Poppins'] block"
            />

            <div className="space-y-3 text-xs text-stone-300">
              <div className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-[#e0561b]" />
                <ToolkitText
                  id="geetham-foot-phone"
                  label="Phone Number"
                  value={hotlineNum}
                  onChange={(v) => updateFooterField("hotlineNum", v)}
                  isSelected={!previewMode && selectedId === "geetham-foot-phone"}
                  onSelect={setSelectedId}
                  previewMode={previewMode}
                  singleLine
                  tag="span"
                />
              </div>

              <div className="flex items-center gap-2">
                <MessageCircle className="w-4 h-4 text-emerald-400" />
                <ToolkitText
                  id="geetham-foot-whatsapp"
                  label="WhatsApp Number"
                  value={whatsappNum}
                  onChange={(v) => updateFooterField("whatsappNum", v)}
                  isSelected={!previewMode && selectedId === "geetham-foot-whatsapp"}
                  onSelect={setSelectedId}
                  previewMode={previewMode}
                  singleLine
                  tag="span"
                />
              </div>

              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-amber-400" />
                <span>6:00 AM – 12:00 AM (Open Daily)</span>
              </div>
            </div>
          </div>
        </div>

        {/* Copyright */}
        <div className="pt-8 text-center text-xs text-stone-500 font-['Poppins']">
          <ToolkitText
            id="geetham-foot-copy"
            label="Copyright Text"
            value={copyright}
            onChange={(v) => updateFooterField("copyright", v)}
            isSelected={!previewMode && selectedId === "geetham-foot-copy"}
            onSelect={setSelectedId}
            previewMode={previewMode}
            singleLine
            tag="p"
            className="text-center block text-stone-500 text-xs"
          />
        </div>
      </div>
    </footer>
  );
}
