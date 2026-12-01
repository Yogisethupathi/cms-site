import React, { useState, useEffect } from "react";
import { apiGet, apiPost, getStoredAccessToken } from "@shared/utils/apiClient.js";
import {
  Crown, UtensilsCrossed, Award, Eye, Pencil, RotateCcw,
  Sparkles, Check, Phone, Search, ChevronRight, X, ArrowRight,
  ShieldCheck, MapPin, Calendar, Clock, Star, Heart
} from "lucide-react";
import {
  TajSiteHeader,
  TajHeroBlock,
  TajSignatureRestaurantsBlock,
  TajCuratedExperiencesBlock,
  TajMasterChefsBlock,
  TajEpicureMembershipBlock,
  TajDiningFaqBlock,
  TajSiteFooter,
  TajTableBookingModal,
  TajMenuExplorerModal,
  TAJ_RESTAURANTS_DATA
} from "./components/TajDiningTemplateBlocks.jsx";

/**
 * TajDiningClonePage
 * Full-fidelity, ultra-luxury clone of https://www.tajhotels.com/en-in/restaurants
 * "TAJ DINING | Haute Cuisine, Iconic Restaurants & Royal Feasts"
 * Every single text and image element is fully editable via ToolkitText & ToolkitImage.
 */
export default function TajDiningClonePage({ onBackToDashboard }) {
  const [isEditMode, setIsEditMode] = useState(false);
  const [isBookingOpen, setIsBookingOpen] = useState(false);
  const [bookingRestaurant, setBookingRestaurant] = useState(null);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [menuRestaurant, setMenuRestaurant] = useState(null);
  const [activeFilters, setActiveFilters] = useState({ city: "All", cuisine: "All" });
  const [toastMessage, setToastMessage] = useState(null);

  // Persistent blocks state synced with MongoDB (/api/sync/bootstrap + /api/sync/changes)
  const [blocksData, setBlocksData] = useState({});

  useEffect(() => {
    if (!getStoredAccessToken()) return;
    apiGet("/api/sync/bootstrap")
      .then((res) => {
        const raw = res?.items?.taj_dining_blocks_v1;
        if (raw) {
          const parsed = typeof raw === "string" ? JSON.parse(raw) : raw;
          if (parsed && typeof parsed === "object") setBlocksData(parsed);
        }
      })
      .catch(() => {});
  }, []);

  const updateBlock = (blockKey, newBlockData) => {
    setBlocksData((prev) => {
      const next = {
        ...prev,
        [blockKey]: {
          ...(prev[blockKey] || {}),
          ...newBlockData,
        },
      };
      if (getStoredAccessToken()) {
        apiPost("/api/sync/changes", {
          changes: [{ op: "set", key: "taj_dining_blocks_v1", value: JSON.stringify(next) }],
        }).catch(() => {});
      }
      return next;
    });
  };

  const handleResetToDefault = () => {
    if (window.confirm("Reset all Taj Dining text and photo customizations back to original luxury defaults?")) {
      setBlocksData({});
      if (getStoredAccessToken()) {
        apiPost("/api/sync/changes", {
          changes: [{ op: "remove", key: "taj_dining_blocks_v1" }],
        }).catch(() => {});
      }
      showToast("Reset all edits to original Taj defaults.");
    }
  };

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Set document title and fonts
  useEffect(() => {
    document.title = "Restaurants & Fine Dining | Taj Hotels Official Clone";

    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href =
      "https://fonts.googleapis.com/css2?family=Cinzel:wght@400;600;700;800;900&family=Playfair+Display:ital,wght@0,400;0,600;0,700;0,800;1,400;1,600&family=Montserrat:wght@300;400;500;600;700&display=swap";
    document.head.appendChild(link);

    return () => {
      if (link.parentNode) link.parentNode.removeChild(link);
    };
  }, []);

  const handleOpenBooking = (restaurant = null) => {
    setBookingRestaurant(restaurant || TAJ_RESTAURANTS_DATA[0]);
    setIsBookingOpen(true);
  };

  const handleExploreMenu = (restaurant) => {
    setMenuRestaurant(restaurant);
    setIsMenuOpen(true);
  };

  const handleNavigate = (section, params = {}) => {
    if (section === "destination") {
      setActiveFilters((prev) => ({ ...prev, city: params.city || "All" }));
      const el = document.getElementById("taj-restaurants-section");
      if (el) el.scrollIntoView({ behavior: "smooth" });
      showToast(`Showing signature dining in ${params.city}`);
      return;
    }

    if (section === "home") {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    const map = {
      restaurants: "taj-restaurants-section",
      experiences: "taj-experiences-section",
      chefs: "taj-chefs-section",
      epicure: "taj-epicure-section",
      faq: "taj-faq-section",
    };

    const targetId = map[section];
    if (targetId) {
      const el = document.getElementById(targetId);
      if (el) el.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-[#FFF9F0] font-serif antialiased selection:bg-[#C5A880] selection:text-[#121212]">
      
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#C5A880] text-[#121212] px-5 py-3 rounded-2xl shadow-2xl font-sans font-bold text-xs uppercase tracking-wider flex items-center space-x-2 border border-white/40 animate-bounce">
          <Sparkles className="w-4 h-4 text-[#121212]" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* CMS Top Bar for Pairing */}
      {onBackToDashboard && (
        <div className="bg-[#141210] text-white px-4 py-2 text-xs flex items-center justify-between sticky top-0 z-50 border-b border-[#C5A880]/30 shadow-xl backdrop-blur-md">
          <div className="flex items-center gap-2">
            <span className="font-bold tracking-widest uppercase text-[#C5A880] flex items-center gap-1.5 font-sans">
              <Crown className="w-3.5 h-3.5 text-[#C5A880]" />
              Taj Dining Clone
            </span>
            <span className="hidden sm:inline text-[#A89888] font-sans">
              | Authentic clone of tajhotels.com/restaurants
            </span>
          </div>

          {/* Center: Edit Mode & Page Shortcuts */}
          <div className="flex items-center space-x-3 text-[11px] font-sans">
            {/* Edit Mode Toggle Button */}
            <button
              type="button"
              onClick={() => setIsEditMode(!isEditMode)}
              className={`flex items-center space-x-1.5 px-3 py-1 rounded-full text-xs font-bold transition shadow-xs cursor-pointer ${
                isEditMode
                  ? "bg-[#C5A880] text-[#121212] ring-2 ring-white/50 animate-pulse"
                  : "bg-white/10 hover:bg-white/20 text-[#FFF9F0] border border-[#C5A880]/40"
              }`}
              title={isEditMode ? "Switch to Live Customer Preview" : "Enable Text & Image Editor Toolkit"}
            >
              {isEditMode ? (
                <>
                  <Eye className="w-3.5 h-3.5" />
                  <span>Exit Edit Mode</span>
                </>
              ) : (
                <>
                  <Pencil className="w-3.5 h-3.5" />
                  <span>Edit Mode (Toolkit)</span>
                </>
              )}
            </button>

            {isEditMode && (
              <span className="text-[10px] bg-emerald-950/80 text-emerald-300 px-2 py-0.5 rounded border border-emerald-500/40 hidden lg:inline">
                ✨ Click any text to format • Hover images to change or remove
              </span>
            )}

            <button
              type="button"
              onClick={handleResetToDefault}
              className="hidden sm:flex items-center space-x-1 text-[#A89888] hover:text-[#C5A880] transition px-2 py-0.5"
              title="Reset all edits to original Taj defaults"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset</span>
            </button>

            <div className="hidden md:flex items-center space-x-3 text-[11px] border-l border-white/20 pl-3 text-[#D4C3B3]">
              <button
                type="button"
                onClick={() => handleNavigate("home")}
                className="hover:text-[#C5A880] transition"
              >
                Top
              </button>
              <span>•</span>
              <button
                type="button"
                onClick={() => handleNavigate("restaurants")}
                className="hover:text-[#C5A880] transition"
              >
                Restaurants
              </button>
              <span>•</span>
              <button
                type="button"
                onClick={() => handleNavigate("experiences")}
                className="hover:text-[#C5A880] transition"
              >
                Experiences
              </button>
              <span>•</span>
              <button
                type="button"
                onClick={() => handleNavigate("chefs")}
                className="hover:text-[#C5A880] transition"
              >
                Chefs
              </button>
              <span>•</span>
              <button
                type="button"
                onClick={() => handleNavigate("epicure")}
                className="hover:text-[#C5A880] transition"
              >
                Epicure
              </button>
            </div>
          </div>

          {/* Right: Exit / Return to CMS */}
          <div className="flex items-center space-x-2">
            <button
              type="button"
              onClick={onBackToDashboard}
              className="bg-white/10 hover:bg-[#C5A880] hover:text-[#121212] text-[#FFF9F0] px-3 py-1 rounded-full text-xs font-semibold transition cursor-pointer font-sans"
            >
              ← Back to CMS Studio
            </button>
          </div>
        </div>
      )}

      {/* 1. Taj Site Header */}
      <TajSiteHeader
        onNavigate={handleNavigate}
        onOpenBooking={() => handleOpenBooking()}
        headerData={blocksData.header || {}}
        onUpdateHeader={(data) => updateBlock("header", data)}
        previewMode={!isEditMode}
      />

      {/* 2. Hero Section */}
      <TajHeroBlock
        block={blocksData.hero || {}}
        onUpdate={(data) => updateBlock("hero", data)}
        previewMode={!isEditMode}
        onSearch={(filters) => {
          setActiveFilters(filters);
          const el = document.getElementById("taj-restaurants-section");
          if (el) el.scrollIntoView({ behavior: "smooth" });
        }}
        onOpenBooking={() => handleOpenBooking()}
      />

      {/* 3. Signature Restaurants Showcase */}
      <div id="taj-restaurants-section">
        <TajSignatureRestaurantsBlock
          block={blocksData.restaurants || {}}
          onUpdate={(data) => updateBlock("restaurants", data)}
          previewMode={!isEditMode}
          onOpenBookingForRestaurant={(rest) => handleOpenBooking(rest)}
          onExploreMenu={(rest) => handleExploreMenu(rest)}
          activeFilters={activeFilters}
        />
      </div>

      {/* 4. Curated Experiences */}
      <div id="taj-experiences-section">
        <TajCuratedExperiencesBlock
          block={blocksData.experiences || {}}
          onUpdate={(data) => updateBlock("experiences", data)}
          previewMode={!isEditMode}
          onOpenBooking={() => handleOpenBooking()}
        />
      </div>

      {/* 5. Master Chefs Spotlight */}
      <div id="taj-chefs-section">
        <TajMasterChefsBlock
          block={blocksData.chefs || {}}
          onUpdate={(data) => updateBlock("chefs", data)}
          previewMode={!isEditMode}
        />
      </div>

      {/* 6. Epicure Membership & Qmin At-Home Delivery */}
      <div id="taj-epicure-section">
        <TajEpicureMembershipBlock
          block={blocksData.epicure || {}}
          onUpdate={(data) => updateBlock("epicure", data)}
          previewMode={!isEditMode}
        />
      </div>

      {/* 7. Dining FAQ Accordion */}
      <div id="taj-faq-section">
        <TajDiningFaqBlock
          block={blocksData.faq || {}}
          onUpdate={(data) => updateBlock("faq", data)}
          previewMode={!isEditMode}
        />
      </div>

      {/* 8. Taj Luxury Footer */}
      <TajSiteFooter
        footerData={blocksData.footer || {}}
        onUpdateFooter={(data) => updateBlock("footer", data)}
        previewMode={!isEditMode}
        onNavigate={handleNavigate}
      />

      {/* Modals */}
      <TajTableBookingModal
        isOpen={isBookingOpen}
        onClose={() => setIsBookingOpen(false)}
        selectedRestaurant={bookingRestaurant}
        onConfirmBooking={(booking) => {
          showToast(`Table booked at ${booking.restaurant} for ${booking.guests} guests! Ref: ${booking.bookingRef}`);
        }}
      />

      <TajMenuExplorerModal
        restaurant={menuRestaurant}
        isOpen={isMenuOpen}
        onClose={() => setIsMenuOpen(false)}
        onOpenBooking={(rest) => handleOpenBooking(rest)}
      />

    </div>
  );
}
