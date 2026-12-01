import { useState, useRef, useEffect } from "react";
import { createPortal } from "react-dom";
import {
  X, Palette, Image as ImageIcon, Sliders, Check, Upload,
  Sparkles, RefreshCw, Trash2, Sun, Moon, Layers, ExternalLink
} from "lucide-react";
import { CURATED_BACKGROUND_PRESETS, COLOR_PALETTES } from "./CuratedBackgrounds.js";

export default function SectionBackgroundModal({
  isOpen,
  onClose,
  block,
  onUpdateBlock,
}) {
  const [activeTab, setActiveTab] = useState("color"); // "color" | "image" | "overlay"
  const [customHex, setCustomHex] = useState(block?.bgColor || "#ffffff");
  const [imageUrlInput, setImageUrlInput] = useState(block?.bgImage || "");
  const fileInputRef = useRef(null);

  // Lock body scroll and handle Escape key while modal is open
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === "Escape") onClose?.();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen || !block) return null;

  const currentBgColor = block.bgColor || "transparent";
  const currentBgImage = block.bgImage || "";
  const currentBgSize = block.bgSize || "cover";
  const currentOverlayColor = block.bgOverlayColor || "#000000";
  const currentOverlayOpacity = block.bgOverlayOpacity ?? 40;

  // Handle local image file upload
  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target.result;
      onUpdateBlock((b) => ({
        ...b,
        bgImage: dataUrl,
        bgSize: "cover",
        // automatically enable a subtle overlay for readability
        bgOverlayColor: b.bgOverlayColor || "#000000",
        bgOverlayOpacity: b.bgOverlayOpacity ?? 40,
      }));
    };
    reader.readAsDataURL(file);
  };

  // Handle image URL submit
  const handleApplyImageUrl = () => {
    if (!imageUrlInput.trim()) return;
    onUpdateBlock((b) => ({
      ...b,
      bgImage: imageUrlInput.trim(),
      bgSize: "cover",
      bgOverlayColor: b.bgOverlayColor || "#000000",
      bgOverlayOpacity: b.bgOverlayOpacity ?? 40,
    }));
  };

  // Reset entire background
  const handleReset = () => {
    onUpdateBlock((b) => {
      const next = { ...b };
      delete next.bgColor;
      delete next.bgImage;
      delete next.bgSize;
      delete next.bgOverlayColor;
      delete next.bgOverlayOpacity;
      delete next.bgPresetId;
      return next;
    });
    setImageUrlInput("");
  };

  const modalContent = (
    <div
      className="fixed inset-0 z-[999999] bg-black/60 backdrop-blur-md overflow-y-auto overflow-x-hidden p-3 sm:p-6 flex flex-col items-center justify-start cursor-default animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-xl my-auto bg-white/95 backdrop-blur-2xl rounded-2xl sm:rounded-3xl p-5 sm:p-6 shadow-[0_25px_60px_-15px_rgba(0,0,0,0.35),0_0_0_1px_rgba(255,255,255,0.8)] border border-white/70 text-slate-800 font-sans max-h-[86vh] flex flex-col animate-in zoom-in-95 duration-200 shrink-0"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top frosted highlight edge */}
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white to-transparent pointer-events-none rounded-t-3xl" />

        {/* Modal Header - Pinned at top */}
        <div className="shrink-0 flex items-center justify-between pb-3.5 border-b border-slate-200/70">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-500/10 border border-blue-500/20 shadow-inner text-blue-600 flex items-center justify-center shrink-0">
              <Palette className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-bold text-slate-900 leading-tight">Section Background</h3>
              <p className="text-xs text-slate-500 mt-0.5">Custom background color, image &amp; overlay</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-900 hover:bg-slate-100/80 rounded-xl transition-all cursor-pointer"
            title="Close dialog (Esc)"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Tabs - Pinned under header */}
        <div className="shrink-0 flex items-center gap-1.5 p-1 bg-slate-100/80 backdrop-blur-sm rounded-xl mt-3.5 border border-slate-200/50">
          {[
            { id: "color", label: "Colour & Gradient", icon: Palette },
            { id: "image", label: "Image & Patterns", icon: ImageIcon },
            { id: "overlay", label: "Overlay & Opacity", icon: Sliders },
          ].map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setActiveTab(id)}
              className={`flex-1 py-1.5 px-3 text-xs font-bold rounded-lg transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                activeTab === id
                  ? "bg-white text-slate-900 shadow-sm border border-black/5"
                  : "text-slate-600 hover:text-slate-900 hover:bg-white/40"
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{label}</span>
            </button>
          ))}
        </div>

        {/* Scrollable Body - Live Preview + Tab Content */}
        <div className="flex-1 min-h-0 overflow-y-auto pr-1 py-3.5 space-y-4">
          {/* Live Preview Bar */}
          <div className="bg-slate-50/70 border border-slate-200/80 rounded-2xl p-3 space-y-2">
            <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider flex items-center justify-between">
              <span>Live Section Preview</span>
              {(currentBgColor !== "transparent" || currentBgImage) && (
                <button
                  type="button"
                  onClick={handleReset}
                  className="text-[11px] text-rose-500 hover:text-rose-600 flex items-center gap-1 font-semibold hover:underline cursor-pointer"
                >
                  <Trash2 className="w-3 h-3" /> Clear Background
                </button>
              )}
            </div>
            <div
              className="w-full h-14 rounded-xl border border-slate-200/90 overflow-hidden relative flex items-center justify-center shadow-inner transition-all"
              style={{
                backgroundColor: currentBgColor !== "transparent" ? currentBgColor : "#ffffff",
                backgroundImage: currentBgImage ? `url("${currentBgImage}")` : undefined,
                backgroundSize: currentBgSize,
                backgroundPosition: "center",
              }}
            >
              {currentBgImage && (
                <div
                  className="absolute inset-0 pointer-events-none"
                  style={{
                    backgroundColor: currentOverlayColor,
                    opacity: currentOverlayOpacity / 100,
                  }}
                />
              )}
              <span className="relative z-10 px-3 py-1 rounded-lg bg-black/50 backdrop-blur-sm text-white text-xs font-semibold shadow-sm">
                Section Content Preview Text
              </span>
            </div>
          </div>
          {/* TAB 1: COLOR & GRADIENTS */}
          {activeTab === "color" && (
            <div className="space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-2">Palette Presets</label>
                <div className="grid grid-cols-6 gap-2">
                  {COLOR_PALETTES.map((palette) => {
                    const isSelected = currentBgColor === palette.value;
                    return (
                      <button
                        key={palette.label}
                        type="button"
                        onClick={() => {
                          onUpdateBlock((b) => ({ ...b, bgColor: palette.value }));
                          setCustomHex(palette.value === "transparent" ? "#ffffff" : palette.value);
                        }}
                        className={`group relative h-9 rounded-xl transition-transform hover:scale-105 flex items-center justify-center shadow-2xs ${
                          palette.border ? "border border-slate-200" : ""
                        } ${isSelected ? "ring-2 ring-blue-600 ring-offset-2" : ""}`}
                        style={{
                          backgroundColor: palette.value === "transparent" ? "transparent" : palette.value,
                        }}
                        title={palette.label}
                      >
                        {palette.value === "transparent" && (
                          <div className="w-full h-full rounded-xl bg-[linear-gradient(45deg,#f1f5f9_25%,transparent_25%,transparent_75%,#f1f5f9_75%,#f1f5f9),linear-gradient(45deg,#f1f5f9_25%,white_25%,white_75%,#f1f5f9_75%,#f1f5f9)] bg-[size:8px_8px] flex items-center justify-center">
                            <span className="text-[10px] text-slate-400 font-medium">None</span>
                          </div>
                        )}
                        {isSelected && palette.value !== "transparent" && (
                          <Check className={`w-3.5 h-3.5 ${
                            ["#ffffff", "#f8fafc", "#fffdf9", "#f0fdf4", "#f0f9ff", "#faf5ff", "#fff1f2"].includes(palette.value)
                              ? "text-slate-800"
                              : "text-white"
                          }`} />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Custom Color Input */}
              <div className="pt-3 border-t border-slate-100">
                <label className="text-xs font-bold text-slate-700 block mb-2">Custom Hex Colour</label>
                <div className="flex items-center gap-2.5">
                  <div className="relative w-10 h-10 rounded-xl overflow-hidden border border-slate-300 shadow-2xs shrink-0 cursor-pointer">
                    <input
                      type="color"
                      value={customHex.startsWith("#") ? customHex : "#ffffff"}
                      onInput={(e) => {
                        const val = e.target.value;
                        setCustomHex(val);
                        onUpdateBlock((b) => ({ ...b, bgColor: val }));
                      }}
                      onChange={(e) => {
                        const val = e.target.value;
                        setCustomHex(val);
                        onUpdateBlock((b) => ({ ...b, bgColor: val }));
                      }}
                      className="absolute -top-2 -left-2 w-16 h-16 cursor-pointer opacity-0"
                    />
                    <div
                      className="w-full h-full"
                      style={{ backgroundColor: customHex.startsWith("#") ? customHex : "#ffffff" }}
                    />
                  </div>
                  <div className="relative flex-1">
                    <input
                      type="text"
                      value={customHex}
                      onChange={(e) => {
                        const val = e.target.value;
                        setCustomHex(val);
                        if (/^#[0-9A-F]{6}$/i.test(val) || /^#[0-9A-F]{3}$/i.test(val)) {
                          onUpdateBlock((b) => ({ ...b, bgColor: val }));
                        }
                      }}
                      placeholder="#ffffff"
                      className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs font-mono font-bold text-slate-800 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                    />
                  </div>
                </div>
              </div>

              {/* Gradient Presets */}
              <div className="pt-3 border-t border-slate-100">
                <label className="text-xs font-bold text-slate-700 block mb-2 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-amber-500" /> Curated Gradient Styles
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {CURATED_BACKGROUND_PRESETS.filter((p) => p.category !== "Artistic HD").map((preset) => {
                    const isSelected = block.bgPresetId === preset.id;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => {
                          onUpdateBlock((b) => ({
                            ...b,
                            bgPresetId: preset.id,
                            bgColor: preset.style.backgroundColor || "transparent",
                            bgImage: preset.style.backgroundImage || "",
                            bgSize: preset.style.backgroundSize || "cover",
                            bgOverlayOpacity: 0, // gradients already look styled
                          }));
                        }}
                        className={`flex items-center gap-2.5 p-2 rounded-xl border text-left transition-all hover:scale-[1.02] ${
                          isSelected ? "border-blue-600 bg-blue-50/20 ring-1 ring-blue-600" : "border-slate-200 hover:border-slate-300"
                        }`}
                      >
                        <div
                          className="w-8 h-8 rounded-lg shrink-0 shadow-2xs border border-white/20"
                          style={{
                            background: preset.preview,
                          }}
                        />
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-slate-800 truncate">{preset.name}</div>
                          <div className="text-[10px] text-slate-400 truncate">{preset.category}</div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: IMAGE & PATTERNS */}
          {activeTab === "image" && (
            <div className="space-y-4">
              {/* Upload Local File */}
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1.5">Upload Background Image</label>
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileUpload}
                  accept="image/*"
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full py-3 px-4 border-2 border-dashed border-slate-200 hover:border-blue-500 rounded-xl flex items-center justify-center gap-2 text-xs font-semibold text-slate-600 hover:text-blue-600 hover:bg-blue-50/20 transition-all cursor-pointer group"
                >
                  <Upload className="w-4 h-4 group-hover:-translate-y-0.5 transition-transform" />
                  <span>Choose file from your computer (PNG, JPG, WebP)</span>
                </button>
              </div>

              {/* Enter Image URL */}
              <div className="pt-3 border-t border-slate-100">
                <label className="text-xs font-bold text-slate-700 block mb-1.5">Or Paste Web Image URL</label>
                <div className="flex gap-2">
                  <input
                    type="url"
                    value={imageUrlInput}
                    onChange={(e) => setImageUrlInput(e.target.value)}
                    placeholder="https://example.com/background.jpg"
                    className="flex-1 px-3 py-2 border border-slate-200 rounded-xl text-xs text-slate-800 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                  />
                  <button
                    type="button"
                    onClick={handleApplyImageUrl}
                    className="px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-semibold transition-colors shrink-0"
                  >
                    Apply
                  </button>
                </div>
              </div>

              {/* 1-Click Curated HD Presets */}
              <div className="pt-3 border-t border-slate-100">
                <label className="text-xs font-bold text-slate-700 block mb-2 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-blue-500" /> Curated HD Background Photography &amp; Textures
                </label>
                <div className="grid grid-cols-2 gap-2.5">
                  {CURATED_BACKGROUND_PRESETS.filter((p) => p.url).map((preset) => {
                    const isSelected = currentBgImage === preset.url;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => {
                          onUpdateBlock((b) => ({
                            ...b,
                            bgImage: preset.url,
                            bgColor: preset.style.backgroundColor || "#0f172a",
                            bgSize: "cover",
                            bgOverlayColor: "#000000",
                            bgOverlayOpacity: 45,
                          }));
                          setImageUrlInput(preset.url);
                        }}
                        className={`group relative h-20 rounded-xl overflow-hidden border text-left transition-all hover:scale-[1.02] ${
                          isSelected ? "border-blue-600 ring-2 ring-blue-600" : "border-slate-200"
                        }`}
                      >
                        <img
                          src={preset.url}
                          alt={preset.name}
                          className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent p-2 flex flex-col justify-end">
                          <span className="text-[11px] font-bold text-white leading-tight">{preset.name}</span>
                          <span className="text-[9px] text-slate-300">{preset.category}</span>
                        </div>
                        {isSelected && (
                          <div className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-blue-600 text-white flex items-center justify-center">
                            <Check className="w-3 h-3" />
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Remove Image button if present */}
              {currentBgImage && (
                <button
                  type="button"
                  onClick={() => {
                    onUpdateBlock((b) => {
                      const next = { ...b };
                      delete next.bgImage;
                      return next;
                    });
                    setImageUrlInput("");
                  }}
                  className="w-full py-2 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-600 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Remove Background Image</span>
                </button>
              )}
            </div>
          )}

          {/* TAB 3: OVERLAY & OPACITY */}
          {activeTab === "overlay" && (
            <div className="space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-2">Overlay Tint</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => onUpdateBlock((b) => ({ ...b, bgOverlayColor: "#000000" }))}
                    className={`flex items-center gap-2 p-2.5 rounded-xl border transition-all ${
                      currentOverlayColor === "#000000"
                        ? "border-blue-600 bg-blue-50/30 ring-1 ring-blue-600 font-bold"
                        : "border-slate-200 hover:border-slate-300"
                    }`}
                  >
                    <Moon className="w-4 h-4 text-slate-900" />
                    <span className="text-xs text-slate-800">Dark Overlay (Darken)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onUpdateBlock((b) => ({ ...b, bgOverlayColor: "#ffffff" }))}
                    className={`flex items-center gap-2 p-2.5 rounded-xl border transition-all ${
                      currentOverlayColor === "#ffffff"
                        ? "border-blue-600 bg-blue-50/30 ring-1 ring-blue-600 font-bold"
                        : "border-slate-200 hover:border-slate-300"
                    }`}
                  >
                    <Sun className="w-4 h-4 text-amber-500" />
                    <span className="text-xs text-slate-800">Light Overlay (Lighten)</span>
                  </button>
                </div>
              </div>

              <div>
                <div className="flex justify-between items-center mb-1.5">
                  <label className="text-xs font-bold text-slate-700">Overlay Opacity</label>
                  <span className="text-xs font-mono font-bold text-blue-600">{currentOverlayOpacity}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="90"
                  step="5"
                  value={currentOverlayOpacity}
                  onChange={(e) => onUpdateBlock((b) => ({ ...b, bgOverlayOpacity: parseInt(e.target.value, 10) }))}
                  className="w-full accent-blue-600 h-2 bg-slate-200 rounded-lg cursor-pointer"
                />
                <p className="text-[11px] text-slate-400 mt-1">
                  Adjust opacity so texts and widgets remain easy to read on top of your background.
                </p>
              </div>

              <div className="pt-3 border-t border-slate-100">
                <label className="text-xs font-bold text-slate-700 block mb-2">Image Display Sizing</label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: "cover", label: "Cover (Fill)" },
                    { id: "contain", label: "Contain (Fit)" },
                    { id: "auto", label: "Pattern (Tile)" },
                  ].map((sz) => (
                    <button
                      key={sz.id}
                      type="button"
                      onClick={() => onUpdateBlock((b) => ({ ...b, bgSize: sz.id }))}
                      className={`py-2 px-2.5 rounded-xl border text-xs font-semibold transition-all ${
                        currentBgSize === sz.id
                          ? "border-blue-600 bg-blue-50/30 text-blue-700 ring-1 ring-blue-600"
                          : "border-slate-200 text-slate-600 hover:border-slate-300"
                      }`}
                    >
                      {sz.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer - Pinned at bottom */}
        <div className="shrink-0 mt-3 pt-3 border-t border-slate-200/70 flex items-center justify-between">
          <button
            type="button"
            onClick={handleReset}
            className="text-xs font-semibold text-slate-500 hover:text-rose-600 transition-colors cursor-pointer"
          >
            Reset Section
          </button>
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 bg-slate-900 hover:bg-black text-white rounded-xl text-xs font-bold shadow-sm hover:shadow transition-all cursor-pointer active:scale-98"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );

  return typeof document !== "undefined"
    ? createPortal(modalContent, document.body)
    : modalContent;
}
