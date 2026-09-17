import { useState, useRef } from "react";
import { Upload, Link2, Trash2, Check, X, Sparkles, Image as ImageIcon } from "lucide-react";
import { SAMPLE_BRAND_LOGOS } from "../festivalThemes.js";

/**
 * SiteLogoUploadModal
 * Dedicated modal to upload, preview, and customize the website brand logo:
 * - Local file upload (drag & drop or file explorer)
 * - Web image URL
 * - Curated preset logos / festival emblems
 * - Remove logo option
 */
export default function SiteLogoUploadModal({
  isOpen,
  onClose,
  currentLogo,
  onSaveLogo,
  onRemoveLogo,
}) {
  const [activeTab, setActiveTab] = useState("upload"); // "upload" | "url" | "presets"
  const [previewUrl, setPreviewUrl] = useState(currentLogo || "");
  const [urlInput, setUrlInput] = useState(currentLogo && !currentLogo.startsWith("data:") ? currentLogo : "");
  const [dragOver, setDragOver] = useState(false);
  const fileInputRef = useRef(null);

  if (!isOpen) return null;

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    readFile(file);
  };

  const readFile = (file) => {
    if (!file.type.startsWith("image/")) {
      alert("Please upload a valid image file (PNG, JPG, SVG, WebP)");
      return;
    }
    const reader = new FileReader();
    reader.onload = (ev) => {
      setPreviewUrl(ev.target?.result);
    };
    reader.readAsDataURL(file);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) readFile(file);
  };

  const handleApply = () => {
    onSaveLogo?.(previewUrl);
    onClose?.();
  };

  const handleRemove = () => {
    setPreviewUrl("");
    setUrlInput("");
    onRemoveLogo?.();
    onClose?.();
  };

  return (
    <div
      data-modal="true"
      data-header-modal="true"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-in fade-in duration-150"
    >
      <div
        data-modal="true"
        data-header-modal="true"
        onClick={(e) => e.stopPropagation()}
        style={{ color: "#0f172a" }}
        className="bg-white text-slate-900 rounded-2xl shadow-2xl border border-slate-200 w-full max-w-lg overflow-hidden animate-in zoom-in-95 duration-150 flex flex-col"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50/70">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-blue-50 border border-blue-200/80 flex items-center justify-center text-blue-600 shadow-2xs">
              <Upload className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-sm">Upload Brand Logo</h3>
              <p className="text-xs text-slate-500">Add a custom logo to your website header and branding</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-lg hover:bg-slate-200/70 flex items-center justify-center text-slate-400 hover:text-slate-700 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tab switcher */}
        <div className="flex px-6 pt-3 pb-2 border-b border-slate-100 gap-2 bg-slate-50/30">
          {[
            { id: "upload", label: "Upload File", icon: Upload },
            { id: "url", label: "Image URL", icon: Link2 },
            { id: "presets", label: "Preset Badges", icon: Sparkles }
          ].map((t) => {
            const Icon = t.icon;
            const isActive = activeTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  isActive
                    ? "bg-white text-blue-600 shadow-xs border border-slate-200/80"
                    : "text-slate-500 hover:text-slate-800 hover:bg-white/60"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>

        {/* Body */}
        <div className="p-6 space-y-4 max-h-[65vh] overflow-y-auto">
          {/* TAB 1: LOCAL FILE UPLOAD */}
          {activeTab === "upload" && (
            <div className="space-y-3">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
              />

              <div
                onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                onDragLeave={() => setDragOver(false)}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`border-2 border-dashed rounded-2xl p-6 text-center cursor-pointer transition-all ${
                  dragOver
                    ? "border-blue-500 bg-blue-50/50 scale-[0.99]"
                    : "border-slate-200 hover:border-blue-400 bg-slate-50/50 hover:bg-slate-50"
                }`}
              >
                <div className="w-12 h-12 rounded-2xl bg-white border border-slate-200 shadow-2xs flex items-center justify-center mx-auto mb-3 text-blue-600">
                  <Upload className="w-6 h-6" />
                </div>
                <div className="text-xs font-bold text-slate-800 mb-1">
                  Click to browse or drag &amp; drop logo file
                </div>
                <div className="text-[11px] text-slate-500">
                  Supports PNG, SVG, JPG, WebP with transparent background
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: IMAGE URL */}
          {activeTab === "url" && (
            <div className="space-y-3">
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                Paste Image Web Link
              </label>
              <div className="flex gap-2">
                <input
                  type="url"
                  value={urlInput}
                  onChange={(e) => setUrlInput(e.target.value)}
                  placeholder="https://example.com/logo.png"
                  className="flex-1 text-xs border border-slate-200 rounded-xl px-3 py-2 outline-none focus:border-blue-500 font-mono"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (urlInput.trim()) setPreviewUrl(urlInput.trim());
                  }}
                  className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-black text-white text-xs font-bold transition-all shadow-2xs"
                >
                  Apply
                </button>
              </div>
              <p className="text-[11px] text-slate-400">
                Direct image link URL (e.g. from Unsplash, Imgur, or your website CDN).
              </p>
            </div>
          )}

          {/* TAB 3: CURATED PRESETS */}
          {activeTab === "presets" && (
            <div className="space-y-3">
              <div className="text-xs font-semibold text-slate-700 mb-2">
                Select a high-quality brand or festival logo badge:
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                {SAMPLE_BRAND_LOGOS.map((preset) => {
                  const isSelected = previewUrl === preset.svg;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => setPreviewUrl(preset.svg)}
                      className={`p-3 rounded-xl border text-left flex items-center gap-3 transition-all ${
                        isSelected
                          ? "border-blue-500 bg-blue-50/40 ring-2 ring-blue-500/20 shadow-xs"
                          : "border-slate-200 hover:border-slate-300 hover:bg-slate-50/60"
                      }`}
                    >
                      <div className="w-10 h-10 rounded-lg overflow-hidden bg-white border border-slate-200 shrink-0 p-1 flex items-center justify-center">
                        <img src={preset.svg} alt={preset.name} className="w-full h-full object-contain" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-bold text-slate-800 truncate">{preset.name}</div>
                        <div className="text-[10px] text-slate-400 capitalize">{preset.category}</div>
                      </div>
                      {isSelected && <Check className="w-4 h-4 text-blue-600 shrink-0" />}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* PREVIEW CONTAINER */}
          <div className="pt-2 border-t border-slate-100">
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
              Logo Preview
            </label>
            <div className="flex items-center justify-between p-3.5 bg-slate-50 border border-slate-200 rounded-2xl">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-white border border-slate-200 shadow-xs p-1.5 flex items-center justify-center overflow-hidden relative">
                  {/* Subtle checkerboard pattern for transparency preview */}
                  <div
                    className="absolute inset-0 opacity-20"
                    style={{
                      backgroundImage: "radial-gradient(#94a3b8 1px, transparent 1px)",
                      backgroundSize: "6px 6px"
                    }}
                  />
                  {previewUrl ? (
                    <img
                      src={previewUrl}
                      alt="Brand Logo Preview"
                      className="w-full h-full object-contain relative z-10"
                      onError={() => alert("Could not load logo from the provided URL")}
                    />
                  ) : (
                    <ImageIcon className="w-5 h-5 text-slate-300 relative z-10" />
                  )}
                </div>
                <div>
                  <div className="text-xs font-bold text-slate-800">
                    {previewUrl ? "Custom Logo Configured" : "No Custom Logo"}
                  </div>
                  <div className="text-[11px] text-slate-500">
                    {previewUrl ? "Ready to apply to your site header" : "Upload or choose a preset above"}
                  </div>
                </div>
              </div>

              {previewUrl && (
                <button
                  type="button"
                  onClick={() => setPreviewUrl("")}
                  className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                  title="Clear preview"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Footer actions */}
        <div className="flex items-center justify-between px-6 py-4 border-t border-slate-100 bg-slate-50/50">
          <div>
            {currentLogo && (
              <button
                type="button"
                onClick={handleRemove}
                className="text-xs font-semibold text-red-600 hover:text-red-700 hover:bg-red-50 px-3 py-1.5 rounded-lg transition-colors"
              >
                Remove Logo
              </button>
            )}
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900 rounded-xl hover:bg-slate-100 transition-colors"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleApply}
              disabled={!previewUrl}
              className={`px-5 py-2 text-xs font-bold rounded-xl transition-all shadow-xs flex items-center gap-1.5 ${
                previewUrl
                  ? "bg-blue-600 hover:bg-blue-700 text-white cursor-pointer active:scale-98"
                  : "bg-slate-200 text-slate-400 cursor-not-allowed"
              }`}
            >
              <Check className="w-3.5 h-3.5" />
              <span>Apply Logo</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
