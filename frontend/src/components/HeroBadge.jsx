import React from "react";

/**
 * HeroBadge
 * Movable announcement badge / pill chip for the site hero.
 * Supports custom badge text color that changes when selected in the toolbar.
 */
export default function HeroBadge({
  data,
  update,
  previewMode = false,
  isMobile = false,
  activeTheme = {},
  onSelectElement = () => {},
  isDragging = false,
}) {
  const customTextColor = data.badgeTextColor || activeTheme.badgeText || "#ffffff";

  return (
    <div
      contentEditable={!previewMode}
      suppressContentEditableWarning
      onFocus={() => onSelectElement?.("hero-badge")}
      onBlur={(e) => update({ badgeText: e.currentTarget.textContent })}
      className={`inline-flex items-center gap-1.5 ${
        isMobile ? "px-2.5 py-0.5 text-[11px]" : "px-3.5 py-1 text-xs"
      } font-semibold tracking-wide backdrop-blur-xs shadow-xs outline-none cursor-text transition-all ${
        isDragging ? "select-none pointer-events-none" : ""
      }`}
      style={{
        backgroundColor: activeTheme.badgeBg || "rgba(255, 255, 255, 0.15)",
        color: customTextColor,
        border: `1px solid ${activeTheme.badgeBorder || "rgba(255, 255, 255, 0.25)"}`,
      }}
    >
      <span style={{ color: customTextColor }}>
        {data.badgeText}
      </span>
    </div>
  );
}
