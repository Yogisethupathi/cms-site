import { Sparkles, Palette, Check, ArrowRight } from "lucide-react";

/**
 * FestivalFlyerThumbnail
 * Renders a high-fidelity miniature flyer preview showing authentic background,
 * festival SVG motif, grand headline, customer wishing text, and offer styling
 * in the active color scheme.
 */
export function FestivalFlyerThumbnail({
  fest,
  colorScheme,
  className = "",
  showProBadge = true,
  showBorder = true,
}) {
  const primary = colorScheme?.primary || fest.canvaTheme?.primary || fest.colors?.primary || "#f59e0b";
  const secondary = colorScheme?.secondary || fest.canvaTheme?.secondary || fest.colors?.secondary || "#ea580c";
  const accent = colorScheme?.accent || fest.canvaTheme?.accent || fest.colors?.accent || "#fbbf24";
  const bg = colorScheme?.bg || fest.canvaTheme?.bg || fest.colors?.bg || "#0c0d14";

  const isDark = colorScheme?.isDark !== undefined
    ? colorScheme.isDark
    : bg !== "#ffffff" && bg !== "#faf5ff" && bg !== "#f0fdf4" && bg !== "#ede9fe" && bg !== "#fefce8";

  const textColor = isDark ? "#ffffff" : "#0f172a";
  const textSub = isDark ? "#fef08a" : "#475569";

  const festVectorMap = {
    diwali: "festival-diya",
    holi: "festival-holi",
    eid: "festival-eid",
    navratri: "festival-dandiya",
    pongal: "festival-kalash",
    tiranga: "festival-badge",
    christmas: "festival-christmas",
    halloween: "festival-pumpkin",
    "lunar-new-year": "festival-kandil",
    "mardi-gras": "festival-badge",
    "st-patricks": "festival-badge",
    "new-years-eve": "festival-champagne",
  };

  const vectorType = colorScheme?.svg || festVectorMap[fest.id] || fest.canvaTheme?.festiveSvg || "festival-diya";
  const greetingHeadline = fest.canvaTheme?.greetingHeadline || `HAPPY ${fest.name.toUpperCase()}`;
  const festBadge = fest.canvaTheme?.badge || `★ ${greetingHeadline} 2026`;
  const customerGreeting = fest.canvaTheme?.customerGreeting || `Wishing you & your family joy, prosperity and peace! ✨`;
  const festOffer = fest.canvaTheme?.offer || "✨ SPECIAL FESTIVE OFFER: UP TO 40% OFF ✨";

  const isBgSvgOrGradient = typeof bg === "string" && (bg.includes("url(") || bg.includes("gradient"));

  return (
    <div
      className={`relative w-full aspect-[4/5] rounded-xl overflow-hidden select-none flex flex-col justify-between p-2.5 transition-all shadow-xs ${className}`}
      style={{
        background: isBgSvgOrGradient ? bg : undefined,
        backgroundColor: !isBgSvgOrGradient ? bg : undefined,
        backgroundSize: "cover",
        backgroundPosition: "center",
      }}
    >
      {/* Decorative inner frame */}
      {showBorder && (
        <div
          className="absolute inset-1 rounded-lg border pointer-events-none transition-colors"
          style={{ borderColor: `${primary}35` }}
        />
      )}

      {/* Glow overlay for dark backgrounds */}
      {isDark && (
        <div
          className="absolute inset-0 pointer-events-none opacity-40"
          style={{
            background: `radial-gradient(circle at 50% 25%, ${primary}40 0%, transparent 65%)`,
          }}
        />
      )}

      {/* TOP: Announcement Pill Badge */}
      <div className="relative z-10 flex items-center justify-between gap-1">
        <div
          className="px-2 py-0.5 rounded-full text-[7.5px] font-black tracking-wide text-white uppercase shadow-2xs truncate max-w-[85%]"
          style={{ backgroundColor: primary }}
          title={festBadge}
        >
          {festBadge}
        </div>

        {/* Mini flag or region */}
        <span className="text-[9px] flex-shrink-0 opacity-90">{fest.flag || "✨"}</span>
      </div>

      {/* CENTER: Festival Motif + Grand Headline + Wishing Box */}
      <div className="relative z-10 flex flex-col items-center justify-center my-auto py-1 text-center">
        {/* SVG Motif with subtle glow */}
        <div className="w-11 h-11 flex items-center justify-center mb-1 drop-shadow-md">
          {renderCanvaVector({
            id: `mini-vector-${fest.id}-${colorScheme?.id || "def"}`,
            type: "vector-graphic",
            subType: vectorType,
            fill: primary,
            accent: secondary,
            opacity: 1,
          })}
        </div>

        {/* Headline */}
        <h5
          className="font-black tracking-wider text-[11px] leading-tight uppercase font-serif drop-shadow-sm truncate max-w-full px-1"
          style={{ color: primary }}
        >
          {greetingHeadline}
        </h5>

        {/* Sub-headline */}
        <span
          className="text-[7.5px] font-bold tracking-wide uppercase opacity-85 mt-0.5 truncate max-w-[95%]"
          style={{ color: textSub }}
        >
          {fest.canvaTheme?.headline || `${fest.name} Celebration`}
        </span>

        {/* Customer wishing greeting card box */}
        <div
          className="mt-1 px-1.5 py-0.5 rounded-md text-[6.8px] leading-tight line-clamp-2 max-w-[95%] border backdrop-blur-xs"
          style={{
            backgroundColor: isDark ? "rgba(0, 0, 0, 0.45)" : "rgba(255, 255, 255, 0.8)",
            borderColor: `${primary}30`,
            color: isDark ? "#f1f5f9" : "#334155",
          }}
        >
          {customerGreeting}
        </div>
      </div>

      {/* BOTTOM: Offer ribbon + CTA */}
      <div className="relative z-10 flex flex-col gap-1">
        {/* Offer pill */}
        <div
          className="px-1.5 py-0.5 rounded text-[7px] font-bold text-center truncate border border-dashed"
          style={{
            borderColor: `${accent}70`,
            backgroundColor: isDark ? "rgba(0,0,0,0.3)" : "rgba(255,255,255,0.7)",
            color: isDark ? "#fef08a" : "#78350f",
          }}
        >
          {festOffer}
        </div>

        {/* CTA Mini Button */}
        <div
          className="w-full py-0.5 rounded-md text-[7.5px] font-black text-white text-center shadow-2xs tracking-wider uppercase"
          style={{ backgroundColor: primary }}
        >
          CLAIM OFFER →
        </div>
      </div>

      {/* Pro Badge (matching Canva screenshot) */}
      {showProBadge && (
        <div
          className="absolute bottom-1.5 right-1.5 z-20 px-1 py-0.5 rounded bg-black/75 text-amber-300 text-[7px] font-black flex items-center gap-0.5 border border-amber-400/40 shadow-xs"
          title="Curated Festive Flyer"
        >
          <Sparkles className="w-2 h-2 text-amber-300" />
          <span>Vector</span>
        </div>
      )}
    </div>
  );
}

/**
 * FestivalPosterCard
 * Full interactive festival card with:
 * - Live flyer preview thumbnail
 * - Interactive color swatches that immediately update the preview
 * - Action buttons to load flyer or apply theme colors
 */
export function FestivalPosterCard({
  fest,
  colorVariants = [],
  onLoadFlyer,
  onApplyTheme,
}) {
  const defaultVariants = colorVariants.length > 0 ? colorVariants : [
    {
      id: "primary",
      name: "Primary Theme",
      primary: fest.canvaTheme?.primary || fest.colors?.primary || "#f59e0b",
      secondary: fest.canvaTheme?.secondary || fest.colors?.secondary || "#ea580c",
      accent: fest.canvaTheme?.accent || fest.colors?.accent || "#fbbf24",
      bg: fest.canvaTheme?.bg || fest.colors?.bg || "#0c0d14",
    },
  ];

  const [selectedVariantIndex, setSelectedVariantIndex] = useState(0);
  const activeVariant = defaultVariants[selectedVariantIndex] || defaultVariants[0];

  return (
    <div className="p-2.5 rounded-xl border border-gray-200 hover:border-amber-400 bg-white hover:bg-amber-50/20 transition-all shadow-2xs space-y-2 group">
      {/* Header with Title & Country */}
      <div className="flex items-start justify-between gap-1.5">
        <div className="flex items-center gap-2">
          <span className="text-xl flex-shrink-0 group-hover:scale-110 transition-transform select-none">
            {fest.emoji}
          </span>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-bold text-slate-900 group-hover:text-amber-700 transition-colors line-clamp-1">
                {fest.name}
              </span>
              <span className="text-[9px] px-1.5 py-0.2 rounded bg-gray-100 text-slate-600 font-semibold flex-shrink-0">
                {fest.category === "india" ? "🇮🇳 India" : "🌍 World"}
              </span>
            </div>
            <p className="text-[10px] text-slate-500 line-clamp-1">
              {fest.subtitle || fest.tagline}
            </p>
          </div>
        </div>
      </div>

      {/* Poster Preview Thumbnail (clickable to load flyer) */}
      <div
        onClick={() => onLoadFlyer(fest, activeVariant)}
        className="relative group/preview cursor-pointer rounded-xl overflow-hidden border border-slate-200/80 hover:border-amber-400 transition-all shadow-xs"
        title={`Click to load ${fest.name} (${activeVariant.name})`}
      >
        <FestivalFlyerThumbnail
          fest={fest}
          colorScheme={activeVariant}
          showProBadge={true}
        />

        {/* Hover overlay with quick Load button */}
        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover/preview:opacity-100 transition-opacity flex flex-col items-center justify-center gap-1 p-2 text-white z-20 backdrop-blur-[1px]">
          <span className="text-xs font-black bg-amber-500 hover:bg-amber-600 text-slate-950 px-3 py-1 rounded-lg shadow-md flex items-center gap-1 transform scale-95 group-hover/preview:scale-100 transition-transform">
            <span>✨</span>
            <span>Load This Flyer</span>
          </span>
          <span className="text-[9px] text-amber-200 font-medium">
            Color: {activeVariant.name}
          </span>
        </div>
      </div>

      {/* Color Swatches Bar with Related SVG ("on the card option for each colour add a related svg") */}
      <div className="space-y-1.5 pt-0.5">
        <div className="flex items-center justify-between text-[10px]">
          <span className="text-slate-700 font-bold flex items-center gap-1">
            <span>✨</span>
            <span>Festive Colors &amp; SVGs:</span>
          </span>
          <span className="text-[9.5px] font-bold text-amber-700 flex items-center gap-1">
            <span
              className="w-2 h-2 rounded-full inline-block"
              style={{ backgroundColor: activeVariant.primary }}
            />
            <span>{activeVariant.name}</span>
            <span className="text-slate-400">·</span>
            <span className="text-slate-600">{activeVariant.svgName || "Motif"}</span>
          </span>
        </div>

        {/* 3 Color & Related SVG option tiles */}
        <div className="grid grid-cols-3 gap-1.5">
          {defaultVariants.map((variant, idx) => {
            const isSelected = selectedVariantIndex === idx;
            const motifKey = variant.svg || fest.canvaTheme?.festiveSvg || "festival-diya";
            return (
              <button
                key={variant.id || idx}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedVariantIndex(idx);
                }}
                onMouseEnter={() => setSelectedVariantIndex(idx)}
                className={`py-2 px-1 rounded-xl flex flex-col items-center justify-center gap-1 transition-all cursor-pointer relative ${
                  isSelected
                    ? "bg-amber-50/70 border-2 border-amber-500 shadow-xs"
                    : "bg-gray-50/80 hover:bg-gray-100 border border-gray-200/90"
                }`}
                title={`Preview ${variant.name} with ${variant.svgName || "Motif"}`}
              >
                {/* Related SVG Icon preview */}
                <div
                  className={`w-8 h-8 rounded-lg flex items-center justify-center p-0.5 transition-transform ${
                    isSelected ? "scale-110 shadow-xs" : "group-hover:scale-105"
                  }`}
                  style={{
                    backgroundColor: isSelected ? "#ffffff" : `${variant.primary}15`,
                    border: `1px solid ${variant.primary}40`,
                  }}
                >
                  <div className="w-5.5 h-5.5 flex items-center justify-center pointer-events-none">
                    {renderCanvaVector({
                      id: `card-svg-${fest.id}-${variant.id}`,
                      type: "vector-graphic",
                      subType: motifKey,
                      fill: variant.primary,
                      accent: variant.secondary || "#ea580c",
                      opacity: 1,
                    })}
                  </div>
                </div>

                {/* Color Dot + Name */}
                <div className="flex items-center gap-1 max-w-full px-0.5">
                  <span
                    className={`w-2.5 h-2.5 rounded-full border border-black/15 flex-shrink-0 ${
                      isSelected ? "ring-2 ring-amber-500 ring-offset-1" : ""
                    }`}
                    style={{ backgroundColor: variant.primary }}
                  />
                  <span className="text-[9.5px] font-bold text-slate-900 truncate leading-none">
                    {variant.name.split(" ")[0]}
                  </span>
                </div>

                {/* Related SVG Name Badge */}
                <span
                  className={`text-[8px] font-semibold truncate max-w-full px-1.5 py-0.2 rounded-full border ${
                    isSelected
                      ? "bg-white border-amber-300 text-amber-900"
                      : "bg-white/80 border-gray-200 text-slate-500"
                  }`}
                >
                  {variant.svgName || "Motif"}
                </span>

                {/* Selected checkmark pill */}
                {isSelected && (
                  <span className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-amber-500 text-white rounded-full flex items-center justify-center shadow-xs">
                    <Check className="w-2 h-2 stroke-[3]" />
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Action Buttons */}
      <div className="grid grid-cols-3 gap-1.5 pt-0.5">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onApplyTheme(fest, activeVariant);
          }}
          className="col-span-1 py-1.5 px-2 rounded-lg bg-gray-50 hover:bg-gray-100 border border-gray-200 text-slate-700 text-[10px] font-bold transition-all hover:border-slate-300 cursor-pointer text-center flex items-center justify-center gap-1"
          title={`Apply ${activeVariant.name} colors to current flyer`}
        >
          <Palette className="w-3 h-3 text-slate-500" />
          <span>Colors</span>
        </button>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onLoadFlyer(fest, activeVariant);
          }}
          className="col-span-2 py-1.5 px-2 rounded-lg bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-slate-950 text-[10px] font-black transition-all shadow-2xs cursor-pointer flex items-center justify-center gap-1"
          title={`Load ${fest.name} flyer with ${activeVariant.name}`}
        >
          <Sparkles className="w-3 h-3" />
          <span>Load Festive Flyer</span>
        </button>
      </div>
    </div>
  );
}

/**
 * FestivalColorThumbnailItem
 * Compact thumbnail card matching Canva's small image previews (Image 1 in user prompt).
 * Displays a single festival in a specific color theme with rounded corners,
 * Pro badge, and 1-click loading.
 */
export function FestivalColorThumbnailItem({
  fest,
  colorVariant,
  onSelect,
}) {
  return (
    <button
      type="button"
      onClick={() => onSelect(fest, colorVariant)}
      className="group relative flex flex-col rounded-xl overflow-hidden border border-gray-200 hover:border-amber-400 bg-white hover:shadow-md transition-all text-left cursor-pointer p-1"
      title={`Load ${fest.name} · ${colorVariant.name}`}
    >
      {/* Thumbnail */}
      <div className="relative w-full aspect-[4/5] rounded-lg overflow-hidden group-hover:scale-[1.02] transition-transform duration-200">
        <FestivalFlyerThumbnail
          fest={fest}
          colorScheme={colorVariant}
          showProBadge={true}
          showBorder={false}
        />

        {/* Hover quick action overlay */}
        <div className="absolute inset-0 bg-black/45 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center text-white p-1 text-center backdrop-blur-[0.5px]">
          <span className="text-[10px] font-black bg-amber-500 text-slate-950 px-2 py-0.5 rounded shadow-sm">
            Load Flyer
          </span>
          <span className="text-[8px] text-amber-200 mt-1 truncate max-w-full px-1">
            {colorVariant.name}
          </span>
        </div>
      </div>

      {/* Label under thumbnail */}
      <div className="pt-1 px-0.5 pb-0.5 flex items-center justify-between gap-1 w-full">
        <div className="min-w-0">
          <p className="text-[10px] font-bold text-slate-800 truncate leading-tight group-hover:text-amber-700 transition-colors">
            {fest.name}
          </p>
          <p className="text-[8.5px] text-slate-500 truncate flex items-center gap-1">
            <span
              className="w-2 h-2 rounded-full border border-black/10 inline-block flex-shrink-0"
              style={{ backgroundColor: colorVariant.primary }}
            />
            <span>{colorVariant.name}</span>
          </p>
        </div>
      </div>
    </button>
  );
}

/**
 * FestivalPosterCardCompact
 * 2-column grid poster card (Canva-style thumbnail as in user's Image 1 reference)
 * Features live poster preview, Pro badge, interactive color dots to switch color
 * on the preview, and 1-click loading.
 */
export function FestivalPosterCardCompact({
  fest,
  colorVariants = [],
  onLoadFlyer,
  onApplyTheme,
}) {
  const defaultVariants = colorVariants.length > 0 ? colorVariants : [
    {
      id: "primary",
      name: "Primary Theme",
      primary: fest.canvaTheme?.primary || fest.colors?.primary || "#f59e0b",
      secondary: fest.canvaTheme?.secondary || fest.colors?.secondary || "#ea580c",
      accent: fest.canvaTheme?.accent || fest.colors?.accent || "#fbbf24",
      bg: fest.canvaTheme?.bg || fest.colors?.bg || "#0c0d14",
    },
  ];

  const [selectedVariantIndex, setSelectedVariantIndex] = useState(0);
  const activeVariant = defaultVariants[selectedVariantIndex] || defaultVariants[0];

  return (
    <div className="group relative flex flex-col rounded-xl overflow-hidden border border-gray-200 hover:border-amber-400 bg-white hover:shadow-md transition-all p-1.5 space-y-1.5">
      {/* Thumbnail with Pro badge and hover overlay */}
      <div
        onClick={() => onLoadFlyer(fest, activeVariant)}
        className="relative w-full aspect-[4/5] rounded-lg overflow-hidden cursor-pointer group/preview"
        title={`Click to load ${fest.name} (${activeVariant.name})`}
      >
        <div className="w-full h-full group-hover/preview:scale-[1.03] transition-transform duration-200">
          <FestivalFlyerThumbnail
            fest={fest}
            colorScheme={activeVariant}
            showProBadge={true}
            showBorder={true}
          />
        </div>

        {/* Hover overlay */}
        <div className="absolute inset-0 bg-black/45 opacity-0 group-hover/preview:opacity-100 transition-opacity flex flex-col items-center justify-center text-white p-1 text-center backdrop-blur-[0.5px] z-20">
          <span className="text-[10px] font-black bg-amber-500 hover:bg-amber-600 text-slate-950 px-2.5 py-1 rounded shadow-md transform scale-95 group-hover/preview:scale-100 transition-transform flex items-center gap-1">
            <span>✨</span>
            <span>Load</span>
          </span>
          <span className="text-[8px] text-amber-200 mt-1 truncate max-w-full px-1">
            {activeVariant.name}
          </span>
        </div>
      </div>

      {/* Info & Color Swatches */}
      <div className="space-y-1 px-0.5">
        <div className="flex items-center justify-between gap-1">
          <p className="text-[10.5px] font-bold text-slate-900 truncate group-hover:text-amber-700 transition-colors flex items-center gap-1">
            <span className="text-xs flex-shrink-0">{fest.emoji}</span>
            <span className="truncate">{fest.name}</span>
          </p>
        </div>

        {/* Color swatches for this poster */}
        <div className="flex items-center justify-between gap-1 pt-0.5 border-t border-gray-100">
          <div className="flex items-center gap-1.5">
            {defaultVariants.map((variant, idx) => {
              const isSelected = selectedVariantIndex === idx;
              return (
                <button
                  key={variant.id || idx}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedVariantIndex(idx);
                  }}
                  onMouseEnter={() => setSelectedVariantIndex(idx)}
                  className={`w-3.5 h-3.5 rounded-full border transition-transform hover:scale-125 cursor-pointer ${
                    isSelected
                      ? "ring-2 ring-amber-500 ring-offset-1 scale-110"
                      : "border-black/20"
                  }`}
                  style={{ backgroundColor: variant.primary }}
                  title={`${variant.name} (${variant.svgName || "Motif"}) - Click to preview`}
                />
              );
            })}
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onApplyTheme(fest, activeVariant);
            }}
            className="text-[8.5px] font-bold text-slate-500 hover:text-amber-700 hover:bg-amber-50 px-1.5 py-0.5 rounded transition-colors cursor-pointer flex-shrink-0"
            title="Apply colors only"
          >
            🎨 Colors
          </button>
        </div>
      </div>
    </div>
  );
}

