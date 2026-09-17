// Form box theme presets and theme resolution logic
// Placed in a separate folder to preserve existing code without hard changes.

export const FORM_BOX_THEMES = [
  {
    id: "match-site",
    name: "Match Page / Festival Theme (Auto)",
    desc: "Automatically adopts the current festival or page theme styling",
    badgeColor: "#3b82f6",
  },
  {
    id: "christmas-emerald",
    name: "Christmas Emerald Frost",
    desc: "Deep winter pine gradient with frosted glassmorphism & emerald glow",
    badgeColor: "#059669",
    background: "linear-gradient(135deg, rgba(6, 78, 59, 0.94) 0%, rgba(4, 47, 46, 0.96) 100%)",
    backdropFilter: "blur(20px)",
    border: "1px solid rgba(52, 211, 153, 0.35)",
    boxShadow: "0 25px 50px -12px rgba(6, 78, 59, 0.5), 0 0 25px rgba(52, 211, 153, 0.2)",
    titleColor: "#ffffff",
    descColor: "rgba(209, 250, 229, 0.9)",
    labelColor: "#a7f3d0",
    inputBg: "rgba(255, 255, 255, 0.12)",
    inputBorder: "rgba(167, 243, 208, 0.3)",
    inputText: "#ffffff",
    inputPlaceholder: "rgba(209, 250, 229, 0.55)",
    btnBg: "#059669",
    isDark: true,
  },
  {
    id: "diwali-midnight",
    name: "Diwali Midnight Glow",
    desc: "Royal midnight indigo with warm golden firework sparkles",
    badgeColor: "#d97706",
    background: "linear-gradient(135deg, rgba(15, 23, 42, 0.94) 0%, rgba(30, 27, 75, 0.96) 100%)",
    backdropFilter: "blur(20px)",
    border: "1px solid rgba(245, 158, 11, 0.35)",
    boxShadow: "0 25px 50px -12px rgba(15, 23, 42, 0.6), 0 0 25px rgba(251, 191, 36, 0.22)",
    titleColor: "#ffffff",
    descColor: "rgba(254, 243, 199, 0.9)",
    labelColor: "#fde68a",
    inputBg: "rgba(255, 255, 255, 0.1)",
    inputBorder: "rgba(245, 158, 11, 0.35)",
    inputText: "#ffffff",
    inputPlaceholder: "rgba(253, 230, 138, 0.55)",
    btnBg: "#d97706",
    isDark: true,
  },
  {
    id: "nye-celebration",
    name: "New Year's Eve Navy",
    desc: "Midnight celebration navy with luxury gold accents",
    badgeColor: "#ca8a04",
    background: "linear-gradient(135deg, rgba(10, 15, 30, 0.95) 0%, rgba(26, 16, 60, 0.96) 100%)",
    backdropFilter: "blur(20px)",
    border: "1px solid rgba(234, 179, 8, 0.35)",
    boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.6), 0 0 25px rgba(234, 179, 8, 0.2)",
    titleColor: "#ffffff",
    descColor: "rgba(254, 249, 195, 0.9)",
    labelColor: "#fef08a",
    inputBg: "rgba(255, 255, 255, 0.1)",
    inputBorder: "rgba(234, 179, 8, 0.35)",
    inputText: "#ffffff",
    inputPlaceholder: "rgba(254, 240, 138, 0.55)",
    btnBg: "#ca8a04",
    isDark: true,
  },
  {
    id: "midnight-luxe",
    name: "Midnight Luxe Obsidian",
    desc: "Deep obsidian dark glassmorphism with sleek slate borders",
    badgeColor: "#6366f1",
    background: "linear-gradient(135deg, rgba(15, 23, 42, 0.95) 0%, rgba(2, 6, 23, 0.98) 100%)",
    backdropFilter: "blur(20px)",
    border: "1px solid rgba(148, 163, 184, 0.25)",
    boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.55)",
    titleColor: "#ffffff",
    descColor: "#94a3b8",
    labelColor: "#cbd5e1",
    inputBg: "rgba(30, 41, 59, 0.65)",
    inputBorder: "rgba(71, 85, 105, 0.5)",
    inputText: "#ffffff",
    inputPlaceholder: "#64748b",
    btnBg: "#3b82f6",
    isDark: true,
  },
  {
    id: "oceanic-blue",
    name: "Oceanic Navy & Cyan",
    desc: "Deep oceanic teal and navy with vibrant electric accents",
    badgeColor: "#0284c7",
    background: "linear-gradient(135deg, rgba(12, 74, 110, 0.94) 0%, rgba(8, 47, 73, 0.96) 100%)",
    backdropFilter: "blur(20px)",
    border: "1px solid rgba(56, 189, 248, 0.35)",
    boxShadow: "0 25px 50px -12px rgba(12, 74, 110, 0.45)",
    titleColor: "#ffffff",
    descColor: "#bae6fd",
    labelColor: "#7dd3fc",
    inputBg: "rgba(255, 255, 255, 0.1)",
    inputBorder: "rgba(56, 189, 248, 0.35)",
    inputText: "#ffffff",
    inputPlaceholder: "rgba(186, 230, 253, 0.55)",
    btnBg: "#0284c7",
    isDark: true,
  },
  {
    id: "sunset-horizon",
    name: "Sunset Horizon Ruby",
    desc: "Warm rich gradient from deep ruby to purple twilight",
    badgeColor: "#e11d48",
    background: "linear-gradient(135deg, rgba(136, 19, 55, 0.94) 0%, rgba(88, 28, 135, 0.96) 100%)",
    backdropFilter: "blur(20px)",
    border: "1px solid rgba(244, 63, 94, 0.35)",
    boxShadow: "0 25px 50px -12px rgba(136, 19, 55, 0.45)",
    titleColor: "#ffffff",
    descColor: "#fecdd3",
    labelColor: "#fda4af",
    inputBg: "rgba(255, 255, 255, 0.1)",
    inputBorder: "rgba(244, 63, 94, 0.35)",
    inputText: "#ffffff",
    inputPlaceholder: "rgba(254, 205, 211, 0.55)",
    btnBg: "#e11d48",
    isDark: true,
  },
  {
    id: "clean-light",
    name: "Clean Studio Light",
    desc: "Crisp white card with high-contrast slate typography",
    badgeColor: "#64748b",
    background: "rgba(255, 255, 255, 0.98)",
    backdropFilter: "blur(12px)",
    border: "1px solid rgba(226, 232, 240, 0.95)",
    boxShadow: "0 20px 40px -15px rgba(0, 0, 0, 0.08)",
    titleColor: "#0f172a",
    descColor: "#64748b",
    labelColor: "#334155",
    inputBg: "#ffffff",
    inputBorder: "#cbd5e1",
    inputText: "#0f172a",
    inputPlaceholder: "#94a3b8",
    btnBg: "#2563eb",
    isDark: false,
  },
];

/**
 * Resolves the effective form theme based on user selection or active page context
 */
export function resolveFormTheme({
  formThemeId = "match-site",
  siteBgColor = "",
  themeTextColor = "#000000",
  activeFestivalTheme = null,
  heroData = null,
}) {
  // 1. Explicit preset chosen (other than match-site)
  if (formThemeId && formThemeId !== "match-site") {
    const found = FORM_BOX_THEMES.find((t) => t.id === formThemeId);
    if (found) return found;
  }

  // 2. Auto-match based on Festival theme
  const festId = activeFestivalTheme?.id || "";
  const bgStr = (siteBgColor || "").toLowerCase();
  const gradStr = (heroData?.customBgGradient || "").toLowerCase();

  if (festId === "christmas" || bgStr.includes("snowfall") || gradStr.includes("snowfall") || bgStr.includes("emerald") || bgStr.includes("pine")) {
    return FORM_BOX_THEMES.find((t) => t.id === "christmas-emerald");
  }

  if (festId === "diwali" || bgStr.includes("fireworks") || gradStr.includes("fireworks") || bgStr.includes("crackers")) {
    return FORM_BOX_THEMES.find((t) => t.id === "diwali-midnight");
  }

  if (festId === "nye" || bgStr.includes("happy new year") || gradStr.includes("happy new year") || bgStr.includes("12:00")) {
    return FORM_BOX_THEMES.find((t) => t.id === "nye-celebration");
  }

  // 3. Match Hero theme preset
  const heroTheme = heroData?.theme || "";
  if (heroTheme === "emerald") return FORM_BOX_THEMES.find((t) => t.id === "christmas-emerald");
  if (heroTheme === "oceanic") return FORM_BOX_THEMES.find((t) => t.id === "oceanic-blue");
  if (heroTheme === "sunset") return FORM_BOX_THEMES.find((t) => t.id === "sunset-horizon");
  if (heroTheme === "midnight") return FORM_BOX_THEMES.find((t) => t.id === "midnight-luxe");

  // 4. Fallback based on canvas text color / background brightness
  const isDarkCanvas = themeTextColor === "#ffffff" || bgStr.startsWith("#0") || bgStr.startsWith("#1") || bgStr.includes("rgb(0,") || bgStr.includes("rgb(1,");
  if (isDarkCanvas) {
    return FORM_BOX_THEMES.find((t) => t.id === "midnight-luxe");
  }

  return FORM_BOX_THEMES.find((t) => t.id === "clean-light");
}
