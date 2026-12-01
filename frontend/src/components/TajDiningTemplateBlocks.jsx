import React, { useState, useEffect } from "react";
import ToolkitImage, { AddPictureCard } from "./ToolkitImage.jsx";
import ToolkitText from "./ToolkitText.jsx";
import {
  Search, Calendar, Clock, Users, MapPin, Phone, Mail, Award,
  Sparkles, Star, ChevronDown, ChevronRight, Check, X, ShieldCheck,
  UtensilsCrossed, Wine, Coffee, Compass, ExternalLink, Heart,
  Flame, Filter, ArrowRight, Info, Eye, Camera, Trash2, Crown
} from "lucide-react";

// ─────────────────────────────────────────────────────────────
// TAJ SIGNATURE CURATED PRESETS LIBRARY
// ─────────────────────────────────────────────────────────────
export const TAJ_DINING_PRESETS = [
  {
    category: "Signature Landmarks",
    images: [
      {
        url: "https://images.unsplash.com/photo-1544025162-d76694265947?q=80&w=1600&auto=format&fit=crop",
        label: "Grand Palace Dining Hall",
        description: "Opulent chandeliers and regal Taj banquet service"
      },
      {
        url: "https://images.unsplash.com/photo-1579871494447-9811cf80d66c?q=80&w=1200&auto=format&fit=crop",
        label: "Wasabi by Morimoto",
        description: "Contemporary Japanese sushi and robata artistry"
      },
      {
        url: "https://images.unsplash.com/photo-1582878826629-29b7ad1cdc43?q=80&w=1200&auto=format&fit=crop",
        label: "Golden Dragon Chinese",
        description: "India's first authentic Sichuan and Cantonese dining landmark"
      },
      {
        url: "https://images.unsplash.com/photo-1585937421612-70a008356fbe?q=80&w=1200&auto=format&fit=crop",
        label: "Varq Haute Indian",
        description: "Precious gold leaf and modern Indian gastronomic brilliance"
      },
      {
        url: "https://images.unsplash.com/photo-1550966871-3ed3cdb5ed0c?q=80&w=1200&auto=format&fit=crop",
        label: "Machan Forest Dining",
        description: "Iconic all-day dining surrounded by natural greenery"
      }
    ]
  },
  {
    category: "Culinary Masterpieces",
    images: [
      {
        url: "https://images.unsplash.com/photo-1563245372-f21724e3856d?q=80&w=1200&auto=format&fit=crop",
        label: "Imperial Dim Sum Feast",
        description: "House of Ming steamed crystal dumplings and jasmine tea"
      },
      {
        url: "https://images.unsplash.com/photo-1610057099443-fde8c4d50f91?q=80&w=1200&auto=format&fit=crop",
        label: "Southern Spice Thali",
        description: "Heritage Chettinad, Malabar and Travancore royal delicacies"
      },
      {
        url: "https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?q=80&w=1200&auto=format&fit=crop",
        label: "Coastal Karavalli Lobster",
        description: "Fresh coastal catches simmered in roasted coconut spices"
      },
      {
        url: "https://images.unsplash.com/photo-1559847844-5315695dadae?q=80&w=1200&auto=format&fit=crop",
        label: "Thai Pavilion Curries",
        description: "Lemongrass and kaffir lime infused authentic royal Thai banquet"
      },
      {
        url: "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?q=80&w=1200&auto=format&fit=crop",
        label: "Loya Fireside Kababs",
        description: "Rustic Trans-Indus culinary traditions and slow-cooked tandoori"
      }
    ]
  },
  {
    category: "Palace & Heritage Experiences",
    images: [
      {
        url: "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?q=80&w=1200&auto=format&fit=crop",
        label: "Sea Lounge High Tea",
        description: "Traditional scones and first-flush Darjeeling tea overlooking the sea"
      },
      {
        url: "https://images.unsplash.com/photo-1519671482749-fd09be7ccebf?q=80&w=1200&auto=format&fit=crop",
        label: "Udaipur Palace Ramparts",
        description: "Candlelit romantic dining under stars at Lake Pichola"
      },
      {
        url: "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?q=80&w=1200&auto=format&fit=crop",
        label: "Private Poolside Cabana",
        description: "Secluded bespoke dining with dedicated royal butler"
      },
      {
        url: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?q=80&w=1600&auto=format&fit=crop",
        label: "Chandelier Fine Dining",
        description: "Intimate silver-service banquet table"
      }
    ]
  },
  {
    category: "Master Chefs & Cellars",
    images: [
      {
        url: "https://images.unsplash.com/photo-1577219491135-ce391730fb2c?q=80&w=800&auto=format&fit=crop",
        label: "Executive Master Chef",
        description: "Pioneering culinary excellence and Michelin technique"
      },
      {
        url: "https://images.unsplash.com/photo-1583394293214-28ded15ee548?q=80&w=800&auto=format&fit=crop",
        label: "Indian Gastronomy Specialist",
        description: "Curating authentic regional spices and forgotten recipes"
      },
      {
        url: "https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?q=80&w=800&auto=format&fit=crop",
        label: "Sommelier & Reserve Wine Cellar",
        description: "World-class vintages curated to elevate every course"
      },
      {
        url: "https://images.unsplash.com/photo-1504674900247-0877df9cc836?q=80&w=1200&auto=format&fit=crop",
        label: "Qmin Gourmet Feast",
        description: "Taj dining hospitality delivered to home residences"
      }
    ]
  }
];

// ─────────────────────────────────────────────────────────────
// TAJ SIGNATURE RESTAURANTS DATA
// ─────────────────────────────────────────────────────────────
export const TAJ_RESTAURANTS_DATA = [
  {
    id: "wasabi-mumbai",
    name: "Wasabi by Morimoto",
    hotel: "The Taj Mahal Palace, Mumbai",
    city: "Mumbai",
    cuisine: "Contemporary Japanese",
    cuisineCategory: "japanese",
    type: "Fine Dining",
    tagline: "Iron Chef Masaharu Morimoto's legendary Japanese culinary artistry.",
    image: "https://images.unsplash.com/photo-1579871494447-9811cf80d66c?q=80&w=1200&auto=format&fit=crop",
    acclaim: "Asia's 50 Best Restaurants",
    rating: "4.9",
    reviewsCount: 1420,
    priceRange: "₹₹₹₹",
    dressCode: "Elegant Casual",
    timings: "Lunch: 12:30 PM – 2:45 PM | Dinner: 7:00 PM – 11:30 PM",
    signatureDishes: ["Whitefish Carpaccio with Hot Oil", "Black Cod Miso", "Kobe Beef Teppanyaki", "Wasabi Crème Brûlée"],
    description: "Perched gracefully in The Taj Mahal Palace overlooking the Arabian Sea, Wasabi by Morimoto offers authentic ingredients flown in fresh from Tokyo's Toyosu Market, crafted into gastronomic wonders."
  },
  {
    id: "golden-dragon-mumbai",
    name: "Golden Dragon",
    hotel: "The Taj Mahal Palace, Mumbai",
    city: "Mumbai",
    cuisine: "Sichuan & Cantonese",
    cuisineCategory: "chinese",
    type: "Fine Dining",
    tagline: "India's pioneer of authentic Sichuan and Cantonese dining since 1973.",
    image: "https://images.unsplash.com/photo-1582878826629-29b7ad1cdc43?q=80&w=1200&auto=format&fit=crop",
    acclaim: "Heritage Landmark Since 1973",
    rating: "4.8",
    reviewsCount: 1890,
    priceRange: "₹₹₹₹",
    dressCode: "Smart Casual",
    timings: "Lunch: 12:30 PM – 2:45 PM | Dinner: 7:00 PM – 11:45 PM",
    signatureDishes: ["Peking Duck Carved Tableside", "Lobster in Butter Garlic Sauce", "Steamed Dim Sum Baskets", "Sichuan Mala Prawns"],
    description: "Golden Dragon introduced authentic Chinese regional dining to India over five decades ago. Witness master chefs at the live dim sum kitchen and flaming woks."
  },
  {
    id: "varq-delhi",
    name: "Varq",
    hotel: "Taj Mahal Hotel, New Delhi",
    city: "New Delhi",
    cuisine: "Modern Indian Haute Cuisine",
    cuisineCategory: "indian",
    type: "Fine Dining",
    tagline: "Precious edible silver and gold leaf framing modern Indian gastronomy.",
    image: "https://images.unsplash.com/photo-1585937421612-70a008356fbe?q=80&w=1200&auto=format&fit=crop",
    acclaim: "Michelin-Recognized Masterpiece",
    rating: "4.9",
    reviewsCount: 2150,
    priceRange: "₹₹₹₹",
    dressCode: "Formals / Elegant",
    timings: "Lunch: 12:30 PM – 3:00 PM | Dinner: 7:00 PM – 11:30 PM",
    signatureDishes: ["Varqui Crab with Filo Pastry", "Martaban Ka Meat", "Atta Raan Carved Tableside", "24K Gold Jalebi Caviar"],
    description: "Named after the delicate edible silver leaf adorning royal Indian sweets, Varq pairs traditional culinary treasures with contemporary fine dining aesthetics and Anjolie Ela Menon artworks."
  },
  {
    id: "machan-delhi",
    name: "Machan",
    hotel: "Taj Mahal Hotel, New Delhi",
    city: "New Delhi",
    cuisine: "International & Forest Fare",
    cuisineCategory: "international",
    type: "All-Day Dining",
    tagline: "The capital's beloved culinary sanctuary inspired by India's wildlife reserves.",
    image: "https://images.unsplash.com/photo-1550966871-3ed3cdb5ed0c?q=80&w=1200&auto=format&fit=crop",
    acclaim: "Iconic All-Day Landmark",
    rating: "4.8",
    reviewsCount: 3200,
    priceRange: "₹₹₹",
    dressCode: "Casual Sophistication",
    timings: "24 Hours All-Day Dining",
    signatureDishes: ["Machan Signature Bull's Eye", "Prawn Cocktail", "Kathi Kebab Rolls", "Classic Club Sandwich"],
    description: "Since 1978, Machan has been the meeting place of statesmen, dignitaries, and gourmands. Its forest-themed interiors celebrate nature while offering world-class comfort gastronomy."
  },
  {
    id: "southern-spice-chennai",
    name: "Southern Spice",
    hotel: "Taj Coromandel, Chennai",
    city: "Chennai",
    cuisine: "Royal South Indian",
    cuisineCategory: "indian",
    type: "Fine Dining",
    tagline: "A temple of South Indian culinary heritage steeped in royal traditions.",
    image: "https://images.unsplash.com/photo-1610057099443-fde8c4d50f91?q=80&w=1200&auto=format&fit=crop",
    acclaim: "World's Best South Indian Restaurant",
    rating: "4.9",
    reviewsCount: 2410,
    priceRange: "₹₹₹₹",
    dressCode: "Traditional / Elegant Casual",
    timings: "Lunch: 12:30 PM – 3:00 PM | Dinner: 7:00 PM – 11:30 PM",
    signatureDishes: ["Kozhi Melagu Chettinad", "Alleppey Fish Curry", "Banana Leaf Roasted Urulai", "Elaneer Payasam"],
    description: "Designed like a Chola dynasty palace with silver leaf pillars and bronze temple bells, Southern Spice curates ancestral recipes from Tamil Nadu, Kerala, Andhra Pradesh, and Karnataka."
  },
  {
    id: "house-of-ming-delhi",
    name: "House of Ming",
    hotel: "Taj Mahal Hotel, New Delhi",
    city: "New Delhi",
    cuisine: "Imperial Cantonese & Sichuan",
    cuisineCategory: "chinese",
    type: "Fine Dining",
    tagline: "Regal Chinese banquets curated for royalty and global heads of state.",
    image: "https://images.unsplash.com/photo-1563245372-f21724e3856d?q=80&w=1200&auto=format&fit=crop",
    acclaim: "Presidential Dining Sanctuary",
    rating: "4.8",
    reviewsCount: 1670,
    priceRange: "₹₹₹₹",
    dressCode: "Formal / Smart Casual",
    timings: "Lunch: 12:30 PM – 3:00 PM | Dinner: 7:00 PM – 11:45 PM",
    signatureDishes: ["Truffle Edamame Dumplings", "Crispy Aromatic Duck with Pancakes", "Wok-Tossed Lobster in XO Sauce", "Imperial Jasmine Tea Infusions"],
    description: "Featuring Empress Dowager Cixi inspired jade interiors and ceremonial tea rituals, House of Ming delivers sublime multiregional Chinese gastronomy."
  },
  {
    id: "karavalli-bengaluru",
    name: "Karavalli",
    hotel: "The Gateway Hotel, Bengaluru",
    city: "Bengaluru",
    cuisine: "Coastal & Mangalorean",
    cuisineCategory: "coastal",
    type: "Fine Dining",
    tagline: "India's celebrated temple of coastal seafood and backwater heritage.",
    image: "https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?q=80&w=1200&auto=format&fit=crop",
    acclaim: "Top 100 Restaurants in Asia",
    rating: "4.9",
    reviewsCount: 2980,
    priceRange: "₹₹₹₹",
    dressCode: "Casual Elegance",
    timings: "Lunch: 12:30 PM – 3:00 PM | Dinner: 7:00 PM – 11:30 PM",
    signatureDishes: ["Kane Rava Fry", "Tiger Prawn Roast", "Mangalorean Mutton Sukka", "Malabar Appams with Stew"],
    description: "Nestled beneath sprawling tamarind trees in an authentic Mangalorean ancestral house, Karavalli honors traditional matriarchal recipes preserved over generations."
  },
  {
    id: "sea-lounge-mumbai",
    name: "Sea Lounge",
    hotel: "The Taj Mahal Palace, Mumbai",
    city: "Mumbai",
    cuisine: "Afternoon High Tea & Continental",
    cuisineCategory: "international",
    type: "Heritage Lounge",
    tagline: "The legendary High Tea institution overlooking the Gateway of India.",
    image: "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?q=80&w=1200&auto=format&fit=crop",
    acclaim: "120-Year Heritage Institution",
    rating: "4.9",
    reviewsCount: 3800,
    priceRange: "₹₹₹",
    dressCode: "Smart Casual",
    timings: "All Day: 11:00 AM – 11:00 PM | High Tea: 3:30 PM – 6:30 PM",
    signatureDishes: ["Maharaja Afternoon Tea Tier", "Bombay Bhelpuri & Sev Puri", "English Scones with Clotted Cream", "Taj Signature Masala Chai"],
    description: "With live classical piano melodies and panoramic vistas of historic ships sailing through Mumbai harbour, Sea Lounge is an unmissable colonial luxury tradition."
  },
  {
    id: "loya-delhi",
    name: "Loya",
    hotel: "Taj Palace, New Delhi",
    city: "New Delhi",
    cuisine: "Trans-Indus & Fireside Feasts",
    cuisineCategory: "indian",
    type: "Fine Dining",
    tagline: "A dramatic ode to the rustic heartlands and rivers of northern frontiers.",
    image: "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?q=80&w=1200&auto=format&fit=crop",
    acclaim: "Times Food & Nightlife Icon",
    rating: "4.9",
    reviewsCount: 1350,
    priceRange: "₹₹₹₹",
    dressCode: "Elegant",
    timings: "Dinner Only: 7:00 PM – 11:45 PM",
    signatureDishes: ["Loya Sikandari Raan", "Dhungar Tandoori Jheenga", "Haleem with Gold Flakes", "Badam Halwa Tart"],
    description: "Loya journeys through the historical trade routes from the foothills of the Himalayas to the plains of Punjab, cooking over wood embers and unglazed clay pots."
  },
  {
    id: "thai-pavilion-gurugram",
    name: "Thai Pavilion",
    hotel: "Taj City Centre, Gurugram",
    city: "Gurugram",
    cuisine: "Royal Thai Cuisine",
    cuisineCategory: "pan-asian",
    type: "Fine Dining",
    tagline: "The authentic soul of Siam, perfected by royal palace trained chefs.",
    image: "https://images.unsplash.com/photo-1559847844-5315695dadae?q=80&w=1200&auto=format&fit=crop",
    acclaim: "Best Thai Restaurant in India",
    rating: "4.8",
    reviewsCount: 1540,
    priceRange: "₹₹₹₹",
    dressCode: "Smart Casual",
    timings: "Lunch: 12:30 PM – 3:00 PM | Dinner: 7:00 PM – 11:30 PM",
    signatureDishes: ["Tom Yum Goong", "Crispy Soft Shell Crab in Garlic Pepper", "Massaman Curry with Tenderloin", "Tub Tim Krob Water Chestnuts"],
    description: "Recognized as India's first authentic Thai fine dining destination, Thai Pavilion sources aromatic galangal, Thai basil, and bird's eye chilies directly from Bangkok gardens."
  }
];

// ─────────────────────────────────────────────────────────────
// TAJ EDITABLE TEXT (Powered by ToolkitText + HeroElementToolbar)
// ─────────────────────────────────────────────────────────────
export function TajEditableText({
  id,
  defaultText = "",
  block = {},
  onUpdate = () => {},
  previewMode = true,
  as = "p",
  className = "",
  style = {},
  label,
  singleLine = false,
}) {
  const currentText = block?.[id] !== undefined ? block[id] : defaultText;
  const currentAlign = block?.[`${id}_align`] || "left";
  const currentColor = block?.[`${id}_color`] || null;
  const currentScale = block?.[`${id}_scale`] !== undefined ? block[`${id}_scale`] : 1;
  const currentPos = block?.[`${id}_pos`] || null;
  const currentLock = block?.[`${id}_lock`] || false;

  const handleUpdate = (updatedId, val) => {
    onUpdate?.({
      ...(block || {}),
      [updatedId]: val,
    });
  };

  const handleAlignChange = (newAlign) => {
    onUpdate?.({
      ...(block || {}),
      [`${id}_align`]: newAlign,
    });
  };

  const handleColorChange = (newColor) => {
    onUpdate?.({
      ...(block || {}),
      [`${id}_color`]: newColor,
    });
  };

  const handleScaleChange = (newScale) => {
    onUpdate?.({
      ...(block || {}),
      [`${id}_scale`]: newScale,
    });
  };

  const handlePositionChange = (newPos) => {
    onUpdate?.({
      ...(block || {}),
      [`${id}_pos`]: newPos,
    });
  };

  const handleLockChange = (newLock) => {
    onUpdate?.({
      ...(block || {}),
      [`${id}_lock`]: newLock,
    });
  };

  return (
    <ToolkitText
      id={id}
      label={label || id}
      text={currentText}
      onUpdate={handleUpdate}
      align={currentAlign}
      onAlignChange={handleAlignChange}
      color={currentColor}
      onColorChange={handleColorChange}
      scale={currentScale}
      onScaleChange={handleScaleChange}
      position={currentPos}
      onPositionChange={handlePositionChange}
      isLocked={currentLock}
      onLockChange={handleLockChange}
      previewMode={previewMode}
      as={as}
      className={className}
      style={style}
      singleLine={singleLine}
    />
  );
}

// ─────────────────────────────────────────────────────────────
// TAJ EDITABLE IMAGE (Change Photo, Remove Image, Presets)
// ─────────────────────────────────────────────────────────────
export function TajEditableImage({
  id,
  src,
  defaultSrc,
  label = "Photo",
  block = {},
  onUpdate = () => {},
  previewMode = true,
  className = "",
  containerClassName = "",
  aspectRatio = "16:9",
  presets = TAJ_DINING_PRESETS,
  allowRemove = true,
}) {
  const currentSrc = block?.[id] !== undefined ? block[id] : src || defaultSrc;

  const handleImageChange = (newUrl) => {
    onUpdate?.({
      ...(block || {}),
      [id]: newUrl || "",
    });
  };

  const handleRemove = () => {
    onUpdate?.({
      ...(block || {}),
      [id]: "",
    });
  };

  return (
    <ToolkitImage
      id={id}
      src={currentSrc}
      defaultSrc={defaultSrc}
      label={label}
      onImageChange={handleImageChange}
      onRemove={handleRemove}
      allowRemove={allowRemove}
      previewMode={previewMode}
      className={className}
      containerClassName={containerClassName}
      aspectRatio={aspectRatio}
      presets={presets}
    />
  );
}

// ─────────────────────────────────────────────────────────────
// 1. TAJ SITE HEADER
// ─────────────────────────────────────────────────────────────
export function TajSiteHeader({
  onNavigate = () => {},
  onOpenBooking = () => {},
  headerData = {},
  onUpdateHeader = () => {},
  previewMode = true,
}) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isDestDropdownOpen, setIsDestDropdownOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 30);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const cities = ["Mumbai", "New Delhi", "Bengaluru", "Chennai", "Kolkata", "Jaipur", "Udaipur", "Goa", "Dubai", "London"];

  return (
    <header className="w-full sticky top-0 z-40 bg-[#121212] border-b border-[#C5A880]/30 transition-all font-serif">
      {/* Top Gold Royalty Bar */}
      <div className="bg-[#0A0A0A] text-[#C5A880] px-4 sm:px-8 py-1.5 text-xs flex items-center justify-between border-b border-[#2A241E]">
        <div className="flex items-center space-x-2">
          <Crown className="w-3.5 h-3.5 text-[#C5A880]" />
          <TajEditableText
            id="taj-top-announcement"
            defaultText="TAJ INNERCIRCLE & NEUPASS: EARN 5% NEUCOINS ON SIGNATURE DINING RESERVATIONS"
            block={headerData}
            onUpdate={onUpdateHeader}
            previewMode={previewMode}
            as="span"
            className="text-[10px] sm:text-[11px] font-sans tracking-widest uppercase font-medium text-[#C5A880]"
          />
        </div>
        <div className="hidden md:flex items-center space-x-4 text-[11px] font-sans tracking-wide">
          <div className="flex items-center space-x-1.5 text-[#E6D5C3]">
            <Phone className="w-3 h-3 text-[#C5A880]" />
            <TajEditableText
              id="taj-top-phone"
              defaultText="Dining Concierge: 1800 111 825 / +91 22 6665 3366"
              block={headerData}
              onUpdate={onUpdateHeader}
              previewMode={previewMode}
              as="span"
            />
          </div>
          <span className="text-[#C5A880]/40">|</span>
          <span className="hover:text-white cursor-pointer transition">Qmin Gourmet Delivery</span>
          <span className="text-[#C5A880]/40">|</span>
          <span className="text-[#C5A880] font-bold cursor-pointer hover:underline">Epicure Membership</span>
        </div>
      </div>

      {/* Main Luxury Header Bar */}
      <div className={`px-4 sm:px-8 py-3.5 transition-all ${isScrolled ? "bg-[#121212]/95 backdrop-blur-md shadow-2xl py-3" : "bg-[#121212]"}`}>
        <div className="max-w-[1500px] mx-auto flex items-center justify-between gap-4">
          
          {/* Left: Brand Crest & Logo */}
          <div className="flex items-center space-x-3 cursor-pointer select-none shrink-0" onClick={() => onNavigate("home")}>
            <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-full border border-[#C5A880] flex items-center justify-center bg-[#1A1816] text-[#C5A880] shadow-md shrink-0">
              <Crown className="w-5 h-5 sm:w-6 sm:h-6" />
            </div>
            <div>
              <TajEditableText
                id="taj-brand-title"
                defaultText="TAJ"
                block={headerData}
                onUpdate={onUpdateHeader}
                previewMode={previewMode}
                as="h1"
                className="font-serif text-xl sm:text-2xl font-bold tracking-[0.35em] text-[#FFF8ED] leading-none"
              />
              <TajEditableText
                id="taj-brand-subtitle"
                defaultText="HOTELS • PALACES • RESORTS • SAFARIS"
                block={headerData}
                onUpdate={onUpdateHeader}
                previewMode={previewMode}
                as="span"
                className="text-[8px] sm:text-[9px] font-sans tracking-[0.25em] text-[#C5A880] block mt-1 uppercase"
              />
            </div>
          </div>

          {/* Center: Navigation Links */}
          <nav className="hidden lg:flex items-center space-x-4 xl:space-x-7 text-xs uppercase tracking-[0.2em] font-sans font-medium text-[#E6D5C3] min-w-0 overflow-x-auto no-scrollbar py-1">
            <button
              type="button"
              onClick={() => onNavigate("home")}
              className="hover:text-[#C5A880] transition cursor-pointer py-1 border-b border-transparent hover:border-[#C5A880] shrink-0 whitespace-nowrap"
            >
              <TajEditableText
                id="taj-nav-restaurants"
                defaultText="Signature Dining"
                block={headerData}
                onUpdate={onUpdateHeader}
                previewMode={previewMode}
                as="span"
              />
            </button>
            <div className="relative">
              <button
                type="button"
                onClick={() => setIsDestDropdownOpen(!isDestDropdownOpen)}
                className="flex items-center space-x-1 hover:text-[#C5A880] transition cursor-pointer py-1"
              >
                <span>Destinations</span>
                <ChevronDown className="w-3 h-3 text-[#C5A880]" />
              </button>
              {isDestDropdownOpen && (
                <div className="absolute top-full left-0 mt-2 w-48 bg-[#1A1816] border border-[#C5A880]/40 rounded-xl shadow-2xl py-2 z-50 text-left">
                  {cities.map((city) => (
                    <button
                      key={city}
                      type="button"
                      onClick={() => {
                        onNavigate("destination", { city });
                        setIsDestDropdownOpen(false);
                      }}
                      className="w-full px-4 py-2 text-xs text-[#E6D5C3] hover:bg-[#C5A880]/15 hover:text-[#C5A880] text-left transition flex items-center justify-between"
                    >
                      <span>{city}</span>
                      <ChevronRight className="w-3 h-3 text-[#C5A880]/50" />
                    </button>
                  ))}
                </div>
              )}
            </div>
            <button
              type="button"
              onClick={() => onNavigate("experiences")}
              className="hover:text-[#C5A880] transition cursor-pointer py-1"
            >
              <TajEditableText
                id="taj-nav-experiences"
                defaultText="Curated Experiences"
                block={headerData}
                onUpdate={onUpdateHeader}
                previewMode={previewMode}
                as="span"
              />
            </button>
            <button
              type="button"
              onClick={() => onNavigate("chefs")}
              className="hover:text-[#C5A880] transition cursor-pointer py-1"
            >
              <TajEditableText
                id="taj-nav-chefs"
                defaultText="Master Chefs"
                block={headerData}
                onUpdate={onUpdateHeader}
                previewMode={previewMode}
                as="span"
              />
            </button>
            <button
              type="button"
              onClick={() => onNavigate("epicure")}
              className="hover:text-[#C5A880] transition cursor-pointer py-1"
            >
              <TajEditableText
                id="taj-nav-epicure"
                defaultText="Epicure Privileges"
                block={headerData}
                onUpdate={onUpdateHeader}
                previewMode={previewMode}
                as="span"
              />
            </button>
          </nav>

          {/* Right: Book A Table Button */}
          <div className="flex items-center space-x-3">
            <button
              type="button"
              onClick={onOpenBooking}
              className="bg-gradient-to-r from-[#C5A880] via-[#D4AF37] to-[#B38C4D] hover:brightness-110 text-[#121212] px-5 sm:px-6 py-2.5 rounded-full text-xs font-sans font-bold uppercase tracking-[0.15em] transition shadow-lg flex items-center space-x-2 cursor-pointer"
            >
              <UtensilsCrossed className="w-3.5 h-3.5 text-[#121212]" />
              <TajEditableText
                id="taj-nav-book-btn"
                defaultText="Book A Table"
                block={headerData}
                onUpdate={onUpdateHeader}
                previewMode={previewMode}
                as="span"
              />
            </button>
          </div>

        </div>
      </div>
    </header>
  );
}

// ─────────────────────────────────────────────────────────────
// 2. TAJ HERO BLOCK (Cinematic Video / Photo Slider + Search Bar)
// ─────────────────────────────────────────────────────────────
export function TajHeroBlock({
  block = {},
  onUpdate = () => {},
  previewMode = true,
  onSearch = () => {},
  onOpenBooking = () => {},
}) {
  const [selectedCity, setSelectedCity] = useState("All");
  const [selectedCuisine, setSelectedCuisine] = useState("All");
  const [selectedMeal, setSelectedMeal] = useState("Dinner");

  const cities = ["All Destinations", "Mumbai", "New Delhi", "Bengaluru", "Chennai", "Kolkata", "Jaipur", "Udaipur", "Goa", "Dubai", "London"];
  const cuisines = ["All Cuisines", "Japanese", "Chinese", "Contemporary Indian", "Coastal & Seafood", "Pan-Asian", "International"];

  const handleApplyFilter = () => {
    onSearch({ city: selectedCity, cuisine: selectedCuisine, meal: selectedMeal });
  };

  const heroBg = block?.["taj-hero-bg"] || "https://images.unsplash.com/photo-1544025162-d76694265947?q=80&w=1600&auto=format&fit=crop";

  return (
    <section className="relative min-h-[580px] lg:min-h-[700px] flex items-center justify-center overflow-hidden bg-[#0A0A0A] text-white">
      {/* Background Image / Overlay */}
      <div className="absolute inset-0 z-0">
        <TajEditableImage
          id="taj-hero-bg"
          src={heroBg}
          defaultSrc="https://images.unsplash.com/photo-1544025162-d76694265947?q=80&w=1600&auto=format&fit=crop"
          label="Taj Grand Palace Dining Hero Banner"
          block={block}
          onUpdate={onUpdate}
          previewMode={previewMode}
          className="w-full h-full object-cover object-center scale-105 transition-transform duration-1000 ease-out"
          containerClassName="w-full h-full"
          allowRemove={true}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0A] via-black/65 to-black/45 pointer-events-none" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-transparent via-black/40 to-[#0A0A0A] pointer-events-none" />
      </div>

      {/* Hero Content */}
      <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center space-y-6">
        
        {/* Crest & Royal Tag */}
        <div className="inline-flex items-center space-x-2 border-y border-[#C5A880]/50 py-1.5 px-4 mb-2">
          <Sparkles className="w-3.5 h-3.5 text-[#C5A880]" />
          <TajEditableText
            id="taj-hero-badge"
            defaultText="AN ODE TO EPICUREAN EXCELLENCE SINCE 1903"
            block={block}
            onUpdate={onUpdate}
            previewMode={previewMode}
            as="span"
            className="text-[11px] sm:text-xs font-sans tracking-[0.3em] uppercase text-[#E6D5C3] font-semibold"
          />
          <Sparkles className="w-3.5 h-3.5 text-[#C5A880]" />
        </div>

        {/* Main Royal Heading */}
        <TajEditableText
          id="taj-hero-title"
          defaultText="The Pinnacle of Haute Cuisine & Regal Hospitality"
          block={block}
          onUpdate={onUpdate}
          previewMode={previewMode}
          as="h1"
          className="font-serif text-3xl sm:text-5xl lg:text-6xl font-normal text-[#FFF9F0] tracking-tight leading-tight max-w-4xl mx-auto"
        />

        {/* Subtitle */}
        <TajEditableText
          id="taj-hero-subtitle"
          defaultText="Experience legendary dining landmarks across India and the globe. From Wasabi by Morimoto and Golden Dragon to the imperial court recipes of Varq, discover culinary artistry sculpted by master chefs."
          block={block}
          onUpdate={onUpdate}
          previewMode={previewMode}
          as="p"
          className="font-serif text-sm sm:text-base text-[#D4C3B3] max-w-2xl mx-auto font-light leading-relaxed"
        />

        {/* Interactive Luxury Search & Reservation Bar */}
        <div className="mt-8 bg-[#181614]/90 backdrop-blur-md border border-[#C5A880]/50 rounded-3xl p-4 sm:p-5 shadow-2xl max-w-4xl mx-auto text-left">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-center">
            
            {/* Destination Picker */}
            <div className="space-y-1">
              <label className="block text-[10px] font-sans font-bold uppercase tracking-widest text-[#C5A880]">
                Destination / City
              </label>
              <select
                value={selectedCity}
                onChange={(e) => setSelectedCity(e.target.value)}
                className="w-full bg-[#24201C] text-[#FFF9F0] border border-[#3E3832] rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-[#C5A880] cursor-pointer"
              >
                {cities.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            {/* Cuisine Picker */}
            <div className="space-y-1">
              <label className="block text-[10px] font-sans font-bold uppercase tracking-widest text-[#C5A880]">
                Cuisine & Style
              </label>
              <select
                value={selectedCuisine}
                onChange={(e) => setSelectedCuisine(e.target.value)}
                className="w-full bg-[#24201C] text-[#FFF9F0] border border-[#3E3832] rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-[#C5A880] cursor-pointer"
              >
                {cuisines.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            {/* Meal Time */}
            <div className="space-y-1">
              <label className="block text-[10px] font-sans font-bold uppercase tracking-widest text-[#C5A880]">
                Meal Experience
              </label>
              <select
                value={selectedMeal}
                onChange={(e) => setSelectedMeal(e.target.value)}
                className="w-full bg-[#24201C] text-[#FFF9F0] border border-[#3E3832] rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-[#C5A880] cursor-pointer"
              >
                <option value="Lunch">Royal Lunch (12:30 PM)</option>
                <option value="High Tea">Heritage High Tea (3:30 PM)</option>
                <option value="Dinner">Candlelit Dinner (7:30 PM)</option>
                <option value="Private">Private Palace Dining</option>
              </select>
            </div>

            {/* Search / Reserve CTA */}
            <div className="pt-2 sm:pt-4">
              <button
                type="button"
                onClick={handleApplyFilter}
                className="w-full bg-[#C5A880] hover:bg-[#D4AF37] text-[#121212] font-sans font-bold text-xs uppercase tracking-widest py-3 rounded-xl transition shadow-md flex items-center justify-center space-x-1.5 cursor-pointer"
              >
                <Search className="w-3.5 h-3.5 text-[#121212]" />
                <TajEditableText
                  id="taj-hero-search-btn"
                  defaultText="Find Restaurants"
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
    </section>
  );
}

// ─────────────────────────────────────────────────────────────
// 3. TAJ SIGNATURE RESTAURANTS SHOWCASE (Grid with Filter Pills)
// ─────────────────────────────────────────────────────────────
export function TajSignatureRestaurantsBlock({
  block = {},
  onUpdate = () => {},
  previewMode = true,
  onOpenBookingForRestaurant = () => {},
  onExploreMenu = () => {},
  activeFilters = {},
}) {
  const [selectedCuisineTab, setSelectedCuisineTab] = useState("all");

  const tabs = [
    { id: "all", label: "All Restaurants" },
    { id: "japanese", label: "Japanese & Pan-Asian" },
    { id: "chinese", label: "Imperial Chinese" },
    { id: "indian", label: "Royal & Modern Indian" },
    { id: "coastal", label: "Coastal Heritage" },
    { id: "international", label: "High Tea & Global" }
  ];

  const filteredRestaurants = TAJ_RESTAURANTS_DATA.filter((r) => {
    if (selectedCuisineTab !== "all" && r.cuisineCategory !== selectedCuisineTab) return false;
    if (activeFilters.city && activeFilters.city !== "All" && activeFilters.city !== "All Destinations") {
      if (r.city !== activeFilters.city) return false;
    }
    return true;
  });

  return (
    <section className="py-16 sm:py-24 bg-[#0F0E0D] text-white border-b border-[#2A241E]">
      <div className="max-w-[1500px] mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header & Tabs */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between mb-12 pb-6 border-b border-[#2A241E] gap-6">
          <div>
            <div className="inline-flex items-center space-x-2 text-[#C5A880] text-xs font-sans tracking-[0.25em] uppercase mb-2">
              <Award className="w-4 h-4 text-[#C5A880]" />
              <TajEditableText
                id="taj-rest-badge"
                defaultText="Award-Winning Dining Landmarks"
                block={block}
                onUpdate={onUpdate}
                previewMode={previewMode}
                as="span"
              />
            </div>
            <TajEditableText
              id="taj-rest-title"
              defaultText="Signature Restaurants of Taj"
              block={block}
              onUpdate={onUpdate}
              previewMode={previewMode}
              as="h2"
              className="font-serif text-3xl sm:text-4xl lg:text-5xl font-normal text-[#FFF9F0] tracking-tight"
            />
            <TajEditableText
              id="taj-rest-sub"
              defaultText="Culinary institutions celebrated across decades for pioneering authentic flavours, Michelin-caliber artistry, and revered hospitality."
              block={block}
              onUpdate={onUpdate}
              previewMode={previewMode}
              as="p"
              className="font-serif text-xs sm:text-sm text-[#A89888] mt-2 max-w-2xl font-light leading-relaxed"
            />
          </div>

          {/* Filter Pills */}
          <div className="flex flex-wrap items-center gap-2">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSelectedCuisineTab(tab.id)}
                className={`text-xs font-sans px-4 py-2 rounded-full transition-all duration-300 cursor-pointer ${
                  selectedCuisineTab === tab.id
                    ? "bg-[#C5A880] text-[#121212] font-bold shadow-md"
                    : "bg-[#1C1A17] text-[#D4C3B3] hover:text-white border border-[#3A342B]"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Restaurant Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7 sm:gap-8">
          {filteredRestaurants.map((rest) => (
            <div
              key={rest.id}
              className="group bg-[#181614] rounded-3xl overflow-hidden border border-[#2D2721] hover:border-[#C5A880] shadow-xl hover:shadow-2xl transition-all duration-500 flex flex-col justify-between"
            >
              {/* Photo Container */}
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-black">
                <TajEditableImage
                  id={`rest-${rest.id}-img`}
                  src={block?.[`rest-${rest.id}-img`] || rest.image}
                  defaultSrc={rest.image}
                  label={`${rest.name} Dining Room Photo`}
                  block={block}
                  onUpdate={onUpdate}
                  previewMode={previewMode}
                  className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700 ease-out"
                  containerClassName="w-full h-full"
                  allowRemove={true}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/30 pointer-events-none" />

                {/* Top Badge: Acclaim / Award */}
                <div className="absolute top-3 left-3 z-10 flex items-center space-x-1.5 bg-[#0F0E0D]/85 backdrop-blur-md px-3 py-1 rounded-full text-[10px] font-sans font-bold text-[#C5A880] border border-[#C5A880]/30 shadow-md">
                  <Award className="w-3.5 h-3.5 text-[#C5A880]" />
                  <span>{rest.acclaim}</span>
                </div>

                {/* Top Right: Rating */}
                <div className="absolute top-3 right-3 z-10 flex items-center space-x-1 bg-black/60 backdrop-blur-md text-[#E3C77A] px-2.5 py-1 rounded-full text-xs font-bold font-sans">
                  <Star className="w-3.5 h-3.5 fill-current text-[#C5A880]" />
                  <span className="text-white text-[11px]">{rest.rating}</span>
                </div>

                {/* Location Pill Bottom Left */}
                <div className="absolute bottom-3 left-3 z-10 flex items-center space-x-1.5 text-xs text-[#E6D5C3] font-sans">
                  <MapPin className="w-3.5 h-3.5 text-[#C5A880]" />
                  <span className="truncate max-w-[240px]">{rest.hotel}</span>
                </div>
              </div>

              {/* Details & Copy */}
              <div className="p-6 flex flex-col justify-between flex-1 space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs text-[#C5A880] font-sans">
                    <span className="uppercase tracking-widest font-semibold">{rest.cuisine}</span>
                    <span className="text-[#8C7A6B]">• {rest.type}</span>
                  </div>

                  <TajEditableText
                    id={`rest-${rest.id}-name`}
                    defaultText={rest.name}
                    block={block}
                    onUpdate={onUpdate}
                    previewMode={previewMode}
                    as="h3"
                    className="font-serif text-xl sm:text-2xl font-bold text-[#FFF9F0] group-hover:text-[#C5A880] transition-colors"
                  />

                  <TajEditableText
                    id={`rest-${rest.id}-desc`}
                    defaultText={rest.description}
                    block={block}
                    onUpdate={onUpdate}
                    previewMode={previewMode}
                    as="p"
                    className="font-serif text-xs text-[#A89888] leading-relaxed line-clamp-3 font-light"
                  />
                </div>

                {/* Signature Dishes Box */}
                <div className="bg-[#201D19] p-3 rounded-2xl border border-[#322A21] space-y-1.5 text-xs font-sans">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#C5A880] block">
                    Chef's Signature Creations:
                  </span>
                  <p className="text-[#D4C3B3] text-[11px] line-clamp-1 italic font-serif">
                    {rest.signatureDishes.join(" • ")}
                  </p>
                </div>

                {/* Actions: Book Table & Menu */}
                <div className="pt-3 border-t border-[#2A241E] flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => onExploreMenu(rest)}
                    className="text-xs font-sans text-[#E6D5C3] hover:text-[#C5A880] flex items-center space-x-1 transition cursor-pointer"
                  >
                    <span>View Menu</span>
                    <ArrowRight className="w-3.5 h-3.5 text-[#C5A880]" />
                  </button>

                  <button
                    type="button"
                    onClick={() => onOpenBookingForRestaurant(rest)}
                    className="bg-[#C5A880] hover:bg-[#D4AF37] text-[#121212] px-4 py-2 rounded-full text-xs font-sans font-bold uppercase tracking-wider transition shadow-sm cursor-pointer"
                  >
                    Reserve Table
                  </button>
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
// 4. TAJ CURATED EXPERIENCES (Palace High Tea, Ramparts, Chef Table)
// ─────────────────────────────────────────────────────────────
export function TajCuratedExperiencesBlock({
  block = {},
  onUpdate = () => {},
  previewMode = true,
  onOpenBooking = () => {},
}) {
  const experiences = [
    {
      id: "high-tea",
      title: "Maharaja High Tea by the Sea",
      subtitle: "The Taj Mahal Palace, Mumbai",
      image: "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?q=80&w=1200&auto=format&fit=crop",
      badge: "Colonial Tradition",
      tagline: "Silver tiered platters of fresh scones, artisanal clotted cream, savory canapés and first-flush Darjeeling teas overlooking Mumbai harbour."
    },
    {
      id: "ramparts",
      title: "Candlelit Palace Ramparts",
      subtitle: "Taj Lake Palace, Udaipur",
      image: "https://images.unsplash.com/photo-1519671482749-fd09be7ccebf?q=80&w=1200&auto=format&fit=crop",
      badge: "Private Sanctum",
      tagline: "A private fairytale dinner float atop Lake Pichola. Serenaded by traditional flutists with live royal Mewari feast and vintage champagnes."
    },
    {
      id: "chef-table",
      title: "Master Chef's Degustation Table",
      subtitle: "Taj Mahal Hotel, New Delhi",
      image: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?q=80&w=1600&auto=format&fit=crop",
      badge: "Michelin Gastronomy",
      tagline: "An intimate 9-course gastronomic odyssey paired with grand cru vintages, hosted in the sanctum of our executive culinary kitchen."
    }
  ];

  return (
    <section className="py-16 sm:py-24 bg-[#0A0A0A] text-white border-b border-[#2A241E]">
      <div className="max-w-[1500px] mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Title */}
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="text-[#C5A880] text-xs font-sans tracking-[0.25em] uppercase block mb-2">
            Bespoke Celebrations
          </span>
          <TajEditableText
            id="taj-exp-title"
            defaultText="Curated Culinary Experiences"
            block={block}
            onUpdate={onUpdate}
            previewMode={previewMode}
            as="h2"
            className="font-serif text-3xl sm:text-5xl font-normal text-[#FFF9F0] tracking-tight"
          />
          <TajEditableText
            id="taj-exp-sub"
            defaultText="Transform special milestones into enduring memories with private palace sanctuaries, silver-service high tea, and custom degustation menus."
            block={block}
            onUpdate={onUpdate}
            previewMode={previewMode}
            as="p"
            className="font-serif text-xs sm:text-sm text-[#A89888] mt-2 font-light leading-relaxed"
          />
        </div>

        {/* 3 Experience Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {experiences.map((exp) => (
            <div
              key={exp.id}
              className="group bg-[#161412] rounded-3xl overflow-hidden border border-[#2D2721] hover:border-[#C5A880] shadow-xl hover:shadow-2xl transition-all duration-500 flex flex-col justify-between"
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-black">
                <TajEditableImage
                  id={`exp-${exp.id}-img`}
                  src={block?.[`exp-${exp.id}-img`] || exp.image}
                  defaultSrc={exp.image}
                  label={`${exp.title} Experience Photo`}
                  block={block}
                  onUpdate={onUpdate}
                  previewMode={previewMode}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                  containerClassName="w-full h-full"
                  allowRemove={true}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent pointer-events-none" />
                <span className="absolute top-4 left-4 bg-[#C5A880] text-[#121212] px-3 py-1 rounded-full text-[10px] font-sans font-bold uppercase tracking-widest shadow-md">
                  {exp.badge}
                </span>
              </div>

              <div className="p-6 flex flex-col justify-between flex-1 space-y-4">
                <div>
                  <span className="text-[11px] font-sans text-[#C5A880] tracking-wider uppercase block">
                    {exp.subtitle}
                  </span>
                  <TajEditableText
                    id={`exp-${exp.id}-title`}
                    defaultText={exp.title}
                    block={block}
                    onUpdate={onUpdate}
                    previewMode={previewMode}
                    as="h3"
                    className="font-serif text-xl sm:text-2xl font-bold text-[#FFF9F0] mt-1"
                  />
                  <TajEditableText
                    id={`exp-${exp.id}-desc`}
                    defaultText={exp.tagline}
                    block={block}
                    onUpdate={onUpdate}
                    previewMode={previewMode}
                    as="p"
                    className="font-serif text-xs text-[#A89888] mt-2 font-light leading-relaxed"
                  />
                </div>

                <div className="pt-3 border-t border-[#2A241E] flex items-center justify-between">
                  <button
                    type="button"
                    onClick={onOpenBooking}
                    className="inline-flex items-center space-x-1.5 text-xs font-sans font-bold uppercase tracking-wider text-[#C5A880] hover:underline cursor-pointer"
                  >
                    <span>Reserve Experience</span>
                    <ArrowRight className="w-3.5 h-3.5 text-[#C5A880]" />
                  </button>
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
// 5. TAJ MASTER CHEFS SPOTLIGHT BLOCK
// ─────────────────────────────────────────────────────────────
export function TajMasterChefsBlock({
  block = {},
  onUpdate = () => {},
  previewMode = true,
}) {
  const chefs = [
    {
      id: "morimoto",
      name: "Chef Masaharu Morimoto",
      role: "Legendary Japanese Master Chef",
      restaurant: "Wasabi by Morimoto",
      image: "https://images.unsplash.com/photo-1577219491135-ce391730fb2c?q=80&w=800&auto=format&fit=crop",
      bio: "Global culinary icon and Iron Chef, marrying revered Japanese traditions with inventive Western techniques."
    },
    {
      id: "oberoi",
      name: "Chef Hemant Oberoi",
      role: "Grand Master & Taj Culinary Pioneer",
      restaurant: "Varq & Golden Dragon",
      image: "https://images.unsplash.com/photo-1583394293214-28ded15ee548?q=80&w=800&auto=format&fit=crop",
      bio: "Pioneered contemporary Indian fine dining and served world leaders, royalty, and heads of state for decades."
    },
    {
      id: "sommelier",
      name: "Master Sommelier Cellar",
      role: "Head of Oenology & Wine Collections",
      restaurant: "Orient Express & Wasabi",
      image: "https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?q=80&w=800&auto=format&fit=crop",
      bio: "Curating temperature-controlled private cellars housing rare vintage Bordeaux, Burgundies, and artisanal sakes."
    }
  ];

  return (
    <section className="py-16 sm:py-24 bg-[#0F0E0D] text-white border-b border-[#2A241E]">
      <div className="max-w-[1500px] mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Title */}
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="text-[#C5A880] text-xs font-sans tracking-[0.25em] uppercase block mb-2">
            The Custodians of Craft
          </span>
          <TajEditableText
            id="taj-chefs-title"
            defaultText="Master Chefs Behind the Legend"
            block={block}
            onUpdate={onUpdate}
            previewMode={previewMode}
            as="h2"
            className="font-serif text-3xl sm:text-5xl font-normal text-[#FFF9F0] tracking-tight"
          />
          <TajEditableText
            id="taj-chefs-sub"
            defaultText="Decades of relentless devotion to culinary artistry, ancestral recipes, and world-class innovation."
            block={block}
            onUpdate={onUpdate}
            previewMode={previewMode}
            as="p"
            className="font-serif text-xs sm:text-sm text-[#A89888] mt-2 font-light leading-relaxed"
          />
        </div>

        {/* 3 Chef Columns */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {chefs.map((c) => (
            <div
              key={c.id}
              className="bg-[#181614] rounded-3xl p-6 border border-[#2D2721] flex flex-col items-center text-center space-y-4 hover:border-[#C5A880] transition"
            >
              <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-full overflow-hidden border-2 border-[#C5A880] shadow-xl">
                <TajEditableImage
                  id={`chef-${c.id}-img`}
                  src={block?.[`chef-${c.id}-img`] || c.image}
                  defaultSrc={c.image}
                  label={`${c.name} Portrait`}
                  block={block}
                  onUpdate={onUpdate}
                  previewMode={previewMode}
                  className="w-full h-full object-cover"
                  containerClassName="w-full h-full"
                  allowRemove={true}
                />
              </div>

              <div>
                <TajEditableText
                  id={`chef-${c.id}-name`}
                  defaultText={c.name}
                  block={block}
                  onUpdate={onUpdate}
                  previewMode={previewMode}
                  as="h3"
                  className="font-serif text-xl font-bold text-[#FFF9F0]"
                />
                <span className="text-xs font-sans text-[#C5A880] uppercase tracking-wider block mt-1">
                  {c.role}
                </span>
                <span className="text-[11px] font-serif text-[#8C7A6B] block">
                  {c.restaurant}
                </span>
                <TajEditableText
                  id={`chef-${c.id}-bio`}
                  defaultText={c.bio}
                  block={block}
                  onUpdate={onUpdate}
                  previewMode={previewMode}
                  as="p"
                  className="font-serif text-xs text-[#A89888] mt-3 font-light leading-relaxed"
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
// 6. TAJ EPICURE & QMIN CLUB BLOCK (Membership & Delivery)
// ─────────────────────────────────────────────────────────────
export function TajEpicureMembershipBlock({
  block = {},
  onUpdate = () => {},
  previewMode = true,
}) {
  return (
    <section className="py-16 sm:py-24 bg-[#0A0A0A] text-white border-b border-[#2A241E]">
      <div className="max-w-[1500px] mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
          
          {/* Left: Epicure Card */}
          <div className="relative rounded-3xl p-8 sm:p-12 border border-[#C5A880]/50 bg-gradient-to-br from-[#1C1814] via-[#12100E] to-[#0A0A0A] shadow-2xl space-y-5">
            <div className="flex items-center space-x-2 text-[#C5A880]">
              <Crown className="w-5 h-5 text-[#C5A880]" />
              <span className="text-xs font-sans font-bold uppercase tracking-[0.25em]">
                Exclusive Privileges
              </span>
            </div>

            <TajEditableText
              id="epicure-title"
              defaultText="The Epicure Membership"
              block={block}
              onUpdate={onUpdate}
              previewMode={previewMode}
              as="h3"
              className="font-serif text-3xl sm:text-4xl font-normal text-[#FFF9F0]"
            />

            <TajEditableText
              id="epicure-desc"
              defaultText="Elevate your dining encounters across 400+ restaurants. Indulge in 25% savings on fine dining and beverages, complimentary celebration vouchers, and bespoke sommelier table access."
              block={block}
              onUpdate={onUpdate}
              previewMode={previewMode}
              as="p"
              className="font-serif text-xs sm:text-sm text-[#A89888] font-light leading-relaxed"
            />

            <ul className="space-y-2.5 text-xs font-sans text-[#E6D5C3]">
              <li className="flex items-center space-x-2">
                <Check className="w-4 h-4 text-[#C5A880]" />
                <span>25% Savings on food and beverages at all Taj restaurants</span>
              </li>
              <li className="flex items-center space-x-2">
                <Check className="w-4 h-4 text-[#C5A880]" />
                <span>Complimentary stay and celebratory banquet vouchers</span>
              </li>
              <li className="flex items-center space-x-2">
                <Check className="w-4 h-4 text-[#C5A880]" />
                <span>Priority VIP table reservations and dedicated concierge</span>
              </li>
            </ul>

            <button
              type="button"
              className="bg-[#C5A880] hover:bg-[#D4AF37] text-[#121212] font-sans font-bold text-xs uppercase tracking-widest px-6 py-3 rounded-full transition shadow-md cursor-pointer"
            >
              Join Taj Epicure
            </button>
          </div>

          {/* Right: Qmin Gourmet Feast */}
          <div className="relative rounded-3xl p-8 sm:p-12 border border-[#2D2721] bg-[#141210] shadow-xl space-y-5">
            <div className="flex items-center space-x-2 text-[#C5A880]">
              <Sparkles className="w-5 h-5 text-[#C5A880]" />
              <span className="text-xs font-sans font-bold uppercase tracking-[0.25em]">
                Taj At Home
              </span>
            </div>

            <TajEditableText
              id="qmin-title"
              defaultText="Qmin Gourmet Home Delivery"
              block={block}
              onUpdate={onUpdate}
              previewMode={previewMode}
              as="h3"
              className="font-serif text-3xl sm:text-4xl font-normal text-[#FFF9F0]"
            />

            <TajEditableText
              id="qmin-desc"
              defaultText="Relish the warmth, finesse, and celebrated flavours of signature Taj dining from the comfort of your private residence. Delivered with contactless hygiene and customized festive packaging."
              block={block}
              onUpdate={onUpdate}
              previewMode={previewMode}
              as="p"
              className="font-serif text-xs sm:text-sm text-[#A89888] font-light leading-relaxed"
            />

            <div className="aspect-[16/9] rounded-2xl overflow-hidden border border-[#322A21] bg-black">
              <TajEditableImage
                id="qmin-hero-img"
                src={block?.["qmin-hero-img"] || "https://images.unsplash.com/photo-1504674900247-0877df9cc836?q=80&w=1200&auto=format&fit=crop"}
                defaultSrc="https://images.unsplash.com/photo-1504674900247-0877df9cc836?q=80&w=1200&auto=format&fit=crop"
                label="Qmin Gourmet Celebration Feast"
                block={block}
                onUpdate={onUpdate}
                previewMode={previewMode}
                className="w-full h-full object-cover"
                containerClassName="w-full h-full"
                allowRemove={true}
              />
            </div>
          </div>

        </div>

      </div>
    </section>
  );
}

// ─────────────────────────────────────────────────────────────
// 7. TAJ DINING FAQ ACCORDION BLOCK
// ─────────────────────────────────────────────────────────────
export function TajDiningFaqBlock({
  block = {},
  onUpdate = () => {},
  previewMode = true,
}) {
  const [openIdx, setOpenIdx] = useState(0);

  const faqs = [
    {
      q: "What is the dress code for fine dining restaurants at Taj properties?",
      a: "Our signature fine dining restaurants like Wasabi by Morimoto, Varq, and Golden Dragon maintain an elegant / smart casual dress code. Gentlemen are requested to wear collared shirts and closed footwear."
    },
    {
      q: "How far in advance should I reserve a table at signature venues?",
      a: "For weekend dinners and landmark venues (such as Wasabi in Mumbai or Sea Lounge High Tea), we recommend reserving 3 to 7 days in advance. Private palace cabanas require at least 48 hours notice."
    },
    {
      q: "Can dietary restrictions, Jain meals, or vegan menus be customized?",
      a: "Yes. Our executive master chefs take utmost pride in crafting bespoke vegetarian, Jain, vegan, or gluten-free degustation courses. Please specify requests when booking your table."
    },
    {
      q: "Are children allowed at fine dining restaurants?",
      a: "Children of all ages are welcome at all-day dining venues like Shamiana and Machan. Selected fine dining restaurants welcome young guests above 8 years during dinner hours."
    }
  ];

  return (
    <section className="py-16 sm:py-24 bg-[#0F0E0D] text-white border-b border-[#2A241E]">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Title */}
        <div className="text-center mb-12">
          <span className="text-[#C5A880] text-xs font-sans tracking-[0.25em] uppercase block mb-2">
            Essential Inquiries
          </span>
          <TajEditableText
            id="taj-faq-title"
            defaultText="Frequently Asked Questions"
            block={block}
            onUpdate={onUpdate}
            previewMode={previewMode}
            as="h2"
            className="font-serif text-3xl sm:text-5xl font-normal text-[#FFF9F0] tracking-tight"
          />
        </div>

        {/* Accordions */}
        <div className="space-y-3.5">
          {faqs.map((item, idx) => (
            <div
              key={idx}
              className="bg-[#181614] rounded-2xl border border-[#2D2721] overflow-hidden transition-all shadow-xs"
            >
              <button
                type="button"
                onClick={() => setOpenIdx(openIdx === idx ? -1 : idx)}
                className="w-full p-5 text-left flex items-center justify-between space-x-4 cursor-pointer hover:bg-[#201D19] transition"
              >
                <TajEditableText
                  id={`taj-faq-${idx}-q`}
                  defaultText={item.q}
                  block={block}
                  onUpdate={onUpdate}
                  previewMode={previewMode}
                  as="span"
                  className="font-serif font-bold text-sm sm:text-base text-[#FFF9F0]"
                />
                <ChevronDown
                  className={`w-4 h-4 text-[#C5A880] shrink-0 transition-transform duration-300 ${
                    openIdx === idx ? "rotate-180" : ""
                  }`}
                />
              </button>

              {openIdx === idx && (
                <div className="px-5 pb-5 text-xs sm:text-sm text-[#A89888] font-serif leading-relaxed border-t border-[#26201A] pt-3 font-light">
                  <TajEditableText
                    id={`taj-faq-${idx}-a`}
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
// 8. TAJ SITE FOOTER
// ─────────────────────────────────────────────────────────────
export function TajSiteFooter({
  footerData = {},
  onUpdateFooter = () => {},
  previewMode = true,
  onNavigate = () => {},
}) {
  return (
    <footer className="w-full bg-[#080706] text-[#A89888] pt-16 pb-10 border-t border-[#2A241E] font-serif">
      <div className="max-w-[1500px] mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* 4 Footer Columns */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-12 pb-14 border-b border-[#24201A]">
          
          {/* Brand Info */}
          <div className="lg:col-span-4 space-y-4">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-full border border-[#C5A880] flex items-center justify-center text-[#C5A880] bg-[#141210]">
                <Crown className="w-5 h-5" />
              </div>
              <div>
                <TajEditableText
                  id="taj-foot-brand"
                  defaultText="TAJ DINING"
                  block={footerData}
                  onUpdate={onUpdateFooter}
                  previewMode={previewMode}
                  as="h3"
                  className="font-serif text-xl font-bold tracking-[0.25em] text-[#FFF9F0]"
                />
                <span className="text-[9px] font-sans tracking-[0.2em] text-[#C5A880] uppercase block">
                  A TATA ENTERPRISE
                </span>
              </div>
            </div>

            <TajEditableText
              id="taj-foot-story"
              defaultText="Since 1903, Taj has set the world benchmark for regal hospitality, pioneering legendary dining landmarks and curating gastronomy fit for royalty."
              block={footerData}
              onUpdate={onUpdateFooter}
              previewMode={previewMode}
              as="p"
              className="text-xs text-[#A89888] leading-relaxed font-light"
            />

            <div className="space-y-1.5 text-xs text-[#D4C3B3] pt-1 font-sans">
              <p>Dining Reservations: 1800 111 825 (Toll Free)</p>
              <p>Concierge Email: reservations@tajhotels.com</p>
              <p>Corporate Office: Mandlik House, Colaba, Mumbai 400001</p>
            </div>
          </div>

          {/* Destinations */}
          <div className="lg:col-span-3 space-y-3 font-sans">
            <TajEditableText
              id="taj-foot-col2"
              defaultText="Key Dining Destinations"
              block={footerData}
              onUpdate={onUpdateFooter}
              previewMode={previewMode}
              as="h4"
              className="font-serif font-bold text-sm tracking-widest uppercase text-[#C5A880]"
            />
            <ul className="space-y-2 text-xs text-[#A89888]">
              <li><button type="button" onClick={() => onNavigate("destination", { city: "Mumbai" })} className="hover:text-white transition">Mumbai Signature Diners</button></li>
              <li><button type="button" onClick={() => onNavigate("destination", { city: "New Delhi" })} className="hover:text-white transition">New Delhi Haute Cuisine</button></li>
              <li><button type="button" onClick={() => onNavigate("destination", { city: "Bengaluru" })} className="hover:text-white transition">Bengaluru Coastal & Gardens</button></li>
              <li><button type="button" onClick={() => onNavigate("destination", { city: "Chennai" })} className="hover:text-white transition">Chennai Royal South Indian</button></li>
              <li><button type="button" onClick={() => onNavigate("destination", { city: "Udaipur" })} className="hover:text-white transition">Udaipur Lake Palace Dining</button></li>
            </ul>
          </div>

          {/* Brands */}
          <div className="lg:col-span-3 space-y-3 font-sans">
            <TajEditableText
              id="taj-foot-col3"
              defaultText="Signature Dining Brands"
              block={footerData}
              onUpdate={onUpdateFooter}
              previewMode={previewMode}
              as="h4"
              className="font-serif font-bold text-sm tracking-widest uppercase text-[#C5A880]"
            />
            <ul className="space-y-2 text-xs text-[#A89888]">
              <li><span>Wasabi by Morimoto</span></li>
              <li><span>Golden Dragon (Est. 1973)</span></li>
              <li><span>Varq Modern Indian</span></li>
              <li><span>House of Ming</span></li>
              <li><span>Southern Spice & Karavalli</span></li>
              <li><span>Shamiana & Sea Lounge</span></li>
            </ul>
          </div>

          {/* Privileges */}
          <div className="lg:col-span-2 space-y-3 font-sans">
            <TajEditableText
              id="taj-foot-col4"
              defaultText="Privileges"
              block={footerData}
              onUpdate={onUpdateFooter}
              previewMode={previewMode}
              as="h4"
              className="font-serif font-bold text-sm tracking-widest uppercase text-[#C5A880]"
            />
            <ul className="space-y-2 text-xs text-[#A89888]">
              <li><span>Taj Epicure Club</span></li>
              <li><span>Tata NeuPass</span></li>
              <li><span>Qmin Gourmet</span></li>
              <li><span>Private Palace Banquets</span></li>
              <li><span>Chef's Degustation</span></li>
            </ul>
          </div>

        </div>

        {/* Bottom Bar */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-[#6E6358] gap-4 font-sans">
          <TajEditableText
            id="taj-copyright"
            defaultText="© 2026 The Indian Hotels Company Limited. All Rights Reserved."
            block={footerData}
            onUpdate={onUpdateFooter}
            previewMode={previewMode}
            as="p"
          />
          <span className="text-[11px] text-[#A89888]">
            Cloned for Taj Dining • Handcrafted Luxury Fine Dining Portfolio
          </span>
        </div>

      </div>
    </footer>
  );
}

// ─────────────────────────────────────────────────────────────
// 9. TAJ TABLE RESERVATION MODAL
// ─────────────────────────────────────────────────────────────
export function TajTableBookingModal({
  isOpen = false,
  onClose = () => {},
  selectedRestaurant = null,
  onConfirmBooking = () => {},
}) {
  const [restaurantName, setRestaurantName] = useState(selectedRestaurant?.name || "Wasabi by Morimoto");
  const [hotelLocation, setHotelLocation] = useState(selectedRestaurant?.hotel || "The Taj Mahal Palace, Mumbai");
  const [date, setDate] = useState("");
  const [timeSlot, setTimeSlot] = useState("07:30 PM");
  const [guestsCount, setGuestsCount] = useState("2");
  const [guestName, setGuestName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [specialRequests, setSpecialRequests] = useState("");
  const [isSuccess, setIsSuccess] = useState(false);

  useEffect(() => {
    if (selectedRestaurant) {
      setRestaurantName(selectedRestaurant.name);
      setHotelLocation(selectedRestaurant.hotel);
    }
  }, [selectedRestaurant]);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!guestName || !phone || !date) {
      alert("Please fill in your name, contact phone number, and reservation date.");
      return;
    }

    const bookingDetails = {
      restaurant: restaurantName,
      hotel: hotelLocation,
      date,
      timeSlot,
      guests: guestsCount,
      guestName,
      phone,
      email,
      specialRequests,
      bookingRef: `TAJ-${Math.floor(100000 + Math.random() * 900000)}`
    };

    onConfirmBooking(bookingDetails);
    setIsSuccess(true);
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 sm:p-6"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative max-w-xl w-full bg-[#181614] rounded-3xl overflow-hidden shadow-2xl border border-[#C5A880]/60 p-6 sm:p-8 text-white space-y-5 max-h-[90vh] overflow-y-auto"
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 z-20 w-8 h-8 rounded-full bg-white/10 hover:bg-white text-white hover:text-black flex items-center justify-center transition cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Modal Header */}
        <div className="flex items-center space-x-3 border-b border-[#2D2721] pb-4">
          <div className="w-10 h-10 rounded-full bg-[#C5A880] text-[#121212] flex items-center justify-center shrink-0">
            <UtensilsCrossed className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] font-sans font-bold uppercase tracking-[0.2em] text-[#C5A880]">
              Taj Signature Reservation
            </span>
            <h3 className="font-serif text-xl sm:text-2xl font-bold text-[#FFF9F0]">
              {restaurantName}
            </h3>
            <span className="text-xs text-[#A89888] font-serif block">
              {hotelLocation}
            </span>
          </div>
        </div>

        {isSuccess ? (
          <div className="py-8 text-center space-y-4">
            <div className="w-14 h-14 rounded-full bg-[#C5A880]/20 text-[#C5A880] border border-[#C5A880] flex items-center justify-center mx-auto">
              <Check className="w-8 h-8" />
            </div>
            <h4 className="font-serif text-2xl font-bold text-[#FFF9F0]">Reservation Confirmed</h4>
            <p className="text-xs text-[#D4C3B3] font-serif max-w-sm mx-auto leading-relaxed">
              We look forward to welcoming you at <strong className="text-[#C5A880]">{restaurantName}</strong> on {date} at {timeSlot} for {guestsCount} guests.
            </p>
            <p className="text-[11px] text-[#A89888] font-sans">
              Confirmation SMS & Email sent to {phone}.
            </p>
            <button
              type="button"
              onClick={() => {
                setIsSuccess(false);
                onClose();
              }}
              className="bg-[#C5A880] text-[#121212] font-sans font-bold text-xs uppercase tracking-widest px-6 py-2.5 rounded-full transition cursor-pointer"
            >
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4 font-sans text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-bold text-[#C5A880] uppercase tracking-wider mb-1">
                  Reservation Date
                </label>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  required
                  className="w-full bg-[#201D19] border border-[#3A342B] rounded-xl px-3 py-2 text-white focus:outline-none focus:border-[#C5A880]"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-[#C5A880] uppercase tracking-wider mb-1">
                  Preferred Time Slot
                </label>
                <select
                  value={timeSlot}
                  onChange={(e) => setTimeSlot(e.target.value)}
                  className="w-full bg-[#201D19] border border-[#3A342B] rounded-xl px-3 py-2 text-white focus:outline-none focus:border-[#C5A880]"
                >
                  <option value="12:30 PM">12:30 PM (Lunch)</option>
                  <option value="01:30 PM">01:30 PM (Lunch)</option>
                  <option value="03:30 PM">03:30 PM (High Tea)</option>
                  <option value="07:00 PM">07:00 PM (Dinner)</option>
                  <option value="08:00 PM">08:00 PM (Dinner)</option>
                  <option value="09:15 PM">09:15 PM (Dinner)</option>
                  <option value="10:00 PM">10:00 PM (Late Dinner)</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-bold text-[#C5A880] uppercase tracking-wider mb-1">
                  Number of Guests
                </label>
                <select
                  value={guestsCount}
                  onChange={(e) => setGuestsCount(e.target.value)}
                  className="w-full bg-[#201D19] border border-[#3A342B] rounded-xl px-3 py-2 text-white focus:outline-none focus:border-[#C5A880]"
                >
                  <option value="1">1 Guest</option>
                  <option value="2">2 Guests (Couple)</option>
                  <option value="3">3 Guests</option>
                  <option value="4">4 Guests</option>
                  <option value="6">6 Guests</option>
                  <option value="8+">8+ Private Dining Room</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-[#C5A880] uppercase tracking-wider mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  placeholder="e.g. Maharaja Vikramaditya"
                  value={guestName}
                  onChange={(e) => setGuestName(e.target.value)}
                  required
                  className="w-full bg-[#201D19] border border-[#3A342B] rounded-xl px-3 py-2 text-white focus:outline-none focus:border-[#C5A880]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-bold text-[#C5A880] uppercase tracking-wider mb-1">
                  Contact Phone Number
                </label>
                <input
                  type="tel"
                  placeholder="+91 98765 43210"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  required
                  className="w-full bg-[#201D19] border border-[#3A342B] rounded-xl px-3 py-2 text-white focus:outline-none focus:border-[#C5A880]"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-[#C5A880] uppercase tracking-wider mb-1">
                  Email Address (Optional)
                </label>
                <input
                  type="email"
                  placeholder="guest@luxury.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-[#201D19] border border-[#3A342B] rounded-xl px-3 py-2 text-white focus:outline-none focus:border-[#C5A880]"
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-[#C5A880] uppercase tracking-wider mb-1">
                Special Requests / Dietary / Seating (Optional)
              </label>
              <textarea
                rows={2}
                placeholder="Anniversary celebration, window table preference, Jain or vegan menu..."
                value={specialRequests}
                onChange={(e) => setSpecialRequests(e.target.value)}
                className="w-full bg-[#201D19] border border-[#3A342B] rounded-xl p-3 text-white focus:outline-none focus:border-[#C5A880]"
              />
            </div>

            <button
              type="submit"
              className="w-full bg-gradient-to-r from-[#C5A880] via-[#D4AF37] to-[#B38C4D] text-[#121212] font-bold uppercase tracking-[0.2em] py-3.5 rounded-xl transition shadow-lg cursor-pointer"
            >
              Confirm Table Reservation
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// 10. TAJ MENU EXPLORER MODAL (Signature Dishes & Degustation)
// ─────────────────────────────────────────────────────────────
export function TajMenuExplorerModal({
  restaurant,
  isOpen = false,
  onClose = () => {},
  onOpenBooking = () => {},
}) {
  if (!isOpen || !restaurant) return null;

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 sm:p-6"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative max-w-2xl w-full bg-[#181614] rounded-3xl overflow-hidden shadow-2xl border border-[#C5A880]/60 p-6 sm:p-8 text-white space-y-5 max-h-[90vh] overflow-y-auto"
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 z-20 w-8 h-8 rounded-full bg-white/10 hover:bg-white text-white hover:text-black flex items-center justify-center transition cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Header */}
        <div className="space-y-1 border-b border-[#2D2721] pb-4">
          <span className="text-xs text-[#C5A880] font-sans uppercase tracking-[0.2em]">
            Signature Menu Showcase
          </span>
          <h3 className="font-serif text-2xl font-bold text-[#FFF9F0]">
            {restaurant.name}
          </h3>
          <p className="text-xs text-[#A89888] font-serif">
            {restaurant.hotel} • {restaurant.cuisine}
          </p>
        </div>

        {/* Photo */}
        <div className="aspect-[16/9] rounded-2xl overflow-hidden bg-black border border-[#322A21]">
          <img src={restaurant.image} alt={restaurant.name} className="w-full h-full object-cover" />
        </div>

        {/* Highlights */}
        <div className="space-y-3">
          <h4 className="font-serif font-bold text-base text-[#C5A880]">
            Celebrated Masterpieces
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {restaurant.signatureDishes.map((dish, i) => (
              <div key={i} className="bg-[#221E1A] p-3 rounded-xl border border-[#382F25] flex items-start space-x-2">
                <Sparkles className="w-4 h-4 text-[#C5A880] shrink-0 mt-0.5" />
                <div>
                  <span className="font-serif font-semibold text-xs text-[#FFF9F0] block">{dish}</span>
                  <span className="text-[10px] text-[#A89888] font-sans">Crafted with authentic ingredients</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Practical info */}
        <div className="bg-[#201D19] p-4 rounded-2xl border border-[#322A21] text-xs font-sans space-y-1.5 text-[#D4C3B3]">
          <p><strong className="text-[#C5A880]">Operating Timings:</strong> {restaurant.timings}</p>
          <p><strong className="text-[#C5A880]">Dress Code:</strong> {restaurant.dressCode}</p>
          <p><strong className="text-[#C5A880]">Average Meal for Two:</strong> {restaurant.priceRange} (₹4,500 – ₹10,000 plus taxes)</p>
        </div>

        <button
          type="button"
          onClick={() => {
            onClose();
            onOpenBooking(restaurant);
          }}
          className="w-full bg-[#C5A880] hover:bg-[#D4AF37] text-[#121212] font-sans font-bold text-xs uppercase tracking-widest py-3.5 rounded-xl transition shadow-lg cursor-pointer"
        >
          Book Table at {restaurant.name}
        </button>
      </div>
    </div>
  );
}
