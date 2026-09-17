/**
 * Curated HD Background Presets for Section Backgrounds
 * High-quality, fast-loading SVG patterns, gradients, and royalty-free HD imagery.
 */

export const CURATED_BACKGROUND_PRESETS = [
  {
    id: "dark-mesh",
    name: "Midnight Mesh",
    category: "Dark & Modern",
    preview: "radial-gradient(at 0% 0%, #1e293b 0px, transparent 50%), radial-gradient(at 100% 100%, #0f172a 0px, #020617 100%)",
    style: {
      backgroundColor: "#090d16",
      backgroundImage: `radial-gradient(circle at 20% 30%, rgba(37, 99, 235, 0.15) 0%, transparent 40%),
        radial-gradient(circle at 80% 70%, rgba(147, 51, 234, 0.15) 0%, transparent 40%),
        radial-gradient(circle at 50% 50%, rgba(15, 23, 42, 1) 0%, #030712 100%)`,
    },
    defaultTextColor: "#f8fafc",
  },
  {
    id: "aurora-teal",
    name: "Teal Aurora",
    category: "Vibrant",
    preview: "linear-gradient(135deg, #022c22 0%, #064e3b 50%, #0d9488 100%)",
    style: {
      backgroundColor: "#022c22",
      backgroundImage: `linear-gradient(135deg, #022c22 0%, #064e3b 40%, #0d9488 100%)`,
    },
    defaultTextColor: "#ffffff",
  },
  {
    id: "cosmic-violet",
    name: "Cosmic Indigo",
    category: "Vibrant",
    preview: "linear-gradient(135deg, #1e1b4b 0%, #312e81 50%, #6366f1 100%)",
    style: {
      backgroundColor: "#1e1b4b",
      backgroundImage: `linear-gradient(135deg, #1e1b4b 0%, #312e81 50%, #6366f1 100%)`,
    },
    defaultTextColor: "#ffffff",
  },
  {
    id: "warm-amber",
    name: "Warm Terracotta",
    category: "Earthy",
    preview: "linear-gradient(135deg, #451a03 0%, #78350f 50%, #b45309 100%)",
    style: {
      backgroundColor: "#451a03",
      backgroundImage: `linear-gradient(135deg, #451a03 0%, #78350f 50%, #b45309 100%)`,
    },
    defaultTextColor: "#fffbeb",
  },
  {
    id: "soft-cloud",
    name: "Soft Cloud Studio",
    category: "Light & Minimal",
    preview: "linear-gradient(135deg, #f8fafc 0%, #f1f5f9 50%, #e2e8f0 100%)",
    style: {
      backgroundColor: "#f8fafc",
      backgroundImage: `linear-gradient(135deg, #f8fafc 0%, #f1f5f9 50%, #e2e8f0 100%)`,
    },
    defaultTextColor: "#0f172a",
  },
  {
    id: "warm-cream",
    name: "Artisan Linen",
    category: "Light & Minimal",
    preview: "linear-gradient(135deg, #fffdfa 0%, #fef3c7 50%, #fae8b3 100%)",
    style: {
      backgroundColor: "#fffdf9",
      backgroundImage: `linear-gradient(135deg, #fffdfa 0%, #fef3c7 60%, #fae8b3 100%)`,
    },
    defaultTextColor: "#292524",
  },
  {
    id: "tech-grid",
    name: "Cyber Grid",
    category: "Patterns",
    preview: "radial-gradient(#38bdf8 1px, #0f172a 1px)",
    style: {
      backgroundColor: "#090d16",
      backgroundImage: `linear-gradient(to right, rgba(56, 189, 248, 0.08) 1px, transparent 1px),
        linear-gradient(to bottom, rgba(56, 189, 248, 0.08) 1px, transparent 1px)`,
      backgroundSize: "32px 32px",
    },
    defaultTextColor: "#e0f2fe",
  },
  {
    id: "dot-matrix",
    name: "Subtle Studio Dots",
    category: "Patterns",
    preview: "radial-gradient(#94a3b8 1px, #ffffff 1px)",
    style: {
      backgroundColor: "#fafaf9",
      backgroundImage: `radial-gradient(rgba(100, 116, 139, 0.18) 1.5px, transparent 1.5px)`,
      backgroundSize: "20px 20px",
    },
    defaultTextColor: "#1c1917",
  },
  {
    id: "abstract-waves",
    name: "Deep Ocean Waves",
    category: "Artistic HD",
    preview: "linear-gradient(135deg, #082f49 0%, #0369a1 50%, #0284c7 100%)",
    url: "https://images.unsplash.com/photo-1518837695005-2083093ee35b?auto=format&fit=crop&w=1600&q=80",
    style: {
      backgroundColor: "#082f49",
      backgroundImage: "url('https://images.unsplash.com/photo-1518837695005-2083093ee35b?auto=format&fit=crop&w=1600&q=80')",
      backgroundSize: "cover",
      backgroundPosition: "center",
    },
    defaultTextColor: "#ffffff",
  },
  {
    id: "dark-marble",
    name: "Luxury Dark Stone",
    category: "Artistic HD",
    preview: "linear-gradient(135deg, #18181b 0%, #27272a 50%, #09090b 100%)",
    url: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1600&q=80",
    style: {
      backgroundColor: "#18181b",
      backgroundImage: "url('https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1600&q=80')",
      backgroundSize: "cover",
      backgroundPosition: "center",
    },
    defaultTextColor: "#ffffff",
  },
  {
    id: "cafe-wood",
    name: "Warm Roasted Grain",
    category: "Artistic HD",
    preview: "linear-gradient(135deg, #291d18 0%, #452c23 50%, #684134 100%)",
    url: "https://images.unsplash.com/photo-1447933601403-0c6688de566e?auto=format&fit=crop&w=1600&q=80",
    style: {
      backgroundColor: "#261c14",
      backgroundImage: "url('https://images.unsplash.com/photo-1447933601403-0c6688de566e?auto=format&fit=crop&w=1600&q=80')",
      backgroundSize: "cover",
      backgroundPosition: "center",
    },
    defaultTextColor: "#fff8f0",
  },
];

export const COLOR_PALETTES = [
  { label: "Transparent / None", value: "transparent", border: true },
  { label: "Crisp White", value: "#ffffff", border: true },
  { label: "Soft Cloud", value: "#f8fafc", border: true },
  { label: "Warm Cream", value: "#fffdf9", border: true },
  { label: "Mint Tint", value: "#f0fdf4", border: false },
  { label: "Ice Sky", value: "#f0f9ff", border: false },
  { label: "Light Lavender", value: "#faf5ff", border: false },
  { label: "Light Rose", value: "#fff1f2", border: false },
  { label: "Midnight Navy", value: "#0f172a", border: false },
  { label: "Deep Slate", value: "#1e293b", border: false },
  { label: "Carbon Dark", value: "#18181b", border: false },
  { label: "Pure Onyx", value: "#030712", border: false },
  { label: "Forest Emerald", value: "#064e3b", border: false },
  { label: "Royal Indigo", value: "#312e81", border: false },
  { label: "Deep Crimson", value: "#4c0519", border: false },
  { label: "Warm Terracotta", value: "#451a03", border: false },
  { label: "Deep Teal", value: "#042f2e", border: false },
  { label: "Dark Violet", value: "#2e1065", border: false },
];
