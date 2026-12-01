import React, { useState, useEffect, useRef } from "react";
import {
  Move, AlignLeft, AlignCenter, AlignRight,
  RotateCcw, Pencil, Copy, Trash2, Sparkles, Maximize2,
  Minus, Plus,
  ChevronUp, ChevronDown, ChevronLeft, ChevronRight,
  Lock, Unlock
} from "lucide-react";
import CustomColorButton from "./CustomColorButton.jsx";

/**
 * HeroElementToolbar
 * Contextual floating toolbar rendered directly above the selected hero element
 * (Title, Subtitle, Badge, Buttons, Site Name, Spotlight Card).
 */
export default function HeroElementToolbar({
  elemId,
  label,
  align,
  onAlignChange,
  color,
  textColor,
  onColorChange,
  pageTitleAlign,
  onUpdatePageTitleAlign,
  isMoved,
  onResetPos,
  scale = 1,
  onUpdateScale,
  onResetScale,
  onEdit,
  onDelete,
  onDuplicate,
  data = {},
  update = () => {},
  activeTheme = {},
  heroTextColor = "#000000",
  heroSubtitleColor = "#1e293b",
  // Title-only overrides: when provided, the color swatch recolors just the
  // highlighted portion of the title's text instead of the whole element.
  // onColorPickerMouseDown snapshots the current selection before the native
  // color input steals focus; onApplyColor receives the chosen color and
  // applies it to that snapshot (falling back to a full recolor if nothing
  // was selected). Every other element keeps using handleColorChange below.
  onColorPickerMouseDown,
  onApplyColor,
  // Title-only: when provided, shows a "Rainbow" button that gives every
  // highlighted letter (or, with no selection, every letter of the whole
  // title) its own distinct color in one click — e.g. select just the "a"
  // in "Care" and that single letter gets a unique color, without needing
  // to open the color picker and choose it manually.
  onApplyRainbow,
  // Nudges the CURRENTLY SELECTED element only, by direction
  // ("up" | "down" | "left" | "right"). The parent scopes this to
  // whichever element is selected, so only that element's blue
  // selection box moves — every other element's position is untouched.
  onNudge,
  isLocked = false,
  onToggleLock,
}) {
  const [showResizePopover, setShowResizePopover] = useState(false);
  const popoverRef = useRef(null);

  // Close resize popover on outside click
  useEffect(() => {
    if (!showResizePopover) return;
    const handleDown = (e) => {
      if (popoverRef.current && !popoverRef.current.contains(e.target)) {
        setShowResizePopover(false);
      }
    };
    document.addEventListener("pointerdown", handleDown);
    return () => document.removeEventListener("pointerdown", handleDown);
  }, [showResizePopover]);

  // Read current scale factor (default 1)
  const currentScale = scale || data.elementSizes?.[elemId]?.scale || 1;
  const isResized = Math.abs(currentScale - 1) > 0.02;

  const handleSetScale = (newScale) => {
    const clamped = Math.min(2.5, Math.max(0.5, Math.round(newScale * 100) / 100));
    if (onUpdateScale) {
      onUpdateScale(clamped);
    } else {
      const prevSizes = data.elementSizes || {};
      update({
        elementSizes: {
          ...prevSizes,
          [elemId]: { ...(prevSizes[elemId] || {}), scale: clamped },
        },
      });
    }
  };

  const handleResetScale = () => {
    if (onResetScale) {
      onResetScale();
    } else {
      const nextSizes = { ...(data.elementSizes || {}) };
      delete nextSizes[elemId];
      update({ elementSizes: nextSizes });
    }
  };

  // Label for current element in toolbar
  const getElementLabel = () => {
    if (label) return label;
    switch (elemId) {
      case "hero-title":
        return "Title";
      case "hero-subtitle":
        return "Subtitle";
      case "hero-badge":
        return "Badge";
      case "hero-buttons":
        return "Buttons";
      case "hero-spotlight":
        return "Spotlight Card";
      case "hero-site-name":
        return "Site Name";
      default:
        return elemId ? elemId.replace(/^(sb|rameshwaram)-/, "").replace(/-/g, " ") : "Element";
    }
  };

  // Get current active text color for this specific element
  const getElementTextColor = () => {
    if (color || textColor) return color || textColor;
    switch (elemId) {
      case "hero-title":
        return data.titleColor || heroTextColor;
      case "hero-subtitle":
        return data.subtitleColor || heroSubtitleColor;
      case "hero-badge":
        return data.badgeTextColor || activeTheme?.badgeText || "#ffffff";
      case "hero-buttons":
        return data.buttonsTextColor || activeTheme?.primaryBtnTextColor || "#ffffff";
      case "hero-site-name":
        return data.siteNameColor || heroTextColor;
      case "hero-spotlight":
        return data.spotlightTextColor || "#ffffff";
      default:
        return heroTextColor;
    }
  };

  // Update text color for this specific element
  const handleColorChange = (newColor) => {
    if (onColorChange) {
      onColorChange(newColor);
      return;
    }
    switch (elemId) {
      case "hero-title":
        update({ titleColor: newColor });
        break;
      case "hero-subtitle":
        update({ subtitleColor: newColor });
        break;
      case "hero-badge":
        update({ badgeTextColor: newColor });
        break;
      case "hero-buttons":
        update({ buttonsTextColor: newColor });
        break;
      case "hero-site-name":
        update({ siteNameColor: newColor });
        break;
      case "hero-spotlight":
        update({ spotlightTextColor: newColor });
        break;
      default:
        update({ textColor: newColor });
        break;
    }
  };

  const currentAlign = align || pageTitleAlign || "left";
  const handleAlign = (newAlign) => {
    if (onAlignChange) {
      onAlignChange(newAlign);
    } else {
      onUpdatePageTitleAlign?.(newAlign);
    }
    if (isMoved) onResetPos?.();
  };

  const SIZE_PRESETS = [
    { label: "XS", scale: 0.75, desc: "Compact" },
    { label: "S", scale: 0.9, desc: "Small" },
    { label: "M", scale: 1.0, desc: "Default" },
    { label: "L", scale: 1.25, desc: "Large" },
    { label: "XL", scale: 1.5, desc: "Huge" },
    { label: "XXL", scale: 1.8, desc: "Giant" },
  ];

  return (
    <div
      data-element-toolbar="true"
      data-modal="true"
      onClick={(e) => e.stopPropagation()}
      style={{ color: "#0f172a" }}
      className="relative flex items-center gap-1 bg-white text-slate-900 rounded-xl shadow-xl border border-slate-300 px-2.5 py-1 z-40 whitespace-nowrap animate-in fade-in zoom-in-95 duration-100"
    >
      {/* Element Identifier Label */}
      <span className="text-[10px] uppercase font-bold text-slate-700 px-1 flex items-center gap-1">
        {isLocked ? <Lock className="w-3 h-3 text-amber-600" /> : <Move className="w-3 h-3 text-blue-600" />}
        {getElementLabel()}
      </span>

      {/* Lock / Unlock Toggle Button */}
      <button
        type="button"
        onClick={() => onToggleLock?.(!isLocked)}
        className={`h-7 px-2 rounded-lg flex items-center gap-1 transition-all text-xs font-semibold cursor-pointer ${
          isLocked
            ? "bg-amber-500 text-slate-950 font-bold shadow-xs border border-amber-600/30"
            : "hover:bg-slate-100 text-slate-700 hover:text-slate-950"
        }`}
        title={
          isLocked
            ? "Position is locked in place. Click to unlock."
            : "Lock position so it stays in place."
        }
      >
        {isLocked ? (
          <>
            <Lock className="w-3.5 h-3.5 text-slate-950" />
            <span className="text-[10.5px]">Locked</span>
          </>
        ) : (
          <>
            <Unlock className="w-3.5 h-3.5 text-slate-500" />
            <span className="text-[10.5px]">Lock</span>
          </>
        )}
      </button>

      <div className="w-px h-4 bg-slate-300 mx-0.5" />

      {/* Alignment Buttons */}
      <button
        type="button"
        onClick={() => handleAlign("left")}
        className={`w-7 h-7 rounded-lg flex items-center justify-center transition-colors ${
          currentAlign === "left" ? "" : "hover:bg-slate-100 text-slate-700 hover:text-slate-950"
        }`}
        style={currentAlign === "left" ? { backgroundColor: "#000000" } : undefined}
        title="Align left"
      >
        <AlignLeft className="w-3.5 h-3.5" style={{ color: currentAlign === "left" ? "#ffffff" : "#334155" }} />
      </button>
      <button
        type="button"
        onClick={() => handleAlign("center")}
        className={`w-7 h-7 rounded-lg flex items-center justify-center transition-colors ${
          currentAlign === "center" ? "" : "hover:bg-slate-100 text-slate-700 hover:text-slate-950"
        }`}
        style={currentAlign === "center" ? { backgroundColor: "#000000" } : undefined}
        title="Align center"
      >
        <AlignCenter className="w-3.5 h-3.5" style={{ color: currentAlign === "center" ? "#ffffff" : "#334155" }} />
      </button>
      <button
        type="button"
        onClick={() => handleAlign("right")}
        className={`w-7 h-7 rounded-lg flex items-center justify-center transition-colors ${
          currentAlign === "right" ? "" : "hover:bg-slate-100 text-slate-700 hover:text-slate-950"
        }`}
        style={currentAlign === "right" ? { backgroundColor: "#000000" } : undefined}
        title="Align right"
      >
        <AlignRight className="w-3.5 h-3.5" style={{ color: currentAlign === "right" ? "#ffffff" : "#334155" }} />
      </button>

      {/* Move Position — four directional arrows.
          Each arrow calls onNudge(direction), which the parent wires to
          update ONLY the currently selected element's position state.
          Clicking an arrow therefore moves just this element's blue
          selected box on the canvas and leaves every other element
          exactly where it is. */}
      {onNudge && (
        <div
          className="grid grid-cols-3 grid-rows-2 gap-0.5 mx-0.5"
          title={`Move ${getElementLabel()}`}
        >
          <span />
          <button
            type="button"
            onClick={() => onNudge("up")}
            className="w-5 h-4 rounded flex items-center justify-center hover:bg-slate-100 text-slate-700 hover:text-slate-950 transition-colors"
            title="Move up"
          >
            <ChevronUp className="w-3 h-3" />
          </button>
          <span />

          <button
            type="button"
            onClick={() => onNudge("left")}
            className="w-5 h-4 rounded flex items-center justify-center hover:bg-slate-100 text-slate-700 hover:text-slate-950 transition-colors"
            title="Move left"
          >
            <ChevronLeft className="w-3 h-3" />
          </button>
          <button
            type="button"
            onClick={() => onNudge("down")}
            className="w-5 h-4 rounded flex items-center justify-center hover:bg-slate-100 text-slate-700 hover:text-slate-950 transition-colors"
            title="Move down"
          >
            <ChevronDown className="w-3 h-3" />
          </button>
          <button
            type="button"
            onClick={() => onNudge("right")}
            className="w-5 h-4 rounded flex items-center justify-center hover:bg-slate-100 text-slate-700 hover:text-slate-950 transition-colors"
            title="Move right"
          >
            <ChevronRight className="w-3 h-3" />
          </button>
        </div>
      )}

      {/* ── EXPLICIT RESIZE OPTION BUTTON & POPOVER ── */}
      <div className="relative" ref={popoverRef}>
        <button
          type="button"
          onClick={() => setShowResizePopover((prev) => !prev)}
          className={`h-7 px-2 rounded-lg flex items-center gap-1.5 transition-all text-xs font-semibold ${
            showResizePopover || isResized
              ? "bg-blue-600 text-white shadow-xs"
              : "hover:bg-slate-100 text-slate-700 hover:text-slate-950"
          }`}
          title="Resize this element (presets, slider & steppers)"
        >
          <Maximize2 className="w-3.5 h-3.5" />
          <span className="text-[11px] font-bold">Resize</span>
          {isResized && (
            <span className="text-[9.5px] bg-blue-800 text-white px-1.5 py-0.5 rounded-full font-mono font-bold leading-none">
              {Math.round(currentScale * 100)}%
            </span>
          )}
        </button>

        {/* Interactive Resize Popover (Touch & Click Friendly) */}
        {showResizePopover && (
          <div
            onClick={(e) => e.stopPropagation()}
            className="absolute left-1/2 -translate-x-1/2 top-full mt-2 w-64 p-3 bg-white/98 backdrop-blur-md rounded-2xl shadow-2xl border border-slate-200/90 text-slate-900 z-50 animate-in fade-in zoom-in-95 duration-150"
          >
            <div className="flex items-center justify-between pb-2 border-b border-slate-100 mb-2.5">
              <div className="flex items-center gap-1.5">
                <Maximize2 className="w-3.5 h-3.5 text-blue-600" />
                <span className="text-xs font-bold text-slate-800">Resize {getElementLabel()}</span>
              </div>
              <span className="text-[11px] font-mono font-bold bg-blue-50 text-blue-700 px-2 py-0.5 rounded-full border border-blue-200">
                {Math.round(currentScale * 100)}%
              </span>
            </div>

            {/* Quick Size Preset Pills */}
            <div className="grid grid-cols-3 gap-1 mb-2.5">
              {SIZE_PRESETS.map((p) => {
                const isSelected = Math.abs(currentScale - p.scale) < 0.04;
                return (
                  <button
                    key={p.label}
                    type="button"
                    onClick={() => handleSetScale(p.scale)}
                    className={`py-1 px-1.5 rounded-lg text-center transition-all focus:outline-none ${
                      isSelected
                        ? "!bg-black !text-white font-bold shadow-xs scale-[1.02]"
                        : "bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs"
                    }`}
                    style={isSelected ? { backgroundColor: "#000000", color: "#ffffff" } : undefined}
                  >
                    <div className="text-[11px] font-bold">{p.label}</div>
                    <div className="text-[9px] opacity-75">{Math.round(p.scale * 100)}%</div>
                  </button>
                );
              })}
            </div>

            {/* Range Slider & Touch Steppers (- / +) */}
            <div className="space-y-1.5 pt-1">
              <div className="flex items-center justify-between text-[10px] text-slate-500 font-semibold px-0.5">
                <span>50%</span>
                <span className="text-slate-400">Drag or use + / -</span>
                <span>250%</span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleSetScale(currentScale - 0.05)}
                  className="w-7 h-7 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center active:scale-95 transition-transform shrink-0"
                  title="Decrease size (-5%)"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>

                <input
                  type="range"
                  min="0.5"
                  max="2.5"
                  step="0.05"
                  value={currentScale}
                  onChange={(e) => handleSetScale(parseFloat(e.target.value))}
                  className="flex-1 accent-blue-600 cursor-pointer h-2 bg-slate-200 rounded-lg appearance-none"
                />

                <button
                  type="button"
                  onClick={() => handleSetScale(currentScale + 0.05)}
                  className="w-7 h-7 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center active:scale-95 transition-transform shrink-0"
                  title="Increase size (+5%)"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Footer with Reset Button & Corner Handle Hint */}
            <div className="mt-3 pt-2 border-t border-slate-100 flex items-center justify-between text-[10px]">
              <span className="text-slate-400 flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-blue-500" />
                Drag corner dots to resize
              </span>
              {isResized && (
                <button
                  type="button"
                  onClick={handleResetScale}
                  className="text-blue-600 hover:text-blue-800 font-bold flex items-center gap-1 transition-colors"
                >
                  <RotateCcw className="w-2.5 h-2.5" /> Reset (100%)
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      <div className="w-px h-4 bg-slate-200 mx-0.5" />

      {/* Custom Text Color Button with live element-specific color.
          For the title, prefer the selection-aware handlers when they're
          supplied so highlighting part of the text and picking a color
          only recolors that highlighted portion. */}
      <CustomColorButton
        color={getElementTextColor()}
        onMouseDown={onApplyColor ? onColorPickerMouseDown : undefined}
        onChange={onApplyColor || handleColorChange}
        title={`Custom text colour for ${getElementLabel()}`}
      />

      {/* Rainbow / Unique-Per-Letter Color — title only. Highlight any
          span of text first (even a single letter) and this gives each
          letter inside that highlight its own distinct color in one click;
          with nothing selected it rainbow-colors the whole title instead. */}
      {onApplyRainbow && (
        <button
          type="button"
          onMouseDown={(e) => {
            // Prevent the button from stealing focus on mousedown — that's
            // what would otherwise collapse the title's text selection
            // before we get a chance to read it.
            e.preventDefault();
            onColorPickerMouseDown?.();
          }}
          onClick={() => onApplyRainbow()}
          className="w-7 h-7 rounded-lg hover:bg-slate-100 text-slate-700 hover:text-slate-950 flex items-center justify-center transition-colors"
          title="Give the highlighted letters (or the whole title) their own unique colours"
        >
          <Sparkles className="w-3.5 h-3.5" />
        </button>
      )}

      {/* Reset custom dragged position to natural flow */}
      {isMoved && (
        <button
          type="button"
          onClick={onResetPos}
          className="w-7 h-7 rounded-lg hover:bg-amber-50 text-amber-600 flex items-center justify-center transition-colors"
          title="Reset position to default flow"
        >
          <RotateCcw className="w-3.5 h-3.5" />
        </button>
      )}

      <div className="w-px h-4 bg-slate-200 mx-0.5" />

      {/* Edit Text */}
      <button
        type="button"
        onClick={onEdit}
        className="w-7 h-7 rounded-lg hover:bg-slate-100 text-slate-700 hover:text-slate-950 flex items-center justify-center transition-colors"
        title="Edit text"
      >
        <Pencil className="w-3.5 h-3.5" />
      </button>

      {/* Clone title if title element */}
      {elemId === "hero-title" && onDuplicate && (
        <button
          type="button"
          onClick={onDuplicate}
          className="w-7 h-7 rounded-lg hover:bg-slate-100 text-slate-700 hover:text-slate-950 flex items-center justify-center transition-colors"
          title="Duplicate title into page"
        >
          <Copy className="w-3.5 h-3.5" />
        </button>
      )}

      {/* Delete / Hide Element */}
      <button
        type="button"
        onClick={onDelete}
        className="w-7 h-7 rounded-lg hover:bg-red-50 text-red-600 flex items-center justify-center transition-colors"
        title="Delete this element"
      >
        <Trash2 className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}