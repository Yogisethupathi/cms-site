import React, { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import {
  Camera,
  Image as ImageIcon,
  Upload,
  Trash2,
  X,
  Plus,
  Check,
  Search,
  ExternalLink,
  Sparkles
} from "lucide-react";

/* ─────────────────────────────────────────────────────────────────────────────
   UNIVERSAL CURATED RESTAURANT FOOD & AMBIENCE PRESETS
───────────────────────────────────────────────────────────────────────────── */
export const UNIVERSAL_FOOD_PRESETS = [
  // North Indian & Barbecue
  {
    category: "North Indian",
    name: "Paneer Barbecue / Tikka",
    url: "https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?auto=format&fit=crop&w=800&q=80"
  },
  {
    category: "North Indian",
    name: "Dal Makhani",
    url: "https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=800&q=80"
  },
  {
    category: "North Indian",
    name: "Butter Chicken",
    url: "https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?auto=format&fit=crop&w=800&q=80"
  },
  {
    category: "North Indian",
    name: "Shahi Paneer",
    url: "https://images.unsplash.com/photo-1631452180519-c014fe946bc7?auto=format&fit=crop&w=800&q=80"
  },
  {
    category: "North Indian",
    name: "Tandoori Chicken",
    url: "https://images.unsplash.com/photo-1599488615731-7e5c2823ff28?auto=format&fit=crop&w=800&q=80"
  },
  {
    category: "North Indian",
    name: "Veg Dum Biryani",
    url: "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=800&q=80"
  },
  {
    category: "North Indian",
    name: "Butter Garlic Naan",
    url: "https://images.unsplash.com/photo-1565557623262-b51c2513a641?auto=format&fit=crop&w=800&q=80"
  },
  {
    category: "North Indian",
    name: "Malai Kofta",
    url: "https://saffronrestaurant.co.in/wp-content/uploads/2021/12/Saffron_Native_IMG_2567-scaled.jpg"
  },
  {
    category: "North Indian",
    name: "Hara Bhara Kabab",
    url: "https://saffronrestaurant.co.in/wp-content/uploads/2021/12/Saffron_Native_IMG_2599-scaled.jpg"
  },
  {
    category: "North Indian",
    name: "Aloo Special Curry",
    url: "https://saffronrestaurant.co.in/wp-content/uploads/2021/12/WhatsApp-Image-2021-12-06-at-18.06.08.jpeg"
  },

  // South Indian Classics
  {
    category: "South Indian",
    name: "Crispy Masala Dosa",
    url: "https://images.unsplash.com/photo-1668236543090-82eba5ee5976?auto=format&fit=crop&w=800&q=80"
  },
  {
    category: "South Indian",
    name: "Steamed Idli Sambar",
    url: "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=800&q=80"
  },
  {
    category: "South Indian",
    name: "Golden Medu Vada",
    url: "https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?auto=format&fit=crop&w=800&q=80"
  },
  {
    category: "South Indian",
    name: "Ghee Roast Dosa",
    url: "https://images.unsplash.com/photo-1630383249896-424e482df921?auto=format&fit=crop&w=800&q=80"
  },
  {
    category: "South Indian",
    name: "Authentic Filter Coffee",
    url: "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=800&q=80"
  },
  {
    category: "South Indian",
    name: "Ven Pongal with Chutney",
    url: "https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=800&q=80"
  },

  // Bakery, Desserts & Sweets
  {
    category: "Desserts & Bakery",
    name: "Fudge Chocolate Brownie",
    url: "https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=800&q=80"
  },
  {
    category: "Desserts & Bakery",
    name: "Artisan Cake / Pastry",
    url: "https://images.unsplash.com/photo-1535141192574-5d4897c13136?auto=format&fit=crop&w=800&q=80"
  },
  {
    category: "Desserts & Bakery",
    name: "Gulab Jamun",
    url: "https://images.unsplash.com/photo-1667053508464-eb11b394df83?auto=format&fit=crop&w=800&q=80"
  },
  {
    category: "Desserts & Bakery",
    name: "Mexican Churros",
    url: "https://images.unsplash.com/photo-1624300629298-e9de39c13be5?auto=format&fit=crop&w=800&q=80"
  },

  // Ambience & Cafe
  {
    category: "Ambience & Cafe",
    name: "Fine Dining Ambience",
    url: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=800&q=80"
  },
  {
    category: "Ambience & Cafe",
    name: "Modern Cafe Seating",
    url: "https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=800&q=80"
  },
  {
    category: "Ambience & Cafe",
    name: "Chef Barbecue Grill",
    url: "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=800&q=80"
  },
  {
    category: "Ambience & Cafe",
    name: "Cappuccino / Latte",
    url: "https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=800&q=80"
  }
];

export const PRESET_CATEGORIES = [
  "All",
  "North Indian",
  "South Indian",
  "Desserts & Bakery",
  "Ambience & Cafe"
];

/**
 * ToolkitImage
 * Universal visual editor component for every image across every site template:
 * - Change image via local file upload (FileReader data URL)
 * - Change image via image Web URL with live preview
 * - Change image via categorized curated restaurant presets
 * - Remove / Delete image button when inside a collection or grid
 * - Instant error fallback
 * - Clean zero-chrome rendering in previewMode
 */
export default function ToolkitImage({
  src,
  alt = "Image",
  label = "Photo",
  className = "",
  wrapperClassName = "",
  previewMode = false,
  onImageChange,
  onRemove,
  onDelete,
  fallbackSrc = "https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=800&q=75",
  presets = UNIVERSAL_FOOD_PRESETS,
  accentColor = "#bd3336", // Custom brand color or default
  allowRemove = true,
}) {
  const [modalOpen, setModalOpen] = useState(false);
  const [urlInput, setUrlInput] = useState(src || "");
  const [activeTab, setActiveTab] = useState("upload"); // 'upload' | 'url' | 'presets'
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [filterSearch, setFilterSearch] = useState("");
  const fileInputRef = useRef(null);

  useEffect(() => {
    setUrlInput(src || "");
  }, [src]);

  // Lock body scroll and handle Escape key while modal is open
  useEffect(() => {
    if (!modalOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        setModalOpen(false);
      }
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [modalOpen]);

  // Handle local file upload
  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      alert("Please upload a valid image file (PNG, JPG, WebP, SVG)");
      return;
    }
    const reader = new FileReader();
    reader.onload = (ev) => {
      if (ev.target?.result) {
        onImageChange?.(ev.target.result);
        setUrlInput(ev.target.result);
        setModalOpen(false);
      }
    };
    reader.readAsDataURL(file);
  };

  // Handle URL form submit
  const handleApplyUrl = (e) => {
    e.preventDefault();
    if (urlInput && urlInput.trim()) {
      onImageChange?.(urlInput.trim());
      setModalOpen(false);
    }
  };

  // Handle preset selection
  const handleSelectPreset = (presetUrl) => {
    setUrlInput(presetUrl);
    onImageChange?.(presetUrl);
    setModalOpen(false);
  };

  // Handle delete action
  const handleDeleteAction = (e) => {
    e?.stopPropagation();
    const removeFn = onRemove || onDelete;
    if (window.confirm?.(`Are you sure you want to remove this ${label.toLowerCase()}?`)) {
      if (removeFn) {
        removeFn();
      } else if (onImageChange) {
        onImageChange("");
      }
      setModalOpen(false);
    }
  };

  const hasDelete = allowRemove !== false && Boolean(onRemove || onDelete || onImageChange);

  // Filter presets by category and search
  const filteredPresets = presets.filter((p) => {
    const matchesCategory = selectedCategory === "All" || p.category === selectedCategory;
    const matchesSearch =
      !filterSearch.trim() ||
      p.name.toLowerCase().includes(filterSearch.toLowerCase()) ||
      (p.category && p.category.toLowerCase().includes(filterSearch.toLowerCase()));
    return matchesCategory && matchesSearch;
  });

  const renderModalDialog = () => (
    <div
      className="fixed inset-0 z-[999999] bg-black/60 backdrop-blur-md overflow-y-auto overflow-x-hidden p-3 sm:p-6 flex flex-col items-center justify-start cursor-default animate-in fade-in duration-200"
      onClick={(e) => {
        e.stopPropagation();
        setModalOpen(false);
      }}
    >
      <div
        className="relative w-full max-w-xl my-auto bg-white/95 backdrop-blur-2xl rounded-2xl sm:rounded-3xl p-5 sm:p-7 shadow-[0_25px_60px_-15px_rgba(0,0,0,0.35),0_0_0_1px_rgba(255,255,255,0.8)] border border-white/70 text-stone-800 font-sans max-h-[86vh] flex flex-col animate-in zoom-in-95 duration-200 shrink-0"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top frosted highlight edge */}
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white to-transparent pointer-events-none rounded-t-3xl" />

        {/* Header - Pinned at top */}
        <div className="shrink-0 flex items-center justify-between pb-3.5 border-b border-stone-200/70">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 shadow-inner flex items-center justify-center text-amber-600 shrink-0">
              <Camera className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-base sm:text-lg text-stone-900 leading-tight">
                Edit {label}
              </h3>
              <p className="text-xs text-stone-500 mt-0.5">
                Upload from your device, paste an image link, or choose from curated photos
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setModalOpen(false)}
            className="p-2 text-stone-400 hover:text-stone-900 hover:bg-stone-100/80 rounded-xl transition-all cursor-pointer"
            title="Close dialog (Esc)"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab navigation - Pinned under header */}
        <div className="shrink-0 flex items-center gap-1.5 p-1 bg-stone-100/80 backdrop-blur-sm rounded-xl mt-3.5 border border-stone-200/50">
          <button
            type="button"
            onClick={() => setActiveTab("upload")}
            className={`flex-1 py-1.5 px-3 text-xs font-bold rounded-lg transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
              activeTab === "upload"
                ? "bg-white text-stone-900 shadow-sm border border-black/5"
                : "text-stone-600 hover:text-stone-900 hover:bg-white/40"
            }`}
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Upload File</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("url")}
            className={`flex-1 py-1.5 px-3 text-xs font-bold rounded-lg transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
              activeTab === "url"
                ? "bg-white text-stone-900 shadow-sm border border-black/5"
                : "text-stone-600 hover:text-stone-900 hover:bg-white/40"
            }`}
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>Web Link</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("presets")}
            className={`flex-1 py-1.5 px-3 text-xs font-bold rounded-lg transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
              activeTab === "presets"
                ? "bg-white text-stone-900 shadow-sm border border-black/5"
                : "text-stone-600 hover:text-stone-900 hover:bg-white/40"
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-500" />
            <span>Curated Photos ({presets.length})</span>
          </button>
        </div>

        {/* Tab 1: Upload from Computer */}
        {activeTab === "upload" && (
          <div className="flex-1 min-h-0 overflow-y-auto py-3.5 pr-1 space-y-4">
            <div
              onClick={() => fileInputRef.current?.click()}
              className="w-full py-8 px-4 border-2 border-dashed border-stone-300/90 hover:border-stone-800 bg-white/50 hover:bg-white/90 backdrop-blur-sm rounded-2xl flex flex-col items-center justify-center gap-2.5 transition-all cursor-pointer group shadow-2xs hover:shadow-sm"
            >
              <div className="w-12 h-12 rounded-full bg-stone-100 group-hover:bg-stone-900 group-hover:text-white shadow-inner flex items-center justify-center text-stone-700 transition-all group-hover:scale-110">
                <Upload className="w-5 h-5" />
              </div>
              <div className="text-center">
                <span className="text-sm font-bold text-stone-900 block group-hover:text-stone-950">
                  Choose Image From Computer
                </span>
                <span className="text-xs text-stone-500 block mt-0.5">
                  PNG, JPG, WebP, SVG supported
                </span>
              </div>
            </div>

            {src && (
              <div className="space-y-1.5 pt-1">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase text-stone-500 tracking-wider">
                    Current Picture
                  </span>
                  <span className="text-[10px] text-stone-400">
                    Active in template
                  </span>
                </div>
                <div className="h-28 sm:h-32 w-full rounded-xl overflow-hidden bg-stone-100 border border-stone-200/90 shadow-inner flex items-center justify-center relative">
                  <img
                    src={src}
                    alt="Current"
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.currentTarget.src = fallbackSrc;
                    }}
                  />
                </div>
              </div>
            )}
          </div>
        )}

        {/* Tab 2: Web URL */}
        {activeTab === "url" && (
          <form onSubmit={handleApplyUrl} className="flex-1 min-h-0 overflow-y-auto py-3.5 pr-1 space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase text-stone-600 mb-1.5 tracking-wider">
                Direct Image URL
              </label>
              <input
                type="url"
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                placeholder="https://images.unsplash.com/..."
                className="w-full px-3.5 py-2.5 text-xs bg-white/80 border border-stone-300 rounded-xl focus:outline-none focus:border-stone-800 focus:ring-2 focus:ring-stone-800/10 transition-all"
              />
            </div>

            {urlInput && (
              <div className="space-y-1.5">
                <span className="text-[11px] font-bold uppercase text-stone-500 tracking-wider">
                  Live Preview
                </span>
                <div className="h-32 sm:h-36 w-full rounded-xl overflow-hidden bg-stone-100 border border-stone-200/90 shadow-inner">
                  <img
                    src={urlInput}
                    alt="Preview"
                    className="h-full w-full object-cover"
                    onError={(e) => {
                      e.currentTarget.src = fallbackSrc;
                    }}
                  />
                </div>
              </div>
            )}

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="px-4 py-2 text-xs font-semibold text-stone-600 hover:text-stone-900 rounded-xl hover:bg-stone-100/80 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 text-xs bg-stone-900 hover:bg-black text-white font-bold rounded-xl shadow-sm hover:shadow transition-all cursor-pointer active:scale-98"
              >
                Apply URL
              </button>
            </div>
          </form>
        )}

        {/* Tab 3: Curated Presets */}
        {activeTab === "presets" && (
          <div className="flex-1 min-h-0 overflow-y-auto py-3.5 pr-1 space-y-3">
            {/* Search & Categories */}
            <div className="flex flex-col sm:flex-row gap-2 items-center justify-between">
              <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto pb-1 scrollbar-none">
                {PRESET_CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-2.5 py-1 text-[11px] font-bold rounded-lg transition-all whitespace-nowrap cursor-pointer ${
                      selectedCategory === cat
                        ? "bg-stone-900 text-white shadow-xs"
                        : "bg-stone-100 text-stone-600 hover:bg-stone-200/80"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              <div className="relative w-full sm:w-44">
                <Search className="w-3.5 h-3.5 text-stone-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={filterSearch}
                  onChange={(e) => setFilterSearch(e.target.value)}
                  placeholder="Search photos..."
                  className="w-full pl-8 pr-3 py-1 text-xs bg-white/80 border border-stone-200 rounded-lg focus:outline-none focus:border-stone-800"
                />
              </div>
            </div>

            {/* Preset Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 max-h-56 sm:max-h-64 overflow-y-auto pr-1">
              {filteredPresets.map((preset, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleSelectPreset(preset.url)}
                  className={`group/preset p-2 rounded-xl border text-left transition-all cursor-pointer flex flex-col items-center bg-white/70 hover:bg-white ${
                    urlInput === preset.url
                      ? "border-stone-900 ring-2 ring-stone-900/20 shadow-xs"
                      : "border-stone-200/80 hover:border-stone-800 hover:shadow-sm"
                  }`}
                >
                  <div className="w-full h-20 sm:h-22 rounded-lg overflow-hidden mb-1.5 bg-stone-100">
                    <img
                      src={preset.url}
                      alt={preset.name}
                      className="w-full h-full object-cover group-hover/preset:scale-105 transition-transform duration-300"
                      onError={(e) => {
                        e.currentTarget.src = fallbackSrc;
                      }}
                    />
                  </div>
                  <span className="text-[11px] font-semibold text-stone-800 text-center line-clamp-1 w-full">
                    {preset.name}
                  </span>
                  <span className="text-[9px] text-stone-400 uppercase tracking-wider block">
                    {preset.category}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Footer with Remove Image button */}
        {hasDelete && (
          <div className="shrink-0 mt-3 pt-3 border-t border-stone-200/70 flex items-center justify-between">
            <button
              type="button"
              onClick={handleDeleteAction}
              className="px-3.5 py-1.5 text-xs text-red-600 hover:text-white hover:bg-red-600 border border-red-200 hover:border-red-600 rounded-xl font-semibold flex items-center gap-1.5 transition-all cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Remove Image</span>
            </button>
            <span className="text-[11px] text-stone-400 hidden sm:inline">
              Remove this photo from the element
            </span>
          </div>
        )}
      </div>
    </div>
  );

  // If in preview mode, render purely clean standard image
  if (previewMode) {
    if (!src && !fallbackSrc) return null;
    return (
      <img
        src={src || fallbackSrc}
        alt={alt}
        className={className}
        onError={(e) => {
          e.currentTarget.onerror = null;
          e.currentTarget.src = fallbackSrc;
        }}
      />
    );
  }

  // If image was removed in edit mode, display a friendly Add Photo card
  if (!src) {
    return (
      <div
        className={`relative group/toolkit-empty cursor-pointer min-h-[140px] rounded-2xl border-2 border-dashed border-stone-300 hover:border-stone-800 bg-stone-50/70 hover:bg-stone-100/90 transition-all flex flex-col items-center justify-center p-4 text-center ${wrapperClassName}`}
        onClick={(e) => {
          e.stopPropagation();
          setUrlInput("");
          setModalOpen(true);
        }}
      >
        <div className="w-10 h-10 rounded-full bg-white shadow-xs border border-stone-200 flex items-center justify-center text-stone-700 group-hover/toolkit-empty:scale-110 group-hover/toolkit-empty:bg-black group-hover/toolkit-empty:text-white transition-all mb-2">
          <Camera className="w-5 h-5 text-amber-500 group-hover/toolkit-empty:text-amber-300" />
        </div>
        <span className="font-bold text-xs text-stone-800">Add {label}</span>
        <span className="text-[10px] text-stone-400 mt-0.5">Click to upload or choose image</span>

        {/* Hidden File Input */}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={handleFileChange}
        />

        {modalOpen && typeof document !== "undefined" && createPortal(renderModalDialog(), document.body)}
      </div>
    );
  }

  return (
    <div
      className={`relative group/toolkit-img cursor-pointer w-full h-full ${wrapperClassName}`}
      onClick={(e) => {
        e.stopPropagation();
        setUrlInput(src || "");
        setModalOpen(true);
      }}
    >
      <img
        src={src || fallbackSrc}
        alt={alt}
        className={className}
        onError={(e) => {
          e.currentTarget.onerror = null;
          e.currentTarget.src = fallbackSrc;
        }}
      />

      {/* Floating Hover Controls (Change Image + Remove) */}
      <div className="absolute inset-0 bg-black/45 opacity-0 group-hover/toolkit-img:opacity-100 transition-opacity flex flex-col items-center justify-center gap-2 pointer-events-none z-20 p-2">
        <div className="flex flex-wrap items-center justify-center gap-2 pointer-events-auto">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setUrlInput(src || "");
              setModalOpen(true);
            }}
            className="px-3.5 py-1.5 bg-black/85 hover:bg-neutral-900 text-white text-xs font-bold rounded-full shadow-xl flex items-center gap-1.5 transition-all transform scale-95 group-hover/toolkit-img:scale-100 border border-white/20 cursor-pointer"
            style={{
              boxShadow: "0 4px 14px rgba(0,0,0,0.4)"
            }}
          >
            <Camera className="w-3.5 h-3.5 text-amber-400" />
            <span>Change Photo</span>
          </button>

          {hasDelete && (
            <button
              type="button"
              onClick={handleDeleteAction}
              className="px-3.5 py-1.5 bg-red-600 hover:bg-red-700 text-white text-xs font-bold rounded-full shadow-xl flex items-center gap-1.5 transition-all transform scale-95 group-hover/toolkit-img:scale-100 border border-white/20 cursor-pointer"
              title={`Remove ${label}`}
              style={{
                boxShadow: "0 4px 14px rgba(220,38,38,0.4)"
              }}
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Remove Image</span>
            </button>
          )}
        </div>

        <span className="text-[10px] text-white/90 bg-black/60 px-2.5 py-0.5 rounded-full font-medium tracking-wide backdrop-blur-sm shadow-xs">
          Click to Edit Photo
        </span>
      </div>

      {/* Hidden File Input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleFileChange}
      />

      {/* Portaled Modal Dialog */}
      {modalOpen && typeof document !== "undefined" && createPortal(renderModalDialog(), document.body)}
    </div>
  );
}

/**
 * AddPictureCard
 * Reusable "+ Add Photo / Add Dish" placeholder button for grids & card lists
 */
export function AddPictureCard({
  onAdd,
  label = "Add Item",
  className = "",
  previewMode = false
}) {
  if (previewMode) return null;

  return (
    <div
      onClick={onAdd}
      className={`min-w-0 w-full min-h-[220px] rounded-2xl border-2 border-dashed border-gray-300 hover:border-gray-900 bg-gray-50/60 hover:bg-gray-100/80 transition-all flex flex-col items-center justify-center p-6 text-center cursor-pointer group ${className}`}
    >
      <div className="w-12 h-12 rounded-full bg-white shadow-sm flex items-center justify-center text-gray-700 group-hover:bg-gray-900 group-hover:text-white transition-all mb-3 group-hover:scale-110">
        <Plus className="w-6 h-6" />
      </div>
      <span className="font-bold text-sm text-gray-900 block group-hover:underline">
        {label}
      </span>
      <span className="text-xs text-gray-400 mt-1 block">
        Add a new picture &amp; details
      </span>
    </div>
  );
}

// Aliases for compatibility
export { ToolkitImage as EditableImage, ToolkitImage as UniversalEditableImage };
