import React, { useState, useEffect, useRef } from "react";
import { apiGet, apiPost, getStoredAccessToken } from "@shared/utils/apiClient.js";

let memorySaffronModalData = {};
import { createPortal } from "react-dom";
import {
  Utensils,
  MapPin,
  Clock,
  Phone,
  Star,
  ChevronLeft,
  ChevronRight,
  ShoppingBag,
  ExternalLink,
  Plus,
  Minus,
  CheckCircle2,
  Menu as MenuIcon,
  X,
  Instagram,
  Facebook,
  Award,
  Sparkles,
  Heart,
  Share2,
  Calendar,
  Send,
  Check,
  Camera,
  Image as ImageIcon,
  Upload,
  Trash2
} from "lucide-react";
import ToolkitImage, { AddPictureCard } from "./ToolkitImage.jsx";
import {
  addToCart,
  updateCartQty,
  getCartItems,
  subscribeCart
} from "../utils/cartStore.js";
import ToolkitText from "./ToolkitText.jsx";

/* ─────────────────────────────────────────────────────────────────────────────
   SAFFRON RESTAURANT BRAND CONSTANTS & OFFICIAL ASSETS
   From https://saffronrestaurant.co.in/
───────────────────────────────────────────────────────────────────────────── */
export const SAFFRON_COLORS = {
  red: "#bd3336",
  redDark: "#9e2528",
  redLight: "#d84346",
  orange: "#ea5c00",
  gray: "#585858",
  lightGray: "#f4f4f4",
  bgGray: "#e8e8e8",
  borderGray: "#707070",
  gold: "#d6b036",
  dark: "#121212",
  textMuted: "#666666"
};

export const SAFFRON_ASSETS = {
  logoWhite: "",
  logoRed: "",
  sankalpLogo: "",
  favicon: "https://saffronrestaurant.co.in/wp-content/uploads/2022/01/cropped-Group-70-192x192.png",
  heroBanner: "https://saffronrestaurant.co.in/wp-content/uploads/2023/06/Saffron-website-banner.jpg",
  introBg: "https://saffronrestaurant.co.in/wp-content/uploads/2021/11/intro-bg.jpg",
  drKailash: "/saffron-chairman.webp",
  delicacyImg: "https://saffronrestaurant.co.in/wp-content/uploads/2022/01/Image-4.jpg",
  discoverBg: "https://saffronrestaurant.co.in/wp-content/uploads/2021/11/slider-bg.jpg",
  tripAdvisor: "https://saffronrestaurant.co.in/wp-content/uploads/2021/11/trip-advisor-logo.png",
  upcomingOutlets: "https://saffronrestaurant.co.in/wp-content/uploads/2022/07/New-Saffron-Restaurant-Upcoming-Outlets-in-Gujarat.jpg",
  favPaneer: "https://saffronrestaurant.co.in/wp-content/uploads/2021/12/WhatsApp-Image-2021-12-06-at-18.05.11.jpeg",
  favAloo: "https://saffronrestaurant.co.in/wp-content/uploads/2021/12/WhatsApp-Image-2021-12-06-at-18.06.08.jpeg",
  favHaraBhara: "https://saffronrestaurant.co.in/wp-content/uploads/2021/12/Saffron_Native_IMG_2599-scaled.jpg",
  favMalaiKofta: "https://saffronrestaurant.co.in/wp-content/uploads/2021/12/Saffron_Native_IMG_2567-scaled.jpg",
  franchiseMask: "https://saffronrestaurant.co.in/wp-content/uploads/2021/11/Mask-Group-61.jpg",
  galleryBg: "https://saffronrestaurant.co.in/wp-content/uploads/2021/11/gallery.jpg",
  galleryAlooKofta: "https://saffronrestaurant.co.in/wp-content/uploads/2021/11/Screenshot-2021-11-17-at-12.16.14-PM.jpg",
  galleryAward: "https://saffronrestaurant.co.in/wp-content/uploads/2021/11/Screenshot-2021-11-17-at-12.17.27-PM.jpg",
  galleryKhulcha: "https://saffronrestaurant.co.in/wp-content/uploads/2021/11/Mask-Group-17.jpg",
  authorAvatar: "https://saffronrestaurant.co.in/wp-content/uploads/2021/11/Group-2464.png",
  quoteIcon: "https://saffronrestaurant.co.in/wp-content/uploads/2021/11/Path-5853.png"
};

export const SAFFRON_NAV_LINKS = [
  { id: "saffron-about", label: "About Us" },
  { id: "saffron-locations", label: "Locations" },
  { id: "saffron-1980", label: "1980" },
  { id: "saffron-menu", label: "Our Menu" },
  { id: "saffron-blog", label: "Blog" },
  { id: "saffron-gallery", label: "Gallery" },
  { id: "saffron-contact", label: "Contact" }
];

/* ─────────────────────────────────────────────────────────────────────────────
   REUSABLE EDITABLE IMAGE COMPONENT FOR SAFFRON RESTAURANT
   Allows uploading from disk, changing URL, or selecting from curated food presets.
───────────────────────────────────────────────────────────────────────────── */
export const SAFFRON_FOOD_PRESETS = [
  {
    name: "Paneer Barbecue",
    url: "https://saffronrestaurant.co.in/wp-content/uploads/2021/12/WhatsApp-Image-2021-12-06-at-18.05.11.jpeg"
  },
  {
    name: "Aloo Curry",
    url: "https://saffronrestaurant.co.in/wp-content/uploads/2021/12/WhatsApp-Image-2021-12-06-at-18.06.08.jpeg"
  },
  {
    name: "Hara Bhara Kabab",
    url: "https://saffronrestaurant.co.in/wp-content/uploads/2021/12/Saffron_Native_IMG_2599-scaled.jpg"
  },
  {
    name: "Malai Kofta",
    url: "https://saffronrestaurant.co.in/wp-content/uploads/2021/12/Saffron_Native_IMG_2567-scaled.jpg"
  },
  {
    name: "Dal Makhani",
    url: "https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=600&q=75"
  },
  {
    name: "Paneer Butter Masala",
    url: "https://images.unsplash.com/photo-1631452180519-c014fe946bc7?auto=format&fit=crop&w=600&q=75"
  },
  {
    name: "Veg Dum Biryani",
    url: "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=600&q=75"
  },
  {
    name: "Butter Naan",
    url: "https://images.unsplash.com/photo-1565557623262-b51c2513a641?auto=format&fit=crop&w=600&q=75"
  }
];

export function SaffronEditableImage({
  src,
  alt = "Food Dish",
  className = "",
  wrapperClassName = "",
  previewMode = false,
  onImageChange,
  onRemove,
  onDelete,
  label = "Dish Image",
  fallbackSrc = "https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=600&q=75",
  presets = SAFFRON_FOOD_PRESETS
}) {
  return (
    <ToolkitImage
      src={src}
      alt={alt}
      className={className}
      wrapperClassName={wrapperClassName}
      previewMode={previewMode}
      onImageChange={onImageChange}
      onRemove={onRemove}
      onDelete={onDelete}
      label={label}
      fallbackSrc={fallbackSrc}
      presets={presets || SAFFRON_FOOD_PRESETS}
      accentColor="#bd3336"
    />
  );
}

function _legacySaffronEditableImage({
  src,
  alt = "Food Dish",
  className = "",
  wrapperClassName = "",
  previewMode = false,
  onImageChange,
  onRemove,
  onDelete,
  label = "Dish Image",
  fallbackSrc = "https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=600&q=75",
  presets = SAFFRON_FOOD_PRESETS
}) {
  const [modalOpen, setModalOpen] = useState(false);
  const [urlInput, setUrlInput] = useState(src || "");
  const [activeTab, setActiveTab] = useState("upload");
  const fileInputRef = useRef(null);

  useEffect(() => {
    setUrlInput(src || "");
  }, [src]);

  const handleDeleteAction = (e) => {
    e?.stopPropagation();
    const removeFn = onRemove || onDelete;
    if (removeFn) {
      if (window.confirm?.(`Are you sure you want to remove this ${label.toLowerCase()}?`)) {
        removeFn();
        setModalOpen(false);
      }
    }
  };

  const hasDelete = Boolean(onRemove || onDelete);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      alert("Please upload a valid image file (PNG, JPG, WebP)");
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

  const handleApplyUrl = (e) => {
    e.preventDefault();
    if (urlInput && urlInput.trim()) {
      onImageChange?.(urlInput.trim());
      setModalOpen(false);
    }
  };

  const handleSelectPreset = (presetUrl) => {
    setUrlInput(presetUrl);
    onImageChange?.(presetUrl);
    setModalOpen(false);
  };

  if (previewMode) {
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

  return (
    <div
      className={`relative group/saffimg cursor-pointer ${wrapperClassName}`}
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

      {/* Floating Hover Badge / Button to Edit Image */}
      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover/saffimg:opacity-100 transition-opacity flex flex-col items-center justify-center gap-2 pointer-events-none z-10 p-2">
        <div className="flex items-center gap-1.5 pointer-events-auto">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setUrlInput(src || "");
              setModalOpen(true);
            }}
            className="px-3.5 py-1.5 bg-[#bd3336] hover:bg-black text-white text-xs font-semibold rounded-full shadow-lg flex items-center gap-1.5 transition-all transform scale-95 group-hover/saffimg:scale-100 cursor-pointer"
          >
            <Camera className="w-3.5 h-3.5" />
            <span>Change Photo</span>
          </button>

          {hasDelete && (
            <button
              type="button"
              onClick={handleDeleteAction}
              className="p-1.5 bg-red-600 hover:bg-red-700 text-white rounded-full shadow-lg transition-all transform scale-95 group-hover/saffimg:scale-100 cursor-pointer"
              title={`Remove ${label}`}
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
        <span className="text-[10px] text-white/90 bg-black/50 px-2 py-0.5 rounded-full font-medium tracking-wide">
          Click to Edit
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

      {/* Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-fadeIn cursor-default"
          onClick={(e) => {
            e.stopPropagation();
            setModalOpen(false);
          }}
        >
          <div
            className="relative w-full max-w-lg bg-white rounded-2xl p-6 sm:p-7 shadow-2xl text-stone-800 font-['Asap'] border border-gray-100 max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-4 border-b border-gray-100">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#bd3336]/10 flex items-center justify-center text-[#bd3336]">
                  <Camera className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-base text-gray-900 leading-tight">
                    Edit {label}
                  </h3>
                  <p className="text-xs text-gray-500">
                    Replace this food image with your own photo or a web URL
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1.5 text-gray-400 hover:text-black hover:bg-gray-100 rounded-lg transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Tab navigation */}
            <div className="flex items-center gap-2 pt-4 pb-2 border-b border-gray-100">
              <button
                type="button"
                onClick={() => setActiveTab("upload")}
                className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                  activeTab === "upload"
                    ? "bg-[#bd3336] text-white shadow-sm"
                    : "text-gray-600 hover:bg-gray-100"
                }`}
              >
                Upload File
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("url")}
                className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                  activeTab === "url"
                    ? "bg-[#bd3336] text-white shadow-sm"
                    : "text-gray-600 hover:bg-gray-100"
                }`}
              >
                Image URL
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("presets")}
                className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                  activeTab === "presets"
                    ? "bg-[#bd3336] text-white shadow-sm"
                    : "text-gray-600 hover:bg-gray-100"
                }`}
              >
                Food Presets
              </button>
            </div>

            {/* Tab 1: Upload from Computer */}
            {activeTab === "upload" && (
              <div className="py-4 space-y-4">
                <div
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full py-8 px-4 border-2 border-dashed border-[#bd3336]/40 hover:border-[#bd3336] bg-[#bd3336]/5 hover:bg-[#bd3336]/10 rounded-2xl flex flex-col items-center justify-center gap-2.5 transition-all cursor-pointer group"
                >
                  <div className="w-12 h-12 rounded-full bg-white shadow-sm flex items-center justify-center text-[#bd3336] group-hover:scale-110 transition-transform">
                    <Upload className="w-6 h-6" />
                  </div>
                  <div className="text-center">
                    <span className="text-sm font-bold text-gray-900 block">
                      Choose Local Image File
                    </span>
                    <span className="text-xs text-gray-500">
                      PNG, JPG, WebP supported (converts instantly)
                    </span>
                  </div>
                </div>

                {src && (
                  <div className="space-y-1.5">
                    <span className="text-[11px] font-bold uppercase text-gray-500 tracking-wider">
                      Current Image Preview
                    </span>
                    <div className="h-32 w-full rounded-xl overflow-hidden bg-gray-100 border border-gray-200">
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
              <form onSubmit={handleApplyUrl} className="py-4 space-y-4">
                <div>
                  <label className="block text-xs font-bold uppercase text-gray-600 mb-1.5">
                    Image Web URL
                  </label>
                  <input
                    type="url"
                    value={urlInput}
                    onChange={(e) => setUrlInput(e.target.value)}
                    placeholder="https://..."
                    className="w-full px-3.5 py-2.5 text-xs border border-gray-300 rounded-xl focus:outline-none focus:border-[#bd3336] focus:ring-1 focus:ring-[#bd3336]"
                  />
                </div>

                {urlInput && (
                  <div className="space-y-1.5">
                    <span className="text-[11px] font-bold uppercase text-gray-500 tracking-wider">
                      Live Preview
                    </span>
                    <div className="h-36 w-full rounded-xl overflow-hidden bg-gray-100 border border-gray-200">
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
                    className="px-4 py-2 text-xs font-semibold text-gray-600 hover:text-black cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 text-xs bg-[#bd3336] hover:bg-black text-white font-bold rounded-xl shadow transition-all cursor-pointer"
                  >
                    Apply URL
                  </button>
                </div>
              </form>
            )}

            {/* Tab 3: Curated Food Presets */}
            {activeTab === "presets" && (
              <div className="py-4 space-y-3">
                <span className="text-xs text-gray-500 block">
                  Click any dish below to instantly apply it to this card:
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 max-h-64 overflow-y-auto pr-1">
                  {presets.map((preset, pIdx) => (
                    <button
                      key={pIdx}
                      type="button"
                      onClick={() => handleSelectPreset(preset.url)}
                      className={`group/preset p-2 rounded-xl border text-left transition-all cursor-pointer flex flex-col items-center ${
                        urlInput === preset.url
                          ? "border-[#bd3336] bg-[#bd3336]/5 ring-1 ring-[#bd3336]"
                          : "border-gray-200 hover:border-[#bd3336] hover:shadow-sm"
                      }`}
                    >
                      <div className="w-full h-20 rounded-lg overflow-hidden mb-1.5 bg-gray-100">
                        <img
                          src={preset.url}
                          alt={preset.name}
                          className="w-full h-full object-cover group-hover/preset:scale-105 transition-transform duration-300"
                          onError={(e) => {
                            e.currentTarget.src = fallbackSrc;
                          }}
                        />
                      </div>
                      <span className="text-[11px] font-semibold text-gray-800 text-center line-clamp-1">
                        {preset.name}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────────────────────
   FRANCHISE MODAL
   Fully editable in CMS mode (title, description, buttons, logo), no external redirects.
───────────────────────────────────────────────────────────────────────────── */
export function SaffronFranchiseModal({
  isOpen,
  onClose,
  block = {},
  onUpdate,
  previewMode = false,
  data = {},
  onUpdateData
}) {
  const [selectedId, setSelectedId] = useState(null);
  const [submitted, setSubmitted] = useState(false);

  if (!isOpen) return null;

  const getField = (key, fallback) => {
    if (block && block[key] !== undefined && block[key] !== "") return block[key];
    if (data && data[key] !== undefined && data[key] !== "") return data[key];
    if (memorySaffronModalData && memorySaffronModalData[key] !== undefined && memorySaffronModalData[key] !== "") {
      return memorySaffronModalData[key];
    }
    return fallback;
  };

  const defaultDesc =
    "For the application for a franchise you will be redirected to our group website sankalp-group.org. Here you will be able to understand our application process in detail and read our FAQs pertaining to franchise of restaurants under the Sankalp Group.";

  const title = getField("modalTitle", "Apply for Franchise");
  const desc = getField("modalDesc", defaultDesc);
  const confirmBtnText = getField("modalBtnConfirm", "Yes, Take me to sankalp-group.org");
  const cancelBtnText = getField("modalBtnCancel", "No, I will go back to Saffron Restaurant");
  const rawModalLogo = getField("modalLogo", "");
  const logo =
    typeof rawModalLogo === "string" &&
    !rawModalLogo.includes("saffron-red") &&
    !rawModalLogo.includes("saffron-white") &&
    !rawModalLogo.includes("sankalp-group.org")
      ? rawModalLogo
      : "";

  const updateModalField = (key, val) => {
    onUpdate?.({ ...(block || {}), [key]: val });
    onUpdateData?.(key, val);
    memorySaffronModalData = { ...memorySaffronModalData, [key]: val };
    if (getStoredAccessToken()) {
      apiPost("/api/sync/changes", {
        changes: [{ op: "set", key: "saffron_franchise_modal_data", value: JSON.stringify(memorySaffronModalData) }],
      }).catch(() => {});
    }
  };

  const modalEl = (
    <div
      className="fixed inset-0 z-[999999] flex flex-col items-center justify-start p-3 sm:p-6 bg-black/60 backdrop-blur-md animate-fadeIn overflow-y-auto overflow-x-hidden cursor-default"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        className="relative w-full max-w-2xl my-auto bg-white/95 backdrop-blur-2xl rounded-2xl sm:rounded-3xl shadow-[0_25px_60px_-15px_rgba(0,0,0,0.35),0_0_0_1px_rgba(255,255,255,0.8)] border border-white/70 p-6 sm:p-10 text-center font-['Asap'] max-h-[86vh] flex flex-col overflow-y-auto animate-in zoom-in-95 duration-200 shrink-0"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 p-2 text-gray-400 hover:text-black hover:bg-gray-100 rounded-full transition-colors cursor-pointer z-10"
          title="Close modal"
        >
          <X className="w-6 h-6" />
        </button>

        {/* Editable Logo */}
        {logo ? (
          <div className="mb-6 flex justify-center">
            <SaffronEditableImage
              src={logo}
              alt="Brand Logo"
              label="Franchise Modal Logo"
              className="h-16 w-auto object-contain mx-auto"
              wrapperClassName="inline-block"
              previewMode={previewMode}
              onImageChange={(newLogo) => updateModalField("modalLogo", newLogo)}
            />
          </div>
        ) : !previewMode ? (
          <div className="mb-6 flex justify-center">
            <label className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-semibold rounded-lg border border-gray-300 cursor-pointer transition">
              <Upload className="w-3.5 h-3.5 text-[#bd3336]" />
              <span>+ Add Modal Logo</span>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  const r = new FileReader();
                  r.onload = () => updateModalField("modalLogo", r.result);
                  r.readAsDataURL(file);
                }}
              />
            </label>
          </div>
        ) : null}

        {/* Editable Title */}
        <ToolkitText
          id="saff-modal-title"
          label="Modal Title"
          value={title}
          onChange={(v) => updateModalField("modalTitle", v)}
          isSelected={!previewMode && selectedId === "saff-modal-title"}
          onSelect={setSelectedId}
          previewMode={previewMode}
          singleLine
          tag="h3"
          className="text-2xl sm:text-3xl font-bold text-[#bd3336] mb-4 font-['Montserrat'] block"
        />

        {/* Editable Description (No <a> redirect link!) */}
        <ToolkitText
          id="saff-modal-desc"
          label="Modal Description"
          value={desc}
          onChange={(v) => updateModalField("modalDesc", v)}
          isSelected={!previewMode && selectedId === "saff-modal-desc"}
          onSelect={setSelectedId}
          previewMode={previewMode}
          singleLine={false}
          tag="p"
          className="text-[#585858] text-base sm:text-lg leading-relaxed mb-6 block"
        />

        {submitted ? (
          <div className="py-4 px-6 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 font-semibold text-sm flex items-center justify-center gap-2 animate-fadeIn">
            <CheckCircle2 className="w-5 h-5 text-emerald-600" />
            <span>Thank you! Your franchise inquiry has been received.</span>
          </div>
        ) : (
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mt-6">
            {/* Confirm Button - Link removed, fully editable */}
            <button
              type="button"
              onClick={() => {
                if (previewMode) {
                  setSubmitted(true);
                  setTimeout(() => {
                    setSubmitted(false);
                    onClose();
                  }, 1800);
                }
              }}
              className="w-full sm:w-auto px-6 py-3 bg-[#45a849] hover:bg-[#388e3c] text-white font-['Montserrat'] font-semibold rounded-lg shadow-md hover:shadow-lg transition-all cursor-pointer"
            >
              <ToolkitText
                id="saff-modal-confirm-btn"
                label="Confirm Button Text"
                value={confirmBtnText}
                onChange={(v) => updateModalField("modalBtnConfirm", v)}
                isSelected={!previewMode && selectedId === "saff-modal-confirm-btn"}
                onSelect={setSelectedId}
                previewMode={previewMode}
                singleLine
                tag="span"
                className="inline-block"
              />
            </button>

            {/* Cancel Button - Fully editable */}
            <button
              type="button"
              onClick={() => {
                if (previewMode) {
                  onClose();
                }
              }}
              className="w-full sm:w-auto px-6 py-3 bg-gray-200 hover:bg-gray-300 text-gray-800 font-['Montserrat'] font-semibold rounded-lg transition-all cursor-pointer"
            >
              <ToolkitText
                id="saff-modal-cancel-btn"
                label="Cancel Button Text"
                value={cancelBtnText}
                onChange={(v) => updateModalField("modalBtnCancel", v)}
                isSelected={!previewMode && selectedId === "saff-modal-cancel-btn"}
                onSelect={setSelectedId}
                previewMode={previewMode}
                singleLine
                tag="span"
                className="inline-block"
              />
            </button>
          </div>
        )}

        {!previewMode && (
          <div className="mt-6 pt-3 border-t border-gray-100 text-[11px] text-gray-400">
            Tip: All text &amp; logo are editable in CMS mode. Close with ✕ when done.
          </div>
        )}
      </div>
    </div>
  );

  return typeof document !== "undefined" ? createPortal(modalEl, document.body) : modalEl;
}

/* ─────────────────────────────────────────────────────────────────────────────
   IMAGE LIGHTBOX MODAL
───────────────────────────────────────────────────────────────────────────── */
export function SaffronLightboxModal({ isOpen, image, title, onClose }) {
  if (!isOpen || !image) return null;

  const modalEl = (
    <div
      className="fixed inset-0 z-[999999] flex flex-col items-center justify-start p-4 bg-black/85 backdrop-blur-md animate-fadeIn cursor-pointer overflow-y-auto overflow-x-hidden"
      onClick={onClose}
    >
      <div
        className="relative max-w-4xl max-h-[86vh] my-auto bg-stone-900/95 backdrop-blur-2xl border border-white/20 rounded-2xl sm:rounded-3xl overflow-hidden shadow-2xl p-3 cursor-default animate-in zoom-in-95 duration-200 shrink-0"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 z-10 p-2.5 bg-black/60 hover:bg-[#bd3336] text-white rounded-full transition-all cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>
        <img
          src={image}
          alt={title || "Gallery View"}
          className="w-full h-auto max-h-[75vh] object-contain rounded-xl"
        />
        {title && (
          <div className="p-4 text-center text-white font-['Asap'] font-semibold text-lg">
            {title}
          </div>
        )}
      </div>
    </div>
  );

  return typeof document !== "undefined" ? createPortal(modalEl, document.body) : modalEl;
}

/* ─────────────────────────────────────────────────────────────────────────────
   0. SAFFRON SITE HEADER
   Sticky within canvas container, responsive, zero horizontal overflow
───────────────────────────────────────────────────────────────────────────── */
export function SaffronSiteHeader({
  siteName = "Saffron Restaurant",
  pages = [],
  currentPageId,
  onSelectPage,
  cartCount = 0,
  onOpenCart,
  previewMode = false,
  headerData = {},
  onUpdateHeader,
  onOpenFranchise,
  logo,
  onUpdateLogo
}) {
  const [selectedId, setSelectedId] = useState(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [franchiseModalOpen, setFranchiseModalOpen] = useState(false);

  const rawLogo = headerData?.logo ?? logo ?? "";
  const currentLogo =
    typeof rawLogo === "string" &&
    !rawLogo.includes("saffron-red") &&
    !rawLogo.includes("saffron-white") &&
    !rawLogo.includes("sankalp-group.org")
      ? rawLogo
      : "";

  const updateHeaderField = (field, val) => {
    onUpdateHeader?.({ ...(headerData || {}), [field]: val });
  };

  const handleSetLogo = (newLogoUrl) => {
    updateHeaderField("logo", newLogoUrl);
    onUpdateLogo?.(newLogoUrl);
    if (getStoredAccessToken()) {
      apiPost("/api/sync/changes", {
        changes: [{ op: "set", key: "saffron_custom_logo", value: newLogoUrl || "" }],
      }).catch(() => {});
    }
  };

  const handleLogoFileUpload = (e) => {
    const file = e.target?.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (reader.result) {
        handleSetLogo(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveLogo = (e) => {
    e?.stopPropagation?.();
    updateHeaderField("logo", "");
    onUpdateLogo?.("");
    if (getStoredAccessToken()) {
      apiPost("/api/sync/changes", {
        changes: [{ op: "remove", key: "saffron_custom_logo" }],
      }).catch(() => {});
    }
  };

  const openFranchise = () => {
    if (onOpenFranchise) {
      onOpenFranchise();
    } else {
      setFranchiseModalOpen(true);
    }
  };

  const scrollToSection = (id) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <>
      <header
        id="saffron-site-header"
        data-custom-color="true"
        data-no-white-override="true"
        className="sticky top-0 z-30 w-full max-w-full overflow-x-hidden bg-white/95 backdrop-blur-md text-[#585858] border-b border-gray-100 shadow-sm py-3 transition-all"
      >
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 flex items-center justify-between gap-4">
          {/* Brand Logo & Title */}
          <div className="shrink-0 flex items-center gap-3">
            {currentLogo ? (
              <div className="relative group inline-flex items-center">
                <a
                  href="#saffron-hero"
                  onClick={(e) => {
                    e.preventDefault();
                    scrollToSection("saffron-hero");
                  }}
                  className="inline-flex items-center transition-transform hover:scale-105"
                >
                  <img
                    src={currentLogo}
                    alt={siteName}
                    className="h-10 sm:h-12 w-auto max-w-[200px] object-contain transition-all"
                  />
                </a>
                {!previewMode && (
                  <div className="hidden group-hover:flex items-center gap-2 ml-2 bg-white/95 px-2.5 py-1 rounded-lg border border-gray-200 shadow-md text-xs backdrop-blur-sm">
                    <label className="text-[#bd3336] hover:text-[#9e2528] cursor-pointer flex items-center gap-1 font-semibold">
                      <Upload className="w-3.5 h-3.5" />
                      <span>Change</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={handleLogoFileUpload}
                      />
                    </label>
                    <span className="text-gray-300">|</span>
                    <button
                      type="button"
                      onClick={handleRemoveLogo}
                      className="text-gray-500 hover:text-red-500 flex items-center gap-0.5 cursor-pointer font-medium"
                      title="Remove custom logo"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Remove</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <a
                  href="#saffron-hero"
                  onClick={(e) => {
                    e.preventDefault();
                    scrollToSection("saffron-hero");
                  }}
                  className="font-['Montserrat'] font-extrabold text-xl sm:text-2xl tracking-wide text-[#bd3336] hover:text-[#9e2528] transition-colors"
                >
                  {siteName || "Saffron"}
                </a>
                {!previewMode && (
                  <div className="flex items-center gap-1.5">
                    <label
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#bd3336]/10 hover:bg-[#bd3336]/20 text-[#bd3336] hover:text-[#9e2528] text-xs font-semibold rounded-lg border border-[#bd3336]/30 cursor-pointer transition-all shadow-sm hover:shadow"
                      title="Upload your logo image"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      <span>+ Add Your Logo</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={handleLogoFileUpload}
                      />
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        const url = window.prompt("Enter logo image URL:");
                        if (url && url.trim()) {
                          handleSetLogo(url.trim());
                        }
                      }}
                      className="p-1.5 bg-gray-100 hover:bg-gray-200 text-gray-600 hover:text-black rounded-lg border border-gray-300 text-xs transition"
                      title="Paste image URL"
                    >
                      <ImageIcon className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Optional Editable Brand Title if desired in CMS */}
            {headerData?.brandTitle && (
              <ToolkitText
                id="saff-header-title"
                label="Brand Title"
                value={headerData.brandTitle}
                onChange={(v) => updateHeaderField("brandTitle", v)}
                isSelected={!previewMode && selectedId === "saff-header-title"}
                onSelect={setSelectedId}
                previewMode={previewMode}
                singleLine
                tag="span"
                className="hidden md:inline font-['Montserrat'] font-bold text-lg text-[#bd3336] tracking-wide"
              />
            )}
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-4 xl:gap-6 min-w-0 overflow-x-auto no-scrollbar py-1">
            {pages && pages.length > 0 ? (
              pages.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => onSelectPage?.(p.id)}
                  className={`text-[14px] uppercase tracking-[1px] font-['Montserrat'] font-semibold transition-colors cursor-pointer shrink-0 whitespace-nowrap ${
                    currentPageId === p.id
                      ? "text-[#bd3336] font-bold border-b-2 border-[#bd3336]"
                      : "text-[#585858] hover:text-[#bd3336]"
                  }`}
                >
                  {p.name}
                </button>
              ))
            ) : (
              SAFFRON_NAV_LINKS.map((link) => (
                <button
                  key={link.id}
                  type="button"
                  onClick={() => scrollToSection(link.id)}
                  className="text-[14px] uppercase tracking-[1px] font-['Montserrat'] font-semibold text-[#585858] hover:text-[#bd3336] transition-colors cursor-pointer"
                >
                  {link.label}
                </button>
              ))
            )}

            {/* Franchise CTA Button */}
            <div className="shrink-0">
              <ToolkitText
                id="saff-head-franchise-btn"
                label="Franchise Button"
                value={headerData?.franchiseBtnText || "Franchise"}
                onChange={(v) => updateHeaderField("franchiseBtnText", v)}
                isSelected={!previewMode && selectedId === "saff-head-franchise-btn"}
                onSelect={setSelectedId}
                previewMode={previewMode}
                singleLine
                tag="button"
                className="px-5 py-2 rounded-lg bg-[#bd3336] hover:bg-black text-white font-['Montserrat'] text-[14px] uppercase font-bold tracking-[1px] shadow-sm hover:shadow-md transition-all cursor-pointer"
                style={{ cursor: "pointer" }}
              />
            </div>

            {/* Cart Trigger */}
            <button
              type="button"
              onClick={() => {
                if (onOpenCart) onOpenCart();
                else window.dispatchEvent(new CustomEvent("open_site_cart_drawer"));
              }}
              title="Cart"
              className="relative p-2.5 rounded-full bg-gray-100 hover:bg-[#bd3336] hover:text-white text-[#585858] transition-all cursor-pointer shrink-0"
            >
              <ShoppingBag className="w-4 h-4 pointer-events-none" />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-[#bd3336] text-white font-bold text-[10px] flex items-center justify-center shadow">
                  {cartCount}
                </span>
              )}
            </button>
          </nav>

          {/* Mobile Right Controls */}
          <div className="flex items-center gap-2 lg:hidden">
            <button
              type="button"
              onClick={() => {
                if (onOpenCart) onOpenCart();
                else window.dispatchEvent(new CustomEvent("open_site_cart_drawer"));
              }}
              title="Cart"
              className="relative p-2 rounded-full bg-gray-100 text-gray-800"
            >
              <ShoppingBag className="w-5 h-5" />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#bd3336] text-white font-bold text-[9px] flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Toggle navigation menu"
              className="p-2 rounded-lg text-gray-800 hover:text-[#bd3336] transition-colors"
            >
              <MenuIcon className="w-7 h-7" />
            </button>
          </div>
        </div>

        {/* Mobile Slide-in Drawer */}
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-sm animate-fadeIn">
            <div className="w-full max-w-xs sm:max-w-sm bg-white h-full shadow-2xl p-6 flex flex-col justify-between overflow-y-auto">
              <div>
                <div className="flex items-center justify-between pb-6 border-b border-gray-100">
                  {currentLogo ? (
                    <img
                      src={currentLogo}
                      alt={siteName}
                      className="h-10 w-auto object-contain"
                    />
                  ) : (
                    <div className="flex flex-col">
                      <span className="font-['Montserrat'] font-extrabold text-xl text-[#bd3336]">
                        {siteName || "Saffron"}
                      </span>
                      {!previewMode && (
                        <label className="mt-1 text-[11px] text-[#bd3336] hover:underline cursor-pointer flex items-center gap-1 font-semibold">
                          <Upload className="w-3 h-3" /> + Add Your Logo
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={handleLogoFileUpload}
                          />
                        </label>
                      )}
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={() => setMobileMenuOpen(false)}
                    className="p-2 text-gray-500 hover:text-black rounded-lg cursor-pointer"
                  >
                    <X className="w-6 h-6" />
                  </button>
                </div>

                <div className="py-6 flex flex-col space-y-4">
                  {SAFFRON_NAV_LINKS.map((link) => (
                    <button
                      key={link.id}
                      type="button"
                      onClick={() => {
                        setMobileMenuOpen(false);
                        scrollToSection(link.id);
                      }}
                      className="text-left text-lg font-['Montserrat'] font-semibold text-gray-800 hover:text-[#bd3336] transition-colors py-2 border-b border-gray-50 cursor-pointer"
                    >
                      {link.label}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      openFranchise();
                    }}
                    className="w-full mt-4 py-3 bg-[#bd3336] text-white font-['Montserrat'] font-bold uppercase rounded-lg text-center shadow-md hover:bg-black transition-all cursor-pointer"
                  >
                    {headerData?.franchiseBtnText || "Franchise"}
                  </button>
                </div>
              </div>

              <div className="pt-6 border-t border-gray-100 text-xs text-gray-500 font-['Asap'] text-center">
                Authentic Vegetarian Barbecue &amp; South Indian Cuisine
              </div>
            </div>
          </div>
        )}
      </header>

      <SaffronFranchiseModal
        isOpen={franchiseModalOpen}
        onClose={() => setFranchiseModalOpen(false)}
        previewMode={previewMode}
        data={headerData}
        onUpdateData={(f, v) => updateHeaderField(f, v)}
      />
    </>
  );
}

/* ─────────────────────────────────────────────────────────────────────────────
   1. SAFFRON HERO SLIDER BLOCK
───────────────────────────────────────────────────────────────────────────── */
export function SaffronHeroBlock({ block = {}, onUpdate, previewMode = false }) {
  const [selectedId, setSelectedId] = useState(null);
  const [currentSlide, setCurrentSlide] = useState(0);

  const updateField = (key, val) => {
    onUpdate?.({ ...(block || {}), [key]: val });
  };

  const slides = [
    {
      image: block.bannerImage || SAFFRON_ASSETS.heroBanner,
      caption: block.caption || ""
    }
  ];

  return (
    <section
      id="saffron-hero"
      data-custom-color="true"
      data-no-white-override="true"
      className="relative w-full max-w-full h-[55vh] sm:h-[70vh] lg:h-[82vh] min-h-[420px] max-h-[760px] overflow-hidden bg-black"
    >
      {slides.map((s, idx) => (
        <div
          key={idx}
          className={`absolute inset-0 transition-opacity duration-1000 ${
            idx === currentSlide ? "opacity-100 z-10" : "opacity-0 z-0 pointer-events-none"
          }`}
        >
          <SaffronEditableImage
            src={s.image}
            alt="Saffron Restaurant Banner"
            label="Hero Banner Image"
            className="w-full h-full object-cover object-center"
            wrapperClassName="w-full h-full"
            previewMode={previewMode}
            onImageChange={(newImg) => updateField("bannerImage", newImg)}
          />
        </div>
      ))}

      {/* Subtle Bottom Fade */}
      <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/60 to-transparent pointer-events-none z-20" />

      {/* Slider Controls */}
      <div className="absolute inset-y-0 left-4 sm:left-8 z-30 flex items-center">
        <button
          type="button"
          onClick={() => setCurrentSlide((prev) => (prev === 0 ? slides.length - 1 : prev - 1))}
          className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-black/40 hover:bg-[#bd3336] text-white flex items-center justify-center backdrop-blur-sm transition-all cursor-pointer"
        >
          <ChevronLeft className="w-6 h-6" />
        </button>
      </div>
      <div className="absolute inset-y-0 right-4 sm:right-8 z-30 flex items-center">
        <button
          type="button"
          onClick={() => setCurrentSlide((prev) => (prev === slides.length - 1 ? 0 : prev + 1))}
          className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-black/40 hover:bg-[#bd3336] text-white flex items-center justify-center backdrop-blur-sm transition-all cursor-pointer"
        >
          <ChevronRight className="w-6 h-6" />
        </button>
      </div>

      {/* Slide Indicators */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-30 flex items-center gap-3">
        {slides.map((_, i) => (
          <button
            key={i}
            type="button"
            onClick={() => setCurrentSlide(i)}
            className={`w-3.5 h-3.5 rounded-full border-2 border-white transition-all cursor-pointer ${
              i === currentSlide ? "bg-white scale-110" : "bg-transparent hover:bg-white/50"
            }`}
          />
        ))}
      </div>
    </section>
  );
}

/* ─────────────────────────────────────────────────────────────────────────────
   2. SAFFRON INTRO BLOCK
   "Saffron was started in the year 2001 by the Sankalp Group of Restaurants..."
───────────────────────────────────────────────────────────────────────────── */
export function SaffronIntroBlock({ block = {}, onUpdate, previewMode = false }) {
  const [selectedId, setSelectedId] = useState(null);

  const updateField = (key, val) => {
    onUpdate?.({ ...(block || {}), [key]: val });
  };

  const col1 =
    block.col1Text ??
    "Saffron was started in the year 2001 by the Sankalp Group of Restaurants. Named after the world’s most precious spice, Saffron serves freshest ingredients with the finest taste. Our chefs fuse together flavor and aroma to capture the essence of the traditional South Indian cuisine.";

  const col2 =
    block.col2Text ??
    "Saffron has become synonymous with Authentic Vegetarian Barbecue & South Indian Cuisine. The Saffron chain epitomizes the royal experience in flavour, aroma and purity. It was first of its kind as it introduced the unique “ do it yourself “ concept in dining. Saffron’s dining experience comes complete with a grill at the centre of the table and variety of starters skewered and ready for the guests to marinate according to taste and then grill or roast to perfection. This customized dining has been getting a stupendous response from connoisseurs of good food. In fact Saffron has established a stellar customer base that speaks of its popularity.";

  return (
    <section
      id="saffron-about"
      data-custom-color="true"
      data-no-white-override="true"
      className="py-12 sm:py-16 bg-white w-full max-w-full overflow-hidden break-words"
    >
      <div className="max-w-[1140px] mx-auto px-4 sm:px-6">
        {/* Separate dark box matching user specification and reference */}
        <div
          className="saffron-dark-card p-6 sm:p-10 lg:p-12 rounded-2xl shadow-xl overflow-hidden"
          style={{ backgroundColor: "#262626", background: "#262626" }}
        >
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 font-['Asap'] text-base sm:text-lg leading-relaxed">
            <div className="min-w-0" style={{ color: "#ffffff" }}>
              <ToolkitText
                id="saff-intro-col1"
                label="Intro Column 1"
                value={col1}
                color="#ffffff"
                style={{ color: "#ffffff" }}
                onChange={(v) => updateField("col1Text", v)}
                isSelected={!previewMode && selectedId === "saff-intro-col1"}
                onSelect={setSelectedId}
                previewMode={previewMode}
                singleLine={false}
                tag="p"
                className="font-medium text-lg sm:text-xl leading-relaxed"
              />
            </div>
            <div className="min-w-0" style={{ color: "#ffffff" }}>
              <ToolkitText
                id="saff-intro-col2"
                label="Intro Column 2"
                value={col2}
                color="#ffffff"
                style={{ color: "#ffffff" }}
                onChange={(v) => updateField("col2Text", v)}
                isSelected={!previewMode && selectedId === "saff-intro-col2"}
                onSelect={setSelectedId}
                previewMode={previewMode}
                singleLine={false}
                tag="p"
                className="leading-relaxed"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ─────────────────────────────────────────────────────────────────────────────
   3. SAFFRON CHAIRMAN / LEADERSHIP BLOCK
   Overlapping responsive luxury layout matching live saffronrestaurant.co.in
───────────────────────────────────────────────────────────────────────────── */
export function SaffronChairmanBlock({ block = {}, onUpdate, previewMode = false }) {
  const [selectedId, setSelectedId] = useState(null);

  const updateField = (key, val) => {
    onUpdate?.({ ...(block || {}), [key]: val });
  };

  const quote =
    block.quote ??
    "“We believe in creating an unmatched experience by maintaining the highest standard of quality, hygiene, service and customer satisfaction.”";
  const author = block.author ?? "Dr. Kailash Goenka,";
  const designation = block.designation ?? "Chairman & M.D. Sankalp Group";
  const btnText = block.btnText ?? "Read more";

  return (
    <section
      data-custom-color="true"
      data-no-white-override="true"
      className="py-12 sm:py-16 bg-white w-full max-w-full overflow-hidden break-words"
    >
      <div className="max-w-[1140px] mx-auto px-4 sm:px-6">
        <div className="flex flex-col lg:flex-row items-center justify-center relative w-full max-w-full">
          {/* Content Card (Left overlay on desktop, clean single-col on mobile) */}
          <div className="w-full lg:w-1/2 z-10 order-2 lg:order-1 mt-6 lg:mt-0 lg:-mr-8 min-w-0">
            <div className="bg-[#f4f4f4] p-6 sm:p-10 lg:p-12 rounded-xl shadow-md font-['Asap'] text-[#585858] w-full">
              <ToolkitText
                id="saff-chair-quote"
                label="Quote"
                value={quote}
                onChange={(v) => updateField("quote", v)}
                isSelected={!previewMode && selectedId === "saff-chair-quote"}
                onSelect={setSelectedId}
                previewMode={previewMode}
                singleLine={false}
                tag="p"
                className="text-lg sm:text-xl italic font-medium leading-relaxed mb-6 block"
              />

              <ToolkitText
                id="saff-chair-author"
                label="Author Name"
                value={author}
                onChange={(v) => updateField("author", v)}
                isSelected={!previewMode && selectedId === "saff-chair-author"}
                onSelect={setSelectedId}
                previewMode={previewMode}
                singleLine
                tag="p"
                className="text-base sm:text-lg font-bold text-black mb-1 block"
              />

              <ToolkitText
                id="saff-chair-designation"
                label="Designation"
                value={designation}
                onChange={(v) => updateField("designation", v)}
                isSelected={!previewMode && selectedId === "saff-chair-designation"}
                onSelect={setSelectedId}
                previewMode={previewMode}
                singleLine
                tag="p"
                className="text-base sm:text-lg font-bold text-[#bd3336] block"
              />

              <div className="mt-8">
                <ToolkitText
                  id="saff-chair-btn"
                  label="Button Text"
                  value={btnText}
                  onChange={(v) => updateField("btnText", v)}
                  isSelected={!previewMode && selectedId === "saff-chair-btn"}
                  onSelect={setSelectedId}
                  previewMode={previewMode}
                  singleLine
                  tag="span"
                  className="inline-block px-8 py-3 bg-[#bd3336] hover:bg-black text-white font-['Montserrat'] font-medium text-base rounded-lg shadow-sm transition-all cursor-pointer"
                />
              </div>
            </div>
          </div>

          {/* Portrait Image */}
          <div className="w-full lg:w-1/2 z-0 order-1 lg:order-2 min-w-0">
            <SaffronEditableImage
              src={block.image || SAFFRON_ASSETS.drKailash}
              alt="Chairman Photo"
              label="Chairman Photo"
              className="w-full h-[320px] sm:h-[440px] lg:h-[500px] object-cover rounded-xl shadow-lg"
              wrapperClassName="w-full h-full rounded-xl overflow-hidden shadow-lg"
              previewMode={previewMode}
              onImageChange={(newImg) => updateField("image", newImg)}
              fallbackSrc="/saffron-chairman.webp"
            />
          </div>
        </div>
      </div>
    </section>
  );
}

/* ─────────────────────────────────────────────────────────────────────────────
   4. SAFFRON DELICACY / BARBECUE BLOCK
   "Serves unlimited authentic vegetarian barbecue & south Indian delicacy..."
───────────────────────────────────────────────────────────────────────────── */
export function SaffronDelicacyBlock({ block = {}, onUpdate, previewMode = false }) {
  const [selectedId, setSelectedId] = useState(null);

  const updateField = (key, val) => {
    onUpdate?.({ ...(block || {}), [key]: val });
  };

  const desc =
    block.desc ??
    "Serves unlimited authentic vegetarian barbecue & south Indian delicacy with the finest taste";
  const btnText = block.btnText ?? "Menu";

  const scrollToMenu = () => {
    const el = document.getElementById("saffron-menu");
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section
      data-custom-color="true"
      data-no-white-override="true"
      className="py-12 sm:py-16 bg-white w-full max-w-full overflow-hidden break-words"
    >
      <div className="max-w-[1140px] mx-auto px-4 sm:px-6">
        <div className="flex flex-col lg:flex-row items-center justify-center relative w-full max-w-full">
          {/* Dish Image */}
          <div className="w-full lg:w-1/2 z-0 order-1 min-w-0">
            <SaffronEditableImage
              src={block.image || SAFFRON_ASSETS.delicacyImg}
              alt="South Indian Barbecue Delicacy"
              label="Delicacy Photo"
              className="w-full h-[320px] sm:h-[440px] lg:h-[500px] object-cover rounded-xl shadow-lg"
              wrapperClassName="w-full h-full rounded-xl overflow-hidden shadow-lg"
              previewMode={previewMode}
              onImageChange={(newImg) => updateField("image", newImg)}
              fallbackSrc="https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=800&q=75"
            />
          </div>

          {/* Content Card (Right overlay on desktop, clean single-col on mobile) */}
          <div className="w-full lg:w-1/2 z-10 order-2 mt-6 lg:mt-0 lg:-ml-8 min-w-0">
            <div className="bg-[#f4f4f4] p-6 sm:p-10 lg:p-12 rounded-xl shadow-md font-['Asap'] text-[#585858] w-full">
              <ToolkitText
                id="saff-delicacy-desc"
                label="Delicacy Text"
                value={desc}
                onChange={(v) => updateField("desc", v)}
                isSelected={!previewMode && selectedId === "saff-delicacy-desc"}
                onSelect={setSelectedId}
                previewMode={previewMode}
                singleLine={false}
                tag="p"
                className="text-xl sm:text-2xl font-normal leading-relaxed mb-8 block"
              />

              <div onClick={scrollToMenu}>
                <ToolkitText
                  id="saff-delicacy-btn"
                  label="Button Text"
                  value={btnText}
                  onChange={(v) => updateField("btnText", v)}
                  isSelected={!previewMode && selectedId === "saff-delicacy-btn"}
                  onSelect={setSelectedId}
                  previewMode={previewMode}
                  singleLine
                  tag="span"
                  className="inline-block px-10 py-3 bg-[#bd3336] hover:bg-black text-white font-['Montserrat'] font-medium text-base rounded-lg shadow-sm transition-all cursor-pointer"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ─────────────────────────────────────────────────────────────────────────────
   5. SAFFRON DISCOVER BANNER BLOCK
   "Excellent place for dinning" - SS Patnakar (Tripadvisor background)
───────────────────────────────────────────────────────────────────────────── */
export function SaffronDiscoverBannerBlock({ block = {}, onUpdate, previewMode = false }) {
  const [selectedId, setSelectedId] = useState(null);

  const updateField = (key, val) => {
    onUpdate?.({ ...(block || {}), [key]: val });
  };

  const title = block.title ?? "“Excellent place for dinning”";
  const author = block.author ?? "- SS Patnakar";
  const location = block.location ?? "Saffron Restaurant\nAhmedabad, India";
  const discoverLabel = block.discoverLabel ?? "Discover our locations";
  const btnText = block.btnText ?? "Locations";

  const scrollToLocations = () => {
    const el = document.getElementById("saffron-locations");
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section
      id="saffron-locations"
      data-custom-color="true"
      data-no-white-override="true"
      className="relative min-h-[520px] sm:min-h-[620px] flex items-center bg-cover bg-center overflow-hidden w-full max-w-full break-words"
      style={{ backgroundImage: `url(${block.bgImage || SAFFRON_ASSETS.discoverBg})` }}
    >
      {/* Dark tint overlay */}
      <div className="absolute inset-0 bg-black/65 z-0" />

      <div className="relative z-10 max-w-[1140px] mx-auto px-6 sm:px-8 w-full py-16">
        <div className="max-w-xl text-white font-['Asap']">
          <ToolkitText
            id="saff-disc-title"
            label="Banner Headline"
            value={title}
            onChange={(v) => updateField("title", v)}
            isSelected={!previewMode && selectedId === "saff-disc-title"}
            onSelect={setSelectedId}
            previewMode={previewMode}
            singleLine={false}
            tag="h1"
            className="text-2xl sm:text-4xl lg:text-5xl font-bold leading-tight mb-4 block"
          />

          <ToolkitText
            id="saff-disc-author"
            label="Reviewer"
            value={author}
            onChange={(v) => updateField("author", v)}
            isSelected={!previewMode && selectedId === "saff-disc-author"}
            onSelect={setSelectedId}
            previewMode={previewMode}
            singleLine
            tag="p"
            className="text-lg sm:text-xl text-stone-200 mb-6 font-medium block"
          />

          <ToolkitText
            id="saff-disc-loc"
            label="Location"
            value={location}
            onChange={(v) => updateField("location", v)}
            isSelected={!previewMode && selectedId === "saff-disc-loc"}
            onSelect={setSelectedId}
            previewMode={previewMode}
            singleLine={false}
            tag="p"
            className="text-base sm:text-lg text-stone-300 mb-6 leading-relaxed block"
          />

          <div className="mb-6">
            <img
              src={SAFFRON_ASSETS.tripAdvisor}
              alt="Tripadvisor"
              className="h-10 sm:h-12 w-auto object-contain filter drop-shadow"
              onError={(e) => {
                e.currentTarget.onerror = null;
                e.currentTarget.style.display = "none";
              }}
            />
          </div>

          <ToolkitText
            id="saff-disc-label"
            label="CTA Label"
            value={discoverLabel}
            onChange={(v) => updateField("discoverLabel", v)}
            isSelected={!previewMode && selectedId === "saff-disc-label"}
            onSelect={setSelectedId}
            previewMode={previewMode}
            singleLine
            tag="p"
            className="text-base sm:text-lg font-medium text-stone-200 mb-4 block"
          />

          <div onClick={scrollToLocations}>
            <ToolkitText
              id="saff-disc-btn"
              label="Button Text"
              value={btnText}
              onChange={(v) => updateField("btnText", v)}
              isSelected={!previewMode && selectedId === "saff-disc-btn"}
              onSelect={setSelectedId}
              previewMode={previewMode}
              singleLine
              tag="span"
              className="inline-block px-8 py-3 bg-white text-[#bd3336] hover:bg-black hover:text-white font-['Montserrat'] font-semibold rounded-lg shadow-md transition-all cursor-pointer"
            />
          </div>
        </div>
      </div>
    </section>
  );
}

/* ─────────────────────────────────────────────────────────────────────────────
   6. SAFFRON LATEST NEWS BLOCK
   Upcoming Outlets in Gujarat
───────────────────────────────────────────────────────────────────────────── */
export function SaffronNewsBlock({ block = {}, onUpdate, previewMode = false }) {
  const [selectedId, setSelectedId] = useState(null);

  const updateField = (key, val) => {
    onUpdate?.({ ...(block || {}), [key]: val });
  };

  const badge = block.badge ?? "Latest News";
  const title = block.title ?? "Upcoming Outlets in Gujarat";
  const desc =
    block.desc ??
    "It is never enough of serving people their love for food, Thus adding new places to our food trail in Gujarat. Here’s a round-up of the outlets in Gujarat that continue to deliver unforgettable authentic barbecue memories.";
  const btnText = block.btnText ?? "Read more";

  return (
    <section
      id="saffron-blog"
      data-custom-color="true"
      data-no-white-override="true"
      className="py-14 sm:py-20 bg-white w-full max-w-full overflow-hidden break-words"
    >
      <div className="max-w-[1140px] mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-14 items-center">
          {/* Image */}
          <div className="w-full aspect-square overflow-hidden rounded-2xl shadow-lg border border-gray-100 min-w-0">
            <SaffronEditableImage
              src={block.image || SAFFRON_ASSETS.upcomingOutlets}
              alt="Upcoming Outlets in Gujarat"
              label="News Article Photo"
              className="w-full h-full object-cover"
              wrapperClassName="w-full h-full"
              previewMode={previewMode}
              onImageChange={(newImg) => updateField("image", newImg)}
              fallbackSrc="https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=800&q=75"
            />
          </div>

          {/* Content */}
          <div className="p-2 sm:p-6 font-['Asap'] min-w-0">
            <ToolkitText
              id="saff-news-badge"
              label="News Badge"
              value={badge}
              onChange={(v) => updateField("badge", v)}
              isSelected={!previewMode && selectedId === "saff-news-badge"}
              onSelect={setSelectedId}
              previewMode={previewMode}
              singleLine
              tag="h2"
              className="text-xl sm:text-2xl font-bold text-[#bd3336] uppercase tracking-wider mb-2 block"
            />

            <ToolkitText
              id="saff-news-title"
              label="News Title"
              value={title}
              onChange={(v) => updateField("title", v)}
              isSelected={!previewMode && selectedId === "saff-news-title"}
              onSelect={setSelectedId}
              previewMode={previewMode}
              singleLine
              tag="h3"
              className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-900 mb-4 block"
            />

            <ToolkitText
              id="saff-news-desc"
              label="News Description"
              value={desc}
              onChange={(v) => updateField("desc", v)}
              isSelected={!previewMode && selectedId === "saff-news-desc"}
              onSelect={setSelectedId}
              previewMode={previewMode}
              singleLine={false}
              tag="p"
              className="text-[#585858] text-base sm:text-lg leading-relaxed mb-8 block"
            />

            <div>
              <a href="#saffron-locations" className="inline-block">
                <ToolkitText
                  id="saff-news-btn"
                  label="Button Text"
                  value={btnText}
                  onChange={(v) => updateField("btnText", v)}
                  isSelected={!previewMode && selectedId === "saff-news-btn"}
                  onSelect={setSelectedId}
                  previewMode={previewMode}
                  singleLine
                  tag="span"
                  className="inline-block px-8 py-3 bg-[#bd3336] hover:bg-black text-white font-['Montserrat'] font-medium text-base rounded-lg shadow-sm transition-all cursor-pointer"
                />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ─────────────────────────────────────────────────────────────────────────────
   7. SAFFRON OUR FAVOURITES BLOCK
   Paneer Barbecue, Aloo, Hara Bhara Kabab, Malai Kofta
   Fully editable in CMS, zero horizontal scroll, orderable to cart
───────────────────────────────────────────────────────────────────────────── */
const DEFAULT_FAVOURITES = [
  {
    id: "saff-fav-1",
    name: "Paneer Barbecue",
    desc: "Fresh cubes of cottage cheese marinated in aromatic barbecue spices and grilled over live embers.",
    price: "₹395",
    image: SAFFRON_ASSETS.favPaneer
  },
  {
    id: "saff-fav-2",
    name: "Aloo (Chutney/ Shikhari/ Tandoori)",
    desc: "Dices of Baby Potatoes mixed in a special piquant Indian Herb Sauce",
    price: "₹345",
    image: SAFFRON_ASSETS.favAloo
  },
  {
    id: "saff-fav-3",
    name: "Hara Bhara Kabab",
    desc: "Deep Fried Kababs made of choicest vegetables boiled and mixed with Leafy Greens, Paneer and Bread Crumbs",
    price: "₹365",
    image: SAFFRON_ASSETS.favHaraBhara
  },
  {
    id: "saff-fav-4",
    name: "Malai Kofta",
    desc: "fried balls of potato and paneer in a rich and creamy mild gravy",
    price: "₹425",
    image: SAFFRON_ASSETS.favMalaiKofta
  }
];

export function SaffronFavouritesBlock({ block = {}, onUpdate, previewMode = false }) {
  const [selectedId, setSelectedId] = useState(null);
  const [addedItem, setAddedItem] = useState(null);

  const updateField = (key, val) => {
    onUpdate?.({ ...(block || {}), [key]: val });
  };

  const title = block.title ?? "Our Favourites";
  const subtitle = block.subtitle ?? "Explore Our Authentic Vegetarian Barbecue & South Indian Cuisine";

  const dishes = block.dishes && block.dishes.length > 0 ? block.dishes : DEFAULT_FAVOURITES;

  const updateDish = (dishId, field, val) => {
    const updated = dishes.map((d) => (d.id === dishId ? { ...d, [field]: val } : d));
    updateField("dishes", updated);
  };

  const removeDish = (dishId) => {
    const updated = dishes.filter((d) => d.id !== dishId);
    updateField("dishes", updated);
  };

  const addDish = () => {
    const newId = `saff-fav-${Date.now()}`;
    const newDish = {
      id: newId,
      name: "Chef's Special Delight",
      desc: "Fresh handcrafted cottage cheese & vegetables marinated in aromatic barbecue spices.",
      price: "₹385",
      image: "https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?auto=format&fit=crop&w=800&q=80"
    };
    updateField("dishes", [...dishes, newDish]);
  };

  const handleOrder = (dish) => {
    addToCart({
      id: dish.id,
      name: dish.name,
      price: dish.price,
      image: dish.image,
      isVeg: true
    });
    setAddedItem(dish.id);
    setTimeout(() => setAddedItem(null), 2000);
    window.dispatchEvent(new CustomEvent("open_site_cart_drawer"));
  };

  return (
    <section
      id="saffron-menu"
      data-custom-color="true"
      data-no-white-override="true"
      className="py-14 sm:py-20 bg-[#fafafa] w-full max-w-full overflow-hidden break-words"
    >
      <div className="max-w-[1140px] mx-auto px-4 sm:px-6 text-center">
        <ToolkitText
          id="saff-fav-title"
          label="Section Title"
          value={title}
          onChange={(v) => updateField("title", v)}
          isSelected={!previewMode && selectedId === "saff-fav-title"}
          onSelect={setSelectedId}
          previewMode={previewMode}
          singleLine
          tag="h1"
          className="text-3xl sm:text-5xl font-bold text-[#bd3336] font-['Asap'] mb-3 block"
        />

        <ToolkitText
          id="saff-fav-subtitle"
          label="Section Subtitle"
          value={subtitle}
          onChange={(v) => updateField("subtitle", v)}
          isSelected={!previewMode && selectedId === "saff-fav-subtitle"}
          onSelect={setSelectedId}
          previewMode={previewMode}
          singleLine
          tag="p"
          className="text-[#585858] text-base sm:text-xl font-['Asap'] mb-10 sm:mb-14 block"
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
          {dishes.map((dish) => (
            <div
              key={dish.id}
              className="min-w-0 w-full bg-white rounded-2xl overflow-hidden shadow-md hover:shadow-xl transition-all duration-300 flex flex-col text-left group border border-gray-100"
            >
              <div className="h-52 sm:h-56 overflow-hidden relative">
                <SaffronEditableImage
                  src={dish.image}
                  alt={dish.name}
                  label={`${dish.name} Photo`}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  wrapperClassName="w-full h-full"
                  previewMode={previewMode}
                  onImageChange={(newImg) => updateDish(dish.id, "image", newImg)}
                  onRemove={() => removeDish(dish.id)}
                />
                <div className="absolute top-3 right-3 shadow z-20 pointer-events-auto">
                  <ToolkitText
                    id={`saff-dish-price-${dish.id}`}
                    label="Dish Price"
                    value={dish.price}
                    onChange={(v) => updateDish(dish.id, "price", v)}
                    isSelected={!previewMode && selectedId === `saff-dish-price-${dish.id}`}
                    onSelect={setSelectedId}
                    previewMode={previewMode}
                    singleLine
                    tag="span"
                    className="px-3 py-1 rounded-full bg-white/95 text-[#bd3336] font-bold text-sm block"
                  />
                </div>
              </div>

              <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between font-['Asap']">
                <div>
                  <ToolkitText
                    id={`saff-dish-name-${dish.id}`}
                    label="Dish Name"
                    value={dish.name}
                    onChange={(v) => updateDish(dish.id, "name", v)}
                    isSelected={!previewMode && selectedId === `saff-dish-name-${dish.id}`}
                    onSelect={setSelectedId}
                    previewMode={previewMode}
                    singleLine
                    tag="h4"
                    className="text-lg font-bold text-gray-900 italic mb-2 block"
                  />

                  <ToolkitText
                    id={`saff-dish-desc-${dish.id}`}
                    label="Dish Description"
                    value={dish.desc}
                    onChange={(v) => updateDish(dish.id, "desc", v)}
                    isSelected={!previewMode && selectedId === `saff-dish-desc-${dish.id}`}
                    onSelect={setSelectedId}
                    previewMode={previewMode}
                    singleLine={false}
                    tag="p"
                    className="text-sm text-[#585858] leading-relaxed mb-6 block"
                  />
                </div>

                <button
                  type="button"
                  onClick={() => handleOrder(dish)}
                  className={`w-full py-2.5 rounded-lg font-['Montserrat'] font-semibold text-sm transition-all flex items-center justify-center gap-2 cursor-pointer ${
                    addedItem === dish.id
                      ? "bg-emerald-600 text-white"
                      : "bg-[#bd3336] hover:bg-black text-white shadow-sm"
                  }`}
                >
                  {addedItem === dish.id ? (
                    <>
                      <Check className="w-4 h-4" /> Added to Order
                    </>
                  ) : (
                    <>
                      <Plus className="w-4 h-4" /> Order Item
                    </>
                  )}
                </button>
              </div>
            </div>
          ))}
          {!previewMode && (
            <AddPictureCard
              onAdd={addDish}
              label="Add Favourite Dish"
              previewMode={previewMode}
              className="h-full min-h-[300px]"
            />
          )}
        </div>
      </div>
    </section>
  );
}

/* ─────────────────────────────────────────────────────────────────────────────
   8. SAFFRON OWN A FRANCHISE BLOCK
───────────────────────────────────────────────────────────────────────────── */
export function SaffronFranchiseBlock({ block = {}, onUpdate, previewMode = false }) {
  const [selectedId, setSelectedId] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);

  const updateField = (key, val) => {
    onUpdate?.({ ...(block || {}), [key]: val });
  };

  const title = block.title ?? "Own a Franchise!";
  const p1 =
    block.p1 ??
    "A franchise with The Sankalp Group comes with an immediate advantage of working with a well established brand.";
  const p2 =
    block.p2 ??
    "If you have the spirit of an entrepreneur, the zeal for growth, commitment for building a successful business and the ability to accept new challenges, we offer you the right opportunity.";
  const btnText = block.btnText ?? "Apply Now";

  return (
    <>
      <section
        id="saffron-franchise"
        data-custom-color="true"
        data-no-white-override="true"
        className="py-14 sm:py-20 bg-white w-full max-w-full overflow-hidden break-words"
      >
        <div className="max-w-[1140px] mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-14 items-center">
            {/* Image */}
            <div className="w-full aspect-[4/3] rounded-2xl overflow-hidden shadow-lg group min-w-0">
              <SaffronEditableImage
                src={block.image || SAFFRON_ASSETS.franchiseMask}
                alt="Own a Saffron Franchise"
                label="Franchise Image"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                wrapperClassName="w-full h-full"
                previewMode={previewMode}
                onImageChange={(newImg) => updateField("image", newImg)}
              />
            </div>

            {/* Content */}
            <div className="p-2 sm:p-6 font-['Asap'] text-[#585858] min-w-0">
              <ToolkitText
                id="saff-franchise-title"
                label="Franchise Title"
                value={title}
                onChange={(v) => updateField("title", v)}
                isSelected={!previewMode && selectedId === "saff-franchise-title"}
                onSelect={setSelectedId}
                previewMode={previewMode}
                singleLine
                tag="h2"
                className="text-3xl sm:text-4xl font-bold text-[#bd3336] mb-6 block"
              />

              <ToolkitText
                id="saff-franchise-p1"
                label="Franchise Paragraph 1"
                value={p1}
                onChange={(v) => updateField("p1", v)}
                isSelected={!previewMode && selectedId === "saff-franchise-p1"}
                onSelect={setSelectedId}
                previewMode={previewMode}
                singleLine={false}
                tag="p"
                className="text-base sm:text-lg leading-relaxed mb-4 block"
              />

              <ToolkitText
                id="saff-franchise-p2"
                label="Franchise Paragraph 2"
                value={p2}
                onChange={(v) => updateField("p2", v)}
                isSelected={!previewMode && selectedId === "saff-franchise-p2"}
                onSelect={setSelectedId}
                previewMode={previewMode}
                singleLine={false}
                tag="p"
                className="text-base sm:text-lg leading-relaxed mb-8 block"
              />

              <div onClick={() => setModalOpen(true)}>
                <ToolkitText
                  id="saff-franchise-btn"
                  label="Button Text"
                  value={btnText}
                  onChange={(v) => updateField("btnText", v)}
                  isSelected={!previewMode && selectedId === "saff-franchise-btn"}
                  onSelect={setSelectedId}
                  previewMode={previewMode}
                  singleLine
                  tag="span"
                  className="inline-block px-8 py-3 bg-[#bd3336] hover:bg-black text-white font-['Montserrat'] font-medium text-base rounded-lg shadow-sm transition-all cursor-pointer"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      <SaffronFranchiseModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        block={block}
        onUpdate={onUpdate}
        previewMode={previewMode}
      />
    </>
  );
}

/* ─────────────────────────────────────────────────────────────────────────────
   9. SAFFRON GALLERY BLOCK
   Aloo Kofta, MY FM Excellence Award, Garlic Khulcha
───────────────────────────────────────────────────────────────────────────── */
const DEFAULT_GALLERY = [
  {
    id: "gal-1",
    title: "Aloo Kofta",
    image: SAFFRON_ASSETS.galleryAlooKofta
  },
  {
    id: "gal-2",
    title: "MY FM Excellence in South Indian Food Awards",
    image: SAFFRON_ASSETS.galleryAward
  },
  {
    id: "gal-3",
    title: "Garlic Khulcha",
    image: SAFFRON_ASSETS.galleryKhulcha
  }
];

export function SaffronGalleryBlock({ block = {}, onUpdate, previewMode = false }) {
  const [selectedId, setSelectedId] = useState(null);
  const [activeImage, setActiveImage] = useState(null);

  const updateField = (key, val) => {
    onUpdate?.({ ...(block || {}), [key]: val });
  };

  const title = block.title ?? "Gallery";
  const btnText = block.btnText ?? "View Gallery";
  const galleryItems = block.galleryItems && block.galleryItems.length > 0 ? block.galleryItems : DEFAULT_GALLERY;

  const updateGalleryItem = (galId, field, val) => {
    const updated = galleryItems.map((g) => (g.id === galId ? { ...g, [field]: val } : g));
    updateField("galleryItems", updated);
  };

  const removeGalleryItem = (galId) => {
    const updated = galleryItems.filter((g) => g.id !== galId);
    updateField("galleryItems", updated);
  };

  const addGalleryItem = () => {
    const newId = `gal-${Date.now()}`;
    const newItem = {
      id: newId,
      title: "New Culinary Memory",
      image: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=800&q=80"
    };
    updateField("galleryItems", [...galleryItems, newItem]);
  };

  return (
    <>
      <section
        id="saffron-gallery"
        data-custom-color="true"
        data-no-white-override="true"
        className="py-16 sm:py-24 bg-cover bg-center relative w-full max-w-full overflow-hidden break-words"
        style={{ backgroundImage: `url(${block.bgImage || SAFFRON_ASSETS.galleryBg})` }}
      >
        <div className="absolute inset-0 bg-black/75 z-0" />

        <div className="relative z-10 max-w-[1140px] mx-auto px-4 sm:px-6 text-center text-white">
          <ToolkitText
            id="saff-gal-title"
            label="Gallery Title"
            value={title}
            onChange={(v) => updateField("title", v)}
            isSelected={!previewMode && selectedId === "saff-gal-title"}
            onSelect={setSelectedId}
            previewMode={previewMode}
            singleLine
            tag="h1"
            className="text-3xl sm:text-5xl font-bold font-['Asap'] mb-12 sm:mb-16 block"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {galleryItems.map((item) => (
              <div
                key={item.id}
                onClick={() => setActiveImage(item)}
                className="cursor-pointer group flex flex-col items-center min-w-0"
              >
                <div className="w-full aspect-[4/3] rounded-xl overflow-hidden shadow-2xl border border-white/20 mb-4 bg-stone-900">
                  <SaffronEditableImage
                    src={item.image}
                    alt={item.title}
                    label={`${item.title} Photo`}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    wrapperClassName="w-full h-full"
                    previewMode={previewMode}
                    onImageChange={(newImg) => updateGalleryItem(item.id, "image", newImg)}
                    onRemove={() => removeGalleryItem(item.id)}
                    fallbackSrc="https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=600&q=75"
                  />
                </div>
                <div onClick={(e) => e.stopPropagation()}>
                  <ToolkitText
                    id={`saff-gal-item-${item.id}`}
                    label="Image Caption"
                    value={item.title}
                    onChange={(v) => updateGalleryItem(item.id, "title", v)}
                    isSelected={!previewMode && selectedId === `saff-gal-item-${item.id}`}
                    onSelect={setSelectedId}
                    previewMode={previewMode}
                    singleLine
                    tag="em"
                    className="text-stone-200 font-['Asap'] text-base sm:text-lg not-italic font-semibold group-hover:text-amber-400 transition-colors block"
                  />
                </div>
              </div>
            ))}
            {!previewMode && (
              <AddPictureCard
                onAdd={addGalleryItem}
                label="Add Gallery Photo"
                previewMode={previewMode}
                className="h-64 sm:h-72"
              />
            )}
          </div>

          <div className="mt-12 sm:mt-16">
            <div onClick={() => setActiveImage(galleryItems[0])}>
              <ToolkitText
                id="saff-gal-btn"
                label="Button Text"
                value={btnText}
                onChange={(v) => updateField("btnText", v)}
                isSelected={!previewMode && selectedId === "saff-gal-btn"}
                onSelect={setSelectedId}
                previewMode={previewMode}
                singleLine
                tag="span"
                className="inline-block px-8 py-3 bg-[#bd3336] hover:bg-black text-white font-['Montserrat'] font-medium text-base rounded-lg shadow-md transition-all cursor-pointer"
              />
            </div>
          </div>
        </div>
      </section>

      <SaffronLightboxModal
        isOpen={Boolean(activeImage)}
        image={activeImage?.image}
        title={activeImage?.title}
        onClose={() => setActiveImage(null)}
      />
    </>
  );
}

/* ─────────────────────────────────────────────────────────────────────────────
   10. SAFFRON TESTIMONIALS BLOCK
   Ashish Massy, Mr Vivan, Jaswant Arora
───────────────────────────────────────────────────────────────────────────── */
const DEFAULT_TESTIMONIALS = [
  {
    id: "test-1",
    name: "Ashish Massy",
    role: "Head Chef - West Bridge Hospitality LLP",
    quote:
      "We Have tried Sankalp products both in our restaurants and Qsr.I can say they provide you a solution to both Quality and cost for your products. The best part is the consistency that all their products re deliver"
  },
  {
    id: "test-2",
    name: "Mr Vivan",
    role: "Hospitality Executive",
    quote:
      "It’s an absolute pleasure working with Sankalp Food. Their service is on point and our customers absolutely love their products!"
  },
  {
    id: "test-3",
    name: "Jaswant Arora",
    role: "(Food consultant) Solution Carts",
    quote:
      "The product trail was great, North Indian and South Indian both sku are great .Thanks for the demo"
  }
];

export function SaffronTestimonialsBlock({ block = {}, onUpdate, previewMode = false }) {
  const [selectedId, setSelectedId] = useState(null);

  const updateField = (key, val) => {
    onUpdate?.({ ...(block || {}), [key]: val });
  };

  const title = block.title ?? "Testimonial";
  const testimonials = block.testimonials && block.testimonials.length > 0 ? block.testimonials : DEFAULT_TESTIMONIALS;

  const updateTestimonial = (testId, field, val) => {
    const updated = testimonials.map((t) => (t.id === testId ? { ...t, [field]: val } : t));
    updateField("testimonials", updated);
  };

  return (
    <section
      id="saffron-testimonials"
      data-custom-color="true"
      data-no-white-override="true"
      className="py-16 sm:py-24 bg-white w-full max-w-full overflow-hidden break-words"
    >
      <div className="max-w-[1140px] mx-auto px-4 sm:px-6 text-center">
        <ToolkitText
          id="saff-test-title"
          label="Testimonial Title"
          value={title}
          onChange={(v) => updateField("title", v)}
          isSelected={!previewMode && selectedId === "saff-test-title"}
          onSelect={setSelectedId}
          previewMode={previewMode}
          singleLine
          tag="h1"
          className="text-3xl sm:text-5xl font-bold text-[#bd3336] font-['Asap'] mb-12 sm:mb-16 block"
        />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {testimonials.map((t) => (
            <div key={t.id} className="min-w-0 flex flex-col items-center">
              <div className="w-20 h-20 -mb-10 z-10 rounded-full border-4 border-white shadow-md overflow-hidden bg-gray-100 shrink-0">
                <img
                  src={SAFFRON_ASSETS.authorAvatar}
                  alt={t.name}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=75";
                  }}
                />
              </div>

              <div className="w-full pt-14 pb-8 px-6 bg-white rounded-2xl shadow-lg border border-gray-100 flex flex-col justify-between flex-1 overflow-hidden">
                <div>
                  <ToolkitText
                    id={`saff-test-name-${t.id}`}
                    label="Author Name"
                    value={t.name}
                    onChange={(v) => updateTestimonial(t.id, "name", v)}
                    isSelected={!previewMode && selectedId === `saff-test-name-${t.id}`}
                    onSelect={setSelectedId}
                    previewMode={previewMode}
                    singleLine
                    tag="h4"
                    className="font-bold text-gray-900 text-lg mb-1 font-['Asap'] block"
                  />

                  <ToolkitText
                    id={`saff-test-role-${t.id}`}
                    label="Author Role"
                    value={t.role}
                    onChange={(v) => updateTestimonial(t.id, "role", v)}
                    isSelected={!previewMode && selectedId === `saff-test-role-${t.id}`}
                    onSelect={setSelectedId}
                    previewMode={previewMode}
                    singleLine
                    tag="p"
                    className="text-xs text-[#bd3336] font-semibold mb-4 font-['Montserrat'] block"
                  />

                  <div className="my-4 flex justify-center">
                    <img
                      src={SAFFRON_ASSETS.quoteIcon}
                      alt="Quote"
                      className="h-6 w-auto opacity-75"
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.style.display = "none";
                      }}
                    />
                  </div>

                  <ToolkitText
                    id={`saff-test-quote-${t.id}`}
                    label="Testimonial Quote"
                    value={t.quote}
                    onChange={(v) => updateTestimonial(t.id, "quote", v)}
                    isSelected={!previewMode && selectedId === `saff-test-quote-${t.id}`}
                    onSelect={setSelectedId}
                    previewMode={previewMode}
                    singleLine={false}
                    tag="p"
                    className="text-[#585858] text-sm leading-relaxed font-['Asap'] block"
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ─────────────────────────────────────────────────────────────────────────────
   11. SAFFRON INSTAGRAM BLOCK
   Curated feed from @saffronbbqrestaurant
───────────────────────────────────────────────────────────────────────────── */
export function SaffronInstagramBlock({ block = {}, onUpdate, previewMode = false }) {
  const [selectedId, setSelectedId] = useState(null);

  const updateField = (key, val) => {
    onUpdate?.({ ...(block || {}), [key]: val });
  };

  const title = block.title ?? "Follow us on Instagram";

  const posts = [
    {
      id: "insta-1",
      image: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=600&q=80",
      caption: "The first thing you taste isn’t always on the plate. It’s the experience. Warm glow, elegant interiors."
    },
    {
      id: "insta-2",
      image: "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=600&q=80",
      caption: "No charge for the laughter, No limit on the memories. Your people, your stories, your table."
    },
    {
      id: "insta-3",
      image: "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=600&q=80",
      caption: "Different roles. Different responsibilities. One team that keeps this place running."
    },
    {
      id: "insta-4",
      image: "https://images.unsplash.com/photo-1631452180519-c014fe946bc7?auto=format&fit=crop&w=600&q=80",
      caption: "Your cravings just found their KADHAI. Fresh paneer, sizzling spices, rich bell peppers."
    },
    {
      id: "insta-5",
      image: "https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=600&q=80",
      caption: "The kind of love that starts with a sizzle. Warm chocolate walnut brownie meets vanilla ice cream."
    },
    {
      id: "insta-6",
      image: "https://images.unsplash.com/photo-1621996346565-e3d5d628116b?auto=format&fit=crop&w=600&q=80",
      caption: "You finally found “the one”… and it’s Fusilli Pasta. Rich, velvety and cooked to royal perfection."
    }
  ];

  return (
    <section
      data-custom-color="true"
      data-no-white-override="true"
      className="py-12 sm:py-16 bg-white border-t border-gray-100 w-full max-w-full overflow-hidden break-words"
    >
      <div className="w-full text-center">
        <ToolkitText
          id="saff-insta-title"
          label="Instagram Title"
          value={title}
          onChange={(v) => updateField("title", v)}
          isSelected={!previewMode && selectedId === "saff-insta-title"}
          onSelect={setSelectedId}
          previewMode={previewMode}
          singleLine
          tag="h1"
          className="text-2xl sm:text-4xl font-bold font-['Asap'] text-gray-900 mb-8 sm:mb-12 block"
        />

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-0 w-full overflow-hidden">
          {posts.map((post) => (
            <a
              key={post.id}
              href="https://www.instagram.com/saffronbbqrestaurant/"
              target="_blank"
              rel="noreferrer"
              className="relative aspect-square overflow-hidden group block bg-black"
            >
              <img
                src={post.image}
                alt="Instagram post"
                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500 opacity-90 group-hover:opacity-60"
              />
              <div className="absolute inset-0 p-4 flex flex-col justify-center items-center text-center text-white opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-black/60">
                <Instagram className="w-8 h-8 mb-2 text-[#ea5c00]" />
                <p className="text-xs line-clamp-3 font-['Asap'] font-medium">
                  {post.caption}
                </p>
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ─────────────────────────────────────────────────────────────────────────────
   12. SAFFRON SITE FOOTER
   4 Columns + Interactive Contact Message form, fully editable & contained
───────────────────────────────────────────────────────────────────────────── */
export function SaffronSiteFooter({
  siteName = "Saffron Restaurant",
  previewMode = false,
  footerData = {},
  onUpdateFooter,
  logo,
  onUpdateLogo
}) {
  const [selectedId, setSelectedId] = useState(null);
  const [formData, setFormData] = useState({
    username: "",
    phone: "",
    email: ""
  });
  const [submitted, setSubmitted] = useState(false);
  const [franchiseOpen, setFranchiseOpen] = useState(false);

  const rawFooterLogo = footerData?.logo ?? logo ?? "";
  const currentFooterLogo =
    typeof rawFooterLogo === "string" &&
    !rawFooterLogo.includes("saffron-red") &&
    !rawFooterLogo.includes("saffron-white") &&
    !rawFooterLogo.includes("sankalp-group.org")
      ? rawFooterLogo
      : "";

  const updateFooterField = (field, val) => {
    onUpdateFooter?.({ ...(footerData || {}), [field]: val });
  };

  const handleFooterFileUpload = (e) => {
    const file = e.target?.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result;
      if (result) {
        updateFooterField("logo", result);
        onUpdateLogo?.(result);
      }
    };
    reader.readAsDataURL(file);
  };

  const desc1 =
    footerData?.desc1 ??
    "Saffron is an authentic vegetarian barbecue and South India restaurants and one of the flagship brands of the Sankalp Group.";
  const desc2 =
    footerData?.desc2 ??
    "With its humble beginnings in Ahmedabad in 1980, the Group today has more than 250+ successfully operating restaurants across the globe. The group now is a highly diversified entity with interests in Hospitality, Packaged Foods, Manufacturing & Distribution, Exports, Hoteliering and Real Estate.";

  const formHeading = footerData?.formHeading ?? "LEAVE US A MESSAGE";
  const formSub = footerData?.formSub ?? "And we will reach out to you at the earliest";
  const socialHeading = footerData?.socialHeading ?? "FOLLOW US";
  const copyright =
    footerData?.copyright ??
    `Copyright ${new Date().getFullYear()} © Saffron Restaurant. All Rights Reserved. A Flagship of Sankalp Group.`;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.username || !formData.email) return;
    setSubmitted(true);
    setTimeout(() => {
      setSubmitted(false);
      setFormData({ username: "", phone: "", email: "" });
    }, 4000);
  };

  const scrollToSection = (id) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <>
      <footer
        id="saffron-contact"
        data-custom-color="true"
        data-no-white-override="true"
        className="w-full max-w-full overflow-hidden bg-white text-[#585858] pt-14 sm:pt-16 pb-10 border-t border-gray-200 font-['Montserrat'] break-words"
      >
        <div className="max-w-[1140px] mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-10 pb-12 border-b border-gray-200">
            {/* Col 1: Brand Story (4 cols) */}
            <div className="lg:col-span-4 flex flex-col space-y-4 font-['Asap'] min-w-0">
              <div className="mb-4">
                {currentFooterLogo ? (
                  <div className="relative group inline-block">
                    <img
                      src={currentFooterLogo}
                      alt={siteName}
                      className="w-36 h-auto mb-2 object-contain"
                    />
                    {!previewMode && (
                      <div className="hidden group-hover:flex items-center gap-2 mt-1">
                        <label className="text-xs text-[#bd3336] hover:underline cursor-pointer flex items-center gap-1 font-semibold">
                          <Upload className="w-3.5 h-3.5" /> Change
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={handleFooterFileUpload}
                          />
                        </label>
                        <span className="text-gray-300">|</span>
                        <button
                          type="button"
                          onClick={() => {
                            updateFooterField("logo", "");
                            onUpdateLogo?.("");
                          }}
                          className="text-xs text-gray-500 hover:text-red-500 cursor-pointer"
                        >
                          Remove
                        </button>
                      </div>
                    )}
                  </div>
                ) : (
                  <div>
                    <span className="font-['Montserrat'] font-black text-2xl text-[#bd3336] tracking-tight block">
                      {siteName || "Saffron"}
                    </span>
                    {!previewMode && (
                      <label className="mt-2 inline-flex items-center gap-1.5 px-3 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-semibold rounded-lg border border-gray-300 cursor-pointer transition shadow-sm">
                        <Upload className="w-3.5 h-3.5 text-[#bd3336]" />
                        <span>+ Add Footer Logo</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={handleFooterFileUpload}
                        />
                      </label>
                    )}
                  </div>
                )}
              </div>

              <ToolkitText
                id="saff-foot-desc1"
                label="Footer Description 1"
                value={desc1}
                onChange={(v) => updateFooterField("desc1", v)}
                isSelected={!previewMode && selectedId === "saff-foot-desc1"}
                onSelect={setSelectedId}
                previewMode={previewMode}
                singleLine={false}
                tag="p"
                className="text-sm leading-relaxed text-[#585858] block"
              />

              <ToolkitText
                id="saff-foot-desc2"
                label="Footer Description 2"
                value={desc2}
                onChange={(v) => updateFooterField("desc2", v)}
                isSelected={!previewMode && selectedId === "saff-foot-desc2"}
                onSelect={setSelectedId}
                previewMode={previewMode}
                singleLine={false}
                tag="p"
                className="text-sm leading-relaxed text-[#585858] block"
              />
            </div>

            {/* Col 2: Navigation Links (2 cols) */}
            <div className="lg:col-span-2 min-w-0">
              <ul className="space-y-3 p-0 m-0 list-none uppercase text-xs sm:text-sm font-semibold tracking-wider font-['Montserrat']">
                {SAFFRON_NAV_LINKS.map((link) => (
                  <li key={link.id}>
                    <button
                      type="button"
                      onClick={() => scrollToSection(link.id)}
                      className="text-[#585858] hover:text-[#bd3336] transition-colors cursor-pointer"
                    >
                      {link.label}
                    </button>
                  </li>
                ))}
                <li>
                  <button
                    type="button"
                    onClick={() => setFranchiseOpen(true)}
                    className="text-[#bd3336] hover:text-black font-bold uppercase transition-colors cursor-pointer"
                  >
                    Franchise
                  </button>
                </li>
              </ul>
            </div>

            {/* Col 3: Leave Us a Message Form (4 cols) */}
            <div className="lg:col-span-4 min-w-0">
              <ToolkitText
                id="saff-foot-form-title"
                label="Form Title"
                value={formHeading}
                onChange={(v) => updateFooterField("formHeading", v)}
                isSelected={!previewMode && selectedId === "saff-foot-form-title"}
                onSelect={setSelectedId}
                previewMode={previewMode}
                singleLine
                tag="p"
                className="text-xs uppercase font-bold tracking-widest text-black mb-1 block"
              />

              <ToolkitText
                id="saff-foot-form-sub"
                label="Form Subtitle"
                value={formSub}
                onChange={(v) => updateFooterField("formSub", v)}
                isSelected={!previewMode && selectedId === "saff-foot-form-sub"}
                onSelect={setSelectedId}
                previewMode={previewMode}
                singleLine
                tag="p"
                className="text-sm text-[#585858] mb-4 font-['Asap'] block"
              />

              {submitted ? (
                <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-lg text-emerald-800 text-sm flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                  <span>Thank you! Your message has been received. Our team will contact you shortly.</span>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-3 font-['Asap']">
                  <div>
                    <input
                      type="text"
                      required
                      placeholder="Your Name"
                      value={formData.username}
                      onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                      className="w-full bg-transparent border-b border-[#707070] py-2 text-sm text-black placeholder:text-[#585858] focus:border-[#bd3336] focus:outline-none transition-colors"
                    />
                  </div>
                  <div>
                    <input
                      type="tel"
                      placeholder="Phone Number"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      className="w-full bg-transparent border-b border-[#707070] py-2 text-sm text-black placeholder:text-[#585858] focus:border-[#bd3336] focus:outline-none transition-colors"
                    />
                  </div>
                  <div>
                    <input
                      type="email"
                      required
                      placeholder="E-mail Address"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="w-full bg-transparent border-b border-[#707070] py-2 text-sm text-black placeholder:text-[#585858] focus:border-[#bd3336] focus:outline-none transition-colors"
                    />
                  </div>
                  <div className="pt-2">
                    <button
                      type="submit"
                      className="px-8 py-2.5 bg-[#585858] hover:bg-[#bd3336] text-white text-xs uppercase font-['Montserrat'] font-semibold tracking-wider rounded transition-all cursor-pointer"
                    >
                      Submit
                    </button>
                  </div>
                </form>
              )}
            </div>

            {/* Col 4: Social Icons (2 cols) */}
            <div className="lg:col-span-2 flex flex-col items-start lg:items-end min-w-0">
              <ToolkitText
                id="saff-foot-social-title"
                label="Social Title"
                value={socialHeading}
                onChange={(v) => updateFooterField("socialHeading", v)}
                isSelected={!previewMode && selectedId === "saff-foot-social-title"}
                onSelect={setSelectedId}
                previewMode={previewMode}
                singleLine
                tag="p"
                className="text-xs uppercase font-bold tracking-widest text-black mb-3 block"
              />

              <div className="flex items-center gap-3">
                <a
                  href="https://www.facebook.com/SaffronbbqRestaurant"
                  target="_blank"
                  rel="noreferrer"
                  title="Facebook"
                  className="w-10 h-10 rounded-full border border-gray-300 flex items-center justify-center text-gray-700 hover:bg-[#bd3336] hover:text-white hover:border-[#bd3336] transition-all"
                >
                  <Facebook className="w-5 h-5" />
                </a>
                <a
                  href="https://www.instagram.com/saffronbbqrestaurant/"
                  target="_blank"
                  rel="noreferrer"
                  title="Instagram"
                  className="w-10 h-10 rounded-full border border-gray-300 flex items-center justify-center text-gray-700 hover:bg-[#bd3336] hover:text-white hover:border-[#bd3336] transition-all"
                >
                  <Instagram className="w-5 h-5" />
                </a>
              </div>
            </div>
          </div>

          {/* Bottom Copyright */}
          <div className="pt-8 text-center text-sm text-[#585858] font-['Asap']">
            <ToolkitText
              id="saff-foot-copy"
              label="Copyright"
              value={copyright}
              onChange={(v) => updateFooterField("copyright", v)}
              isSelected={!previewMode && selectedId === "saff-foot-copy"}
              onSelect={setSelectedId}
              previewMode={previewMode}
              singleLine
              tag="p"
              className="text-sm text-[#585858] font-['Asap'] text-center block"
            />
          </div>
        </div>
      </footer>

      <SaffronFranchiseModal
        isOpen={franchiseOpen}
        onClose={() => setFranchiseOpen(false)}
        previewMode={previewMode}
        data={footerData}
        onUpdateData={(f, v) => updateFooterField(f, v)}
      />
    </>
  );
}
