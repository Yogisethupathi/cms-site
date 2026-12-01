import { useState, useMemo, useEffect } from "react";
import {
  UtensilsCrossed, Utensils, Coffee, Award, ShieldCheck, Sparkles,
  Heart, Globe, Star, MapPin, Phone, Clock, Search, ChevronRight,
  ExternalLink, Check, Plus, Minus, ShoppingBag, X, Send, Calendar,
  ArrowRight, Flame, ChefHat, Compass, Users, Sparkle, Tag,
  Building2, MessageSquare, Info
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
// DATA: Signature Menu Items with Authentic Assets & Descriptions
// ─────────────────────────────────────────────────────────────────────────────
const SARAVANA_MENU_ITEMS = [
  {
    id: "sb-1",
    name: "14 Mini Ghee Sambar Idli",
    tamilName: "14 நெய் சாம்பார் மினி இட்லி",
    category: "breakfast",
    price: "₹160",
    priceUsd: "$7.50",
    desc: "14 bite-sized button idlis submerged in steaming aromatic lentil sambar, laced with melted desi cow ghee, topped with fresh cilantro.",
    image: "/saravana-podi-idli.webp",
    badge: "World Icon #1",
    isChefSpecial: true,
    tags: ["Pure Cow Ghee", "High Protein", "Breakfast Favorite"],
    spiceLevel: "Medium"
  },
  {
    id: "sb-2",
    name: "Special Ghee Roast Masala Dosa",
    tamilName: "நெய் ரோஸ்ட் மசாலா தோசை",
    category: "dosa",
    price: "₹195",
    priceUsd: "$9.00",
    desc: "Golden crisp crepe roasted on heavy cast iron with pure ghee, rolled with spiced mashed potato bhaji, served with 3 signature coconut chutneys.",
    image: "/saravana-ghee-dosa.webp",
    badge: "Bestseller",
    isChefSpecial: true,
    tags: ["Cast-Iron Roast", "Pure Ghee", "Crispy"],
    spiceLevel: "Medium"
  },
  {
    id: "sb-3",
    name: "Crispy Golden Medhu Vada (2 Pcs)",
    tamilName: "மெது வடை (2 எண்ணிக்கை)",
    category: "breakfast",
    price: "₹110",
    priceUsd: "$5.50",
    desc: "Fluffy urad dal doughnuts studded with black peppercorns, fresh ginger, and green chilies, deep fried to golden perfection.",
    image: "/saravana-medhu-vada.webp",
    badge: "Morning Classic",
    isChefSpecial: false,
    tags: ["Crispy Exterior", "Fluffy Core", "Vegan Friendly"],
    spiceLevel: "Mild"
  },
  {
    id: "sb-4",
    name: "Poori Masala with Potato Sagu",
    tamilName: "பூரி மசாலா உருளைக்கிழங்கு சாகு",
    category: "breakfast",
    price: "₹150",
    priceUsd: "$7.00",
    desc: "Puffed golden whole wheat pooris served with mild spiced onion-potato turmeric sagu, coconut chutney, and tangy pickle.",
    image: "/saravana-poori.webp",
    badge: "Crowd Favorite",
    isChefSpecial: false,
    tags: ["Whole Wheat", "Puffed Fresh", "Traditional"],
    spiceLevel: "Mild"
  },
  {
    id: "sb-5",
    name: "Ghee Ven Pongal with Cashews",
    tamilName: "நெய் வெண் பொங்கல் முந்திரி",
    category: "breakfast",
    price: "₹140",
    priceUsd: "$6.50",
    desc: "Slow-simmered Ponni rice and split moong dal infused with crushed black pepper, cumin, ginger, and generous whole cashews roasted in cow ghee.",
    image: "/saravana-ghee-pongal.webp",
    badge: "Temple Tradition",
    isChefSpecial: true,
    tags: ["Melt In Mouth", "Pure Ghee", "Comfort Food"],
    spiceLevel: "Mild"
  },
  {
    id: "sb-6",
    name: "Rava Onion Masala Dosa",
    tamilName: "ரவா வெங்காய மசாலா தோசை",
    category: "dosa",
    price: "₹210",
    priceUsd: "$9.50",
    desc: "Lace-like crunchy semolina crepe speckled with crushed black pepper, cumin seeds, finely diced onions, and spiced potato filling.",
    image: "https://images.unsplash.com/photo-1668236543090-82eba5ee5976?auto=format&fit=crop&w=800&q=75",
    badge: "Crunchy Special",
    isChefSpecial: false,
    tags: ["Semolina Crepe", "Golden Crisp", "Onion Crunch"],
    spiceLevel: "Medium"
  },
  {
    id: "sb-7",
    name: "Grand Saravanaa Special Meals (Banana Leaf)",
    tamilName: "சரவணா பவன் ஸ்பெஷல் சாப்பாடு",
    category: "meals",
    price: "₹290",
    priceUsd: "$13.00",
    desc: "The complete South Indian vegetarian feast: Fragrant ponni rice, sambar, rasam, Kara kuzhambu, moor kuzhambu, kootu, poriyal, appalam, vadai, curd, pickle, and payasam.",
    image: "https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=800&q=75",
    badge: "Signature Royal Feast",
    isChefSpecial: true,
    tags: ["12 Delicacies", "Unlimited Warmth", "Banana Leaf"],
    spiceLevel: "Medium"
  },
  {
    id: "sb-8",
    name: "Curd Rice with More Milagai & Pomegranate",
    tamilName: "தயிர் சாதம் மோர் மிளகாய்",
    category: "meals",
    price: "₹130",
    priceUsd: "$6.00",
    desc: "Creamy set curd gently folded with soft cooked Ponni rice, tempered with mustard seeds, curry leaves, ginger, sun-dried more milagai, and pomegranate seeds.",
    image: "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=800&q=75",
    badge: "Cooling Classic",
    isChefSpecial: false,
    tags: ["Probiotic", "Comfort Bowl", "Cooling"],
    spiceLevel: "Mild"
  },
  {
    id: "sb-9",
    name: "Crunchy Masala Vada (2 Pcs)",
    tamilName: "மசால் வடை (2 எண்ணிக்கை)",
    category: "snacks",
    price: "₹95",
    priceUsd: "$4.50",
    desc: "Coarsely ground chana dal fritters with crushed fennel seeds, shallots, curry leaves, and dry red chilies. Crispy tea-time perfection.",
    image: "/saravana-masala-vada.webp",
    badge: "Evening Special",
    isChefSpecial: false,
    tags: ["Crisp Texture", "Chana Dal", "Tea Time"],
    spiceLevel: "Medium"
  },
  {
    id: "sb-10",
    name: "Onion Medhu Vada (2 Pcs)",
    tamilName: "வெங்காய மெது வடை",
    category: "snacks",
    price: "₹115",
    priceUsd: "$5.00",
    desc: "Signature lentil doughnuts infused with sweet chopped shallots, green chilies, and crushed cumin, served with freshly ground coconut-mint chutney.",
    image: "/saravana-onion-medhu-vada.webp",
    badge: "Street Delight",
    isChefSpecial: false,
    tags: ["Shallot Infused", "Fresh Ground", "Savory"],
    spiceLevel: "Medium"
  },
  {
    id: "sb-11",
    name: "Special Punjabi Samosa (2 Pcs)",
    tamilName: "ஸ்பெஷல் சமோசா (2 எண்ணிக்கை)",
    category: "snacks",
    price: "₹110",
    priceUsd: "$5.00",
    desc: "Golden-fried flaky pastry filled with cumin-tempered potatoes, green peas, and fragrant garam masala, served with sweet tamarind and spicy mint chutneys.",
    image: "/saravana-samosa.webp",
    badge: "Chaat Favorite",
    isChefSpecial: false,
    tags: ["Crispy Pastry", "Spiced Potato", "Double Chutney"],
    spiceLevel: "Medium"
  },
  {
    id: "sb-12",
    name: "Mysore Bonda (4 Pcs)",
    tamilName: "மைசூர் போண்டா (4 எண்ணிக்கை)",
    category: "snacks",
    price: "₹120",
    priceUsd: "$5.50",
    desc: "Golden crispy exterior with a cloud-like spongy interior, tempered with crushed peppercorns and coconut slivers. Served with hot ginger chutney.",
    image: "/saravana-mysore-bonda.webp",
    badge: "Tea Companion",
    isChefSpecial: false,
    tags: ["Spongy Delight", "Coconut Slivers", "Pepper Fragrance"],
    spiceLevel: "Mild"
  },
  {
    id: "sb-13",
    name: "Mumbai Crispy Pani Puri (8 Pcs)",
    tamilName: "பானி பூரி (8 எண்ணிக்கை)",
    category: "snacks",
    price: "₹130",
    priceUsd: "$6.00",
    desc: "Crispy puffed puris stuffed with spiced potato and sprouted moong, served with chilled mint-coriander herbal pani and sweet tamarind dates chutney.",
    image: "/saravana-pani-puri.webp",
    badge: "Chaat Icon",
    isChefSpecial: false,
    tags: ["Tangy & Spicy", "Herbal Mint", "Fresh Puris"],
    spiceLevel: "Spicy"
  },
  {
    id: "sb-14",
    name: "Heirloom Ghee Mysore Pak",
    tamilName: "பாரம்பரிய நெய் மைசூர் பாக்",
    category: "sweets",
    price: "₹140",
    priceUsd: "$6.50",
    desc: "The pinnacle of South Indian sweet mastery. Melt-in-mouth confection made from roasted gram flour, pure sugar syrup, and warm golden cow ghee.",
    image: "https://images.unsplash.com/photo-1630383249896-424e482df921?auto=format&fit=crop&w=800&q=75",
    badge: "Heritage Sweet",
    isChefSpecial: true,
    tags: ["Melt In Mouth", "Pure Desi Ghee", "Heirloom 1981"],
    spiceLevel: "Sweet"
  },
  {
    id: "sb-15",
    name: "Special Madras Degree Filter Kaapi",
    tamilName: "ஸ்பெஷல் மதராஸ் பில்டர் காபி",
    category: "sweets",
    price: "₹75",
    priceUsd: "$3.50",
    desc: "Brewed fresh in brass drip filters from premium dark roasted plantation beans and roasted chicory. Frothed meter-high and served in a traditional brass dabarah and tumbler.",
    image: "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=800&q=75",
    badge: "Legendary Brew",
    isChefSpecial: true,
    tags: ["Brass Dabarah", "Meter-High Foam", "Chicory Blend"],
    spiceLevel: "Aromatic"
  }
];

// ─────────────────────────────────────────────────────────────────────────────
// DATA: Worldwide Outlets across 24 Countries
// ─────────────────────────────────────────────────────────────────────────────
const SARAVANA_OUTLETS = [
  {
    id: "uae-karama",
    city: "Dubai",
    country: "United Arab Emirates",
    region: "middle-east",
    name: "Al Karama Branch",
    address: "Opposite Karama Post Office, Al Attar Shopping Centre, Dubai",
    hours: "7:00 AM – 11:30 PM Daily",
    phone: "+971 4 334 8240",
    features: ["Dine-In", "Express Takeaway", "Home Delivery", "Breakfast Feast"],
    badge: "Flagship UAE"
  },
  {
    id: "uae-deira",
    city: "Dubai",
    country: "United Arab Emirates",
    region: "middle-east",
    name: "Deira Al Rigga Branch",
    address: "Opp. Al Ghurair Centre, Al Rigga Road, Deira, Dubai",
    hours: "7:00 AM – 12:00 Midnight",
    phone: "+971 4 228 8556",
    features: ["Family Seating", "Buffet Breakfast", "Free Valet"],
    badge: "Popular"
  },
  {
    id: "uae-abudhabi",
    city: "Abu Dhabi",
    country: "United Arab Emirates",
    region: "middle-east",
    name: "Madinat Zayed Branch",
    address: "Zayed The First Street, Electra Area, Abu Dhabi",
    hours: "7:00 AM – 11:00 PM Daily",
    phone: "+971 2 677 7855",
    features: ["Private Dining", "Outdoor Seating", "Takeaway"],
    badge: "Capital Flagship"
  },
  {
    id: "uk-wembley",
    city: "London",
    country: "United Kingdom",
    region: "europe",
    name: "Wembley High Road",
    address: "22-24 High Road, Wembley, London HA9 7TG",
    hours: "10:00 AM – 10:30 PM Daily",
    phone: "+44 20 8903 0077",
    features: ["Dine-In", "Banqueting Hall", "Weekend Breakfast"],
    badge: "UK Flagship"
  },
  {
    id: "uk-eastham",
    city: "London",
    country: "United Kingdom",
    region: "europe",
    name: "East Ham Branch",
    address: "300 High Street North, Manor Park, London E12 6SA",
    hours: "10:30 AM – 10:30 PM Daily",
    phone: "+44 20 8552 8757",
    features: ["Tiffin Counter", "Delivery via Deliveroo", "Family Hall"],
    badge: "Popular"
  },
  {
    id: "uk-leicester",
    city: "London",
    country: "United Kingdom",
    region: "europe",
    name: "Leicester Square / West End",
    address: "17 Charing Cross Road, Central London WC2H 0EP",
    hours: "11:00 AM – 11:00 PM Daily",
    phone: "+44 20 7930 7173",
    features: ["West End Location", "Tourist Hub", "Quick Service"],
    badge: "Central London"
  },
  {
    id: "fr-paris",
    city: "Paris",
    country: "France",
    region: "europe",
    name: "Gare du Nord Branch",
    address: "170 Rue du Faubourg Saint-Denis, 75010 Paris",
    hours: "10:30 AM – 11:00 PM Daily",
    phone: "+33 1 40 05 01 01",
    features: ["Métro Gare du Nord", "French & English Service", "Takeaway"],
    badge: "Iconic Paris"
  },
  {
    id: "de-frankfurt",
    city: "Frankfurt",
    country: "Germany",
    region: "europe",
    name: "Kaiserstraße Branch",
    address: "Kaiserstraße 68, 60329 Frankfurt am Main",
    hours: "11:30 AM – 10:30 PM Daily",
    phone: "+49 69 2695 8690",
    features: ["Central Station Proximity", "German Service", "Catering"],
    badge: "Germany Flagship"
  },
  {
    id: "us-manhattan",
    city: "New York",
    country: "United States",
    region: "north-america",
    name: "Manhattan Curry Hill",
    address: "81 Lexington Avenue (at 26th St), New York, NY 10016",
    hours: "11:00 AM – 10:00 PM Daily",
    phone: "+1 212-684-7755",
    features: ["Dine-In", "Catering", "UberEats Delivery"],
    badge: "NYC Legend"
  },
  {
    id: "us-sunnyvale",
    city: "San Jose / Silicon Valley",
    country: "United States",
    region: "north-america",
    name: "Sunnyvale Silicon Valley",
    address: "1305 S Mary Ave, Sunnyvale, CA 94087",
    hours: "11:00 AM – 10:00 PM Daily",
    phone: "+1 408-245-5555",
    features: ["Tech Hub Favorite", "Weekend Dosa Buffet", "Patio Seating"],
    badge: "California Icon"
  },
  {
    id: "ca-toronto",
    city: "Toronto",
    country: "Canada",
    region: "north-america",
    name: "Scarborough Flagship",
    address: "8888 Sheppard Ave E, Scarborough, ON M1B 5V7",
    hours: "11:00 AM – 10:00 PM Daily",
    phone: "+1 416-293-7755",
    features: ["Huge Dining Hall", "Ample Free Parking", "Party Bookings"],
    badge: "Canada Flagship"
  },
  {
    id: "ca-mississauga",
    city: "Mississauga",
    country: "Canada",
    region: "north-america",
    name: "Hurontario Branch",
    address: "4559 Hurontario St, Mississauga, ON L4Z 3X3",
    hours: "11:00 AM – 10:00 PM Daily",
    phone: "+1 905-290-0769",
    features: ["Full Thali Service", "Curbside Pickup", "Family Rooms"],
    badge: "Greater Toronto"
  },
  {
    id: "sg-serangoon",
    city: "Singapore",
    country: "Singapore",
    region: "asia-pacific",
    name: "Little India / Syed Alwi",
    address: "84 Syed Alwi Road, Little India, Singapore 207663",
    hours: "24 Hours Continuous Service",
    phone: "+65 6297 0770",
    features: ["24-Hour Service", "Mustafa Centre Adjacent", "Air-Conditioned"],
    badge: "24/7 Global Icon"
  },
  {
    id: "my-kl",
    city: "Kuala Lumpur",
    country: "Malaysia",
    region: "asia-pacific",
    name: "Brickfields Little India",
    address: "52 Jalan Thambipillay, Brickfields, 50470 Kuala Lumpur",
    hours: "8:00 AM – 11:00 PM Daily",
    phone: "+60 3-2272 5833",
    features: ["KL Sentral Proximity", "Traditional Thali", "Live Dosas"],
    badge: "Malaysia Flagship"
  },
  {
    id: "au-sydney",
    city: "Sydney",
    country: "Australia",
    region: "asia-pacific",
    name: "Parramatta CBD",
    address: "99 George Street, Parramatta NSW 2150",
    hours: "11:00 AM – 10:00 PM Daily",
    phone: "+61 2 9635 0044",
    features: ["Sydney Metro Access", "Catering Services", "Weekend Specials"],
    badge: "Australia Flagship"
  },
  {
    id: "in-kknagar",
    city: "Chennai",
    country: "India",
    region: "india",
    name: "KK Nagar Original Flagship",
    address: "19, 10th Avenue, Ashok Nagar / KK Nagar, Chennai 600078",
    hours: "6:00 AM – 11:00 PM Daily",
    phone: "+91 44 2834 4444",
    features: ["The Birthplace 1981", "AC Dining Hall", "Sweet Stall"],
    badge: "The Mother Branch (1981)"
  },
  {
    id: "in-mylapore",
    city: "Chennai",
    country: "India",
    region: "india",
    name: "Mylapore Kapaleeshwarar",
    address: "4, North Mada Street, Mylapore, Chennai 600004",
    hours: "6:00 AM – 10:30 PM Daily",
    phone: "+91 44 2464 2222",
    features: ["Near Ancient Temple", "Traditional Filter Kaapi", "Tiffin Bar"],
    badge: "Heritage Temple View"
  },
  {
    id: "in-tnagar",
    city: "Chennai",
    country: "India",
    region: "india",
    name: "T. Nagar Usman Road",
    address: "70, Usman Road, Panagal Park, T. Nagar, Chennai 600017",
    hours: "6:30 AM – 11:00 PM Daily",
    phone: "+91 44 2434 5555",
    features: ["Shopping Hub Landmark", "Multi-Floor Dining", "Quick Token Bar"],
    badge: "Evergreen Landmark"
  }
];

// ─────────────────────────────────────────────────────────────────────────────
// 1. SHOWCASE BLOCK: Why People Love Us & 4 Core Pillars
// ─────────────────────────────────────────────────────────────────────────────
export function SaravanaBhavanShowcaseBlock({ block = {}, onUpdate, previewMode }) {
  const [selectedId, setSelectedId] = useState(null);
  const [activePillar, setActivePillar] = useState(0);

  const updateField = (field, value) => {
    if (!onUpdate) return;
    if (typeof onUpdate === "function") {
      onUpdate((prev) => ({ ...(prev || block), [field]: value }));
    }
  };

  const PILLARS = [
    {
      id: "authenticity",
      title: "Pure South Indian Heritage",
      subtitle: "Uncompromising Brahmin Canon",
      desc: "Authentic heirloom recipes passed through generations. We slow-roast whole whole spices, stone-grind them fresh daily, and cook on traditional heavy cast-iron tawas for that irreplaceable golden crust.",
      icon: ChefHat,
      color: "from-emerald-700 to-green-900",
      bulletPoints: [
        "Stone-ground dry spices & heeng rasams",
        "Cast-iron tawas seasoned over decades",
        "Authentic Tamil Nadu & Madurai recipes"
      ]
    },
    {
      id: "purity",
      title: "Purity of Ingredients",
      subtitle: "Zero Artificial Additives",
      desc: "Every single dish is prepared using 100% pure desi cow ghee, cold-pressed sesame gingelly oil, and farm-fresh organic vegetables. Our coconut chutneys are ground fresh every 3 hours without preservatives.",
      icon: ShieldCheck,
      color: "from-amber-600 to-yellow-700",
      bulletPoints: [
        "100% Pure Desi Cow Ghee in all roasts",
        "Fresh coconut chutneys ground 3x daily",
        "Zero artificial colors, MSG, or preservatives"
      ]
    },
    {
      id: "global",
      title: "The Global Vegetarian Icon",
      subtitle: "24 Countries · 5 Continents",
      desc: "From Chennai to Paris, London, New York, Singapore, Dubai, and Sydney, Saravanaa Bhavan is the comforting taste of home for millions of global food lovers and the Indian diaspora.",
      icon: Globe,
      color: "from-emerald-800 to-teal-900",
      bulletPoints: [
        "Over 100+ premier global branches",
        "Identical taste whether in London or Chennai",
        "Loved by 100,000+ satisfied guests every day"
      ]
    },
    {
      id: "hospitality",
      title: "Atithi Devo Bhava",
      subtitle: "Hospitality From The Heart",
      desc: "Rooted in the timeless Vedic principle where the guest is revered as God. Our staff welcomes you with humble folded hands, serving steaming hot meals with warmth, generosity, and smiles.",
      icon: Heart,
      color: "from-red-700 to-rose-900",
      bulletPoints: [
        "Warm, attentive & humble Tamil hospitality",
        "Traditional banana leaf dining experience",
        "Family-friendly welcoming environment"
      ]
    }
  ];

  return (
    <section className="py-16 px-4 sm:px-8 bg-[#0a230e] text-white border-b border-emerald-800/40 relative overflow-hidden">
      {/* Decorative background vectors / glow */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-6xl mx-auto relative z-10">
        {/* Header Badge */}
        <div className="text-center mb-12 flex flex-col items-center">
          <div className="mb-4 flex justify-center">
            <ToolkitText
              id="sb-show-badge"
              label="Badge"
              value={block.badgeText ?? "Why People Love Us · 44+ Years of Legend"}
              onChange={(v) => updateField("badgeText", v)}
              align={block.badgeAlign || "center"}
              onAlignChange={(a) => updateField("badgeAlign", a)}
              color={block.badgeColor || "#6ee7b7"}
              onColorChange={(c) => updateField("badgeColor", c)}
              scale={block.badgeScale || 1}
              onScaleChange={(s) => updateField("badgeScale", s)}
              position={block.badgePos || null}
              onPositionChange={(p) => updateField("badgePos", p)}
              isSelected={!previewMode && selectedId === "sb-show-badge"}
              onSelect={setSelectedId}
              previewMode={previewMode}
              singleLine
              tag="span"
              className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 text-xs font-bold uppercase tracking-widest shadow-sm"
            />
          </div>

          <div className="mb-4 w-full flex justify-center">
            <ToolkitText
              id="sb-show-title"
              label="Title"
              value={block.title ?? "Crafting Smiles With Every Authentic Bite"}
              onChange={(v) => updateField("title", v)}
              align={block.titleAlign || "center"}
              onAlignChange={(a) => updateField("titleAlign", a)}
              color={block.titleColor || "#ffffff"}
              onColorChange={(c) => updateField("titleColor", c)}
              scale={block.titleScale || 1}
              onScaleChange={(s) => updateField("titleScale", s)}
              position={block.titlePos || null}
              onPositionChange={(p) => updateField("titlePos", p)}
              isSelected={!previewMode && selectedId === "sb-show-title"}
              onSelect={setSelectedId}
              previewMode={previewMode}
              singleLine
              tag="h2"
              className="text-3xl sm:text-4xl md:text-5xl font-black text-white tracking-tight font-serif"
            />
          </div>

          <div className="w-full flex justify-center">
            <ToolkitText
              id="sb-show-desc"
              label="Description"
              value={block.description ?? "From our founding in 1981 in Chennai, Hotel Saravana Bhavan has stood as the undisputed global benchmark for pure, unadulterated South Indian vegetarian culinary excellence."}
              onChange={(v) => updateField("description", v)}
              align={block.descriptionAlign || "center"}
              onAlignChange={(a) => updateField("descriptionAlign", a)}
              color={block.descriptionColor || "#d1fae5"}
              onColorChange={(c) => updateField("descriptionColor", c)}
              scale={block.descriptionScale || 1}
              onScaleChange={(s) => updateField("descriptionScale", s)}
              position={block.descriptionPos || null}
              onPositionChange={(p) => updateField("descriptionPos", p)}
              isSelected={!previewMode && selectedId === "sb-show-desc"}
              onSelect={setSelectedId}
              previewMode={previewMode}
              singleLine={false}
              tag="p"
              className="max-w-2xl mx-auto text-emerald-100/80 text-sm sm:text-base leading-relaxed"
            />
          </div>
        </div>

        {/* 4 Pillars Interactive Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-12">
          {PILLARS.map((p, idx) => {
            const Icon = p.icon;
            const isSelected = activePillar === idx;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => setActivePillar(idx)}
                className={`p-6 rounded-2xl text-left transition-all duration-300 flex flex-col justify-between border cursor-pointer ${
                  isSelected
                    ? "bg-gradient-to-b from-emerald-800/80 to-emerald-950 border-amber-400 shadow-xl shadow-emerald-950/80 scale-[1.02]"
                    : "bg-white/[0.04] border-emerald-800/30 hover:bg-white/[0.08] hover:border-emerald-600/50"
                }`}
              >
                <div>
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-4 transition-colors ${
                    isSelected ? "bg-amber-400 text-emerald-950" : "bg-emerald-900/60 text-emerald-300"
                  }`}>
                    <Icon className="w-6 h-6" />
                  </div>
                  <div className="text-[11px] font-bold uppercase tracking-wider text-amber-400/90 mb-1">
                    {p.subtitle}
                  </div>
                  <h3 className="text-lg font-bold text-white mb-2 leading-snug">
                    {p.title}
                  </h3>
                  <p className="text-xs text-emerald-100/70 line-clamp-3 leading-relaxed">
                    {p.desc}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between text-xs font-semibold text-emerald-300">
                  <span>Explore Pillar</span>
                  <ChevronRight className={`w-4 h-4 transition-transform ${isSelected ? "translate-x-1 text-amber-400" : ""}`} />
                </div>
              </button>
            );
          })}
        </div>

        {/* Selected Pillar Detailed Showcase Box */}
        <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-br from-emerald-900/60 via-[#0e3315] to-[#0a230e] border border-amber-500/30 shadow-2xl backdrop-blur-md mb-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-400/20 text-amber-300 text-xs font-bold">
                <Check className="w-3.5 h-3.5" /> Pillar {activePillar + 1} Highlight
              </div>
              <ToolkitText
                id="sb-show-pil-title"
                label="Pillar Title"
                value={block[`pillar_${activePillar}_title`] ?? PILLARS[activePillar].title}
                onChange={(v) => updateField(`pillar_${activePillar}_title`, v)}
                align={block[`pillar_${activePillar}_title_align`] || "left"}
                onAlignChange={(a) => updateField(`pillar_${activePillar}_title_align`, a)}
                color={block[`pillar_${activePillar}_title_color`] || "#ffffff"}
                onColorChange={(c) => updateField(`pillar_${activePillar}_title_color`, c)}
                scale={block[`pillar_${activePillar}_title_scale`] || 1}
                onScaleChange={(s) => updateField(`pillar_${activePillar}_title_scale`, s)}
                position={block[`pillar_${activePillar}_title_pos`] || null}
                onPositionChange={(p) => updateField(`pillar_${activePillar}_title_pos`, p)}
                isSelected={!previewMode && selectedId === "sb-show-pil-title"}
                onSelect={setSelectedId}
                previewMode={previewMode}
                singleLine
                tag="h3"
                className="text-2xl sm:text-3xl font-black text-white font-serif"
              />
              <ToolkitText
                id="sb-show-pil-desc"
                label="Pillar Description"
                value={block[`pillar_${activePillar}_desc`] ?? PILLARS[activePillar].desc}
                onChange={(v) => updateField(`pillar_${activePillar}_desc`, v)}
                align={block[`pillar_${activePillar}_desc_align`] || "left"}
                onAlignChange={(a) => updateField(`pillar_${activePillar}_desc_align`, a)}
                color={block[`pillar_${activePillar}_desc_color`] || "#d1fae5"}
                onColorChange={(c) => updateField(`pillar_${activePillar}_desc_color`, c)}
                scale={block[`pillar_${activePillar}_desc_scale`] || 1}
                onScaleChange={(s) => updateField(`pillar_${activePillar}_desc_scale`, s)}
                position={block[`pillar_${activePillar}_desc_pos`] || null}
                onPositionChange={(p) => updateField(`pillar_${activePillar}_desc_pos`, p)}
                isSelected={!previewMode && selectedId === "sb-show-pil-desc"}
                onSelect={setSelectedId}
                previewMode={previewMode}
                singleLine={false}
                tag="p"
                className="text-emerald-100/90 text-sm sm:text-base leading-relaxed"
              />

              <div className="space-y-2 pt-2">
                {PILLARS[activePillar].bulletPoints.map((pt, i) => (
                  <div key={i} className="flex items-center gap-3 text-xs sm:text-sm text-emerald-200">
                    <div className="w-5 h-5 rounded-full bg-emerald-500/20 text-amber-400 flex items-center justify-center shrink-0 border border-emerald-400/30">
                      ✓
                    </div>
                    <span>{pt}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-5 relative">
              <div className="aspect-[4/3] rounded-2xl overflow-hidden border-2 border-amber-400/40 shadow-2xl relative group" style={{ aspectRatio: "4 / 3" }}>
                <ToolkitImage
                  src={
                    block[`pillar_${activePillar}_img`] ||
                    (activePillar === 0
                      ? "/saravana-ghee-dosa.webp"
                      : activePillar === 1
                      ? "/saravana-podi-idli.webp"
                      : activePillar === 2
                      ? "/saravana-banner-1.webp"
                      : "/saravana-since1981.webp")
                  }
                  alt={block[`pillar_${activePillar}_title`] ?? PILLARS[activePillar].title}
                  label="Pillar Showcase Photo"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  wrapperClassName="w-full h-full"
                  previewMode={previewMode}
                  onImageChange={(newImg) => updateField(`pillar_${activePillar}_img`, newImg)}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent flex items-end p-4">
                  <span className="text-xs font-bold text-amber-300 bg-black/60 px-3 py-1 rounded-full backdrop-blur-xs">
                    Authentic Saravanaa Bhavan Tradition
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 4 Stat Badges Bar */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
          {[
            { id: "stat0", val: "1981", lbl: "Founded in Chennai", sub: "44+ Glorious Years" },
            { id: "stat1", val: "24+", lbl: "Countries Worldwide", sub: "Across 5 Continents" },
            { id: "stat2", val: "100+", lbl: "Global Outlets", sub: "Serving Authenticity Daily" },
            { id: "stat3", val: "100%", lbl: "Pure Vegetarian", sub: "Pure Desi Cow Ghee" },
          ].map((st, idx) => {
            const sVal = block[`${st.id}_val`] ?? st.val;
            const sLbl = block[`${st.id}_lbl`] ?? st.lbl;
            const sSub = block[`${st.id}_sub`] ?? st.sub;

            return (
              <div key={idx} className="p-4 sm:p-5 rounded-2xl bg-white/[0.03] border border-emerald-800/40">
                <ToolkitText
                  id={`sb-show-${st.id}-val`}
                  label="Stat Value"
                  value={sVal}
                  onChange={(v) => updateField(`${st.id}_val`, v)}
                  align={block[`${st.id}_val_align`] || "center"}
                  onAlignChange={(a) => updateField(`${st.id}_val_align`, a)}
                  color={block[`${st.id}_val_color`] || "#fbbf24"}
                  onColorChange={(c) => updateField(`${st.id}_val_color`, c)}
                  scale={block[`${st.id}_val_scale`] || 1}
                  onScaleChange={(s) => updateField(`${st.id}_val_scale`, s)}
                  position={block[`${st.id}_val_pos`] || null}
                  onPositionChange={(p) => updateField(`${st.id}_val_pos`, p)}
                  isSelected={!previewMode && selectedId === `sb-show-${st.id}-val`}
                  onSelect={setSelectedId}
                  previewMode={previewMode}
                  singleLine
                  tag="div"
                  className="text-2xl sm:text-3xl font-black text-amber-400"
                />
                <ToolkitText
                  id={`sb-show-${st.id}-lbl`}
                  label="Stat Label"
                  value={sLbl}
                  onChange={(v) => updateField(`${st.id}_lbl`, v)}
                  align={block[`${st.id}_lbl_align`] || "center"}
                  onAlignChange={(a) => updateField(`${st.id}_lbl_align`, a)}
                  color={block[`${st.id}_lbl_color`] || "#a7f3d0"}
                  onColorChange={(c) => updateField(`${st.id}_lbl_color`, c)}
                  scale={block[`${st.id}_lbl_scale`] || 1}
                  onScaleChange={(s) => updateField(`${st.id}_lbl_scale`, s)}
                  position={block[`${st.id}_lbl_pos`] || null}
                  onPositionChange={(p) => updateField(`${st.id}_lbl_pos`, p)}
                  isSelected={!previewMode && selectedId === `sb-show-${st.id}-lbl`}
                  onSelect={setSelectedId}
                  previewMode={previewMode}
                  singleLine
                  tag="div"
                  className="text-xs font-semibold text-emerald-200/90 mt-1"
                />
                <ToolkitText
                  id={`sb-show-${st.id}-sub`}
                  label="Stat Subtitle"
                  value={sSub}
                  onChange={(v) => updateField(`${st.id}_sub`, v)}
                  align={block[`${st.id}_sub_align`] || "center"}
                  onAlignChange={(a) => updateField(`${st.id}_sub_align`, a)}
                  color={block[`${st.id}_sub_color`] || "#34d399"}
                  onColorChange={(c) => updateField(`${st.id}_sub_color`, c)}
                  scale={block[`${st.id}_sub_scale`] || 1}
                  onScaleChange={(s) => updateField(`${st.id}_sub_scale`, s)}
                  position={block[`${st.id}_sub_pos`] || null}
                  onPositionChange={(p) => updateField(`${st.id}_sub_pos`, p)}
                  isSelected={!previewMode && selectedId === `sb-show-${st.id}-sub`}
                  onSelect={setSelectedId}
                  previewMode={previewMode}
                  singleLine
                  tag="div"
                  className="text-[10px] text-emerald-400/70"
                />
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// 2. MENU BLOCK: Chef's Signature Dishes & Interactive Food Menu
// ─────────────────────────────────────────────────────────────────────────────
export function SaravanaBhavanMenuBoardBlock({ block = {}, onUpdate, previewMode, siteId }) {
  const effectiveSiteId = siteId || "saravana-bhavan";
  const [selectedId, setSelectedId] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [activeDishModal, setActiveDishModal] = useState(null);
  const [cartItems, setCartItems] = useState(() => getCartItems(effectiveSiteId));
  const [toastNotice, setToastNotice] = useState(null);

  const updateField = (field, value) => {
    if (!onUpdate) return;
    if (typeof onUpdate === "function") {
      onUpdate((prev) => ({ ...(prev || block), [field]: value }));
    }
  };

  useEffect(() => {
    setCartItems(getCartItems(effectiveSiteId));
    const unsubscribe = subscribeCart(effectiveSiteId, (newItems) => {
      setCartItems(newItems);
    });
    return unsubscribe;
  }, [effectiveSiteId]);

  const CATEGORIES = [
    { id: "all", label: "All Delights" },
    { id: "breakfast", label: "Breakfast & Tiffin" },
    { id: "dosa", label: "Dosa Corner" },
    { id: "meals", label: "Traditional Meals" },
    { id: "snacks", label: "Evening Snacks" },
    { id: "sweets", label: "Sweets & Kaapi" }
  ];

  const allDishes = block.items || SARAVANA_MENU_ITEMS;

  const updateDishField = (dishId, field, val) => {
    const cur = block.items || SARAVANA_MENU_ITEMS;
    const next = cur.map((d) => (d.id === dishId ? { ...d, [field]: val } : d));
    updateField("items", next);
  };

  const removeDish = (dishId) => {
    const cur = block.items || SARAVANA_MENU_ITEMS;
    const next = cur.filter((d) => d.id !== dishId);
    updateField("items", next);
  };

  const addDish = () => {
    const cur = block.items || SARAVANA_MENU_ITEMS;
    const newId = `sb-${Date.now()}`;
    const newDish = {
      id: newId,
      name: "Special South Indian Ghee Delicacy",
      tamilName: "சுவையான நெய் பலகாரம்",
      category: selectedCategory === "all" ? "dosa" : selectedCategory,
      price: "₹180",
      priceUsd: "$8.00",
      desc: "Freshly roasted with aromatic cow ghee, served hot with freshly ground chutneys and sambar.",
      image: "https://images.unsplash.com/photo-1668236543090-82eba5ee5976?auto=format&fit=crop&w=600&q=80",
      badge: "Chef Special",
      isChefSpecial: true,
      tags: ["Pure Cow Ghee", "Freshly Cooked"],
      spiceLevel: "Medium"
    };
    updateField("items", [...cur, newDish]);
  };

  const filteredDishes = useMemo(() => {
    return allDishes.filter((item) => {
      const matchCat = selectedCategory === "all" || item.category === selectedCategory;
      const matchSearch =
        !searchQuery ||
        item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.desc.toLowerCase().includes(searchQuery.toLowerCase());
      return matchCat && matchSearch;
    });
  }, [allDishes, selectedCategory, searchQuery]);

  const addToPlate = (dish, e) => {
    e?.stopPropagation();
    addToCart(effectiveSiteId, dish);
    if (typeof window !== "undefined") {
      window.dispatchEvent(
        new CustomEvent("site_cart_notification", {
          detail: { message: `Added "${dish.name}" to cart` }
        })
      );
    }
  };

  const handleOpenCartDrawer = (e) => {
    e?.stopPropagation();
    if (typeof window !== "undefined") {
      window.dispatchEvent(
        new CustomEvent("open_site_cart_drawer", { detail: { siteId: effectiveSiteId } })
      );
    }
  };

  const totalPlateItems = cartItems.reduce((sum, it) => sum + (it.qty || 1), 0);
  const totalPlatePrice = cartItems.reduce((sum, it) => {
    const priceNum = it.numericPrice || parseFloat(String(it.price || "0").replace(/[^0-9.]/g, "")) || 0;
    return sum + priceNum * (it.qty || 1);
  }, 0);

  return (
    <section className="py-16 px-4 sm:px-8 bg-[#fdfbf7] text-slate-900 border-b border-amber-900/15 relative" id="saravana-menu-section">
      <div className="max-w-6xl mx-auto">
        {/* Section Header */}
        <div className="text-center mb-10">
          <div className="mb-3 flex justify-center">
            <ToolkitText
              id="sb-menu-badge"
              label="Badge"
              value={block.badgeText ?? "World's Favourite South Indian Veg Menu"}
              onChange={(v) => updateField("badgeText", v)}
              align={block.badgeAlign || "center"}
              onAlignChange={(a) => updateField("badgeAlign", a)}
              color={block.badgeColor || "#065f46"}
              onColorChange={(c) => updateField("badgeColor", c)}
              scale={block.badgeScale || 1}
              onScaleChange={(s) => updateField("badgeScale", s)}
              position={block.badgePos || null}
              onPositionChange={(p) => updateField("badgePos", p)}
              isSelected={!previewMode && selectedId === "sb-menu-badge"}
              onSelect={setSelectedId}
              previewMode={previewMode}
              singleLine
              tag="span"
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-100/90 border border-emerald-300 text-emerald-800 text-xs font-bold uppercase tracking-wider"
            />
          </div>

          <div className="w-full flex justify-center">
            <ToolkitText
              id="sb-menu-title"
              label="Title"
              value={block.title ?? "Iconic Global Vegetarian Flavours"}
              onChange={(v) => updateField("title", v)}
              align={block.titleAlign || "center"}
              onAlignChange={(a) => updateField("titleAlign", a)}
              color={block.titleColor || "#0f172a"}
              onColorChange={(c) => updateField("titleColor", c)}
              scale={block.titleScale || 1}
              onScaleChange={(s) => updateField("titleScale", s)}
              position={block.titlePos || null}
              onPositionChange={(p) => updateField("titlePos", p)}
              isSelected={!previewMode && selectedId === "sb-menu-title"}
              onSelect={setSelectedId}
              previewMode={previewMode}
              singleLine
              tag="h2"
              className="text-3xl sm:text-4xl md:text-5xl font-black text-slate-900 tracking-tight font-serif"
            />
          </div>

          <div className="w-full flex justify-center mt-2">
            <ToolkitText
              id="sb-menu-desc"
              label="Description"
              value={block.description ?? "Piping-hot ghee dosas, 14 mini sambar idlis, degree filter kaapi, and grand banana leaf thalis crafted with pure ingredients and timeless devotion."}
              onChange={(v) => updateField("description", v)}
              align={block.descriptionAlign || "center"}
              onAlignChange={(a) => updateField("descriptionAlign", a)}
              color={block.descriptionColor || "#475569"}
              onColorChange={(c) => updateField("descriptionColor", c)}
              scale={block.descriptionScale || 1}
              onScaleChange={(s) => updateField("descriptionScale", s)}
              position={block.descriptionPos || null}
              onPositionChange={(p) => updateField("descriptionPos", p)}
              isSelected={!previewMode && selectedId === "sb-menu-desc"}
              onSelect={setSelectedId}
              previewMode={previewMode}
              singleLine={false}
              tag="p"
              className="text-slate-600 text-sm sm:text-base max-w-2xl mx-auto"
            />
          </div>
        </div>

        {/* Filter Bar & Search */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-4 mb-8">
          {/* Category Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-2 w-full md:w-auto scrollbar-none">
            {CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-4 py-2 rounded-full text-xs font-bold transition-all shrink-0 cursor-pointer ${
                  selectedCategory === cat.id
                    ? "bg-[#1e6621] text-white shadow-md shadow-emerald-900/20"
                    : "bg-white text-slate-700 border border-slate-200 hover:bg-emerald-50 hover:text-emerald-800"
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          {/* Search Box */}
          <div className="relative w-full md:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search dosa, idli, meals..."
              className="w-full pl-9 pr-4 py-2 text-xs rounded-full border border-slate-200 bg-white focus:outline-hidden focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600 shadow-xs"
            />
          </div>
        </div>

        {/* Dishes Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredDishes.map((dish) => (
            <div
              key={dish.id}
              onClick={() => setActiveDishModal(dish)}
              className="bg-white rounded-3xl overflow-hidden border border-slate-200/80 shadow-xs hover:shadow-xl hover:border-emerald-500/60 transition-all duration-300 flex flex-col justify-between group cursor-pointer"
            >
              <div className="flex flex-col flex-1">
                {/* Photo & Badge - Uniform Aspect Ratio & Fixed Dimensions across all dishes */}
                <div
                  className="relative w-full aspect-[4/3] h-48 sm:h-52 md:h-56 overflow-hidden bg-emerald-950/10 shrink-0"
                  style={{ aspectRatio: "4 / 3" }}
                >
                  <ToolkitImage
                    src={dish.image}
                    alt={dish.name}
                    label={`${dish.name} Photo`}
                    className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500 block"
                    wrapperClassName="w-full h-full"
                    previewMode={previewMode}
                    onImageChange={(newImg) => updateDishField(dish.id, "image", newImg)}
                    onRemove={() => removeDish(dish.id)}
                  />
                  <div className="absolute top-3 left-3 flex flex-col gap-1 z-10">
                    {dish.badge && (
                      <span className="px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-emerald-800 text-white shadow-sm">
                        {dish.badge}
                      </span>
                    )}
                  </div>
                  <div className="absolute bottom-3 right-3 z-10" onClick={(e) => e.stopPropagation()}>
                    <ToolkitText
                      id={`sb-dish-${dish.id}-price`}
                      label="Price"
                      value={block[`dish_${dish.id}_price`] ?? dish.price}
                      onChange={(v) => updateField(`dish_${dish.id}_price`, v)}
                      align={block[`dish_${dish.id}_price_align`] || "center"}
                      onAlignChange={(a) => updateField(`dish_${dish.id}_price_align`, a)}
                      color={block[`dish_${dish.id}_price_color`] || "#064e3b"}
                      onColorChange={(c) => updateField(`dish_${dish.id}_price_color`, c)}
                      scale={block[`dish_${dish.id}_price_scale`] || 1}
                      onScaleChange={(s) => updateField(`dish_${dish.id}_price_scale`, s)}
                      position={block[`dish_${dish.id}_price_pos`] || null}
                      onPositionChange={(p) => updateField(`dish_${dish.id}_price_pos`, p)}
                      isSelected={!previewMode && selectedId === `sb-dish-${dish.id}-price`}
                      onSelect={setSelectedId}
                      previewMode={previewMode}
                      singleLine
                      tag="span"
                      className="px-3 py-1 rounded-full text-xs font-black bg-white/95 text-emerald-900 shadow-md backdrop-blur-xs border border-emerald-200"
                    />
                  </div>
                </div>

                {/* Details */}
                <div className="p-5 flex-1 flex flex-col justify-between" onClick={(e) => e.stopPropagation()}>
                  <div>
                    <div className="mb-0.5">
                      <ToolkitText
                        id={`sb-dish-${dish.id}-tamil`}
                        label="Tamil Name"
                        value={block[`dish_${dish.id}_tamil`] ?? dish.tamilName}
                        onChange={(v) => updateField(`dish_${dish.id}_tamil`, v)}
                        align={block[`dish_${dish.id}_tamil_align`] || "left"}
                        onAlignChange={(a) => updateField(`dish_${dish.id}_tamil_align`, a)}
                        color={block[`dish_${dish.id}_tamil_color`] || "#047857"}
                        onColorChange={(c) => updateField(`dish_${dish.id}_tamil_color`, c)}
                        scale={block[`dish_${dish.id}_tamil_scale`] || 1}
                        onScaleChange={(s) => updateField(`dish_${dish.id}_tamil_scale`, s)}
                        position={block[`dish_${dish.id}_tamil_pos`] || null}
                        onPositionChange={(p) => updateField(`dish_${dish.id}_tamil_pos`, p)}
                        isSelected={!previewMode && selectedId === `sb-dish-${dish.id}-tamil`}
                        onSelect={setSelectedId}
                        previewMode={previewMode}
                        singleLine
                        tag="div"
                        className="text-[11px] font-bold text-emerald-700 uppercase tracking-wider"
                      />
                    </div>
                    <ToolkitText
                      id={`sb-dish-${dish.id}-name`}
                      label="Dish Name"
                      value={block[`dish_${dish.id}_name`] ?? dish.name}
                      onChange={(v) => updateField(`dish_${dish.id}_name`, v)}
                      align={block[`dish_${dish.id}_name_align`] || "left"}
                      onAlignChange={(a) => updateField(`dish_${dish.id}_name_align`, a)}
                      color={block[`dish_${dish.id}_name_color`] || "#0f172a"}
                      onColorChange={(c) => updateField(`dish_${dish.id}_name_color`, c)}
                      scale={block[`dish_${dish.id}_name_scale`] || 1}
                      onScaleChange={(s) => updateField(`dish_${dish.id}_name_scale`, s)}
                      position={block[`dish_${dish.id}_name_pos`] || null}
                      onPositionChange={(p) => updateField(`dish_${dish.id}_name_pos`, p)}
                      isSelected={!previewMode && selectedId === `sb-dish-${dish.id}-name`}
                      onSelect={setSelectedId}
                      previewMode={previewMode}
                      singleLine
                      tag="h3"
                      className="text-base font-black text-slate-900 group-hover:text-emerald-800 transition-colors line-clamp-1"
                    />
                    <ToolkitText
                      id={`sb-dish-${dish.id}-desc`}
                      label="Description"
                      value={block[`dish_${dish.id}_desc`] ?? dish.desc}
                      onChange={(v) => updateField(`dish_${dish.id}_desc`, v)}
                      align={block[`dish_${dish.id}_desc_align`] || "left"}
                      onAlignChange={(a) => updateField(`dish_${dish.id}_desc_align`, a)}
                      color={block[`dish_${dish.id}_desc_color`] || "#64748b"}
                      onColorChange={(c) => updateField(`dish_${dish.id}_desc_color`, c)}
                      scale={block[`dish_${dish.id}_desc_scale`] || 1}
                      onScaleChange={(s) => updateField(`dish_${dish.id}_desc_scale`, s)}
                      position={block[`dish_${dish.id}_desc_pos`] || null}
                      onPositionChange={(p) => updateField(`dish_${dish.id}_desc_pos`, p)}
                      isSelected={!previewMode && selectedId === `sb-dish-${dish.id}-desc`}
                      onSelect={setSelectedId}
                      previewMode={previewMode}
                      singleLine={false}
                      tag="p"
                      className="text-xs text-slate-500 mt-1.5 leading-relaxed line-clamp-2"
                    />
                  </div>

                  <div className="flex flex-wrap gap-1.5 mt-3">
                    {dish.tags.map((t, idx) => (
                      <span
                        key={idx}
                        className="text-[10px] font-medium px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-800 border border-emerald-100"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Action */}
              <div className="p-5 pt-0 border-t border-slate-100 flex items-center justify-between text-xs mt-3">
                <span className="text-[11px] text-slate-400 font-medium">Spice: {dish.spiceLevel}</span>
                {(() => {
                  const dishCartItem = cartItems.find((it) => it.id === dish.id);
                  const inCartQty = dishCartItem ? (dishCartItem.qty || 1) : 0;
                  if (inCartQty > 0) {
                    return (
                      <div
                        className="flex items-center gap-1.5 bg-emerald-50 border border-emerald-300 rounded-full p-1 shadow-2xs"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            updateCartQty(effectiveSiteId, dish.id, -1);
                          }}
                          className="w-6 h-6 rounded-full bg-white text-emerald-800 hover:bg-emerald-100 flex items-center justify-center font-bold text-xs shadow-2xs transition-colors cursor-pointer"
                          title="Decrease quantity"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="text-xs font-black text-emerald-900 px-1 font-mono">{inCartQty}</span>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            updateCartQty(effectiveSiteId, dish.id, 1);
                          }}
                          className="w-6 h-6 rounded-full bg-[#1e6621] text-white hover:bg-emerald-900 flex items-center justify-center font-bold text-xs shadow-2xs transition-colors cursor-pointer"
                          title="Add more to plate"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                    );
                  }
                  return (
                    <button
                      type="button"
                      onClick={(e) => {
                        addToPlate(dish, e);
                        handleOpenCartDrawer(e);
                      }}
                      className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold transition-transform active:scale-95 shadow-xs cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add to Cart</span>
                    </button>
                  );
                })()}
              </div>
            </div>
          ))}
          {!previewMode && (
            <AddPictureCard
              onAdd={addDish}
              label="Add Menu Item"
              previewMode={previewMode}
              className="h-full min-h-[380px]"
            />
          )}
        </div>

        {/* Floating/Bottom Order Cart Summary Bar (Combined Menu & Cart) */}
        {totalPlateItems > 0 && (
          <div className="mt-10 p-4 sm:p-5 rounded-3xl bg-gradient-to-r from-emerald-900 via-emerald-800 to-emerald-950 text-white shadow-2xl border border-emerald-700/60 flex flex-col sm:flex-row items-center justify-between gap-4 animate-in slide-in-from-bottom-3 duration-300">
            <div className="flex items-center gap-3.5 w-full sm:w-auto">
              <div className="w-12 h-12 rounded-2xl bg-amber-400 text-emerald-950 flex items-center justify-center font-black text-lg shadow-md shrink-0">
                {totalPlateItems}
              </div>
              <div>
                <div className="font-black text-base sm:text-lg flex items-center gap-2">
                  <span>Your Order Cart</span>
                  <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-emerald-700/80 text-emerald-200 border border-emerald-600/50">
                    {totalPlateItems} {totalPlateItems === 1 ? "item" : "items"}
                  </span>
                </div>
                <p className="text-xs text-emerald-200/90 mt-0.5">
                  Subtotal: <strong className="text-amber-300 font-mono text-sm">₹{totalPlatePrice}</strong> · Authentic pure ghee recipes
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5 w-full sm:w-auto justify-end">
              <button
                type="button"
                onClick={handleOpenCartDrawer}
                className="flex-1 sm:flex-none px-6 py-3 rounded-2xl bg-amber-400 hover:bg-amber-300 text-emerald-950 font-black text-xs sm:text-sm flex items-center justify-center gap-2 shadow-lg transition-all cursor-pointer active:scale-95"
              >
                <ShoppingBag className="w-4 h-4 text-emerald-950" />
                <span>View Cart &amp; Checkout</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Dish Detail Modal (Fixed viewport, perfectly bounded & centered, zero overflow) */}
        {activeDishModal && (
          <div
            className="fixed inset-0 z-[120] bg-black/80 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 overflow-y-auto"
            onClick={() => setActiveDishModal(null)}
          >
            <div
              className="relative bg-white rounded-3xl max-w-md w-full flex flex-col overflow-hidden shadow-2xl border border-slate-200 animate-in fade-in zoom-in-95 duration-200"
              style={{ maxHeight: "min(560px, 86vh)" }}
              onClick={(e) => e.stopPropagation()}
            >
              {/* Photo Banner with close button */}
              <div className="relative h-36 sm:h-44 w-full shrink-0 overflow-hidden bg-slate-950">
                <ToolkitImage
                  src={activeDishModal.image}
                  alt={activeDishModal.name}
                  previewMode={previewMode}
                  onImageChange={(newImg) => {
                    updateDish(activeDishModal.id, "image", newImg);
                    setActiveDishModal((prev) => (prev ? { ...prev, image: newImg } : null));
                  }}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent pointer-events-none" />
                <button
                  type="button"
                  onClick={() => setActiveDishModal(null)}
                  className="absolute top-2.5 right-2.5 z-20 w-8 h-8 rounded-full bg-black/75 hover:bg-black text-white flex items-center justify-center transition-all cursor-pointer shadow-md active:scale-95"
                  title="Close modal"
                >
                  <X className="w-4 h-4" />
                </button>
                {activeDishModal.badge && (
                  <span className="absolute bottom-2.5 left-3.5 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-emerald-700 text-white shadow-sm border border-emerald-500/40">
                    {activeDishModal.badge}
                  </span>
                )}
              </div>

              {/* Scrollable Content Details */}
              <div className="flex-1 overflow-y-auto p-4 sm:p-5 no-scrollbar space-y-2.5">
                <div className="text-[11px] font-bold text-emerald-700 uppercase tracking-wider">
                  {activeDishModal.tamilName}
                </div>
                <div className="flex items-start justify-between gap-3">
                  <h3 className="text-base sm:text-lg font-black text-slate-900 leading-snug">
                    {activeDishModal.name}
                  </h3>
                  <div className="text-base sm:text-lg font-black text-emerald-800 shrink-0 font-mono">
                    {activeDishModal.price} <span className="text-xs text-slate-500 font-sans font-normal">({activeDishModal.priceUsd})</span>
                  </div>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {activeDishModal.desc}
                </p>

                {activeDishModal.tags && activeDishModal.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-0.5">
                    {activeDishModal.tags.map((t, idx) => (
                      <span
                        key={idx}
                        className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-800 border border-emerald-100"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                )}

                <div className="p-2.5 rounded-xl bg-emerald-50/80 border border-emerald-100 flex items-center justify-between text-xs text-emerald-900">
                  <div className="flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                    <span className="font-semibold text-[11px]">Pure Ghee &amp; 100% Vegetarian</span>
                  </div>
                  <span className="font-bold text-amber-700 shrink-0 text-[11px]">Spice: {activeDishModal.spiceLevel}</span>
                </div>
              </div>

              {/* Docked Action Footer */}
              <div className="p-3 sm:p-4 bg-white border-t border-slate-100 flex items-center gap-2.5 shrink-0">
                {(() => {
                  const modalItem = cartItems.find((it) => it.id === activeDishModal.id);
                  const qty = modalItem ? (modalItem.qty || 1) : 0;
                  return (
                    <button
                      type="button"
                      onClick={(e) => {
                        addToPlate(activeDishModal, e);
                        setActiveDishModal(null);
                        handleOpenCartDrawer(e);
                      }}
                      className="flex-1 py-2.5 sm:py-3 rounded-xl bg-[#1e6621] hover:bg-emerald-900 text-white font-bold text-xs sm:text-sm shadow-md flex items-center justify-center gap-2 cursor-pointer transition-transform active:scale-95"
                    >
                      <Plus className="w-4 h-4" />
                      <span>{qty > 0 ? `Add Another to Cart (${qty} in cart)` : "Add to Cart"}</span>
                    </button>
                  );
                })()}
                <button
                  type="button"
                  onClick={() => setActiveDishModal(null)}
                  className="px-4 py-2.5 sm:py-3 rounded-xl border border-slate-200 text-slate-600 font-semibold text-xs sm:text-sm hover:bg-slate-50 cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// 3. STORY BLOCK: Where Every Dish Begins With Heart & Founder Tribute
// ─────────────────────────────────────────────────────────────────────────────
export function SaravanaBhavanStoryBlock({ block = {}, onUpdate, previewMode }) {
  const [selectedId, setSelectedId] = useState(null);
  const [activeEra, setActiveEra] = useState(0);

  const updateField = (field, value) => {
    if (!onUpdate) return;
    if (typeof onUpdate === "function") {
      onUpdate((prev) => ({ ...(prev || block), [field]: value }));
    }
  };

  const TIMELINE = [
    {
      year: "1981",
      city: "Chennai (KK Nagar)",
      title: "The Humble Beginning",
      desc: "Founder Deivathiru P. Rajagopal opened a modest grocery-turned-restaurant in KK Nagar, Chennai. His revolutionary vision: immaculate cleanliness, pure ghee, complimentary sweets with meals, and treating every diner as family."
    },
    {
      year: "1990",
      city: "Tamil Nadu Expansion",
      title: "The Benchmark of South India",
      desc: "Rapidly grew across Chennai, Madurai, Kanchipuram, and Coimbatore. Saravana Bhavan became synonymous with pure South Indian vegetarian hospitality and the gold standard of filter coffee."
    },
    {
      year: "2000",
      city: "Dubai, UAE",
      title: "First Global Footprint",
      desc: "Historic international opening in Karama, Dubai. Bringing piping-hot mini idlis and filter coffee to nostalgic NRIs in the Middle East, sparking an unprecedented global demand."
    },
    {
      year: "2002–2010",
      city: "Paris, London, NYC, Singapore",
      title: "The Worldwide Icon",
      desc: "Expanded across Paris Gare du Nord, London Wembley & East Ham, Manhattan Lexington Ave, Silicon Valley, and Singapore Little India — becoming the world's favourite South Indian vegetarian chain."
    },
    {
      year: "2026",
      city: "24 Countries · 100+ Branches",
      title: "44 Years of Unbroken Trust",
      desc: "Today, over 100,000 guests are welcomed daily across 5 continents, serving over 150 signature South Indian delicacies with the very same devotion and purity that began in 1981."
    }
  ];

  return (
    <section className="py-16 px-4 sm:px-8 bg-[#0d2812] text-white border-b border-emerald-900/40 relative overflow-hidden">
      <div className="max-w-6xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center mb-16">
          {/* Left Column: Founder & Philosophy */}
          <div className="lg:col-span-6 space-y-5">
            <div>
              <ToolkitText
                id="sb-story-badge"
                label="Badge"
                value={block.badgeText ?? "Since 1981 · 44 Years of Heritage"}
                onChange={(v) => updateField("badgeText", v)}
                align={block.badgeAlign || "left"}
                onAlignChange={(a) => updateField("badgeAlign", a)}
                color={block.badgeColor || "#fcd34d"}
                onColorChange={(c) => updateField("badgeColor", c)}
                scale={block.badgeScale || 1}
                onScaleChange={(s) => updateField("badgeScale", s)}
                position={block.badgePos || null}
                onPositionChange={(p) => updateField("badgePos", p)}
                isSelected={!previewMode && selectedId === "sb-story-badge"}
                onSelect={setSelectedId}
                previewMode={previewMode}
                singleLine
                tag="span"
                className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-400/15 border border-amber-400/30 text-amber-300 text-xs font-bold uppercase tracking-widest"
              />
            </div>

            <div>
              <ToolkitText
                id="sb-story-title"
                label="Title"
                value={block.title ?? "Where Every Dish Begins With Heart & Devotion"}
                onChange={(v) => updateField("title", v)}
                align={block.titleAlign || "left"}
                onAlignChange={(a) => updateField("titleAlign", a)}
                color={block.titleColor || "#ffffff"}
                onColorChange={(c) => updateField("titleColor", c)}
                scale={block.titleScale || 1}
                onScaleChange={(s) => updateField("titleScale", s)}
                position={block.titlePos || null}
                onPositionChange={(p) => updateField("titlePos", p)}
                isSelected={!previewMode && selectedId === "sb-story-title"}
                onSelect={setSelectedId}
                previewMode={previewMode}
                singleLine
                tag="h2"
                className="text-3xl sm:text-4xl md:text-5xl font-black text-white tracking-tight font-serif"
              />
            </div>

            <div>
              <ToolkitText
                id="sb-story-desc"
                label="Description"
                value={block.description ?? "Founded in 1981 by Deivathiru. P. Rajagopal in Chennai, Hotel Saravana Bhavan began with a visionary conviction: food prepared for customers must be as pure, loving, and wholesome as the food a mother feeds her own children."}
                onChange={(v) => updateField("description", v)}
                align={block.descriptionAlign || "left"}
                onAlignChange={(a) => updateField("descriptionAlign", a)}
                color={block.descriptionColor || "#d1fae5"}
                onColorChange={(c) => updateField("descriptionColor", c)}
                scale={block.descriptionScale || 1}
                onScaleChange={(s) => updateField("descriptionScale", s)}
                position={block.descriptionPos || null}
                onPositionChange={(p) => updateField("descriptionPos", p)}
                isSelected={!previewMode && selectedId === "sb-story-desc"}
                onSelect={setSelectedId}
                previewMode={previewMode}
                singleLine={false}
                tag="p"
                className="text-emerald-100/80 text-sm sm:text-base leading-relaxed"
              />
            </div>

            {/* Founder Quote Card */}
            <div className="p-5 rounded-2xl bg-white/[0.04] border-l-4 border-amber-400 border-white/10 backdrop-blur-xs">
              <ToolkitText
                id="sb-story-quote"
                label="Founder Quote"
                value={block.quote ?? "“Treat your customers like royal guests, use only the purest ingredients, and never compromise on taste, hygiene, or humility.”"}
                onChange={(v) => updateField("quote", v)}
                align={block.quoteAlign || "left"}
                onAlignChange={(a) => updateField("quoteAlign", a)}
                color={block.quoteColor || "#fef3c7"}
                onColorChange={(c) => updateField("quoteColor", c)}
                scale={block.quoteScale || 1}
                onScaleChange={(s) => updateField("quoteScale", s)}
                position={block.quotePos || null}
                onPositionChange={(p) => updateField("quotePos", p)}
                isSelected={!previewMode && selectedId === "sb-story-quote"}
                onSelect={setSelectedId}
                previewMode={previewMode}
                singleLine={false}
                tag="p"
                className="italic text-xs sm:text-sm text-amber-100/90 leading-relaxed font-serif"
              />
              <div className="mt-2">
                <ToolkitText
                  id="sb-story-author"
                  label="Quote Author"
                  value={block.quoteAuthor ?? "— Deivathiru. P. Rajagopal (Founder, 1981)"}
                  onChange={(v) => updateField("quoteAuthor", v)}
                  align={block.quoteAuthorAlign || "left"}
                  onAlignChange={(a) => updateField("quoteAuthorAlign", a)}
                  color={block.quoteAuthorColor || "#fbbf24"}
                  onColorChange={(c) => updateField("quoteAuthorColor", c)}
                  scale={block.quoteAuthorScale || 1}
                  onScaleChange={(s) => updateField("quoteAuthorScale", s)}
                  position={block.quoteAuthorPos || null}
                  onPositionChange={(p) => updateField("quoteAuthorPos", p)}
                  isSelected={!previewMode && selectedId === "sb-story-author"}
                  onSelect={setSelectedId}
                  previewMode={previewMode}
                  singleLine
                  tag="div"
                  className="text-xs font-bold text-amber-400"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2">
              <div className="p-3.5 rounded-xl bg-emerald-950/60 border border-emerald-800/40">
                <ToolkitText
                  id="sb-story-m1-val"
                  label="Metric 1 Value"
                  value={block.m1_val ?? "100%"}
                  onChange={(v) => updateField("m1_val", v)}
                  align={block.m1_val_align || "left"}
                  onAlignChange={(a) => updateField("m1_val_align", a)}
                  color={block.m1_val_color || "#fbbf24"}
                  onColorChange={(c) => updateField("m1_val_color", c)}
                  scale={block.m1_val_scale || 1}
                  onScaleChange={(s) => updateField("m1_val_scale", s)}
                  position={block.m1_val_pos || null}
                  onPositionChange={(p) => updateField("m1_val_pos", p)}
                  isSelected={!previewMode && selectedId === "sb-story-m1-val"}
                  onSelect={setSelectedId}
                  previewMode={previewMode}
                  singleLine
                  tag="div"
                  className="text-amber-400 font-black text-lg"
                />
                <ToolkitText
                  id="sb-story-m1-lbl"
                  label="Metric 1 Label"
                  value={block.m1_lbl ?? "Pure Ghee Cooking"}
                  onChange={(v) => updateField("m1_lbl", v)}
                  align={block.m1_lbl_align || "left"}
                  onAlignChange={(a) => updateField("m1_lbl_align", a)}
                  color={block.m1_lbl_color || "#a7f3d0"}
                  onColorChange={(c) => updateField("m1_lbl_color", c)}
                  scale={block.m1_lbl_scale || 1}
                  onScaleChange={(s) => updateField("m1_lbl_scale", s)}
                  position={block.m1_lbl_pos || null}
                  onPositionChange={(p) => updateField("m1_lbl_pos", p)}
                  isSelected={!previewMode && selectedId === "sb-story-m1-lbl"}
                  onSelect={setSelectedId}
                  previewMode={previewMode}
                  singleLine
                  tag="div"
                  className="text-xs text-emerald-200"
                />
              </div>
              <div className="p-3.5 rounded-xl bg-emerald-950/60 border border-emerald-800/40">
                <ToolkitText
                  id="sb-story-m2-val"
                  label="Metric 2 Value"
                  value={block.m2_val ?? "Every 3 Hrs"}
                  onChange={(v) => updateField("m2_val", v)}
                  align={block.m2_val_align || "left"}
                  onAlignChange={(a) => updateField("m2_val_align", a)}
                  color={block.m2_val_color || "#fbbf24"}
                  onColorChange={(c) => updateField("m2_val_color", c)}
                  scale={block.m2_val_scale || 1}
                  onScaleChange={(s) => updateField("m2_val_scale", s)}
                  position={block.m2_val_pos || null}
                  onPositionChange={(p) => updateField("m2_val_pos", p)}
                  isSelected={!previewMode && selectedId === "sb-story-m2-val"}
                  onSelect={setSelectedId}
                  previewMode={previewMode}
                  singleLine
                  tag="div"
                  className="text-amber-400 font-black text-lg"
                />
                <ToolkitText
                  id="sb-story-m2-lbl"
                  label="Metric 2 Label"
                  value={block.m2_lbl ?? "Fresh Chutney Ground"}
                  onChange={(v) => updateField("m2_lbl", v)}
                  align={block.m2_lbl_align || "left"}
                  onAlignChange={(a) => updateField("m2_lbl_align", a)}
                  color={block.m2_lbl_color || "#a7f3d0"}
                  onColorChange={(c) => updateField("m2_lbl_color", c)}
                  scale={block.m2_lbl_scale || 1}
                  onScaleChange={(s) => updateField("m2_lbl_scale", s)}
                  position={block.m2_lbl_pos || null}
                  onPositionChange={(p) => updateField("m2_lbl_pos", p)}
                  isSelected={!previewMode && selectedId === "sb-story-m2-lbl"}
                  onSelect={setSelectedId}
                  previewMode={previewMode}
                  singleLine
                  tag="div"
                  className="text-xs text-emerald-200"
                />
              </div>
            </div>
          </div>

          {/* Right Column: Heritage Photo & Seal */}
          <div className="lg:col-span-6 relative flex justify-center">
            <div className="relative max-w-md w-full">
              <div className="aspect-[4/3] rounded-3xl overflow-hidden border-2 border-amber-400/40 shadow-2xl relative" style={{ aspectRatio: "4 / 3" }}>
                <ToolkitImage
                  src={block.img || "/saravana-since1981.webp"}
                  alt="Saravana Bhavan Heritage 1981"
                  label="Heritage Milestone Photo"
                  className="w-full h-full object-cover"
                  wrapperClassName="w-full h-full"
                  previewMode={previewMode}
                  onImageChange={(newImg) => updateField("img", newImg)}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent flex items-end p-6">
                  <div>
                    <ToolkitText
                      id="sb-story-img-sub"
                      label="Photo Subtitle"
                      value={block.imgSub ?? "Historical Milestone"}
                      onChange={(v) => updateField("imgSub", v)}
                      align={block.imgSubAlign || "left"}
                      onAlignChange={(a) => updateField("imgSubAlign", a)}
                      color={block.imgSubColor || "#fbbf24"}
                      onColorChange={(c) => updateField("imgSubColor", c)}
                      scale={block.imgSubScale || 1}
                      onScaleChange={(s) => updateField("imgSubScale", s)}
                      position={block.imgSubPos || null}
                      onPositionChange={(p) => updateField("imgSubPos", p)}
                      isSelected={!previewMode && selectedId === "sb-story-img-sub"}
                      onSelect={setSelectedId}
                      previewMode={previewMode}
                      singleLine
                      tag="div"
                      className="text-amber-400 text-xs font-bold uppercase tracking-wider"
                    />
                    <ToolkitText
                      id="sb-story-img-title"
                      label="Photo Title"
                      value={block.imgTitle ?? "44+ Years of Vegetarian Tradition"}
                      onChange={(v) => updateField("imgTitle", v)}
                      align={block.imgTitleAlign || "left"}
                      onAlignChange={(a) => updateField("imgTitleAlign", a)}
                      color={block.imgTitleColor || "#ffffff"}
                      onColorChange={(c) => updateField("imgTitleColor", c)}
                      scale={block.imgTitleScale || 1}
                      onScaleChange={(s) => updateField("imgTitleScale", s)}
                      position={block.imgTitlePos || null}
                      onPositionChange={(p) => updateField("imgTitlePos", p)}
                      isSelected={!previewMode && selectedId === "sb-story-img-title"}
                      onSelect={setSelectedId}
                      previewMode={previewMode}
                      singleLine
                      tag="div"
                      className="text-white font-bold text-sm sm:text-base mt-0.5"
                    />
                  </div>
                </div>
              </div>

              {/* Decorative Gold Badge */}
              <div className="absolute -bottom-4 -right-4 p-4 rounded-2xl bg-amber-500 text-emerald-950 shadow-xl border border-amber-300 font-black text-center hidden sm:block">
                <div className="text-2xl font-black">1981</div>
                <div className="text-[10px] uppercase font-bold tracking-wider">Est. Chennai</div>
              </div>
            </div>
          </div>
        </div>

        {/* Interactive Era Timeline */}
        <div className="border-t border-emerald-800/40 pt-10">
          <div className="text-center mb-8">
            <div className="w-full flex justify-center">
              <ToolkitText
                id="sb-story-time-title"
                label="Timeline Title"
                value={block.timelineTitle ?? "The Journey of a Global Legend"}
                onChange={(v) => updateField("timelineTitle", v)}
                align={block.timelineTitleAlign || "center"}
                onAlignChange={(a) => updateField("timelineTitleAlign", a)}
                color={block.timelineTitleColor || "#ffffff"}
                onColorChange={(c) => updateField("timelineTitleColor", c)}
                scale={block.timelineTitleScale || 1}
                onScaleChange={(s) => updateField("timelineTitleScale", s)}
                position={block.timelineTitlePos || null}
                onPositionChange={(p) => updateField("timelineTitlePos", p)}
                isSelected={!previewMode && selectedId === "sb-story-time-title"}
                onSelect={setSelectedId}
                previewMode={previewMode}
                singleLine
                tag="h3"
                className="text-xl sm:text-2xl font-black text-white font-serif"
              />
            </div>
            <div className="w-full flex justify-center mt-1">
              <ToolkitText
                id="sb-story-time-desc"
                label="Timeline Description"
                value={block.timelineDesc ?? "Select a milestone to trace how a humble Chennai eatery became a global phenomenon."}
                onChange={(v) => updateField("timelineDesc", v)}
                align={block.timelineDescAlign || "center"}
                onAlignChange={(a) => updateField("timelineDescAlign", a)}
                color={block.timelineDescColor || "#a7f3d0"}
                onColorChange={(c) => updateField("timelineDescColor", c)}
                scale={block.timelineDescScale || 1}
                onScaleChange={(s) => updateField("timelineDescScale", s)}
                position={block.timelineDescPos || null}
                onPositionChange={(p) => updateField("timelineDescPos", p)}
                isSelected={!previewMode && selectedId === "sb-story-time-desc"}
                onSelect={setSelectedId}
                previewMode={previewMode}
                singleLine={false}
                tag="p"
                className="text-xs sm:text-sm text-emerald-200/70"
              />
            </div>
          </div>

          {/* Timeline Pills */}
          <div className="flex items-center justify-between gap-2 overflow-x-auto pb-4 scrollbar-none max-w-4xl mx-auto">
            {TIMELINE.map((t, idx) => (
              <button
                key={t.year}
                type="button"
                onClick={() => setActiveEra(idx)}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer ${
                  activeEra === idx
                    ? "bg-amber-400 text-emerald-950 shadow-lg scale-105"
                    : "bg-white/[0.06] text-emerald-200 border border-emerald-800/40 hover:bg-white/[0.1]"
                }`}
              >
                {t.year}
              </button>
            ))}
          </div>

          {/* Active Era Detail Card */}
          <div className="max-w-3xl mx-auto p-6 rounded-2xl bg-white/[0.04] border border-emerald-700/30 text-center mt-4">
            <ToolkitText
              id={`sb-story-era-${activeEra}-city`}
              label="Era City"
              value={block[`era_${activeEra}_city`] ?? TIMELINE[activeEra].city}
              onChange={(v) => updateField(`era_${activeEra}_city`, v)}
              align={block[`era_${activeEra}_city_align`] || "center"}
              onAlignChange={(a) => updateField(`era_${activeEra}_city_align`, a)}
              color={block[`era_${activeEra}_city_color`] || "#fbbf24"}
              onColorChange={(c) => updateField(`era_${activeEra}_city_color`, c)}
              scale={block[`era_${activeEra}_city_scale`] || 1}
              onScaleChange={(s) => updateField(`era_${activeEra}_city_scale`, s)}
              position={block[`era_${activeEra}_city_pos`] || null}
              onPositionChange={(p) => updateField(`era_${activeEra}_city_pos`, p)}
              isSelected={!previewMode && selectedId === `sb-story-era-${activeEra}-city`}
              onSelect={setSelectedId}
              previewMode={previewMode}
              singleLine
              tag="span"
              className="text-xs font-bold text-amber-400 uppercase tracking-widest inline-block"
            />
            <ToolkitText
              id={`sb-story-era-${activeEra}-title`}
              label="Era Title"
              value={block[`era_${activeEra}_title`] ?? TIMELINE[activeEra].title}
              onChange={(v) => updateField(`era_${activeEra}_title`, v)}
              align={block[`era_${activeEra}_title_align`] || "center"}
              onAlignChange={(a) => updateField(`era_${activeEra}_title_align`, a)}
              color={block[`era_${activeEra}_title_color`] || "#ffffff"}
              onColorChange={(c) => updateField(`era_${activeEra}_title_color`, c)}
              scale={block[`era_${activeEra}_title_scale`] || 1}
              onScaleChange={(s) => updateField(`era_${activeEra}_title_scale`, s)}
              position={block[`era_${activeEra}_title_pos`] || null}
              onPositionChange={(p) => updateField(`era_${activeEra}_title_pos`, p)}
              isSelected={!previewMode && selectedId === `sb-story-era-${activeEra}-title`}
              onSelect={setSelectedId}
              previewMode={previewMode}
              singleLine
              tag="h4"
              className="text-xl font-bold text-white mt-1"
            />
            <ToolkitText
              id={`sb-story-era-${activeEra}-desc`}
              label="Era Description"
              value={block[`era_${activeEra}_desc`] ?? TIMELINE[activeEra].desc}
              onChange={(v) => updateField(`era_${activeEra}_desc`, v)}
              align={block[`era_${activeEra}_desc_align`] || "center"}
              onAlignChange={(a) => updateField(`era_${activeEra}_desc_align`, a)}
              color={block[`era_${activeEra}_desc_color`] || "#d1fae5"}
              onColorChange={(c) => updateField(`era_${activeEra}_desc_color`, c)}
              scale={block[`era_${activeEra}_desc_scale`] || 1}
              onScaleChange={(s) => updateField(`era_${activeEra}_desc_scale`, s)}
              position={block[`era_${activeEra}_desc_pos`] || null}
              onPositionChange={(p) => updateField(`era_${activeEra}_desc_pos`, p)}
              isSelected={!previewMode && selectedId === `sb-story-era-${activeEra}-desc`}
              onSelect={setSelectedId}
              previewMode={previewMode}
              singleLine={false}
              tag="p"
              className="text-xs sm:text-sm text-emerald-100/80 mt-2 leading-relaxed max-w-2xl mx-auto"
            />
          </div>
        </div>
      </div>
    </section>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// 4. OUTLETS BLOCK: Interactive Global Branch Locator
// ─────────────────────────────────────────────────────────────────────────────
export function SaravanaBhavanOutletsBlock({ block = {}, onUpdate, previewMode }) {
  const [selectedId, setSelectedId] = useState(null);
  const [selectedRegion, setSelectedRegion] = useState("all");
  const [searchOutlet, setSearchOutlet] = useState("");

  const updateField = (field, value) => {
    if (!onUpdate) return;
    if (typeof onUpdate === "function") {
      onUpdate((prev) => ({ ...(prev || block), [field]: value }));
    }
  };

  const REGIONS = [
    { id: "all", label: "All Outlets (100+)" },
    { id: "middle-east", label: "Middle East" },
    { id: "europe", label: "Europe (UK, FR, DE)" },
    { id: "north-america", label: "North America" },
    { id: "asia-pacific", label: "Asia-Pacific" },
    { id: "india", label: "India (Chennai)" }
  ];

  const filteredOutlets = useMemo(() => {
    return SARAVANA_OUTLETS.filter((o) => {
      const matchRegion = selectedRegion === "all" || o.region === selectedRegion;
      const matchSearch =
        !searchOutlet ||
        o.city.toLowerCase().includes(searchOutlet.toLowerCase()) ||
        o.country.toLowerCase().includes(searchOutlet.toLowerCase()) ||
        o.name.toLowerCase().includes(searchOutlet.toLowerCase()) ||
        o.address.toLowerCase().includes(searchOutlet.toLowerCase());
      return matchRegion && matchSearch;
    });
  }, [selectedRegion, searchOutlet]);

  return (
    <section className="py-16 px-4 sm:px-8 bg-[#0a230e] text-white border-b border-emerald-900/40 relative">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-10">
          <div className="mb-3 flex justify-center">
            <ToolkitText
              id="sb-outlets-badge"
              label="Badge"
              value={block.badgeText ?? "Worldwide Presence · 24 Countries · 100+ Branches"}
              onChange={(v) => updateField("badgeText", v)}
              align={block.badgeAlign || "center"}
              onAlignChange={(a) => updateField("badgeAlign", a)}
              color={block.badgeColor || "#6ee7b7"}
              onColorChange={(c) => updateField("badgeColor", c)}
              scale={block.badgeScale || 1}
              onScaleChange={(s) => updateField("badgeScale", s)}
              position={block.badgePos || null}
              onPositionChange={(p) => updateField("badgePos", p)}
              isSelected={!previewMode && selectedId === "sb-outlets-badge"}
              onSelect={setSelectedId}
              previewMode={previewMode}
              singleLine
              tag="span"
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 text-xs font-bold uppercase tracking-widest"
            />
          </div>

          <div className="w-full flex justify-center">
            <ToolkitText
              id="sb-outlets-title"
              label="Title"
              value={block.title ?? "Find A Saravanaa Bhavan Near You"}
              onChange={(v) => updateField("title", v)}
              align={block.titleAlign || "center"}
              onAlignChange={(a) => updateField("titleAlign", a)}
              color={block.titleColor || "#ffffff"}
              onColorChange={(c) => updateField("titleColor", c)}
              scale={block.titleScale || 1}
              onScaleChange={(s) => updateField("titleScale", s)}
              position={block.titlePos || null}
              onPositionChange={(p) => updateField("titlePos", p)}
              isSelected={!previewMode && selectedId === "sb-outlets-title"}
              onSelect={setSelectedId}
              previewMode={previewMode}
              singleLine
              tag="h2"
              className="text-3xl sm:text-4xl md:text-5xl font-black text-white tracking-tight font-serif"
            />
          </div>

          <div className="w-full flex justify-center mt-2">
            <ToolkitText
              id="sb-outlets-desc"
              label="Description"
              value={block.description ?? "Wherever you travel across the globe, savor the warm, authentic flavours of South India with unbroken freshness and consistency."}
              onChange={(v) => updateField("description", v)}
              align={block.descriptionAlign || "center"}
              onAlignChange={(a) => updateField("descriptionAlign", a)}
              color={block.descriptionColor || "#a7f3d0"}
              onColorChange={(c) => updateField("descriptionColor", c)}
              scale={block.descriptionScale || 1}
              onScaleChange={(s) => updateField("descriptionScale", s)}
              position={block.descriptionPos || null}
              onPositionChange={(p) => updateField("descriptionPos", p)}
              isSelected={!previewMode && selectedId === "sb-outlets-desc"}
              onSelect={setSelectedId}
              previewMode={previewMode}
              singleLine={false}
              tag="p"
              className="text-emerald-100/70 text-sm sm:text-base max-w-2xl mx-auto"
            />
          </div>
        </div>

        {/* Region Tabs & Search */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-4 mb-8">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-2 w-full md:w-auto scrollbar-none">
            {REGIONS.map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => setSelectedRegion(r.id)}
                className={`px-4 py-2 rounded-full text-xs font-bold transition-all shrink-0 cursor-pointer ${
                  selectedRegion === r.id
                    ? "bg-amber-400 text-emerald-950 shadow-md"
                    : "bg-white/[0.05] text-emerald-200 border border-emerald-800/40 hover:bg-white/[0.1]"
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>

          <div className="relative w-full md:w-64">
            <Search className="w-4 h-4 text-emerald-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchOutlet}
              onChange={(e) => setSearchOutlet(e.target.value)}
              placeholder="Search Dubai, London, NYC..."
              className="w-full pl-9 pr-4 py-2 text-xs rounded-full border border-emerald-700/50 bg-emerald-950/60 text-white placeholder-emerald-400/60 focus:outline-hidden focus:border-amber-400"
            />
          </div>
        </div>

        {/* Outlets Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredOutlets.map((outlet) => (
            <div
              key={outlet.id}
              className="p-5 rounded-3xl bg-white/[0.04] border border-emerald-800/40 hover:border-amber-400/70 hover:bg-white/[0.07] transition-all duration-300 flex flex-col justify-between group"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-400/20 text-amber-300 border border-amber-400/30">
                    {outlet.badge || outlet.country}
                  </span>
                  <span className="text-xs text-emerald-300 font-semibold">{outlet.country}</span>
                </div>

                <h3 className="text-lg font-black text-white group-hover:text-amber-300 transition-colors">
                  {outlet.name}
                </h3>
                <div className="text-xs text-amber-400 font-bold mt-0.5">
                  {outlet.city}
                </div>

                <div className="mt-3 space-y-2 text-xs text-emerald-100/80">
                  <div className="flex items-start gap-2">
                    <MapPin className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>{outlet.address}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>{outlet.hours}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Phone className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>{outlet.phone}</span>
                  </div>
                </div>

                <div className="flex flex-wrap gap-1.5 mt-4">
                  {outlet.features.map((f, i) => (
                    <span
                      key={i}
                      className="text-[10px] font-medium px-2 py-0.5 rounded-md bg-emerald-900/60 text-emerald-200 border border-emerald-800"
                    >
                      {f}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-5 pt-3 border-t border-white/10 flex items-center justify-between text-xs">
                <a
                  href={`https://maps.google.com/?q=${encodeURIComponent("Saravanaa Bhavan " + outlet.city + " " + outlet.name)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="text-amber-400 hover:text-amber-300 font-bold flex items-center gap-1"
                >
                  <span>Get Directions</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
                <a
                  href={`tel:${outlet.phone.replace(/[^0-9+]/g, '')}`}
                  className="px-3 py-1 rounded-full bg-emerald-700/80 hover:bg-emerald-600 text-white font-semibold text-[11px]"
                >
                  Call Branch
                </a>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// 5. DELIGHT FRAMES: Visual Photography & Moments Gallery
// ─────────────────────────────────────────────────────────────────────────────
export function SaravanaBhavanDelightFramesBlock({ block = {}, onUpdate, previewMode }) {
  const [selectedId, setSelectedId] = useState(null);

  const updateField = (field, value) => {
    if (!onUpdate) return;
    if (typeof onUpdate === "function") {
      onUpdate((prev) => ({ ...(prev || block), [field]: value }));
    }
  };

  const FRAMES = [
    {
      title: "Ghee Podi Mini Idli Sambar",
      subtitle: "Bite-sized pillow soft idlis submerged in lentil broth",
      img: "/saravana-podi-idli.webp"
    },
    {
      title: "Golden Paper Roast Dosa",
      subtitle: "Crisped to perfection on seasoned cast iron",
      img: "/saravana-ghee-dosa.webp"
    },
    {
      title: "Signature Medhu Vada & Chutneys",
      subtitle: "Crispy lentil doughnuts with fresh coconut dip",
      img: "/saravana-medhu-vada.webp"
    },
    {
      title: "Puffed Poori Masala",
      subtitle: "Golden puffed whole wheat pooris with potato bhaji",
      img: "/saravana-poori.webp"
    },
    {
      title: "Heirloom Heritage Since 1981",
      subtitle: "From Chennai to the capitals of the world",
      img: "/saravana-since1981.webp"
    },
    {
      title: "Special Madras Degree Kaapi",
      subtitle: "Brewed fresh in brass filters and frothed meter-high",
      img: "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=800&q=75"
    }
  ];

  return (
    <section className="py-16 px-4 sm:px-8 bg-[#fdfbf7] text-slate-900 border-b border-amber-900/15">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-10">
          <div className="mb-3 flex justify-center">
            <ToolkitText
              id="sb-frames-badge"
              label="Badge"
              value={block.badgeText ?? "Delight Frames · Moments & Memories"}
              onChange={(v) => updateField("badgeText", v)}
              align={block.badgeAlign || "center"}
              onAlignChange={(a) => updateField("badgeAlign", a)}
              color={block.badgeColor || "#92400e"}
              onColorChange={(c) => updateField("badgeColor", c)}
              scale={block.badgeScale || 1}
              onScaleChange={(s) => updateField("badgeScale", s)}
              position={block.badgePos || null}
              onPositionChange={(p) => updateField("badgePos", p)}
              isSelected={!previewMode && selectedId === "sb-frames-badge"}
              onSelect={setSelectedId}
              previewMode={previewMode}
              singleLine
              tag="span"
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-100 border border-amber-300 text-amber-800 text-xs font-bold uppercase tracking-widest"
            />
          </div>

          <div className="w-full flex justify-center">
            <ToolkitText
              id="sb-frames-title"
              label="Title"
              value={block.title ?? "A Feast for the Senses"}
              onChange={(v) => updateField("title", v)}
              align={block.titleAlign || "center"}
              onAlignChange={(a) => updateField("titleAlign", a)}
              color={block.titleColor || "#0f172a"}
              onColorChange={(c) => updateField("titleColor", c)}
              scale={block.titleScale || 1}
              onScaleChange={(s) => updateField("titleScale", s)}
              position={block.titlePos || null}
              onPositionChange={(p) => updateField("titlePos", p)}
              isSelected={!previewMode && selectedId === "sb-frames-title"}
              onSelect={setSelectedId}
              previewMode={previewMode}
              singleLine
              tag="h2"
              className="text-3xl sm:text-4xl md:text-5xl font-black text-slate-900 tracking-tight font-serif"
            />
          </div>

          <div className="w-full flex justify-center mt-2">
            <ToolkitText
              id="sb-frames-desc"
              label="Description"
              value={block.description ?? "Capturing the sights, sizzles, and smiles of authentic South Indian vegetarian gastronomy."}
              onChange={(v) => updateField("description", v)}
              align={block.descriptionAlign || "center"}
              onAlignChange={(a) => updateField("descriptionAlign", a)}
              color={block.descriptionColor || "#475569"}
              onColorChange={(c) => updateField("descriptionColor", c)}
              scale={block.descriptionScale || 1}
              onScaleChange={(s) => updateField("descriptionScale", s)}
              position={block.descriptionPos || null}
              onPositionChange={(p) => updateField("descriptionPos", p)}
              isSelected={!previewMode && selectedId === "sb-frames-desc"}
              onSelect={setSelectedId}
              previewMode={previewMode}
              singleLine={false}
              tag="p"
              className="text-slate-600 text-sm sm:text-base max-w-2xl mx-auto"
            />
          </div>
        </div>

        {(() => {
          const frames = block.frames || FRAMES;

          const updateFrameField = (idx, field, val) => {
            const cur = block.frames || FRAMES;
            const next = cur.map((f, i) => (i === idx ? { ...f, [field]: val } : f));
            updateField("frames", next);
          };

          const removeFrame = (idx) => {
            const cur = block.frames || FRAMES;
            const next = cur.filter((_, i) => i !== idx);
            updateField("frames", next);
          };

          const addFrame = () => {
            const cur = block.frames || FRAMES;
            const newFrame = {
              title: "Sacred Temple Feast",
              subtitle: "Centuries of vegetarian culinary heritage",
              img: "https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=600&q=80"
            };
            updateField("frames", [...cur, newFrame]);
          };

          return (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {frames.map((f, i) => (
                <div
                  key={i}
                  className="group relative rounded-3xl overflow-hidden shadow-md hover:shadow-2xl transition-all duration-300 aspect-[4/3] bg-emerald-950"
                  style={{ aspectRatio: "4 / 3" }}
                >
                  <ToolkitImage
                    src={f.img}
                    alt={f.title}
                    label={`${f.title} Photo`}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    wrapperClassName="w-full h-full"
                    previewMode={previewMode}
                    onImageChange={(newImg) => updateFrameField(i, "img", newImg)}
                    onRemove={() => removeFrame(i)}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent opacity-90 group-hover:opacity-100 transition-opacity p-5 flex flex-col justify-end pointer-events-none">
                    <div className="pointer-events-auto">
                      <ToolkitText
                        id={`sb-frame-${i}-title`}
                        label="Frame Title"
                        value={f.title}
                        onChange={(v) => updateFrameField(i, "title", v)}
                        align={block[`frame_${i}_title_align`] || "left"}
                        onAlignChange={(a) => updateField(`frame_${i}_title_align`, a)}
                        color={block[`frame_${i}_title_color`] || "#ffffff"}
                        onColorChange={(c) => updateField(`frame_${i}_title_color`, c)}
                        scale={block[`frame_${i}_title_scale`] || 1}
                        onScaleChange={(s) => updateField(`frame_${i}_title_scale`, s)}
                        position={block[`frame_${i}_title_pos`] || null}
                        onPositionChange={(p) => updateField(`frame_${i}_title_pos`, p)}
                        isSelected={!previewMode && selectedId === `sb-frame-${i}-title`}
                        onSelect={setSelectedId}
                        previewMode={previewMode}
                        singleLine
                        tag="h3"
                        className="text-base font-bold text-white font-serif"
                      />
                      <ToolkitText
                        id={`sb-frame-${i}-sub`}
                        label="Frame Subtitle"
                        value={f.subtitle}
                        onChange={(v) => updateFrameField(i, "subtitle", v)}
                        align={block[`frame_${i}_sub_align`] || "left"}
                        onAlignChange={(a) => updateField(`frame_${i}_sub_align`, a)}
                        color={block[`frame_${i}_sub_color`] || "#fde68a"}
                        onColorChange={(c) => updateField(`frame_${i}_sub_color`, c)}
                        scale={block[`frame_${i}_sub_scale`] || 1}
                        onScaleChange={(s) => updateField(`frame_${i}_sub_scale`, s)}
                        position={block[`frame_${i}_sub_pos`] || null}
                        onPositionChange={(p) => updateField(`frame_${i}_sub_pos`, p)}
                        isSelected={!previewMode && selectedId === `sb-frame-${i}-sub`}
                        onSelect={setSelectedId}
                        previewMode={previewMode}
                        singleLine
                        tag="p"
                        className="text-xs text-amber-200/90 mt-1 line-clamp-1"
                      />
                    </div>
                  </div>
                </div>
              ))}
              {!previewMode && (
                <AddPictureCard
                  onAdd={addFrame}
                  label="Add Delight Frame"
                  previewMode={previewMode}
                  className="h-full min-h-[260px]"
                />
              )}
            </div>
          );
        })()}
      </div>
    </section>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// 6. BECOME A PARTNER: Global Franchise & Expansions Block
// ─────────────────────────────────────────────────────────────────────────────
export function SaravanaBhavanPartnerBlock({ block = {}, onUpdate, previewMode }) {
  const [selectedId, setSelectedId] = useState(null);
  const [partnerSubmitted, setPartnerSubmitted] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    city: "",
    country: "",
    message: ""
  });

  const updateField = (field, value) => {
    if (!onUpdate) return;
    if (typeof onUpdate === "function") {
      onUpdate((prev) => ({ ...(prev || block), [field]: value }));
    }
  };

  const UPCOMING = [
    { city: "Al Wakrah", country: "Qatar", note: "Grand Opening · June 2026" },
    { city: "Warsaw", country: "Poland", note: "European Flagship Expansion" },
    { city: "Riyadh", country: "Saudi Arabia", note: "Middle East Presence" },
    { city: "Tokyo", country: "Japan", note: "Nishi-Kasai Prime Outpost" },
    { city: "Munich", country: "Germany", note: "Bavaria Expansion" }
  ];

  const handleSubmit = (e) => {
    e.preventDefault();
    setPartnerSubmitted(true);
  };

  return (
    <section className="py-16 px-4 sm:px-8 bg-[#0a230e] text-white border-b border-emerald-900/40">
      <div className="max-w-6xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          {/* Left Column: Upcoming Launches & Value Prop */}
          <div className="lg:col-span-6 space-y-6">
            <div>
              <ToolkitText
                id="sb-partner-badge"
                label="Badge"
                value={block.badgeText ?? "Global Franchise Opportunities"}
                onChange={(v) => updateField("badgeText", v)}
                align={block.badgeAlign || "left"}
                onAlignChange={(a) => updateField("badgeAlign", a)}
                color={block.badgeColor || "#6ee7b7"}
                onColorChange={(c) => updateField("badgeColor", c)}
                scale={block.badgeScale || 1}
                onScaleChange={(s) => updateField("badgeScale", s)}
                position={block.badgePos || null}
                onPositionChange={(p) => updateField("badgePos", p)}
                isSelected={!previewMode && selectedId === "sb-partner-badge"}
                onSelect={setSelectedId}
                previewMode={previewMode}
                singleLine
                tag="span"
                className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 text-xs font-bold uppercase tracking-widest"
              />
            </div>

            <div>
              <ToolkitText
                id="sb-partner-title"
                label="Title"
                value={block.title ?? "Bring Saravanaa Bhavan to Your City"}
                onChange={(v) => updateField("title", v)}
                align={block.titleAlign || "left"}
                onAlignChange={(a) => updateField("titleAlign", a)}
                color={block.titleColor || "#ffffff"}
                onColorChange={(c) => updateField("titleColor", c)}
                scale={block.titleScale || 1}
                onScaleChange={(s) => updateField("titleScale", s)}
                position={block.titlePos || null}
                onPositionChange={(p) => updateField("titlePos", p)}
                isSelected={!previewMode && selectedId === "sb-partner-title"}
                onSelect={setSelectedId}
                previewMode={previewMode}
                singleLine
                tag="h2"
                className="text-3xl sm:text-4xl md:text-5xl font-black text-white tracking-tight font-serif"
              />
            </div>

            <div>
              <ToolkitText
                id="sb-partner-desc"
                label="Description"
                value={block.description ?? "Join the world's most trusted and celebrated Indian vegetarian brand. With over 44 years of established culinary systems, master chef supply, and instant global brand recognition, we empower franchise partners across the globe."}
                onChange={(v) => updateField("description", v)}
                align={block.descriptionAlign || "left"}
                onAlignChange={(a) => updateField("descriptionAlign", a)}
                color={block.descriptionColor || "#d1fae5"}
                onColorChange={(c) => updateField("descriptionColor", c)}
                scale={block.descriptionScale || 1}
                onScaleChange={(s) => updateField("descriptionScale", s)}
                position={block.descriptionPos || null}
                onPositionChange={(p) => updateField("descriptionPos", p)}
                isSelected={!previewMode && selectedId === "sb-partner-desc"}
                onSelect={setSelectedId}
                previewMode={previewMode}
                singleLine={false}
                tag="p"
                className="text-emerald-100/80 text-sm leading-relaxed"
              />
            </div>

            {/* Upcoming Locations Cards */}
            <div className="space-y-2.5 pt-2">
              <div className="text-xs font-bold text-amber-400 uppercase tracking-wider">
                Upcoming Openings Across The Globe
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {UPCOMING.map((u, i) => (
                  <div key={i} className="p-3 rounded-xl bg-white/[0.05] border border-emerald-800/40">
                    <div className="font-bold text-sm text-white">{u.city}, {u.country}</div>
                    <div className="text-[11px] text-amber-300/80">{u.note}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column: Inquiry Form */}
          <div className="lg:col-span-6">
            <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-b from-white/[0.08] to-white/[0.03] border border-amber-400/30 shadow-2xl backdrop-blur-md">
              <ToolkitText
                id="sb-partner-form-title"
                label="Form Title"
                value={block.formTitle ?? "Franchise & Partnership Inquiry"}
                onChange={(v) => updateField("formTitle", v)}
                align={block.formTitleAlign || "left"}
                onAlignChange={(a) => updateField("formTitleAlign", a)}
                color={block.formTitleColor || "#ffffff"}
                onColorChange={(c) => updateField("formTitleColor", c)}
                scale={block.formTitleScale || 1}
                onScaleChange={(s) => updateField("formTitleScale", s)}
                position={block.formTitlePos || null}
                onPositionChange={(p) => updateField("formTitlePos", p)}
                isSelected={!previewMode && selectedId === "sb-partner-form-title"}
                onSelect={setSelectedId}
                previewMode={previewMode}
                singleLine
                tag="h3"
                className="text-xl font-bold text-white mb-1"
              />
              <ToolkitText
                id="sb-partner-form-desc"
                label="Form Description"
                value={block.formDesc ?? "Complete the form below to connect with our global expansion directorate."}
                onChange={(v) => updateField("formDesc", v)}
                align={block.formDescAlign || "left"}
                onAlignChange={(a) => updateField("formDescAlign", a)}
                color={block.formDescColor || "#a7f3d0"}
                onColorChange={(c) => updateField("formDescColor", c)}
                scale={block.formDescScale || 1}
                onScaleChange={(s) => updateField("formDescScale", s)}
                position={block.formDescPos || null}
                onPositionChange={(p) => updateField("formDescPos", p)}
                isSelected={!previewMode && selectedId === "sb-partner-form-desc"}
                onSelect={setSelectedId}
                previewMode={previewMode}
                singleLine={false}
                tag="p"
                className="text-xs text-emerald-200/70 mb-5"
              />

              {partnerSubmitted ? (
                <div className="p-6 rounded-2xl bg-emerald-950/80 border border-emerald-400/50 text-center space-y-2">
                  <div className="text-3xl">🎉</div>
                  <div className="text-base font-bold text-amber-300">Inquiry Received with Thanks</div>
                  <p className="text-xs text-emerald-200">
                    Our Global Business Development team will review your application and respond within 2 business days.
                  </p>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-3.5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-semibold text-emerald-200 mb-1">Full Name</label>
                      <input
                        required
                        type="text"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        placeholder="e.g. Ramesh Narayanan"
                        className="w-full px-3 py-2 text-xs rounded-xl bg-emerald-950/80 border border-emerald-700 text-white placeholder-emerald-500 focus:outline-hidden focus:border-amber-400"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-emerald-200 mb-1">Email Address</label>
                      <input
                        required
                        type="email"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        placeholder="ramesh@example.com"
                        className="w-full px-3 py-2 text-xs rounded-xl bg-emerald-950/80 border border-emerald-700 text-white placeholder-emerald-500 focus:outline-hidden focus:border-amber-400"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-semibold text-emerald-200 mb-1">Target City</label>
                      <input
                        required
                        type="text"
                        value={formData.city}
                        onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                        placeholder="e.g. Melbourne"
                        className="w-full px-3 py-2 text-xs rounded-xl bg-emerald-950/80 border border-emerald-700 text-white placeholder-emerald-500 focus:outline-hidden focus:border-amber-400"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-emerald-200 mb-1">Country</label>
                      <input
                        required
                        type="text"
                        value={formData.country}
                        onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                        placeholder="e.g. Australia"
                        className="w-full px-3 py-2 text-xs rounded-xl bg-emerald-950/80 border border-emerald-700 text-white placeholder-emerald-500 focus:outline-hidden focus:border-amber-400"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-emerald-200 mb-1">Message / Proposal</label>
                    <textarea
                      rows={3}
                      value={formData.message}
                      onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                      placeholder="Tell us about your hospitality background, proposed venue location, or investment timeline..."
                      className="w-full px-3 py-2 text-xs rounded-xl bg-emerald-950/80 border border-emerald-700 text-white placeholder-emerald-500 focus:outline-hidden focus:border-amber-400"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-emerald-950 font-black text-xs uppercase tracking-wider shadow-lg flex items-center justify-center gap-2 cursor-pointer transition-colors"
                  >
                    <Send className="w-4 h-4" /> Submit Partnership Application
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// 7. TESTIMONIALS BLOCK: Global Guest Love
// ─────────────────────────────────────────────────────────────────────────────
export function SaravanaBhavanTestimonialsBlock({ block = {}, onUpdate, previewMode }) {
  const [selectedId, setSelectedId] = useState(null);

  const updateField = (field, value) => {
    if (!onUpdate) return;
    if (typeof onUpdate === "function") {
      onUpdate((prev) => ({ ...(prev || block), [field]: value }));
    }
  };

  const REVIEWS = [
    {
      id: "rev-1",
      author: "Anand Ramanathan",
      location: "London, United Kingdom",
      review: "Sitting in Wembley eating the 14 Mini Sambar Idli took me straight back to my childhood days in Mylapore. The consistency of flavor, the warmth of the sambar, and the filter coffee are identical across 4,000 miles!",
      rating: 5,
      date: "Visited March 2026"
    },
    {
      id: "rev-2",
      author: "Claire & Pierre Moreau",
      location: "Paris, France",
      review: "Whenever we are near Gare du Nord, Saravana Bhavan is our mandatory lunch stop. The Rava Onion Dosa is so delightfully crisp and the coconut chutneys are heavenly. Best vegetarian food in Paris by far!",
      rating: 5,
      date: "Visited February 2026"
    },
    {
      id: "rev-3",
      author: "Sangeetha Krishnan",
      location: "San Jose, California",
      review: "Hands down the gold standard of South Indian food in North America. The ghee roast dosa actually smells of real pure cow ghee, and their South Indian thali meals are unmatched anywhere in the Bay Area.",
      rating: 5,
      date: "Visited January 2026"
    },
    {
      id: "rev-4",
      author: "Tariq Al Nuaimi",
      location: "Dubai, UAE",
      review: "For over 20 years, my family has been regular diners at the Karama branch. From their poori masala in the morning to curd rice and filter kaapi in the evening, the purity and taste never change.",
      rating: 5,
      date: "Visited March 2026"
    }
  ];

  return (
    <section className="py-16 px-4 sm:px-8 bg-[#fdfbf7] text-slate-900 border-b border-amber-900/15">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-10">
          <div className="mb-3 flex justify-center">
            <ToolkitText
              id="sb-test-badge"
              label="Badge"
              value={block.badgeText ?? "Global Diners Love · Verified Reviews"}
              onChange={(v) => updateField("badgeText", v)}
              align={block.badgeAlign || "center"}
              onAlignChange={(a) => updateField("badgeAlign", a)}
              color={block.badgeColor || "#065f46"}
              onColorChange={(c) => updateField("badgeColor", c)}
              scale={block.badgeScale || 1}
              onScaleChange={(s) => updateField("badgeScale", s)}
              position={block.badgePos || null}
              onPositionChange={(p) => updateField("badgePos", p)}
              isSelected={!previewMode && selectedId === "sb-test-badge"}
              onSelect={setSelectedId}
              previewMode={previewMode}
              singleLine
              tag="span"
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-100 border border-emerald-300 text-emerald-800 text-xs font-bold uppercase tracking-widest"
            />
          </div>

          <div className="w-full flex justify-center">
            <ToolkitText
              id="sb-test-title"
              label="Title"
              value={block.title ?? "Treasured Across 5 Continents"}
              onChange={(v) => updateField("title", v)}
              align={block.titleAlign || "center"}
              onAlignChange={(a) => updateField("titleAlign", a)}
              color={block.titleColor || "#0f172a"}
              onColorChange={(c) => updateField("titleColor", c)}
              scale={block.titleScale || 1}
              onScaleChange={(s) => updateField("titleScale", s)}
              position={block.titlePos || null}
              onPositionChange={(p) => updateField("titlePos", p)}
              isSelected={!previewMode && selectedId === "sb-test-title"}
              onSelect={setSelectedId}
              previewMode={previewMode}
              singleLine
              tag="h2"
              className="text-3xl sm:text-4xl md:text-5xl font-black text-slate-900 tracking-tight font-serif"
            />
          </div>

          <div className="w-full flex justify-center mt-2">
            <ToolkitText
              id="sb-test-desc"
              label="Description"
              value={block.description ?? "Read what food lovers, families, and global travellers say about their Saravanaa Bhavan moments."}
              onChange={(v) => updateField("description", v)}
              align={block.descriptionAlign || "center"}
              onAlignChange={(a) => updateField("descriptionAlign", a)}
              color={block.descriptionColor || "#475569"}
              onColorChange={(c) => updateField("descriptionColor", c)}
              scale={block.descriptionScale || 1}
              onScaleChange={(s) => updateField("descriptionScale", s)}
              position={block.descriptionPos || null}
              onPositionChange={(p) => updateField("descriptionPos", p)}
              isSelected={!previewMode && selectedId === "sb-test-desc"}
              onSelect={setSelectedId}
              previewMode={previewMode}
              singleLine={false}
              tag="p"
              className="text-slate-600 text-sm sm:text-base max-w-2xl mx-auto"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {REVIEWS.map((r) => (
            <div
              key={r.id}
              className="p-6 rounded-3xl bg-white border border-slate-200/90 shadow-xs hover:shadow-xl hover:border-emerald-400 transition-all duration-300 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center gap-1 mb-3 text-amber-400">
                  {[...Array(r.rating)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-amber-400" />
                  ))}
                </div>
                <ToolkitText
                  id={`sb-rev-${r.id}-quote`}
                  label="Review Text"
                  value={block[`rev_${r.id}_quote`] ?? `“${r.review}”`}
                  onChange={(v) => updateField(`rev_${r.id}_quote`, v)}
                  align={block[`rev_${r.id}_quote_align`] || "left"}
                  onAlignChange={(a) => updateField(`rev_${r.id}_quote_align`, a)}
                  color={block[`rev_${r.id}_quote_color`] || "#475569"}
                  onColorChange={(c) => updateField(`rev_${r.id}_quote_color`, c)}
                  scale={block[`rev_${r.id}_quote_scale`] || 1}
                  onScaleChange={(s) => updateField(`rev_${r.id}_quote_scale`, s)}
                  position={block[`rev_${r.id}_quote_pos`] || null}
                  onPositionChange={(p) => updateField(`rev_${r.id}_quote_pos`, p)}
                  isSelected={!previewMode && selectedId === `sb-rev-${r.id}-quote`}
                  onSelect={setSelectedId}
                  previewMode={previewMode}
                  singleLine={false}
                  tag="p"
                  className="text-xs text-slate-600 italic leading-relaxed mb-4"
                />
              </div>

              <div className="pt-3 border-t border-slate-100">
                <ToolkitText
                  id={`sb-rev-${r.id}-author`}
                  label="Author"
                  value={block[`rev_${r.id}_author`] ?? r.author}
                  onChange={(v) => updateField(`rev_${r.id}_author`, v)}
                  align={block[`rev_${r.id}_author_align`] || "left"}
                  onAlignChange={(a) => updateField(`rev_${r.id}_author_align`, a)}
                  color={block[`rev_${r.id}_author_color`] || "#0f172a"}
                  onColorChange={(c) => updateField(`rev_${r.id}_author_color`, c)}
                  scale={block[`rev_${r.id}_author_scale`] || 1}
                  onScaleChange={(s) => updateField(`rev_${r.id}_author_scale`, s)}
                  position={block[`rev_${r.id}_author_pos`] || null}
                  onPositionChange={(p) => updateField(`rev_${r.id}_author_pos`, p)}
                  isSelected={!previewMode && selectedId === `sb-rev-${r.id}-author`}
                  onSelect={setSelectedId}
                  previewMode={previewMode}
                  singleLine
                  tag="div"
                  className="font-bold text-xs text-slate-900"
                />
                <ToolkitText
                  id={`sb-rev-${r.id}-loc`}
                  label="Location"
                  value={block[`rev_${r.id}_loc`] ?? r.location}
                  onChange={(v) => updateField(`rev_${r.id}_loc`, v)}
                  align={block[`rev_${r.id}_loc_align`] || "left"}
                  onAlignChange={(a) => updateField(`rev_${r.id}_loc_align`, a)}
                  color={block[`rev_${r.id}_loc_color`] || "#047857"}
                  onColorChange={(c) => updateField(`rev_${r.id}_loc_color`, c)}
                  scale={block[`rev_${r.id}_loc_scale`] || 1}
                  onScaleChange={(s) => updateField(`rev_${r.id}_loc_scale`, s)}
                  position={block[`rev_${r.id}_loc_pos`] || null}
                  onPositionChange={(p) => updateField(`rev_${r.id}_loc_pos`, p)}
                  isSelected={!previewMode && selectedId === `sb-rev-${r.id}-loc`}
                  onSelect={setSelectedId}
                  previewMode={previewMode}
                  singleLine
                  tag="div"
                  className="text-[11px] text-emerald-700 font-semibold"
                />
                <div className="text-[10px] text-slate-400 mt-0.5">{r.date}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
