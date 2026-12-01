import { createContext, useContext, useState, useEffect, useRef } from "react";
import CustomColorButton from "../components/CustomColorButton.jsx";
import { TYPE_TEMPLATE_CONTENT } from "../typeTemplatesData.js";
import {
  Copy, Trash2, Image as ImageIcon, ChevronUp, ChevronDown, UtensilsCrossed,
  Space, AlignLeft, AlignCenter, AlignRight, Move, Sparkles, Check,
  Palette, Tablet, Cloud, Tag, Dumbbell, Crown, Menu, Maximize2,
  Utensils, HeartPulse, Building2, GraduationCap, Heart, Camera,
  Scale, Flower2, Coffee, Cake, AlertCircle, Smartphone, Monitor,
  Search, ArrowRight, Download, ShieldCheck, Pin, Video, ClipboardList,
  FileText, Upload, Lock, Unlock, Anchor, LogOut, ShoppingBag,
  TextCursorInput, CodeXml, Clapperboard, FileSignature, Settings,
  MoreVertical, Grid3x3, FileCog, Mic, FolderOpen, LayoutGrid,
  MapPin, Undo2, Redo2, MonitorSmartphone, Link2, UserPlus, Pencil,
  Code2, Triangle, X, Send, Clock, Eye, Images, Plus, GripVertical,
  ChevronsUpDown, List, GalleryHorizontal, RectangleHorizontal, Minus,
  Share2, SquareDashedBottom, Users, Frame, Youtube, Calendar,
  ChevronLeft, ChevronRight, Instagram, Facebook, Twitter, Linkedin,
  RotateCcw, RotateCw, SlidersHorizontal, CaseUpper, CheckCircle2,
  Layers, User, KeyRound, UserCheck, Crop
} from "lucide-react";

export function isBgColorLight(hex) {
  if (!hex || hex === "transparent") return false;
  let c = String(hex).replace("#", "").trim();
  if (c.length === 3) c = c.split("").map((x) => x + x).join("");
  if (c.length !== 6) return false;
  const r = parseInt(c.substring(0, 2), 16);
  const g = parseInt(c.substring(2, 4), 16);
  const b = parseInt(c.substring(4, 6), 16);
  if (isNaN(r) || isNaN(g) || isNaN(b)) return false;
  const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return lum > 0.65;
}
// Helper to determine if a background color is dark
export function isDarkColor(hex) {
  if (!hex || typeof hex !== "string") return false;
  let c = hex.replace("#", "").trim();
  if (c.length === 3) c = c[0] + c[0] + c[1] + c[1] + c[2] + c[2];
  if (c.length !== 6) return false;
  const r = parseInt(c.substr(0, 2), 16);
  const g = parseInt(c.substr(2, 2), 16);
  const b = parseInt(c.substr(4, 2), 16);
  return (r * 299 + g * 587 + b * 114) / 1000 < 140;
}

export const THEME_FONTS = [
  {
    id: "google-sans",
    name: "Simple",
    family: "'Google Sans', Roboto, sans-serif",
    category: "Modern Sans",
    preview: "Ag",
    desc: "Clean & balanced default",
  },
  {
    id: "playfair",
    name: "Aristotle",
    family: "'Playfair Display', Georgia, serif",
    category: "Editorial Serif",
    preview: "Ag",
    desc: "Sophisticated luxury serif",
  },
  {
    id: "poppins",
    name: "Vision",
    family: "'Poppins', sans-serif",
    category: "Geometric Sans",
    preview: "Ag",
    desc: "Contemporary, crisp & rounded",
  },
  {
    id: "montserrat",
    name: "Impression",
    family: "'Montserrat', sans-serif",
    category: "Display Sans",
    preview: "Ag",
    desc: "Bold & confident display",
  },
  {
    id: "lora",
    name: "Level",
    family: "'Lora', Georgia, serif",
    category: "Warm Serif",
    preview: "Ag",
    desc: "Classic warm editorial",
  },
  {
    id: "space-grotesk",
    name: "Diplomat",
    family: "'Space Grotesk', monospace, sans-serif",
    category: "Tech Grotesk",
    preview: "Ag",
    desc: "Distinctive & technical",
  },
  {
    id: "cinzel",
    name: "Cinzel",
    family: "'Cinzel', Georgia, serif",
    category: "Grand Headline",
    preview: "Ag",
    desc: "Classical monument capitals",
  },
  {
    id: "outfit",
    name: "Outfit",
    family: "'Outfit', sans-serif",
    category: "Modern Clean",
    preview: "Ag",
    desc: "Trendy, sleek geometric",
  },
];

export const TITLE_SIZE_PRESETS = [
  { label: "Small", value: 38 },
  { label: "Normal", value: 56 },
  { label: "Large", value: 70 },
  { label: "XL", value: 84 },
];

export const FONT_WEIGHT_OPTIONS = [
  { label: "Light", value: "300" },
  { label: "Regular", value: "400" },
  { label: "Medium", value: "500" },
  { label: "SemiBold", value: "600" },
  { label: "Bold", value: "700" },
];

export const BODY_SIZE_PRESETS = [
  { label: "Compact", value: "text-sm", desc: "14px" },
  { label: "Standard", value: "text-base", desc: "16px" },
  { label: "Relaxed", value: "text-lg", desc: "18px" },
];

// Resolves true if the image URL actually loads (used so a template never
// inserts a broken photo into the site).
export const probeImage = (url, timeoutMs = 7000) =>
  new Promise((resolve) => {
    const img = new Image();
    const t = setTimeout(() => resolve(false), timeoutMs);
    img.onload = () => { clearTimeout(t); resolve(true); };
    img.onerror = () => { clearTimeout(t); resolve(false); };
    img.src = url;
  });

// Photo thumbnail for a Website Template card. Shows a real photo with a
// colour-matched overlay; falls back to the swatch gradient if the image fails.
export const TemplateThumb = ({ tpl, isActive }) => {
  const [failed, setFailed] = useState(false);
  const TplIcon = tpl.icon;
  const gradient = `linear-gradient(135deg, ${tpl.swatches[0]} 0%, ${tpl.swatches[1]} 60%, ${tpl.swatches[2]} 100%)`;
  return (
    <div className="relative h-24 w-full overflow-hidden" style={{ background: gradient }}>
      {tpl.image && !failed && (
        <img
          src={tpl.image}
          alt={tpl.name}
          width="320"
          height="96"
          loading="lazy"
          draggable={false}
          onError={() => setFailed(true)}
          style={{ aspectRatio: "10 / 3" }}
          className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-110"
        />
      )}
      <div
        className="absolute inset-0"
        style={{
          background: `linear-gradient(180deg, rgba(0,0,0,0.05) 30%, rgba(0,0,0,0.55) 100%), linear-gradient(135deg, ${tpl.swatches[1]}33 0%, transparent 60%)`,
        }}
      />
      <span
        className="absolute top-2 left-2 w-7 h-7 rounded-full bg-white/95 backdrop-blur flex items-center justify-center shadow-md"
        style={{ fontFamily: (THEME_FONTS.find((f) => f.id === tpl.font) || {}).family }}
      >
        {TplIcon && <TplIcon className="w-3.5 h-3.5 text-slate-800" />}
      </span>
      {isActive ? (
        <div className="absolute top-2 right-2 w-5 h-5 rounded-full bg-white flex items-center justify-center shadow-md">
          <Check className="w-3 h-3 text-slate-900 stroke-[3]" />
        </div>
      ) : (
        <span className="absolute top-2 right-2 px-1.5 py-0.5 rounded-full bg-black/40 backdrop-blur text-[9px] font-semibold text-white opacity-0 group-hover:opacity-100 transition-opacity">
          Apply
        </span>
      )}
      <div className="absolute bottom-2 left-2 right-2 flex items-center justify-between">
        <span className="px-1.5 py-0.5 rounded-full bg-white/90 text-[9px] font-bold uppercase tracking-wide text-slate-700 truncate max-w-[70%]">
          {tpl.category}
        </span>
        <span className="flex items-center -space-x-1 shrink-0">
          {tpl.swatches.map((c, i) => (
            <span key={i} className="w-3 h-3 rounded-full border border-white shadow-sm" style={{ background: c }} />
          ))}
        </span>
      </div>
    </div>
  );
};

// Row of small photo thumbnails shown inside each Website Template card.
export const TemplateMiniStrip = ({ tpl }) => {
  const [bad, setBad] = useState({});
  const shots = (tpl.gallery || []).map((u) => u.replace(/w=900/, "w=240"));
  if (!shots.length) return null;
  return (
    <div className="flex items-center gap-1 mt-2">
      {shots.map((src, i) =>
        bad[i] ? null : (
          <img
            key={i}
            src={src}
            alt=""
            width="64"
            height="32"
            loading="lazy"
            draggable={false}
            onError={() => setBad((b) => ({ ...b, [i]: true }))}
            style={{ aspectRatio: "2 / 1" }}
            className="h-8 flex-1 min-w-0 rounded-md object-cover border border-slate-200/80 bg-slate-100"
          />
        )
      )}
    </div>
  );
};


// Topic-specific content for every Website Template, so clicking a template
// shows ONLY content related to that business (hero text, buttons, welcome
// copy, info section) instead of leftover text from another topic.
export const WEBSITE_TEMPLATE_CONTENT = {
  restaurant: {
    pageTitle: "Fresh Flavours. Unforgettable Evenings.",
    badgeText: "🍽️ Seasonal Menu · Freshly Prepared Daily",
    subtitle: "Handcrafted dishes, warm hospitality and a table waiting for you. Dine in, take away or host your next celebration with us.",
    primaryBtnText: "View Menu", secondaryBtnText: "Book a Table",
    spotlightTag: "Chef's Special", spotlightTitle: "Signature Tasting Menu",
    spotlightDesc: "A chef-curated five-course journey using local, seasonal produce.",
    spotlightInfo: "Open Daily · 11 AM – 11 PM", spotlightAction: "Reserve Table →",
    welcome: "Welcome — from slow-roasted classics to house-made desserts, every plate is prepared fresh with care. Come hungry, leave happy.",
    showcase: "cafe-menu",
    hoursTitle: "Opening Hours",
    hours: [
      { day: "Lunch", time: "Monday – Sunday: 11:30 AM – 3:00 PM" },
      { day: "Dinner", time: "Monday – Sunday: 6:30 PM – 11:00 PM" },
      { day: "Weekend Brunch", time: "Saturday & Sunday: 9:00 AM – 1:00 PM" },
    ],
  },
  fitness: {
    pageTitle: "Train Harder. Get Stronger.",
    badgeText: "💪 Personal Training · Group Classes · 24/7 Access",
    subtitle: "Modern equipment, expert coaches and programs built around your goals — from first workout to personal best.",
    primaryBtnText: "Join Now", secondaryBtnText: "Book a Free Trial",
    spotlightTag: "This Week", spotlightTitle: "30-Day Transformation Challenge",
    spotlightDesc: "Coached workouts, meal guidance and weekly progress check-ins.",
    spotlightInfo: "Starts Every Monday", spotlightAction: "Start Challenge →",
    welcome: "Welcome — whether you want to lose weight, build muscle or simply feel better, our trainers will build a plan that fits your life.",
    hoursTitle: "Class Schedule & Gym Hours",
    hours: [
      { day: "Strength & Conditioning", time: "Mon – Fri: 6:00 AM & 6:00 PM" },
      { day: "HIIT & Cardio Classes", time: "Mon – Sat: 7:00 AM & 7:30 PM" },
      { day: "Open Gym Floor", time: "24 Hours / 7 Days for Members" },
    ],
  },
  medical: {
    pageTitle: "Compassionate Care. Clinical Excellence.",
    badgeText: "🩺 Board-Certified Doctors · 24/7 Emergency Care",
    subtitle: "Expert specialists, modern diagnostics and personal attention for you and your family — whenever you need us.",
    primaryBtnText: "Book Appointment", secondaryBtnText: "Our Doctors",
    spotlightTag: "Health Check", spotlightTitle: "Complete Health Screening",
    spotlightDesc: "Full-body checkup with lab tests, ECG and a specialist consultation.",
    spotlightInfo: "Open 24 Hours · Emergency 24/7", spotlightAction: "Book Checkup →",
    welcome: "Welcome — compassionate, board-certified care whenever you need it, day or night. Our specialists are here for every stage of your health.",
    showcase: "hospital-doctors",
    hoursTitle: "Department Hours & Emergency",
    hours: [
      { day: "Emergency & ICU", time: "24 Hours / 365 Days" },
      { day: "Specialist Outpatient Clinics", time: "Monday – Saturday: 8:00 AM – 8:00 PM" },
      { day: "Laboratory & Diagnostic Imaging", time: "24/7 Continuous Service" },
    ],
  },
  "real-estate": {
    pageTitle: "Find a Place You'll Love to Call Home.",
    badgeText: "🏡 Premium Homes · Apartments · Commercial Spaces",
    subtitle: "Browse hand-picked properties, schedule private viewings and get honest advice from local property experts.",
    primaryBtnText: "Browse Properties", secondaryBtnText: "Schedule a Viewing",
    spotlightTag: "Featured Listing", spotlightTitle: "3 BHK Skyline Residence",
    spotlightDesc: "Spacious layout, panoramic views, covered parking and clubhouse access.",
    spotlightInfo: "Ready to Move In", spotlightAction: "View Details →",
    welcome: "Welcome — whether you are buying, selling or renting, our agents guide you through every step with clear pricing and zero surprises.",
    hoursTitle: "Our Services & Office Hours",
    hours: [
      { day: "Buy & Sell Consultation", time: "Free · Book Any Day" },
      { day: "Property Viewings", time: "Monday – Sunday: 9:00 AM – 7:00 PM" },
      { day: "Legal & Documentation Help", time: "Monday – Saturday: 10:00 AM – 6:00 PM" },
    ],
  },
  agency: {
    pageTitle: "Bold Ideas. Brands People Remember.",
    badgeText: "✨ Branding · Web Design · Campaigns",
    subtitle: "We are a creative studio turning strategy into striking identities, websites and campaigns that get results.",
    primaryBtnText: "See Our Work", secondaryBtnText: "Start a Project",
    spotlightTag: "Case Study", spotlightTitle: "Rebrand That Doubled Engagement",
    spotlightDesc: "How a fresh identity and site redesign transformed a local brand.",
    spotlightInfo: "Read the Story", spotlightAction: "View Project →",
    welcome: "Welcome — we blend strategy, design and storytelling to help ambitious brands stand out. Let's build something people talk about.",
    hoursTitle: "What We Do",
    hours: [
      { day: "Brand Identity & Logo", time: "2 – 4 Weeks" },
      { day: "Website Design & Development", time: "4 – 8 Weeks" },
      { day: "Social & Campaign Creative", time: "Monthly Retainers Available" },
    ],
  },
  saas: {
    pageTitle: "Build Faster. Scale Smarter.",
    badgeText: "🚀 Trusted by 10,000+ Teams Worldwide",
    subtitle: "The all-in-one platform that automates your workflow, connects your tools and gives your team real-time insight.",
    primaryBtnText: "Start Free Trial", secondaryBtnText: "Watch Demo",
    spotlightTag: "New Release", spotlightTitle: "AI Assistant 2.0",
    spotlightDesc: "Automate reports, summaries and repetitive tasks in one click.",
    spotlightInfo: "No Credit Card Required", spotlightAction: "Try It Free →",
    welcome: "Welcome — get set up in minutes, integrate with the tools you already use and watch your team's productivity grow.",
    showcase: "saas-cloud",
    hoursTitle: "Platform Status & Support",
    hours: [
      { day: "API & Core Platform", time: "99.99% Uptime · Operational" },
      { day: "Customer Support", time: "24/7 Live Chat & Email" },
      { day: "Integrations Available", time: "200+ Apps Connected" },
    ],
  },
  portfolio: {
    pageTitle: "Hi, I'm a Designer & Storyteller.",
    badgeText: "📷 Available for Freelance & Collaborations",
    subtitle: "A curated collection of my recent projects — photography, branding and visual stories made with care.",
    primaryBtnText: "View Portfolio", secondaryBtnText: "Get in Touch",
    spotlightTag: "Featured Project", spotlightTitle: "Coastal Editorial Series",
    spotlightDesc: "A visual story shot over three weeks along the coastline.",
    spotlightInfo: "2026 · Photography", spotlightAction: "View Project →",
    welcome: "Welcome — I create thoughtful, minimal work for brands and people with a story to tell. Have a look around and say hello.",
    hoursTitle: "Services & Availability",
    hours: [
      { day: "Brand & Visual Identity", time: "Taking New Projects" },
      { day: "Photography & Editorial", time: "Bookings Open for Next Month" },
      { day: "Website Design", time: "Limited Slots Available" },
    ],
  },
  law: {
    pageTitle: "Trusted Legal Counsel. Proven Results.",
    badgeText: "⚖️ Experienced Attorneys · Confidential Consultations",
    subtitle: "Clear advice and strong representation in corporate, family, property and civil matters — protecting what matters most.",
    primaryBtnText: "Book Consultation", secondaryBtnText: "Practice Areas",
    spotlightTag: "Free Consultation", spotlightTitle: "Speak With an Attorney",
    spotlightDesc: "A confidential first meeting to understand your case and options.",
    spotlightInfo: "Mon – Sat · 10 AM – 6 PM", spotlightAction: "Book Now →",
    welcome: "Welcome — for over two decades our firm has guided individuals and businesses through complex legal matters with integrity and care.",
    hoursTitle: "Practice Areas & Office Hours",
    hours: [
      { day: "Corporate & Contract Law", time: "By Appointment" },
      { day: "Family & Property Matters", time: "Monday – Saturday: 10:00 AM – 6:00 PM" },
      { day: "Civil & Criminal Litigation", time: "24/7 Urgent Legal Helpline" },
    ],
  },
  "beauty-spa": {
    pageTitle: "Relax. Refresh. Glow.",
    badgeText: "🌿 Spa Therapies · Skincare · Hair & Beauty",
    subtitle: "Step into a calm, botanical retreat where every treatment is tailored to help you unwind and feel beautiful.",
    primaryBtnText: "Book a Treatment", secondaryBtnText: "View Services",
    spotlightTag: "Signature Ritual", spotlightTitle: "Aromatherapy Massage & Facial",
    spotlightDesc: "90 minutes of deep relaxation with natural oils and herbal steam.",
    spotlightInfo: "Open Daily · 9 AM – 8 PM", spotlightAction: "Reserve Now →",
    welcome: "Welcome — our therapists use gentle, natural products to restore your skin, calm your mind and leave you glowing.",
    hoursTitle: "Treatments & Opening Hours",
    hours: [
      { day: "Massage & Body Therapies", time: "Daily: 9:00 AM – 8:00 PM" },
      { day: "Facials & Skincare", time: "Daily: 10:00 AM – 7:00 PM" },
      { day: "Hair, Nails & Bridal Packages", time: "By Appointment" },
    ],
  },
  fashion: {
    pageTitle: "New Season. New Style.",
    badgeText: "🛍️ Free Shipping Over $50 · Easy Returns",
    subtitle: "Discover the latest collections, timeless essentials and limited-edition pieces made to fit your style.",
    primaryBtnText: "Shop Collection", secondaryBtnText: "New Arrivals",
    spotlightTag: "Just Dropped", spotlightTitle: "The Autumn Edit",
    spotlightDesc: "Layered knits, tailored coats and rich seasonal colours.",
    spotlightInfo: "Limited Stock", spotlightAction: "Shop Now →",
    welcome: "Welcome — carefully curated fashion for every occasion. Enjoy fast delivery, easy exchanges and personal styling help.",
    hoursTitle: "Store Info & Delivery",
    hours: [
      { day: "Flagship Store", time: "Monday – Sunday: 10:00 AM – 9:00 PM" },
      { day: "Standard Delivery", time: "2 – 4 Working Days" },
      { day: "Returns & Exchanges", time: "Free within 30 Days" },
    ],
  },
  education: {
    pageTitle: "Learn Today. Lead Tomorrow.",
    badgeText: "🎓 Admissions Open · Expert Teachers · Small Batches",
    subtitle: "A supportive learning community with proven courses, experienced faculty and personal guidance for every student.",
    primaryBtnText: "Apply Now", secondaryBtnText: "Explore Courses",
    spotlightTag: "Admissions", spotlightTitle: "New Batches Starting Soon",
    spotlightDesc: "Limited seats for the upcoming term with scholarship options.",
    spotlightInfo: "Apply Before the Deadline", spotlightAction: "Enroll Today →",
    welcome: "Welcome — from foundation programs to advanced courses, our teachers help every learner build confidence and real skills.",
    hoursTitle: "Programs & Timings",
    hours: [
      { day: "Primary & Middle Programs", time: "Monday – Friday: 8:30 AM – 2:30 PM" },
      { day: "Senior & Career Courses", time: "Monday – Saturday: 9:00 AM – 5:00 PM" },
      { day: "Admissions Office", time: "Monday – Saturday: 9:00 AM – 4:00 PM" },
    ],
  },
  nonprofit: {
    pageTitle: "Together, We Can Change Lives.",
    badgeText: "💚 100% of Your Donation Reaches Those in Need",
    subtitle: "Join our community of volunteers and supporters providing food, education and care to families who need it most.",
    primaryBtnText: "Donate Now", secondaryBtnText: "Become a Volunteer",
    spotlightTag: "Current Campaign", spotlightTitle: "Back-to-School Drive",
    spotlightDesc: "Help us provide books, uniforms and supplies to 1,000 children.",
    spotlightInfo: "Goal: 1,000 Children", spotlightAction: "Give Today →",
    welcome: "Welcome — every contribution, big or small, helps us reach more people. Thank you for being part of the change.",
    hoursTitle: "How You Can Help",
    hours: [
      { day: "Make a Donation", time: "One-time or Monthly" },
      { day: "Volunteer With Us", time: "Weekends & Weekday Evenings" },
      { day: "Partner as an Organisation", time: "Contact Our Team" },
    ],
  },
};

// Full-look Website Templates: one click applies a matched header theme,
// hero theme, font, weight, sizing & text colour combo for a given business topic.
export const WEBSITE_TEMPLATES = [
  {
    id: "restaurant",
    image: "https://images.pexels.com/photos/5374014/pexels-photo-5374014.jpeg?auto=compress&cs=tinysrgb&w=640",
    gallery: ["https://images.pexels.com/photos/5374014/pexels-photo-5374014.jpeg?auto=compress&cs=tinysrgb&w=900", "https://images.unsplash.com/photo-1490645935967-10de6ba17061?auto=format&fit=crop&w=900&q=75", "https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=900&q=75"],
    name: "Restaurant & Café",
    category: "Food & Dining",
    icon: Utensils,
    desc: "Warm ivory tones, espresso accents & inviting serif type",
    headerTheme: "warm-cafe",
    heroTheme: "sunset",
    font: "lora",
    titleSize: 64,
    fontWeight: "500",
    bodySize: "text-base",
    textColor: "#2e190e",
    siteBgColor: "#fbf7ee",
    swatches: ["#fbf7ee", "#8b4513", "#c2410c"],
  },
  {
    // A distinct look from "restaurant" so sites created as a Cafe (Home's
    // "cafe" business type) only ever see coffee/bakery-appropriate photos
    // and combos here — not the grill/skewer imagery used for full-service
    // restaurants.
    id: "cafe",
    image: "https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&w=640&q=75",
    gallery: ["https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&w=900&q=75", "https://images.unsplash.com/photo-1447933601403-0c6688de566e?auto=format&fit=crop&w=900&q=75", "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=900&q=75"],
    name: "Cafe & Coffee House",
    category: "Food & Dining",
    icon: Coffee,
    desc: "Cosy latte tones, warm wood accents & a relaxed cafe feel",
    headerTheme: "warm-cafe",
    heroTheme: "sunset",
    font: "lora",
    titleSize: 60,
    fontWeight: "500",
    bodySize: "text-base",
    textColor: "#2e190e",
    siteBgColor: "#fdf8f0",
    swatches: ["#fdf8f0", "#6f4e37", "#c2853d"],
  },
  {
    // Distinct from "restaurant" and "cafe" so sites created as a Bakery
    // only ever see cake/bread/pastry-appropriate photos here — not grill
    // or coffee-shop imagery.
    id: "bakery",
    image: "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=640&q=75",
    gallery: ["https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=900&q=75", "https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=900&q=75", "https://images.unsplash.com/photo-1587314168485-3236d6710814?auto=format&fit=crop&w=900&q=75"],
    name: "Bakery & Patisserie",
    category: "Food & Dining",
    icon: Cake,
    desc: "Soft cream tones, buttery gold accents & a handcrafted bakery feel",
    headerTheme: "warm-cafe",
    heroTheme: "sunset",
    font: "lora",
    titleSize: 60,
    fontWeight: "500",
    bodySize: "text-base",
    textColor: "#4a2c1a",
    siteBgColor: "#fdf6ea",
    swatches: ["#fdf6ea", "#a9713a", "#e8b04b"],
  },
  {
    // Elegant/upscale look for fine-dine & 5-star restaurant sites — plated
    // dishes and candlelit ambience instead of casual grill/cafe photos.
    id: "fine-dine",
    image: "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=640&q=75",
    gallery: ["https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=900&q=75", "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=900&q=75", "https://images.unsplash.com/photo-1550966871-3ed3cdb5ed0c?auto=format&fit=crop&w=900&q=75"],
    name: "Fine Dine & Luxury Restaurant",
    category: "Food & Dining",
    icon: Crown,
    desc: "Deep charcoal tones, gold accents & an elegant, refined serif type",
    headerTheme: "warm-cafe",
    heroTheme: "sunset",
    font: "lora",
    titleSize: 60,
    fontWeight: "500",
    bodySize: "text-base",
    textColor: "#f5e6d3",
    siteBgColor: "#171310",
    swatches: ["#171310", "#b8860b", "#f5e6d3"],
  },
  {
    // North Indian tandoor/curry-house look — kebabs, tandoori & rich
    // gravies instead of generic "restaurant" photos.
    id: "north-indian",
    image: "https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=640&q=75",
    gallery: ["https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=900&q=75", "https://images.unsplash.com/photo-1565557623262-b51c2513a641?auto=format&fit=crop&w=900&q=75", "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=900&q=75"],
    name: "North Indian & Tandoor",
    category: "Food & Dining",
    icon: Utensils,
    desc: "Rich saffron & terracotta tones with a bold, spice-market feel",
    headerTheme: "warm-cafe",
    heroTheme: "sunset",
    font: "lora",
    titleSize: 60,
    fontWeight: "500",
    bodySize: "text-base",
    textColor: "#3f1d0a",
    siteBgColor: "#fdf3e3",
    swatches: ["#fdf3e3", "#c2410c", "#7a1f1f"],
  },
  {
    // South Indian look — dosa/idli/banana-leaf photography, fresh green &
    // gold palette instead of generic north-Indian/grill imagery.
    id: "south-indian",
    image: "https://images.unsplash.com/photo-1668236543090-82eba5ee5976?auto=format&fit=crop&w=640&q=75",
    gallery: ["https://images.unsplash.com/photo-1668236543090-82eba5ee5976?auto=format&fit=crop&w=900&q=75", "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=900&q=75", "https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?auto=format&fit=crop&w=900&q=75"],
    name: "South Indian & Banana Leaf",
    category: "Food & Dining",
    icon: UtensilsCrossed,
    desc: "Fresh banana-leaf green & temple-gold tones with a traditional feel",
    headerTheme: "warm-cafe",
    heroTheme: "sunset",
    font: "lora",
    titleSize: 60,
    fontWeight: "500",
    bodySize: "text-base",
    textColor: "#1a2e05",
    siteBgColor: "#f6faec",
    swatches: ["#f6faec", "#4d7c0f", "#c99a2e"],
  },
  {
    id: "fitness",
    image: "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=640&q=75",
    gallery: ["https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=900&q=75", "https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=900&q=75", "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?auto=format&fit=crop&w=900&q=75"],
    name: "Fitness & Gym",
    category: "Health & Fitness",
    icon: Dumbbell,
    desc: "High-contrast dark studio with bold, energetic display type",
    headerTheme: "dark-studio",
    heroTheme: "cyber-slate",
    font: "montserrat",
    titleSize: 72,
    fontWeight: "700",
    bodySize: "text-base",
    textColor: "#0f172a",
    siteBgColor: "#ffffff",
    swatches: ["#090d16", "#06b6d4", "#ffffff"],
  },
  {
    id: "medical",
    image: "https://images.unsplash.com/photo-1517120026326-d87759a7b63b?auto=format&fit=crop&w=640&q=75",
    gallery: ["https://images.unsplash.com/photo-1517120026326-d87759a7b63b?auto=format&fit=crop&w=900&q=75", "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=900&q=75", "https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&w=900&q=75"],
    name: "Medical & Healthcare",
    category: "Health & Wellness",
    icon: HeartPulse,
    desc: "Clean, trustworthy minimal look with calm oceanic hero",
    headerTheme: "minimal",
    heroTheme: "ocean",
    font: "google-sans",
    titleSize: 52,
    fontWeight: "400",
    bodySize: "text-base",
    textColor: "#1f2937",
    siteBgColor: "#f0fdfa",
    swatches: ["#ffffff", "#0369a1", "#0d9488"],
  },
  {
    id: "real-estate",
    image: "https://images.unsplash.com/photo-1487958449943-2429e8be8625?auto=format&fit=crop&w=640&q=75",
    gallery: ["https://images.unsplash.com/photo-1487958449943-2429e8be8625?auto=format&fit=crop&w=900&q=75", "https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=900&q=75", "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=900&q=75"],
    name: "Real Estate & Property",
    category: "Property",
    icon: Building2,
    desc: "Frosted glass header over a bright, spacious light hero",
    headerTheme: "glass",
    heroTheme: "minimal-light",
    font: "montserrat",
    titleSize: 60,
    fontWeight: "600",
    bodySize: "text-base",
    textColor: "#0f172a",
    siteBgColor: "#ffffff",
    swatches: ["#ffffff", "#0f172a", "#e2e8f0"],
  },
  {
    // Hotel & Resort didn't have a dedicated look before and was falling
    // back to the full "show every category" grid — this gives it its own
    // single matched category like every other Home business type.
    id: "hotel",
    image: "https://images.unsplash.com/photo-1571003123894-1f0594d2b5d9?auto=format&fit=crop&w=640&q=75",
    gallery: ["https://images.unsplash.com/photo-1571003123894-1f0594d2b5d9?auto=format&fit=crop&w=900&q=75", "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=900&q=75", "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=900&q=75"],
    name: "Hotel & Resort",
    category: "Hospitality",
    icon: Building2,
    desc: "Coastal navy header with a bright, airy luxury-resort hero",
    headerTheme: "glass",
    heroTheme: "minimal-light",
    font: "playfair",
    titleSize: 64,
    fontWeight: "600",
    bodySize: "text-base",
    textColor: "#0b132b",
    siteBgColor: "#f7fafc",
    swatches: ["#f7fafc", "#0b132b", "#c9a875"],
  },
  {
    id: "agency",
    image: "https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=640&q=75",
    gallery: ["https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=900&q=75", "https://images.unsplash.com/photo-1497032628192-86f99bcd76bc?auto=format&fit=crop&w=900&q=75", "https://images.unsplash.com/photo-1465101162946-4377e57745c3?auto=format&fit=crop&w=900&q=75"],
    name: "Creative Agency",
    category: "Design & Agency",
    icon: Sparkles,
    desc: "Bold obsidian & indigo glow with striking geometric type",
    headerTheme: "dark-studio",
    heroTheme: "midnight",
    font: "space-grotesk",
    titleSize: 76,
    fontWeight: "700",
    bodySize: "text-base",
    textColor: "#0f172a",
    siteBgColor: "#ffffff",
    swatches: ["#090d16", "#4f46e5", "#ffffff"],
  },
  {
    id: "saas",
    image: "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=640&q=75",
    gallery: ["https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=900&q=75", "https://images.unsplash.com/photo-1461749280684-dccba630e2f6?auto=format&fit=crop&w=900&q=75", "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=900&q=75"],
    name: "SaaS & Tech Startup",
    category: "Technology",
    icon: Cloud,
    desc: "Sleek glass header with a futuristic cyan-neon tech hero",
    headerTheme: "glass",
    heroTheme: "cyber-slate",
    font: "outfit",
    titleSize: 60,
    fontWeight: "600",
    bodySize: "text-sm",
    textColor: "#0f172a",
    siteBgColor: "#ffffff",
    swatches: ["#ffffff", "#06b6d4", "#0f172a"],
  },
  {
    id: "portfolio",
    image: "https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=640&q=75",
    gallery: ["https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=900&q=75", "https://images.unsplash.com/photo-1497032628192-86f99bcd76bc?auto=format&fit=crop&w=900&q=75", "https://images.unsplash.com/photo-1557682250-33bd709cbe85?auto=format&fit=crop&w=900&q=75"],
    name: "Portfolio & Personal Brand",
    category: "Creative",
    icon: Camera,
    desc: "Refined minimal light theme with elegant editorial serif",
    headerTheme: "minimal",
    heroTheme: "minimal-light",
    font: "playfair",
    titleSize: 68,
    fontWeight: "500",
    bodySize: "text-base",
    textColor: "#000000",
    siteBgColor: "#ffffff",
    swatches: ["#ffffff", "#000000", "#e2e8f0"],
  },
  {
    id: "law",
    image: "https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&w=640&q=75",
    gallery: ["https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&w=900&q=75", "https://images.unsplash.com/photo-1521587760476-6c12a4b040da?auto=format&fit=crop&w=900&q=75", "https://images.unsplash.com/photo-1505664194779-8beaceb93744?auto=format&fit=crop&w=900&q=75"],
    name: "Law Firm & Legal",
    category: "Professional Services",
    icon: Scale,
    desc: "Authoritative dark studio header with a stately serif face",
    headerTheme: "dark-studio",
    heroTheme: "midnight",
    font: "cinzel",
    titleSize: 56,
    fontWeight: "500",
    bodySize: "text-base",
    textColor: "#0f172a",
    siteBgColor: "#ffffff",
    swatches: ["#090d16", "#c7d2fe", "#ffffff"],
  },
  {
    id: "beauty-spa",
    image: "https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=640&q=75",
    gallery: ["https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=900&q=75", "https://images.unsplash.com/photo-1544161515-4ab6ce6db874?auto=format&fit=crop&w=900&q=75", "https://images.unsplash.com/photo-1515377905703-c4788e51af15?auto=format&fit=crop&w=900&q=75"],
    name: "Beauty & Spa",
    category: "Wellness",
    icon: Flower2,
    desc: "Soft frosted glass header with a calming botanical hero",
    headerTheme: "glass",
    heroTheme: "botanical",
    font: "playfair",
    titleSize: 60,
    fontWeight: "400",
    bodySize: "text-base",
    textColor: "#1f2937",
    siteBgColor: "#f0fdf4",
    swatches: ["#f0fdf4", "#0f766e", "#fbbf24"],
  },
  {
    id: "fashion",
    image: "https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=640&q=75",
    gallery: ["https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=900&q=75", "https://images.unsplash.com/photo-1445205170230-053b83016050?auto=format&fit=crop&w=900&q=75", "https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=900&q=75"],
    name: "Fashion & Retail",
    category: "Retail",
    icon: Tag,
    desc: "High-fashion dark header with a vivid sunset runway hero",
    headerTheme: "dark-studio",
    heroTheme: "sunset",
    font: "montserrat",
    titleSize: 80,
    fontWeight: "700",
    bodySize: "text-sm",
    textColor: "#0f172a",
    siteBgColor: "#ffffff",
    swatches: ["#be123c", "#d97706", "#ffffff"],
  },
  {
    id: "education",
    image: "https://images.unsplash.com/photo-1503676260728-1c00da094a0b?auto=format&fit=crop&w=640&q=75",
    gallery: ["https://images.unsplash.com/photo-1503676260728-1c00da094a0b?auto=format&fit=crop&w=900&q=75", "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?auto=format&fit=crop&w=900&q=75", "https://images.unsplash.com/photo-1427504494785-3a9ca7044f45?auto=format&fit=crop&w=900&q=75"],
    name: "Education & Academy",
    category: "Education",
    icon: GraduationCap,
    desc: "Friendly minimal header with a bright oceanic hero",
    headerTheme: "minimal",
    heroTheme: "ocean",
    font: "poppins",
    titleSize: 56,
    fontWeight: "600",
    bodySize: "text-base",
    textColor: "#0f172a",
    siteBgColor: "#ffffff",
    swatches: ["#ffffff", "#0369a1", "#0d9488"],
  },
  {
    id: "nonprofit",
    image: "https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?auto=format&fit=crop&w=640&q=75",
    gallery: ["https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?auto=format&fit=crop&w=900&q=75", "https://images.unsplash.com/photo-1469571486292-0ba58a3f068b?auto=format&fit=crop&w=900&q=75", "https://images.unsplash.com/photo-1593113598332-cd288d649433?auto=format&fit=crop&w=900&q=75"],
    name: "Nonprofit & Charity",
    category: "Community",
    icon: Heart,
    desc: "Grounded emerald header with a warm botanical hero",
    headerTheme: "emerald",
    heroTheme: "botanical",
    font: "lora",
    titleSize: 56,
    fontWeight: "500",
    bodySize: "text-base",
    textColor: "#064e3b",
    siteBgColor: "#ecfdf5",
    swatches: ["#064e3b", "#10b981", "#fbbf24"],
  },
];

// Maps the business type chosen on the Home page (TEMPLATES ids in Home.jsx,
// e.g. "hospital") to the matching WEBSITE_TEMPLATES id(s) here. Used to
// restrict the Theme tab's "Website Templates" gallery to only the look(s)
// that fit the site's business type, instead of showing every category.
// An id with no entry (or an empty array) means "don't restrict" — every
// template is shown, which keeps this safe for business types that don't
// have a dedicated matching look yet.
export const HOME_TEMPLATE_TO_WEBSITE_TEMPLATE_IDS = {
  hospital: ["medical"],
  cafe: ["cafe"],
  hotel: ["hotel"],
  restaurant: ["restaurant"],
  saas: ["saas"],
  portfolio: ["portfolio"],
  fitness: ["fitness"],
  architecture: ["real-estate"],
  ecommerce: ["fashion"],
  // 17 Authentic Restaurant, Bakery, Cafe & Fine Dine Sites
  "punjab-grill": ["north-indian"],
  "saffron": ["south-indian", "north-indian"],
  "daryaganj": ["north-indian"],
  "geetham-veg": ["south-indian"],
  "saravana-bhavan": ["south-indian"],
  "rameshwaram-cafe": ["south-indian"],
  "theobroma": ["bakery"],
  "bakingo": ["bakery"],
  "zam-zam-sweets": ["bakery"],
  "big-cup-cafe": ["cafe"],
  "open-house-cafe": ["cafe"],
  "cafe-coffee-day": ["cafe"],
  "bay-leaf-cafe": ["cafe"],
  "taj-dining": ["fine-dine"],
  "alinea": ["fine-dine"],
  "visesham": ["fine-dine"],
  "swagath": ["fine-dine"],
};

// Extra colour palettes offered per template category, shown when a user
// drills into a single category (e.g. clicks "Medical & Healthcare") so they
// can pick a colour look for that topic without leaving the category.
// Index 0 always matches the base WEBSITE_TEMPLATES entry ("Classic").
export const TEMPLATE_COLOR_OPTIONS = {
  restaurant: [
    { label: "Classic", swatches: ["#fbf7ee", "#8b4513", "#c2410c"], textColor: "#2e190e", siteBgColor: "#fbf7ee", dietary: "mixed" },
    { label: "Midnight Bistro", swatches: ["#1c1410", "#c2410c", "#f5e6d3"], textColor: "#f5e6d3", siteBgColor: "#1c1410", dietary: "mixed" },
    { label: "Fresh Garden", swatches: ["#f7fbe9", "#4d7c0f", "#ea580c"], textColor: "#1a2e05", siteBgColor: "#f7fbe9", dietary: "mixed" },
    {
      label: "Pure Veg",
      swatches: ["#f3fbf0", "#15803d", "#facc15"],
      textColor: "#14532d",
      siteBgColor: "#f3fbf0",
      dietary: "veg",
      photos: [
        "https://images.unsplash.com/photo-1668236543090-82eba5ee5976?auto=format&fit=crop&w=900&q=75",
        "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=900&q=75",
        "https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?auto=format&fit=crop&w=900&q=75",
      ],
    },
    {
      label: "Smokehouse Non-Veg",
      swatches: ["#241512", "#b91c1c", "#f5e6d3"],
      textColor: "#f5e6d3",
      siteBgColor: "#241512",
      dietary: "non-veg",
      photos: [
        "https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=900&q=75",
        "https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=900&q=75",
        "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=900&q=75",
      ],
    },
  ],
  cafe: [
    { label: "Classic", swatches: ["#fdf8f0", "#6f4e37", "#c2853d"], textColor: "#2e190e", siteBgColor: "#fdf8f0", dietary: "mixed" },
    { label: "Midnight Roast", swatches: ["#1a120b", "#c2853d", "#f5e6d3"], textColor: "#f5e6d3", siteBgColor: "#1a120b", dietary: "mixed" },
    { label: "Fresh Latte", swatches: ["#fbf6ee", "#a47148", "#7c9473"], textColor: "#2e190e", siteBgColor: "#fbf6ee", dietary: "mixed" },
    {
      label: "Pure Veg Bakes",
      swatches: ["#f3fbf0", "#15803d", "#c2853d"],
      textColor: "#14532d",
      siteBgColor: "#f3fbf0",
      dietary: "veg",
      photos: [
        "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=900&q=75",
        "https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=900&q=75",
        "https://images.unsplash.com/photo-1587314168485-3236d6710814?auto=format&fit=crop&w=900&q=75",
      ],
    },
    {
      label: "Non-Veg Grill Sandwiches",
      swatches: ["#241512", "#b91c1c", "#f5e6d3"],
      textColor: "#f5e6d3",
      siteBgColor: "#241512",
      dietary: "non-veg",
      photos: [
        "https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=900&q=75",
        "https://images.unsplash.com/photo-1481931098730-318b6f776db0?auto=format&fit=crop&w=900&q=75",
        "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=900&q=75",
      ],
    },
  ],
  bakery: [
    { label: "Classic", styleTypes: ["bread","cakes","pastries","cookies"], swatches: ["#fdf6ea", "#a9713a", "#e8b04b"], textColor: "#4a2c1a", siteBgColor: "#fdf6ea", dietary: "veg" },
    { label: "Midnight Choc", styleTypes: ["cakes","cookies"], swatches: ["#241813", "#a9713a", "#f5e6d3"], textColor: "#f5e6d3", siteBgColor: "#241813", dietary: "veg" },
    { label: "Fresh Cream", styleTypes: ["cakes","pastries"], swatches: ["#fdf8f2", "#e8b04b", "#7c9473"], textColor: "#4a2c1a", siteBgColor: "#fdf8f2", dietary: "veg" },
    {
      label: "Cake Studio", styleTypes: ["cakes"],
      swatches: ["#fff1f4", "#db2777", "#f9a8d4"],
      textColor: "#4a1730",
      siteBgColor: "#fff1f4",
      dietary: "veg",
      photos: [
        "https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=900&q=75",
        "https://images.unsplash.com/photo-1486427944299-d1955d23e34d?auto=format&fit=crop&w=900&q=75",
        "https://images.unsplash.com/photo-1488477181946-6428a0291777?auto=format&fit=crop&w=900&q=75",
      ],
    },
    {
      label: "Artisan Bread", styleTypes: ["bread"],
      swatches: ["#f6ecdc", "#8a5a2b", "#d9a441"],
      textColor: "#3b2410",
      siteBgColor: "#f6ecdc",
      dietary: "veg",
      photos: [
        "https://images.unsplash.com/photo-1517433670267-08bbd4be890f?auto=format&fit=crop&w=900&q=75",
        "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=900&q=75",
        "https://images.unsplash.com/photo-1495147466023-ac5c588e2e94?auto=format&fit=crop&w=900&q=75",
      ],
    },
    {
      label: "Cupcake Pastel", styleTypes: ["cakes","cookies"],
      swatches: ["#f3faf7", "#f472b6", "#5eead4"],
      textColor: "#3a2a3a",
      siteBgColor: "#f3faf7",
      dietary: "veg",
      photos: [
        "https://images.unsplash.com/photo-1558961363-fa8fdf82db35?auto=format&fit=crop&w=900&q=75",
        "https://images.unsplash.com/photo-1464349095431-e9a21285b5f3?auto=format&fit=crop&w=900&q=75",
        "https://images.unsplash.com/photo-1587314168485-3236d6710814?auto=format&fit=crop&w=900&q=75",
      ],
    },
    {
      label: "Chocolate Truffle", styleTypes: ["cakes","pastries"],
      swatches: ["#2a1810", "#c08457", "#f5e6d3"],
      textColor: "#f5e6d3",
      siteBgColor: "#2a1810",
      dietary: "veg",
      photos: [
        "https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=900&q=75",
        "https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=900&q=75",
        "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=900&q=75",
      ],
    },
    {
      label: "Mithai & Sweets", styleTypes: ["pastries","cookies"],
      swatches: ["#fff8e6", "#d97706", "#7c2d12"],
      textColor: "#4a2a0a",
      siteBgColor: "#fff8e6",
      dietary: "veg",
      photos: [
        "https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=900&q=75",
        "https://images.unsplash.com/photo-1587314168485-3236d6710814?auto=format&fit=crop&w=900&q=75",
        "https://images.unsplash.com/photo-1488477181946-6428a0291777?auto=format&fit=crop&w=900&q=75",
      ],
    },
    {
      label: "Wholegrain Loaf",
      styleTypes: ["bread"],
      swatches: ["#f4ead8", "#6b4a2b", "#a3b18a"],
      textColor: "#33210f",
      siteBgColor: "#f4ead8",
      dietary: "veg",
      photos: [
        "https://images.unsplash.com/photo-1549931319-a545dcf3bc73?auto=format&fit=crop&w=900&q=75",
        "https://images.unsplash.com/photo-1517433670267-08bbd4be890f?auto=format&fit=crop&w=900&q=75",
        "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=900&q=75",
      ],
    },
    {
      label: "Croissant Patisserie",
      styleTypes: ["pastries"],
      swatches: ["#fff6e8", "#c8842f", "#7a4a1e"],
      textColor: "#3b2410",
      siteBgColor: "#fff6e8",
      dietary: "veg",
      photos: [
        "https://images.unsplash.com/photo-1495147466023-ac5c588e2e94?auto=format&fit=crop&w=900&q=75",
        "https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=900&q=75",
        "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=900&q=75",
      ],
    },
    {
      label: "Macaron Pastel",
      styleTypes: ["pastries"],
      swatches: ["#fdf4fa", "#c084fc", "#f9a8d4"],
      textColor: "#3a2a3a",
      siteBgColor: "#fdf4fa",
      dietary: "veg",
      photos: [
        "https://images.unsplash.com/photo-1569864358642-9d1684040f43?auto=format&fit=crop&w=900&q=75",
        "https://images.unsplash.com/photo-1558961363-fa8fdf82db35?auto=format&fit=crop&w=900&q=75",
        "https://images.unsplash.com/photo-1587314168485-3236d6710814?auto=format&fit=crop&w=900&q=75",
      ],
    },
    {
      label: "Cookie Jar",
      styleTypes: ["cookies"],
      swatches: ["#fbf1e3", "#a4622d", "#4a2c1a"],
      textColor: "#3b2410",
      siteBgColor: "#fbf1e3",
      dietary: "veg",
      photos: [
        "https://images.unsplash.com/photo-1499636136210-6f4ee915583e?auto=format&fit=crop&w=900&q=75",
        "https://images.unsplash.com/photo-1621303837174-89787a7d4729?auto=format&fit=crop&w=900&q=75",
        "https://images.unsplash.com/photo-1558961363-fa8fdf82db35?auto=format&fit=crop&w=900&q=75",
      ],
    },
    {
      label: "Biscuit Tin",
      styleTypes: ["cookies"],
      swatches: ["#f8efe0", "#b45309", "#1e3a5f"],
      textColor: "#2b1d10",
      siteBgColor: "#f8efe0",
      dietary: "veg",
      photos: [
        "https://images.unsplash.com/photo-1621303837174-89787a7d4729?auto=format&fit=crop&w=900&q=75",
        "https://images.unsplash.com/photo-1499636136210-6f4ee915583e?auto=format&fit=crop&w=900&q=75",
        "https://images.unsplash.com/photo-1464349095431-e9a21285b5f3?auto=format&fit=crop&w=900&q=75",
      ],
    },
    {
      label: "Pure Veg Bakes", styleTypes: ["bread","pastries"],
      swatches: ["#f3fbf0", "#15803d", "#e8b04b"],
      textColor: "#14532d",
      siteBgColor: "#f3fbf0",
      dietary: "veg",
      photos: [
        "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=900&q=75",
        "https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=900&q=75",
        "https://images.unsplash.com/photo-1587314168485-3236d6710814?auto=format&fit=crop&w=900&q=75",
      ],
    },
    {
      label: "Non-Veg Savoury Bakes", styleTypes: ["bread","pastries"],
      swatches: ["#241512", "#b91c1c", "#e8b04b"],
      textColor: "#f5e6d3",
      siteBgColor: "#241512",
      dietary: "non-veg",
      photos: [
        "https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=900&q=75",
        "https://images.unsplash.com/photo-1481931098730-318b6f776db0?auto=format&fit=crop&w=900&q=75",
        "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=900&q=75",
      ],
    },
  ],
  "fine-dine": [
    { label: "Classic", swatches: ["#171310", "#b8860b", "#f5e6d3"], textColor: "#f5e6d3", siteBgColor: "#171310", dietary: "mixed" },
    { label: "Ivory Elegance", swatches: ["#faf6ee", "#7a1f1f", "#b8860b"], textColor: "#2e190e", siteBgColor: "#faf6ee", dietary: "mixed" },
    { label: "Midnight Noir", swatches: ["#0c0a08", "#b8860b", "#ffffff"], textColor: "#f5e6d3", siteBgColor: "#0c0a08", dietary: "mixed" },
    {
      label: "Pure Veg Tasting",
      swatches: ["#f3fbf0", "#15803d", "#b8860b"],
      textColor: "#14532d",
      siteBgColor: "#f3fbf0",
      dietary: "veg",
      photos: [
        "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=900&q=75",
        "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=900&q=75",
        "https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?auto=format&fit=crop&w=900&q=75",
      ],
    },
    {
      label: "Prime Non-Veg Tasting",
      swatches: ["#241512", "#7a1f1f", "#f5e6d3"],
      textColor: "#f5e6d3",
      siteBgColor: "#241512",
      dietary: "non-veg",
      photos: [
        "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=900&q=75",
        "https://images.unsplash.com/photo-1600891964092-4316c288032e?auto=format&fit=crop&w=900&q=75",
        "https://images.unsplash.com/photo-1432139555190-58524dae6a55?auto=format&fit=crop&w=900&q=75",
      ],
    },
  ],
  "north-indian": [
    { label: "Classic", styleTypes: ["tandoor","curries","biryani","thali"], swatches: ["#fdf3e3", "#c2410c", "#7a1f1f"], textColor: "#3f1d0a", siteBgColor: "#fdf3e3", dietary: "mixed" },
    { label: "Tandoor Night", styleTypes: ["tandoor","biryani"], swatches: ["#1c1410", "#c2410c", "#f5e6d3"], textColor: "#f5e6d3", siteBgColor: "#1c1410", dietary: "mixed" },
    { label: "Royal Mughlai", styleTypes: ["curries","biryani"], swatches: ["#fdf6ea", "#7a1f1f", "#b8860b"], textColor: "#3f1d0a", siteBgColor: "#fdf6ea", dietary: "mixed" },
    {
      label: "Kebab House",
      styleTypes: ["tandoor"],
      swatches: ["#1f1310", "#ea580c", "#fde68a"],
      textColor: "#f5e6d3",
      siteBgColor: "#1f1310",
      dietary: "non-veg",
      photos: [
        "https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=900&q=75",
        "https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=900&q=75",
        "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=900&q=75",
      ],
    },
    {
      label: "Butter Gravy Kitchen",
      styleTypes: ["curries"],
      swatches: ["#fff4e0", "#b91c1c", "#f59e0b"],
      textColor: "#3f1d0a",
      siteBgColor: "#fff4e0",
      dietary: "mixed",
      photos: [
        "https://images.unsplash.com/photo-1565557623262-b51c2513a641?auto=format&fit=crop&w=900&q=75",
        "https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=900&q=75",
        "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=900&q=75",
      ],
    },
    {
      label: "Dum Biryani House",
      styleTypes: ["biryani"],
      swatches: ["#1c1410", "#d97706", "#f5e6d3"],
      textColor: "#f5e6d3",
      siteBgColor: "#1c1410",
      dietary: "non-veg",
      photos: [
        "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=900&q=75",
        "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=900&q=75",
        "https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=900&q=75",
      ],
    },
    {
      label: "Paneer & Naan Thali",
      styleTypes: ["thali"],
      swatches: ["#fffaf0", "#c2410c", "#15803d"],
      textColor: "#3f1d0a",
      siteBgColor: "#fffaf0",
      dietary: "veg",
      photos: [
        "https://images.unsplash.com/photo-1552566626-52f8b828add9?auto=format&fit=crop&w=900&q=75",
        "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=900&q=75",
        "https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?auto=format&fit=crop&w=900&q=75",
      ],
    },
    {
      label: "Pure Veg Thali", styleTypes: ["thali","curries"],
      swatches: ["#f3fbf0", "#15803d", "#c2410c"],
      textColor: "#14532d",
      siteBgColor: "#f3fbf0",
      dietary: "veg",
      photos: [
        "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=900&q=75",
        "https://images.unsplash.com/photo-1552566626-52f8b828add9?auto=format&fit=crop&w=900&q=75",
        "https://images.unsplash.com/photo-1668236543090-82eba5ee5976?auto=format&fit=crop&w=900&q=75",
      ],
    },
    {
      label: "Tandoori Non-Veg", styleTypes: ["tandoor","curries"],
      swatches: ["#241512", "#b91c1c", "#f5e6d3"],
      textColor: "#f5e6d3",
      siteBgColor: "#241512",
      dietary: "non-veg",
      photos: [
        "https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=900&q=75",
        "https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=900&q=75",
        "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=900&q=75",
      ],
    },
  ],
  "south-indian": [
    { label: "Classic", styleTypes: ["tiffin","meals","nonveg","coffee"], swatches: ["#f6faec", "#4d7c0f", "#c99a2e"], textColor: "#1a2e05", siteBgColor: "#f6faec", dietary: "veg" },
    { label: "Temple Gold", styleTypes: ["meals","coffee"], swatches: ["#fdf6ea", "#c99a2e", "#7a1f1f"], textColor: "#3f1d0a", siteBgColor: "#fdf6ea", dietary: "veg" },
    { label: "Banana Leaf Night", styleTypes: ["meals","nonveg"], swatches: ["#101a06", "#4d7c0f", "#f5e6d3"], textColor: "#f5e6d3", siteBgColor: "#101a06", dietary: "veg" },
    {
      label: "Crispy Dosa Corner",
      styleTypes: ["tiffin"],
      swatches: ["#fff8e8", "#c2410c", "#4d7c0f"],
      textColor: "#3b1d08",
      siteBgColor: "#fff8e8",
      dietary: "veg",
      photos: [
        "https://images.unsplash.com/photo-1668236543090-82eba5ee5976?auto=format&fit=crop&w=900&q=75",
        "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=900&q=75",
        "https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?auto=format&fit=crop&w=900&q=75",
      ],
    },
    {
      label: "Full Meals Sadhya",
      styleTypes: ["meals"],
      swatches: ["#f6faec", "#15803d", "#f59e0b"],
      textColor: "#1a2e05",
      siteBgColor: "#f6faec",
      dietary: "veg",
      photos: [
        "https://images.unsplash.com/photo-1552566626-52f8b828add9?auto=format&fit=crop&w=900&q=75",
        "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=900&q=75",
        "https://images.unsplash.com/photo-1668236543090-82eba5ee5976?auto=format&fit=crop&w=900&q=75",
      ],
    },
    {
      label: "Andhra Seafood Spice",
      styleTypes: ["nonveg"],
      swatches: ["#1a0f0a", "#dc2626", "#f59e0b"],
      textColor: "#f5e6d3",
      siteBgColor: "#1a0f0a",
      dietary: "non-veg",
      photos: [
        "https://images.unsplash.com/photo-1565557623262-b51c2513a641?auto=format&fit=crop&w=900&q=75",
        "https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=900&q=75",
        "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=900&q=75",
      ],
    },
    {
      label: "Filter Kaapi & Sweets",
      styleTypes: ["coffee"],
      swatches: ["#f6ede0", "#6f4e37", "#c99a2e"],
      textColor: "#2e190e",
      siteBgColor: "#f6ede0",
      dietary: "veg",
      photos: [
        "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=900&q=75",
        "https://images.unsplash.com/photo-1447933601403-0c6688de566e?auto=format&fit=crop&w=900&q=75",
        "https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&w=900&q=75",
      ],
    },
    {
      label: "Pure Veg Dosa & Idli", styleTypes: ["tiffin","meals"],
      swatches: ["#f3fbf0", "#15803d", "#c99a2e"],
      textColor: "#14532d",
      siteBgColor: "#f3fbf0",
      dietary: "veg",
      photos: [
        "https://images.unsplash.com/photo-1668236543090-82eba5ee5976?auto=format&fit=crop&w=900&q=75",
        "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=900&q=75",
        "https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?auto=format&fit=crop&w=900&q=75",
      ],
    },
    {
      label: "Chettinad Non-Veg", styleTypes: ["nonveg"],
      swatches: ["#241512", "#b91c1c", "#c99a2e"],
      textColor: "#f5e6d3",
      siteBgColor: "#241512",
      dietary: "non-veg",
      photos: [
        "https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=900&q=75",
        "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=900&q=75",
        "https://images.unsplash.com/photo-1565557623262-b51c2513a641?auto=format&fit=crop&w=900&q=75",
      ],
    },
  ],
  hotel: [
    { label: "Classic", swatches: ["#f7fafc", "#0b132b", "#c9a875"], textColor: "#0b132b", siteBgColor: "#f7fafc" },
    { label: "Coastal Night", swatches: ["#0b132b", "#c9a875", "#f7fafc"], textColor: "#f7fafc", siteBgColor: "#0b132b" },
    { label: "Resort Sand", swatches: ["#fdf8f0", "#c9a875", "#0f766e"], textColor: "#3f2d1c", siteBgColor: "#fdf8f0" },
  ],
  fitness: [
    { label: "Classic", swatches: ["#090d16", "#06b6d4", "#ffffff"], textColor: "#0f172a", siteBgColor: "#ffffff" },
    { label: "Sunrise Energy", swatches: ["#fff7ed", "#ea580c", "#0f172a"], textColor: "#0f172a", siteBgColor: "#fff7ed" },
    { label: "Neon Violet", swatches: ["#0b0014", "#a855f7", "#ffffff"], textColor: "#f5f3ff", siteBgColor: "#0b0014" },
  ],
  medical: [
    { label: "Classic", swatches: ["#ffffff", "#0369a1", "#0d9488"], textColor: "#1f2937", siteBgColor: "#f0fdfa" },
    { label: "Calm Mint", swatches: ["#f0fdfa", "#059669", "#0f766e"], textColor: "#064e3b", siteBgColor: "#f0fdfa" },
    { label: "Trust Navy", swatches: ["#f8fafc", "#1e3a8a", "#0ea5e9"], textColor: "#0f172a", siteBgColor: "#f8fafc" },
  ],
  "real-estate": [
    { label: "Classic", swatches: ["#ffffff", "#0f172a", "#e2e8f0"], textColor: "#0f172a", siteBgColor: "#ffffff" },
    { label: "Warm Estate", swatches: ["#fdf6ec", "#92400e", "#d4a373"], textColor: "#3f2d1c", siteBgColor: "#fdf6ec" },
    { label: "Coastal Blue", swatches: ["#f0f9ff", "#0369a1", "#38bdf8"], textColor: "#0c4a6e", siteBgColor: "#f0f9ff" },
  ],
  agency: [
    { label: "Classic", swatches: ["#090d16", "#4f46e5", "#ffffff"], textColor: "#0f172a", siteBgColor: "#ffffff" },
    { label: "Electric Pink", swatches: ["#0a0a0f", "#ec4899", "#ffffff"], textColor: "#f5f3ff", siteBgColor: "#0a0a0f" },
    { label: "Clean Studio", swatches: ["#ffffff", "#111827", "#f59e0b"], textColor: "#111827", siteBgColor: "#ffffff" },
  ],
  saas: [
    { label: "Classic", swatches: ["#ffffff", "#06b6d4", "#0f172a"], textColor: "#0f172a", siteBgColor: "#ffffff" },
    { label: "Deep Space", swatches: ["#030712", "#8b5cf6", "#22d3ee"], textColor: "#e5e7eb", siteBgColor: "#030712" },
    { label: "Fresh Mint Tech", swatches: ["#f0fdfa", "#10b981", "#0f172a"], textColor: "#0f172a", siteBgColor: "#f0fdfa" },
  ],
  portfolio: [
    { label: "Classic", swatches: ["#ffffff", "#000000", "#e2e8f0"], textColor: "#000000", siteBgColor: "#ffffff" },
    { label: "Warm Paper", swatches: ["#faf7f2", "#78350f", "#000000"], textColor: "#292524", siteBgColor: "#faf7f2" },
    { label: "Bold Ink", swatches: ["#0f0f0f", "#facc15", "#ffffff"], textColor: "#f5f5f5", siteBgColor: "#0f0f0f" },
  ],
  law: [
    { label: "Classic", swatches: ["#090d16", "#c7d2fe", "#ffffff"], textColor: "#0f172a", siteBgColor: "#ffffff" },
    { label: "Classic Gold", swatches: ["#1c1917", "#b45309", "#f5f5f4"], textColor: "#f5f5f4", siteBgColor: "#1c1917" },
    { label: "Crisp White", swatches: ["#ffffff", "#1e3a8a", "#94a3b8"], textColor: "#0f172a", siteBgColor: "#ffffff" },
  ],
  "beauty-spa": [
    { label: "Classic", swatches: ["#f0fdf4", "#0f766e", "#fbbf24"], textColor: "#1f2937", siteBgColor: "#f0fdf4" },
    { label: "Blush Calm", swatches: ["#fdf2f8", "#be185d", "#f9a8d4"], textColor: "#500724", siteBgColor: "#fdf2f8" },
    { label: "Lavender Zen", swatches: ["#f5f3ff", "#7c3aed", "#c4b5fd"], textColor: "#3b0764", siteBgColor: "#f5f3ff" },
  ],
  fashion: [
    { label: "Classic", swatches: ["#be123c", "#d97706", "#ffffff"], textColor: "#0f172a", siteBgColor: "#ffffff" },
    { label: "Noir Runway", swatches: ["#0a0a0a", "#ffffff", "#d4af37"], textColor: "#f5f5f5", siteBgColor: "#0a0a0a" },
    { label: "Pastel Boutique", swatches: ["#fff1f2", "#fb7185", "#f472b6"], textColor: "#4c0519", siteBgColor: "#fff1f2" },
  ],
  education: [
    { label: "Classic", swatches: ["#ffffff", "#0369a1", "#0d9488"], textColor: "#0f172a", siteBgColor: "#ffffff" },
    { label: "Playful Sunshine", swatches: ["#fffbeb", "#d97706", "#0369a1"], textColor: "#78350f", siteBgColor: "#fffbeb" },
    { label: "Academic Green", swatches: ["#f0fdf4", "#166534", "#facc15"], textColor: "#14532d", siteBgColor: "#f0fdf4" },
  ],
  nonprofit: [
    { label: "Classic", swatches: ["#064e3b", "#10b981", "#fbbf24"], textColor: "#064e3b", siteBgColor: "#ecfdf5" },
    { label: "Warm Hands", swatches: ["#fff7ed", "#c2410c", "#fbbf24"], textColor: "#7c2d12", siteBgColor: "#fff7ed" },
    { label: "Ocean Hope", swatches: ["#eff6ff", "#1d4ed8", "#38bdf8"], textColor: "#1e3a8a", siteBgColor: "#eff6ff" },
  ],
};

// Builds the set of variant cards shown for ONE category (different photo +
// colour combos), so drilling into e.g. "Medical & Healthcare" shows several
// hospital-flavoured looks instead of one fixed card.
export const priceNum = (p) => parseInt(String(p || "").replace(/[^0-9]/g, ""), 10) || 0;
export const typeItems = (catId, typeId) => TYPE_TEMPLATE_CONTENT[`${catId}:${typeId}`]?.menuItems || [];
export const typeFromPrice = (catId, typeId) => {
  const nums = typeItems(catId, typeId).map((i) => priceNum(i.price)).filter(Boolean);
  return nums.length ? Math.min(...nums) : null;
};

// Product / dish-type tabs shown at the top of the Themes panel for these
// categories. Each look lists the tab ids it belongs to in `styleTypes`.
export const TEMPLATE_TYPE_TABS = {
  bakery: [
    { id: "bread", label: "Bread", emoji: "🍞" },
    { id: "cakes", label: "Cakes", emoji: "🎂" },
    { id: "pastries", label: "Pastries", emoji: "🥐" },
    { id: "cookies", label: "Cookies & Biscuits", emoji: "🍪" },
  ],
  "south-indian": [
    { id: "tiffin", label: "Tiffin (Dosa & Idli)", emoji: "🥞" },
    { id: "meals", label: "Meals", emoji: "🍛" },
    { id: "nonveg", label: "Chettinad & Seafood", emoji: "🍗" },
    { id: "coffee", label: "Filter Coffee & Sweets", emoji: "☕" },
  ],
  "north-indian": [
    { id: "tandoor", label: "Tandoor & Kebabs", emoji: "🍢" },
    { id: "curries", label: "Curries & Gravies", emoji: "🍛" },
    { id: "biryani", label: "Biryani & Rice", emoji: "🍚" },
    { id: "thali", label: "Thali & Breads", emoji: "🫓" },
  ],
};

export const getTemplateVariants = (tpl) => {
  if (!tpl) return [];
  const palettes = TEMPLATE_COLOR_OPTIONS[tpl.id] || [
    { label: "Classic", swatches: tpl.swatches, textColor: tpl.textColor, siteBgColor: tpl.siteBgColor },
  ];
  const defaultPhotos = (tpl.gallery && tpl.gallery.length ? tpl.gallery : [tpl.image]).filter(Boolean);
  return palettes.map((palette, i) => {
    // A palette can carry its own photo set (e.g. "Pure Veg" / "Smokehouse
    // Non-Veg" for restaurants) so the imagery actually matches the food
    // type instead of just swapping colours. Falls back to rotating the
    // template's default gallery when no dedicated photo set is given.
    const photos = palette.photos && palette.photos.length ? palette.photos : defaultPhotos;
    const photo = photos[0] || tpl.image;
    const rotatedGallery = palette.photos && palette.photos.length
      ? photos
      : photos.length
        ? [...photos.slice(i % photos.length), ...photos.slice(0, i % photos.length)]
        : tpl.gallery;
    return {
      ...tpl,
      variantIndex: i,
      variantLabel: palette.label,
      dietary: palette.dietary || "mixed",
      styleTypes: palette.styleTypes || [],
      image: photo,
      gallery: rotatedGallery,
      swatches: palette.swatches,
      textColor: palette.textColor,
      siteBgColor: palette.siteBgColor,
    };
  });
};

// Map Tailwind body-size class → CSS pixel value for inline styles
export const BODY_SIZE_PX = {
  "text-sm": "14px",
  "text-base": "16px",
  "text-lg": "18px",
};

export const TEXT_COLOR_PRESETS = [
  "#000000",
  "#1f2937",
  "#475569",
  "#ffffff",
  "#2563eb",
  "#0284c7",
  "#059669",
  "#16a34a",
  "#d97706",
  "#ea580c",
  "#dc2626",
  "#9333ea",
];

export function TextColorIcon({ className = "w-4 h-4" }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="M3 9h18"></path>
      <path d="m6 18 6-12 6 12"></path>
      <path d="M8 14h8"></path>
      <path d="M4 22h16"></path>
    </svg>
  );
}

export const BLOCK_VARIANTS = [
  "img-left-text-right", "img-img-row",
  "img-img-col-left", "img-center",
  "img-row-3", "img-2col-text",
];

// Starting content for each layout variant when it's inserted — real image
// slots (empty, browsable) and real editable text, not just a preview.
export const LAYOUT_DEFAULTS = {
  "img-left-text-right": {
    images: [null],
    texts: [{ heading: "Heading", body: "Add a short description of this section." }],
  },
  "img-img-row": { images: [null, null] },
  "img-img-col-left": { images: [null, null, null] },
  "img-center": { images: [null] },
  "img-row-3": { images: [null, null, null] },
  "img-2col-text": {
    images: [null, null],
    texts: [
      { heading: "Heading", body: "Add a short description." },
      { heading: "Heading", body: "Add a short description." },
    ],
  },
};

export function BlockThumb({ variant }) {
  const box = "bg-gray-100 border border-gray-200 rounded-sm flex items-center justify-center text-gray-400";
  switch (variant) {
    case "img-left-text-right":
      return (
        <div className="w-full h-full flex gap-2 p-3">
          <div className={`${box} w-1/2 h-full`}><ImageIcon className="w-5 h-5" /></div>
          <div className="w-1/2 flex flex-col justify-center gap-2">
            <div className="h-1.5 bg-gray-300 rounded w-full" />
            <div className="h-1.5 bg-gray-200 rounded w-4/5" />
            <div className="h-1.5 bg-gray-200 rounded w-3/5" />
          </div>
        </div>
      );
    case "img-img-row":
      return (
        <div className="w-full h-full flex gap-2 p-3">
          <div className={`${box} w-1/2 h-full`}><ImageIcon className="w-5 h-5" /></div>
          <div className={`${box} w-1/2 h-full`}><ImageIcon className="w-5 h-5" /></div>
        </div>
      );
    case "img-img-col-left":
      return (
        <div className="w-full h-full flex gap-2 p-3">
          <div className="w-1/2 flex flex-col gap-2">
            <div className={`${box} h-1/2`}><ImageIcon className="w-4 h-4" /></div>
            <div className={`${box} h-1/2`}><ImageIcon className="w-4 h-4" /></div>
          </div>
          <div className={`${box} w-1/2 h-full`}><ImageIcon className="w-5 h-5" /></div>
        </div>
      );
    case "img-center":
      return (
        <div className="w-full h-full flex items-center justify-center p-3">
          <div className={`${box} w-2/3 h-full`}><ImageIcon className="w-5 h-5" /></div>
        </div>
      );
    case "img-row-3":
      return (
        <div className="w-full h-full flex gap-2 p-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className={`${box} flex-1 h-full`}><ImageIcon className="w-4 h-4" /></div>
          ))}
        </div>
      );
    case "img-2col-text":
      return (
        <div className="w-full h-full flex gap-2 p-3">
          {[0, 1].map((i) => (
            <div key={i} className="w-1/2 flex flex-col gap-1.5">
              <div className={`${box} h-2/3`}><ImageIcon className="w-4 h-4" /></div>
              <div className="h-1.5 bg-gray-300 rounded w-4/5" />
              <div className="h-1.5 bg-gray-200 rounded w-3/5" />
            </div>
          ))}
        </div>
      );
    default:
      return null;
  }
}

export function TopIconBtn({ children, title, onClick, active, badge }) {
  return (
    <button
      type="button"
      title={title}
      data-bs-toggle="tooltip"
      data-bs-placement="bottom"
      onClick={onClick}
      className={`relative w-9 h-9 rounded-xl flex items-center justify-center transition-all focus:outline-none ${
        active
          ? "!bg-black !text-white shadow-xs"
          : "text-slate-600 hover:text-slate-900 hover:bg-slate-100/90 active:scale-95"
      }`}
      style={active ? { backgroundColor: "#000000", color: "#ffffff" } : undefined}
    >
      {children}
      {badge && (
        <span className="absolute top-1 right-1 w-2 h-2 bg-blue-600 rounded-full ring-2 ring-white" />
      )}
    </button>
  );
}

export function slugify(str) {
  return (str || "untitled-site")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "") || "untitled-site";
}

export function hexToRgba(hex, alpha) {
  const h = hex.replace("#", "");
  const bigint = parseInt(h.length === 3 ? h.split("").map((c) => c + c).join("") : h, 16);
  const r = (bigint >> 16) & 255, g = (bigint >> 8) & 255, b = bigint & 255;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

// Best-effort conversion of a pasted share link into an iframe-able embed
// URL. Falls through to the raw URL for anything else (works for pages
// that allow framing; sites that block it will show their own message).
export function toEmbeddable(url) {
  try {
    const u = new URL(url);
    if ((u.hostname.includes("youtube.com")) && u.searchParams.get("v")) {
      return `https://www.youtube.com/embed/${u.searchParams.get("v")}`;
    }
    if (u.hostname === "youtu.be") {
      return `https://www.youtube.com/embed${u.pathname}`;
    }
    return url;
  } catch {
    return url;
  }
}

// Block Toolbar: hover/active control panel with Move Up, Move Down, Duplicate, Text Alignment, and Delete
export function BlockToolbar({
  onDelete,
  onMoveUp,
  onMoveDown,
  onDuplicate,
  isFirst,
  isLast,
  blockType,
  block,
  onUpdate,
  onOpenSectionBg,
}) {
  const [showSizeMenu, setShowSizeMenu] = useState(false);

  return (
    <div className="absolute right-3 top-2 hidden group-hover:flex items-center gap-1 bg-white/95 backdrop-blur-md border border-slate-200/90 rounded-xl shadow-md shadow-slate-200/50 px-2 py-1 z-20 animate-in fade-in zoom-in-95 duration-150">
      {/* Section Background (Colour & Image) */}
      {onOpenSectionBg && (
        <button
          type="button"
          onClick={(e) => { e.stopPropagation(); onOpenSectionBg?.(block); }}
          className="w-7 h-7 rounded-lg flex items-center justify-center text-blue-600 hover:bg-blue-50 transition-all active:scale-95"
          title="Section background colour & image"
        >
          <Palette className="w-3.5 h-3.5" />
        </button>
      )}

      {/* Alignment & Text Colour controls for Text Blocks */}
      {(blockType === "text" || blockType === "menu" || blockType === "hours" || blockType === "collapsible") && (
        <div className="flex items-center gap-0.5 pr-1.5 border-r border-slate-200">
          {blockType === "text" && (
            <>
              <button
                type="button"
                onClick={(e) => { e.stopPropagation(); onUpdate?.((b) => ({ ...b, align: "left" })); }}
                className={`w-7 h-7 rounded-lg flex items-center justify-center transition-colors focus:outline-none ${
                  (block?.align || "left") === "left" ? "!bg-black !text-white shadow-2xs font-bold" : "text-slate-600 hover:bg-slate-100"
                }`}
                style={(block?.align || "left") === "left" ? { backgroundColor: "#000000", color: "#ffffff" } : undefined}
                title="Align text left"
              >
                <AlignLeft className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={(e) => { e.stopPropagation(); onUpdate?.((b) => ({ ...b, align: "center" })); }}
                className={`w-7 h-7 rounded-lg flex items-center justify-center transition-colors focus:outline-none ${
                  block?.align === "center" ? "!bg-black !text-white shadow-2xs font-bold" : "text-slate-600 hover:bg-slate-100"
                }`}
                style={block?.align === "center" ? { backgroundColor: "#000000", color: "#ffffff" } : undefined}
                title="Align text center"
              >
                <AlignCenter className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={(e) => { e.stopPropagation(); onUpdate?.((b) => ({ ...b, align: "right" })); }}
                className={`w-7 h-7 rounded-lg flex items-center justify-center transition-colors focus:outline-none ${
                  block?.align === "right" ? "!bg-black !text-white shadow-2xs font-bold" : "text-slate-600 hover:bg-slate-100"
                }`}
                style={block?.align === "right" ? { backgroundColor: "#000000", color: "#ffffff" } : undefined}
                title="Align text right"
              >
                <AlignRight className="w-3.5 h-3.5" />
              </button>
            </>
          )}
          <CustomColorButton
            color={block?.color}
            onChange={(newCol) => onUpdate?.((b) => ({ ...b, color: newCol }))}
            title="Custom text colour for this block"
          />
        </div>
      )}

      {/* Resize Option for Text & Image Blocks */}
      {(blockType === "text" || blockType === "image") && (
        <div className="relative">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setShowSizeMenu((prev) => !prev);
            }}
            className={`w-7 h-7 rounded-lg flex items-center justify-center transition-colors ${
              showSizeMenu || block?.fontSize || block?.imageWidth
                ? "bg-blue-600 text-white shadow-2xs font-bold"
                : "text-slate-600 hover:bg-slate-100 hover:text-slate-950"
            }`}
            title="Resize size of this element"
          >
            <Maximize2 className="w-3.5 h-3.5" />
          </button>

          {showSizeMenu && (
            <div
              onClick={(e) => e.stopPropagation()}
              className="absolute right-0 top-full mt-1.5 p-2.5 bg-white/98 backdrop-blur-md rounded-xl shadow-xl border border-slate-200 z-50 w-48 text-xs animate-in fade-in zoom-in-95 duration-100"
            >
              <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2">
                {blockType === "text" ? "Font Size" : "Image Width"}
              </div>

              {blockType === "text" ? (
                <div className="grid grid-cols-2 gap-1.5">
                  {[
                    { label: "Small", val: "14px" },
                    { label: "Medium", val: "18px" },
                    { label: "Large", val: "26px" },
                    { label: "Display", val: "40px" },
                  ].map((s) => (
                    <button
                      key={s.val}
                      type="button"
                      onClick={() => {
                        onUpdate?.((b) => ({ ...b, fontSize: s.val }));
                        setShowSizeMenu(false);
                      }}
                      className={`p-1.5 rounded-lg text-center font-medium transition-colors focus:outline-none ${
                        (block?.fontSize || "18px") === s.val
                          ? "!bg-black !text-white font-bold"
                          : "bg-slate-100 hover:bg-slate-200 text-slate-700"
                      }`}
                      style={(block?.fontSize || "18px") === s.val ? { backgroundColor: "#000000", color: "#ffffff" } : undefined}
                    >
                      <div className="font-bold text-[11px]">{s.label}</div>
                      <div className="text-[9px] opacity-75">{s.val}</div>
                    </button>
                  ))}
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-1.5">
                  {[
                    { label: "Compact", val: "260px" },
                    { label: "Medium", val: "440px" },
                    { label: "Wide", val: "680px" },
                    { label: "Full", val: "100%" },
                  ].map((w) => (
                    <button
                      key={w.val}
                      type="button"
                      onClick={() => {
                        onUpdate?.((b) => ({ ...b, imageWidth: w.val }));
                        setShowSizeMenu(false);
                      }}
                      className={`p-1.5 rounded-lg text-center font-medium transition-colors focus:outline-none ${
                        (block?.imageWidth || "440px") === w.val
                          ? "!bg-black !text-white font-bold"
                          : "bg-slate-100 hover:bg-slate-200 text-slate-700"
                      }`}
                      style={(block?.imageWidth || "440px") === w.val ? { backgroundColor: "#000000", color: "#ffffff" } : undefined}
                    >
                      <div className="font-bold text-[11px]">{w.label}</div>
                      <div className="text-[9px] opacity-75">{w.val}</div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Move Up */}
      <button
        type="button"
        onClick={(e) => { e.stopPropagation(); onMoveUp?.(); }}
        disabled={isFirst}
        className={`w-7 h-7 rounded-lg flex items-center justify-center transition-all ${
          isFirst ? "text-slate-300 cursor-not-allowed" : "text-slate-600 hover:bg-slate-100 hover:text-slate-900 active:scale-95"
        }`}
        title={isFirst ? "At top of page" : "Move block up"}
      >
        <ChevronUp className="w-4 h-4" />
      </button>

      {/* Move Down */}
      <button
        type="button"
        onClick={(e) => { e.stopPropagation(); onMoveDown?.(); }}
        disabled={isLast}
        className={`w-7 h-7 rounded-lg flex items-center justify-center transition-all ${
          isLast ? "text-slate-300 cursor-not-allowed" : "text-slate-600 hover:bg-slate-100 hover:text-slate-900 active:scale-95"
        }`}
        title={isLast ? "At bottom of page" : "Move block down"}
      >
        <ChevronDown className="w-4 h-4" />
      </button>

      {/* Duplicate */}
      <button
        type="button"
        onClick={(e) => { e.stopPropagation(); onDuplicate?.(); }}
        className="w-7 h-7 rounded-lg flex items-center justify-center text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-all active:scale-95"
        title="Duplicate block"
      >
        <Copy className="w-3.5 h-3.5" />
      </button>

      <div className="w-px h-4 bg-slate-200 mx-0.5" />

      {/* Delete / Remove */}
      <button
        type="button"
        onClick={(e) => { e.stopPropagation(); onDelete?.(); }}
        className="w-7 h-7 rounded-lg flex items-center justify-center text-rose-500 hover:bg-rose-50 hover:text-rose-700 transition-all active:scale-95"
        title="Delete block"
      >
        <Trash2 className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}

// In-app replacement for window.prompt()/window.confirm() — instead of the
// browser's native "localhost:5173 says" dialog, this shows a themed modal
// that matches the rest of the editor. Any component can call
// `useContext(PromptContext)` to get an async `requestPrompt(message, defaultValue)`
// function that resolves to the entered string, or null if cancelled — same
// contract as window.prompt(), just await it since it's a promise now.
export const PromptContext = createContext(async (message, defaultValue = "") => window.prompt(message, defaultValue));
