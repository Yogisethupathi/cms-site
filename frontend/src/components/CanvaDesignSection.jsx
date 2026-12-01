import { useState, useRef, useEffect } from "react";
import {
  Sparkles, ChevronDown, ChevronLeft, ChevronRight,
  Info, Copy, Download,
  Check, Maximize2, Palette, Layers, Eye, FileText, CheckCircle2,
  ExternalLink, ArrowRight, Wand2
} from "lucide-react";
import { renderSpecificCanvaSvg, renderTemplateMiniThumbnail } from "./CanvaFlyerSvgTemplates.jsx";

import { generateIndustryPoster, INDUSTRY_CATEGORIES, ALL_SUPPORTED_INDUSTRIES, getIndustryConfig } from "../posterEngine/index.js";

export const ORIGINAL_CANVA_TEMPLATES = [
  {
    id: "azalea-fitness",
    title: "Azalea Fitness Gym & Yoga Studio Grand Opening 20% Off Flyer",
    shortTitle: "Azalea Fitness",
    creator: "azaleawellness",
    creatorAvatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80",
    badge: "User Match",
    isPremium: true,
    rating: "4.9",
    downloads: "24.8k",
    format: "EPS, SVG, Print Ready",
    size: "A4 (2480 × 3508 px)",
    dpi: "300 DPI",
    colorScheme: {
      primary: "#000000", // Black text
      secondary: "#ffffff", // White background
      accent: "#f1f5f9",
      highlight: "#f97316",
      bg: "#ffffff"
    },
    category: "Fitness & Sport",
    headline: "20% OFF AZALEA FITNESS",
    subheadline: "For new members · Yoga, gym & high-performance athletic training.",
    quote: "NOW OPEN · 4 AM TO 11 PM",
    steps: [
      { step: "01", title: "Free Trial", desc: "Access all studio classes and sauna free for 3 days." },
      { step: "02", title: "Personal Coaching", desc: "Customized nutrition and biomechanics training." },
      { step: "03", title: "Daily Wellness", desc: "Hot yoga, breathwork, and recovery lounge." }
    ],
    contact: "4 am to 11 pm\nGrove Court, Hawaii\nwww.azaleafitness.com",
    companyText: "Azalea Fitness & Wellness Studio — Grove Court, Hawaii. Open 4 am to 11 pm daily."
  },
  {
    id: "climate-wildlife",
    title: "Climate Change and Wildlife Environmental Educational Infographic Poster",
    shortTitle: "Climate & Wildlife",
    creator: "ecovision",
    creatorAvatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&auto=format&fit=crop&q=80",
    badge: "User Match",
    isPremium: false,
    rating: "5.0",
    downloads: "31.2k",
    format: "SVG, AI, PDF",
    size: "A4 (2480 × 3508 px)",
    dpi: "300 DPI",
    colorScheme: {
      primary: "#0284c7", // Sky Blue
      secondary: "#0f4a47", // Deep Forest Teal
      accent: "#bae6fd",
      highlight: "#4ade80",
      bg: "#7dd3fc"
    },
    category: "Nature & Education",
    headline: "CLIMATE CHANGE AND WILDLIFE",
    subheadline: "Protecting vulnerable ecosystems, migration routes & threatened species.",
    quote: "SAFEGUARD OUR PLANET'S BIODIVERSITY",
    steps: [
      { step: "01", title: "Habitat Loss", desc: "Conserving fragile ecosystems from rapid degradation." },
      { step: "02", title: "Migration Routes", desc: "Protecting seasonal wildlife flight corridors." },
      { step: "03", title: "Conservation Efforts", desc: "Grassroots action to restore natural balance." }
    ],
    contact: "www.wildlifeprotect.org",
    companyText: "Global Wildlife & Climate Initiative — Support habitat restoration worldwide."
  },
  {
    id: "we-are-hiring",
    title: "We Are Hiring Liceria & Co. Modern Corporate Recruitment Career Flyer",
    shortTitle: "We Are Hiring",
    creator: "liceriacareers",
    creatorAvatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=100&auto=format&fit=crop&q=80",
    badge: "User Match",
    isPremium: true,
    rating: "4.9",
    downloads: "19.5k",
    format: "SVG, Figma, EPS",
    size: "A4 (2480 × 3508 px)",
    dpi: "300 DPI",
    colorScheme: {
      primary: "#0f172a", // Deep Midnight Slate
      secondary: "#0284c7", // Electric Cyan
      accent: "#f1f5f9",
      highlight: "#38bdf8",
      bg: "#ffffff"
    },
    category: "Corporate & Career",
    headline: "WE ARE HIRING",
    subheadline: "We Are Hiring exceptional talent to join a team committed to quality and innovation.",
    quote: "OPEN POSITIONS · JOIN OUR WORLD-CLASS TEAM",
    steps: [
      { step: "01", title: "Web Developer", desc: "Full-stack React, Node.js & cloud infrastructure." },
      { step: "02", title: "Sales Marketing", desc: "Enterprise growth and performance revenue funnels." },
      { step: "03", title: "Graphic Designer", desc: "Bespoke brand identities and vector systems." }
    ],
    contact: "hello@reallygreatsite.com",
    companyText: "Liceria & Co. — Send your resume to hello@reallygreatsite.com"
  },
  {
    id: "retro-window-poster",
    title: "Y2K Retro Wonder Poster Topic Pastel OS Windows Flyer",
    shortTitle: "Retro Y2K Window Poster",
    creator: "pixelwonder",
    creatorAvatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80",
    badge: "User Match",
    isPremium: true,
    rating: "5.0",
    downloads: "32.8k",
    format: "SVG, AI, PDF, Figma",
    size: "A4 (2480 × 3508 px)",
    dpi: "300 DPI",
    colorScheme: {
      primary: "#ec4899", // Pastel Pink
      secondary: "#0d9488", // Mint Green
      accent: "#ccfbf1",
      highlight: "#f472b6",
      bg: "#6ee7b7"
    },
    category: "Retro & Education",
    headline: "YOUR WONDER POSTER TOPIC",
    subheadline: "The subtitle of your topic goes here — explain, exemplify & define.",
    quote: "INCLUDING REAL-LIFE EXAMPLES & FUN FACTS",
    steps: [
      { step: "01", title: "Exemplify", desc: "Real-life examples make ideas about your topic relatable." },
      { step: "02", title: "Show", desc: "Eye-catching images to make information easier to remember." },
      { step: "03", title: "Define & Cite", desc: "Share important details and cite your sources." }
    ],
    contact: "hello@wonderposter.org",
    companyText: "Retro Y2K Aesthetic Wonder Poster Template — Mint Grid Canvas with Floating Window Badges."
  },
  {
    id: "lumina-roastery",
    title: "Lumina Specialty Coffee Festival & Artisan Roastery Showcase",
    shortTitle: "Artisan Cafe & Bakery",
    creator: "roastcraft",
    creatorAvatar: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=100&auto=format&fit=crop&q=80",
    badge: "Bestseller",
    isPremium: false,
    rating: "4.9",
    downloads: "18.9k",
    format: "EPS, SVG, INDD",
    size: "A4 (2480 × 3508 px)",
    dpi: "300 DPI",
    colorScheme: {
      primary: "#d97706", // Amber Gold
      secondary: "#2c1810", // Roasted Espresso
      accent: "#fef3c7",
      highlight: "#f59e0b",
      bg: "#2c1810"
    },
    category: "Food & Cafe",
    headline: "CRAFTED COFFEE & BAKES",
    subheadline: "Micro-batch single-origin roasts, ceremonial grade matcha, and freshly laminated pastries.",
    quote: "ROASTED WITH OBSESSIVE PASSION",
    steps: [
      { step: "01", title: "Direct Trade", desc: "Single-origin beans sourced directly from growers." },
      { step: "02", title: "Micro Roasting", desc: "Small-batch drum roasting to highlight flavor." },
      { step: "03", title: "Artisan Bakes", desc: "French sourdough pastries baked fresh every dawn." }
    ],
    contact: "1800 586 4621",
    companyText: "Lumina Roastery & Cafe — Serving specialty coffee enthusiasts across 12 flagship stores."
  },
  {
    id: "business-conference-2024",
    title: "2024 Business Conference Keynote Speaker Corporate Brochure",
    shortTitle: "2024 Business Conference",
    creator: "borcellebrand",
    creatorAvatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&auto=format&fit=crop&q=80",
    badge: "Keynote Pro",
    isPremium: true,
    rating: "5.0",
    downloads: "27.5k",
    format: "EPS, SVG, INDD",
    size: "A4 (2480 × 3508 px)",
    dpi: "300 DPI",
    colorScheme: {
      primary: "#0284c7", // Cobalt Blue
      secondary: "#1e293b", // Deep Navy Slate
      accent: "#e0f2fe",
      highlight: "#38bdf8",
      bg: "#1e293b"
    },
    category: "Conference & Corporate",
    headline: "2024 BUSINESS CONFERENCE",
    subheadline: "Featuring Keynote Directors Aaron Loeb, Avery Davis & Drew Feig.",
    quote: "THURSDAY 25 MAY · 09:00 AM - 03:00 PM",
    steps: [
      { step: "01", title: "Aaron Loeb", desc: "Creative Director & Founder — Keynote Speaker" },
      { step: "02", title: "Avery Davis", desc: "Creative Director & Co-Founder — Keynote Speaker" },
      { step: "03", title: "Drew Feig", desc: "Creative Director & Founder — Keynote Speaker" }
    ],
    contact: "+123-456-7890",
    companyText: "Borcelle Annual 2024 Business Conference — 123 Anywhere St., Any City."
  },
  {
    id: "grand-azure-hotel",
    title: "Grand Azure Luxury Resort & Oceanfront Spa Grand Opening Brochure",
    shortTitle: "Resort & Luxury Hotel",
    creator: "azurestudio",
    creatorAvatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=100&auto=format&fit=crop&q=80",
    badge: "5-Star Elite",
    isPremium: true,
    rating: "5.0",
    downloads: "21.4k",
    format: "SVG, AI, PDF, Print Ready",
    size: "A4 (2480 × 3508 px)",
    dpi: "300 DPI",
    colorScheme: {
      primary: "#0284c7", // Ocean Azure
      secondary: "#0b132b", // Deep Midnight
      accent: "#e0f2fe",
      highlight: "#38bdf8",
      bg: "#ffffff"
    },
    category: "Hospitality & Travel",
    headline: "EXPERIENCE THE AZURE",
    subheadline: "Coastal penthouse suites, overwater bungalows, and Michelin-caliber gastronomic experiences.",
    quote: "WHERE TIMELESS ELEGANCE MEETS THE OCEAN",
    steps: [
      { step: "01", title: "Oceanfront Suites", desc: "Private infinity plunge pools and terrace bars." },
      { step: "02", title: "Wellness Spa", desc: "Thermal hydrotherapy & signature botanical rituals." },
      { step: "03", title: "Michelin Dining", desc: "Farm-to-table coastal cuisine and sunset lounge." }
    ],
    contact: "1800 298 7321",
    companyText: "The Grand Azure Hotel & Resort — Voted Top 10 Luxury Destinations in the World."
  },
  {
    id: "auracare-medical",
    title: "AuraCare Health Institute Modern Clinical Care & Wellness Summit",
    shortTitle: "Hospital & Medical Care",
    creator: "medpulse",
    creatorAvatar: "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=100&auto=format&fit=crop&q=80",
    badge: "Verified Medical",
    isPremium: true,
    rating: "4.9",
    downloads: "24.1k",
    format: "SVG, Figma, PDF",
    size: "A4 (2480 × 3508 px)",
    dpi: "300 DPI",
    colorScheme: {
      primary: "#0d9488", // Medical Teal
      secondary: "#042f2e", // Deep Clinical Slate
      accent: "#ccfbf1",
      highlight: "#14b8a6",
      bg: "#f0fdfa"
    },
    category: "Healthcare & Clinic",
    headline: "PRECISION HEALTHCARE",
    subheadline: "World-class robotic surgery, board-certified clinical specialists, and compassionate 24/7 care.",
    quote: "YOUR HEALTH IS OUR GREATEST COMMITMENT",
    steps: [
      { step: "01", title: "Advanced Diagnostics", desc: "High-resolution imaging & rapid molecular labs." },
      { step: "02", title: "Surgical Center", desc: "Minimally invasive robotic surgical suites." },
      { step: "03", title: "24/7 Emergency Care", desc: "Dedicated trauma units and comprehensive ICU." }
    ],
    contact: "1800 999 4325",
    companyText: "AuraCare Medical Institute — Certified Center of Clinical Excellence and Medical Innovation."
  },
  {
    id: "digital-marketing-workshop",
    title: "Digital Marketing Workshop with Olivia Wilson Masterclass Flyer",
    shortTitle: "Marketing Workshop",
    creator: "growthexpert",
    creatorAvatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=100&auto=format&fit=crop&q=80",
    badge: "User Photo Match",
    isPremium: false,
    rating: "4.9",
    downloads: "19.3k",
    format: "SVG, AI, PDF",
    size: "A4 (2480 × 3508 px)",
    dpi: "300 DPI",
    colorScheme: {
      primary: "#9333ea", // Vibrant Purple
      secondary: "#0d9488", // Teal Accent
      accent: "#f3e8ff",
      highlight: "#c084fc",
      bg: "#ffffff"
    },
    category: "Workshop & Seminar",
    headline: "DIGITAL MARKETING WORKSHOP",
    subheadline: "Masterclass with Olivia Wilson (Digital Marketing Expert).",
    quote: "AUGUST 10TH, 2024 · 11:00 PM · REGISTER NOW",
    steps: [
      { step: "01", title: "Growth Funnels", desc: "High-converting ad hooks and performance funnels." },
      { step: "02", title: "Content Engine", desc: "Viral short-form production and customer retention." },
      { step: "03", title: "Conversion Mastery", desc: "Live landing page teardowns and blended ROI scaling." }
    ],
    contact: "www.reallygreatsite.com",
    companyText: "Digital Marketing Masterclass with Olivia Wilson — Register now for live access."
  },
  {
    id: "pride-art-showcase",
    title: "Calais University Pride Art Showcase Abstract Exhibition Poster",
    shortTitle: "Pride Art Showcase",
    creator: "calaisarts",
    creatorAvatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&auto=format&fit=crop&q=80",
    badge: "User Photo Match",
    isPremium: true,
    rating: "5.0",
    downloads: "22.6k",
    format: "SVG, Figma, PDF",
    size: "A4 (2480 × 3508 px)",
    dpi: "300 DPI",
    colorScheme: {
      primary: "#1d4ed8", // Klein Blue
      secondary: "#f472b6", // Blush Rose
      accent: "#f5f5dc", // Sand
      highlight: "#d97706", // Caramel Ochre
      bg: "#1d4ed8"
    },
    category: "Art & Exhibition",
    headline: "PRIDE ART SHOWCASE",
    subheadline: "Calais University presents: An exhibit to support and showcase our LGBTQ+ students.",
    quote: "ALL MONTH OF JUNE | 10 AM TO 5 PM | ART CENTER",
    steps: [
      { step: "01", title: "Student Pavilion", desc: "Curated multimedia, acrylics and canvas paintings." },
      { step: "02", title: "Sculpture Garden", desc: "Contemporary spatial ceramic and metal works." },
      { step: "03", title: "Live Gallery Talks", desc: "Artist panel discussions every Friday at 2:00 PM." }
    ],
    contact: "123-456-7890",
    companyText: "Calais University Pride Art Showcase — Exhibition open all month of June at the Art Center."
  }
];

export const INDUSTRY_POSTER_TEMPLATES = ALL_SUPPORTED_INDUSTRIES.map((ind, idx) => {
  const cfg = getIndustryConfig(ind.id);
  const layout = (cfg.layouts && cfg.layouts[idx % cfg.layouts.length]) || "split-diagonal-hero";
  return generateIndustryPoster({
    industryKey: ind.id,
    layoutStyle: layout,
    seed: 200 + idx,
  }).template;
});

export const CANVA_TEMPLATES = [
  ...ORIGINAL_CANVA_TEMPLATES,
  ...INDUSTRY_POSTER_TEMPLATES,
];

export const TEMPLATE_AI_CONFIGS = {
  "azalea-fitness": {
    headlines: [
      "20% OFF AZALEA FITNESS",
      "30% OFF ALL ACCESS PASS",
      "JOIN AZALEA YOGA & GYM",
      "50% OFF SUMMER STRENGTH",
      "NEW MEMBER VIP PASS"
    ],
    palettes: [
      { name: "Signature Blaze", primary: "#f97316", secondary: "#ea580c" },
      { name: "Electric Neon", primary: "#84cc16", secondary: "#0f172a" },
      { name: "Hyper Violet", primary: "#a855f7", secondary: "#18181b" },
      { name: "Power Crimson", primary: "#ef4444", secondary: "#000000" },
      { name: "Zen Teal", primary: "#14b8a6", secondary: "#0f172a" }
    ],
    copyVariations: [
      {
        subheadline: "For new members · High intensity interval training, breathwork & hot yoga.",
        quote: "NOW OPEN · 4 AM TO 11 PM",
        steps: [
          { step: "01", title: "Free 3-Day Pass", desc: "Full access to cardio deck, infrared sauna & hot yoga." },
          { step: "02", title: "Pro Biomechanics", desc: "1-on-1 assessment with certified performance coaches." },
          { step: "03", title: "Recovery Suite", desc: "Cold plunge tubs, compression therapy & sports massage." }
        ]
      },
      {
        subheadline: "Transform mind and body with Hawaii's premier athletic sanctuary.",
        quote: "DISCOVER YOUR POTENTIAL · ENROLL TODAY",
        steps: [
          { step: "01", title: "Mindful Movement", desc: "Vinyasa flow, restorative yin, and sound bath sessions." },
          { step: "02", title: "Strength & Power", desc: "Olympic lifting platforms and functional turf zones." },
          { step: "03", title: "Holistic Nutrition", desc: "Customized macro tracking and fresh juice elixir bar." }
        ]
      }
    ]
  },
  "climate-wildlife": {
    headlines: [
      "CLIMATE CHANGE AND WILDLIFE",
      "PROTECT PLANET BIODIVERSITY",
      "SAVE ENDANGERED HABITATS",
      "CLIMATE ACTION FOR NATURE",
      "PRESERVE OUR WILD EARTH"
    ],
    palettes: [
      { name: "Sky & Forest", primary: "#0284c7", secondary: "#0f4a47" },
      { name: "Rainforest Emerald", primary: "#059669", secondary: "#064e3b" },
      { name: "Coral Reef Cyan", primary: "#06b6d4", secondary: "#164e63" },
      { name: "Sunlit Prairie", primary: "#d97706", secondary: "#14532d" },
      { name: "Arctic Frost", primary: "#38bdf8", secondary: "#0c4a6e" }
    ],
    copyVariations: [
      {
        subheadline: "Protecting endangered wildlife corridors, fragile oceans, and ancient boreal forests.",
        quote: "ACT NOW TO PROTECT TOMORROW'S BIODIVERSITY",
        steps: [
          { step: "01", title: "Canopy Defense", desc: "Stopping deforestation through local indigenous stewardship." },
          { step: "02", title: "Marine Sanctuaries", desc: "Guarding vital migratory routes and bleaching coral reefs." },
          { step: "03", title: "Carbon Offset", desc: "Direct funding for high-integrity reforestation programs." }
        ]
      },
      {
        subheadline: "Empowering global conservation science and grassroots ecological restoration.",
        quote: "EVERY SPECIES MATTERS · JOIN THE MOVEMENT",
        steps: [
          { step: "01", title: "Species Census", desc: "Satellite and drone tracking of vulnerable populations." },
          { step: "02", title: "Habitat Corridors", desc: "Reconnecting fragmented migration paths across continents." },
          { step: "03", title: "Community Education", desc: "Classroom kits and youth biodiversity summits worldwide." }
        ]
      }
    ]
  },
  "we-are-hiring": {
    headlines: [
      "WE ARE HIRING",
      "JOIN OUR INNOVATION TEAM",
      "BUILD YOUR CAREER WITH US",
      "NOW HIRING TOP TALENT",
      "SHAPE THE FUTURE AT LICERIA"
    ],
    palettes: [
      { name: "Midnight & Cyan", primary: "#0f172a", secondary: "#0284c7" },
      { name: "Deep Indigo & Gold", primary: "#1e1b4b", secondary: "#f59e0b" },
      { name: "Modern Royal Blue", primary: "#1d4ed8", secondary: "#38bdf8" },
      { name: "Dark Slate & Emerald", primary: "#0f172a", secondary: "#10b981" },
      { name: "Monochrome Steel", primary: "#18181b", secondary: "#64748b" }
    ],
    copyVariations: [
      {
        subheadline: "We Are Hiring exceptional minds to build groundbreaking scalable digital products.",
        quote: "COMPETITIVE SALARY · REMOTE-FIRST · EQUITY OPTIONS",
        steps: [
          { step: "01", title: "Senior React Engineer", desc: "Architect real-time responsive web interfaces & APIs." },
          { step: "02", title: "Product Marketing Lead", desc: "Drive global brand positioning and enterprise revenue funnels." },
          { step: "03", title: "UI/UX Brand Designer", desc: "Create bespoke design systems and engaging vector graphics." }
        ]
      },
      {
        subheadline: "Accelerate your career in a fast-paced culture centered on craftsmanship and empathy.",
        quote: "ANNUAL RETREATS · UNLIMITED PTO · WELLNESS STIPEND",
        steps: [
          { step: "01", title: "Full Stack Developer", desc: "Build scalable cloud services with Node.js and TypeScript." },
          { step: "02", title: "Growth Strategist", desc: "Optimize conversion rate experiments and outbound marketing." },
          { step: "03", title: "Creative Art Director", desc: "Lead multimedia visual storytelling and global ad campaigns." }
        ]
      }
    ]
  },
  "retro-window-poster": {
    headlines: [
      "YOUR WONDER POSTER TOPIC",
      "Y2K CYBER WONDER LAB",
      "RETRO PIXEL DREAMS",
      "CREATIVE DIGITAL MINDS",
      "EXPLORE DISCOVER CREATE"
    ],
    palettes: [
      { name: "Pastel Pop", primary: "#ec4899", secondary: "#0d9488" },
      { name: "Cyber Lavender", primary: "#a855f7", secondary: "#06b6d4" },
      { name: "Retro Lemonade", primary: "#eab308", secondary: "#ec4899" },
      { name: "Mint Bubblegum", primary: "#f472b6", secondary: "#14b8a6" },
      { name: "Electric Arcade", primary: "#3b82f6", secondary: "#f97316" }
    ],
    copyVariations: [
      {
        subheadline: "The subtitle of your topic goes here — explain, exemplify & define.",
        quote: "INCLUDING REAL-LIFE EXAMPLES & NOSTALGIC POP CULTURE",
        steps: [
          { step: "01", title: "Exemplify", desc: "Real-life examples make complex nostalgic ideas relatable." },
          { step: "02", title: "Showcase", desc: "Eye-catching pixel graphics to make information stick." },
          { step: "03", title: "Define & Cite", desc: "Share curated factoids and credit inspiration sources." }
        ]
      },
      {
        subheadline: "Nostalgic digital aesthetics meeting modern educational infographic storytelling.",
        quote: "VAPORWAVE VIBES · INFINITE POSSIBILITIES",
        steps: [
          { step: "01", title: "Brainstorm", desc: "Unpack creative concepts into bite-sized retro window tiles." },
          { step: "02", title: "Illustrate", desc: "Use isometric geometry and pastel duotones for punchy visual pop." },
          { step: "03", title: "Publish", desc: "Share your wonder poster across print and social feeds." }
        ]
      }
    ]
  },
  "lumina-roastery": {
    headlines: [
      "CRAFTED COFFEE & BAKES",
      "LUMINA SPECIALTY ROASTERS",
      "ARTISAN BREWS & FRESH BAKERY",
      "OBSESSIVELY ROASTED COFFEE",
      "AWAKEN YOUR MORNING PALATE"
    ],
    palettes: [
      { name: "Espresso & Amber", primary: "#d97706", secondary: "#2c1810" },
      { name: "Dark Cocoa & Caramel", primary: "#b45309", secondary: "#1c100a" },
      { name: "Matcha Latte & Cream", primary: "#65a30d", secondary: "#292524" },
      { name: "Velvet Cinnamon", primary: "#ea580c", secondary: "#3b1d11" },
      { name: "Nordic Pour Over", primary: "#0284c7", secondary: "#1c1917" }
    ],
    copyVariations: [
      {
        subheadline: "Micro-batch single-origin roasts, ceremonial grade matcha, and freshly laminated pastries.",
        quote: "ROASTED FRESH EVERY DAWN · SERVED WITH OBSESSIVE CARE",
        steps: [
          { step: "01", title: "Direct Farm Sourcing", desc: "High-altitude arabica beans traded directly with farmers." },
          { step: "02", title: "Small Drum Roasting", desc: "Precisely profiled small batches to highlight fruit & floral notes." },
          { step: "03", title: "Sourdough Pastries", desc: "Cultured French butter doughs fermented over 36 slow hours." }
        ]
      },
      {
        subheadline: "A curated cafe experience celebrating third-wave coffee craftsmanship and community.",
        quote: "OPEN DAILY FROM 6:30 AM · FREE WI-FI & OUTDOOR PATIO",
        steps: [
          { step: "01", title: "Pour-Over Flights", desc: "Taste Ethiopian, Colombian and Gesha origins side-by-side." },
          { step: "02", title: "House Made Syrups", desc: "Madagascar vanilla bean, organic lavender & brown sugar cardamom." },
          { step: "03", title: "Take-Home Beans", desc: "Whole-bean bags nitrogen-flushed for peak flavor retention." }
        ]
      }
    ]
  },
  "business-conference-2024": {
    headlines: [
      "2024 BUSINESS CONFERENCE",
      "GLOBAL LEADERSHIP SUMMIT 2024",
      "SCALE & TRANSFORM ENTERPRISE",
      "THE FUTURE OF COMMERCE 2024",
      "EXECUTIVE KEYNOTE & EXPO"
    ],
    palettes: [
      { name: "Cobalt & Navy", primary: "#0284c7", secondary: "#1e293b" },
      { name: "Royal Executive", primary: "#4f46e5", secondary: "#0f172a" },
      { name: "Emerald Venture", primary: "#059669", secondary: "#1e293b" },
      { name: "Gold Titanium", primary: "#d97706", secondary: "#0f172a" },
      { name: "Deep Crimson Pro", primary: "#dc2626", secondary: "#18181b" }
    ],
    copyVariations: [
      {
        subheadline: "Featuring visionary founders, venture capitalists, and technological disruptors.",
        quote: "THURSDAY 25 MAY · 09:00 AM - 03:00 PM · GRAND BALLROOM",
        steps: [
          { step: "01", title: "AI Enterprise Scaling", desc: "Autonomous workflows and predictive analytics at scale." },
          { step: "02", title: "Capital Allocation", desc: "Navigating venture rounds and profitable unit economics." },
          { step: "03", title: "Global Talent Retention", desc: "Cultivating high-trust, async-first distributed teams." }
        ]
      },
      {
        subheadline: "Connect with over 1,200 senior executives and industry pioneers shaping next-gen commerce.",
        quote: "REGISTER FOR EARLY BIRD VIP PASSES · LIMITED CAPACITY",
        steps: [
          { step: "01", title: "Keynote Firesides", desc: "Unfiltered discussions with Unicorn founders and market analysts." },
          { step: "02", title: "Executive Roundtables", desc: "Intimate peer problem-solving sessions under Chatham House rules." },
          { step: "03", title: "Networking Reception", desc: "Private rooftop lounge, curated dining & one-on-one deal rooms." }
        ]
      }
    ]
  },
  "grand-azure-hotel": {
    headlines: [
      "EXPERIENCE THE AZURE",
      "GRAND AZURE LUXURY RESORT",
      "TIMELESS COASTAL ELEGANCE",
      "OCEANFRONT RESORT & SPA",
      "ESCAPE TO LUXURY PARADISE"
    ],
    palettes: [
      { name: "Ocean Azure", primary: "#0284c7", secondary: "#0b132b" },
      { name: "Champagne Gold", primary: "#d97706", secondary: "#0f172a" },
      { name: "Aegean Turquoise", primary: "#06b6d4", secondary: "#0c4a6e" },
      { name: "Coral Sunset", primary: "#f43f5e", secondary: "#1e1b4b" },
      { name: "Tropical Sage", primary: "#10b981", secondary: "#064e3b" }
    ],
    copyVariations: [
      {
        subheadline: "Coastal penthouse suites, overwater bungalows, and Michelin-caliber gastronomic experiences.",
        quote: "WHERE TIMELESS ELEGANCE MEETS THE PACIFIC HORIZON",
        steps: [
          { step: "01", title: "Oceanfront Suites", desc: "Private infinity plunge pools, marble baths and 24/7 butler service." },
          { step: "02", title: "Botanical Spa", desc: "Hydrothermal salt therapy & bespoke marine botanical treatments." },
          { step: "03", title: "Michelin Gastronomy", desc: "Farm-to-table coastal cuisine and sunset cliffside lounge." }
        ]
      },
      {
        subheadline: "An intimate five-star sanctuary designed for restorative tranquility and refined indulgence.",
        quote: "VOTED WORLD'S TOP 10 ISLAND RESORTS · BOOK YOUR RETREAT",
        steps: [
          { step: "01", title: "Helipad Arrival", desc: "Private airport transfers and express yacht concierge." },
          { step: "02", title: "Private Beach Club", desc: "Cabana dining, paddleboarding and coral reef diving excursions." },
          { step: "03", title: "Sunset Terrace", desc: "Artisan sommelier wine tastings and live jazz performances." }
        ]
      }
    ]
  },
  "auracare-medical": {
    headlines: [
      "PRECISION HEALTHCARE",
      "AURACARE HEALTH INSTITUTE",
      "ADVANCED CLINICAL WELLNESS",
      "COMPASSIONATE MEDICINE",
      "EXCELLENCE IN PATIENT CARE"
    ],
    palettes: [
      { name: "Clinical Teal", primary: "#0d9488", secondary: "#042f2e" },
      { name: "Ultramarine Blue", primary: "#2563eb", secondary: "#0f172a" },
      { name: "Wellness Emerald", primary: "#059669", secondary: "#064e3b" },
      { name: "Modern Cyan", primary: "#0284c7", secondary: "#0f172a" },
      { name: "Royal Violet Care", primary: "#7c3aed", secondary: "#1e1b4b" }
    ],
    copyVariations: [
      {
        subheadline: "World-class robotic surgery, board-certified clinical specialists, and compassionate 24/7 care.",
        quote: "YOUR HEALTH IS OUR LIFELONG GREATEST COMMITMENT",
        steps: [
          { step: "01", title: "Rapid Diagnostics", desc: "3T MRI scanning, low-dose CT & immediate molecular lab results." },
          { step: "02", title: "Robotic Surgical Suites", desc: "Minimally invasive procedures for accelerated patient recovery." },
          { step: "03", title: "24/7 Emergency Care", desc: "Level-1 certified trauma bay and pediatric intensive care." }
        ]
      },
      {
        subheadline: "Pioneering preventive medicine, genetic wellness profiling, and individualized therapies.",
        quote: "CERTIFIED CENTER OF CLINICAL EXCELLENCE · WORLDWIDE",
        steps: [
          { step: "01", title: "Preventive Cardiology", desc: "Early biomarker screening and comprehensive cardiac health checks." },
          { step: "02", title: "Neuroscience Institute", desc: "Specialized cognitive health, memory care & neurological therapy." },
          { step: "03", title: "Telehealth Network", desc: "Instant virtual consultations with specialist doctors 365 days a year." }
        ]
      }
    ]
  },
  "digital-marketing-workshop": {
    headlines: [
      "DIGITAL MARKETING WORKSHOP",
      "GROWTH ACQUISITION MASTERCLASS",
      "VIRAL FUNNEL MASTERY 2025",
      "SCALE PERFORMANCE MARKETING",
      "HIGH CONVERTING ADS WORKSHOP"
    ],
    palettes: [
      { name: "Vibrant Purple", primary: "#9333ea", secondary: "#0d9488" },
      { name: "Cyber Coral", primary: "#f43f5e", secondary: "#0f172a" },
      { name: "Electric Cobalt", primary: "#2563eb", secondary: "#f59e0b" },
      { name: "Hyper Green & Dark", primary: "#10b981", secondary: "#0f172a" },
      { name: "Sunset Magenta", primary: "#db2777", secondary: "#1e1b4b" }
    ],
    copyVariations: [
      {
        subheadline: "Live masterclass with Olivia Wilson — scale paid social, customer retention & organic virality.",
        quote: "AUGUST 10TH, 2024 · 11:00 AM EST · LIVE STREAM & WORKBOOK",
        steps: [
          { step: "01", title: "Growth Funnels", desc: "Building irresistible ad hooks, video creatives & landing pages." },
          { step: "02", title: "Short-Form Virality", desc: "Systems for consistent TikTok, Reels and Shorts organic reach." },
          { step: "03", title: "Conversion Mastery", desc: "Live audience teardowns and scaling blended return on ad spend." }
        ]
      },
      {
        subheadline: "Actionable playbooks for founders, marketing heads, and creative entrepreneurs.",
        quote: "CERTIFICATE INCLUDED · Q&A SESSIONS · TEMPLATES PACK",
        steps: [
          { step: "01", title: "Audience Segmentation", desc: "Target high-intent buyers without relying on third-party cookies." },
          { step: "02", title: "Automated Email Flows", desc: "Welcome series and win-back campaigns that boost lifetime value." },
          { step: "03", title: "Budget Allocation", desc: "How to safely scale daily ad budgets from $100 to $10,000+." }
        ]
      }
    ]
  },
  "pride-art-showcase": {
    headlines: [
      "PRIDE ART SHOWCASE",
      "QUEER VOICES IN COLOR",
      "PRIDE IN FULL EXPRESSION",
      "CONTEMPORARY QUEER ART",
      "CALAIS PRIDE EXHIBITION"
    ],
    palettes: [
      { name: "Klein Blue & Rose", primary: "#1d4ed8", secondary: "#f472b6" },
      { name: "Vibrant Magenta", primary: "#db2777", secondary: "#d97706" },
      { name: "Spectrum Violet", primary: "#7c3aed", secondary: "#06b6d4" },
      { name: "Bold Rainbow Dark", primary: "#f59e0b", secondary: "#0f172a" },
      { name: "Coral Sunset", primary: "#ea580c", secondary: "#ec4899" }
    ],
    copyVariations: [
      {
        subheadline: "Calais University presents: An exhibit celebrating and elevating our LGBTQ+ artists.",
        quote: "ALL MONTH OF JUNE | 10 AM TO 5 PM | MAIN CAMPUS ART CENTER",
        steps: [
          { step: "01", title: "Student Pavilion", desc: "Curated multimedia, acrylics, photography and canvas paintings." },
          { step: "02", title: "Sculpture Garden", desc: "Contemporary spatial ceramic, neon glass and metal works." },
          { step: "03", title: "Live Gallery Talks", desc: "Featured artist panel discussions every Friday at 2:00 PM." }
        ]
      },
      {
        subheadline: "A vibrant celebration of identity, joy, resilience, and community creativity.",
        quote: "FREE ADMISSION FOR ALL · SILENT CHARITY ART AUCTION",
        steps: [
          { step: "01", title: "Interactive Murals", desc: "Contribute to a community-painted canvas celebrating pride." },
          { step: "02", title: "Digital Media Lab", desc: "Immersive VR installations and generative queer digital artwork." },
          { step: "03", title: "Youth Mentorship", desc: "Workshops pairing emerging student artists with gallery curators." }
        ]
      }
    ]
  }
};

// Resolves rich AI generation configurations for all 47 industry templates and legacy templates
export function getTemplateAiConfig(template) {
  if (!template) return TEMPLATE_AI_CONFIGS["azalea-fitness"];

  if (TEMPLATE_AI_CONFIGS[template.id]) {
    return TEMPLATE_AI_CONFIGS[template.id];
  }

  const indKey = template.industryKey || (template.id ? template.id.replace(/^ind_/, "").replace(/^engine-/, "").split("-")[0] : "gym");
  const indConfig = getIndustryConfig(indKey);

  const brand = template.shortTitle || indConfig?.content?.brand || indConfig?.name?.toUpperCase() || "PREMIER BRAND";
  const defHeadline = template.headline || indConfig?.content?.headline || "PREMIER SERVICES";
  const defSub = template.subheadline || indConfig?.content?.subhead || indConfig?.tagline || "Highest standards of quality and dedicated support.";
  const defQuote = template.quote || indConfig?.content?.quote || indConfig?.badgeText || "SPECIAL PROMOTION";
  const defSteps = template.steps || indConfig?.content?.steps || [
    { step: "01", title: "Top Quality", desc: "Crafted with highest standards & precision." },
    { step: "02", title: "Expert Care", desc: "Tailored to your exact requirements & style." },
    { step: "03", title: "Guaranteed Satisfaction", desc: "Top-tier results backed by our reputation." }
  ];

  const indName = indConfig?.name?.toUpperCase() || "SERVICE";
  const headlines = [
    defHeadline,
    `DISCOVER ${brand}`,
    `EXPERIENCE PREMIER ${indName}`,
    `EXCLUSIVE ${indName} OFFER`,
    `ELEVATE YOUR ${indConfig?.category?.toUpperCase() || "EXPERIENCE"}`,
    `TOP-RATED ${indName} 2026`,
  ];

  const palettes = (indConfig?.palettes && indConfig.palettes.length > 0)
    ? indConfig.palettes
    : [
        { name: "Modern Azure", primary: "#0284c7", secondary: "#0f172a" },
        { name: "Vibrant Coral", primary: "#ea580c", secondary: "#18181b" },
        { name: "Royal Emerald", primary: "#059669", secondary: "#064e3b" },
        { name: "Executive Violet", primary: "#7c3aed", secondary: "#1e1b4b" },
        { name: "Luxury Gold", primary: "#d97706", secondary: "#18181b" }
      ];

  const copyVariations = [
    {
      subheadline: defSub,
      quote: defQuote,
      steps: defSteps
    },
    {
      subheadline: `Join thousands of satisfied clients who choose ${brand} for excellence, performance, and unmatched results.`,
      quote: "LIMITED SPOTS AVAILABLE · BOOK TODAY",
      steps: [
        { step: "01", title: "Free Consultation", desc: "Personalized 1-on-1 assessment tailored to your exact needs." },
        { step: "02", title: "Custom Action Plan", desc: "Precision roadmap engineered for maximum convenience & speed." },
        { step: "03", title: "Dedicated Support", desc: "Direct specialist communication and lifetime satisfaction guarantee." }
      ]
    },
    {
      subheadline: `Unlock exclusive seasonal packages and premium member perks crafted for leaders and enthusiasts.`,
      quote: "VIP PRIVILEGES · CLAIM OFFER NOW",
      steps: [
        { step: "01", title: "Fast-Track Priority", desc: "Skip the waiting list with immediate scheduled appointments." },
        { step: "02", title: "Master Craftsmanship", desc: "Decades of proven industry mastery delivering refined excellence." },
        { step: "03", title: "Premium Guarantee", desc: "Comprehensive protection and worry-free experience guaranteed." }
      ]
    }
  ];

  return { headlines, palettes, copyVariations };
}

export default function CanvaDesignSection({ onOpenEditor, onOpenCanvaEditor, showToast, searchQuery = "" }) {
  const [selectedTemplate, setSelectedTemplate] = useState(CANVA_TEMPLATES[0]);
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedIndustry, setSelectedIndustry] = useState("all");
  const [previewOrientation, setPreviewOrientation] = useState("portrait");
  const [aiMenuOpen, setAiMenuOpen] = useState(false);
  const [infoModalOpen, setInfoModalOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [bookmarked, setBookmarked] = useState(false);
  const [fullscreenPreview, setFullscreenPreview] = useState(false);
  const [customHeadline, setCustomHeadline] = useState("");
  const [customSubheadline, setCustomSubheadline] = useState("");
  const [customQuote, setCustomQuote] = useState("");
  const [customSteps, setCustomSteps] = useState(null);
  const [isAiGenerating, setIsAiGenerating] = useState(false);
  const [activePaletteIndex, setActivePaletteIndex] = useState(0);

  const carouselRef = useRef(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  const updateScrollBounds = () => {
    const el = carouselRef.current;
    if (el) {
      setCanScrollLeft(el.scrollLeft > 10);
      setCanScrollRight(el.scrollLeft < el.scrollWidth - el.clientWidth - 10);
    }
  };

  useEffect(() => {
    const el = carouselRef.current;
    if (!el) return;
    updateScrollBounds();
    el.addEventListener("scroll", updateScrollBounds, { passive: true });
    window.addEventListener("resize", updateScrollBounds);
    return () => {
      el.removeEventListener("scroll", updateScrollBounds);
      window.removeEventListener("resize", updateScrollBounds);
    };
  }, []);

  // Template-specific tailored palettes that can be applied live
  const activeAiConfig = getTemplateAiConfig(selectedTemplate);
  const PALETTES = [
    { name: "Original", primary: selectedTemplate.colorScheme.primary, secondary: selectedTemplate.colorScheme.secondary },
    ...(activeAiConfig?.palettes || [])
  ];

  const currentPrimary = activePaletteIndex === 0 ? selectedTemplate.colorScheme.primary : (PALETTES[activePaletteIndex]?.primary || selectedTemplate.colorScheme.primary);
  const currentSecondary = activePaletteIndex === 0 ? selectedTemplate.colorScheme.secondary : (PALETTES[activePaletteIndex]?.secondary || selectedTemplate.colorScheme.secondary);

  const handleCopyLink = () => {
    navigator.clipboard?.writeText?.(window.location.href);
    setCopied(true);
    showToast?.("Template link copied to clipboard!");
    setTimeout(() => setCopied(false), 2200);
  };

  const handleBookmark = () => {
    setBookmarked(!bookmarked);
    showToast?.(bookmarked ? "Removed from saved templates" : "Saved to your Poster templates collection!");
  };

  const handleAiAction = (actionType) => {
    setAiMenuOpen(false);
    setIsAiGenerating(true);
    
    setTimeout(() => {
      setIsAiGenerating(false);
      const config = getTemplateAiConfig(selectedTemplate);

      if (actionType === "headline") {
        const current = customHeadline || selectedTemplate.headline;
        const list = config.headlines || [];
        const available = list.filter((h) => h && h.toLowerCase() !== current.toLowerCase());
        const nextHeadline = available.length > 0 ? available[Math.floor(Math.random() * available.length)] : (list[0] || selectedTemplate.headline);
        setCustomHeadline(nextHeadline);
        showToast?.(`AI generated headline: "${nextHeadline}"`);
      } else if (actionType === "palette") {
        const nextIndex = (activePaletteIndex + 1) % (PALETTES.length || 1);
        setActivePaletteIndex(nextIndex);
        const chosen = PALETTES[nextIndex] || PALETTES[0];
        showToast?.(`AI color harmony: ${chosen.name} (${chosen.primary})`);
      } else if (actionType === "copy") {
        const variations = config?.copyVariations || [];
        if (variations.length > 0) {
          const currentFirstTitle = customSteps?.[0]?.title || selectedTemplate?.steps?.[0]?.title;
          const available = variations.filter((v) => v.steps?.[0]?.title !== currentFirstTitle);
          const nextCopy = available.length > 0 ? available[Math.floor(Math.random() * available.length)] : variations[0];
          setCustomSubheadline(nextCopy.subheadline);
          setCustomQuote(nextCopy.quote);
          setCustomSteps(nextCopy.steps);
          showToast?.(`AI updated value propositions: ${nextCopy.steps.map((s) => s.title).join(", ")}`);
        } else {
          showToast?.(`AI generated value propositions for ${selectedTemplate.shortTitle}!`);
        }
      }
    }, 500);
  };

  const handleUseInEditor = () => {
    const activeHeadline = customHeadline || selectedTemplate.headline;
    const activeSubheadline = customSubheadline || selectedTemplate.subheadline;
    const activeQuote = customQuote || selectedTemplate.quote;
    const activeSteps = customSteps || selectedTemplate.steps;
    const activeColorScheme = {
      ...selectedTemplate.colorScheme,
      primary: currentPrimary,
      secondary: currentSecondary,
    };

    let regeneratedElements = null;
    if (selectedTemplate.isEnginePoster || selectedTemplate.industryKey) {
      const indKey = selectedTemplate.industryKey || (selectedTemplate.id ? selectedTemplate.id.replace(/^ind_/, "").replace(/^engine-/, "").split("-")[0] : "gym");
      const targetW = previewOrientation === "landscape" ? 640 : 500;
      const targetH = previewOrientation === "landscape" ? 360 : 667;
      const gen = generateIndustryPoster({
        industryKey: indKey,
        layoutStyle: selectedTemplate.layoutStyle,
        customInputs: {
          headline: activeHeadline,
          subhead: activeSubheadline,
          quote: activeQuote,
          steps: activeSteps,
          primary: currentPrimary,
          secondary: currentSecondary,
          colorScheme: activeColorScheme,
        },
        seed: selectedTemplate.seed || 200,
        canvasWidth: targetW,
        canvasHeight: targetH,
      });
      regeneratedElements = gen?.template?.elements;
    }

    const templateData = {
      ...selectedTemplate,
      headline: activeHeadline,
      subheadline: activeSubheadline,
      quote: activeQuote,
      steps: activeSteps,
      colorScheme: activeColorScheme,
      elements: regeneratedElements || selectedTemplate.elements,
      aspectRatio: previewOrientation === "landscape" ? "16:9" : "3:4",
    };

    if (onOpenCanvaEditor) {
      onOpenCanvaEditor(templateData);
      showToast?.(`Opening "${selectedTemplate.shortTitle}" in Poster Editor...`);
      return;
    }

    if (!onOpenEditor) return;
    const headline = customHeadline || selectedTemplate.headline;
    
    // Convert template to CMS editable blocks
    const templateBlocks = [
      {
        id: Date.now() + 1,
        type: "text",
        content: `${headline} — ${selectedTemplate.subheadline}`
      },
      {
        id: Date.now() + 2,
        type: "menu",
        title: selectedTemplate.quote,
        items: selectedTemplate.steps.map((s, idx) => ({
          id: Date.now() + 20 + idx,
          name: `Step ${s.step}: ${s.title}`,
          desc: s.desc,
          price: "Included"
        }))
      },
      {
        id: Date.now() + 3,
        type: "hours",
        rows: [
          { day: "Customer Support & Hotline", time: selectedTemplate.contact },
          { day: "Business Consultation", time: "Mon – Fri: 9:00 AM – 6:00 PM EST" }
        ]
      },
      {
        id: Date.now() + 4,
        type: "text",
        content: selectedTemplate.companyText
      }
    ];

    onOpenEditor({
      siteName: selectedTemplate.shortTitle,
      pageTitle: headline,
      heroColor: currentSecondary,
      heroImage: null,
      blocks: templateBlocks
    });

    showToast?.(`Opened "${selectedTemplate.shortTitle}" in site builder!`);
  };

  const handleDownloadSvg = () => {
    showToast?.(`Downloading ${selectedTemplate.shortTitle} (Print-Ready SVG)...`);
    // Create a temporary SVG download
    const svgElement = document.getElementById("active-canva-flyer-svg");
    if (!svgElement) return;
    const svgString = new XMLSerializer().serializeToString(svgElement);
    const blob = new Blob([svgString], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${selectedTemplate.id}-vector-flyer.svg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const scrollCarousel = (direction) => {
    const container = carouselRef.current;
    if (!container) return;
    const firstCard = container.firstElementChild;
    const cardStep = firstCard ? (firstCard.offsetWidth + 14) * 2 : 420;
    container.scrollBy({
      left: direction === "left" ? -cardStep : cardStep,
      behavior: "smooth"
    });
    setTimeout(updateScrollBounds, 350);
  };

  const q = (searchQuery || "").trim().toLowerCase();
  const filteredTemplates = CANVA_TEMPLATES.filter((t) => {
    // 1. Industry Category filter
    if (selectedCategory !== "all") {
      const cat = (t.category || "").toLowerCase();
      if (!cat.includes(selectedCategory.toLowerCase())) {
        return false;
      }
    }
    // 2. Specific industry filter
    if (selectedIndustry !== "all") {
      if (t.industryKey !== selectedIndustry && !t.id.includes(selectedIndustry)) {
        return false;
      }
    }
    // 3. Search text query
    if (!q) return true;
    return (
      (t.title && t.title.toLowerCase().includes(q)) ||
      (t.shortTitle && t.shortTitle.toLowerCase().includes(q)) ||
      (t.headline && t.headline.toLowerCase().includes(q)) ||
      (t.category && t.category.toLowerCase().includes(q)) ||
      (t.badge && t.badge.toLowerCase().includes(q))
    );
  });

  const displayHeadline = customHeadline || selectedTemplate.headline;
  const displaySubheadline = customSubheadline || selectedTemplate.subheadline;
  const displayQuote = customQuote || selectedTemplate.quote;
  const displaySteps = customSteps || selectedTemplate.steps || [];

  return (
    <section className="my-8 relative">
      {/* Section Header */}
      <div className="mb-5">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-gradient-to-r from-amber-500/15 via-orange-500/15 to-yellow-500/15 text-amber-900 border border-amber-300/60 shadow-xs">
              <Palette className="w-3.5 h-3.5 text-amber-600" />
              Poster Editor Studio
            </span>
            <span className="text-xs font-medium text-gray-500 bg-gray-100/90 px-2 py-0.5 rounded-full border border-gray-200/60">
              Vector & Print Ready
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mt-1 tracking-tight">
            Poster Flyer & Marketing Templates
          </h2>
          <p className="text-sm text-gray-500 mt-0.5 max-w-2xl">
            Choose high-impact flyer layouts, brochures, and vector designs. Customize in canvas or launch straight into the visual builder.
          </p>
        </div>
      </div>

      {/* INDUSTRY CATEGORY FILTER BAR */}
      <div className="mb-6 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 bg-white p-2.5 sm:p-3 rounded-2xl border border-gray-200/90 shadow-2xs">
        {/* Horizontal Category Scroll */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0 scrollbar-none flex-1">
          {INDUSTRY_CATEGORIES.map((cat) => {
            const isActive = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => {
                  setSelectedCategory(cat.id);
                  setSelectedIndustry("all");
                  const match = CANVA_TEMPLATES.find((t) => cat.id === "all" || (t.category || "").toLowerCase().includes(cat.id.toLowerCase()));
                  if (match) {
                    setSelectedTemplate(match);
                    setCustomHeadline("");
                    setCustomSubheadline("");
                    setCustomQuote("");
                    setCustomSteps(null);
                    setActivePaletteIndex(0);
                  }
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                  isActive
                    ? "bg-slate-900 text-white shadow-xs"
                    : "bg-gray-100 hover:bg-gray-200/70 text-slate-700"
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>

        {/* 47 Industries Quick Jump Dropdown */}
        <div className="flex items-center gap-2 shrink-0 border-t md:border-t-0 pt-2 md:pt-0 border-gray-100">
          <label className="text-xs font-bold text-slate-500 uppercase tracking-wider hidden lg:inline">
            Industry:
          </label>
          <select
            value={selectedIndustry}
            onChange={(e) => {
              const val = e.target.value;
              setSelectedIndustry(val);
              if (val !== "all") {
                const match = CANVA_TEMPLATES.find((t) => t.industryKey === val || t.id.includes(val));
                if (match) {
                  setSelectedTemplate(match);
                  setCustomHeadline("");
                  setCustomSubheadline("");
                  setCustomQuote("");
                  setCustomSteps(null);
                  setActivePaletteIndex(0);
                }
              }
            }}
            className="text-xs font-semibold text-slate-800 bg-gray-50 border border-gray-200 rounded-xl px-2.5 py-1.5 focus:outline-none focus:border-blue-500 cursor-pointer w-full md:w-auto"
          >
            <option value="all">All 47 Industries (Quick Select)</option>
            {ALL_SUPPORTED_INDUSTRIES.map((ind) => (
              <option key={ind.id} value={ind.id}>
                {ind.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* MAIN SHOWCASE CONTAINER (Matching Image 1: Canvas on Left + Details on Right) */}
      <div className="bg-white rounded-2xl border border-gray-200/90 shadow-sm overflow-hidden transition-all">
        <div className="grid grid-cols-1 lg:grid-cols-12 min-h-[540px]">
          
          {/* LEFT: Interactive Canvas Preview (Matching Magnific / Image 1 Layout) */}
          <div className="lg:col-span-8 bg-[#f5f4ef] p-3.5 sm:p-8 flex flex-col justify-between relative overflow-hidden border-b lg:border-b-0 lg:border-r border-gray-200/80">
            
            {/* Canvas Ambient Texture & Badges */}
            <div className="absolute inset-0 opacity-[0.03] bg-[radial-gradient(#000_1px,transparent_1px)] [background-size:16px_16px] pointer-events-none" />
            
            {/* Top Toolbar over Canvas */}
            <div className="flex flex-col xs:flex-row xs:items-center justify-between gap-2 z-10 mb-4 w-full">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-[10px] sm:text-xs text-gray-600 bg-white/90 backdrop-blur-xs px-2 py-0.5 sm:py-1 rounded-lg border border-gray-200 font-mono shadow-2xs">
                  {selectedTemplate.size}
                </span>

                {/* Portrait / Landscape Orientation Switcher */}
                <div className="flex items-center bg-white/90 backdrop-blur-xs p-0.5 rounded-lg border border-gray-200 text-[10px] sm:text-xs font-semibold shadow-2xs">
                  <button
                    type="button"
                    onClick={() => setPreviewOrientation("portrait")}
                    className={`px-2 py-0.5 rounded-md transition-all cursor-pointer ${
                      previewOrientation === "portrait"
                        ? "bg-slate-900 text-white font-bold"
                        : "text-gray-600 hover:text-slate-900"
                    }`}
                  >
                    📱 Portrait (3:4)
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewOrientation("landscape")}
                    className={`px-2 py-0.5 rounded-md transition-all cursor-pointer ${
                      previewOrientation === "landscape"
                        ? "bg-slate-900 text-white font-bold"
                        : "text-gray-600 hover:text-slate-900"
                    }`}
                  >
                    🖥️ Landscape (16:9)
                  </button>
                </div>
              </div>

              {/* Live Color Palette Switcher */}
              <div className="flex items-center gap-1 bg-white/95 backdrop-blur-xs p-1 rounded-xl border border-gray-200 shadow-2xs max-w-full overflow-x-auto scrollbar-none">
                <span className="text-[10px] sm:text-[11px] text-gray-500 px-1 sm:px-1.5 font-medium flex items-center gap-1 shrink-0">
                  <Palette className="w-3 h-3 text-gray-600" /> Theme:
                </span>
                {PALETTES.map((p, idx) => (
                  <button
                    key={p.name}
                    onClick={() => setActivePaletteIndex(idx)}
                    title={p.name}
                    className={`w-4 h-4 sm:w-5 sm:h-5 rounded-full border-2 transition-transform shrink-0 ${
                      activePaletteIndex === idx ? "scale-115 border-gray-900 ring-2 ring-gray-400/40" : "border-white hover:scale-110"
                    }`}
                    style={{ background: `linear-gradient(135deg, ${p.primary} 50%, ${p.secondary} 50%)` }}
                  />
                ))}
                <button
                  onClick={() => setFullscreenPreview(true)}
                  title="Fullscreen preview"
                  className="p-1 rounded-md text-gray-600 hover:text-gray-900 hover:bg-gray-100 transition-colors ml-0.5 shrink-0"
                >
                  <Maximize2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Canvas Stage: Annotations + Center Flyer (Direct match of Image 1) */}
            <div className="relative flex flex-col md:flex-row items-center justify-center gap-4 sm:gap-6 my-auto py-2 z-10 w-full">
              
              {/* Left Side Typography Annotations & Value Propositions */}
              <div className="hidden md:flex flex-col gap-2 text-left max-w-[200px]">
                <div>
                  <h4 className="text-base font-extrabold tracking-tight text-amber-600 leading-tight">
                    Flyer Design
                  </h4>
                  <p className="text-xs font-semibold text-gray-700 uppercase tracking-wider">
                    Template
                  </p>
                </div>

                {/* Dynamic Live Value Propositions */}
                <div className="text-xs text-gray-600 space-y-1.5 border-l-2 border-amber-400 pl-2.5 transition-all">
                  <div className="flex items-center justify-between text-[10px] font-bold text-amber-700 uppercase tracking-wider mb-1">
                    <span className="flex items-center gap-1">
                      <Sparkles className="w-3 h-3 text-amber-500" />
                      Value Propositions
                    </span>
                    {customSteps && (
                      <span className="text-[9px] bg-purple-100 text-purple-700 px-1.5 py-0.5 rounded font-semibold">
                        AI Active
                      </span>
                    )}
                  </div>
                  {displaySteps.slice(0, 3).map((s, idx) => (
                    <p key={idx} className="font-medium text-gray-800 text-[11px] leading-snug">
                      • <strong className="text-gray-900">{s.title || s}</strong>
                      {s.desc ? <span className="text-gray-500 font-normal"> — {s.desc.length > 26 ? s.desc.slice(0, 26) + "…" : s.desc}</span> : ""}
                    </p>
                  ))}
                </div>

                <p className="text-[11px] italic text-gray-400 mt-0.5">
                  &ldquo; High Res Print Ready &rdquo;
                </p>

                {/* Live Headline Quick Edit Tag */}
                <div className="mt-1 bg-white/90 p-2 rounded-xl border border-gray-200 text-xs shadow-2xs">
                  <label className="text-[10px] text-gray-400 uppercase font-bold block mb-1">
                    Quick Edit Headline
                  </label>
                  <input
                    type="text"
                    value={displayHeadline}
                    onChange={(e) => setCustomHeadline(e.target.value)}
                    className="w-full text-xs font-semibold text-gray-800 bg-transparent border-b border-gray-300 focus:outline-none focus:border-amber-500 pb-0.5"
                    placeholder="Enter custom title"
                  />
                </div>

                {/* AI Active Value Propositions Badge & Quick Reset */}
                {customSteps && (
                  <div className="mt-1 bg-purple-50/90 p-2 rounded-xl border border-purple-200 text-xs shadow-2xs animate-in fade-in">
                    <div className="flex items-center justify-between mb-0.5">
                      <span className="text-[10px] text-purple-700 uppercase font-bold flex items-center gap-1">
                        <Sparkles className="w-2.5 h-2.5 text-purple-600" /> AI Value Props
                      </span>
                      <button
                        onClick={() => {
                          setCustomSubheadline("");
                          setCustomQuote("");
                          setCustomSteps(null);
                        }}
                        className="text-[9px] text-purple-600 hover:text-purple-900 font-semibold cursor-pointer"
                      >
                        Reset
                      </button>
                    </div>
                    <p className="text-[10px] text-purple-900 font-medium leading-tight line-clamp-2">
                      {customSteps.map((s) => s.title).join(" · ")}
                    </p>
                  </div>
                )}
              </div>

              {/* The Realistic Rendered Canvas Flyer (Direct vector representation of Image 1) */}
              <div className="relative group/canvas max-w-full flex justify-center">
                {/* Flyer Shadow and Container */}
                <div
                  onClick={handleUseInEditor}
                  className={`max-w-full bg-white rounded-xl shadow-2xl overflow-hidden border border-gray-300/70 transition-all duration-300 hover:scale-[1.01] flex flex-col justify-between text-gray-900 select-none relative cursor-pointer mx-auto ${
                    previewOrientation === "landscape"
                      ? "w-[340px] xs:w-[390px] sm:w-[460px] aspect-[16/10]"
                      : "w-[245px] xs:w-[280px] sm:w-[320px] aspect-[1/1.414]"
                  }`}
                >
                  {/* Hover Overlay */}
                  <div className="absolute inset-0 bg-gray-950/45 opacity-0 group-hover/canvas:opacity-100 transition-opacity z-20 flex flex-col items-center justify-center p-4 backdrop-blur-[1.5px]">
                    <span className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-gray-950 font-bold text-xs shadow-xl flex items-center gap-2 transform translate-y-2 group-hover/canvas:translate-y-0 transition-transform">
                      Open in Poster Editor
                    </span>
                    <span className="text-[11px] text-white/95 font-medium mt-1.5 drop-shadow-sm text-center">
                      Click to edit every element: text, shapes, colors &amp; drag
                    </span>
                  </div>
                  
                  {/* SVG Canvas Content (Template-Specific Patterns & Images with full options) */}
                  {renderSpecificCanvaSvg(selectedTemplate, currentPrimary, currentSecondary, displayHeadline, {
                    subheadline: displaySubheadline,
                    quote: displayQuote,
                    steps: displaySteps
                  })}
                </div>
              </div>
            </div>

            {/* Bottom Canvas Footer Info */}
            <div className="flex flex-col xs:flex-row items-start xs:items-center justify-between gap-1.5 z-10 pt-3 border-t border-gray-200/60 text-[11px] sm:text-xs text-gray-500">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                Commercial Pro License Included
              </span>
              <span className="font-mono text-[10px] sm:text-[11px] text-gray-400">
                VECTOR ID: FLYER-{selectedTemplate.id.toUpperCase()}
              </span>
            </div>
          </div>

          {/* RIGHT: Details & Actions Panel (Exact replica of Image 1 right sidebar) */}
          <div className="lg:col-span-4 p-4 sm:p-7 flex flex-col justify-between bg-white">
            <div className="space-y-5">
              {/* Title (Direct match of Image 1 title) */}
              <div>
                <h3 className="text-base sm:text-lg font-semibold text-gray-900 leading-snug">
                  {selectedTemplate.title}
                </h3>
                <div className="flex items-center gap-2 mt-2 flex-wrap">
                  <span className="text-[11px] font-medium text-gray-500 bg-gray-100 px-2 py-0.5 rounded-md">
                    {selectedTemplate.category}
                  </span>
                  <span className="text-[11px] font-medium text-gray-500 bg-gray-100 px-2 py-0.5 rounded-md">
                    {selectedTemplate.format}
                  </span>
                  <span className="text-[11px] font-medium text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md">
                    Editable Layers
                  </span>
                </div>
              </div>

              {/* Primary Action Button: "Get Premium" / "Use Template" (Direct match of Image 1) */}
              <div className="space-y-2 pt-1">
                <button
                  onClick={handleUseInEditor}
                  className="w-full py-3.5 px-5 rounded-xl bg-gray-950 hover:bg-gray-800 text-white font-semibold text-sm flex items-center justify-center gap-2.5 transition-all shadow-md hover:shadow-lg group active:scale-[0.99]"
                >
                  <span>Open in Poster Editor</span>
                  <ArrowRight className="w-4 h-4 text-gray-400 group-hover:translate-x-1 transition-transform ml-auto" />
                </button>
                <p className="text-[11px] text-center text-gray-400">
                  Full canvas app: click &amp; drag elements, live typography, colors &amp; vector layers
                </p>
              </div>



              {/* Edit with AI Dropdown (Direct match of Image 1 "Edit with AI") */}
              <div className="relative pt-1">
                <button
                  onClick={() => setAiMenuOpen(!aiMenuOpen)}
                  disabled={isAiGenerating}
                  className="w-full py-2.5 px-4 rounded-xl border border-gray-200/90 hover:border-gray-300 bg-white hover:bg-gray-50/80 text-gray-800 font-medium text-xs flex items-center justify-between transition-all shadow-2xs"
                >
                  <div className="flex items-center gap-2">
                    <span className="p-1 rounded-md bg-gradient-to-tr from-purple-500 to-indigo-500 text-white">
                      <Sparkles className="w-3.5 h-3.5 animate-pulse" />
                    </span>
                    <span className="font-semibold text-gray-800">
                      {isAiGenerating ? "AI Processing..." : "Edit with AI"}
                    </span>
                  </div>
                  <ChevronDown className={`w-4 h-4 text-gray-500 transition-transform ${aiMenuOpen ? "rotate-180" : ""}`} />
                </button>

                {/* AI Dropdown Menu */}
                {aiMenuOpen && (
                  <div className="absolute left-0 right-0 top-full mt-1.5 bg-white rounded-xl border border-gray-200 shadow-xl p-1.5 z-30 animate-in fade-in slide-in-from-top-1">
                    <button
                      onClick={() => handleAiAction("headline")}
                      className="w-full flex items-center gap-2.5 px-3 py-2 text-xs text-gray-700 hover:bg-purple-50 hover:text-purple-700 rounded-lg text-left transition-colors font-medium"
                    >
                      <Wand2 className="w-3.5 h-3.5 text-purple-600" />
                      <span>Generate AI Headline Variations</span>
                    </button>
                    <button
                      onClick={() => handleAiAction("palette")}
                      className="w-full flex items-center gap-2.5 px-3 py-2 text-xs text-gray-700 hover:bg-amber-50 hover:text-amber-700 rounded-lg text-left transition-colors font-medium"
                    >
                      <Palette className="w-3.5 h-3.5 text-amber-600" />
                      <span>Harmonize Colors with AI</span>
                    </button>
                    <button
                      onClick={() => handleAiAction("copy")}
                      className="w-full flex items-center gap-2.5 px-3 py-2 text-xs text-gray-700 hover:bg-blue-50 hover:text-blue-700 rounded-lg text-left transition-colors font-medium"
                    >
                      <FileText className="w-3.5 h-3.5 text-blue-600" />
                      <span>Rewrite Value Propositions</span>
                    </button>
                  </div>
                )}
              </div>

              {/* AI Value Propositions Display Card */}
              {customSteps && (
                <div className="p-3 bg-purple-50/80 border border-purple-200 rounded-xl space-y-2 text-xs shadow-2xs animate-in fade-in slide-in-from-top-1">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-purple-900 flex items-center gap-1.5 text-[11px] uppercase tracking-wider">
                      <Sparkles className="w-3.5 h-3.5 text-purple-600 animate-pulse" />
                      AI Value Propositions
                    </span>
                    <button
                      onClick={() => {
                        setCustomSubheadline("");
                        setCustomQuote("");
                        setCustomSteps(null);
                      }}
                      className="text-[10px] text-purple-600 hover:text-purple-900 font-semibold transition-colors"
                    >
                      Reset
                    </button>
                  </div>
                  {customSubheadline && (
                    <p className="text-[11px] text-slate-700 font-medium leading-relaxed">
                      {customSubheadline}
                    </p>
                  )}
                  <div className="space-y-1 pt-1.5 border-t border-purple-100">
                    {customSteps.map((s) => (
                      <div key={s.step} className="flex items-start gap-1.5 text-[11px] leading-tight">
                        <span className="font-bold text-purple-700 flex-shrink-0">{s.step}.</span>
                        <span className="text-slate-800">
                          <strong>{s.title}</strong> — {s.desc}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Template Specs List */}
            <div className="pt-6 border-t border-gray-100 text-xs space-y-2 mt-4">
              <div className="flex justify-between text-gray-500">
                <span>Resolution</span>
                <span className="font-semibold text-gray-800">{selectedTemplate.dpi}</span>
              </div>
              <div className="flex justify-between text-gray-500">
                <span>Color Space</span>
                <span className="font-semibold text-gray-800">CMYK / RGB Vector</span>
              </div>
              <div className="flex justify-between text-gray-500">
                <span>Typography</span>
                <span className="font-semibold text-gray-800">Inter &amp; Outfit (Free)</span>
              </div>
            </div>

          </div>
        </div>

        {/* BOTTOM SECTION: "You might also like these vectors" (Direct match of Image 1 bottom carousel) */}
        <div className="p-6 bg-gray-50/70 border-t border-gray-200/80">
          <div className="flex items-center justify-between mb-6 sm:mb-8">
            <div>
              <h3 className="text-sm sm:text-base font-bold text-gray-900 tracking-tight">
                You might also like these vectors
              </h3>
              <p className="text-xs text-gray-500 mt-1">
                Click any layout to preview in the canvas above
              </p>
            </div>

            {/* Carousel Navigation Buttons */}
            <div className="flex items-center gap-1.5 relative z-10">
              <button
                type="button"
                onClick={() => scrollCarousel("left")}
                disabled={!canScrollLeft}
                aria-label="Scroll left"
                className={`w-8 h-8 rounded-lg border flex items-center justify-center shadow-2xs transition-all ${
                  canScrollLeft
                    ? "bg-white border-gray-200/80 text-gray-700 hover:text-gray-900 hover:bg-gray-100 cursor-pointer active:scale-95"
                    : "bg-gray-100/70 border-gray-200/60 text-gray-300 cursor-not-allowed"
                }`}
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => scrollCarousel("right")}
                disabled={!canScrollRight}
                aria-label="Scroll right"
                className={`w-8 h-8 rounded-lg border flex items-center justify-center shadow-2xs transition-all ${
                  canScrollRight
                    ? "bg-white border-gray-200/80 text-gray-700 hover:text-gray-900 hover:bg-gray-100 cursor-pointer active:scale-95"
                    : "bg-gray-100/70 border-gray-200/60 text-gray-300 cursor-not-allowed"
                }`}
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Horizontal Thumbnails Carousel */}
          <div
            ref={carouselRef}
            className="flex items-stretch gap-3.5 overflow-x-auto pt-2 pb-3 px-1 scrollbar-none snap-x scroll-smooth"
          >
            {CANVA_TEMPLATES.map((tpl) => {
              const isSelected = selectedTemplate.id === tpl.id;
              return (
                <div
                  key={tpl.id}
                  onClick={() => {
                    setSelectedTemplate(tpl);
                    setCustomHeadline("");
                    setCustomSubheadline("");
                    setCustomQuote("");
                    setCustomSteps(null);
                    setActivePaletteIndex(0);
                  }}
                  className={`flex-shrink-0 w-44 sm:w-48 cursor-pointer rounded-xl border p-2.5 transition-all bg-white snap-start group ${
                    isSelected
                      ? "border-blue-500 ring-2 ring-blue-400/40 shadow-md -translate-y-0.5"
                      : "border-gray-200/90 hover:border-gray-300 hover:shadow-sm"
                  }`}
                >
                  {/* Card Mini Preview (Authentic unique mini flyer design) */}
                  <div
                    className="aspect-[1/1.35] rounded-lg overflow-hidden relative mb-2 flex flex-col justify-between shadow-2xs border border-gray-100"
                    style={{ backgroundColor: tpl.colorScheme.bg }}
                  >
                    {renderTemplateMiniThumbnail(tpl)}
                  </div>

                  {/* Template Meta */}
                  <div className="px-0.5">
                    <p className={`text-xs font-semibold truncate transition-colors ${
                      isSelected ? "text-blue-700" : "text-gray-800 group-hover:text-blue-600"
                    }`}>
                      {tpl.shortTitle}
                    </p>
                    <div className="flex items-center justify-between text-[11px] text-gray-400 mt-0.5">
                      <span>{tpl.category}</span>
                      <span className="font-semibold text-gray-600">★ {tpl.rating}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Info Modal */}
      {infoModalOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-gray-200 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-xl bg-amber-100 text-amber-800">
                  <Palette className="w-4 h-4 text-amber-600" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-gray-900">Vector Specifications</h3>
                  <p className="text-xs text-gray-500">{selectedTemplate.shortTitle}</p>
                </div>
              </div>
              <button
                onClick={() => setInfoModalOpen(false)}
                className="p-1 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="bg-gray-50 p-3 rounded-xl space-y-2 border border-gray-200/80">
                <div className="flex justify-between">
                  <span className="text-gray-500">Dimensions</span>
                  <span className="font-semibold text-gray-800">{selectedTemplate.size}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Print Quality</span>
                  <span className="font-semibold text-gray-800">{selectedTemplate.dpi}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Export Formats</span>
                  <span className="font-semibold text-gray-800">{selectedTemplate.format}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">License</span>
                  <span className="font-semibold text-emerald-700">Commercial Standard &amp; Pro</span>
                </div>
              </div>

              <p className="text-gray-500 leading-relaxed">
                This vector flyer is designed with modular layers, vector SVG geometric shapes, and editable typography. Suitable for physical print or online digital collateral.
              </p>
            </div>

            <div className="mt-5 flex gap-2">
              <button
                onClick={handleDownloadSvg}
                className="flex-1 py-2 px-3 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-800 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
              >
                <Download className="w-3.5 h-3.5" /> Download SVG
              </button>
              <button
                onClick={() => {
                  setInfoModalOpen(false);
                  handleUseInEditor();
                }}
                className="flex-1 py-2 px-3 rounded-xl bg-gray-900 hover:bg-gray-800 text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-400" /> Use in Builder
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Fullscreen Preview Modal */}
      {fullscreenPreview && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center p-6 z-50">
          <div className="relative max-w-xl w-full bg-white rounded-2xl overflow-hidden shadow-2xl p-4 flex flex-col items-center">
            <div className="w-full flex items-center justify-between pb-3 mb-2 border-b border-gray-100">
              <span className="text-xs font-bold text-gray-800">{selectedTemplate.title}</span>
              <button
                onClick={() => setFullscreenPreview(false)}
                className="p-1 rounded-lg text-gray-500 hover:bg-gray-100"
              >
                ✕
              </button>
            </div>
            <div className="w-full max-h-[75vh] overflow-y-auto flex justify-center py-2">
              <div className="w-[340px] aspect-[1/1.414]">
                {/* Clone of vector flyer preview */}
                <div className="w-full h-full rounded-xl shadow-xl overflow-hidden">
                  <svg
                    viewBox="0 0 400 565"
                    className="w-full h-full"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <rect width="400" height="565" fill="#ffffff" />
                    <path d="M 0 50 Q 200 40 400 30 L 400 260 L 260 270 L 0 240 Z" fill={currentPrimary} />
                    <rect x="180" y="85" width="200" height="150" rx="14" fill="#ffffff" opacity="0.95" />
                    <g transform="translate(24, 85)">
                      <text x="0" y="24" fontFamily="Inter, sans-serif" fontSize="24" fontWeight="900" fill={currentSecondary}>
                        {displayHeadline.split(" ").slice(0, 2).join(" ")}
                      </text>
                      <text x="0" y="52" fontFamily="Inter, sans-serif" fontSize="24" fontWeight="900" fill={currentSecondary}>
                        {displayHeadline.split(" ").slice(2).join(" ") || "SOLUTIONS"}
                      </text>
                    </g>
                    <g transform="translate(0, 460)">
                      <rect width="400" height="105" fill={currentSecondary} />
                      <text x="24" y="44" fontFamily="Inter, sans-serif" fontSize="16" fontWeight="900" fill="#ffffff">
                        {selectedTemplate.contact}
                      </text>
                    </g>
                  </svg>
                </div>
              </div>
            </div>
            <div className="w-full pt-3 mt-2 border-t border-gray-100 flex justify-end gap-2">
              <button
                onClick={() => setFullscreenPreview(false)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-gray-600 hover:bg-gray-100"
              >
                Close
              </button>
              <button
                onClick={() => {
                  setFullscreenPreview(false);
                  handleUseInEditor();
                }}
                className="px-4 py-2 rounded-xl text-xs font-semibold bg-gray-900 text-white hover:bg-gray-800"
              >
                Open in Editor
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}