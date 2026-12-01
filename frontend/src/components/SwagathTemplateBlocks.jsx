import React, { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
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
  Image as ImageIcon,
  Compass,
  ArrowRight,
  ChevronDown,
  Globe,
  Mail,
  ShieldCheck,
  Wine
} from "lucide-react";
import ToolkitImage, { AddPictureCard } from "./ToolkitImage.jsx";
import {
  addToCart,
  updateCartQty,
  getCartItems,
  subscribeCart
} from "../utils/cartStore.js";
import ToolkitText from "./ToolkitText.jsx";

/* ─────────────────────────────────────────────────────────────────────────────
   SWAGATH RESTAURANT BRAND CONSTANTS & OFFICIAL ASSETS
   From https://swagath.in/
   "India's Premier Chain of Private Restaurants"
───────────────────────────────────────────────────────────────────────────── */
export const SWAGATH_COLORS = {
  crimson: "#8F2925",
  crimsonDark: "#6b1b18",
  crimsonLight: "#a83733",
  gold: "#FFC904",
  goldDark: "#d4af37",
  black: "#000000",
  darkBg: "#0c0c0e",
  darkCard: "#16161a",
  lightGray: "#d9d9d9",
  bgGray: "#f8f8f8",
  borderDark: "rgba(255, 255, 255, 0.12)",
  white: "#ffffff"
};

export const SWAGATH_ASSETS = {
  logoWhite: "",
  heroBanner: "https://swagath.in/wp-content/uploads/2024/06/banner-03home-img.webp",
  headingDivider1: "https://swagath.in/wp-content/themes/swagath/assets/images/heading-divider-icon-1.webp",
  headingDivider2: "https://swagath.in/wp-content/themes/swagath/assets/images/heading-divider-2icon.webp",
  sIconDark: "",
  sIconAnimation: "",
  arrowBrown: "https://swagath.in/wp-content/themes/swagath/assets/images/brown-half-arrow.webp",
  flambeedImg: "https://swagath.in/wp-content/uploads/2023/12/about-where-feast-img.webp",
  missionIcon: "https://swagath.in/wp-content/uploads/2023/12/about-trdition-s-icon.webp",
  tradition1: "https://swagath.in/wp-content/uploads/2023/12/traditional-1slide-img.webp",
  tradition2: "https://swagath.in/wp-content/uploads/2023/12/traditional-2slide-img.webp",
  fssaiBadge: "https://swagath.in/wp-content/themes/swagath/assets/images/footer-cions-fssai.webp",
  liquorBadge: "https://swagath.in/wp-content/themes/swagath/assets/images/footer-icon-llicenced.webp"
};

export const SWAGATH_NAV_LINKS = [
  { id: "swagath-about", label: "About The Brand", target: "#about" },
  { id: "swagath-menu", label: "Food Menu", target: "#menu" },
  { id: "swagath-dining", label: "Dining & Events", target: "#dining" },
  { id: "swagath-franchise", label: "Own A Restaurant Franchise", target: "#franchise" },
  { id: "swagath-approach", label: "Our Approach", target: "#approach" },
  { id: "swagath-journal", label: "Journal & Sansaar", target: "#sansaar" },
  { id: "swagath-cuisines", label: "Main Cuisines", target: "#cuisines" },
  { id: "swagath-locations", label: "Locations", target: "#locations" }
];

export const SWAGATH_FOOD_PRESETS = [
  { name: "Butter Chicken", url: "https://swagath.in/wp-content/uploads/2025/03/Butter-chicken.webp" },
  { name: "Chicken Curry", url: "https://swagath.in/wp-content/uploads/2025/03/chicken-.webp" },
  { name: "Chicken Thali", url: "https://swagath.in/wp-content/uploads/2025/03/chicken-Thali-.webp" },
  { name: "Drumstick Lollipop", url: "https://swagath.in/wp-content/uploads/2025/03/Drum-stick-chicken-lolipop.webp" },
  { name: "Drumstick Chicken", url: "https://swagath.in/wp-content/uploads/2025/03/Drum-stick-chicken.webp" },
  { name: "Coastal Fish Fry", url: "https://swagath.in/wp-content/uploads/2025/03/DSC02538.webp" },
  { name: "Tandoori Kebab", url: "https://swagath.in/wp-content/uploads/2025/03/kawab-swagath-.webp" },
  { name: "Seekh Kebab", url: "https://swagath.in/wp-content/uploads/2025/03/Kawab-swagath-restaurant-.webp" },
  { name: "Malai Chicken Tikka", url: "https://swagath.in/wp-content/uploads/2025/03/Malai-chicken-tikka-swagath-restaurant-.webp" },
  { name: "Swagath Signature Mocktails", url: "https://swagath.in/wp-content/uploads/2025/03/mocktails-2.webp" },
  { name: "Artisan Mocktail", url: "https://swagath.in/wp-content/uploads/2025/03/mocktails-swagath.webp" },
  { name: "Cocktail Elixir", url: "https://swagath.in/wp-content/uploads/2025/03/mocktails.webp" },
  { name: "Steamed Momos", url: "https://swagath.in/wp-content/uploads/2025/03/Momos-.webp" },
  { name: "Mutton Rogan Josh", url: "https://swagath.in/wp-content/uploads/2025/03/mutton-swagath-restaurant-.webp" },
  { name: "Hot & Sour Soup", url: "https://swagath.in/wp-content/uploads/2025/03/soup-swagath-restaurant-.webp" },
  { name: "Tandoori Soya Chaap", url: "https://swagath.in/wp-content/uploads/2025/03/Soya-Chaap-.webp" }
];

export const SWAGATH_GALLERY_IMAGES = [
  "https://swagath.in/wp-content/uploads/2024/03/defence05img.webp",
  "https://swagath.in/wp-content/uploads/2024/03/elante06img.webp",
  "https://swagath.in/wp-content/uploads/2024/03/greater05img.webp",
  "https://swagath.in/wp-content/uploads/2024/03/noida01img.webp",
  "https://swagath.in/wp-content/uploads/2024/03/noida03img.webp",
  "https://swagath.in/wp-content/uploads/2024/03/noida05img.webp",
  "https://swagath.in/wp-content/uploads/2024/03/noida04img.webp",
  "https://swagath.in/wp-content/uploads/2024/03/noida06img.webp",
  "https://swagath.in/wp-content/uploads/2024/03/defence02img.webp",
  "https://swagath.in/wp-content/uploads/2024/03/greater03img.webp",
  "https://swagath.in/wp-content/uploads/2024/03/elante07img.webp",
  "https://swagath.in/wp-content/uploads/2024/03/elante03.webp",
  "https://swagath.in/wp-content/uploads/2024/03/greater01img.webp"
];

export const SWAGATH_MENU_ITEMS = [
  // Coastal & Seafood
  {
    id: "swagath-item-1",
    category: "coastal",
    name: "Butter Pepper Garlic Crab",
    hindiName: "मक्खन काली मिर्च लहसुन केकड़ा",
    desc: "Fresh mud crab wok-tossed in melted butter, cracked black pepper, and golden roasted garlic cloves. Swagath's globally acclaimed signature.",
    price: "₹1,450",
    numericPrice: 1450,
    tag: "Iconic Signature",
    isVeg: false,
    image: "https://swagath.in/wp-content/uploads/2025/03/DSC02538.webp"
  },
  {
    id: "swagath-item-2",
    category: "coastal",
    name: "Mangalorean Prawns Ghee Roast",
    hindiName: "मंगलूर प्रॉन घी रोस्ट",
    desc: "Plump coastal prawns slow-roasted in pure country ghee with stone-ground Byadgi red chillies and tangy Mangalore masala.",
    price: "₹895",
    numericPrice: 895,
    tag: "Bestseller",
    isVeg: false,
    image: "https://swagath.in/wp-content/uploads/2025/03/chicken-.webp"
  },
  {
    id: "swagath-item-3",
    category: "coastal",
    name: "Surmai Fish Curry with Neer Dosa",
    hindiName: "सुरमई करी और नीर डोसा",
    desc: "King fish steaks simmered in fresh coconut milk, kokum, and ground spices. Served alongside 3 feather-light steamed rice neer dosas.",
    price: "₹780",
    numericPrice: 780,
    tag: "Chef's Special",
    isVeg: false,
    image: "https://swagath.in/wp-content/uploads/2025/03/chicken-Thali-.webp"
  },
  {
    id: "swagath-item-4",
    category: "coastal",
    name: "Pomfret Tawa Fry (Whole Fish)",
    hindiName: "तवा फ्राइड पॉम्फ्रेट",
    desc: "Fresh whole silver pomfret marinated in coastal fiery masala and shallow-fried on a traditional iron griddle to a crisp golden finish.",
    price: "₹1,150",
    numericPrice: 1150,
    tag: "Catch of the Day",
    isVeg: false,
    image: "https://swagath.in/wp-content/uploads/2025/03/DSC02538.webp"
  },
  // North Indian & Mughlai
  {
    id: "swagath-item-5",
    category: "north-indian",
    name: "Swagath Special Butter Chicken",
    hindiName: "स्वागत स्पेशल बटर चिकन",
    desc: "Smoked tandoori chicken cooked in a velvety satin gravy of vine-ripened tomatoes, cashew paste, rich butter, and crushed kasoori methi.",
    price: "₹695",
    numericPrice: 695,
    tag: "50-Year Heritage",
    isVeg: false,
    image: "https://swagath.in/wp-content/uploads/2025/03/Butter-chicken.webp"
  },
  {
    id: "swagath-item-6",
    category: "north-indian",
    name: "Dal Swagath (Slow-Cooked Black Lentils)",
    hindiName: "दाल स्वागत",
    desc: "Urad lentils simmered overnight for 18 hours on charcoal embers with butter, cream, and gentle North Indian spices.",
    price: "₹495",
    numericPrice: 495,
    tag: "Vegetarian Gold",
    isVeg: true,
    image: "https://swagath.in/wp-content/uploads/2025/03/chicken-Thali-.webp"
  },
  {
    id: "swagath-item-7",
    category: "north-indian",
    name: "Mutton Rogan Josh Kashmiri",
    hindiName: "कश्मीरी मटन रोगन जोश",
    desc: "Tender goat shanks simmered in a fragrant Kashmiri gravy infused with ratanjot bark, sun-dried ginger, and crushed fennel.",
    price: "₹765",
    numericPrice: 765,
    tag: "Royal Mughlai",
    isVeg: false,
    image: "https://swagath.in/wp-content/uploads/2025/03/mutton-swagath-restaurant-.webp"
  },
  {
    id: "swagath-item-8",
    category: "north-indian",
    name: "Malai Chicken Tikka",
    hindiName: "मलाई चिकन टिक्का",
    desc: "Boneless chicken steeped in royal cardamom cream, hung curd, and mild cheese, charred to perfection in clay tandoor.",
    price: "₹645",
    numericPrice: 645,
    tag: "Tandoor Star",
    isVeg: false,
    image: "https://swagath.in/wp-content/uploads/2025/03/Malai-chicken-tikka-swagath-restaurant-.webp"
  },
  // Starters & Tandoor
  {
    id: "swagath-item-9",
    category: "starters",
    name: "Crispy Drumstick Chicken Lollipop",
    hindiName: "चिकन लॉलीपॉप",
    desc: "Crispy fried frenched chicken wings tossed with ginger, scallions, schezwan glaze, and roasted sesame.",
    price: "₹575",
    numericPrice: 575,
    tag: "Bar Favorite",
    isVeg: false,
    image: "https://swagath.in/wp-content/uploads/2025/03/Drum-stick-chicken-lolipop.webp"
  },
  {
    id: "swagath-item-10",
    category: "starters",
    name: "Tandoori Soya Chaap Tikka",
    hindiName: "तंदूरी सोया चाप",
    desc: "Juicy organic soya rolls marinated in spiced mustard oil marinade and hung yoghurt, grilled over natural charcoal embers.",
    price: "₹480",
    numericPrice: 480,
    tag: "Popular Veg",
    isVeg: true,
    image: "https://swagath.in/wp-content/uploads/2025/03/Soya-Chaap-.webp"
  },
  {
    id: "swagath-item-11",
    category: "starters",
    name: "Kakori & Seekh Kebab Platter",
    hindiName: "कबाबी स्वागत थाल",
    desc: "Melt-in-mouth mutton kakori and spiced minced chicken seekh skewers served with mint chutney and pickled onions.",
    price: "₹725",
    numericPrice: 725,
    tag: "House Special",
    isVeg: false,
    image: "https://swagath.in/wp-content/uploads/2025/03/kawab-swagath-.webp"
  },
  // Beverages & Mocktails
  {
    id: "swagath-item-12",
    category: "beverages",
    name: "Kokum Cooler Elixir",
    hindiName: "कोकम कूलर",
    desc: "Traditional wild coastal kokum fruit nectar infused with roasted cumin, rock salt, mint sprigs, and chilled sparkling soda.",
    price: "₹245",
    numericPrice: 245,
    tag: "Refreshing",
    isVeg: true,
    image: "https://swagath.in/wp-content/uploads/2025/03/mocktails-2.webp"
  },
  {
    id: "swagath-item-13",
    category: "beverages",
    name: "Swagath Sunrise Signature Mocktail",
    hindiName: "स्वागत सनराइज",
    desc: "Layered fresh Valencia orange juice, pomegranate syrup, crushed passionfruit, and a hint of fresh kaffir lime.",
    price: "₹265",
    numericPrice: 265,
    tag: "Crafted Mocktail",
    isVeg: true,
    image: "https://swagath.in/wp-content/uploads/2025/03/mocktails.webp"
  }
];

export const SWAGATH_LOCATIONS = [
  {
    city: "Delhi NCR",
    outlets: [
      {
        name: "Defence Colony Market",
        address: "14, Main Market, Defence Colony, New Delhi - 110024",
        phone: "+91 98278 17237",
        timing: "11:30 AM - 11:30 PM",
        type: "Flagship Restaurant & Bar"
      },
      {
        name: "Malviya Nagar",
        address: "Malviya Nagar Road, Near Corner Market, New Delhi - 110017",
        phone: "+91 98278 17237",
        timing: "12:00 PM - 11:30 PM",
        type: "Fine Dine Dining Room"
      },
      {
        name: "Janpath",
        address: "Janpath Road, Connaught Place Outer Circle, New Delhi",
        phone: "+91 98278 17237",
        timing: "12:00 PM - 11:30 PM",
        type: "Heritage Dining & Bar"
      },
      {
        name: "Greater Kailash",
        address: "M-Block Market, Greater Kailash II, New Delhi - 110048",
        phone: "+91 98278 17237",
        timing: "12:00 PM - 11:30 PM",
        type: "Private Dining Suites"
      }
    ]
  },
  {
    city: "Haryana / Gurgaon",
    outlets: [
      {
        name: "Sector 29, Gurgaon",
        address: "SCO 28-29, Leisure Valley Road, Sector 29, Gurugram, Haryana - 122002",
        phone: "+91 98278 17237",
        timing: "12:00 PM - 12:00 AM",
        type: "Restro Bar & Terrace"
      },
      {
        name: "Ambience Mall, Gurugram",
        address: "3rd Floor, Food & Dining Boulevard, Ambience Mall, NH-8, Gurugram",
        phone: "+91 92055 58824",
        timing: "11:30 AM - 11:00 PM",
        type: "Mall Flagship & Bar"
      },
      {
        name: "Sector 4, Panchkula",
        address: "SCO 112-113, Sector 4, Panchkula, Haryana - 134112",
        phone: "+91 98278 17237",
        timing: "12:00 PM - 11:00 PM",
        type: "Family Restaurant"
      }
    ]
  },
  {
    city: "Chandigarh",
    outlets: [
      {
        name: "Elante Mall, Chandigarh",
        address: "Courtyard, Elante Mall, Industrial Area Phase I, Chandigarh - 160002",
        phone: "+91 98278 17237",
        timing: "11:30 AM - 11:30 PM",
        type: "Luxury Dining Lounge"
      },
      {
        name: "Sector 26, Chandigarh",
        address: "SCO 7, Madhya Marg, Sector 26, Chandigarh - 160019",
        phone: "+91 98278 17237",
        timing: "12:00 PM - 11:30 PM",
        type: "Private Dining & Restro Bar"
      }
    ]
  },
  {
    city: "Punjab",
    outlets: [
      {
        name: "Swagath Restro Bar Jalandhar",
        address: "Model Town Road, Near Geeta Mandir, Jalandhar, Punjab - 144003",
        phone: "+91 98278 17237",
        timing: "12:00 PM - 11:30 PM",
        type: "Restro Bar & Banquet"
      },
      {
        name: "Swagath Restaurant & Bar Amritsar",
        address: "Ranjit Avenue, B-Block, Amritsar, Punjab - 143001",
        phone: "+91 98278 17237",
        timing: "12:00 PM - 11:30 PM",
        type: "Fine Dine & Bar"
      },
      {
        name: "Swagath Restaurant & Bar Kharar",
        address: "Chandigarh-Kharar Highway, Kharar, Greater Mohali, Punjab",
        phone: "+91 98278 17237",
        timing: "12:00 PM - 11:00 PM",
        type: "Family & Event Hall"
      },
      {
        name: "Bhupindra Road, Patiala",
        address: "Bhupindra Road, Civil Lines, Patiala, Punjab - 147001",
        phone: "+91 98278 17237",
        timing: "12:00 PM - 11:00 PM",
        type: "Royal Dining Room"
      },
      {
        name: "Sector 79, Mohali",
        address: "SCO 45-46, Sector 79, SAS Nagar Mohali, Punjab",
        phone: "+91 98278 17237",
        timing: "12:00 PM - 11:30 PM",
        type: "Restro Lounge"
      },
      {
        name: "HG Eaton Plaza, Barnala",
        address: "HG Eaton Plaza, Club Road, Barnala, Punjab - 148101",
        phone: "+91 98278 17237",
        timing: "12:00 PM - 11:00 PM",
        type: "Restaurant & Bar"
      }
    ]
  },
  {
    city: "Uttar Pradesh",
    outlets: [
      {
        name: "Sector 18, Noida",
        address: "P-14, Pocket P, Sector 18, Noida, Uttar Pradesh - 201301",
        phone: "+91 98278 17237",
        timing: "12:00 PM - 11:30 PM",
        type: "Signature Restro Bar"
      },
      {
        name: "DLF Mall of India, Noida",
        address: "Level 4, Food Court & Dining Walk, Sector 18, Noida",
        phone: "+91 98278 17237",
        timing: "11:30 AM - 11:00 PM",
        type: "Dine-In Lounge"
      },
      {
        name: "Omega-1, Greater Noida",
        address: "Commercial Plaza, Omega 1, Greater Noida, UP - 201310",
        phone: "+91 98278 17237",
        timing: "12:00 PM - 11:00 PM",
        type: "Dining Hall"
      },
      {
        name: "Knowledge Park III, Greater Noida",
        address: "Plot 8, Knowledge Park III, Greater Noida, UP",
        phone: "+91 98278 17237",
        timing: "12:00 PM - 11:00 PM",
        type: "Student & Corporate Hub"
      }
    ]
  }
];

export const SWAGATH_FAQS = [
  {
    q: "Does Swagath Have A Nationwide Presence?",
    a: "Yes, Swagath has a nationwide presence, covering major locations like Uttar Pradesh, Chandigarh, Delhi, Punjab and Haryana. We continue to expand our exclusive culinary experiences across India."
  },
  {
    q: "Does Swagath Source Its Ingredients From Local Farmers?",
    a: "Absolutely! We proudly source our ingredients from local farmers and certified coastal fishermen, ensuring unmatched freshness and supporting communities. This allows us to craft authentic dishes that capture the vibrant aroma of fresh herbs and coastal spices."
  },
  {
    q: "Does Swagath Offer Franchise Opportunities?",
    a: "Yes, we do offer Swagath restaurant franchise opportunities. As a premier chain of private restaurants, we seek partners who share our passion for culinary perfection, service excellence, and brand heritage."
  },
  {
    q: "What Is Swagath’s Approach To Preparing Food And Caring For Its Clients?",
    a: "At Swagath, we prioritise quality and authentic culinary heritage. We serve traditional coastal, North Indian, and Mughlai recipes with artisanal precision, ensuring every guest enjoys warm Indian hospitality and a royal dining memory."
  },
  {
    q: "What Makes Swagath A Leading Private Restaurant In India?",
    a: "For over 50 years, the pioneers behind Swagath have championed authentic coastal, Mangalorean, Chettinad, and North Indian cuisine. With 15+ premier locations, private dining suites, and bespoke hospitality, Swagath turns every gathering into a cherished celebration."
  }
];

/* ─────────────────────────────────────────────────────────────────────────────
   REUSABLE EDITABLE IMAGE FOR SWAGATH
───────────────────────────────────────────────────────────────────────────── */
export function SwagathEditableImage({
  src,
  alt = "Swagath Dish",
  className = "",
  wrapperClassName = "",
  previewMode = false,
  onImageChange,
  onRemove,
  onDelete,
  label = "Food Image",
  fallbackSrc = "https://swagath.in/wp-content/uploads/2025/03/Butter-chicken.webp",
  presets = SWAGATH_FOOD_PRESETS
}) {
  return (
    <ToolkitImage
      src={src}
      alt={alt}
      className={className}
      wrapperClassName={wrapperClassName}
      previewMode={previewMode}
      onImageChange={onImageChange}
      onRemove={onRemove}
      onDelete={onDelete}
      label={label}
      fallbackSrc={fallbackSrc}
      presets={presets}
    />
  );
}

/* ─────────────────────────────────────────────────────────────────────────────
   1. SWAGATH SITE HEADER (LUXURY STICKY NAVIGATION + FULLSCREEN SLIDE DRAWER)
───────────────────────────────────────────────────────────────────────────── */
export function SwagathSiteHeader({
  siteName = "Swagath",
  previewMode = false,
  standalone = false,
  headerData = {},
  onUpdateHeader,
  onLocateClick,
  onBookTableClick
}) {
  const [selectedId, setSelectedId] = useState(null);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [cartCount, setCartCount] = useState(0);

  const navLinks =
    headerData?.navLinks && headerData.navLinks.length > 0
      ? headerData.navLinks
      : SWAGATH_NAV_LINKS;

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 40);
    };
    window.addEventListener("scroll", handleScroll);

    const updateCount = () => {
      const items = getCartItems();
      const count = items.reduce((acc, item) => acc + (item.quantity || 1), 0);
      setCartCount(count);
    };
    updateCount();
    const unsub = subscribeCart(updateCount);

    return () => {
      window.removeEventListener("scroll", handleScroll);
      unsub();
      document.body.classList.remove("swagath-menu-active");
    };
  }, []);

  const toggleMenu = () => {
    setIsMenuOpen((prev) => {
      const next = !prev;
      if (next) {
        document.body.classList.add("swagath-menu-active");
      } else {
        document.body.classList.remove("swagath-menu-active");
      }
      return next;
    });
  };

  const closeMenu = () => {
    setIsMenuOpen(false);
    document.body.classList.remove("swagath-menu-active");
  };

  const scrollTo = (hash) => {
    closeMenu();
    const el = document.querySelector(hash);
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <>
      <header
        id="swagath-site-header"
        className={`w-full transition-all duration-300 ${
          standalone
            ? `sticky top-0 z-40 ${
                isScrolled
                  ? "bg-[#000000]/95 backdrop-blur-md py-3 shadow-2xl border-b border-[#8F2925]/30"
                  : "bg-black/90 backdrop-blur-sm py-4 shadow-lg border-b border-[#8F2925]/20"
              }`
            : "relative z-30 bg-[#000000] py-3 sm:py-3.5 shadow-2xl border-b border-[#8F2925]/30"
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          {/* Brand Title (Logo Removed as requested, clean regal typography) */}
          <div className="flex items-center gap-3 shrink-0">
            {headerData?.logo ? (
              <div className="inline-block transition-transform hover:scale-105">
                <SwagathEditableImage
                  src={headerData.logo}
                  alt={siteName || "Swagath"}
                  label="Header Logo"
                  className="h-10 sm:h-12 w-auto object-contain drop-shadow cursor-pointer"
                  wrapperClassName="inline-block"
                  previewMode={previewMode}
                  onImageChange={(newLogo) => onUpdateHeader?.({ ...(headerData || {}), logo: newLogo })}
                  fallbackSrc=""
                />
              </div>
            ) : (
              <a
                href="#swagath-hero"
                onClick={(e) => {
                  e.preventDefault();
                  scrollTo("#swagath-hero");
                }}
                className="group flex flex-col cursor-pointer select-none"
              >
                <span
                  className="text-2xl sm:text-3xl font-bold tracking-[0.18em] text-[#FFC904] group-hover:text-white transition-colors uppercase leading-none drop-shadow"
                  style={{ fontFamily: "'Gilda Display', serif" }}
                >
                  {siteName || "Swagath"}
                </span>
                <span className="text-[9px] uppercase tracking-[0.22em] text-[#d9d9d9]/70 font-sans mt-0.5">
                  Private Dining & Coastal
                </span>
              </a>
            )}
            <ToolkitText
              id="swagath-header-tagline"
              label="Header Tagline"
              value={headerData?.tagline !== undefined ? headerData.tagline : "India's Premier Private Restaurants"}
              onChange={(val) => onUpdateHeader?.({ ...(headerData || {}), tagline: val })}
              isSelected={!previewMode && selectedId === "swagath-header-tagline"}
              onSelect={setSelectedId}
              previewMode={previewMode}
              singleLine
              tag="span"
              className="hidden 2xl:inline-block text-[11px] uppercase tracking-[0.25em] text-[#d9d9d9] font-medium border-l border-white/20 pl-3"
            />
          </div>

          {/* Desktop Navigation Links (Directly in header navbar - fixes overlap) */}
          <nav className="hidden lg:flex items-center space-x-3 xl:space-x-6 text-[11px] xl:text-xs uppercase tracking-widest font-semibold text-white/90 min-w-0 overflow-x-auto no-scrollbar py-1">
            {navLinks.map((item, idx) => (
              <a
                key={item.id || idx}
                href={item.target}
                onClick={(e) => {
                  if (!previewMode) {
                    e.preventDefault();
                    setSelectedId(`swagath-nav-${item.id || idx}`);
                    return;
                  }
                  e.preventDefault();
                  scrollTo(item.target);
                }}
                className="hover:text-[#FFC904] transition-colors py-1 cursor-pointer border-b border-transparent hover:border-[#FFC904] shrink-0 whitespace-nowrap"
              >
                <ToolkitText
                  id={`swagath-nav-${item.id || idx}`}
                  label={`Nav: ${item.label}`}
                  value={item.label}
                  onChange={(val) => {
                    const next = [...navLinks];
                    next[idx] = { ...next[idx], label: val };
                    onUpdateHeader?.({ ...(headerData || {}), navLinks: next });
                  }}
                  isSelected={!previewMode && selectedId === `swagath-nav-${item.id || idx}`}
                  onSelect={setSelectedId}
                  previewMode={previewMode}
                  singleLine
                  tag="span"
                />
              </a>
            ))}
          </nav>

          {/* Action CTAs & Mobile Toggle */}
          <div className="flex items-center gap-2.5 sm:gap-4 shrink-0">
            <button
              type="button"
              onClick={onLocateClick || (() => scrollTo("#locations"))}
              className="hidden sm:inline-flex items-center gap-1.5 border border-white/80 hover:border-[#8F2925] hover:bg-[#8F2925] text-white px-3.5 xl:px-4 py-1.5 text-xs uppercase tracking-widest font-semibold transition-all duration-300 rounded-sm shadow-sm cursor-pointer"
            >
              <MapPin className="w-3.5 h-3.5 text-[#FFC904]" />
              <ToolkitText
                id="swagath-header-locate-btn"
                label="Locate Us Button"
                value={headerData?.locateBtnText || "Locate Us"}
                onChange={(val) => onUpdateHeader?.({ ...(headerData || {}), locateBtnText: val })}
                isSelected={!previewMode && selectedId === "swagath-header-locate-btn"}
                onSelect={setSelectedId}
                previewMode={previewMode}
                singleLine
                tag="span"
                className="inline-block"
              />
            </button>

            <button
              type="button"
              onClick={onBookTableClick || (() => scrollTo("#dining"))}
              className="inline-flex items-center gap-1.5 bg-[#8F2925] hover:bg-[#a83733] text-white px-3.5 xl:px-4 py-1.5 text-xs uppercase tracking-widest font-semibold transition-all duration-300 rounded-sm shadow-lg shadow-[#8F2925]/30 cursor-pointer"
            >
              <Calendar className="w-3.5 h-3.5 text-[#FFC904]" />
              <ToolkitText
                id="swagath-header-reserve-btn"
                label="Reserve Table Button"
                value={headerData?.reserveBtnText || "Reserve Table"}
                onChange={(val) => onUpdateHeader?.({ ...(headerData || {}), reserveBtnText: val })}
                isSelected={!previewMode && selectedId === "swagath-header-reserve-btn"}
                onSelect={setSelectedId}
                previewMode={previewMode}
                singleLine
                tag="span"
                className="inline-block"
              />
            </button>

            {/* Cart Shortcut if items in cart */}
            {cartCount > 0 && (
              <a
                href="#menu"
                onClick={(e) => {
                  e.preventDefault();
                  scrollTo("#menu");
                }}
                className="relative p-2 text-white hover:text-[#FFC904] transition-colors"
                title="View order"
              >
                <ShoppingBag className="w-5 h-5" />
                <span className="absolute -top-1 -right-1 bg-[#8F2925] text-white text-[10px] w-4 h-4 rounded-full flex items-center justify-center font-bold">
                  {cartCount}
                </span>
              </a>
            )}

            {/* Mobile Hamburger Toggle (hidden on desktop to avoid overlap) */}
            <button
              type="button"
              onClick={toggleMenu}
              aria-label="Toggle Navigation Menu"
              className="lg:hidden w-9 h-9 flex flex-col items-center justify-center gap-1.5 focus:outline-none group p-1"
            >
              <span
                className={`w-6 h-[2px] bg-white transition-all duration-300 transform ${
                  isMenuOpen ? "rotate-45 translate-y-[8px] bg-[#FFC904]" : ""
                }`}
              />
              <span
                className={`w-6 h-[2px] bg-white transition-all duration-200 ${
                  isMenuOpen ? "opacity-0" : ""
                }`}
              />
              <span
                className={`w-6 h-[2px] bg-white transition-all duration-300 transform ${
                  isMenuOpen ? "-rotate-45 -translate-y-[8px] bg-[#FFC904]" : ""
                }`}
              />
            </button>
          </div>
        </div>

        {/* Mobile / Tablet Dropdown Menu - Directly below header, NO portal or window-spanning overlay */}
        {isMenuOpen && (
          <div className="lg:hidden absolute top-full left-0 right-0 bg-[#0c0c0e]/98 backdrop-blur-xl border-b border-[#8F2925]/40 shadow-2xl z-50 px-6 py-5 transition-all duration-300 animate-in fade-in slide-in-from-top-2">
            <div className="flex items-center justify-between pb-3 mb-3 border-b border-white/10">
              <span
                className="text-lg font-bold tracking-widest text-[#FFC904] uppercase font-serif"
                style={{ fontFamily: "'Gilda Display', serif" }}
              >
                {siteName || "Swagath"}
              </span>
              <button
                type="button"
                onClick={closeMenu}
                aria-label="Close Navigation Menu"
                className="w-7 h-7 rounded-full border border-white/20 flex items-center justify-center hover:bg-[#8F2925] transition-colors cursor-pointer text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <ul className="space-y-2.5">
              {navLinks.map((item, idx) => (
                <li key={item.id || idx}>
                  <a
                    href={item.target}
                    onClick={(e) => {
                      e.preventDefault();
                      scrollTo(item.target);
                    }}
                    className="block text-base font-serif text-white hover:text-[#FFC904] transition-colors py-1 cursor-pointer"
                    style={{ fontFamily: "'Gilda Display', serif" }}
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
            <div className="pt-4 mt-3 border-t border-white/10 flex flex-col gap-2">
              <button
                type="button"
                onClick={() => {
                  closeMenu();
                  if (onLocateClick) onLocateClick();
                  else scrollTo("#locations");
                }}
                className="w-full inline-flex items-center justify-center gap-2 border border-white/80 hover:bg-[#8F2925] text-white py-2 text-xs uppercase tracking-widest font-semibold rounded-sm"
              >
                <MapPin className="w-3.5 h-3.5 text-[#FFC904]" />
                Locate Us
              </button>
              <button
                type="button"
                onClick={() => {
                  closeMenu();
                  if (onBookTableClick) onBookTableClick();
                  else scrollTo("#dining");
                }}
                className="w-full inline-flex items-center justify-center gap-2 bg-[#8F2925] hover:bg-[#a83733] text-white py-2 text-xs uppercase tracking-widest font-semibold rounded-sm shadow-lg"
              >
                <Calendar className="w-3.5 h-3.5 text-[#FFC904]" />
                Reserve Table
              </button>
            </div>
          </div>
        )}
      </header>
    </>
  );
}

/* ─────────────────────────────────────────────────────────────────────────────
   2. SWAGATH HERO BLOCK ("Indian Authenticity" & Luxury Culinary Indulgence)
───────────────────────────────────────────────────────────────────────────── */
export function SwagathHeroBlock({
  block,
  onUpdate,
  previewMode = false,
  onScrollClick
}) {
  const [selectedId, setSelectedId] = useState(null);
  const hindiTag = block["swagath-hero-hindi"] || "भारतीय व्यंजनों का स्वाद";
  const heading = block["swagath-hero-title"] || "Indian Authenticity";
  const subtext = block["swagath-hero-sub"] || "LUXURY CULINARY INDULGENCE";
  const heroBg = block["swagath-hero-bg"] || SWAGATH_ASSETS.heroBanner;

  const scrollToWelcome = () => {
    if (onScrollClick) {
      onScrollClick();
      return;
    }
    const welcome = document.querySelector("#welcome");
    if (welcome) {
      welcome.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <section
      id="swagath-hero"
      className="relative min-h-[90vh] md:min-h-screen flex items-end justify-between overflow-hidden bg-cover bg-center text-white"
      style={{ backgroundImage: `url(${heroBg})` }}
    >
      {/* Cinematic Dark Gradient Overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-black via-black/45 to-black/60 pointer-events-none" />

      {/* Decorative Golden Ambient Accent */}
      <div className="absolute top-1/3 left-1/4 w-96 h-96 bg-[#8F2925]/25 rounded-full blur-3xl pointer-events-none" />

      {/* Hero Background Image Editor Badge */}
      {!previewMode && (
        <div className="absolute top-6 right-6 z-20 flex items-center gap-2 bg-black/70 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/20 shadow-xl">
          <span className="text-[11px] text-gray-300 font-medium">Hero Image:</span>
          <SwagathEditableImage
            src={heroBg}
            alt="Hero Banner Image"
            label="Hero Background Banner"
            className="w-8 h-8 rounded-full object-cover border border-[#FFC904] cursor-pointer"
            wrapperClassName="inline-block"
            previewMode={previewMode}
            onImageChange={(newBg) => onUpdate({ ...block, "swagath-hero-bg": newBg })}
            fallbackSrc={SWAGATH_ASSETS.heroBanner}
          />
        </div>
      )}

      <div className={`relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16 sm:pb-24 ${previewMode ? "pt-24 sm:pt-32" : "pt-12 sm:pt-16"}`}>
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-8">
          {/* Main Hero Typography */}
          <div className="max-w-3xl">
            <ToolkitText
              id={`${block.id}-hindi`}
              label="Hindi Subtitle"
              value={hindiTag}
              onChange={(val) => onUpdate({ ...block, "swagath-hero-hindi": val })}
              isSelected={!previewMode && selectedId === `${block.id}-hindi`}
              onSelect={setSelectedId}
              previewMode={previewMode}
              singleLine
              tag="span"
              className="text-[#FFC904] text-lg sm:text-2xl font-medium tracking-wide mb-2 block drop-shadow cursor-text"
              style={{ fontFamily: "'Hind', sans-serif" }}
            />

            <ToolkitText
              id={`${block.id}-title`}
              label="Hero Main Title"
              value={heading}
              onChange={(val) => onUpdate({ ...block, "swagath-hero-title": val })}
              isSelected={!previewMode && selectedId === `${block.id}-title`}
              onSelect={setSelectedId}
              previewMode={previewMode}
              singleLine
              tag="h1"
              className="text-4xl sm:text-6xl md:text-7xl lg:text-8xl font-normal text-white leading-[1.05] drop-shadow-2xl my-2 block cursor-text"
              style={{ fontFamily: "'Gilda Display', serif" }}
            />

            <ToolkitText
              id={`${block.id}-sub`}
              label="Hero Tagline"
              value={subtext}
              onChange={(val) => onUpdate({ ...block, "swagath-hero-sub": val })}
              isSelected={!previewMode && selectedId === `${block.id}-sub`}
              onSelect={setSelectedId}
              previewMode={previewMode}
              singleLine
              tag="p"
              className="text-xs sm:text-sm md:text-base font-semibold tracking-[0.3em] uppercase text-gray-200 mt-3 drop-shadow block cursor-text"
            />
          </div>

          {/* Scroll Down Indicator */}
          <div className="flex items-center md:justify-end">
            <button
              type="button"
              onClick={scrollToWelcome}
              className="group inline-flex items-center gap-3 text-xs uppercase tracking-[0.25em] text-white/90 hover:text-[#FFC904] transition-colors bg-black/40 backdrop-blur-md px-5 py-3 rounded-full border border-white/20 hover:border-[#FFC904] cursor-pointer"
            >
              <ToolkitText
                id={`${block.id}-scroll-btn`}
                label="Scroll Down Text"
                value={block["swagath-hero-scroll-text"] || "Scroll Down"}
                onChange={(val) => onUpdate({ ...block, "swagath-hero-scroll-text": val })}
                isSelected={!previewMode && selectedId === `${block.id}-scroll-btn`}
                onSelect={setSelectedId}
                previewMode={previewMode}
                singleLine
                tag="span"
                className="inline-block"
              />
              <ChevronDown className="w-4 h-4 animate-bounce text-[#FFC904]" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ─────────────────────────────────────────────────────────────────────────────
   3. SWAGATH WELCOME & CULTURAL CALLIGRAPHY BLOCK
   Features:
   - "आपका स्वागत है"
   - "Serving Delicious Flavours Since 1975"
   - 3 Iconic Vertical Hindi Script Columns
   - Continuous flowing food showcase marquee with 16 authentic Swagath dishes
───────────────────────────────────────────────────────────────────────────── */
export function SwagathWelcomeBlock({
  block,
  onUpdate,
  previewMode = false
}) {
  const [selectedId, setSelectedId] = useState(null);
  const hindiHead = block["swagath-welcome-hindi"] || "आपका स्वागत है";
  const title = block["swagath-welcome-title"] || "Serving Delicious Flavours Since 1975";
  const desc =
    block["swagath-welcome-desc"] ||
    "For over 50 years, SWAGATH has had a wonderful journey. We offer delicious meals and unique dishes filled with amazing flavours and luxurious aromas. We invite families to enjoy a special dining experience and celebrate our love for great food.";

  // Authentic vertical Hindi phrases from Swagath
  const defaultCol1 = [
    "भा र ती य   व्यं ज नों   का   स्वा द",
    "स म्पू र्ण   सं स्कृ ति   था ली",
    "स्वा द   स ह प रि वा र   स्वा ग त   में",
    "स्वा दि ष्ट   र सों   औ र   ज़ा य कों   का   सं ग्र ह"
  ];

  const defaultCol2 = [
    "स्वा द   औ र   सं स्कृ ति   का   सं ग म",
    "ल ज़ी ज़   खा ने   का   लु त्फ़   उ ठा एं",
    "द क्षि णी   भा र ती य   व्यं ज न   का   स्वा द",
    "च टा के दा र   पं जा बी   व्यं ज न",
    "म ज़े दा र   मु ग़ ल ई   पे श क शें",
    "स्वा द,   मु स्का न,   औ र   सं तु ष्टि   के   र स"
  ];

  const defaultCol3 = [
    "स्वा ग त   की   र सो ई   से",
    "भा र ती य   ज़ा य के   के   कॉ न्टि नें ट ल   व्यं ज न",
    "गु ला ब   जा मु न   की   मि ठा स   औ र   मी ठी   या दें",
    "स्वा ग त   में   आ प का   अ नु भ व   सु ख द   र हे"
  ];

  const col1 = block["swagath-welcome-col1"] || defaultCol1;
  const col2 = block["swagath-welcome-col2"] || defaultCol2;
  const col3 = block["swagath-welcome-col3"] || defaultCol3;

  const marqueeDishes = block["swagath-marquee-dishes"] || SWAGATH_FOOD_PRESETS;

  const updateMarqueeDish = (idx, field, val) => {
    const next = [...marqueeDishes];
    next[idx] = { ...next[idx], [field]: val };
    onUpdate({ ...block, "swagath-marquee-dishes": next });
  };

  const updateColPhrase = (colKey, idx, val) => {
    const list = [...(block[colKey] || (colKey === "swagath-welcome-col1" ? defaultCol1 : colKey === "swagath-welcome-col2" ? defaultCol2 : defaultCol3))];
    list[idx] = val;
    onUpdate({ ...block, [colKey]: list });
  };

  return (
    <section id="welcome" className="py-20 md:py-28 bg-[#fdfbf7] text-[#111111] overflow-hidden">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        {/* Section Heading & Official Divider */}
        <ToolkitText
          id={`${block.id}-welcome-hindi`}
          label="Welcome Hindi Tagline"
          value={hindiHead}
          onChange={(val) => onUpdate({ ...block, "swagath-welcome-hindi": val })}
          isSelected={!previewMode && selectedId === `${block.id}-welcome-hindi`}
          onSelect={setSelectedId}
          previewMode={previewMode}
          singleLine
          tag="span"
          className="text-[#8F2925] text-lg sm:text-2xl font-semibold mb-2 block cursor-text"
          style={{ fontFamily: "'Hind', sans-serif" }}
        />

        <ToolkitText
          id={`${block.id}-welcome-title`}
          label="Welcome Title"
          value={title}
          onChange={(val) => onUpdate({ ...block, "swagath-welcome-title": val })}
          isSelected={!previewMode && selectedId === `${block.id}-welcome-title`}
          onSelect={setSelectedId}
          previewMode={previewMode}
          singleLine
          tag="h2"
          className="text-3xl sm:text-5xl md:text-6xl text-[#111111] font-normal leading-tight my-4 block cursor-text"
          style={{ fontFamily: "'Gilda Display', serif" }}
        />

        <div className="flex justify-center my-6">
          <img
            src={SWAGATH_ASSETS.headingDivider1}
            alt="Heading Divider"
            className="h-4 sm:h-5 w-auto object-contain"
          />
        </div>

        <ToolkitText
          id={`${block.id}-welcome-desc`}
          label="Welcome Description"
          value={desc}
          onChange={(val) => onUpdate({ ...block, "swagath-welcome-desc": val })}
          isSelected={!previewMode && selectedId === `${block.id}-welcome-desc`}
          onSelect={setSelectedId}
          previewMode={previewMode}
          singleLine={false}
          tag="p"
          className="text-base sm:text-lg md:text-xl text-[#444444] leading-relaxed max-w-3xl mx-auto font-light block cursor-text"
        />
      </div>

      {/* Vertical Hindi Calligraphy Decorative Pillars */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 mt-16 sm:mt-24">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 py-8 border-y border-[#8F2925]/20 bg-white/60 rounded-xl shadow-xs">
          {/* Pillar 1 */}
          <div className="flex flex-col items-center justify-start text-center border-b md:border-b-0 md:border-r border-[#8F2925]/15 pb-6 md:pb-0 px-4">
            <ToolkitText
              id={`${block.id}-p1-title`}
              label="Pillar 1 Title"
              value={block["swagath-welcome-p1-title"] || "स्वाद और परंपरा"}
              onChange={(val) => onUpdate({ ...block, "swagath-welcome-p1-title": val })}
              isSelected={!previewMode && selectedId === `${block.id}-p1-title`}
              onSelect={setSelectedId}
              previewMode={previewMode}
              singleLine
              tag="span"
              className="text-xs uppercase tracking-[0.2em] text-[#8F2925] font-bold mb-4 block"
            />
            <div className="space-y-4 text-xs sm:text-sm tracking-widest text-[#555] font-serif w-full">
              {col1.map((phrase, i) => (
                <div
                  key={i}
                  className="py-1 px-3 bg-[#fdf8f4] rounded-md border border-[#8F2925]/10 text-[#8F2925] font-medium"
                >
                  <ToolkitText
                    id={`${block.id}-p1-phrase-${i}`}
                    label={`Pillar 1 Line ${i + 1}`}
                    value={phrase}
                    onChange={(val) => updateColPhrase("swagath-welcome-col1", i, val)}
                    isSelected={!previewMode && selectedId === `${block.id}-p1-phrase-${i}`}
                    onSelect={setSelectedId}
                    previewMode={previewMode}
                    singleLine
                    tag="span"
                    className="block"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Pillar 2 */}
          <div className="flex flex-col items-center justify-start text-center border-b md:border-b-0 md:border-r border-[#8F2925]/15 pb-6 md:pb-0 px-4">
            <ToolkitText
              id={`${block.id}-p2-title`}
              label="Pillar 2 Title"
              value={block["swagath-welcome-p2-title"] || "संस्कृति और संगम"}
              onChange={(val) => onUpdate({ ...block, "swagath-welcome-p2-title": val })}
              isSelected={!previewMode && selectedId === `${block.id}-p2-title`}
              onSelect={setSelectedId}
              previewMode={previewMode}
              singleLine
              tag="span"
              className="text-xs uppercase tracking-[0.2em] text-[#8F2925] font-bold mb-4 block"
            />
            <div className="space-y-3 text-xs sm:text-sm tracking-widest text-[#555] font-serif w-full">
              {col2.map((phrase, i) => (
                <div
                  key={i}
                  className="py-1 px-3 bg-[#fdf8f4] rounded-md border border-[#8F2925]/10 text-[#8F2925] font-medium"
                >
                  <ToolkitText
                    id={`${block.id}-p2-phrase-${i}`}
                    label={`Pillar 2 Line ${i + 1}`}
                    value={phrase}
                    onChange={(val) => updateColPhrase("swagath-welcome-col2", i, val)}
                    isSelected={!previewMode && selectedId === `${block.id}-p2-phrase-${i}`}
                    onSelect={setSelectedId}
                    previewMode={previewMode}
                    singleLine
                    tag="span"
                    className="block"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Pillar 3 */}
          <div className="flex flex-col items-center justify-start text-center px-4">
            <ToolkitText
              id={`${block.id}-p3-title`}
              label="Pillar 3 Title"
              value={block["swagath-welcome-p3-title"] || "स्वागत की रसोई"}
              onChange={(val) => onUpdate({ ...block, "swagath-welcome-p3-title": val })}
              isSelected={!previewMode && selectedId === `${block.id}-p3-title`}
              onSelect={setSelectedId}
              previewMode={previewMode}
              singleLine
              tag="span"
              className="text-xs uppercase tracking-[0.2em] text-[#8F2925] font-bold mb-4 block"
            />
            <div className="space-y-4 text-xs sm:text-sm tracking-widest text-[#555] font-serif w-full">
              {col3.map((phrase, i) => (
                <div
                  key={i}
                  className="py-1 px-3 bg-[#fdf8f4] rounded-md border border-[#8F2925]/10 text-[#8F2925] font-medium"
                >
                  <ToolkitText
                    id={`${block.id}-p3-phrase-${i}`}
                    label={`Pillar 3 Line ${i + 1}`}
                    value={phrase}
                    onChange={(val) => updateColPhrase("swagath-welcome-col3", i, val)}
                    isSelected={!previewMode && selectedId === `${block.id}-p3-phrase-${i}`}
                    onSelect={setSelectedId}
                    previewMode={previewMode}
                    singleLine
                    tag="span"
                    className="block"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Infinite Flowing Food Showcase Marquee */}
      <div className="mt-16 sm:mt-24 pt-6">
        <div className="text-center mb-6">
          <ToolkitText
            id={`${block.id}-marquee-header`}
            label="Marquee Header Text"
            value={block["swagath-marquee-title"] || "Curated Epicurean Delights"}
            onChange={(val) => onUpdate({ ...block, "swagath-marquee-title": val })}
            isSelected={!previewMode && selectedId === `${block.id}-marquee-header`}
            onSelect={setSelectedId}
            previewMode={previewMode}
            singleLine
            tag="p"
            className="text-xs uppercase tracking-[0.3em] text-[#8F2925] font-bold block"
          />
        </div>
        <div className="relative w-full overflow-hidden py-4 bg-[#111111]">
          <div className="flex w-[200%] animate-marquee gap-6">
            {[...marqueeDishes, ...marqueeDishes].map((dish, idx) => (
              <div
                key={idx}
                className="flex-shrink-0 w-44 sm:w-56 group relative rounded-lg overflow-hidden border border-white/10 bg-black/60 shadow-lg"
              >
                <div className="h-36 sm:h-44 overflow-hidden relative">
                  <SwagathEditableImage
                    src={dish.url}
                    alt={dish.name}
                    label={`${dish.name} Photo`}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    wrapperClassName="w-full h-full"
                    previewMode={previewMode}
                    onImageChange={(newImg) => updateMarqueeDish(idx % marqueeDishes.length, "url", newImg)}
                    presets={SWAGATH_FOOD_PRESETS}
                  />
                </div>
                <div className="p-2.5 text-center bg-gradient-to-t from-black via-black/90 to-transparent">
                  <ToolkitText
                    id={`${block.id}-marquee-dish-${idx}`}
                    label="Marquee Dish Name"
                    value={dish.name}
                    onChange={(val) => updateMarqueeDish(idx % marqueeDishes.length, "name", val)}
                    isSelected={!previewMode && selectedId === `${block.id}-marquee-dish-${idx}`}
                    onSelect={setSelectedId}
                    previewMode={previewMode}
                    singleLine
                    tag="p"
                    className="text-xs font-semibold text-white truncate block"
                  />
                  <span className="text-[10px] text-[#FFC904] tracking-wider uppercase block">Authentic Taste</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ─────────────────────────────────────────────────────────────────────────────
   4. SWAGATH HOSPITALITY & PRIVATE DINING / EVENTS BLOCK
───────────────────────────────────────────────────────────────────────────── */
export function SwagathHospitalityBlock({
  block,
  onUpdate,
  previewMode = false,
  onBookDiningClick
}) {
  const [selectedId, setSelectedId] = useState(null);
  const hindiTag = block["swagath-hosp-hindi"] || "स्वागथ के बारे में";
  const title =
    block["swagath-hosp-title"] ||
    "Introducing a new way of life through a culinary adventure, ensuring memorable and remarkable flavours.";
  const desc =
    block["swagath-hosp-desc"] ||
    "Experience the unmatched luxury of our dedicated private dining salons, executive boardrooms, and celebratory banquets across Delhi NCR, Punjab, Haryana, and Uttar Pradesh.";
  const badgeImg = block["swagath-hosp-badge-img"] || SWAGATH_ASSETS.sIconAnimation;

  return (
    <section id="dining" className="py-20 md:py-28 bg-[#0a0a0a] text-white relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Left Text Column */}
          <div className="lg:col-span-8">
            <ToolkitText
              id={`${block.id}-hosp-hindi`}
              label="Hospitality Hindi Tag"
              value={hindiTag}
              onChange={(val) => onUpdate({ ...block, "swagath-hosp-hindi": val })}
              isSelected={!previewMode && selectedId === `${block.id}-hosp-hindi`}
              onSelect={setSelectedId}
              previewMode={previewMode}
              singleLine
              tag="span"
              className="text-[#FFC904] text-lg sm:text-2xl font-semibold mb-3 block"
              style={{ fontFamily: "'Hind', sans-serif" }}
            />

            <ToolkitText
              id={`${block.id}-hosp-title`}
              label="Hospitality Narrative"
              value={title}
              onChange={(val) => onUpdate({ ...block, "swagath-hosp-title": val })}
              isSelected={!previewMode && selectedId === `${block.id}-hosp-title`}
              onSelect={setSelectedId}
              previewMode={previewMode}
              singleLine={false}
              tag="h2"
              className="text-2xl sm:text-4xl md:text-5xl font-serif leading-snug my-4 text-white font-normal block"
              style={{ fontFamily: "'Gilda Display', serif" }}
            />

            <ToolkitText
              id={`${block.id}-hosp-desc`}
              label="Hospitality Description"
              value={desc}
              onChange={(val) => onUpdate({ ...block, "swagath-hosp-desc": val })}
              isSelected={!previewMode && selectedId === `${block.id}-hosp-desc`}
              onSelect={setSelectedId}
              previewMode={previewMode}
              singleLine={false}
              tag="p"
              className="text-gray-300 text-base sm:text-lg leading-relaxed mt-6 max-w-2xl font-light block"
            />

            <div className="mt-8 flex flex-wrap gap-4">
              <button
                type="button"
                onClick={onBookDiningClick || (() => {})}
                className="inline-flex items-center gap-3 bg-[#8F2925] hover:bg-[#a83733] text-white px-8 py-3.5 text-xs uppercase tracking-[0.2em] font-semibold transition-all shadow-xl rounded-sm cursor-pointer"
              >
                <ToolkitText
                  id={`${block.id}-hosp-btn1`}
                  label="Private Dining Button"
                  value={block["swagath-hosp-btn1"] || "Private Dining & Events"}
                  onChange={(val) => onUpdate({ ...block, "swagath-hosp-btn1": val })}
                  isSelected={!previewMode && selectedId === `${block.id}-hosp-btn1`}
                  onSelect={setSelectedId}
                  previewMode={previewMode}
                  singleLine
                  tag="span"
                  className="inline-block"
                />
                <ArrowRight className="w-4 h-4" />
              </button>

              <a
                href="#locations"
                className="inline-flex items-center gap-2 border border-white/40 hover:border-white text-white px-7 py-3.5 text-xs uppercase tracking-[0.2em] font-semibold transition-all rounded-sm cursor-pointer"
              >
                <ToolkitText
                  id={`${block.id}-hosp-btn2`}
                  label="Explore Venues Button"
                  value={block["swagath-hosp-btn2"] || "Explore Venues"}
                  onChange={(val) => onUpdate({ ...block, "swagath-hosp-btn2": val })}
                  isSelected={!previewMode && selectedId === `${block.id}-hosp-btn2`}
                  onSelect={setSelectedId}
                  previewMode={previewMode}
                  singleLine
                  tag="span"
                  className="inline-block"
                />
              </a>
            </div>
          </div>

          {/* Right Column: Rotating Circular SVG Badge & S-Icon */}
          <div className="lg:col-span-4 flex justify-center">
            <div className="relative w-64 h-64 sm:w-72 sm:h-72 flex items-center justify-center">
              {/* Rotating Circular Text */}
              <div className="absolute inset-0 animate-spin-slow">
                <svg
                  viewBox="0 0 300 300"
                  className="w-full h-full"
                >
                  <defs>
                    <path
                      id="circleTextPath"
                      d="M 150, 150 m -100, 0 a 100,100 0 1,1 200,0 a 100,100 0 1,1 -200,0"
                    />
                  </defs>
                  <text fill="#FFC904" className="text-[13px] tracking-[0.3em] uppercase font-bold">
                    <textPath xlinkHref="#circleTextPath">
                      ★ PRIVATE DINING & EVENTS ★ SWAGATH 1975
                    </textPath>
                  </text>
                </svg>
              </div>

              {/* Center Spinning Culinary Badge (Logo removed) */}
              <div className="w-32 h-32 rounded-full bg-gradient-to-br from-[#8F2925] to-[#45100e] border-2 border-[#FFC904] flex items-center justify-center shadow-2xl p-4 relative group">
                <Award className="w-14 h-14 text-[#FFC904] drop-shadow-md" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ─────────────────────────────────────────────────────────────────────────────
   5. SWAGATH DECADES OF GRAND TRADITION (HERITAGE & TIMELINE)
───────────────────────────────────────────────────────────────────────────── */
export function SwagathTraditionBlock({
  block,
  onUpdate,
  previewMode = false
}) {
  const [activeTab, setActiveTab] = useState(0);
  const [selectedId, setSelectedId] = useState(null);

  const hindiTag = block["swagath-trad-hindi"] || "स्वागथ सफरनामा";
  const title = block["swagath-trad-title"] || "Decades Of Grand Tradition";
  const desc =
    block["swagath-trad-desc"] ||
    "We at Swagath are extremely proud of our rich culinary history and skills in creating mouthwatering flavours. For many years, we have been leading the way in a wonderful gourmet adventure that highlights the wide range and rich history of Indian and Continental cuisine. Our story is one of sincerity, passion, and an unwavering commitment to providing our customers with an everlasting and unforgettable dining experience.";
  const ctaText = block["swagath-trad-cta-text"] || "Read Full Brand Story";

  const defaultMilestones = [
    {
      era: "1967-1973",
      headline: "The Humble Beginnings in Mumbai",
      body: "Jayaram Banan's culinary journey started in 1967 when he arrived in Mumbai, a bustling city known for its diverse food culture. At 13, he left his home in Udupi, Karnataka, and embarked on a daring adventure with limited resources. Despite his young age, he found employment as a hotel worker, taking on low-paying tasks such as washing and cleaning. Over the next few years, he kept going and worked his way up, eventually becoming a manager. This period marked his initial encounter with the hospitality industry and laid the foundation for his future success.",
      image: SWAGATH_ASSETS.tradition1
    },
    {
      era: "1980s",
      headline: "Relocation to Delhi and Entrepreneurial Ventures",
      body: "In the late 1970s, Jayaram Banan relocated to Delhi, where he faced the fierce competition of the culinary world. Coming out strong, he secured a tender for the canteen of Central Electronics, demonstrating his entrepreneurial awareness. By saving enthusiastically, he opened his small South Indian restaurant in Delhi, marking the beginning of his independent culinary establishment.",
      image: SWAGATH_ASSETS.tradition2
    },
    {
      era: "2000s - Present",
      headline: "The Emergence of Swagath: Private Restaurant Pioneer",
      body: "With decades of hospitality mastery, Swagath was born to deliver authentic coastal Mangalorean seafood, Mughlai curries, and Chettinad specialties to discerning diners. Today, Swagath stands as India's premier chain of private restaurants across Delhi NCR, Punjab, Haryana, and Uttar Pradesh, celebrated by celebrities, statesmen, and food connoisseurs.",
      image: "https://swagath.in/wp-content/uploads/2024/03/defence05img.webp"
    }
  ];

  const milestones = block["swagath-trad-milestones"] || defaultMilestones;
  const currentTab = Math.min(activeTab, Math.max(0, milestones.length - 1));
  const activeMilestone = milestones[currentTab] || milestones[0];

  const updateMilestone = (idx, field, val) => {
    const next = [...milestones];
    next[idx] = { ...next[idx], [field]: val };
    onUpdate({ ...block, "swagath-trad-milestones": next });
  };

  const addMilestone = () => {
    const next = [
      ...milestones,
      {
        era: "New Era",
        headline: "Milestone Headline",
        body: "Describe this memorable era in Swagath culinary history...",
        image: SWAGATH_ASSETS.tradition1
      }
    ];
    onUpdate({ ...block, "swagath-trad-milestones": next });
    setActiveTab(next.length - 1);
  };

  const removeMilestone = (idx) => {
    if (milestones.length <= 1) return;
    const next = milestones.filter((_, i) => i !== idx);
    onUpdate({ ...block, "swagath-trad-milestones": next });
    if (activeTab >= next.length) {
      setActiveTab(Math.max(0, next.length - 1));
    }
  };

  return (
    <section id="approach" className="py-20 md:py-28 bg-[#f8f8f8] text-[#111111]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Headings */}
        <div className="max-w-3xl mb-12">
          <ToolkitText
            id={`${block.id}-trad-hindi`}
            label="Tradition Hindi Tag"
            value={hindiTag}
            onChange={(val) => onUpdate({ ...block, "swagath-trad-hindi": val })}
            isSelected={!previewMode && selectedId === `${block.id}-trad-hindi`}
            onSelect={setSelectedId}
            previewMode={previewMode}
            singleLine
            tag="span"
            className="text-[#8F2925] text-lg sm:text-2xl font-semibold mb-2 block"
            style={{ fontFamily: "'Hind', sans-serif" }}
          />

          <ToolkitText
            id={`${block.id}-trad-title`}
            label="Tradition Title"
            value={title}
            onChange={(val) => onUpdate({ ...block, "swagath-trad-title": val })}
            isSelected={!previewMode && selectedId === `${block.id}-trad-title`}
            onSelect={setSelectedId}
            previewMode={previewMode}
            singleLine
            tag="h2"
            className="text-3xl sm:text-5xl text-[#111111] font-normal leading-tight my-3 block"
            style={{ fontFamily: "'Gilda Display', serif" }}
          />

          <img
            src={SWAGATH_ASSETS.headingDivider1}
            alt="Divider"
            className="h-4 w-auto object-contain my-4"
          />

          <ToolkitText
            id={`${block.id}-trad-desc`}
            label="Tradition Description"
            value={desc}
            onChange={(val) => onUpdate({ ...block, "swagath-trad-desc": val })}
            isSelected={!previewMode && selectedId === `${block.id}-trad-desc`}
            onSelect={setSelectedId}
            previewMode={previewMode}
            singleLine={false}
            tag="p"
            className="text-gray-600 text-base sm:text-lg leading-relaxed font-light block"
          />
        </div>

        {/* Milestone Navigation Tabs */}
        <div className="flex flex-wrap items-center gap-3 mb-8 border-b border-gray-300 pb-4">
          {milestones.map((m, idx) => (
            <div key={idx} className="relative group/tab flex items-center">
              <button
                type="button"
                onClick={() => setActiveTab(idx)}
                className={`px-6 py-2.5 text-xs sm:text-sm uppercase tracking-widest font-semibold rounded-sm transition-all ${
                  currentTab === idx
                    ? "bg-[#8F2925] text-white shadow-md"
                    : "bg-white text-gray-700 hover:bg-gray-200 border border-gray-300"
                }`}
              >
                {m.era}
              </button>
              {!previewMode && milestones.length > 1 && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    removeMilestone(idx);
                  }}
                  title="Delete this milestone"
                  className="absolute -top-2 -right-2 bg-red-600 hover:bg-red-700 text-white rounded-full w-5 h-5 flex items-center justify-center text-[10px] shadow opacity-0 group-hover/tab:opacity-100 transition-opacity"
                >
                  ×
                </button>
              )}
            </div>
          ))}
          {!previewMode && (
            <button
              type="button"
              onClick={addMilestone}
              className="px-4 py-2 border-2 border-dashed border-[#8F2925]/40 text-[#8F2925] hover:bg-[#8F2925]/10 rounded-sm text-xs uppercase font-bold tracking-wider transition-colors flex items-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Era</span>
            </button>
          )}
        </div>

        {/* Active Milestone Card */}
        <div className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden grid grid-cols-1 lg:grid-cols-12 transition-all">
          <div className="lg:col-span-7 p-8 sm:p-12 flex flex-col justify-between">
            <div>
              <ToolkitText
                id={`${block.id}-trad-era-${currentTab}`}
                label={`Milestone Era (${currentTab + 1})`}
                value={activeMilestone.era}
                onChange={(val) => updateMilestone(currentTab, "era", val)}
                isSelected={!previewMode && selectedId === `${block.id}-trad-era-${currentTab}`}
                onSelect={setSelectedId}
                previewMode={previewMode}
                singleLine
                tag="span"
                className="text-xs uppercase tracking-[0.25em] text-[#8F2925] font-bold block"
              />

              <ToolkitText
                id={`${block.id}-trad-head-${currentTab}`}
                label={`Milestone Headline (${currentTab + 1})`}
                value={activeMilestone.headline}
                onChange={(val) => updateMilestone(currentTab, "headline", val)}
                isSelected={!previewMode && selectedId === `${block.id}-trad-head-${currentTab}`}
                onSelect={setSelectedId}
                previewMode={previewMode}
                singleLine
                tag="h3"
                className="text-2xl sm:text-3xl font-serif text-[#111111] mt-2 mb-4 leading-snug block"
                style={{ fontFamily: "'Gilda Display', serif" }}
              />

              <ToolkitText
                id={`${block.id}-trad-body-${currentTab}`}
                label={`Milestone Body (${currentTab + 1})`}
                value={activeMilestone.body}
                onChange={(val) => updateMilestone(currentTab, "body", val)}
                isSelected={!previewMode && selectedId === `${block.id}-trad-body-${currentTab}`}
                onSelect={setSelectedId}
                previewMode={previewMode}
                singleLine={false}
                tag="p"
                className="text-gray-600 text-base leading-relaxed font-light block"
              />
            </div>

            <div className="mt-8 pt-6 border-t border-gray-100 flex items-center gap-4">
              <a
                href="#about"
                className="inline-flex items-center gap-2 text-xs uppercase tracking-widest text-[#8F2925] font-bold hover:underline"
              >
                <ToolkitText
                  id={`${block.id}-trad-cta-text`}
                  label="Tradition Button Text"
                  value={ctaText}
                  onChange={(val) => onUpdate({ ...block, "swagath-trad-cta-text": val })}
                  isSelected={!previewMode && selectedId === `${block.id}-trad-cta-text`}
                  onSelect={setSelectedId}
                  previewMode={previewMode}
                  singleLine
                  tag="span"
                />
                <img
                  src={SWAGATH_ASSETS.arrowBrown}
                  alt="Arrow"
                  className="w-3.5 h-auto"
                />
              </a>
            </div>
          </div>

          <div className="lg:col-span-5 h-72 lg:h-auto min-h-[300px] relative">
            <SwagathEditableImage
              src={activeMilestone.image}
              alt={activeMilestone.headline}
              label={`Milestone Photo (${activeMilestone.era})`}
              className="w-full h-full object-cover min-h-[300px]"
              wrapperClassName="w-full h-full min-h-[300px]"
              previewMode={previewMode}
              onImageChange={(newImg) => updateMilestone(currentTab, "image", newImg)}
              fallbackSrc={SWAGATH_ASSETS.tradition1}
              presets={SWAGATH_GALLERY_IMAGES}
            />
          </div>
        </div>
      </div>
    </section>
  );
}

/* ─────────────────────────────────────────────────────────────────────────────
   6. SWAGATH OCCASIONS & FEATURED OUTLETS BLOCK
───────────────────────────────────────────────────────────────────────────── */
export function SwagathOccasionsBlock({
  block,
  onUpdate,
  previewMode = false,
  onLocateClick
}) {
  const [selectedId, setSelectedId] = useState(null);

  const hindiTag = block["swagath-occ-hindi"] || "समारोह और सम्मेलन";
  const title = block["swagath-occ-title"] || "Crafting Memorable Moments for Your Special Occasions";
  const desc =
    block["swagath-occ-desc"] ||
    "Life’s most precious moments deserve to be celebrated in style. Whether it’s a milestone birthday, an anniversary, a romantic date night, or any other special occasion, we craft unforgettable experiences that turn moments into memories.";

  const defaultOccasions = [
    {
      title: "Gatherings",
      desc: "Enjoy multi-cuisine delicacies while relaxing in an enchanting environment. We serve only our finest dishes, allowing you to focus on discussions.",
      image: "https://swagath.in/wp-content/uploads/2023/12/occasion-slider-1img.webp"
    },
    {
      title: "Celebrations",
      desc: "From birthdays to promotions, life's achievements deserve unforgettable dining. Our dedicated team crafts magical party setups and celebratory feasts.",
      image: "https://swagath.in/wp-content/uploads/2023/12/event-internal-2img.webp"
    },
    {
      title: "Family Dining",
      desc: "A fine dinner packed with flavours and served with love! We bring together all the ingredients of a heartwarming family feast.",
      image: "https://swagath.in/wp-content/uploads/2023/12/event-internal-3img.webp"
    },
    {
      title: "Date Nights",
      desc: "In the middle of your busy routine, take some time to appreciate the people that matter most to you with a romantic culinary get-together.",
      image: "https://swagath.in/wp-content/uploads/2023/12/event-internal-1img.webp"
    }
  ];

  const occasions = block["swagath-occasions"] || defaultOccasions;

  const updateOccasion = (idx, field, val) => {
    const next = [...occasions];
    next[idx] = { ...next[idx], [field]: val };
    onUpdate({ ...block, "swagath-occasions": next });
  };

  const removeOccasion = (idx) => {
    if (occasions.length <= 1) return;
    const next = occasions.filter((_, i) => i !== idx);
    onUpdate({ ...block, "swagath-occasions": next });
  };

  const addOccasion = () => {
    const next = [
      ...occasions,
      {
        title: "Private Gala",
        desc: "Bespoke catering and personalized table decor designed specifically for your elite milestone celebration.",
        image: "https://swagath.in/wp-content/uploads/2023/12/occasion-slider-1img.webp"
      }
    ];
    onUpdate({ ...block, "swagath-occasions": next });
  };

  const defaultFeaturedOutlets = [
    {
      name: "Sector 29, Gurgaon",
      location: "Gurgaon, Haryana",
      image: "https://swagath.in/wp-content/uploads/2024/03/sector-29-g-img.webp"
    },
    {
      name: "Swagath Restro Bar",
      location: "Model Town, Jalandhar",
      image: "https://swagath.in/wp-content/uploads/2024/11/Jalandhar-scaled.webp"
    },
    {
      name: "Swagath Restaurant & Bar",
      location: "Ranjit Avenue, Amritsar",
      image: "https://swagath.in/wp-content/uploads/2024/11/amritsar-scaled.webp"
    },
    {
      name: "Swagath Restaurant & Bar",
      location: "Kharar, Greater Mohali",
      image: "https://swagath.in/wp-content/uploads/2024/11/Kharar-scaled.webp"
    }
  ];

  const featuredOutlets = block["swagath-feat-outlets"] || defaultFeaturedOutlets;

  const updateOutlet = (idx, field, val) => {
    const next = [...featuredOutlets];
    next[idx] = { ...next[idx], [field]: val };
    onUpdate({ ...block, "swagath-feat-outlets": next });
  };

  const removeOutlet = (idx) => {
    if (featuredOutlets.length <= 1) return;
    const next = featuredOutlets.filter((_, i) => i !== idx);
    onUpdate({ ...block, "swagath-feat-outlets": next });
  };

  const addOutlet = () => {
    const next = [
      ...featuredOutlets,
      {
        name: "Defence Colony Market",
        location: "New Delhi, NCR",
        image: "https://swagath.in/wp-content/uploads/2024/03/defence05img.webp"
      }
    ];
    onUpdate({ ...block, "swagath-feat-outlets": next });
  };

  return (
    <section className="py-20 md:py-28 bg-[#ffffff] text-[#111111]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Heading */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <ToolkitText
            id={`${block.id}-occ-hindi`}
            label="Occasions Hindi Tag"
            value={hindiTag}
            onChange={(val) => onUpdate({ ...block, "swagath-occ-hindi": val })}
            isSelected={!previewMode && selectedId === `${block.id}-occ-hindi`}
            onSelect={setSelectedId}
            previewMode={previewMode}
            singleLine
            tag="span"
            className="text-[#8F2925] text-lg sm:text-2xl font-semibold mb-2 block"
            style={{ fontFamily: "'Hind', sans-serif" }}
          />

          <ToolkitText
            id={`${block.id}-occ-title`}
            label="Occasions Title"
            value={title}
            onChange={(val) => onUpdate({ ...block, "swagath-occ-title": val })}
            isSelected={!previewMode && selectedId === `${block.id}-occ-title`}
            onSelect={setSelectedId}
            previewMode={previewMode}
            singleLine
            tag="h2"
            className="text-3xl sm:text-5xl text-[#111111] font-normal leading-tight my-3 block"
            style={{ fontFamily: "'Gilda Display', serif" }}
          />

          <ToolkitText
            id={`${block.id}-occ-desc`}
            label="Occasions Description"
            value={desc}
            onChange={(val) => onUpdate({ ...block, "swagath-occ-desc": val })}
            isSelected={!previewMode && selectedId === `${block.id}-occ-desc`}
            onSelect={setSelectedId}
            previewMode={previewMode}
            singleLine={false}
            tag="p"
            className="text-gray-600 text-base sm:text-lg leading-relaxed font-light mt-4 block"
          />
        </div>

        {/* Occasions Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-20">
          {occasions.map((occ, idx) => (
            <div
              key={idx}
              className="group bg-[#fdfbf7] rounded-xl overflow-hidden border border-gray-200 hover:border-[#8F2925] transition-all hover:shadow-xl flex flex-col justify-between relative"
            >
              {!previewMode && occasions.length > 1 && (
                <button
                  type="button"
                  onClick={() => removeOccasion(idx)}
                  title="Delete Occasion Card"
                  className="absolute top-2 right-2 z-20 bg-red-600/90 hover:bg-red-700 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs shadow-md opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  ×
                </button>
              )}

              <div className="h-52 overflow-hidden relative">
                <SwagathEditableImage
                  src={occ.image}
                  alt={occ.title}
                  label={`Occasion Photo (${occ.title})`}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  wrapperClassName="w-full h-full"
                  previewMode={previewMode}
                  onImageChange={(newImg) => updateOccasion(idx, "image", newImg)}
                  onRemove={() => removeOccasion(idx)}
                  fallbackSrc="https://swagath.in/wp-content/uploads/2023/12/occasion-slider-1img.webp"
                  presets={SWAGATH_GALLERY_IMAGES}
                />
                <span className="absolute top-3 left-3 bg-[#8F2925] text-white text-[10px] uppercase font-bold tracking-widest px-2.5 py-1 rounded-sm shadow z-10 pointer-events-none">
                  Occasion 0{idx + 1}
                </span>
              </div>

              <div className="p-6 flex-1 flex flex-col justify-between">
                <div>
                  <ToolkitText
                    id={`${block.id}-occ-card-title-${idx}`}
                    label={`Occasion Title (${idx + 1})`}
                    value={occ.title}
                    onChange={(val) => updateOccasion(idx, "title", val)}
                    isSelected={!previewMode && selectedId === `${block.id}-occ-card-title-${idx}`}
                    onSelect={setSelectedId}
                    previewMode={previewMode}
                    singleLine
                    tag="h4"
                    className="text-xl font-serif text-[#111111] mb-2 font-normal block"
                    style={{ fontFamily: "'Gilda Display', serif" }}
                  />

                  <ToolkitText
                    id={`${block.id}-occ-card-desc-${idx}`}
                    label={`Occasion Description (${idx + 1})`}
                    value={occ.desc}
                    onChange={(val) => updateOccasion(idx, "desc", val)}
                    isSelected={!previewMode && selectedId === `${block.id}-occ-card-desc-${idx}`}
                    onSelect={setSelectedId}
                    previewMode={previewMode}
                    singleLine={false}
                    tag="p"
                    className="text-xs sm:text-sm text-gray-600 leading-relaxed font-light block"
                  />
                </div>

                <div className="mt-4 pt-4 border-t border-gray-200">
                  <a
                    href="#locations"
                    onClick={onLocateClick}
                    className="inline-flex items-center gap-2 text-xs uppercase tracking-widest text-[#8F2925] font-bold hover:underline"
                  >
                    <span>Locate Venue</span>
                    <img src={SWAGATH_ASSETS.arrowBrown} alt="Arrow" className="w-3" />
                  </a>
                </div>
              </div>
            </div>
          ))}

          {!previewMode && (
            <button
              type="button"
              onClick={addOccasion}
              className="p-6 border-2 border-dashed border-[#8F2925]/30 hover:border-[#8F2925] bg-white rounded-xl flex flex-col items-center justify-center text-[#8F2925] min-h-[220px] transition-all hover:bg-[#8F2925]/5"
            >
              <Plus className="w-8 h-8 mb-2" />
              <span className="text-xs uppercase font-bold tracking-wider">Add Occasion Card</span>
            </button>
          )}
        </div>

        {/* Featured Outlets Row */}
        <div className="mb-16">
          <div className="text-center mb-8">
            <ToolkitText
              id={`${block.id}-outlets-title`}
              label="Outlets Section Title"
              value={block["swagath-outlets-title"] || "Popular Swagath Outlets"}
              onChange={(val) => onUpdate({ ...block, "swagath-outlets-title": val })}
              isSelected={!previewMode && selectedId === `${block.id}-outlets-title`}
              onSelect={setSelectedId}
              previewMode={previewMode}
              singleLine
              tag="h3"
              className="text-2xl sm:text-3xl font-serif text-[#111111] block"
              style={{ fontFamily: "'Gilda Display', serif" }}
            />

            <ToolkitText
              id={`${block.id}-outlets-sub`}
              label="Outlets Section Subtitle"
              value={block["swagath-outlets-sub"] || "Serving Authentic Flavours Across North India"}
              onChange={(val) => onUpdate({ ...block, "swagath-outlets-sub": val })}
              isSelected={!previewMode && selectedId === `${block.id}-outlets-sub`}
              onSelect={setSelectedId}
              previewMode={previewMode}
              singleLine
              tag="p"
              className="text-xs uppercase tracking-widest text-gray-500 mt-1 block"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredOutlets.map((outlet, i) => (
              <div
                key={i}
                className="bg-white rounded-lg overflow-hidden border border-gray-200 hover:shadow-lg transition-all group relative"
              >
                {!previewMode && featuredOutlets.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeOutlet(i)}
                    title="Delete Outlet Card"
                    className="absolute top-2 right-2 z-20 bg-red-600/90 hover:bg-red-700 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs shadow-md opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    ×
                  </button>
                )}

                <div className="h-44 overflow-hidden relative">
                  <SwagathEditableImage
                    src={outlet.image}
                    alt={outlet.name}
                    label={`Outlet Photo (${outlet.name})`}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    wrapperClassName="w-full h-full"
                    previewMode={previewMode}
                    onImageChange={(newImg) => updateOutlet(i, "image", newImg)}
                    onRemove={() => removeOutlet(i)}
                    fallbackSrc="https://swagath.in/wp-content/uploads/2024/03/sector-29-g-img.webp"
                    presets={SWAGATH_GALLERY_IMAGES}
                  />
                </div>

                <div className="p-4 text-center">
                  <ToolkitText
                    id={`${block.id}-outlet-name-${i}`}
                    label={`Outlet Name (${i + 1})`}
                    value={outlet.name}
                    onChange={(val) => updateOutlet(i, "name", val)}
                    isSelected={!previewMode && selectedId === `${block.id}-outlet-name-${i}`}
                    onSelect={setSelectedId}
                    previewMode={previewMode}
                    singleLine
                    tag="h5"
                    className="font-semibold text-sm text-[#111111] truncate block"
                  />

                  <ToolkitText
                    id={`${block.id}-outlet-loc-${i}`}
                    label={`Outlet Location (${i + 1})`}
                    value={outlet.location}
                    onChange={(val) => updateOutlet(i, "location", val)}
                    isSelected={!previewMode && selectedId === `${block.id}-outlet-loc-${i}`}
                    onSelect={setSelectedId}
                    previewMode={previewMode}
                    singleLine
                    tag="p"
                    className="text-xs text-gray-500 mt-0.5 block"
                  />

                  <a
                    href="#locations"
                    onClick={onLocateClick}
                    className="inline-flex items-center gap-1.5 text-xs text-[#8F2925] font-bold uppercase tracking-wider mt-3 hover:underline"
                  >
                    <span>Know More</span>
                    <img src={SWAGATH_ASSETS.arrowBrown} alt="Arrow" className="w-2.5" />
                  </a>
                </div>
              </div>
            ))}

            {!previewMode && (
              <button
                type="button"
                onClick={addOutlet}
                className="p-6 border-2 border-dashed border-[#8F2925]/30 hover:border-[#8F2925] bg-white rounded-lg flex flex-col items-center justify-center text-[#8F2925] min-h-[160px] transition-all hover:bg-[#8F2925]/5"
              >
                <Plus className="w-6 h-6 mb-1.5" />
                <span className="text-xs uppercase font-bold tracking-wider">Add Outlet</span>
              </button>
            )}
          </div>
        </div>

        {/* Authentic Traditional Quote Box */}
        <div className="p-8 sm:p-12 bg-gradient-to-r from-[#111111] via-[#1a1212] to-[#111111] text-white rounded-2xl shadow-xl flex flex-col md:flex-row items-center gap-6 border border-[#8F2925]/30">
          <div className="w-16 h-16 flex-shrink-0 flex items-center justify-center">
            <div className="w-16 h-16 rounded-full bg-[#8F2925]/40 border border-[#FFC904]/40 flex items-center justify-center text-[#FFC904] text-3xl font-serif leading-none shadow-inner">
              “
            </div>
          </div>

          <div className="text-center md:text-left flex-1">
            <ToolkitText
              id={`${block.id}-occ-quote`}
              label="Occasions Quote"
              value={block["swagath-occ-quote"] || "We're proud of our long tradition of making great food that's been passed down through many years. Each dish we serve reflects our amazing cooking skills and the ways we honour our culinary heritage."}
              onChange={(val) => onUpdate({ ...block, "swagath-occ-quote": val })}
              isSelected={!previewMode && selectedId === `${block.id}-occ-quote`}
              onSelect={setSelectedId}
              previewMode={previewMode}
              singleLine={false}
              tag="h5"
              className="text-base sm:text-xl font-light leading-relaxed text-gray-200 block"
            />
          </div>

          <button
            type="button"
            onClick={onLocateClick || (() => {})}
            className="flex-shrink-0 bg-[#8F2925] hover:bg-[#a83733] text-white px-8 py-3 text-xs uppercase tracking-widest font-semibold transition-all rounded-sm shadow-md"
          >
            <ToolkitText
              id={`${block.id}-occ-quote-btn`}
              label="Quote Button Text"
              value={block["swagath-occ-quote-btn"] || "Locate Us"}
              onChange={(val) => onUpdate({ ...block, "swagath-occ-quote-btn": val })}
              isSelected={!previewMode && selectedId === `${block.id}-occ-quote-btn`}
              onSelect={setSelectedId}
              previewMode={previewMode}
              singleLine
              tag="span"
            />
          </button>
        </div>
      </div>
    </section>
  );
}

/* ─────────────────────────────────────────────────────────────────────────────
   7. SWAGATH CUISINES & FOOD MENU BLOCK
───────────────────────────────────────────────────────────────────────────── */
export function SwagathMenuBlock({
  block,
  onUpdate,
  previewMode = false
}) {
  const [activeCategory, setActiveCategory] = useState("all");
  const [addedItems, setAddedItems] = useState({});
  const [selectedId, setSelectedId] = useState(null);

  const categories = [
    { id: "all", label: "All Delicacies" },
    { id: "coastal", label: "Coastal & Seafood" },
    { id: "north-indian", label: "North Indian & Mughlai" },
    { id: "starters", label: "Starters & Tandoor" },
    { id: "beverages", label: "Sipping Elixirs" }
  ];

  const hindiTag = block["swagath-menu-hindi"] || "स्वाद का संसार";
  const title = block["swagath-menu-title"] || "Explore Our Diverse Menu";
  const desc =
    block["swagath-menu-desc"] ||
    "From the world-famous Butter Pepper Garlic Crab and Mangalorean Ghee Roast to 18-hour slow-cooked Dal Swagath and royal Kashmiri Rogan Josh.";
  const pdfLabel = block["swagath-menu-pdf-label"] || "Download Defence Colony Menu PDF";
  const pdfUrl =
    block["swagath-menu-pdf-url"] ||
    "https://swagath.in/wp-content/uploads/2025/05/Swagath-Restaurant-Bar-14-Defence-Colony-Main-Market-New-Delhi.pdf";

  const dishes = block["swagath-dishes"] || SWAGATH_MENU_ITEMS;

  const updateDish = (id, field, val) => {
    const updated = dishes.map((dish) => {
      if (dish.id === id) {
        return { ...dish, [field]: val };
      }
      return dish;
    });
    onUpdate({ ...block, "swagath-dishes": updated });
  };

  const removeDish = (id) => {
    if (dishes.length <= 1) return;
    const updated = dishes.filter((dish) => dish.id !== id);
    onUpdate({ ...block, "swagath-dishes": updated });
  };

  const addDish = () => {
    const newId = `swagath-item-${Date.now()}`;
    const newDish = {
      id: newId,
      category: activeCategory === "all" ? "coastal" : activeCategory,
      name: "Chef's Special Mangalorean Curry",
      hindiName: "शेफ की खास करी",
      desc: "Delicately prepared with fresh spices, coconut milk, and fragrant curry leaves.",
      price: "₹750",
      numericPrice: 750,
      tag: "Chef Special",
      isVeg: true,
      image: "https://swagath.in/wp-content/uploads/2025/03/chicken-.webp"
    };
    onUpdate({ ...block, "swagath-dishes": [newDish, ...dishes] });
  };

  const filteredDishes =
    activeCategory === "all"
      ? dishes
      : dishes.filter((item) => item.category === activeCategory);

  const handleAddToCart = (dish) => {
    addToCart({
      id: dish.id,
      name: dish.name,
      price: dish.price,
      numericPrice: dish.numericPrice || parseInt(String(dish.price).replace(/[^0-9]/g, ""), 10) || 500,
      image: dish.image,
      category: dish.category
    });

    setAddedItems((prev) => ({ ...prev, [dish.id]: true }));
    setTimeout(() => {
      setAddedItems((prev) => ({ ...prev, [dish.id]: false }));
    }, 1800);
  };

  return (
    <section id="menu" className="py-20 md:py-28 bg-[#fdfbf7] text-[#111111]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <ToolkitText
            id={`${block.id}-menu-hindi`}
            label="Menu Hindi Tag"
            value={hindiTag}
            onChange={(val) => onUpdate({ ...block, "swagath-menu-hindi": val })}
            isSelected={!previewMode && selectedId === `${block.id}-menu-hindi`}
            onSelect={setSelectedId}
            previewMode={previewMode}
            singleLine
            tag="span"
            className="text-[#8F2925] text-lg sm:text-2xl font-semibold mb-2 block"
            style={{ fontFamily: "'Hind', sans-serif" }}
          />

          <ToolkitText
            id={`${block.id}-menu-title`}
            label="Menu Title"
            value={title}
            onChange={(val) => onUpdate({ ...block, "swagath-menu-title": val })}
            isSelected={!previewMode && selectedId === `${block.id}-menu-title`}
            onSelect={setSelectedId}
            previewMode={previewMode}
            singleLine
            tag="h2"
            className="text-3xl sm:text-5xl md:text-6xl text-[#111111] font-normal leading-tight my-3 block"
            style={{ fontFamily: "'Gilda Display', serif" }}
          />

          <div className="flex justify-center my-4">
            <img
              src={SWAGATH_ASSETS.headingDivider1}
              alt="Divider"
              className="h-4 w-auto object-contain"
            />
          </div>

          <ToolkitText
            id={`${block.id}-menu-desc`}
            label="Menu Description"
            value={desc}
            onChange={(val) => onUpdate({ ...block, "swagath-menu-desc": val })}
            isSelected={!previewMode && selectedId === `${block.id}-menu-desc`}
            onSelect={setSelectedId}
            previewMode={previewMode}
            singleLine={false}
            tag="p"
            className="text-gray-600 text-base sm:text-lg leading-relaxed font-light block"
          />

          <div className="mt-5 flex items-center justify-center gap-3">
            <a
              href={pdfUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 text-xs uppercase tracking-widest text-[#8F2925] font-bold border border-[#8F2925] px-5 py-2.5 rounded-sm hover:bg-[#8F2925] hover:text-white transition-all shadow-xs"
            >
              <ToolkitText
                id={`${block.id}-menu-pdf-label`}
                label="PDF Button Label"
                value={pdfLabel}
                onChange={(val) => onUpdate({ ...block, "swagath-menu-pdf-label": val })}
                isSelected={!previewMode && selectedId === `${block.id}-menu-pdf-label`}
                onSelect={setSelectedId}
                previewMode={previewMode}
                singleLine
                tag="span"
              />
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>

        {/* Category Tabs */}
        <div className="flex flex-wrap items-center justify-center gap-2.5 mb-12">
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setActiveCategory(cat.id)}
              className={`px-5 py-2.5 text-xs uppercase tracking-wider font-semibold rounded-full transition-all ${
                activeCategory === cat.id
                  ? "bg-[#8F2925] text-white shadow-md shadow-[#8F2925]/30"
                  : "bg-white text-gray-700 hover:bg-gray-100 border border-gray-300"
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Menu Items Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredDishes.map((dish) => (
            <div
              key={dish.id}
              className="bg-white rounded-xl overflow-hidden border border-gray-200 hover:border-[#8F2925]/50 transition-all hover:shadow-xl flex flex-col justify-between group relative"
            >
              {!previewMode && (
                <button
                  type="button"
                  onClick={() => removeDish(dish.id)}
                  title="Remove this dish"
                  className="absolute top-2 right-2 z-20 bg-red-600/90 hover:bg-red-700 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs shadow-md opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  ×
                </button>
              )}

              <div className="relative h-56 overflow-hidden">
                <SwagathEditableImage
                  src={dish.image}
                  alt={dish.name}
                  label={`Dish Photo (${dish.name})`}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  wrapperClassName="w-full h-full"
                  previewMode={previewMode}
                  onImageChange={(newImg) => updateDish(dish.id, "image", newImg)}
                  onRemove={() => removeDish(dish.id)}
                  fallbackSrc="https://swagath.in/wp-content/uploads/2025/03/Butter-chicken.webp"
                  presets={SWAGATH_FOOD_PRESETS}
                />

                <div className="absolute top-3 left-3 z-10 pointer-events-auto">
                  <ToolkitText
                    id={`${block.id}-dish-tag-${dish.id}`}
                    label={`Dish Tag (${dish.name})`}
                    value={dish.tag || "Delicacy"}
                    onChange={(val) => updateDish(dish.id, "tag", val)}
                    isSelected={!previewMode && selectedId === `${block.id}-dish-tag-${dish.id}`}
                    onSelect={setSelectedId}
                    previewMode={previewMode}
                    singleLine
                    tag="span"
                    className="bg-black/70 backdrop-blur-xs text-white text-[10px] uppercase font-bold tracking-widest px-2.5 py-1 rounded-sm block shadow"
                  />
                </div>

                <button
                  type="button"
                  onClick={() => !previewMode && updateDish(dish.id, "isVeg", !dish.isVeg)}
                  className={`absolute top-3 right-10 z-10 w-5 h-5 rounded-full flex items-center justify-center border-2 ${
                    dish.isVeg ? "border-green-600 bg-white" : "border-red-600 bg-white"
                  } ${!previewMode ? "cursor-pointer hover:scale-110" : ""}`}
                  title={!previewMode ? `Click to switch to ${dish.isVeg ? "Non-Veg" : "Veg"}` : (dish.isVeg ? "Pure Vegetarian" : "Non-Vegetarian")}
                >
                  <span
                    className={`w-2.5 h-2.5 rounded-full ${
                      dish.isVeg ? "bg-green-600" : "bg-red-600"
                    }`}
                  />
                </button>
              </div>

              <div className="p-6 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-start justify-between gap-3 mb-1">
                    <ToolkitText
                      id={`${block.id}-dish-name-${dish.id}`}
                      label="Dish Name"
                      value={dish.name}
                      onChange={(val) => updateDish(dish.id, "name", val)}
                      isSelected={!previewMode && selectedId === `${block.id}-dish-name-${dish.id}`}
                      onSelect={setSelectedId}
                      previewMode={previewMode}
                      singleLine
                      tag="h3"
                      className="text-xl font-serif text-[#111111] leading-snug group-hover:text-[#8F2925] transition-colors block flex-1"
                      style={{ fontFamily: "'Gilda Display', serif" }}
                    />
                    <ToolkitText
                      id={`${block.id}-dish-price-${dish.id}`}
                      label="Dish Price"
                      value={dish.price}
                      onChange={(val) => {
                        const num = parseInt(val.replace(/[^0-9]/g, ""), 10) || dish.numericPrice;
                        updateDish(dish.id, "price", val);
                        updateDish(dish.id, "numericPrice", num);
                      }}
                      isSelected={!previewMode && selectedId === `${block.id}-dish-price-${dish.id}`}
                      onSelect={setSelectedId}
                      previewMode={previewMode}
                      singleLine
                      tag="span"
                      className="text-base font-bold text-[#8F2925] whitespace-nowrap block"
                    />
                  </div>

                  <ToolkitText
                    id={`${block.id}-dish-hindi-${dish.id}`}
                    label="Dish Hindi Name"
                    value={dish.hindiName || ""}
                    onChange={(val) => updateDish(dish.id, "hindiName", val)}
                    isSelected={!previewMode && selectedId === `${block.id}-dish-hindi-${dish.id}`}
                    onSelect={setSelectedId}
                    previewMode={previewMode}
                    singleLine
                    tag="span"
                    className="text-xs text-[#8F2925] font-medium block mb-2"
                    style={{ fontFamily: "'Hind', sans-serif" }}
                  />

                  <ToolkitText
                    id={`${block.id}-dish-desc-${dish.id}`}
                    label="Dish Description"
                    value={dish.desc}
                    onChange={(val) => updateDish(dish.id, "desc", val)}
                    isSelected={!previewMode && selectedId === `${block.id}-dish-desc-${dish.id}`}
                    onSelect={setSelectedId}
                    previewMode={previewMode}
                    singleLine={false}
                    tag="p"
                    className="text-xs sm:text-sm text-gray-600 leading-relaxed font-light line-clamp-3 block"
                  />
                </div>

                <div className="mt-6 pt-4 border-t border-gray-100 flex items-center justify-between">
                  <span className="text-[11px] text-gray-500 uppercase tracking-widest">
                    Swagath Private Dining
                  </span>
                  <button
                    type="button"
                    onClick={() => handleAddToCart(dish)}
                    className={`inline-flex items-center gap-2 px-4 py-2 rounded-sm text-xs uppercase tracking-widest font-semibold transition-all ${
                      addedItems[dish.id]
                        ? "bg-emerald-600 text-white"
                        : "bg-[#8F2925] hover:bg-[#a83733] text-white shadow"
                    }`}
                  >
                    {addedItems[dish.id] ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        Added
                      </>
                    ) : (
                      <>
                        <Plus className="w-3.5 h-3.5" />
                        Add To Table
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          ))}

          {!previewMode && (
            <button
              type="button"
              onClick={addDish}
              className="bg-white rounded-xl border-2 border-dashed border-[#8F2925]/30 hover:border-[#8F2925] p-8 flex flex-col items-center justify-center text-[#8F2925] min-h-[300px] transition-all hover:bg-[#8F2925]/5 group"
            >
              <div className="w-14 h-14 rounded-full bg-[#8F2925]/10 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                <Plus className="w-7 h-7 text-[#8F2925]" />
              </div>
              <span className="font-serif text-lg text-[#111111] mb-1" style={{ fontFamily: "'Gilda Display', serif" }}>
                Add New Dish
              </span>
              <span className="text-xs text-gray-500 uppercase tracking-wider">
                Create new culinary masterpiece
              </span>
            </button>
          )}
        </div>
      </div>
    </section>
  );
}

/* ─────────────────────────────────────────────────────────────────────────────
   8. SWAGATH ELEGANT DINING GALLERY & LIGHTBOX MODAL
───────────────────────────────────────────────────────────────────────────── */
export function SwagathExperienceGalleryBlock({
  block,
  onUpdate,
  previewMode = false
}) {
  const [selectedPhoto, setSelectedPhoto] = useState(null);
  const [selectedId, setSelectedId] = useState(null);

  useEffect(() => {
    if (!selectedPhoto) return;
    const handleKeyDown = (e) => {
      if (e.key === "Escape") setSelectedPhoto(null);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selectedPhoto]);

  const title = block["swagath-gal-title"] || "Elegant Dining Experience";
  const desc =
    block["swagath-gal-desc"] ||
    "Dining isn't just about eating; it's a classy experience that delights your senses and uplifts your spirit. Every meal should be special, full of delicious tastes and a tribute to culinary creativity. With our dedication to quality and love for perfection, we've reshaped dining into an unmatched level of style and grace.";

  const galleryImages = block["swagath-gallery"] || SWAGATH_GALLERY_IMAGES;

  const updateImage = (idx, newUrl) => {
    const next = [...galleryImages];
    next[idx] = newUrl;
    onUpdate({ ...block, "swagath-gallery": next });
  };

  const removeImage = (idx) => {
    if (galleryImages.length <= 1) return;
    const next = galleryImages.filter((_, i) => i !== idx);
    onUpdate({ ...block, "swagath-gallery": next });
  };

  const addImage = (newUrl) => {
    const next = [...galleryImages, newUrl || SWAGATH_GALLERY_IMAGES[0]];
    onUpdate({ ...block, "swagath-gallery": next });
  };

  return (
    <section className="py-20 md:py-28 bg-[#111111] text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-14">
          <ToolkitText
            id={`${block.id}-gal-title`}
            label="Gallery Title"
            value={title}
            onChange={(val) => onUpdate({ ...block, "swagath-gal-title": val })}
            isSelected={!previewMode && selectedId === `${block.id}-gal-title`}
            onSelect={setSelectedId}
            previewMode={previewMode}
            singleLine
            tag="h2"
            className="text-3xl sm:text-5xl md:text-6xl text-white font-normal leading-tight my-3 block"
            style={{ fontFamily: "'Gilda Display', serif" }}
          />

          <div className="flex justify-center my-4">
            <img
              src={SWAGATH_ASSETS.headingDivider1}
              alt="Divider"
              className="h-4 w-auto object-contain invert"
            />
          </div>

          <ToolkitText
            id={`${block.id}-gal-desc`}
            label="Gallery Description"
            value={desc}
            onChange={(val) => onUpdate({ ...block, "swagath-gal-desc": val })}
            isSelected={!previewMode && selectedId === `${block.id}-gal-desc`}
            onSelect={setSelectedId}
            previewMode={previewMode}
            singleLine={false}
            tag="p"
            className="text-gray-300 text-base sm:text-lg leading-relaxed font-light block"
          />
        </div>

        {/* Gallery Multi-Photo Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {galleryImages.map((imgUrl, i) => (
            <div
              key={i}
              className={`relative group rounded-lg overflow-hidden border border-white/10 hover:border-[#FFC904] transition-all ${
                i === 0 || i === 7 ? "sm:col-span-2 sm:row-span-2 h-80 sm:h-96" : "h-44 sm:h-48"
              }`}
            >
              <SwagathEditableImage
                src={imgUrl}
                alt={`Dining Ambience ${i + 1}`}
                label={`Ambience Photo ${i + 1}`}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 cursor-pointer"
                wrapperClassName="w-full h-full"
                previewMode={previewMode}
                onImageChange={(newImg) => updateImage(i, newImg)}
                onRemove={() => removeImage(i)}
                fallbackSrc={SWAGATH_GALLERY_IMAGES[0]}
                presets={SWAGATH_GALLERY_IMAGES}
              />

              {previewMode && (
                <div
                  onClick={() => setSelectedPhoto(imgUrl)}
                  className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center cursor-pointer"
                >
                  <Camera className="w-8 h-8 text-[#FFC904] drop-shadow" />
                </div>
              )}
            </div>
          ))}

          {!previewMode && (
            <div className="h-44 sm:h-48 rounded-lg overflow-hidden border-2 border-dashed border-white/20 hover:border-[#FFC904] flex items-center justify-center bg-white/5">
              <AddPictureCard
                onAdd={(img) => addImage(img)}
                presets={SWAGATH_GALLERY_IMAGES}
                label="Add Photo"
              />
            </div>
          )}
        </div>
      </div>

      {/* Lightbox Modal via Portal */}
      {selectedPhoto &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            className="fixed inset-0 z-[999999] bg-black/95 backdrop-blur-md flex items-center justify-center p-4 sm:p-8"
            onClick={() => setSelectedPhoto(null)}
          >
            <div
              className="relative max-w-5xl max-h-[90vh] bg-black rounded-xl overflow-hidden border border-white/20 shadow-2xl flex items-center justify-center"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => setSelectedPhoto(null)}
                className="absolute top-4 right-4 z-20 w-11 h-11 rounded-full bg-black/80 hover:bg-[#8F2925] text-white flex items-center justify-center transition-colors border border-white/20 shadow-lg cursor-pointer"
                title="Close photo preview"
              >
                <X className="w-5 h-5" />
              </button>
              <img
                src={selectedPhoto}
                alt="Swagath Ambience Preview"
                className="max-h-[85vh] w-auto max-w-full object-contain"
              />
            </div>
          </div>,
          document.body
        )}
    </section>
  );
}

/* ─────────────────────────────────────────────────────────────────────────────
   9. SWAGATH SANSAAR (STORIES, FLAVOURS & BLOG ARTICLES)
───────────────────────────────────────────────────────────────────────────── */
export function SwagathSansaarBlock({
  block,
  onUpdate,
  previewMode = false
}) {
  const [activeCategory, setActiveCategory] = useState("all");
  const [selectedId, setSelectedId] = useState(null);

  const hindiTag = block["swagath-sansaar-hindi"] || "स्वाद, खाना, और कहानियां";
  const title = block["swagath-sansaar-title"] || "Swagath Sansaar";
  const desc =
    block["swagath-sansaar-desc"] ||
    "We’re not just a place to eat; we are a dialogue where flavours take a journey and become a part of your story. In our blogs, we’ll share the fascinating tales behind delicious recipes, insights into the mystical world of cuisine, and cooking tips that bring the art of culinary creation to life.";
  const badgeLogo = block["swagath-sansaar-badge-logo"] || SWAGATH_ASSETS.sIconAnimation;

  const categories = [
    "Behind The Kitchen",
    "Delicious Recipes",
    "Food & Festivals",
    "Restaurant's Ambience",
    "Sehat aur Swaad"
  ];

  const defaultArticles = [
    {
      title: "Lobster Dishes That Are Worth Trying in Gurgaon",
      date: "August 27, 2026",
      category: "Behind The Kitchen",
      image: "https://swagath.in/wp-content/uploads/2026/05/coastal-food-traditions.webp",
      snippet: "Dive into the succulent taste of fresh lobster simmered with garlic butter and Mangalorean spices at Swagath Gurgaon."
    },
    {
      title: "Types of Biryani: A Complete Guide to India’s Favourite Rice Dish",
      date: "August 26, 2026",
      category: "Delicious Recipes",
      image: "https://swagath.in/wp-content/uploads/2026/08/types-of-biryani.webp",
      snippet: "From Lucknowi Dum Gosht to Malabar Seafood Biryani, discovering the royal traditions that elevate rice into a celebratory feast."
    },
    {
      title: "Traditional Indian Non-Veg Dishes That Never Go Out of Style",
      date: "August 17, 2026",
      category: "Food & Festivals",
      image: "https://swagath.in/wp-content/uploads/2026/08/traditional-indian-non-veg-dishes.webp",
      snippet: "Classic Butter Chicken, spicy Mutton Sukka, and coastal Pomfret Tawa Fry recipes preserved through five decades of culinary passion."
    }
  ];

  const articles = block["swagath-articles"] || defaultArticles;

  const updateArticle = (idx, field, val) => {
    const next = [...articles];
    next[idx] = { ...next[idx], [field]: val };
    onUpdate({ ...block, "swagath-articles": next });
  };

  const removeArticle = (idx) => {
    if (articles.length <= 1) return;
    const next = articles.filter((_, i) => i !== idx);
    onUpdate({ ...block, "swagath-articles": next });
  };

  const addArticle = () => {
    const next = [
      ...articles,
      {
        title: "The Art of Coastal Tawa Fry",
        date: "October 03, 2026",
        category: "Behind The Kitchen",
        image: "https://swagath.in/wp-content/uploads/2025/03/DSC02538.webp",
        snippet: "Discover how authentic Byadgi chillies and coastal kokum create the perfect marinade for India's finest seafood."
      }
    ];
    onUpdate({ ...block, "swagath-articles": next });
  };

  const filteredArticles =
    activeCategory === "all"
      ? articles
      : articles.filter((art) => art.category === activeCategory);

  return (
    <section id="sansaar" className="py-20 md:py-28 bg-[#ffffff] text-[#111111]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-12">
          <div>
            <ToolkitText
              id={`${block.id}-sansaar-hindi`}
              label="Sansaar Hindi Tag"
              value={hindiTag}
              onChange={(val) => onUpdate({ ...block, "swagath-sansaar-hindi": val })}
              isSelected={!previewMode && selectedId === `${block.id}-sansaar-hindi`}
              onSelect={setSelectedId}
              previewMode={previewMode}
              singleLine
              tag="span"
              className="text-[#8F2925] text-lg sm:text-2xl font-semibold mb-2 block"
              style={{ fontFamily: "'Hind', sans-serif" }}
            />

            <ToolkitText
              id={`${block.id}-sansaar-title`}
              label="Sansaar Title"
              value={title}
              onChange={(val) => onUpdate({ ...block, "swagath-sansaar-title": val })}
              isSelected={!previewMode && selectedId === `${block.id}-sansaar-title`}
              onSelect={setSelectedId}
              previewMode={previewMode}
              singleLine
              tag="h2"
              className="text-3xl sm:text-5xl text-[#111111] font-normal leading-tight my-2 block"
              style={{ fontFamily: "'Gilda Display', serif" }}
            />

            <ToolkitText
              id={`${block.id}-sansaar-desc`}
              label="Sansaar Description"
              value={desc}
              onChange={(val) => onUpdate({ ...block, "swagath-sansaar-desc": val })}
              isSelected={!previewMode && selectedId === `${block.id}-sansaar-desc`}
              onSelect={setSelectedId}
              previewMode={previewMode}
              singleLine={false}
              tag="p"
              className="text-gray-600 text-base max-w-2xl font-light mt-3 leading-relaxed block"
            />
          </div>

          {/* Animated Spinning Sansaar Badge with Editable Image */}
          <div className="flex items-center gap-4">
            <div className="relative w-28 h-28 flex-shrink-0">
              <div className="absolute inset-0 animate-spin-slow">
                <svg viewBox="0 0 100 100" className="w-full h-full">
                  <path
                    id="blogCircle"
                    d="M 50, 50 m -35, 0 a 35,35 0 1,1 70,0 a 35,35 0 1,1 -70,0"
                    fill="none"
                  />
                  <text className="text-[8px] uppercase tracking-widest fill-[#8F2925] font-bold">
                    <textPath xlinkHref="#blogCircle">READ ALL BLOGS ★ SWAGATH SANSAAR ★</textPath>
                  </text>
                </svg>
              </div>
              <div className="w-14 h-14 rounded-full bg-[#f8f8f8] border border-[#8F2925]/30 flex items-center justify-center absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 shadow-sm">
                <Sparkles className="w-6 h-6 text-[#8F2925]" />
              </div>
            </div>
          </div>
        </div>

        {/* Category Filters */}
        <div className="flex flex-wrap gap-2.5 mb-12 border-b border-gray-200 pb-4">
          <button
            type="button"
            onClick={() => setActiveCategory("all")}
            className={`px-5 py-2 text-xs uppercase tracking-wider font-semibold rounded-md transition-all ${
              activeCategory === "all"
                ? "bg-[#8F2925] text-white"
                : "bg-gray-100 text-gray-700 hover:bg-gray-200"
            }`}
          >
            All Stories
          </button>
          {categories.map((cat, i) => (
            <button
              key={i}
              type="button"
              onClick={() => setActiveCategory(cat)}
              className={`px-5 py-2 text-xs uppercase tracking-wider font-semibold rounded-md transition-all ${
                activeCategory === cat
                  ? "bg-[#8F2925] text-white"
                  : "bg-gray-100 text-gray-700 hover:bg-gray-200"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Blog Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {filteredArticles.map((art, idx) => (
            <article
              key={idx}
              className="bg-white rounded-xl overflow-hidden border border-gray-200 hover:border-[#8F2925] transition-all hover:shadow-xl flex flex-col justify-between group relative"
            >
              {!previewMode && (
                <button
                  type="button"
                  onClick={() => removeArticle(idx)}
                  title="Delete article"
                  className="absolute top-2 right-2 z-20 bg-red-600/90 hover:bg-red-700 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs shadow-md opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  ×
                </button>
              )}

              <div className="h-60 overflow-hidden relative">
                <SwagathEditableImage
                  src={art.image}
                  alt={art.title}
                  label={`Article Photo (${art.title})`}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  wrapperClassName="w-full h-full"
                  previewMode={previewMode}
                  onImageChange={(newImg) => updateArticle(idx, "image", newImg)}
                  onRemove={() => removeArticle(idx)}
                  fallbackSrc="https://swagath.in/wp-content/uploads/2026/05/coastal-food-traditions.webp"
                  presets={SWAGATH_FOOD_PRESETS}
                />

                <div className="absolute top-3 left-3 z-10">
                  <ToolkitText
                    id={`${block.id}-art-cat-${idx}`}
                    label={`Article Category (${idx + 1})`}
                    value={art.category}
                    onChange={(val) => updateArticle(idx, "category", val)}
                    isSelected={!previewMode && selectedId === `${block.id}-art-cat-${idx}`}
                    onSelect={setSelectedId}
                    previewMode={previewMode}
                    singleLine
                    tag="span"
                    className="bg-[#8F2925] text-white text-[10px] uppercase font-bold tracking-widest px-2.5 py-1 rounded-sm shadow block"
                  />
                </div>
              </div>

              <div className="p-6 flex-1 flex flex-col justify-between">
                <div>
                  <ToolkitText
                    id={`${block.id}-art-date-${idx}`}
                    label={`Article Date (${idx + 1})`}
                    value={art.date}
                    onChange={(val) => updateArticle(idx, "date", val)}
                    isSelected={!previewMode && selectedId === `${block.id}-art-date-${idx}`}
                    onSelect={setSelectedId}
                    previewMode={previewMode}
                    singleLine
                    tag="span"
                    className="text-xs text-gray-400 font-medium block mb-2"
                  />

                  <ToolkitText
                    id={`${block.id}-art-title-${idx}`}
                    label={`Article Title (${idx + 1})`}
                    value={art.title}
                    onChange={(val) => updateArticle(idx, "title", val)}
                    isSelected={!previewMode && selectedId === `${block.id}-art-title-${idx}`}
                    onSelect={setSelectedId}
                    previewMode={previewMode}
                    singleLine
                    tag="h4"
                    className="text-xl font-serif text-[#111111] leading-snug group-hover:text-[#8F2925] transition-colors mb-3 block"
                    style={{ fontFamily: "'Gilda Display', serif" }}
                  />

                  <ToolkitText
                    id={`${block.id}-art-snippet-${idx}`}
                    label={`Article Snippet (${idx + 1})`}
                    value={art.snippet}
                    onChange={(val) => updateArticle(idx, "snippet", val)}
                    isSelected={!previewMode && selectedId === `${block.id}-art-snippet-${idx}`}
                    onSelect={setSelectedId}
                    previewMode={previewMode}
                    singleLine={false}
                    tag="p"
                    className="text-xs sm:text-sm text-gray-600 leading-relaxed font-light block"
                  />
                </div>

                <div className="mt-6 pt-4 border-t border-gray-100">
                  <span className="inline-flex items-center gap-2 text-xs uppercase tracking-widest text-[#8F2925] font-bold group-hover:underline">
                    <span>Read Article</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </div>
            </article>
          ))}

          {!previewMode && (
            <button
              type="button"
              onClick={addArticle}
              className="bg-white rounded-xl border-2 border-dashed border-[#8F2925]/30 hover:border-[#8F2925] p-8 flex flex-col items-center justify-center text-[#8F2925] min-h-[300px] transition-all hover:bg-[#8F2925]/5 group"
            >
              <div className="w-12 h-12 rounded-full bg-[#8F2925]/10 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                <Plus className="w-6 h-6 text-[#8F2925]" />
              </div>
              <span className="font-serif text-lg text-[#111111] mb-1" style={{ fontFamily: "'Gilda Display', serif" }}>
                Add Journal Story
              </span>
              <span className="text-xs text-gray-500 uppercase tracking-wider">
                Publish new gastronomic insight
              </span>
            </button>
          )}
        </div>
      </div>
    </section>
  );
}

/* ─────────────────────────────────────────────────────────────────────────────
   10. SWAGATH FAQS (INTERACTIVE ACCORDION)
───────────────────────────────────────────────────────────────────────────── */
export function SwagathFaqBlock({
  block,
  onUpdate,
  previewMode = false
}) {
  const [openIndex, setOpenIndex] = useState(0);
  const [selectedId, setSelectedId] = useState(null);

  const hindiTag = block["swagath-faq-hindi"] || "आपके सवाल और हमारे जवाब";
  const title = block["swagath-faq-title"] || "Frequently Asked Questions";
  const faqs = block["swagath-faqs"] || SWAGATH_FAQS;

  const toggle = (idx) => {
    setOpenIndex(openIndex === idx ? null : idx);
  };

  const updateFaq = (idx, field, val) => {
    const next = [...faqs];
    next[idx] = { ...next[idx], [field]: val };
    onUpdate({ ...block, "swagath-faqs": next });
  };

  const removeFaq = (idx) => {
    if (faqs.length <= 1) return;
    const next = faqs.filter((_, i) => i !== idx);
    onUpdate({ ...block, "swagath-faqs": next });
  };

  const addFaq = () => {
    const next = [
      ...faqs,
      {
        q: "What Are Swagath Private Dining Hours?",
        a: "Our private dining suites and restaurant lounges are open for lunch from 11:30 AM to 03:30 PM, and dinner from 07:00 PM to 11:30 PM daily across all our locations."
      }
    ];
    onUpdate({ ...block, "swagath-faqs": next });
    setOpenIndex(next.length - 1);
  };

  return (
    <section className="py-20 md:py-28 bg-[#fdfbf7] text-[#111111]">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-14">
          <ToolkitText
            id={`${block.id}-faq-hindi`}
            label="FAQ Hindi Tag"
            value={hindiTag}
            onChange={(val) => onUpdate({ ...block, "swagath-faq-hindi": val })}
            isSelected={!previewMode && selectedId === `${block.id}-faq-hindi`}
            onSelect={setSelectedId}
            previewMode={previewMode}
            singleLine
            tag="span"
            className="text-[#8F2925] text-lg sm:text-2xl font-semibold mb-2 block"
            style={{ fontFamily: "'Hind', sans-serif" }}
          />

          <ToolkitText
            id={`${block.id}-faq-title`}
            label="FAQ Title"
            value={title}
            onChange={(val) => onUpdate({ ...block, "swagath-faq-title": val })}
            isSelected={!previewMode && selectedId === `${block.id}-faq-title`}
            onSelect={setSelectedId}
            previewMode={previewMode}
            singleLine
            tag="h2"
            className="text-3xl sm:text-5xl text-[#111111] font-normal leading-tight my-3 block"
            style={{ fontFamily: "'Gilda Display', serif" }}
          />

          <div className="flex justify-center my-4">
            <img
              src={SWAGATH_ASSETS.headingDivider1}
              alt="Divider"
              className="h-4 w-auto object-contain"
            />
          </div>
        </div>

        {/* Accordions */}
        <div className="space-y-4">
          {faqs.map((faq, idx) => (
            <div
              key={idx}
              className="bg-white rounded-lg border border-gray-200 overflow-hidden transition-all shadow-xs relative group"
            >
              {!previewMode && faqs.length > 1 && (
                <button
                  type="button"
                  onClick={() => removeFaq(idx)}
                  title="Delete FAQ"
                  className="absolute top-4 right-14 z-20 bg-red-600/90 hover:bg-red-700 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs shadow opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  ×
                </button>
              )}

              <div
                className="w-full p-6 text-left flex items-center justify-between gap-4 hover:bg-gray-50 transition-colors cursor-pointer"
                onClick={() => toggle(idx)}
              >
                <div className="flex-1" onClick={(e) => !previewMode && e.stopPropagation()}>
                  <ToolkitText
                    id={`${block.id}-faq-q-${idx}`}
                    label={`Question (${idx + 1})`}
                    value={faq.q}
                    onChange={(val) => updateFaq(idx, "q", val)}
                    isSelected={!previewMode && selectedId === `${block.id}-faq-q-${idx}`}
                    onSelect={setSelectedId}
                    previewMode={previewMode}
                    singleLine
                    tag="span"
                    className="text-lg sm:text-xl font-serif text-[#111111] font-normal block"
                    style={{ fontFamily: "'Gilda Display', serif" }}
                  />
                </div>
                <span
                  className={`w-8 h-8 rounded-full border border-gray-300 flex items-center justify-center flex-shrink-0 transition-transform ${
                    openIndex === idx ? "rotate-180 bg-[#8F2925] text-white border-[#8F2925]" : "text-gray-600"
                  }`}
                >
                  <ChevronDown className="w-4 h-4" />
                </span>
              </div>
              {openIndex === idx && (
                <div className="px-6 pb-6 pt-1 text-gray-600 text-sm sm:text-base leading-relaxed font-light border-t border-gray-100">
                  <ToolkitText
                    id={`${block.id}-faq-a-${idx}`}
                    label={`Answer (${idx + 1})`}
                    value={faq.a}
                    onChange={(val) => updateFaq(idx, "a", val)}
                    isSelected={!previewMode && selectedId === `${block.id}-faq-a-${idx}`}
                    onSelect={setSelectedId}
                    previewMode={previewMode}
                    singleLine={false}
                    tag="p"
                    className="block"
                  />
                </div>
              )}
            </div>
          ))}

          {!previewMode && (
            <button
              type="button"
              onClick={addFaq}
              className="w-full py-4 border-2 border-dashed border-[#8F2925]/30 hover:border-[#8F2925] bg-white rounded-lg flex items-center justify-center gap-2 text-[#8F2925] text-xs uppercase font-bold tracking-wider hover:bg-[#8F2925]/5 transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>Add FAQ Question</span>
            </button>
          )}
        </div>
      </div>
    </section>
  );
}

/* ─────────────────────────────────────────────────────────────────────────────
   11. SWAGATH MULTI-CITY LOCATIONS DIRECTORY
───────────────────────────────────────────────────────────────────────────── */
export function SwagathLocationsBlock({
  block,
  onUpdate,
  previewMode = false,
  onBookTableClick
}) {
  const [selectedId, setSelectedId] = useState(null);

  const hindiTag = block["swagath-loc-hindi"] || "हमारे रेस्टोरेंट्स";
  const title = block["swagath-loc-title"] || "Swagath Restaurant Outlets";
  const desc =
    block["swagath-loc-desc"] ||
    "Locate a premier Swagath private restaurant near you across Delhi NCR, Chandigarh, Haryana, Punjab, and Uttar Pradesh.";

  const locations = block["swagath-locations"] || SWAGATH_LOCATIONS;

  const [activeCity, setActiveCity] = useState(locations[0]?.city || "Delhi NCR");

  const cityIndex = locations.findIndex((l) => l.city === activeCity) !== -1
    ? locations.findIndex((l) => l.city === activeCity)
    : 0;
  const selectedData = locations[cityIndex] || locations[0];

  const updateOutlet = (outletIdx, field, val) => {
    const updatedLocations = [...locations];
    const currentOutlets = [...(updatedLocations[cityIndex]?.outlets || [])];
    currentOutlets[outletIdx] = { ...currentOutlets[outletIdx], [field]: val };
    updatedLocations[cityIndex] = { ...updatedLocations[cityIndex], outlets: currentOutlets };
    onUpdate({ ...block, "swagath-locations": updatedLocations });
  };

  const removeOutlet = (outletIdx) => {
    const updatedLocations = [...locations];
    const currentOutlets = [...(updatedLocations[cityIndex]?.outlets || [])];
    if (currentOutlets.length <= 1) return;
    updatedLocations[cityIndex] = {
      ...updatedLocations[cityIndex],
      outlets: currentOutlets.filter((_, i) => i !== outletIdx)
    };
    onUpdate({ ...block, "swagath-locations": updatedLocations });
  };

  const addOutlet = () => {
    const updatedLocations = [...locations];
    const currentOutlets = [...(updatedLocations[cityIndex]?.outlets || [])];
    currentOutlets.push({
      name: `${activeCity} Special Dining`,
      address: `New Swagath Avenue, Central Sector, ${activeCity}`,
      phone: "+91 98278 17237",
      timing: "11:30 AM - 11:30 PM",
      type: "Private Dining & Restro Bar"
    });
    updatedLocations[cityIndex] = { ...updatedLocations[cityIndex], outlets: currentOutlets };
    onUpdate({ ...block, "swagath-locations": updatedLocations });
  };

  return (
    <section id="locations" className="py-20 md:py-28 bg-[#111111] text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <ToolkitText
            id={`${block.id}-loc-hindi`}
            label="Locations Hindi Tag"
            value={hindiTag}
            onChange={(val) => onUpdate({ ...block, "swagath-loc-hindi": val })}
            isSelected={!previewMode && selectedId === `${block.id}-loc-hindi`}
            onSelect={setSelectedId}
            previewMode={previewMode}
            singleLine
            tag="span"
            className="text-[#FFC904] text-lg sm:text-2xl font-semibold mb-2 block"
            style={{ fontFamily: "'Hind', sans-serif" }}
          />

          <ToolkitText
            id={`${block.id}-loc-title`}
            label="Locations Title"
            value={title}
            onChange={(val) => onUpdate({ ...block, "swagath-loc-title": val })}
            isSelected={!previewMode && selectedId === `${block.id}-loc-title`}
            onSelect={setSelectedId}
            previewMode={previewMode}
            singleLine
            tag="h2"
            className="text-3xl sm:text-5xl md:text-6xl text-white font-normal leading-tight my-3 block"
            style={{ fontFamily: "'Gilda Display', serif" }}
          />

          <div className="flex justify-center my-4">
            <img
              src={SWAGATH_ASSETS.headingDivider1}
              alt="Divider"
              className="h-4 w-auto object-contain invert"
            />
          </div>

          <ToolkitText
            id={`${block.id}-loc-desc`}
            label="Locations Description"
            value={desc}
            onChange={(val) => onUpdate({ ...block, "swagath-loc-desc": val })}
            isSelected={!previewMode && selectedId === `${block.id}-loc-desc`}
            onSelect={setSelectedId}
            previewMode={previewMode}
            singleLine={false}
            tag="p"
            className="text-gray-300 text-base sm:text-lg leading-relaxed font-light block"
          />
        </div>

        {/* State/City Tabs */}
        <div className="flex flex-wrap items-center justify-center gap-3 mb-12">
          {locations.map((loc, i) => (
            <button
              key={i}
              type="button"
              onClick={() => setActiveCity(loc.city)}
              className={`px-6 py-2.5 text-xs sm:text-sm uppercase tracking-widest font-semibold rounded-sm transition-all ${
                activeCity === loc.city
                  ? "bg-[#8F2925] text-white shadow-lg border border-[#8F2925]"
                  : "bg-white/10 text-gray-300 hover:bg-white/20 border border-white/20"
              }`}
            >
              {loc.city}
            </button>
          ))}
        </div>

        {/* Outlets in Active City */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {selectedData.outlets.map((outlet, idx) => (
            <div
              key={idx}
              className="bg-[#1c1c20] p-6 rounded-xl border border-white/10 hover:border-[#FFC904] transition-all flex flex-col justify-between relative group"
            >
              {!previewMode && selectedData.outlets.length > 1 && (
                <button
                  type="button"
                  onClick={() => removeOutlet(idx)}
                  title="Delete Outlet"
                  className="absolute top-3 right-3 z-20 bg-red-600/90 hover:bg-red-700 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs shadow-md opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  ×
                </button>
              )}

              <div>
                <ToolkitText
                  id={`${block.id}-outlet-type-${cityIndex}-${idx}`}
                  label={`Outlet Type (${idx + 1})`}
                  value={outlet.type}
                  onChange={(val) => updateOutlet(idx, "type", val)}
                  isSelected={!previewMode && selectedId === `${block.id}-outlet-type-${cityIndex}-${idx}`}
                  onSelect={setSelectedId}
                  previewMode={previewMode}
                  singleLine
                  tag="span"
                  className="text-[10px] uppercase font-bold tracking-widest text-[#FFC904] bg-[#FFC904]/10 px-2.5 py-1 rounded-sm inline-block mb-2"
                />

                <ToolkitText
                  id={`${block.id}-outlet-name-${cityIndex}-${idx}`}
                  label={`Outlet Name (${idx + 1})`}
                  value={outlet.name}
                  onChange={(val) => updateOutlet(idx, "name", val)}
                  isSelected={!previewMode && selectedId === `${block.id}-outlet-name-${cityIndex}-${idx}`}
                  onSelect={setSelectedId}
                  previewMode={previewMode}
                  singleLine
                  tag="h3"
                  className="text-xl font-serif text-white mt-1 mb-2 font-normal block"
                  style={{ fontFamily: "'Gilda Display', serif" }}
                />

                <div className="flex items-start gap-2 mb-3">
                  <MapPin className="w-4 h-4 text-[#8F2925] flex-shrink-0 mt-0.5" />
                  <ToolkitText
                    id={`${block.id}-outlet-addr-${cityIndex}-${idx}`}
                    label={`Outlet Address (${idx + 1})`}
                    value={outlet.address}
                    onChange={(val) => updateOutlet(idx, "address", val)}
                    isSelected={!previewMode && selectedId === `${block.id}-outlet-addr-${cityIndex}-${idx}`}
                    onSelect={setSelectedId}
                    previewMode={previewMode}
                    singleLine={false}
                    tag="p"
                    className="text-xs sm:text-sm text-gray-300 leading-relaxed block flex-1"
                  />
                </div>

                <div className="space-y-1.5 text-xs text-gray-400">
                  <div className="flex items-center gap-2">
                    <Clock className="w-3.5 h-3.5 text-[#FFC904] flex-shrink-0" />
                    <ToolkitText
                      id={`${block.id}-outlet-timing-${cityIndex}-${idx}`}
                      label={`Outlet Timing (${idx + 1})`}
                      value={outlet.timing}
                      onChange={(val) => updateOutlet(idx, "timing", val)}
                      isSelected={!previewMode && selectedId === `${block.id}-outlet-timing-${cityIndex}-${idx}`}
                      onSelect={setSelectedId}
                      previewMode={previewMode}
                      singleLine
                      tag="span"
                      className="block flex-1"
                    />
                  </div>

                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-white/10 flex items-center justify-end">
                <button
                  type="button"
                  onClick={onBookTableClick || (() => {})}
                  className="w-full sm:w-auto bg-[#8F2925] hover:bg-[#a83733] text-white text-xs uppercase tracking-widest px-6 py-2.5 rounded-sm font-semibold transition-all cursor-pointer text-center"
                >
                  Reserve
                </button>
              </div>
            </div>
          ))}

          {!previewMode && (
            <button
              type="button"
              onClick={addOutlet}
              className="bg-white/5 hover:bg-white/10 border-2 border-dashed border-white/20 hover:border-[#FFC904] p-6 rounded-xl flex flex-col items-center justify-center text-[#FFC904] min-h-[220px] transition-all group"
            >
              <Plus className="w-8 h-8 mb-2 group-hover:scale-110 transition-transform" />
              <span className="text-xs uppercase font-bold tracking-wider">
                Add Outlet In {activeCity}
              </span>
            </button>
          )}
        </div>
      </div>
    </section>
  );
}

/* ─────────────────────────────────────────────────────────────────────────────
   12. SWAGATH SITE FOOTER (BLACK & GOLD ROYAL FINISH + LOCATIONS + BADGES)
───────────────────────────────────────────────────────────────────────────── */
export function SwagathSiteFooter({
  siteName = "Swagath",
  previewMode = false,
  footerData = {},
  onUpdateFooter = () => {}
}) {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);
  const [selectedId, setSelectedId] = useState(null);

  const logoImg = footerData["swagath-footer-logo"] || null;
  const fssaiImg = footerData["swagath-footer-fssai"] || SWAGATH_ASSETS.fssaiBadge;
  const liquorImg = footerData["swagath-footer-liquor"] || SWAGATH_ASSETS.liquorBadge;
  const brandDesc =
    footerData["swagath-footer-desc"] ||
    "SWAGATH has been enhancing the Art of Dining for over 50 years with its exceptional coastal cuisines, one-of-a-kind culinary adventures, and authentic regional feasts.";
  const newsTitle = footerData["swagath-footer-news-title"] || "Subscribe to Swagath Privileges";
  const newsDesc =
    footerData["swagath-footer-news-sub"] ||
    "Get exclusive chef specials, private dining invitations, and festive updates directly in your inbox.";
  const copyText =
    footerData["swagath-footer-copy"] ||
    "All rights reserved 'SWAGATH' | Website Architect by Blacklisted";

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (email) {
      setSubscribed(true);
      setTimeout(() => setSubscribed(false), 3000);
      setEmail("");
    }
  };

  return (
    <footer id="swagath-site-footer" className="bg-[#000000] text-white border-t border-white/10">
      {/* Top Newsletter Strip */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 border-b border-white/10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-6">
            <div className="mb-4">
              {logoImg ? (
                <SwagathEditableImage
                  src={logoImg}
                  alt={siteName || "Footer Brand"}
                  label="Footer Brand Logo"
                  className="h-12 w-auto object-contain"
                  wrapperClassName="h-12 inline-block"
                  previewMode={previewMode}
                  onImageChange={(newImg) => onUpdateFooter({ ...footerData, "swagath-footer-logo": newImg })}
                  fallbackSrc=""
                />
              ) : (
                <div className="select-none">
                  <h3
                    className="text-2xl sm:text-3xl font-bold tracking-[0.18em] text-[#FFC904] uppercase font-serif"
                    style={{ fontFamily: "'Gilda Display', serif" }}
                  >
                    {siteName || "Swagath"}
                  </h3>
                  <p className="text-[10px] uppercase tracking-[0.22em] text-[#d9d9d9]/60 font-sans mt-1">
                    India's Premier Private Dining Chain
                  </p>
                </div>
              )}
            </div>

            <ToolkitText
              id="footer-brand-desc"
              label="Footer Brand Story"
              value={brandDesc}
              onChange={(val) => onUpdateFooter({ ...footerData, "swagath-footer-desc": val })}
              isSelected={!previewMode && selectedId === "footer-brand-desc"}
              onSelect={setSelectedId}
              previewMode={previewMode}
              singleLine={false}
              tag="p"
              className="text-gray-300 text-sm sm:text-base leading-relaxed font-light max-w-xl block"
            />
          </div>

          <div className="lg:col-span-6">
            <ToolkitText
              id="footer-news-title"
              label="Newsletter Title"
              value={newsTitle}
              onChange={(val) => onUpdateFooter({ ...footerData, "swagath-footer-news-title": val })}
              isSelected={!previewMode && selectedId === "footer-news-title"}
              onSelect={setSelectedId}
              previewMode={previewMode}
              singleLine
              tag="h4"
              className="text-xs uppercase tracking-[0.25em] text-[#FFC904] font-bold mb-2 block"
            />

            <ToolkitText
              id="footer-news-desc"
              label="Newsletter Description"
              value={newsDesc}
              onChange={(val) => onUpdateFooter({ ...footerData, "swagath-footer-news-sub": val })}
              isSelected={!previewMode && selectedId === "footer-news-desc"}
              onSelect={setSelectedId}
              previewMode={previewMode}
              singleLine={false}
              tag="p"
              className="text-xs text-gray-400 mb-4 block"
            />

            <form onSubmit={handleSubscribe} className="flex gap-2 max-w-md">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email address..."
                className="flex-1 bg-white/10 border border-white/20 px-4 py-3 rounded-sm text-sm text-white placeholder-gray-400 focus:outline-none focus:border-[#8F2925]"
              />
              <button
                type="submit"
                className="bg-[#8F2925] hover:bg-[#a83733] text-white px-6 py-3 text-xs uppercase tracking-widest font-semibold transition-all rounded-sm flex-shrink-0"
              >
                {subscribed ? "Subscribed!" : "Subscribe"}
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* Locations Matrix Columns */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 border-b border-white/10">
        <h4 className="text-xs uppercase tracking-[0.3em] text-[#8F2925] font-bold mb-8">
          Our Nationwide Locations
        </h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-8 text-xs text-gray-300">
          <div>
            <h5 className="font-bold text-white uppercase tracking-wider mb-3 pb-1 border-b border-white/15">
              Chandigarh
            </h5>
            <ul className="space-y-2 font-light">
              <li>Elante Mall (+91 98278 17237)</li>
              <li>Sector 26 Madhya Marg</li>
            </ul>
          </div>
          <div>
            <h5 className="font-bold text-white uppercase tracking-wider mb-3 pb-1 border-b border-white/15">
              Delhi NCR
            </h5>
            <ul className="space-y-2 font-light">
              <li>Defence Colony Market</li>
              <li>Malviya Nagar Road</li>
              <li>Janpath Outer Circle</li>
              <li>Greater Kailash II</li>
            </ul>
          </div>
          <div>
            <h5 className="font-bold text-white uppercase tracking-wider mb-3 pb-1 border-b border-white/15">
              Haryana
            </h5>
            <ul className="space-y-2 font-light">
              <li>Sector 29, Gurgaon</li>
              <li>Ambience Mall, Gurugram</li>
              <li>Sector 4, Panchkula</li>
            </ul>
          </div>
          <div>
            <h5 className="font-bold text-white uppercase tracking-wider mb-3 pb-1 border-b border-white/15">
              Punjab
            </h5>
            <ul className="space-y-2 font-light">
              <li>Jalandhar Model Town</li>
              <li>Amritsar Ranjit Avenue</li>
              <li>Kharar Greater Mohali</li>
              <li>Patiala Bhupindra Road</li>
              <li>Sector 79 Mohali</li>
              <li>HG Eaton Plaza Barnala</li>
            </ul>
          </div>
          <div>
            <h5 className="font-bold text-white uppercase tracking-wider mb-3 pb-1 border-b border-white/15">
              Uttar Pradesh
            </h5>
            <ul className="space-y-2 font-light">
              <li>Sector 18 Noida</li>
              <li>DLF Mall of India</li>
              <li>Omega-1 Greater Noida</li>
              <li>Knowledge Park III</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Badges, Socials & Legal Copyright */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex flex-col md:flex-row items-center justify-between gap-6 text-xs text-gray-400">
        <div className="flex items-center gap-6">
          <SwagathEditableImage
            src={fssaiImg}
            alt="FSSAI Certified"
            label="FSSAI Badge"
            className="h-9 w-auto object-contain opacity-80"
            wrapperClassName="h-9"
            previewMode={previewMode}
            onImageChange={(newImg) => onUpdateFooter({ ...footerData, "swagath-footer-fssai": newImg })}
            fallbackSrc={SWAGATH_ASSETS.fssaiBadge}
          />

          <SwagathEditableImage
            src={liquorImg}
            alt="Licensed Bar"
            label="Liquor License Badge"
            className="h-9 w-auto object-contain opacity-80"
            wrapperClassName="h-9"
            previewMode={previewMode}
            onImageChange={(newImg) => onUpdateFooter({ ...footerData, "swagath-footer-liquor": newImg })}
            fallbackSrc={SWAGATH_ASSETS.liquorBadge}
          />
        </div>

        <div className="flex flex-wrap items-center justify-center gap-6">
          <a href="#welcome" className="hover:text-white transition-colors">The Brand</a>
          <a href="#menu" className="hover:text-white transition-colors">Food Menu</a>
          <a href="#dining" className="hover:text-white transition-colors">Private Dining</a>
          <a href="#approach" className="hover:text-white transition-colors">Our Approach</a>
          <a href="#sansaar" className="hover:text-white transition-colors">Journal</a>
          <a href="#locations" className="hover:text-white transition-colors">Locations</a>
        </div>

        <div className="text-center md:text-right">
          <ToolkitText
            id="footer-copyright"
            label="Copyright Text"
            value={copyText}
            onChange={(val) => onUpdateFooter({ ...footerData, "swagath-footer-copy": val })}
            isSelected={!previewMode && selectedId === "footer-copyright"}
            onSelect={setSelectedId}
            previewMode={previewMode}
            singleLine
            tag="p"
            className="block"
          />
        </div>
      </div>
    </footer>
  );
}

/* ─────────────────────────────────────────────────────────────────────────────
   13. SWAGATH TABLE BOOKING & PRIVATE EVENT MODAL
───────────────────────────────────────────────────────────────────────────── */
export function SwagathTableBookingModal({
  isOpen,
  onClose,
  initialOutlet = "Defence Colony Market"
}) {
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    email: "",
    guests: "2",
    date: "",
    time: "20:00",
    outlet: initialOutlet,
    notes: ""
  });
  const [submitted, setSubmitted] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
    setTimeout(() => {
      setSubmitted(false);
      onClose();
    }, 2500);
  };

  return createPortal(
    <div className="fixed inset-0 z-[99999] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-[#121214] text-white border border-[#8F2925] rounded-xl max-w-lg w-full p-6 sm:p-8 shadow-2xl relative">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 w-9 h-9 rounded-full bg-white/10 flex items-center justify-center hover:bg-[#8F2925] transition-colors"
        >
          <X className="w-5 h-5 text-white" />
        </button>

        <div className="text-center mb-6">
          <span
            className="text-[#FFC904] text-base font-semibold block mb-1"
            style={{ fontFamily: "'Hind', sans-serif" }}
          >
            टेबल आरक्षण
          </span>
          <h3
            className="text-2xl sm:text-3xl font-serif font-normal"
            style={{ fontFamily: "'Gilda Display', serif" }}
          >
            Reserve Your Private Table
          </h3>
          <p className="text-xs text-gray-400 mt-1">
            Experience 50 years of royal coastal & North Indian dining
          </p>
        </div>

        {submitted ? (
          <div className="text-center py-10 space-y-3">
            <CheckCircle2 className="w-14 h-14 text-emerald-500 mx-auto animate-bounce" />
            <h4 className="text-xl font-serif text-white">Reservation Request Confirmed!</h4>
            <p className="text-xs text-gray-300 max-w-xs mx-auto">
              Our hospitality manager from {formData.outlet} will connect via phone to confirm your table shortly.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-gray-300 mb-1 font-medium">Your Name</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g. Rajesh Kumar"
                  className="w-full bg-white/10 border border-white/20 rounded-md px-3.5 py-2.5 text-white focus:outline-none focus:border-[#8F2925]"
                />
              </div>
              <div>
                <label className="block text-gray-300 mb-1 font-medium">Phone Number</label>
                <input
                  type="tel"
                  required
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  placeholder="+91 98765 43210"
                  className="w-full bg-white/10 border border-white/20 rounded-md px-3.5 py-2.5 text-white focus:outline-none focus:border-[#8F2925]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-gray-300 mb-1 font-medium">Guests</label>
                <select
                  value={formData.guests}
                  onChange={(e) => setFormData({ ...formData, guests: e.target.value })}
                  className="w-full bg-[#1c1c20] border border-white/20 rounded-md px-3 py-2.5 text-white focus:outline-none focus:border-[#8F2925]"
                >
                  <option value="1">1 Person</option>
                  <option value="2">2 Persons</option>
                  <option value="4">4 Persons</option>
                  <option value="6">6 Persons</option>
                  <option value="8+">8+ Large Group</option>
                </select>
              </div>
              <div>
                <label className="block text-gray-300 mb-1 font-medium">Date</label>
                <input
                  type="date"
                  required
                  value={formData.date}
                  onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                  className="w-full bg-white/10 border border-white/20 rounded-md px-3 py-2.5 text-white focus:outline-none focus:border-[#8F2925]"
                />
              </div>
              <div>
                <label className="block text-gray-300 mb-1 font-medium">Time</label>
                <select
                  value={formData.time}
                  onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                  className="w-full bg-[#1c1c20] border border-white/20 rounded-md px-3 py-2.5 text-white focus:outline-none focus:border-[#8F2925]"
                >
                  <option value="12:30">12:30 PM (Lunch)</option>
                  <option value="13:30">01:30 PM (Lunch)</option>
                  <option value="19:30">07:30 PM (Dinner)</option>
                  <option value="20:30">08:30 PM (Dinner)</option>
                  <option value="21:30">09:30 PM (Dinner)</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-gray-300 mb-1 font-medium">Select Outlet</label>
              <select
                value={formData.outlet}
                onChange={(e) => setFormData({ ...formData, outlet: e.target.value })}
                className="w-full bg-[#1c1c20] border border-white/20 rounded-md px-3.5 py-2.5 text-white focus:outline-none focus:border-[#8F2925]"
              >
                <option value="Defence Colony Market">Defence Colony Market, New Delhi</option>
                <option value="Malviya Nagar">Malviya Nagar, New Delhi</option>
                <option value="Sector 29, Gurgaon">Sector 29, Gurgaon, Haryana</option>
                <option value="Ambience Mall, Gurugram">Ambience Mall, Gurugram</option>
                <option value="Elante Mall, Chandigarh">Elante Mall, Chandigarh</option>
                <option value="Sector 18, Noida">Sector 18, Noida, Uttar Pradesh</option>
                <option value="Jalandhar Model Town">Model Town, Jalandhar, Punjab</option>
                <option value="Amritsar Ranjit Avenue">Ranjit Avenue, Amritsar, Punjab</option>
              </select>
            </div>

            <div>
              <label className="block text-gray-300 mb-1 font-medium">Special Requests / Occasion</label>
              <textarea
                rows={2}
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                placeholder="e.g. Birthday anniversary celebration, quiet booth, seafood preference..."
                className="w-full bg-white/10 border border-white/20 rounded-md px-3.5 py-2 text-white focus:outline-none focus:border-[#8F2925]"
              />
            </div>

            <button
              type="submit"
              className="w-full bg-[#8F2925] hover:bg-[#a83733] text-white py-3 rounded-md uppercase tracking-[0.2em] font-bold text-xs transition-all shadow-lg"
            >
              Confirm Reservation Request
            </button>
          </form>
        )}
      </div>
    </div>,
    document.body
  );
}
