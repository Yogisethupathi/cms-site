import React, { useState, useMemo, useEffect } from "react";
import { apiGet, apiPut, apiPatch, getStoredAccessToken } from "@shared/utils/apiClient.js";
import {
  Heart,
  Bookmark,
  Monitor,
  Smartphone,
  Eye,
  ArrowRight,
  ExternalLink,
  Sparkles,
  Search,
  Filter,
  Check,
} from "lucide-react";
import BottomMenu from "./ui/bottom-menu.tsx";

// Default prompt presets matching the user's reference screenshot
export const DEFAULT_LIKED_PROMPTS = [
  {
    id: "luxury-wedding-photography",
    title: "Luxury Wedding Photography Portfolio | Aurelius",
    category: "Photography",
    tag: "Photography",
    siteName: "Evermore Photography",
    pageTitle: "Evermore Moments Photography — Capture Stories That Last A Lifetime",
    image: "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1200&q=80",
    desc: "Luxury Indian and destination bridal photography portfolio with stories and editorial grid",
    likes: 0,
    price: "$49",
  },
  {
    id: "aurelius-portfolio",
    title: "Elegant Photography Portfolio Website - Aurelius",
    category: "Portfolio",
    tag: "Portfolio",
    siteName: "Aurelius Studio",
    pageTitle: "Where Moments Become Timeless Memories",
    image: "https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?auto=format&fit=crop&w=1200&q=80",
    desc: "Minimalist dark editorial photography portfolio with immersive gallery transitions",
    likes: 0,
    price: "$39",
  },
  {
    id: "wellness-lifestyle",
    title: "Modern Wellness & Lifestyle Website Template",
    category: "Healthcare",
    tag: "Healthcare",
    siteName: "Calm Wellness",
    pageTitle: "Find your calm. Live your fullest.",
    image: "https://images.unsplash.com/photo-1545205597-3d9d02c29597?auto=format&fit=crop&w=1200&q=80",
    desc: "Clean wellness, yoga sanctuary and holistic lifestyle website template",
    likes: 0,
    price: "$59",
  },
];

export default function FavoritesPage({
  currentUser,
  favoriteIds = [],
  bookmarkedIds = [],
  onToggleFavorite,
  onToggleBookmark,
  onOpenTemplate,
  onNavigateHome,
  onNavigateAccount,
  templates = [],
  showToast = () => {},
}) {
  // Sub-tab: "liked" vs "saved"
  const [filterTab, setFilterTab] = useState("liked"); // "liked" | "saved"

  // Device view mode: "desktop" | "mobile"
  const [deviceMode, setDeviceMode] = useState("desktop");

  // Favorited & Bookmarked templates backed by MongoDB (/api/auth/favorites/templates + /api/preferences)
  const [localFavorites, setLocalFavorites] = useState(() => DEFAULT_LIKED_PROMPTS.map((p) => p.id));
  const [localBookmarks, setLocalBookmarks] = useState([]);

  useEffect(() => {
    if (!getStoredAccessToken()) return;
    apiGet("/api/auth/favorites/templates")
      .then((res) => {
        if (res?.success && Array.isArray(res.favoriteTemplates) && res.favoriteTemplates.length > 0) {
          setLocalFavorites(res.favoriteTemplates);
        }
      })
      .catch(() => {});
    apiGet("/api/preferences")
      .then((res) => {
        const bm = res?.preferences?.ui?.bookmarkedTemplates;
        if (Array.isArray(bm)) setLocalBookmarks(bm);
      })
      .catch(() => {});
  }, []);

  // Merge full template catalog with default liked prompts
  const allKnownTemplates = useMemo(() => {
    const map = new Map();
    // Default presets
    DEFAULT_LIKED_PROMPTS.forEach((p) => map.set(p.id, p));
    // Templates from props
    (templates || []).forEach((t) => {
      if (t && t.id) {
        map.set(t.id, {
          ...t,
          category: t.tag || t.category || "Website",
          image: t.heroImage || t.image || "https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?auto=format&fit=crop&w=1200&q=80",
        });
      }
    });
    return Array.from(map.values());
  }, [templates]);

  // Filter items based on active sub-tab ("liked" or "saved")
  const displayedItems = useMemo(() => {
    const activeIds = filterTab === "liked" ? localFavorites : localBookmarks;
    return allKnownTemplates.filter((item) => activeIds.includes(item.id));
  }, [filterTab, localFavorites, localBookmarks, allKnownTemplates]);

  const handleToggleLike = (e, item) => {
    e.stopPropagation();
    const isCurrentlyLiked = localFavorites.includes(item.id);
    let next;
    if (isCurrentlyLiked) {
      next = localFavorites.filter((id) => id !== item.id);
      showToast(`Removed from liked prompts`);
    } else {
      next = [...localFavorites, item.id];
      showToast(`Added to liked prompts`);
    }
    setLocalFavorites(next);
    if (getStoredAccessToken()) {
      apiPut("/api/auth/favorites/templates", { favoriteTemplates: next }).catch(() => {});
    }
    if (onToggleFavorite) onToggleFavorite(e, item.id);
  };

  const handleToggleSave = (e, item) => {
    e.stopPropagation();
    const isCurrentlySaved = localBookmarks.includes(item.id);
    let next;
    if (isCurrentlySaved) {
      next = localBookmarks.filter((id) => id !== item.id);
      showToast(`Removed from saved prompts`);
    } else {
      next = [...localBookmarks, item.id];
      showToast(`Saved to collection`);
    }
    setLocalBookmarks(next);
    if (getStoredAccessToken()) {
      apiPatch("/api/preferences", { ui: { bookmarkedTemplates: next } }).catch(() => {});
    }
    if (onToggleBookmark) onToggleBookmark(e, item.id);
  };

  const handleLaunchStudio = (item) => {
    if (onOpenTemplate) {
      onOpenTemplate(item);
    } else if (typeof window !== "undefined") {
      window.location.hash = "#editor";
    }
  };

  return (
    <div className="min-h-screen bg-[#fafbfc] text-[#0f172a] flex flex-col font-sans selection:bg-[#c6f002] selection:text-black antialiased relative">
      {/* ─────────────────────────────────────────────────────────────
          1. TOP NAVIGATION BAR
         ───────────────────────────────────────────────────────────── */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200/80 px-4 sm:px-8 py-3.5">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          {/* Brand */}
          <button
            type="button"
            onClick={onNavigateHome}
            className="flex items-center cursor-pointer focus:outline-none group"
            title="Return to Sites"
          >
            <span className="font-extrabold text-base sm:text-lg tracking-tight text-slate-900 font-sans group-hover:text-blue-600 transition-colors">
              Sites
            </span>
          </button>

          {/* Quick link back to Home / Templates */}
          <button
            type="button"
            onClick={onNavigateHome}
            className="text-xs font-semibold text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200/80 px-3 py-1.5 rounded-xl border border-slate-200 transition-all cursor-pointer"
          >
            Browse All Templates
          </button>
        </div>
      </header>

      {/* ─────────────────────────────────────────────────────────────
          2. PAGE HERO & FILTER CONTROLS
         ───────────────────────────────────────────────────────────── */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-8 py-8 sm:py-10 pb-36">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-8">
          <div>
            {/* Title & Pill Switcher */}
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold font-heading text-slate-900 tracking-tight">
                {filterTab === "liked" ? "Liked Prompts" : "Saved Prompts"}
              </h1>

              {/* Segmented Pill Switcher [ Saved | Liked ] */}
              <div className="inline-flex items-center bg-slate-100 p-1 rounded-full border border-slate-200 text-xs font-semibold text-slate-600 shadow-2xs">
                <button
                  type="button"
                  onClick={() => setFilterTab("saved")}
                  className={`flex items-center gap-1.5 px-3 py-1 rounded-full transition-all cursor-pointer ${
                    filterTab === "saved"
                      ? "bg-white text-slate-900 shadow-xs font-bold"
                      : "text-slate-500 hover:text-slate-900"
                  }`}
                >
                  <Bookmark
                    className={`w-3.5 h-3.5 ${
                      filterTab === "saved"
                        ? "text-amber-500 fill-amber-500"
                        : "text-slate-400"
                    }`}
                  />
                  <span>Saved</span>
                </button>

                <button
                  type="button"
                  onClick={() => setFilterTab("liked")}
                  className={`flex items-center gap-1.5 px-3 py-1 rounded-full transition-all cursor-pointer ${
                    filterTab === "liked"
                      ? "bg-white text-slate-900 shadow-xs font-bold"
                      : "text-slate-500 hover:text-slate-900"
                  }`}
                >
                  <Heart
                    className={`w-3.5 h-3.5 ${
                      filterTab === "liked"
                        ? "text-rose-500 fill-rose-500"
                        : "text-slate-400"
                    }`}
                  />
                  <span>Liked</span>
                </button>
              </div>
            </div>

            {/* Subtitle counter */}
            <p className="text-xs sm:text-sm text-slate-500 mt-1.5 font-medium">
              Showing {displayedItems.length} of {displayedItems.length}{" "}
              {filterTab === "liked" ? "liked" : "saved"} prompts
            </p>
          </div>

          {/* Right: Device View Toggle Switcher [ 🖥️ | 📱 ] */}
          <div className="flex items-center self-start sm:self-center">
            <div className="inline-flex items-center bg-white p-1 rounded-xl border border-slate-200/90 shadow-2xs gap-1">
              <button
                type="button"
                onClick={() => setDeviceMode("desktop")}
                className={`p-2 rounded-lg transition-all cursor-pointer ${
                  deviceMode === "desktop"
                    ? "bg-blue-600 text-white font-bold shadow-sm shadow-blue-500/25"
                    : "text-slate-400 hover:text-slate-700 hover:bg-slate-50"
                }`}
                title="Desktop View"
              >
                <Monitor className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => setDeviceMode("mobile")}
                className={`p-2 rounded-lg transition-all cursor-pointer ${
                  deviceMode === "mobile"
                    ? "bg-blue-600 text-white font-bold shadow-sm shadow-blue-500/25"
                    : "text-slate-400 hover:text-slate-700 hover:bg-slate-50"
                }`}
                title="Mobile View"
              >
                <Smartphone className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* ─────────────────────────────────────────────────────────────
            3. CARDS GRID
           ───────────────────────────────────────────────────────────── */}
        {displayedItems.length === 0 ? (
          <div className="py-20 text-center bg-white border border-slate-200/80 rounded-3xl p-8 shadow-xs max-w-lg mx-auto">
            <div className="w-16 h-16 rounded-2xl bg-slate-100 flex items-center justify-center mx-auto mb-4 text-slate-400">
              {filterTab === "liked" ? (
                <Heart className="w-8 h-8 text-rose-400" />
              ) : (
                <Bookmark className="w-8 h-8 text-amber-400" />
              )}
            </div>
            <h3 className="text-xl sm:text-2xl font-bold font-heading text-slate-900 mb-1 tracking-tight">
              No {filterTab === "liked" ? "liked" : "saved"} prompts yet
            </h3>
            <p className="text-xs sm:text-sm text-slate-500 max-w-xs mx-auto mb-6 leading-relaxed font-body">
              Explore our curated library and tap the heart icon on any template to pin it here.
            </p>
            <button
              type="button"
              onClick={onNavigateHome}
              className="py-2.5 px-5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs transition-all shadow-xs cursor-pointer inline-flex items-center gap-2"
            >
              <span>Explore Templates</span>
              <ArrowRight className="w-3.5 h-3.5 text-blue-400" />
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {displayedItems.map((item) => {
              const isLiked = localFavorites.includes(item.id);
              const isSaved = localBookmarks.includes(item.id);

              return (
                <div
                  key={item.id}
                  className="group bg-white border border-slate-200/90 rounded-2xl overflow-hidden shadow-2xs hover:shadow-xl transition-all duration-300 flex flex-col relative"
                >
                  {/* Browser Window Header Chrome */}
                  <div className="px-3.5 py-2 bg-slate-100/70 border-b border-slate-200/60 flex items-center justify-between text-slate-400">
                    <div className="flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-rose-400/80 inline-block" />
                      <span className="w-2.5 h-2.5 rounded-full bg-amber-400/80 inline-block" />
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-400/80 inline-block" />
                    </div>
                    <span className="text-[10px] font-mono text-slate-400 truncate max-w-[140px]">
                      {item.siteName?.toLowerCase().replace(/\s+/g, "") || "preview"}.internal
                    </span>
                  </div>

                  {/* Preview Image Frame */}
                  <div
                    className={`relative overflow-hidden bg-slate-900 transition-all ${
                      deviceMode === "mobile"
                        ? "aspect-[4/3] sm:aspect-[3/4] max-h-[360px]"
                        : "aspect-[16/10]"
                    }`}
                  >
                    <img
                      src={item.image}
                      alt={item.title}
                      width="480"
                      height="360"
                      loading="lazy"
                      style={{ aspectRatio: item.isVertical ? "3 / 4" : "16 / 10" }}
                      className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
                    />

                    {/* Top Right Floating Badges (Heart count & Bookmark) */}
                    <div className="absolute top-3 right-3 z-20 flex items-center gap-1.5">
                      {/* Heart Like Badge */}
                      <button
                        type="button"
                        onClick={(e) => handleToggleLike(e, item)}
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold shadow-md transition-all cursor-pointer ${
                          isLiked
                            ? "bg-rose-500 hover:bg-rose-600 text-white"
                            : "bg-white/90 hover:bg-white text-slate-700"
                        }`}
                        title={isLiked ? "Unlike prompt" : "Like prompt"}
                      >
                        <Heart
                          className={`w-3.5 h-3.5 ${
                            isLiked ? "fill-white text-white" : "text-rose-500"
                          }`}
                        />
                        <span>{item.likes || 0}</span>
                      </button>

                      {/* Bookmark Button */}
                      <button
                        type="button"
                        onClick={(e) => handleToggleSave(e, item)}
                        className={`w-7 h-7 rounded-full flex items-center justify-center shadow-md transition-all cursor-pointer ${
                          isSaved
                            ? "bg-amber-500 text-white"
                            : "bg-white/90 hover:bg-white text-slate-700"
                        }`}
                        title={isSaved ? "Remove bookmark" : "Save bookmark"}
                      >
                        <Bookmark
                          className={`w-3.5 h-3.5 ${
                            isSaved ? "fill-white text-white" : "text-slate-600"
                          }`}
                        />
                      </button>
                    </div>

                    {/* Hover Overlay with Preview & Edit in Studio */}
                    <div className="absolute inset-0 bg-slate-950/40 backdrop-blur-2xs opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center justify-center gap-2.5 p-4 z-20">
                      <button
                        type="button"
                        onClick={() => handleLaunchStudio(item)}
                        className="px-3.5 py-2 rounded-xl bg-white hover:bg-slate-100 text-slate-900 text-xs font-bold flex items-center gap-1.5 shadow-lg transition-transform active:scale-95 cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Preview</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleLaunchStudio(item)}
                        className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-lg transition-transform active:scale-95 cursor-pointer"
                      >
                        <span>Edit in Studio</span>
                        <ArrowRight className="w-3.5 h-3.5 text-blue-200" />
                      </button>
                    </div>
                  </div>

                  {/* Bottom Metadata */}
                  <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between bg-white">
                    <div>
                      <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                        {item.category || item.tag || "Photography"}
                      </div>
                      <h3
                        onClick={() => handleLaunchStudio(item)}
                        className="text-base sm:text-lg font-bold font-heading text-slate-900 group-hover:text-blue-600 transition-colors line-clamp-1 cursor-pointer tracking-tight"
                        title={item.title}
                      >
                        {item.title}
                      </h3>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      {/* ─────────────────────────────────────────────────────────────
          4. FOOTER
         ───────────────────────────────────────────────────────────── */}
      <footer className="w-full bg-white border-t border-slate-200/80 py-8 px-4 text-center mt-auto">
        <div className="max-w-7xl mx-auto flex flex-col items-center gap-4">
          {/* Centered Brand */}
          <div className="flex flex-col items-center">
            <div className="font-bold text-sm tracking-tight text-slate-900">
              Sites
            </div>
          </div>

          {/* Links */}
          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-xs text-slate-500 font-medium">
            <button
              type="button"
              onClick={onNavigateHome}
              className="hover:text-slate-900 cursor-pointer"
            >
              About
            </button>
            <span>&bull;</span>
            <button
              type="button"
              onClick={onNavigateHome}
              className="hover:text-slate-900 cursor-pointer"
            >
              How to Use
            </button>
            <span>&bull;</span>
            <a href="#contact" className="hover:text-slate-900 cursor-pointer">
              Contact
            </a>
            <span>&bull;</span>
            <span className="hover:text-slate-900 cursor-pointer">Terms</span>
            <span>&bull;</span>
            <span className="hover:text-slate-900 cursor-pointer">Privacy Policy</span>
            <span>&bull;</span>
            <span className="hover:text-slate-900 cursor-pointer">Payment Policy</span>
            <span>&bull;</span>
            <span className="hover:text-slate-900 cursor-pointer">Refund Policy</span>
          </div>

          {/* Copyright */}
          <p className="text-[11px] text-slate-400 mt-1">
            &copy; 2026 Sites. All rights reserved.
          </p>
        </div>
      </footer>

      {/* ─────────────────────────────────────────────────────────────
          5. FIXED FLOATING BOTTOM MENU (with Heart Tab Active)
         ───────────────────────────────────────────────────────────── */}
      <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 pointer-events-auto">
        <BottomMenu
          onNewBlankSite={onNavigateHome}
          onOpenCanva={onNavigateHome}
          onNavigateHome={onNavigateHome}
          onNavigateAccount={onNavigateAccount}
          onNavigateFavorites={() => setFilterTab("liked")}
          onNavigateSaved={() => setFilterTab("saved")}
          activeNav={filterTab === "saved" ? "saved" : "like"}
          savedTemplateIds={localBookmarks}
          likedTemplateIds={localFavorites}
          templates={templates}
          onOpenTemplate={onOpenTemplate}
          currentUser={currentUser}
          onContact={() => {
            if (typeof window !== "undefined") {
              window.location.hash = "#contact";
            }
          }}
        />
      </div>
    </div>
  );
}
