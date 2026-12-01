import { imagesFor } from "./typeTemplatesData.js";
import React from "react";

// Curated high-resolution photography for all 17 authentic restaurant, bakery, cafe & fine dine sites
export const RESTAURANT_TEMPLATE_PHOTOS = {
  // ── North Indian ──
  "punjab-grill": {
    thumb: "https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=600&q=80",
    hero: "https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=1600&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=900&q=75",
      "https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=900&q=75",
      "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=900&q=75",
      "https://images.unsplash.com/photo-1599488615731-7e5c2823ff28?auto=format&fit=crop&w=900&q=75",
      "https://images.unsplash.com/photo-1565557623262-b51c2513a641?auto=format&fit=crop&w=900&q=75",
      "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=900&q=75"
    ]
  },
  "saffron": {
    thumb: "https://saffronrestaurant.co.in/wp-content/uploads/2023/06/Saffron-website-banner.jpg",
    hero: "https://saffronrestaurant.co.in/wp-content/uploads/2023/06/Saffron-website-banner.jpg",
    logo: "",
    logoWhite: "",
    gallery: [
      "https://saffronrestaurant.co.in/wp-content/uploads/2021/11/Screenshot-2021-11-17-at-12.16.14-PM.jpg",
      "https://saffronrestaurant.co.in/wp-content/uploads/2021/11/Screenshot-2021-11-17-at-12.17.27-PM.jpg",
      "https://saffronrestaurant.co.in/wp-content/uploads/2021/11/Mask-Group-17.jpg",
      "https://saffronrestaurant.co.in/wp-content/uploads/2021/12/WhatsApp-Image-2021-12-06-at-18.05.11.jpeg",
      "https://saffronrestaurant.co.in/wp-content/uploads/2021/12/WhatsApp-Image-2021-12-06-at-18.06.08.jpeg",
      "https://saffronrestaurant.co.in/wp-content/uploads/2021/12/Saffron_Native_IMG_2599-scaled.jpg"
    ]
  },
  "swagath": {
    thumb: "https://swagath.in/wp-content/uploads/2024/06/banner-03home-img.webp",
    hero: "https://swagath.in/wp-content/uploads/2024/06/banner-03home-img.webp",
    logo: "",
    logoWhite: "",
    gallery: [
      "https://swagath.in/wp-content/uploads/2024/03/defence05img.webp",
      "https://swagath.in/wp-content/uploads/2024/03/elante06img.webp",
      "https://swagath.in/wp-content/uploads/2024/03/greater05img.webp",
      "https://swagath.in/wp-content/uploads/2024/03/noida01img.webp",
      "https://swagath.in/wp-content/uploads/2024/03/noida03img.webp",
      "https://swagath.in/wp-content/uploads/2024/03/noida05img.webp"
    ]
  },
  "princess-jewelery": {
    thumb: "https://princess-jewelery.netlify.app/assets/hero-banner-1-festive.jpg",
    hero: "https://princess-jewelery.netlify.app/assets/hero-banner-1-festive.jpg",
    logo: "https://princess-jewelery.netlify.app/assets/logo-light-mode.png",
    logoWhite: "https://princess-jewelery.netlify.app/assets/dark-mode-logo.png",
    gallery: [
      "https://princess-jewelery.netlify.app/assets/bridal%201.jpg",
      "https://princess-jewelery.netlify.app/assets/haram%202.jpg",
      "https://princess-jewelery.netlify.app/assets/chocker%202.jpg",
      "https://princess-jewelery.netlify.app/assets/earing%202.jpg",
      "https://princess-jewelery.netlify.app/assets/rental%202.jpg",
      "https://princess-jewelery.netlify.app/assets/bangles%203.jpg"
    ]
  },
  "daryaganj": {
    thumb: "https://images.unsplash.com/photo-1588166524941-3bf61a9c41db?auto=format&fit=crop&w=600&q=80",
    hero: "https://images.unsplash.com/photo-1588166524941-3bf61a9c41db?auto=format&fit=crop&w=1600&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1588166524941-3bf61a9c41db?auto=format&fit=crop&w=900&q=75",
      "https://images.unsplash.com/photo-1565557623262-b51c2513a641?auto=format&fit=crop&w=900&q=75",
      "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=900&q=75"
    ]
  },

  // ── South Indian ──
  "geetham-veg": {
    thumb: "https://www.geethamveg.com/images/banner/1.jpg",
    hero: "https://www.geethamveg.com/images/banner/1.jpg",
    logo: "https://www.geethamveg.com/images/logo.png",
    gallery: [
      "https://www.geethamveg.com/images/banner/1.jpg",
      "https://www.geethamveg.com/images/banner/2.jpg",
      "https://www.geethamveg.com/images/banner/3.jpg",
      "https://www.geethamveg.com/images/banner/4.jpg"
    ]
  },
  "saravana-bhavan": {
    thumb: "/saravana-banner-1.webp",
    hero: "/saravana-banner-1.webp",
    gallery: [
      "/saravana-ghee-dosa.webp",
      "/saravana-podi-idli.webp",
      "/saravana-medhu-vada.webp",
      "/saravana-poori.webp",
      "/saravana-ghee-pongal.webp",
      "/saravana-since1981.webp"
    ]
  },
  "rameshwaram-cafe": {
    thumb: "https://therameshwaramcafe.org/wp-content/uploads/2026/01/Butter-Masala.png",
    hero: "https://therameshwaramcafe.org/wp-content/uploads/2026/01/Butter-Masala.png",
    heroVideo: "https://therameshwaramcafe.org/wp-content/uploads/2026/01/Pudi-Dosa-and-idlee.mp4",
    gallery: [
      "https://therameshwaramcafe.org/wp-content/uploads/2026/01/Ghee-pudi-masala-dosa-790x1024.jpg",
      "https://therameshwaramcafe.org/wp-content/uploads/2026/01/Ghee-sambar-Buttun-idli.jpg",
      "https://therameshwaramcafe.org/wp-content/uploads/2025/10/Bridge1-1024x725.png",
      "https://therameshwaramcafe.org/wp-content/uploads/2026/01/Rameshwaram-Cafe-Founders.png",
      "https://therameshwaramcafe.org/wp-content/uploads/2025/10/Dr.-Abdul-Kalam-682x1024.png",
      "https://therameshwaramcafe.org/wp-content/uploads/2026/01/Ghee-Pudi-Idli-Carousel.png"
    ]
  },

  // ── Bakery ──
  "theobroma": {
    thumb: "https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=600&q=80",
    hero: "https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=1600&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=900&q=75",
      "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=900&q=75",
      "https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=900&q=75"
    ]
  },
  "bakingo": {
    thumb: "https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=600&q=80",
    hero: "https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=1600&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=900&q=75",
      "https://images.unsplash.com/photo-1535141192574-5d4897c13136?auto=format&fit=crop&w=900&q=75",
      "https://images.unsplash.com/photo-1587314168485-3236d6710814?auto=format&fit=crop&w=900&q=75"
    ]
  },
  "zam-zam-sweets": {
    thumb: "https://images.unsplash.com/photo-1599785209707-a456fc1337bb?auto=format&fit=crop&w=600&q=80",
    hero: "https://images.unsplash.com/photo-1599785209707-a456fc1337bb?auto=format&fit=crop&w=1600&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1599785209707-a456fc1337bb?auto=format&fit=crop&w=900&q=75",
      "https://images.unsplash.com/photo-1563729784474-d77dbb933a9e?auto=format&fit=crop&w=900&q=75",
      "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=900&q=75"
    ]
  },

  // ── Cafe ──
  "big-cup-cafe": {
    thumb: "https://images.unsplash.com/photo-1447933601403-0c6688de566e?auto=format&fit=crop&w=600&q=80",
    hero: "https://images.unsplash.com/photo-1447933601403-0c6688de566e?auto=format&fit=crop&w=1600&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1447933601403-0c6688de566e?auto=format&fit=crop&w=900&q=75",
      "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=900&q=75",
      "https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&w=900&q=75"
    ]
  },
  "open-house-cafe": {
    thumb: "https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=600&q=80",
    hero: "https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=1600&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=900&q=75",
      "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=900&q=75",
      "https://images.unsplash.com/photo-1521017432531-fbd92d768814?auto=format&fit=crop&w=900&q=75"
    ]
  },
  "cafe-coffee-day": {
    thumb: "https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=600&q=80",
    hero: "https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=1600&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=900&q=75",
      "https://images.unsplash.com/photo-1517256064527-09c73fc73e38?auto=format&fit=crop&w=900&q=75",
      "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=900&q=75"
    ]
  },
  "bay-leaf-cafe": {
    thumb: "https://images.unsplash.com/photo-1525610553991-2bede1a236e2?auto=format&fit=crop&w=600&q=80",
    hero: "https://images.unsplash.com/photo-1525610553991-2bede1a236e2?auto=format&fit=crop&w=1600&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1525610553991-2bede1a236e2?auto=format&fit=crop&w=900&q=75",
      "https://images.unsplash.com/photo-1536256263959-770b48d82b0a?auto=format&fit=crop&w=900&q=75",
      "https://images.unsplash.com/photo-1442512595331-e89e73853f31?auto=format&fit=crop&w=900&q=75"
    ]
  },

  // ── Fine Dine ──
  "taj-dining": {
    thumb: "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=600&q=80",
    hero: "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=1600&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=900&q=75",
      "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=900&q=75",
      "https://images.unsplash.com/photo-1550966871-3ed3cdb5ed0c?auto=format&fit=crop&w=900&q=75"
    ]
  },
  "alinea": {
    thumb: "https://images.unsplash.com/photo-1550966871-3ed3cdb5ed0c?auto=format&fit=crop&w=600&q=80",
    hero: "https://images.unsplash.com/photo-1550966871-3ed3cdb5ed0c?auto=format&fit=crop&w=1600&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1550966871-3ed3cdb5ed0c?auto=format&fit=crop&w=900&q=75",
      "https://images.unsplash.com/photo-1579027989536-b7b1f875659b?auto=format&fit=crop&w=900&q=75",
      "https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=900&q=75"
    ]
  },
  "visesham": {
    thumb: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=600&q=80",
    hero: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1600&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=900&q=75",
      "https://images.unsplash.com/photo-1610192244261-3f33de3f55e4?auto=format&fit=crop&w=900&q=75",
      "https://images.unsplash.com/photo-1633945274405-b6c8069047b0?auto=format&fit=crop&w=900&q=75"
    ]
  },

  "cake-studio": {
    thumb: "https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=600&q=80",
    hero: "https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=1600&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=900&q=75",
      "https://images.unsplash.com/photo-1535141192574-5d4897c13136?auto=format&fit=crop&w=900&q=75",
      "https://images.unsplash.com/photo-1587314168485-3236d6710814?auto=format&fit=crop&w=900&q=75"
    ]
  },

  "electro-store": {
    thumb: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=600&q=80",
    hero: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=1600&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=900&q=75",
      "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=75",
      "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=900&q=75"
    ]
  },

  "gym-finder": {
    thumb: "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=600&q=80",
    hero: "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=1600&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=900&q=75",
      "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&w=900&q=75",
      "https://images.unsplash.com/photo-1540497077202-7c8a3999166f?auto=format&fit=crop&w=900&q=75"
    ]
  },

  "gym-club": {
    thumb: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?auto=format&fit=crop&w=600&q=80",
    hero: "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=1600&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?auto=format&fit=crop&w=900&q=75",
      "https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=900&q=75",
      "https://images.unsplash.com/photo-1540497077202-7c8a3999166f?auto=format&fit=crop&w=900&q=75"
    ]
  },

  "mart-electronics": {
    thumb: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=600&q=80",
    hero: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=1600&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=75",
      "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=900&q=75",
      "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=900&q=75"
    ]
  },

  "sweets-shop": {
    thumb: "https://images.unsplash.com/photo-1599785209707-a456fc1337bb?auto=format&fit=crop&w=600&q=80",
    hero: "https://images.unsplash.com/photo-1599785209707-a456fc1337bb?auto=format&fit=crop&w=1600&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1599785209707-a456fc1337bb?auto=format&fit=crop&w=900&q=75",
      "https://images.unsplash.com/photo-1563729784474-d77dbb933a9e?auto=format&fit=crop&w=900&q=75",
      "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=900&q=75"
    ]
  }
};

// Flaticon UI Category Icons with website PNG links (rendered in monochrome / black & white)
export const FlaticonCategoryIcon = ({
  src,
  alt = "Category icon",
  className = "w-3.5 h-3.5 object-contain inline-block shrink-0",
  style = {}
}) => (
  <img
    src={src}
    alt={alt}
    className={`${className} grayscale contrast-125`}
    style={{ filter: "grayscale(100%) contrast(125%)", ...style }}
    loading="lazy"
    onError={(e) => {
      e.currentTarget.style.display = "none";
    }}
  />
);

// Flaticon Crown Icon (from Flaticon Uicons Regular Crown: https://www.flaticon.com/search?word=crown&weight=regular&type=uicon)
export const FlaticonCrownIcon = ({ className = "w-3.5 h-3.5 object-contain inline-block shrink-0" }) => (
  <FlaticonCategoryIcon
    src="https://cdn-icons-png.flaticon.com/512/1067/1067357.png"
    alt="Crown"
    className={className}
  />
);

export const FlaticonHomeIcon = ({ className = "w-3.5 h-3.5 object-contain inline-block shrink-0" }) => (
  <FlaticonCategoryIcon
    src="https://cdn-icons-png.flaticon.com/512/1946/1946436.png"
    alt="All Templates"
    className={className}
  />
);

export const FLATICON_URLS = {
  all: "https://cdn-icons-png.flaticon.com/512/1946/1946436.png",
  crown: "https://cdn-icons-png.flaticon.com/512/1067/1067357.png",
  fineDine: "https://cdn-icons-png.flaticon.com/512/931/931949.png",
  northIndian: "https://cdn-icons-png.flaticon.com/512/2515/2515183.png",
  southIndian: "https://cdn-icons-png.flaticon.com/512/5473/5473503.png",
  bakery: "https://cdn-icons-png.flaticon.com/512/3014/3014521.png",
  cafe: "https://cdn-icons-png.flaticon.com/512/924/924514.png",
  electronics: "https://cdn-icons-png.flaticon.com/512/1149/1149168.png",
  fitness: "https://cdn-icons-png.flaticon.com/512/2964/2964514.png",
  general: "https://cdn-icons-png.flaticon.com/512/2942/2942821.png",
};

export const RESTAURANT_CATEGORIES = [
  {
    id: "all",
    label: "All Templates",
    icon: <FlaticonCategoryIcon src={FLATICON_URLS.all} alt="All Templates" />,
    iconUrl: FLATICON_URLS.all
  },
  {
    id: "luxury-bridal",
    label: "Luxury Bridal & Rentals",
    icon: <FlaticonCategoryIcon src={FLATICON_URLS.crown} alt="Crown" />,
    iconUrl: FLATICON_URLS.crown
  },
  {
    id: "fine-dine",
    label: "Fine Dine",
    icon: <FlaticonCategoryIcon src={FLATICON_URLS.fineDine} alt="Fine Dine" />,
    iconUrl: FLATICON_URLS.fineDine
  },
  {
    id: "restaurant",
    label: "Restaurant",
    icon: <FlaticonCategoryIcon src={FLATICON_URLS.northIndian} alt="Restaurant" />,
    iconUrl: FLATICON_URLS.northIndian
  },
  {
    id: "bakery",
    label: "Bakery & Desserts",
    icon: <FlaticonCategoryIcon src={FLATICON_URLS.bakery} alt="Bakery & Desserts" />,
    iconUrl: FLATICON_URLS.bakery
  },
  {
    id: "cafe",
    label: "Cafe & Roastery",
    icon: <FlaticonCategoryIcon src={FLATICON_URLS.cafe} alt="Cafe & Roastery" />,
    iconUrl: FLATICON_URLS.cafe
  },
  {
    id: "electronics",
    label: "Electronics Store",
    icon: <FlaticonCategoryIcon src={FLATICON_URLS.electronics} alt="Electronics" />,
    iconUrl: FLATICON_URLS.electronics
  },
  {
    id: "fitness",
    label: "Gym & Fitness",
    icon: <FlaticonCategoryIcon src={FLATICON_URLS.fitness} alt="Gym & Fitness" />,
    iconUrl: FLATICON_URLS.fitness
  },
  {
    id: "general",
    label: "Corporate & Health",
    icon: <FlaticonCategoryIcon src={FLATICON_URLS.general} alt="Corporate & Health" />,
    iconUrl: FLATICON_URLS.general
  }
];

export const RESTAURANT_TEMPLATES = [
  // ── Flagship Luxury Bridal & Heirloom Rentals ──
  {
    id: "princess-jewelery",
    title: "PRINCESS | Luxury Indian Bridal Jewellery & Heirloom Rentals",
    siteName: "Princess Jewels",
    domain: "princess-jewelery.netlify.app",
    category: "luxury-bridal",
    tag: "Luxury Bridal & Rentals",
    pageTitle: "PRINCESS | Luxury Indian Bridal Jewellery & Heirloom Rentals",
    tagline: "Royal Indian bridal jewellery collections & insured bridal rental sanctuaries",
    heroColor: "#480930",
    heroImage: "https://princess-jewelery.netlify.app/assets/hero-banner-1-festive.jpg",
    desc: "Discover exquisite royal Indian bridal jewellery, heirloom temple harams, kundan chokers, antique jhumkas, and premium bridal rental sets with insured delivery.",
    price: "Royal Luxury & Rentals",
    badge: "👑 Royal Bridal & Rentals",
    accent: "bg-[#480930]",
    navLinks: ["Home", "Shop", "Bridal Sets", "Rentals", "Temple", "Kundan & Polki", "About", "Contact"],
    ctaPrimary: "Explore Heirlooms →",
    ctaSecondary: "Rental Sanctuary",
    themes: [
      { id: "royal-burgundy", name: "Royal Velvet Burgundy", color: "#480930", gold: "#C49A45", badge: "👑 Heritage Classic" },
      { id: "nizam-emerald", name: "Nizam Emerald & Polki", color: "#0A3A2A", gold: "#D4AF37", badge: "🌿 Nizam Treasury" },
      { id: "jaipur-rose", name: "Jaipur Rose & Padparadscha", color: "#701A35", gold: "#DFB15B", badge: "🌸 Jaipur Jadau" },
      { id: "mysore-sapphire", name: "Mysore Royal Sapphire", color: "#0A2540", gold: "#E5C158", badge: "🌌 Mysore Darbar" },
      { id: "temple-gold", name: "Temple Gold & Kumkum", color: "#6B1119", gold: "#D97706", badge: "🛕 Sacred Temple Nakshi" },
      { id: "midnight-obsidian", name: "Midnight Obsidian & Platinum", color: "#0B0F19", gold: "#E2E8F0", badge: "💎 Haute Joaillerie" },
    ],
    defaultTheme: "royal-burgundy"
  },

  // ── 1. North Indian Restaurants ──
  {
    id: "punjab-grill",
    title: "Indian Grill Gourmet",
    siteName: "Indian Grill Gourmet",
    domain: "indiangrillgourmet.in",
    category: "north-indian",
    tag: "North Indian",
    pageTitle: "The Grand Regal Taste of Frontier & Indian Grill",
    tagline: "Gourmet tandoor, royal curries & signature kebabs",
    heroColor: "#111111",
    heroImage: RESTAURANT_TEMPLATE_PHOTOS["punjab-grill"].hero,
    desc: "Royal Indian dining featuring Dal Indian Grill, Murgh Makhani & live charcoal tandoor",
    price: "Fine Dining",
    badge: "👑 Regal Cuisine",
    accent: "bg-amber-600",
    navLinks: ["Home", "Legacy", "Menu", "Outlets", "Gallery", "Reserve"],
    ctaPrimary: "Reserve Table →",
    ctaSecondary: "View Menu"
  },
  {
    id: "saffron",
    title: "Saffron Authentic South Indian & Barbecue",
    siteName: "Saffron Restaurant",
    domain: "saffronrestaurant.co.in",
    category: "south-indian",
    tag: "South Indian Barbecue",
    pageTitle: "Authentic Vegetarian Barbecue & South Indian Cuisine",
    tagline: "Unlimited authentic barbecue & South Indian delicacy since 2001",
    heroColor: "#121212",
    textColor: "#000000",
    siteBgColor: "#121212",
    heroImage: "https://saffronrestaurant.co.in/wp-content/uploads/2023/06/Saffron-website-banner.jpg",
    desc: "Authentic cuisine from south - flagship vegetarian barbecue brand of the Sankalp Group with live table grill.",
    price: "Royal Dining",
    badge: "🔥 Live Table Barbecue",
    accent: "bg-[#bd3336]",
    navLinks: ["About Us", "Locations", "1980", "Our Menu", "Blog", "Gallery", "Contact"],
    ctaPrimary: "Franchise",
    ctaSecondary: "Our Menu"
  },
  {
    id: "daryaganj",
    title: "Daryaganj 1947 Heritage",
    siteName: "Daryaganj",
    domain: "daryaganj.com",
    category: "north-indian",
    tag: "North Indian",
    pageTitle: "Inventors of Butter Chicken & Dal Makhani",
    tagline: "Culinary heritage perfected through 5 generations since 1947",
    heroColor: "#7f1d1d",
    heroImage: RESTAURANT_TEMPLATE_PHOTOS["daryaganj"].hero,
    desc: "The original 1947 Butter Chicken recipe & 24-hour slow simmered Dal Makhani",
    price: "Legendary",
    badge: "🪔 Since 1947",
    accent: "bg-red-700",
    navLinks: ["Home", "The 1947 Story", "Signature Menu", "Outlets", "Order Online"],
    ctaPrimary: "Order The Original →",
    ctaSecondary: "Our Story"
  },
  {
    id: "swagath",
    title: "Swagath Authentic Coastal Seafood & Private Dining",
    siteName: "Swagath Restaurant",
    domain: "swagath.in",
    category: "north-indian",
    tag: "Coastal & North Indian",
    pageTitle: "India's Premier Chain of Private Restaurants",
    tagline: "Authentic coastal Mangalorean seafood, Mughlai & North Indian since 1975",
    heroColor: "#8F2925",
    heroImage: "https://swagath.in/wp-content/uploads/2024/06/banner-03home-img.webp",
    desc: "Experience culinary excellence at Swagath, India's premier chain of private restaurants with Butter Pepper Garlic Crab, fresh coastal catch, and royal tandoor.",
    price: "Premier Luxury",
    badge: "👑 Premier Private Dining",
    accent: "bg-[#8F2925]",
    navLinks: ["The Brand", "Food Menu", "Dining & Events", "Franchise", "Our Approach", "Journal", "Locations"],
    ctaPrimary: "Locate Us →",
    ctaSecondary: "View Menu"
  },

  // ── 2. South Indian Restaurants ──
  {
    id: "geetham-veg",
    title: "Geetham Veg Restaurant",
    siteName: "Geetham Veg",
    domain: "geethamveg.com",
    category: "south-indian",
    tag: "South Indian",
    pageTitle: "Namma Chennai Namma Geetham — 100% Pure Vegetarian",
    tagline: "Authentic South Indian vegetarian delicacies across 17 Chennai locations",
    heroColor: "#1a4722",
    heroImage: RESTAURANT_TEMPLATE_PHOTOS["geetham-veg"].hero,
    desc: "From crispy ghee dosas to degree filter kaapi, celebrate rich heritage in every bite.",
    price: "Pure Veg",
    badge: "🌿 100% Pure Vegetarian · 17 Chennai Locations",
    accent: "bg-[#2d7738]",
    navLinks: ["Home", "About", "Menu", "Specials", "Testimonials", "Locations", "Contact"],
    ctaPrimary: "Order Online →",
    ctaSecondary: "Find Location"
  },
  {
    id: "saravana-bhavan",
    title: "Hotel Saravana Bhavan",
    siteName: "Saravana Bhavan",
    domain: "saravanabhavan.com",
    category: "south-indian",
    tag: "South Indian",
    pageTitle: "World's Favourite South Indian Veg",
    tagline: "Authentic South Indian vegetarian delicacies across 24 countries & 100+ branches",
    heroColor: "#0f3813",
    heroImage: RESTAURANT_TEMPLATE_PHOTOS["saravana-bhavan"].hero,
    desc: "Global benchmark of authentic Tamil vegetarian cuisine with 44+ years of heritage across 24 countries",
    price: "World Icon",
    badge: "🌍 Global Legend",
    accent: "bg-emerald-700",
    navLinks: ["Welcome", "About Us", "Delight Frames", "Become A Partner", "Find Us"],
    ctaPrimary: "Order Online →",
    ctaSecondary: "Find Branch"
  },
  {
    id: "rameshwaram-cafe",
    title: "The Rameshwaram Cafe",
    siteName: "The Rameshwaram Cafe",
    domain: "therameshwaramcafe.org",
    category: "south-indian",
    tag: "South Indian",
    pageTitle: "A taste of south indian soul!",
    tagline: "Tradition on a Plate, Memories in Every Bite",
    heroColor: "#121212",
    heroImage: RESTAURANT_TEMPLATE_PHOTOS["rameshwaram-cafe"].hero,
    heroVideo: RESTAURANT_TEMPLATE_PHOTOS["rameshwaram-cafe"].heroVideo,
    desc: "Bengaluru's celebrated South Indian breakfast sensation with continuous service from 6:30 AM to 1:00 AM. 100% pure desi cow ghee, hot podi thatte idlis & degree filter kaapi.",
    price: "Quick Service",
    badge: "🔥 Pure Desi Ghee",
    accent: "bg-[#D97200]",
    navLinks: ["Home", "Tradition", "Kalam Legacy", "Menu", "Outlets", "Accolades"],
    ctaPrimary: "Order Online →",
    ctaSecondary: "Explore Menu"
  },

  // ── 3. Bakeries & Patisseries ──
  {
    id: "theobroma",
    title: "Theobroma Patisserie & Cafe",
    siteName: "Theobroma",
    domain: "theobroma.in",
    category: "bakery",
    tag: "Bakery & Cafe",
    pageTitle: "Food of the Gods — Iconic Fudge Brownies & Broma Cafe",
    tagline: "Handcrafted Belgian chocolate pastries, cakes, artisan coffees & sourdough",
    heroColor: "#3b0764",
    heroImage: RESTAURANT_TEMPLATE_PHOTOS["theobroma"].hero,
    desc: "Home of India's favorite overload chocolate brownies, cheesecakes, artisanal coffee & Broma Cafe gourmet pastries",
    price: "Artisanal",
    badge: "🍫 Broma Cafe & Patisserie",
    accent: "bg-purple-700",
    navLinks: ["Home", "Brownies", "Cakes", "Savouries", "Stores"],
    ctaPrimary: "Order Brownies →",
    ctaSecondary: "Cafe Menu"
  },
  {
    id: "bakingo",
    title: "Bakingo Cake & Dessert Studio",
    siteName: "Bakingo",
    domain: "bakingo.com",
    category: "bakery",
    tag: "Bakery",
    pageTitle: "Artisanal Celebration Cakes & Gourmet Desserts",
    tagline: "Same-day delivery of handcrafted designer cakes & gourmet jars",
    heroColor: "#831843",
    heroImage: RESTAURANT_TEMPLATE_PHOTOS["bakingo"].hero,
    desc: "Designer birthday cakes, Belgian truffle pastries, fruit gateaux & dessert jars",
    price: "Cakes & Treats",
    badge: "🎂 Custom Cakes",
    accent: "bg-pink-600",
    navLinks: ["Home", "Birthday Cakes", "Pastries", "Jar Cakes", "Custom Order"],
    ctaPrimary: "Customize Cake →",
    ctaSecondary: "View Treats"
  },
  {
    id: "zam-zam-sweets",
    title: "Zam Zam Sweets & Bakery",
    siteName: "Zam Zam Sweets",
    domain: "zamzamsweets.co.in",
    category: "bakery",
    tag: "Bakery",
    pageTitle: "Heritage Royal Sweets, Halwas & Bakes",
    tagline: "Pistachio halwas, crisp baklava, royal pedas & ghee bakes",
    heroColor: "#064e3b",
    heroImage: RESTAURANT_TEMPLATE_PHOTOS["zam-zam-sweets"].hero,
    desc: "Traditional royal sweetmakers offering Turkish baklava, cashew katli & pistachio delicacies",
    price: "Heritage Sweets",
    badge: "🍯 Royal Sweets",
    accent: "bg-emerald-700",
    navLinks: ["Home", "Halwas", "Baklava", "Gift Boxes", "Order"],
    ctaPrimary: "Shop Gift Boxes →",
    ctaSecondary: "Sweet Menu"
  },

  // ── 4. Cafes ──
  {
    id: "big-cup-cafe",
    title: "Big Cup Cafe & Coorg Roasters",
    siteName: "Big Cup Cafe",
    domain: "bigcup.in",
    category: "cafe",
    tag: "Cafe",
    pageTitle: "Single-Origin Estate Roasts from Coorg",
    tagline: "Plantation-to-cup artisanal espresso, cold brews & wood-fired snacks",
    heroColor: "#292524",
    heroImage: RESTAURANT_TEMPLATE_PHOTOS["big-cup-cafe"].hero,
    desc: "Direct-trade plantation coffee from the misty hills of Coorg with cozy mountain aesthetic",
    price: "Estate Coffee",
    badge: "☕ Estate Brew",
    accent: "bg-stone-800",
    navLinks: ["Home", "Coffee Menu", "Estate Story", "Beans & Merch", "Visit"],
    ctaPrimary: "Explore Brews →",
    ctaSecondary: "Buy Beans"
  },
  {
    id: "open-house-cafe",
    title: "Open House Cafe & Lounge",
    siteName: "Open House Cafe",
    domain: "openhousecafe.in",
    category: "cafe",
    tag: "Cafe",
    pageTitle: "Urban Dining, Specialty Coffee & Social Vibe",
    tagline: "Artisanal sourdough pizzas, signature mocktails & live acoustics",
    heroColor: "#1e1b4b",
    heroImage: RESTAURANT_TEMPLATE_PHOTOS["open-house-cafe"].hero,
    desc: "Vibrant high-energy social cafe featuring gourmet burgers, specialty coffee and sunset terrace",
    price: "Social Diner",
    badge: "🍕 Craft Food",
    accent: "bg-indigo-700",
    navLinks: ["Home", "Cafe Menu", "Brunch", "Events", "Reservations"],
    ctaPrimary: "Reserve Table →",
    ctaSecondary: "Brunch Menu"
  },
  {
    id: "cafe-coffee-day",
    title: "Cafe Coffee Day (CCD)",
    siteName: "Cafe Coffee Day",
    domain: "cafecoffeeday.com",
    category: "cafe",
    tag: "Cafe",
    pageTitle: "A Lot Can Happen Over Coffee",
    tagline: "India's favorite youth hangout, signature cappuccinos & frappes",
    heroColor: "#7f1d1d",
    heroImage: RESTAURANT_TEMPLATE_PHOTOS["cafe-coffee-day"].hero,
    desc: "The iconic coffee lounge serving King Cappuccinos, Devils Own, and sizzling brownies",
    price: "Coffee Chain",
    badge: "❤️ Iconic Hangout",
    accent: "bg-red-600",
    navLinks: ["Home", "Beverages", "Quick Bites", "Cafe Finder", "Order"],
    ctaPrimary: "Find a Cafe →",
    ctaSecondary: "CCD Menu"
  },
  {
    id: "bay-leaf-cafe",
    title: "Bay Leaf Botanical Cafe",
    siteName: "Bay Leaf Cafe",
    domain: "bayleafcafe.in",
    category: "cafe",
    tag: "Cafe",
    pageTitle: "Serene Garden Cafe & Farm-Fresh Brews",
    tagline: "Matcha lattes, organic teas, sourdough paninis & lush botanicals",
    heroColor: "#064e3b",
    heroImage: RESTAURANT_TEMPLATE_PHOTOS["bay-leaf-cafe"].hero,
    desc: "Peaceful botanical conservatory cafe with farm-to-table organic brunch and floral teas",
    price: "Botanical Cafe",
    badge: "🍃 Garden Dining",
    accent: "bg-emerald-700",
    navLinks: ["Home", "Brews & Teas", "Garden Kitchen", "Greenhouse", "Contact"],
    ctaPrimary: "View Teas →",
    ctaSecondary: "Book Table"
  },

  // ── 5. Fine Dine ──
  {
    id: "taj-dining",
    title: "Taj Dining & Royal Restaurants",
    siteName: "Taj Hotels Fine Dining",
    domain: "tajhotels.com/restaurants",
    category: "fine-dine",
    tag: "Fine Dine",
    pageTitle: "The Pinnacle of Haute Cuisine & Regal Hospitality",
    tagline: "Varq, Wasabi & Golden Dragon — multi-award winning luxury dining",
    heroColor: "#1e1b4b",
    heroImage: RESTAURANT_TEMPLATE_PHOTOS["taj-dining"].hero,
    desc: "Legendary royal Indian gastronomy, Michelin-starred partnerships & bespoke chef tables",
    price: "Ultra Luxury",
    badge: "👑 Taj Hospitality",
    accent: "bg-amber-700",
    navLinks: ["Home", "Iconic Restaurants", "Master Chefs", "Private Dining", "Concierge"],
    ctaPrimary: "Reserve Dining →",
    ctaSecondary: "View Restaurants"
  },
  {
    id: "alinea",
    title: "Alinea Molecular Gastronomy",
    siteName: "Alinea",
    domain: "alinearestaurant.com",
    category: "fine-dine",
    tag: "Fine Dine",
    pageTitle: "3 Michelin Stars — Avant-Garde Culinary Modernism",
    tagline: "Multi-sensory tasting menu, edible art & table-side theatrical dining",
    heroColor: "#09090b",
    heroImage: RESTAURANT_TEMPLATE_PHOTOS["alinea"].hero,
    desc: "World's celebrated progressive dining experience by Chef Grant Achatz — 3 Michelin stars",
    price: "3 Michelin Stars",
    badge: "⭐ 3 Michelin Stars",
    accent: "bg-zinc-800",
    navLinks: ["Home", "The Experience", "Tasting Gallery", "Wine Pairing", "Bookings"],
    ctaPrimary: "Request Booking →",
    ctaSecondary: "Tasting Menu"
  },
  {
    id: "visesham",
    title: "Visesham Heritage Celebrations",
    siteName: "Visesham",
    domain: "visesham.com",
    category: "fine-dine",
    tag: "Fine Dine",
    pageTitle: "Heritage Grand Banquets & Royal Festive Feasts",
    tagline: "Curated celebration feasts, authentic thalis & heirloom family recipes",
    heroColor: "#701a75",
    heroImage: RESTAURANT_TEMPLATE_PHOTOS["visesham"].hero,
    desc: "Magnificent celebration dining honoring timeless culinary traditions with grand royal service",
    price: "Royal Feasts",
    badge: "🌺 Heritage Banquet",
    accent: "bg-fuchsia-800",
    navLinks: ["Home", "Grand Feasts", "Wedding Menus", "Banquets", "Reserve"],
    ctaPrimary: "Book Feast →",
    ctaSecondary: "Feast Menus"
  },

  {
    id: "cake-studio",
    title: "Sugar & Bloom Cake & Dessert Studio",
    siteName: "Sugar & Bloom",
    domain: "sugarandbloom.in",
    category: "bakery",
    tag: "Bakery",
    pageTitle: "Cakes & Dessert Studio",
    tagline: "Designer cakes, jar desserts & brownies delivered fresh",
    heroColor: "#d8001f",
    heroImage: RESTAURANT_TEMPLATE_PHOTOS["cake-studio"].hero,
    desc: "Online cake store with mega-menu, promo banners, category tiles and a filterable dessert grid",
    price: "Cakes & Desserts",
    badge: "🎂 Cake Studio",
    accent: "bg-red-600",
    navLinks: ["Home", "Cakes", "Desserts", "About Us", "Contact"],
    ctaPrimary: "Order Now →",
    ctaSecondary: "Browse Desserts"
  },

  {
    id: "electro-store",
    title: "Voltix Electronics Store",
    siteName: "voltix",
    domain: "voltix.in",
    category: "electronics",
    tag: "Electronics",
    pageTitle: "Electronics & Appliances Store",
    tagline: "Phones, TVs, laptops and home appliances with No Cost EMI",
    heroColor: "#000000",
    heroImage: RESTAURANT_TEMPLATE_PHOTOS["electro-store"].hero,
    desc: "Dark electronics storefront with menu drawer, animated hero carousel, scrolling product rows, deals countdown and service banners",
    price: "Gadgets & Appliances",
    badge: "🔌 Electronics",
    accent: "bg-emerald-500",
    navLinks: ["Home", "Shop", "Deals", "Contact"],
    ctaPrimary: "Shop Now →",
    ctaSecondary: "View Deals"
  },

  {
    id: "gym-finder",
    title: "FitFinder Gym Directory",
    siteName: "FitFinder",
    domain: "fitfinder.in",
    category: "fitness",
    tag: "Gym Directory",
    pageTitle: "FitFinder - Find Your Ideal Gym",
    tagline: "Compare gyms, read reviews and book a free trial",
    heroColor: "#0a0a0a",
    heroImage: RESTAURANT_TEMPLATE_PHOTOS["gym-finder"].hero,
    desc: "Gym discovery site with search hero, category tiles, top-rated gym listings, how-it-works, member reviews and city links",
    price: "Free to list",
    badge: "📍 Directory",
    accent: "bg-orange-500",
    navLinks: ["Home", "Find a Gym", "Categories", "Cities"],
    ctaPrimary: "Find a Gym →",
    ctaSecondary: "List Your Gym"
  },

  {
    id: "gym-club",
    title: "Ironpeak Fitness Club",
    siteName: "IRONPEAK",
    domain: "ironpeak.fit",
    category: "fitness",
    tag: "Gym & Fitness",
    pageTitle: "Ironpeak Fitness Club",
    tagline: "Open 24/7 with expert coaches and modern equipment",
    heroColor: "#0e0e12",
    heroImage: RESTAURANT_TEMPLATE_PHOTOS["gym-club"].hero,
    desc: "Modern gym site with dark nav and free-trial button, split hero, benefits strip, programs, membership plans and a footer with app download",
    price: "Memberships from ₹1,999",
    badge: "🏋️ Fitness",
    accent: "bg-lime-500",
    navLinks: ["Home", "Training", "Why Join", "Find a Gym"],
    ctaPrimary: "Try Us Free →",
    ctaSecondary: "View Plans"
  },

  {
    id: "mart-electronics",
    title: "Kartly Electronics Marketplace",
    siteName: "kartly",
    domain: "kartly.in",
    category: "electronics",
    tag: "Electronics",
    pageTitle: "Electronics Marketplace",
    tagline: "Phones, laptops, audio and TVs with deals every day",
    heroColor: "#131921",
    heroImage: RESTAURANT_TEMPLATE_PHOTOS["mart-electronics"].hero,
    desc: "Marketplace-style electronics store with navy header, hero carousel, category cards, product rows and a multi-column footer",
    price: "Gadgets & Appliances",
    badge: "🛒 Marketplace",
    accent: "bg-amber-500",
    navLinks: ["Home", "Deals", "Mobiles", "Laptops"],
    ctaPrimary: "Shop Now →",
    ctaSecondary: "Today's Deals"
  },

  {
    id: "sweets-shop",
    title: "Heritage Sweets & Snacks Store",
    siteName: "Heritage Sweets",
    domain: "heritagesweets.in",
    category: "bakery",
    tag: "Bakery",
    pageTitle: "Traditional Sweets & Snacks",
    tagline: "Handcrafted sweets, savoury snacks and gift boxes shipped across India",
    heroColor: "#0b7a4b",
    heroImage: RESTAURANT_TEMPLATE_PHOTOS["sweets-shop"].hero,
    desc: "Online sweets store with banner slider, new arrivals, best sellers, collections and gift-box banners",
    price: "Sweets & Snacks",
    badge: "🍬 Sweets Shop",
    accent: "bg-emerald-700",
    navLinks: ["Home", "Shop All", "Collections", "About Us", "Contact"],
    ctaPrimary: "Shop Now →",
    ctaSecondary: "Gift Boxes"
  }
];

// Pre-configured authentic page block structures for each template
export const RESTAURANT_TEMPLATE_BLOCKS = {
  "punjab-grill": (id) => [
    { id: id + 1, type: "punjab-hero" },
    { id: id + 2, type: "punjab-experience" },
    { id: id + 3, type: "punjab-menu" },
    { id: id + 4, type: "punjab-story" },
    { id: id + 5, type: "punjab-booking" },
    { id: id + 6, type: "punjab-social" }
  ],

  "saffron": (id) => [
    { id: id + 1, type: "saffron-hero" },
    { id: id + 2, type: "saffron-experience" },
    { id: id + 3, type: "saffron-menu" },
    { id: id + 4, type: "saffron-story" },
    { id: id + 5, type: "saffron-booking" },
    { id: id + 6, type: "saffron-social" }
  ],

  "princess-jewelery": (id) => [
    { id: id + 1, type: "princess-hero" },
    { id: id + 2, type: "princess-categories" },
    { id: id + 3, type: "princess-rental" },
    { id: id + 4, type: "princess-legacy" },
    { id: id + 5, type: "princess-reviews" },
    { id: id + 6, type: "princess-booking" },
    { id: id + 7, type: "princess-faq" }
  ],

  "swagath": (id) => [
    { id: id + 1, type: "swagath-hero" },
    { id: id + 2, type: "swagath-menu" },
    { id: id + 3, type: "swagath-story" },
    { id: id + 4, type: "swagath-booking" }
  ],

  "daryaganj": (id) => [
    { id: id + 1, type: "daryaganj-hero" },
    { id: id + 2, type: "daryaganj-story" },
    { id: id + 3, type: "daryaganj-menu" },
    { id: id + 4, type: "daryaganj-booking" }
  ],

  "geetham-veg": (id) => [
    { id: id + 1, type: "geetham-hero" },
    { id: id + 2, type: "geetham-showcase" },
    { id: id + 3, type: "geetham-menu" },
    { id: id + 4, type: "geetham-story" },
    { id: id + 5, type: "geetham-catering" }
  ],

  "saravana-bhavan": (id) => [
    { id: id + 1, type: "sb-showcase" },
    { id: id + 2, type: "sb-menu" },
    { id: id + 3, type: "sb-story" }
  ],

  "rameshwaram-cafe": (id) => [
    { id: id + 1, type: "rameshwaram-hero" },
    { id: id + 2, type: "rameshwaram-menu" },
    { id: id + 3, type: "rameshwaram-story" },
    { id: id + 4, type: "rameshwaram-order-flow" },
    { id: id + 5, type: "rameshwaram-booking" }
  ],

  "theobroma": (id) => [
    { id: id + 1, type: "theobroma-hero" },
    { id: id + 2, type: "theobroma-categories" },
    { id: id + 3, type: "theobroma-specials" },
    { id: id + 4, type: "theobroma-story" },
    { id: id + 5, type: "theobroma-testimonials" }
  ],

  "bakingo": (id) => [
    {
      id: id + 1,
      type: "text",
      content: "Bakingo is an artisanal online bakery and dessert studio committed to turning every celebration into an unforgettable memory. Baked fresh daily with premium gourmet ingredients and delivered to your doorstep within hours."
    },
    {
      id: id + 9,
      type: "bakery-about",
      eyebrow: "Our Story",
      heading: "Cakes Delivered With Care, Not Just Speed",
      founded: "Est. 2015",
      founder: "Founded to fix late, disappointing cake deliveries",
      knownFor: ["Same-day cake delivery", "Custom photo cakes", "Midnight delivery slots"],
      story: "We built our bakery around one promise: a fresh, beautifully finished cake at your door, on time, every time. From birthdays to anniversaries to last-minute celebrations, our bakers and delivery team work through the night so your cake arrives exactly when you need it \u2014 no compromises on taste or timing.",
      milestones: [
        { year: "2015", event: "Started with a simple promise: a fresh cake delivered on time, every time, no exceptions." },
        { year: "2018", event: "Expanded same-day and midnight delivery to dozens of cities, backed by real-time order tracking." },
        { year: "Today", event: "One of the most trusted names for online cake delivery, with over half a million cakes sent." },
      ],
      quote: "\u201cA cake should arrive as fresh as the moment it left our oven.\u201d",
      stats: [{ value: "500K+", label: "Cakes Delivered" }, { value: "100+", label: "Cities Served" }, { value: "Same-Day", label: "Delivery Available" }, { value: "100%", label: "Eggless Options" }],
      pillars: [{ emoji: "\ud83d\ude9a", title: "On-Time, Every Time", desc: "Real-time tracking and same-day delivery slots, so your cake never arrives late." }, { emoji: "\ud83c\udf82", title: "Custom & Photo Cakes", desc: "Tell us the flavour, size and message \u2014 we\u2019ll bring your idea to life." }, { emoji: "\u2728", title: "Freshly Baked to Order", desc: "Every cake is baked after you order, never sitting in a freezer." }],
    },
    {
      id: id + 2,
      type: "menu",
      title: "Signature Celebration Cakes",
      itemLabel: "cake",
      items: [
        { id: id + 20, name: "Belgian Chocolate Truffle (1 Kg)", desc: "Premium 55% dark Belgian chocolate mousse layered between dark cocoa sponge", price: "₹999", weight: "1 kg", serves: "8-10", isVeg: true, eggless: true, tag: "Bestseller", shelfLife: "2 days", ingredients: "Belgian dark chocolate, cocoa sponge, cream, sugar", allergens: "Gluten, dairy", storage: "Keep refrigerated", leadTime: "Same-day delivery if ordered before 5 PM", image: imagesFor("Belgian Chocolate Truffle (1 Kg)")[0], images: imagesFor("Belgian Chocolate Truffle (1 Kg)") },
        { id: id + 21, name: "Rasmalai Fusion Cake", desc: "Cardamom sponge soaked in saffron milk and topped with fresh spongy rasmalai dumplings", price: "₹849", weight: "1 kg", serves: "8-10", isVeg: true, eggless: true, tag: "Fusion", shelfLife: "2 days", ingredients: "Cardamom sponge, saffron milk, rasmalai, cream, pistachio", allergens: "Gluten, dairy, tree nuts", storage: "Keep refrigerated", leadTime: "Same-day delivery if ordered before 5 PM", image: imagesFor("Rasmalai Fusion Cake")[0], images: imagesFor("Rasmalai Fusion Cake") },
        { id: id + 22, name: "Fresh Fruit Gateau", desc: "Light vanilla chiffon layered with seasonal kiwi, strawberries, oranges and whipped cream", price: "₹799", weight: "1 kg", serves: "8-10", isVeg: true, eggless: true, shelfLife: "1 day", ingredients: "Vanilla chiffon, whipped cream, seasonal fruit", allergens: "Gluten, dairy", storage: "Keep refrigerated; consume same day", leadTime: "Same-day delivery if ordered before 5 PM", image: imagesFor("Fresh Fruit Gateau")[0], images: imagesFor("Fresh Fruit Gateau") },
        { id: id + 23, name: "Red Velvet Jar Cake (Pack of 2)", desc: "Portable gourmet indulgence with alternating cream cheese and red velvet layers", price: "₹349", weight: "2 x 200 g", isVeg: true, eggless: true, shelfLife: "3 days", ingredients: "Red velvet sponge, cream cheese frosting", allergens: "Gluten, dairy", storage: "Refrigerate", image: imagesFor("Red Velvet Jar Cake (Pack of 2)")[0], images: imagesFor("Red Velvet Jar Cake (Pack of 2)") },
        { id: id + 24, name: "French Macaron Box (6 Pcs)", desc: "Almond meringue shells filled with chocolate, pistachio, salted caramel and berry ganache", price: "₹450", weight: "6 pcs", isVeg: true, tag: "Gift box", shelfLife: "5 days", ingredients: "Almond flour, sugar, egg whites, ganache fillings", allergens: "Tree nuts, eggs, dairy", storage: "Refrigerate; bring to room temperature 15 min before eating", image: imagesFor("French Macaron Box (6 Pcs)")[0], images: imagesFor("French Macaron Box (6 Pcs)") },
        { id: id + 30, name: "Black Forest Cake (1 Kg)", desc: "Chocolate sponge, whipped cream and cherries", price: "₹749", weight: "1 kg", isVeg: true, serves: "8-10", shelfLife: "2 days", ingredients: "Cocoa sponge, cream, cherries", allergens: "Gluten, dairy", leadTime: "Same-day delivery if ordered before 5 PM", image: imagesFor("Black Forest Cake (1 Kg)")[0], images: imagesFor("Black Forest Cake (1 Kg)") },
        { id: id + 31, name: "Pineapple Cream Cake (500 g)", desc: "Vanilla sponge with pineapple and fresh cream", price: "₹499", weight: "500 g", isVeg: true, serves: "4-6", eggless: true, shelfLife: "1 day", ingredients: "Sponge, cream, pineapple", allergens: "Gluten, dairy", image: imagesFor("Pineapple Cream Cake (500 g)")[0], images: imagesFor("Pineapple Cream Cake (500 g)") },
        { id: id + 32, name: "Mango Delight Cake (1 Kg)", desc: "Alphonso mango cream with soft sponge layers", price: "₹899", weight: "1 kg", isVeg: true, tag: "Seasonal", serves: "8-10", eggless: true, shelfLife: "1 day", ingredients: "Sponge, mango pulp, cream", allergens: "Gluten, dairy", image: imagesFor("Mango Delight Cake (1 Kg)")[0], images: imagesFor("Mango Delight Cake (1 Kg)") },
        { id: id + 33, name: "Chocolate Photo Cake (1 Kg)", desc: "Chocolate cake topped with your printed photo", price: "₹1,199", weight: "1 kg", isVeg: true, tag: "Custom", serves: "8-10", shelfLife: "2 days", ingredients: "Cocoa sponge, ganache, edible print", allergens: "Gluten, eggs, dairy", leadTime: "24 hours notice", image: imagesFor("Chocolate Photo Cake (1 Kg)")[0], images: imagesFor("Chocolate Photo Cake (1 Kg)") },
        { id: id + 34, name: "Cupcake Box (6 pcs)", desc: "Assorted vanilla, chocolate and red velvet cupcakes", price: "₹420", weight: "6 pcs", isVeg: true, shelfLife: "2 days", ingredients: "Flour, butter, sugar, frosting", allergens: "Gluten, eggs, dairy", image: imagesFor("Cupcake Box (6 pcs)")[0], images: imagesFor("Cupcake Box (6 pcs)") },
        { id: id + 35, name: "Butterscotch Crunch Cake (500 g)", desc: "Caramel cream layered with praline crunch", price: "₹575", weight: "500 g", isVeg: true, tag: "Bestseller", serves: "4-6", shelfLife: "2 days", ingredients: "Sponge, butterscotch, cream, praline", allergens: "Gluten, eggs, dairy, tree nuts", image: imagesFor("Butterscotch Crunch Cake (500 g)")[0], images: imagesFor("Butterscotch Crunch Cake (500 g)") },
      ]
    },
    {
      id: id + 5,
      type: "text",
      content: "Ordering info: add cakes to your cart and choose your delivery slot at checkout. Same-day delivery is available for orders placed before 5 PM, and midnight delivery can be booked in advance. Most cakes come eggless on request, and message-on-cake and candle add-ons are available for every order."
    },
    {
      id: id + 3,
      type: "hours",
      title: "Delivery & Kitchen Timings",
      rows: [
        { day: "Standard Same-Day Delivery", time: "9:00 AM – 9:00 PM" },
        { day: "Midnight Surprise Delivery", time: "11:00 PM – 12:00 AM Midnight" },
        { day: "Customer Care Assistance", time: "Available 24/7 via WhatsApp & Phone" }
      ]
    },
    { id: id + 4, type: "gallery", images: RESTAURANT_TEMPLATE_PHOTOS["bakingo"].gallery }
  ],

  "cake-studio": (id) => [
    { id: id + 1, type: "cakestudio-hero" },
    { id: id + 2, type: "cakestudio-categories" },
    { id: id + 3, type: "cakestudio-bestsellers" },
    { id: id + 10, type: "cakestudio-trust" },
    { id: id + 11, type: "cakestudio-promo" },
    { id: id + 12, type: "cakestudio-reels" },
    { id: id + 13, type: "cakestudio-products" },
    {
      id: id + 4,
      type: "bakery-about",
      eyebrow: "Our Story",
      heading: "Baked Fresh, Delivered On Time",
      founded: "Est. 2018",
      founder: "A small studio with big celebrations in mind",
      knownFor: ["Same-day cake delivery", "Custom photo cakes", "Jar desserts"],
      story: "Sugar & Bloom is a cake and dessert studio built around one idea: every celebration deserves a beautiful, fresh cake at the door on time.",
      milestones: [
        { year: "2018", event: "Opened our first kitchen with a handful of signature cakes." },
        { year: "Today", event: "Serving thousands of celebrations every month." },
      ],
      quote: "\u201cA cake should arrive as fresh as the moment it left our oven.\u201d",
      stats: [{ value: "50K+", label: "Cakes Delivered" }, { value: "20+", label: "Cities" }, { value: "Same-Day", label: "Delivery" }],
      pillars: [{ emoji: "\ud83d\ude9a", title: "On-Time Delivery", desc: "Same-day and midnight slots." }, { emoji: "\ud83c\udf82", title: "Custom Cakes", desc: "Flavour, size and message your way." }],
    },
    {
      id: id + 5,
      type: "hours",
      title: "Delivery & Kitchen Timings",
      rows: [
        { day: "Same-Day Delivery", time: "9:00 AM – 9:00 PM" },
        { day: "Midnight Delivery", time: "11:00 PM – 12:00 AM" },
        { day: "Customer Care", time: "24/7 via WhatsApp & Phone" }
      ]
    },
    { id: id + 6, type: "gallery", images: RESTAURANT_TEMPLATE_PHOTOS["cake-studio"].gallery }
  ],

  "electro-store": (id) => [
    { id: id + 1, type: "electro-hero" },
    { id: id + 2, type: "electro-offers" },
    { id: id + 3, type: "electro-deals" },
    { id: id + 4, type: "electro-categories" },
    { id: id + 5, type: "electro-banners" }
  ],

  "gym-finder": (id) => [
    { id: id + 1, type: "finder-hero" },
    { id: id + 2, type: "finder-categories" },
    { id: id + 3, type: "finder-listings" },
    { id: id + 4, type: "finder-how" },
    { id: id + 5, type: "finder-reviews" }
  ],

  "gym-club": (id) => [
    { id: id + 1, type: "gym-hero" },
    { id: id + 2, type: "gym-benefits" },
    { id: id + 3, type: "gym-about" },
    { id: id + 4, type: "gym-programs" },
    { id: id + 5, type: "gym-plans" },
    { id: id + 6, type: "gym-cta" }
  ],

  "mart-electronics": (id) => [
    { id: id + 1, type: "mart-hero" },
    { id: id + 2, type: "mart-cards" },
    { id: id + 3, type: "mart-rows" }
  ],

  "sweets-shop": (id) => [
    { id: id + 1, type: "sweets-hero" },
    { id: id + 2, type: "sweets-products", variant: "new", title: "New Arrivals" },
    { id: id + 3, type: "sweets-collections" },
    { id: id + 4, type: "sweets-products", variant: "best", title: "Our Best Sellers" },
    { id: id + 5, type: "sweets-about" },
    { id: id + 6, type: "sweets-banners" },
    {
      id: id + 7,
      type: "hours",
      title: "Shop & Delivery Timings",
      rows: [
        { day: "Store Hours", time: "9:00 AM – 9:30 PM Daily" },
        { day: "Online Orders", time: "Open 24/7, dispatched next working day" },
        { day: "Customer Care", time: "10:00 AM – 7:00 PM via Phone & WhatsApp" }
      ]
    },
    { id: id + 8, type: "gallery", images: RESTAURANT_TEMPLATE_PHOTOS["sweets-shop"].gallery }
  ],

  "zam-zam-sweets": (id) => [
    { id: id + 1, type: "zamzam-hero" },
    { id: id + 2, type: "zamzam-products", variant: "new", title: "New Arrivals" },
    { id: id + 3, type: "zamzam-collections" },
    { id: id + 4, type: "zamzam-products", variant: "best", title: "Our Best Sellers" },
    { id: id + 5, type: "zamzam-about" },
    { id: id + 6, type: "zamzam-banners" },
    {
      id: id + 7,
      type: "hours",
      title: "Store & Delivery Timings",
      rows: [
        { day: "Store Hours", time: "9:00 AM – 9:30 PM Daily" },
        { day: "Online Orders", time: "Open 24/7, shipping across India" },
        { day: "Free Delivery", time: "On orders ₹500 and above" }
      ]
    },
    { id: id + 8, type: "gallery", images: RESTAURANT_TEMPLATE_PHOTOS["zam-zam-sweets"].gallery }
  ],

  // ── Cafes ──,

  "big-cup-cafe": (id) => [
    { id: id + 1, type: "bigcup-hero" },
    { id: id + 2, type: "bigcup-catalog" },
    { id: id + 3, type: "bigcup-bestsellers" },
    { id: id + 4, type: "bigcup-location" }
  ],

  "open-house-cafe": (id) => [
    { id: id + 1, type: "openhouse-hero" },
    { id: id + 2, type: "openhouse-info" },
    { id: id + 3, type: "openhouse-about" }
  ],

  "cafe-coffee-day": (id) => [
    {
      id: id + 1,
      type: "text",
      content: "Since 1996, Cafe Coffee Day (CCD) has been the heartbeat of youth conversations, first dates, business brainstorming, and creative epiphanies across India. Because a lot can happen over coffee."
    },
    {
      id: id + 2,
      type: "menu",
      title: "CCD Classic Favorites",
      itemLabel: "beverage",
      items: [
        { id: id + 20, name: "King Cappuccino", desc: "Rich double espresso with velvety micro-foam and chocolate dusting in our iconic red mug", price: "₹175" },
        { id: id + 21, name: "The Devil's Own", desc: "Decadent iced cold coffee blended with chocolate fudge, topped with whipped cream and cocoa drizzle", price: "₹245" },
        { id: id + 22, name: "Sizzling Chocolate Brownie", desc: "Warm gooey brownie served on a cast iron sizzler plate with vanilla ice cream and hot chocolate sauce", price: "₹220" },
        { id: id + 23, name: "Garlic Bread Supreme", desc: "Toasted French baguette topped with garlic herb butter, green chilies and melted cheese", price: "₹160" },
        { id: id + 24, name: "Crunchy Veg Frappe Combo", desc: "Crispy vegetable burger served alongside a refreshing chilled classic frappe", price: "₹295" }
      ]
    },
    {
      id: id + 3,
      type: "hours",
      title: "Cafe Timings",
      rows: [
        { day: "Standard Cafe Hours", time: "8:00 AM – 11:00 PM Daily" },
        { day: "Express Highway & Airport Outlets", time: "Open 24/7" },
        { day: "Free High-Speed Wi-Fi", time: "Complimentary for all seated guests" }
      ]
    },
    { id: id + 4, type: "gallery", images: RESTAURANT_TEMPLATE_PHOTOS["cafe-coffee-day"].gallery }
  ],

  "bay-leaf-cafe": (id) => [
    { id: id + 1, type: "bayleaf-hero" },
    { id: id + 2, type: "bayleaf-features" },
    { id: id + 3, type: "bayleaf-outlets" },
    { id: id + 4, type: "bayleaf-products" },
    { id: id + 5, type: "bayleaf-story" },
    { id: id + 6, type: "bayleaf-reservation" }
  ],

  // ── Fine Dine ──,

  "taj-dining": (id) => [
    { id: id + 1, type: "grand-hero" },
    { id: id + 2, type: "grand-offers" },
    { id: id + 3, type: "grand-showcase" },
    { id: id + 4, type: "grand-categories" },
    { id: id + 5, type: "grand-restaurants" },
    { id: id + 6, type: "grand-destinations" },
    { id: id + 7, type: "grand-experiences" },
    { id: id + 8, type: "grand-wellness" }
  ],

  "alinea": (id) => [
    { id: id + 1, type: "atelier-hero" },
    { id: id + 2, type: "atelier-intro" },
    { id: id + 3, type: "atelier-feature" },
    { id: id + 4, type: "atelier-gallery" },
    { id: id + 5, type: "atelier-mailing" }
  ],

  "visesham": (id) => [
    {
      id: id + 1,
      type: "text",
      content: "Visesham was conceived to immortalize the grandeur of traditional Indian celebratory feasts. From royal wedding banquets to milestone family festivities, we bring alive the unmatched hospitality of grand celebratory dining."
    },
    {
      id: id + 2,
      type: "menu",
      title: "Grand Kalyana Virundhu Menu",
      itemLabel: "dish",
      items: [
        { id: id + 20, name: "Visesham Kalyana Virundhu (24 Items)", desc: "Grand banana leaf feast with sweet pachadi, avial, urulai roast, vazhaipoo vadai and payasam", price: "₹750" },
        { id: id + 21, name: "Elaneer Tender Coconut Payasam", desc: "Chilled dessert soup prepared with sweet tender coconut flesh, condensed milk and cardamom", price: "₹220" },
        { id: id + 22, name: "Mutton Chukka Varuval", desc: "Spicy pan-roasted boneless mutton tossed with shallots, crushed pepper, and curry leaves", price: "₹595" },
        { id: id + 23, name: "Malabar Coin Parotta Basket", desc: "Flaky, layered golden wheat parottas served with rich vegetable kurma and salna", price: "₹210" },
        { id: id + 24, name: "Nattu Kozhi Biryani", desc: "Fragrant Seeraga Samba rice cooked with country chicken and traditional village spices", price: "₹525" }
      ]
    },
    {
      id: id + 3,
      type: "hours",
      title: "Feast Timings & Banqueting",
      rows: [
        { day: "Afternoon Feast (Virundhu)", time: "11:30 AM – 4:00 PM Daily" },
        { day: "Night Celebration Dinner", time: "7:00 PM – 11:00 PM Daily" },
        { day: "Banquet Hall & Event Bookings", time: "Bookings Open for 50 to 500 Guests" }
      ]
    },
    { id: id + 4, type: "gallery", images: RESTAURANT_TEMPLATE_PHOTOS["visesham"].gallery }
  ]
};
