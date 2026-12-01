import React, { useContext } from "react";
import { ArrowRight, Eye } from "lucide-react";
import { PromptContext } from "../Editor.jsx";

/**
 * HeroButtons
 * Movable & customizable call-to-action buttons for the site hero.
 * Supports custom button text color that changes when selected in the toolbar.
 */
export default function HeroButtons({
  data,
  update,
  previewMode = false,
  isMobile = false,
  activeTheme = {},
  onSelectElement = () => {},
  isDragging = false,
}) {
  const customTextColor = data.buttonsTextColor || undefined;
  const requestPrompt = useContext(PromptContext);

  return (
    <div
      className={`flex flex-wrap items-center gap-3.5 ${
        isDragging ? "select-none pointer-events-none" : ""
      }`}
      onClick={() => onSelectElement?.("hero-buttons")}
    >
      {/* Primary Button */}
      {data.showPrimaryBtn && (
        <div className="relative group/pbtn">
          {previewMode ? (
            <a
              href={data.primaryBtnUrl || "#"}
              style={{ color: customTextColor }}
              className={`${
                isMobile ? "px-4 py-2 text-xs" : "px-6 py-2.5 text-sm"
              } rounded-xl font-semibold transition-all inline-flex items-center gap-2 ${
                activeTheme.primaryBtnClass || "bg-blue-600 text-white hover:bg-blue-700 shadow-md"
              }`}
            >
              <span style={{ color: customTextColor }}>{data.primaryBtnText}</span>
              <Eye className="w-4 h-4" style={{ color: customTextColor }} />
              <ArrowRight className="w-4 h-4" style={{ color: customTextColor }} />
            </a>
          ) : (
            <button
              type="button"
              onClick={async (e) => {
                e.stopPropagation();
                const next = await requestPrompt("Edit Primary Button Label", data.primaryBtnText);
                if (next !== null && next.trim()) update({ primaryBtnText: next.trim() });
              }}
              style={{ color: customTextColor }}
              className={`${
                isMobile ? "px-4 py-2 text-xs" : "px-6 py-2.5 text-sm"
              } rounded-xl font-semibold transition-all inline-flex items-center gap-2 ${
                activeTheme.primaryBtnClass || "bg-blue-600 text-white hover:bg-blue-700 shadow-md"
              }`}
              title="Click to edit primary button text"
            >
              <span style={{ color: customTextColor }}>{data.primaryBtnText}</span>
              <ArrowRight className="w-4 h-4" style={{ color: customTextColor }} />
            </button>
          )}
        </div>
      )}

      {/* Secondary Button */}
      {data.showSecondaryBtn && (
        <div className="relative group/sbtn">
          {previewMode ? (
            <a
              href={data.secondaryBtnUrl || "#"}
              style={{ color: customTextColor }}
              className={`${
                isMobile ? "px-3.5 py-2 text-xs" : "px-5 py-2.5 text-sm"
              } rounded-xl font-medium transition-all inline-flex items-center gap-1.5 backdrop-blur-xs ${
                activeTheme.secondaryBtnClass || "bg-white/10 text-white border border-white/20 hover:bg-white/20"
              }`}
            >
              <span style={{ color: customTextColor }}>{data.secondaryBtnText}</span>
            </a>
          ) : (
            <button
              type="button"
              onClick={async (e) => {
                e.stopPropagation();
                const next = await requestPrompt("Edit Secondary Button Label", data.secondaryBtnText);
                if (next !== null && next.trim()) update({ secondaryBtnText: next.trim() });
              }}
              style={{ color: customTextColor }}
              className={`${
                isMobile ? "px-3.5 py-2 text-xs" : "px-5 py-2.5 text-sm"
              } rounded-xl font-medium transition-all inline-flex items-center gap-1.5 backdrop-blur-xs ${
                activeTheme.secondaryBtnClass || "bg-white/10 text-white border border-white/20 hover:bg-white/20"
              }`}
              title="Click to edit secondary button text"
            >
              <span style={{ color: customTextColor }}>{data.secondaryBtnText}</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
}