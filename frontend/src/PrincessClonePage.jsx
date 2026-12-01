import React, { useState, useEffect, useMemo } from "react";
import { apiGet, apiPost, getStoredAccessToken } from "@shared/utils/apiClient.js";
import {
  PRINCESS_THEMES,
  DEFAULT_PRINCESS_THEME,
  getPrincessTheme,
  generatePrincessThemeCss
} from "./components/princessJewelsThemes.js";
import PrincessThemeSelector, {
  PrincessTopBarThemeButton
} from "./components/PrincessThemeSelector.jsx";
import {
  PrincessSiteHeader,
  PrincessHeroBlock,
  PrincessTreatDelightsBlock,
  PrincessCategoriesBlock,
  PrincessWorldBlock,
  PrincessTrendingBlock,
  PrincessStrikingStylesBlock,
  PrincessRareTimelessBlock,
  PrincessRealBridesBlock,
  PrincessAssuranceBlock,
  PrincessAtelierFilmBlock,
  PrincessSanctuarySpotlightBlock,
  PrincessMilestonesBlock,
  PrincessFlashSaleBlock,
  PrincessFaqBlock,
  PrincessVipNewsletterBlock,
  PrincessSiteFooter,
  PrincessQuickViewModal,
  PrincessRentalBookingModal,
  PrincessCartDrawer,
  PrincessSearchModal,
  PrincessProductCard,
  formatPrice,
  PRINCESS_ASSETS,
  CURRENCY_RATES
} from "./components/PrincessTemplateBlocks.jsx";
import { PRINCESS_PRODUCTS } from "./components/princessProductsData.js";
import {
  Heart, ShoppingBag, ArrowRight, ShieldCheck, Check, Star, Filter,
  Phone, Mail, MapPin, Calendar, Clock, Crown, Sparkles, ChevronRight,
  ChevronLeft, X, Lock, Eye, Download, UserCheck, HelpCircle, Pencil, RotateCcw
} from "lucide-react";

/**
 * PrincessClonePage
 * Full-fidelity, standalone, 100% pixel-perfect clone of https://princess-jewelery.netlify.app/
 * "PRINCESS | Luxury Indian Bridal Jewellery & Heirloom Rentals"
 */
export default function PrincessClonePage({ onBackToDashboard }) {
  const [currentPage, setCurrentPage] = useState("home");
  const [selectedProductSlug, setSelectedProductSlug] = useState("royal-heritage-temple-haram");
  const [selectedCurrency, setSelectedCurrency] = useState("INR");
  const [cartItems, setCartItems] = useState([]);
  const [wishlistMap, setWishlistMap] = useState({});
  const [shopFilter, setShopFilter] = useState({
    category: "all",
    subcategory: null,
    type: "ALL",
    maxPrice: 30000,
    search: ""
  });
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState(null);
  const [rentalModalProduct, setRentalModalProduct] = useState(null);
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [lastOrderId, setLastOrderId] = useState("PJ-2026-00124");
  const [toastMessage, setToastMessage] = useState(null);
  const [isEditMode, setIsEditMode] = useState(false);

  // Active Royal Atelier Theme
  const [activeThemeId, setActiveThemeId] = useState(() => {
    try {
      const savedTheme = localStorage.getItem("princess_jewels_theme");
      if (savedTheme && PRINCESS_THEMES.some((t) => t.id === savedTheme)) {
        return savedTheme;
      }
    } catch {
      // ignore
    }
    return DEFAULT_PRINCESS_THEME.id;
  });

  const activeTheme = useMemo(() => getPrincessTheme(activeThemeId), [activeThemeId]);
  const themeCss = useMemo(() => generatePrincessThemeCss(activeTheme), [activeTheme]);

  const handleSelectTheme = (newThemeId) => {
    setActiveThemeId(newThemeId);
    try {
      localStorage.setItem("princess_jewels_theme", newThemeId);
    } catch {
      // ignore
    }
    const themeObj = getPrincessTheme(newThemeId);
    showToast(`✨ Royal Theme Applied: ${themeObj.name} (${themeObj.subtitle})`);
  };

  const [blocksData, setBlocksData] = useState({});

  useEffect(() => {
    if (!getStoredAccessToken()) return;
    apiGet("/api/sync/bootstrap")
      .then((res) => {
        const raw = res?.items?.princess_jewels_blocks;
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
          changes: [{ op: "set", key: "princess_jewels_blocks", value: JSON.stringify(next) }],
        }).catch(() => {});
      }
      return next;
    });
  };

  // Set document title and fonts
  useEffect(() => {
    document.title = "PRINCESS | Luxury Indian Bridal Jewellery & Heirloom Rentals";

    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href =
      "https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,300..900;1,9..144,300..900&family=Playfair+Display:ital,wght@0,500;0,600;0,700;0,800;1,400;1,600;1,700&family=Poppins:ital,wght@0,300;0,400;0,500;0,600;0,700;0,800;1,400&display=swap";
    document.head.appendChild(link);

    return () => {
      if (link.parentNode) link.parentNode.removeChild(link);
    };
  }, []);

  useEffect(() => {
    const handleOpenDrawer = () => setIsCartOpen(true);
    window.addEventListener("open_site_cart_drawer", handleOpenDrawer);
    return () => window.removeEventListener("open_site_cart_drawer", handleOpenDrawer);
  }, []);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const handleNavigate = (page, params = {}) => {
    if (params.slug) setSelectedProductSlug(params.slug);
    if (params.category || params.type || params.maxPrice) {
      setShopFilter((prev) => ({
        ...prev,
        category: params.category || "all",
        subcategory: params.subcategory || null,
        type: params.type || "ALL",
        maxPrice: params.maxPrice || 30000
      }));
    }
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const addToCart = (product) => {
    setCartItems((prev) => {
      const existing = prev.find((item) => !item.isRental && item.product.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.id === existing.id ? { ...item, quantity: (item.quantity || 1) + 1 } : item
        );
      }
      return [
        ...prev,
        {
          id: `${product.id}-sale-${Date.now()}`,
          product,
          quantity: 1,
          isRental: false
        }
      ];
    });
    setIsCartOpen(true);
    showToast(`Added ${product.name} to your shopping bag!`);
  };

  const addRentalToCart = (rentalData) => {
    setCartItems((prev) => [
      ...prev,
      {
        id: `${rentalData.product.id}-rental-${Date.now()}`,
        product: rentalData.product,
        quantity: 1,
        isRental: true,
        startDate: rentalData.startDate,
        endDate: rentalData.endDate,
        rentalDays: rentalData.rentalDays,
        dailyRate: rentalData.dailyRate,
        rentalFee: rentalData.rentalFee,
        securityDeposit: rentalData.securityDeposit
      }
    ]);
    setIsCartOpen(true);
    showToast(`Reserved ${rentalData.product.name} for ${rentalData.rentalDays} days rental!`);
  };

  const toggleWishlist = (product) => {
    setWishlistMap((prev) => {
      const next = { ...prev };
      if (next[product.id]) {
        delete next[product.id];
        showToast(`Removed from Wishlist`);
      } else {
        next[product.id] = product;
        showToast(`Saved to Wishlist!`);
      }
      return next;
    });
  };

  const removeFromCart = (id) => {
    setCartItems((prev) => prev.filter((item, idx) => item.id !== id && idx !== id));
  };

  // Find active product for details
  const activeProduct = PRINCESS_PRODUCTS.find((p) => p.slug === selectedProductSlug) || PRINCESS_PRODUCTS[0];

  return (
    <div
      className={`min-h-screen princess-theme-wrapper font-sans antialiased selection:bg-[#480930] selection:text-[#FFF9F0] ${
        activeTheme.isDark ? "theme-dark" : "theme-light"
      }`}
      style={{
        backgroundColor: activeTheme.colors.bg,
        color: activeTheme.colors.text,
      }}
    >
      {/* Dynamic Theme Stylesheet for 100% theme coverage */}
      <style dangerouslySetInnerHTML={{ __html: themeCss }} />
      
      {/* CMS Top Bar for Pairing */}
      {onBackToDashboard && (
        <div className="bg-[#480930] text-white px-4 py-2 text-xs flex items-center justify-between sticky top-0 z-50 border-b border-black/30 shadow-md">
          <div className="flex items-center gap-2">
            <span className="font-bold tracking-wider uppercase text-[#E3C77A]">Princess Authentic Clone</span>
            <span className="hidden sm:inline text-white/70">| Cloned from princess-jewelery.netlify.app</span>
          </div>

          {/* Center: Edit Mode, Theme Selector & Page Shortcuts */}
          <div className="flex items-center space-x-3 text-[11px]">
            {/* Top Bar Theme Selector Dropdown */}
            <PrincessTopBarThemeButton
              activeThemeId={activeThemeId}
              onSelectTheme={handleSelectTheme}
              headerData={blocksData.header || {}}
              onUpdateHeader={(val) => updateBlock("header", val)}
            />

            {/* Edit Mode Toggle Button */}
            <button
              type="button"
              onClick={() => setIsEditMode(!isEditMode)}
              className={`flex items-center space-x-1.5 px-3 py-1 rounded-full text-xs font-bold transition shadow-xs cursor-pointer ${
                isEditMode
                  ? "bg-[#C49A45] text-[#2F1E10] ring-2 ring-white/50 animate-pulse"
                  : "bg-white/20 hover:bg-white/30 text-white"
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
              <span className="text-[10px] bg-emerald-900/60 text-emerald-300 px-2 py-0.5 rounded border border-emerald-500/30 hidden lg:inline">
                ✨ Click any text to format • Click photos to change or remove
              </span>
            )}

            <div className="hidden md:flex items-center space-x-3 text-[11px] border-l border-white/20 pl-3">
              <button type="button" onClick={() => handleNavigate("home")} className={`hover:text-[#E3C77A] ${currentPage === "home" ? "text-[#E3C77A] font-bold" : "text-white/80"}`}>
                Home
              </button>
              <span className="text-white/40">•</span>
              <button type="button" onClick={() => handleNavigate("shop")} className={`hover:text-[#E3C77A] ${currentPage === "shop" ? "text-[#E3C77A] font-bold" : "text-white/80"}`}>
                Shop Catalog
              </button>
              <span className="text-white/40">•</span>
              <button type="button" onClick={() => handleNavigate("shop", { type: "RENTAL" })} className={`hover:text-[#E3C77A] ${shopFilter.type === "RENTAL" && currentPage === "shop" ? "text-[#E3C77A] font-bold" : "text-white/80"}`}>
                Rental Sanctuary
              </button>
              <span className="text-white/40">•</span>
              <button type="button" onClick={() => handleNavigate("about")} className={`hover:text-[#E3C77A] ${currentPage === "about" ? "text-[#E3C77A] font-bold" : "text-white/80"}`}>
                About
              </button>
              <span className="text-white/40">•</span>
              <button type="button" onClick={() => handleNavigate("contact")} className={`hover:text-[#E3C77A] ${currentPage === "contact" ? "text-[#E3C77A] font-bold" : "text-white/80"}`}>
                Showroom
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={onBackToDashboard}
            className="bg-black/40 hover:bg-black text-[#E3C77A] px-3 py-1 rounded text-xs font-semibold uppercase tracking-wider transition-colors border border-[#C49A45]/30 cursor-pointer"
          >
            ← Back to CMS Dashboard
          </button>
        </div>
      )}

      {/* Official Sticky Header */}
      <PrincessSiteHeader
        siteName="Princess Jewels"
        onNavigate={handleNavigate}
        onOpenSearch={() => setIsSearchOpen(true)}
        onOpenMobileMenu={() => setIsMobileMenuOpen(true)}
        onOpenCart={() => setIsCartOpen(true)}
        onOpenWishlist={() => handleNavigate("wishlist")}
        cartCount={cartItems.length}
        wishlistCount={Object.keys(wishlistMap).length}
        selectedCurrency={selectedCurrency}
        onCurrencyChange={setSelectedCurrency}
        previewMode={!isEditMode}
        headerData={blocksData.header || {}}
        onUpdateHeader={(val) => updateBlock("header", val)}
      />

      {/* Main View Switcher */}
      <main className="min-h-[70vh]">
        {currentPage === "home" && (
          <div>
            <PrincessHeroBlock
              block={blocksData.hero || {}}
              onUpdate={(val) => updateBlock("hero", val)}
              previewMode={!isEditMode}
              onNavigate={handleNavigate}
            />
            <PrincessTreatDelightsBlock
              block={blocksData.treatDelights || {}}
              onUpdate={(val) => updateBlock("treatDelights", val)}
              previewMode={!isEditMode}
              onNavigate={handleNavigate}
            />
            <PrincessCategoriesBlock
              block={blocksData.categories || {}}
              onUpdate={(val) => updateBlock("categories", val)}
              previewMode={!isEditMode}
              onNavigate={handleNavigate}
            />
            <PrincessWorldBlock
              block={blocksData.world || {}}
              onUpdate={(val) => updateBlock("world", val)}
              previewMode={!isEditMode}
              onNavigate={handleNavigate}
            />
            <PrincessTrendingBlock
              block={blocksData.trending || {}}
              onUpdate={(val) => updateBlock("trending", val)}
              previewMode={!isEditMode}
              onNavigate={handleNavigate}
              onOpenQuickView={setQuickViewProduct}
              onOpenRentalModal={setRentalModalProduct}
              onAddToCart={addToCart}
              onToggleWishlist={toggleWishlist}
              wishlistMap={wishlistMap}
              selectedCurrency={selectedCurrency}
            />
            <PrincessStrikingStylesBlock
              block={blocksData.strikingStyles || {}}
              onUpdate={(val) => updateBlock("strikingStyles", val)}
              previewMode={!isEditMode}
              onNavigate={handleNavigate}
            />
            <PrincessRareTimelessBlock
              block={blocksData.rareTimeless || {}}
              onUpdate={(val) => updateBlock("rareTimeless", val)}
              previewMode={!isEditMode}
              onNavigate={handleNavigate}
            />
            <PrincessRealBridesBlock
              block={blocksData.realBrides || {}}
              onUpdate={(val) => updateBlock("realBrides", val)}
              previewMode={!isEditMode}
              onNavigate={handleNavigate}
            />
            <PrincessAssuranceBlock
              block={blocksData.assurance || {}}
              onUpdate={(val) => updateBlock("assurance", val)}
              previewMode={!isEditMode}
            />
            <PrincessAtelierFilmBlock
              block={blocksData.atelierFilm || {}}
              onUpdate={(val) => updateBlock("atelierFilm", val)}
              previewMode={!isEditMode}
              onNavigate={handleNavigate}
            />
            <PrincessSanctuarySpotlightBlock
              block={blocksData.sanctuarySpotlight || {}}
              onUpdate={(val) => updateBlock("sanctuarySpotlight", val)}
              previewMode={!isEditMode}
            />
            <PrincessMilestonesBlock
              block={blocksData.milestones || {}}
              onUpdate={(val) => updateBlock("milestones", val)}
              previewMode={!isEditMode}
              onNavigate={handleNavigate}
            />
            <PrincessFlashSaleBlock
              block={blocksData.flashSale || {}}
              onUpdate={(val) => updateBlock("flashSale", val)}
              previewMode={!isEditMode}
              onNavigate={handleNavigate}
              onOpenQuickView={setQuickViewProduct}
              onOpenRentalModal={setRentalModalProduct}
              onAddToCart={addToCart}
              onToggleWishlist={toggleWishlist}
              wishlistMap={wishlistMap}
              selectedCurrency={selectedCurrency}
            />
            <PrincessFaqBlock
              block={blocksData.faq || {}}
              onUpdate={(val) => updateBlock("faq", val)}
              previewMode={!isEditMode}
            />
            <PrincessVipNewsletterBlock
              block={blocksData.vipNewsletter || {}}
              onUpdate={(val) => updateBlock("vipNewsletter", val)}
              previewMode={!isEditMode}
            />
          </div>
        )}

        {/* SHOP CATALOG VIEW */}
        {currentPage === "shop" && (
          <PrincessShopView
            filter={shopFilter}
            onFilterChange={setShopFilter}
            onNavigate={handleNavigate}
            onOpenQuickView={setQuickViewProduct}
            onOpenRentalModal={setRentalModalProduct}
            onAddToCart={addToCart}
            onToggleWishlist={toggleWishlist}
            wishlistMap={wishlistMap}
            selectedCurrency={selectedCurrency}
          />
        )}

        {/* PRODUCT DETAIL VIEW */}
        {currentPage === "product-detail" && (
          <PrincessProductDetailView
            product={activeProduct}
            onNavigate={handleNavigate}
            onOpenRentalModal={setRentalModalProduct}
            onAddToCart={addToCart}
            onToggleWishlist={toggleWishlist}
            isWishlisted={!!wishlistMap[activeProduct.id]}
            selectedCurrency={selectedCurrency}
          />
        )}

        {/* WISHLIST VIEW */}
        {currentPage === "wishlist" && (
          <PrincessWishlistView
            wishlistMap={wishlistMap}
            onNavigate={handleNavigate}
            onAddToCart={addToCart}
            onToggleWishlist={toggleWishlist}
            selectedCurrency={selectedCurrency}
          />
        )}

        {/* CHECKOUT VIEW */}
        {currentPage === "checkout" && (
          <PrincessCheckoutView
            cartItems={cartItems}
            appliedCoupon={appliedCoupon}
            selectedCurrency={selectedCurrency}
            onSuccessOrder={(orderId) => {
              setLastOrderId(orderId);
              setCartItems([]);
              setCurrentPage("order-confirmation");
            }}
            onBackToShop={() => handleNavigate("shop")}
          />
        )}

        {/* ORDER CONFIRMATION VIEW */}
        {currentPage === "order-confirmation" && (
          <PrincessOrderConfirmationView
            orderId={lastOrderId}
            onBackToHome={() => handleNavigate("home")}
          />
        )}

        {/* ABOUT VIEW */}
        {currentPage === "about" && (
          <PrincessAboutView onNavigate={handleNavigate} />
        )}

        {/* CONTACT VIEW */}
        {currentPage === "contact" && (
          <PrincessContactView onNavigate={handleNavigate} />
        )}

        {/* ADMIN COMMAND CENTER */}
        {currentPage === "admin" && (
          <PrincessAdminView onNavigate={handleNavigate} />
        )}
      </main>

      {/* Royal Luxury Footer */}
      <PrincessSiteFooter
        onNavigate={handleNavigate}
        previewMode={!isEditMode}
        footerData={blocksData.footer || {}}
        onUpdateFooter={(val) => updateBlock("footer", val)}
      />

      {/* Quick View Modal */}
      <PrincessQuickViewModal
        product={quickViewProduct}
        isOpen={!!quickViewProduct}
        onClose={() => setQuickViewProduct(null)}
        onOpenRentalModal={setRentalModalProduct}
        onAddToCart={addToCart}
        onNavigateToDetail={(slug) => handleNavigate("product-detail", { slug })}
        selectedCurrency={selectedCurrency}
        block={blocksData.quickView || {}}
        onUpdate={(val) => updateBlock("quickView", val)}
        previewMode={!isEditMode}
      />

      {/* Rental Booking Modal */}
      <PrincessRentalBookingModal
        product={rentalModalProduct}
        isOpen={!!rentalModalProduct}
        onClose={() => setRentalModalProduct(null)}
        onConfirmRental={addRentalToCart}
        selectedCurrency={selectedCurrency}
      />

      {/* Shopping Bag Slide-Over Drawer */}
      <PrincessCartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cartItems={cartItems}
        onRemove={removeFromCart}
        onNavigateToCheckout={() => {
          setIsCartOpen(false);
          handleNavigate("checkout");
        }}
        onNavigateToShop={() => {
          setIsCartOpen(false);
          handleNavigate("shop");
        }}
        appliedCoupon={appliedCoupon}
        onApplyCoupon={(c) => {
          setAppliedCoupon(c);
          showToast(`Coupon ${c} Applied!`);
        }}
        onRemoveCoupon={() => {
          setAppliedCoupon(null);
          showToast(`Coupon Removed`);
        }}
        selectedCurrency={selectedCurrency}
      />

      {/* Search Modal */}
      <PrincessSearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        onSelectProduct={(slug) => handleNavigate("product-detail", { slug })}
      />

      {/* Toast Notification Banner */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#480930] text-[#FFF9F0] px-5 py-3 rounded-2xl shadow-2xl border border-[#C49A45]/40 flex items-center space-x-3 animate-bounce">
          <Sparkles className="w-5 h-5 text-[#E3C77A]" />
          <span className="text-xs font-semibold">{toastMessage}</span>
        </div>
      )}

      {/* Floating Atelier Theme Switcher Dock */}
      <PrincessThemeSelector
        activeThemeId={activeThemeId}
        onSelectTheme={handleSelectTheme}
        showFloatingDock={true}
      />

    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// SUB-PAGE: SHOP VIEW
// ─────────────────────────────────────────────────────────────
function PrincessShopView({
  filter,
  onFilterChange,
  onNavigate,
  onOpenQuickView,
  onOpenRentalModal,
  onAddToCart,
  onToggleWishlist,
  wishlistMap,
  selectedCurrency
}) {
  const categories = [
    { id: "all", label: "All Items" },
    { id: "bridal", label: "Bridal Sets" },
    { id: "necklaces", label: "Necklaces & Harams" },
    { id: "bangles", label: "Bangles & Kadas" },
    { id: "accessories", label: "Earrings & Jhumkas" },
  ];

  const filtered = PRINCESS_PRODUCTS.filter((p) => {
    if (filter.category !== "all" && p.category !== filter.category) return false;
    if (filter.subcategory && p.subcategory !== filter.subcategory) return false;
    if (filter.type === "RENTAL" && p.type !== "RENTAL") return false;
    if (filter.type === "SALE" && p.type !== "SALE") return false;
    if (p.price > filter.maxPrice) return false;
    return true;
  });

  return (
    <div className="py-10 bg-[#FAF6EE]">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        
        {/* Breadcrumb & Title */}
        <div className="border-b border-[#EAE3D2] pb-6">
          <div className="flex items-center space-x-2 text-xs text-neutral-500 mb-2">
            <button type="button" onClick={() => onNavigate("home")} className="hover:text-[#480930]">Home</button>
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="text-[#480930] font-semibold">Jewellery Catalogue</span>
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#480930]">
            Royal Bridal Catalogue & Rentals
          </h1>
          <p className="text-xs sm:text-sm text-[#7A6B60] mt-1 font-light">
            Showing {filtered.length} authentic hand-crafted 22K antique matte gold heirlooms
          </p>
        </div>

        {/* Filter Bar */}
        <div className="bg-white rounded-2xl p-4 sm:p-6 border border-[#E3D8C3] shadow-xs flex flex-wrap items-center justify-between gap-4">
          
          {/* Category Tabs */}
          <div className="flex flex-wrap gap-2">
            {categories.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => onFilterChange({ ...filter, category: c.id, subcategory: null })}
                className={`text-xs font-semibold px-4 py-2 rounded-full transition ${filter.category === c.id ? "bg-[#480930] text-[#FFF9F0]" : "bg-[#FAF8F5] text-neutral-700 hover:bg-[#EAE3D2]"}`}
              >
                {c.label}
              </button>
            ))}
          </div>

          {/* Type Toggle: All vs Buy vs Rental */}
          <div className="flex items-center space-x-2 bg-[#FAF8F5] p-1 rounded-xl border border-neutral-200 text-xs font-semibold">
            {["ALL", "SALE", "RENTAL"].map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => onFilterChange({ ...filter, type: t })}
                className={`px-3 py-1.5 rounded-lg transition ${filter.type === t ? "bg-[#480930] text-[#FFF9F0]" : "text-neutral-600 hover:text-black"}`}
              >
                {t === "ALL" ? "All Jewellery" : t === "SALE" ? "Purchase" : "Rental Sanctuaries"}
              </button>
            ))}
          </div>
        </div>

        {/* Product Cards Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-7 lg:gap-8">
          {filtered.map((prod) => (
            <PrincessProductCard
              key={prod.id}
              product={prod}
              onNavigate={onNavigate}
              onOpenQuickView={onOpenQuickView}
              onOpenRentalModal={onOpenRentalModal}
              onAddToCart={onAddToCart}
              onToggleWishlist={onToggleWishlist}
              isWishlisted={!!wishlistMap[prod.id]}
              selectedCurrency={selectedCurrency}
            />
          ))}
        </div>

      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// SUB-PAGE: PRODUCT DETAIL VIEW
// ─────────────────────────────────────────────────────────────
function PrincessProductDetailView({
  product,
  onNavigate,
  onOpenRentalModal,
  onAddToCart,
  onToggleWishlist,
  isWishlisted,
  selectedCurrency
}) {
  const [selectedImg, setSelectedImg] = useState(0);
  const isRental = product.type === "RENTAL";
  const images = product.images || [];

  return (
    <div className="py-10 bg-[#FAF6EE]">
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        
        {/* Breadcrumb */}
        <div className="flex items-center space-x-2 text-xs text-neutral-500">
          <button type="button" onClick={() => onNavigate("home")} className="hover:text-[#480930]">Home</button>
          <ChevronRight className="w-3.5 h-3.5" />
          <button type="button" onClick={() => onNavigate("shop")} className="hover:text-[#480930]">Shop</button>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="text-[#480930] font-semibold">{product.name}</span>
        </div>

        {/* 2-Column Product Showcase */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-12 bg-white rounded-3xl p-6 sm:p-10 border border-[#E3D8C3] shadow-sm">
          
          {/* Left: Gallery */}
          <div className="md:col-span-6 space-y-4">
            <div className="aspect-square w-full rounded-2xl overflow-hidden bg-[#FAF8F5] border border-neutral-200">
              <img
                src={images[selectedImg] || images[0]}
                alt={product.name}
                className="w-full h-full object-cover"
              />
            </div>
            {images.length > 1 && (
              <div className="flex gap-3 overflow-x-auto">
                {images.map((img, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setSelectedImg(i)}
                    className={`w-20 h-20 rounded-xl overflow-hidden border-2 shrink-0 ${selectedImg === i ? "border-[#480930]" : "border-neutral-200"}`}
                  >
                    <img src={img} alt="Thumb" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right: Product Purchase / Rental Actions */}
          <div className="md:col-span-6 space-y-5">
            <div>
              <div className="flex items-center space-x-2 mb-2">
                <span className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded ${isRental ? "bg-[#6D144A] text-white" : "bg-[#8F2925] text-white"}`}>
                  {isRental ? "Rental Sanctuary Exclusive" : "Authentic Buy Heirlooms"}
                </span>
                <span className="text-xs text-neutral-400">SKU: {product.id}</span>
              </div>

              <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#261C1F]">
                {product.name}
              </h1>

              {/* Rating */}
              <div className="flex items-center space-x-2 mt-2">
                <div className="flex text-amber-500">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-current" />
                  ))}
                </div>
                <span className="text-xs font-bold">{product.rating}</span>
                <span className="text-xs text-neutral-500">({product.reviewsCount} verified reviews)</span>
              </div>
            </div>

            {/* Price Box */}
            <div className="bg-[#FAF8F5] p-4 rounded-2xl border border-neutral-200">
              <div className="flex items-baseline space-x-3">
                <span className="font-serif font-bold text-3xl text-[#480930]">
                  {formatPrice(product.price, selectedCurrency)}
                </span>
                {product.originalPrice && product.originalPrice > product.price && (
                  <span className="text-base text-neutral-400 line-through">
                    {formatPrice(product.originalPrice, selectedCurrency)}
                  </span>
                )}
                {product.discount && (
                  <span className="text-xs font-bold text-[#8F2925] bg-[#8F2925]/10 px-2 py-0.5 rounded">
                    Save {product.discount}%
                  </span>
                )}
              </div>
              <p className="text-[11px] text-neutral-500 mt-1">Inclusive of all taxes & doorstep delivery insurance</p>
            </div>

            {/* Description */}
            <p className="text-xs sm:text-sm text-neutral-600 leading-relaxed font-light">
              {product.description}
            </p>

            {/* Actions */}
            <div className="flex gap-3 pt-2">
              {isRental ? (
                <button
                  type="button"
                  onClick={() => onOpenRentalModal(product)}
                  className="flex-1 bg-[#6D144A] hover:bg-[#520C36] text-white font-bold text-xs uppercase tracking-wider py-3.5 rounded-xl shadow-lg transition"
                >
                  Book Rental Sanctuary Dates
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => onAddToCart(product)}
                  className="flex-1 bg-[#480930] hover:bg-[#340522] text-[#FFF9F0] font-bold text-xs uppercase tracking-wider py-3.5 rounded-xl shadow-lg transition"
                >
                  Add To Shopping Bag
                </button>
              )}

              <button
                type="button"
                onClick={() => onToggleWishlist(product)}
                className="w-12 h-12 rounded-xl border border-neutral-300 hover:border-[#480930] flex items-center justify-center transition"
              >
                <Heart className={`w-5 h-5 ${isWishlisted ? "fill-[#8F2925] text-[#8F2925]" : "text-neutral-600"}`} />
              </button>
            </div>

            {/* Specifications Table */}
            {product.specifications && (
              <div className="pt-4 border-t border-neutral-100">
                <h4 className="font-serif font-bold text-sm text-[#261C1F] mb-2">Specifications</h4>
                <div className="grid grid-cols-2 gap-2 text-xs text-neutral-600 bg-[#FAF8F5] p-3 rounded-xl">
                  {Object.entries(product.specifications).map(([key, val]) => (
                    <div key={key}>
                      <span className="capitalize font-bold text-neutral-800">{key}: </span>
                      <span>{val}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

          </div>
        </div>

      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// SUB-PAGE: WISHLIST VIEW
// ─────────────────────────────────────────────────────────────
function PrincessWishlistView({
  wishlistMap,
  onNavigate,
  onAddToCart,
  onToggleWishlist,
  selectedCurrency
}) {
  const items = Object.values(wishlistMap);

  return (
    <div className="py-12 bg-[#FAF6EE] min-h-[60vh]">
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        
        <div>
          <h1 className="font-serif text-3xl font-bold text-[#480930]">My Saved Heirlooms</h1>
          <p className="text-xs sm:text-sm text-[#7A6B60] mt-1 font-light">
            You have {items.length} saved jewellery pieces in your private royal wishlist.
          </p>
        </div>

        {items.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-[#E3D8C3] space-y-4">
            <Heart className="w-12 h-12 text-[#C49A45]/40 mx-auto" />
            <h3 className="font-serif text-xl font-bold text-[#480930]">Your Wishlist is Empty</h3>
            <p className="text-xs text-neutral-500 max-w-sm mx-auto">
              Save your favourite temple harams, uncut polki chokers, and bridal rental sets for easy access.
            </p>
            <button
              type="button"
              onClick={() => onNavigate("shop")}
              className="bg-[#480930] text-white text-xs font-bold uppercase tracking-wider px-6 py-2.5 rounded-full shadow-sm"
            >
              Explore Catalogue
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {items.map((prod) => (
              <PrincessProductCard
                key={prod.id}
                product={prod}
                onNavigate={onNavigate}
                onAddToCart={onAddToCart}
                onToggleWishlist={onToggleWishlist}
                isWishlisted={true}
                selectedCurrency={selectedCurrency}
              />
            ))}
          </div>
        )}

      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// SUB-PAGE: CHECKOUT VIEW
// ─────────────────────────────────────────────────────────────
function PrincessCheckoutView({
  cartItems = [],
  appliedCoupon = null,
  selectedCurrency = "INR",
  onSuccessOrder = () => {},
  onBackToShop = () => {}
}) {
  const [formData, setFormData] = useState({
    name: "Pooja Hegde",
    email: "pooja.hegde@luxury.com",
    phone: "+91 98765 43210",
    address: "88, Cathedral Road, Gopalapuram",
    city: "Chennai",
    state: "Tamil Nadu",
    pincode: "600086",
    paymentMethod: "upi",
    agreeRentalTerms: true
  });

  const subtotal = cartItems.reduce((sum, item) => {
    const price = item.isRental ? item.rentalFee : item.product.price;
    return sum + price * (item.quantity || 1);
  }, 0);

  const securityDepositTotal = cartItems.reduce((sum, item) => {
    if (item.isRental) return sum + (item.securityDeposit || 0);
    return sum;
  }, 0);

  let discount = 0;
  if (appliedCoupon === "PRINCESS10") discount = Math.round(subtotal * 0.1);
  if (appliedCoupon === "ROYAL20") discount = Math.round(subtotal * 0.2);

  const grandTotal = Math.max(0, subtotal - discount + securityDepositTotal);

  const handlePlaceOrder = (e) => {
    e.preventDefault();
    const orderId = `PJ-2026-${Math.floor(10000 + Math.random() * 90000)}`;
    onSuccessOrder(orderId);
  };

  return (
    <div className="py-12 bg-[#FAF6EE]">
      <div className="max-w-[1100px] mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="mb-8">
          <h1 className="font-serif text-3xl font-bold text-[#480930]">Royal Checkout Sanctuary</h1>
          <p className="text-xs text-neutral-500 mt-1">Insured express transit & zero-loss security deposit protection</p>
        </div>

        <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 md:grid-cols-12 gap-8">
          
          {/* Shipping Form */}
          <div className="md:col-span-7 bg-white rounded-3xl p-6 sm:p-8 border border-[#E3D8C3] shadow-xs space-y-4">
            <h3 className="font-serif font-bold text-base text-[#261C1F] border-b border-neutral-100 pb-2">
              1. Customer Profile & Delivery Address
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-neutral-700 uppercase mb-1">Full Name</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                  className="w-full border border-neutral-300 rounded-xl px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-neutral-700 uppercase mb-1">Phone Number</label>
                <input
                  type="text"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  required
                  className="w-full border border-neutral-300 rounded-xl px-3 py-2 text-xs"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-neutral-700 uppercase mb-1">Email Address</label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                required
                className="w-full border border-neutral-300 rounded-xl px-3 py-2 text-xs"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-neutral-700 uppercase mb-1">Street Address</label>
              <input
                type="text"
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                required
                className="w-full border border-neutral-300 rounded-xl px-3 py-2 text-xs"
              />
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-neutral-700 uppercase mb-1">City</label>
                <input
                  type="text"
                  value={formData.city}
                  onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                  required
                  className="w-full border border-neutral-300 rounded-xl px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-neutral-700 uppercase mb-1">State</label>
                <input
                  type="text"
                  value={formData.state}
                  onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                  required
                  className="w-full border border-neutral-300 rounded-xl px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-neutral-700 uppercase mb-1">PIN Code</label>
                <input
                  type="text"
                  value={formData.pincode}
                  onChange={(e) => setFormData({ ...formData, pincode: e.target.value })}
                  required
                  className="w-full border border-neutral-300 rounded-xl px-3 py-2 text-xs"
                />
              </div>
            </div>

            <h3 className="font-serif font-bold text-base text-[#261C1F] border-b border-neutral-100 pb-2 pt-3">
              2. Payment Method
            </h3>

            <div className="space-y-2">
              {[
                { id: "upi", label: "Instant UPI / QR Code (Google Pay, PhonePe, Paytm)", icon: Sparkles },
                { id: "cards", label: "Credit / Debit Cards (Visa, MasterCard, Amex)", icon: Lock },
                { id: "cod", label: "Pay On Delivery / Inspection at Showroom", icon: ShieldCheck }
              ].map((opt) => (
                <label
                  key={opt.id}
                  className={`flex items-center space-x-3 p-3 rounded-xl border cursor-pointer transition ${formData.paymentMethod === opt.id ? "border-[#480930] bg-[#FAF8F5]" : "border-neutral-200"}`}
                >
                  <input
                    type="radio"
                    name="payment"
                    checked={formData.paymentMethod === opt.id}
                    onChange={() => setFormData({ ...formData, paymentMethod: opt.id })}
                    className="text-[#480930]"
                  />
                  <opt.icon className="w-4 h-4 text-[#C49A45]" />
                  <span className="text-xs font-semibold text-neutral-800">{opt.label}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Right: Order Summary */}
          <div className="md:col-span-5 bg-white rounded-3xl p-6 sm:p-8 border border-[#E3D8C3] shadow-xs space-y-4 flex flex-col justify-between">
            <div className="space-y-4">
              <h3 className="font-serif font-bold text-base text-[#261C1F] border-b border-neutral-100 pb-2">
                Order Summary ({cartItems.length} items)
              </h3>

              <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                {cartItems.map((item, i) => (
                  <div key={i} className="flex justify-between items-center text-xs border-b border-neutral-50 pb-2">
                    <span className="truncate max-w-[200px] text-neutral-700 font-medium">
                      {item.product.name} {item.isRental && `(Rental)`}
                    </span>
                    <span className="font-bold text-[#480930]">
                      {formatPrice(item.isRental ? item.rentalFee : item.product.price, selectedCurrency)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="bg-[#FAF8F5] p-3 rounded-xl text-xs space-y-1.5 text-neutral-600">
                <div className="flex justify-between">
                  <span>Subtotal:</span>
                  <span>{formatPrice(subtotal, selectedCurrency)}</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-emerald-700">
                    <span>Discount:</span>
                    <span>-{formatPrice(discount, selectedCurrency)}</span>
                  </div>
                )}
                {securityDepositTotal > 0 && (
                  <div className="flex justify-between text-neutral-700">
                    <span>Refundable Deposit:</span>
                    <span>{formatPrice(securityDepositTotal, selectedCurrency)}</span>
                  </div>
                )}
                <div className="flex justify-between font-bold text-sm text-[#480930] pt-2 border-t border-neutral-200">
                  <span>Grand Total:</span>
                  <span>{formatPrice(grandTotal, selectedCurrency)}</span>
                </div>
              </div>
            </div>

            <div className="space-y-3 pt-4 border-t border-neutral-100">
              <button
                type="submit"
                className="w-full bg-[#480930] hover:bg-[#340522] text-[#FFF9F0] font-bold text-xs uppercase tracking-wider py-3.5 rounded-xl shadow-lg transition flex items-center justify-center space-x-2"
              >
                <ShieldCheck className="w-4 h-4 text-[#E3C77A]" />
                <span>PLACE INSURED ORDER NOW</span>
              </button>

              <button
                type="button"
                onClick={onBackToShop}
                className="w-full text-xs text-neutral-500 hover:text-black py-1"
              >
                ← Return to Jewellery Bag
              </button>
            </div>

          </div>
        </form>

      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// SUB-PAGE: ORDER CONFIRMATION VIEW
// ─────────────────────────────────────────────────────────────
function PrincessOrderConfirmationView({ orderId, onBackToHome }) {
  return (
    <div className="py-16 bg-[#FAF6EE] min-h-[70vh] flex items-center justify-center">
      <div className="max-w-md w-full bg-white rounded-3xl p-8 sm:p-10 border border-[#C49A45]/40 shadow-2xl text-center space-y-4">
        <div className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto border-2 border-emerald-200 shadow-md">
          <Check className="w-8 h-8" />
        </div>

        <span className="text-[11px] font-bold uppercase tracking-widest text-[#C49A45] block">
          Royal Reservation Confirmed
        </span>

        <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#480930]">
          Thank You, Noble Patron!
        </h2>

        <div className="bg-[#FAF8F5] p-3 rounded-xl border border-neutral-200 text-xs space-y-1">
          <p className="text-neutral-500">Your Official Order ID:</p>
          <p className="font-mono font-bold text-sm text-[#480930]">{orderId}</p>
        </div>

        <p className="text-xs text-neutral-600 leading-relaxed font-light">
          Your authentic heirloom jewellery pieces are being hand-sanitized and packed in our locked velvet royal security chest. You will receive live WhatsApp dispatch tracking shortly.
        </p>

        <div className="pt-4 space-y-2">
          <button
            type="button"
            onClick={onBackToHome}
            className="w-full bg-[#480930] hover:bg-[#340522] text-[#FFF9F0] text-xs font-bold uppercase tracking-wider py-3 rounded-xl shadow-md transition"
          >
            Return to Princess Jewels Store
          </button>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// SUB-PAGE: ABOUT VIEW
// ─────────────────────────────────────────────────────────────
function PrincessAboutView({ onNavigate }) {
  return (
    <div className="py-14 bg-[#FAF6EE]">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        
        <div className="text-center space-y-3">
          <span className="text-xs font-bold uppercase tracking-widest text-[#C49A45]">
            Atelier Heritage & Craftsmanship
          </span>
          <h1 className="font-serif text-3xl sm:text-5xl font-bold text-[#480930]">
            The Princess Jewels Legacy
          </h1>
          <p className="text-sm text-[#7A6B60] max-w-xl mx-auto">
            Reviving sacred temple goldsmith traditions and making regal Indian wedding jewellery accessible through heirloom purchases and insured rental sanctuaries.
          </p>
        </div>

        <div className="aspect-[16/9] rounded-3xl overflow-hidden shadow-lg border border-[#D8C7A5]">
          <img
            src={PRINCESS_ASSETS.atelierHero}
            alt="Princess Jewels Master Karigars"
            className="w-full h-full object-cover"
          />
        </div>

        <div className="bg-white rounded-3xl p-8 sm:p-12 border border-[#E3D8C3] space-y-6 text-xs sm:text-sm text-neutral-700 leading-relaxed font-light">
          <h3 className="font-serif text-xl sm:text-2xl font-bold text-[#480930]">
            Centuries of Sacred Nakshi Artistry
          </h3>
          <p>
            Rooted in the timeless goldsmith traditions of Tamil Nadu and the royal polki ateliers of Jaipur, Princess Jewels was conceived to celebrate the splendor of Indian bridal ceremonies. Each piece in our sanctuary is hand-carved with divine Lakshmi, peacock, and floral motifs using age-old die-casting and repoussé techniques.
          </p>
          <p>
            Finished with authentic 22K antique matte gold micro-plating and studded with AAA-grade Kemp rubies and uncut polki stones, our jewellery carries the weight, luster, and gravitas of royal family heirlooms.
          </p>
          <div className="pt-4 border-t border-neutral-100 flex flex-col sm:flex-row items-center justify-between gap-4">
            <span className="font-serif font-bold text-sm text-[#480930]">
              Visit our showroom at 88, Cathedral Road, Chennai
            </span>
            <button
              type="button"
              onClick={() => onNavigate("shop")}
              className="bg-[#480930] text-white text-xs font-bold uppercase tracking-wider px-6 py-2.5 rounded-full"
            >
              Explore Catalogue
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// SUB-PAGE: CONTACT VIEW
// ─────────────────────────────────────────────────────────────
function PrincessContactView({ onNavigate }) {
  const [submitted, setSubmitted] = useState(false);

  return (
    <div className="py-14 bg-[#FAF6EE]">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        
        <div className="text-center space-y-2">
          <span className="text-xs font-bold uppercase tracking-widest text-[#C49A45]">
            Bridal Concierge & Showroom
          </span>
          <h1 className="font-serif text-3xl sm:text-5xl font-bold text-[#480930]">
            Visit Us or Book a Stylist
          </h1>
          <p className="text-sm text-[#7A6B60]">
            Experience our royal jewellery in person at our flagship Chennai sanctuary or over a 1-on-1 virtual styling call.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 bg-white rounded-3xl p-6 sm:p-10 border border-[#E3D8C3] shadow-sm">
          {/* Details */}
          <div className="space-y-5">
            <h3 className="font-serif font-bold text-lg text-[#480930]">Flagship Showroom</h3>
            
            <div className="space-y-3 text-xs text-neutral-600">
              <div className="flex items-start space-x-3">
                <MapPin className="w-5 h-5 text-[#C49A45] shrink-0 mt-0.5" />
                <div>
                  <strong className="text-black block">Princess Jewels Atelier</strong>
                  <span>88, Cathedral Road, Gopalapuram, Chennai, Tamil Nadu 600086</span>
                </div>
              </div>

              <div className="flex items-center space-x-3">
                <Clock className="w-5 h-5 text-[#C49A45] shrink-0" />
                <span>Mon – Sun: 10:00 AM – 9:00 PM</span>
              </div>

              <div className="flex items-center space-x-3">
                <Phone className="w-5 h-5 text-[#C49A45] shrink-0" />
                <span>+91 98765 43210 (Direct WhatsApp Stylist)</span>
              </div>
            </div>

            <div className="pt-4 border-t border-neutral-100">
              <a
                href="https://wa.me/919876543210?text=Namaste%20Princess%20Jewels,%20I%20would%20like%20to%20schedule%20a%20bridal%20styling%20consultation"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center space-x-2 bg-[#25D366] text-white px-5 py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider shadow-sm hover:opacity-90 transition"
              >
                <Phone className="w-4 h-4" />
                <span>Chat on WhatsApp</span>
              </a>
            </div>
          </div>

          {/* Form */}
          <div className="space-y-4">
            <h3 className="font-serif font-bold text-lg text-[#480930]">Book Styling Appointment</h3>
            {submitted ? (
              <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 p-4 rounded-xl text-xs space-y-1">
                <p className="font-bold">Appointment Requested!</p>
                <p>Our bridal concierges will reach out within 2 hours to confirm your private suite timing.</p>
              </div>
            ) : (
              <form onSubmit={(e) => { e.preventDefault(); setSubmitted(true); }} className="space-y-3">
                <input
                  type="text"
                  placeholder="Your Name"
                  required
                  className="w-full border border-neutral-300 rounded-xl px-3 py-2 text-xs"
                />
                <input
                  type="tel"
                  placeholder="Phone / WhatsApp Number"
                  required
                  className="w-full border border-neutral-300 rounded-xl px-3 py-2 text-xs"
                />
                <input
                  type="date"
                  required
                  className="w-full border border-neutral-300 rounded-xl px-3 py-2 text-xs"
                />
                <textarea
                  placeholder="Tell us about your wedding date, saree colours or jewellery requirements..."
                  rows={3}
                  className="w-full border border-neutral-300 rounded-xl px-3 py-2 text-xs"
                />
                <button
                  type="submit"
                  className="w-full bg-[#480930] hover:bg-[#340522] text-[#FFF9F0] font-bold text-xs uppercase tracking-wider py-3 rounded-xl shadow-md transition"
                >
                  Schedule Consultation
                </button>
              </form>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// SUB-PAGE: ADMIN VIEW (Executive Suite)
// ─────────────────────────────────────────────────────────────
function PrincessAdminView({ onNavigate }) {
  const [isLoggedIn, setIsLoggedIn] = useState(true);

  return (
    <div className="py-12 bg-[#FAF6EE] min-h-[70vh]">
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        
        <div className="flex items-center justify-between border-b border-[#EAE3D2] pb-4">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#C49A45]">
              Executive Command Suite
            </span>
            <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#480930]">
              Princess Jewels Administration
            </h1>
          </div>
          <button
            type="button"
            onClick={() => onNavigate("home")}
            className="text-xs font-semibold text-[#480930] hover:underline"
          >
            ← Return to Storefront
          </button>
        </div>

        {/* 4 Analytics Tiles */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { label: "Today's Gross Revenue", val: "₹1,48,900", icon: Sparkles },
            { label: "Active Rental Sets", val: "18 Out on Muhurtham", icon: Crown },
            { label: "Pending Dispatch", val: "6 Locked Chests", icon: Lock },
            { label: "Catalogue Heirlooms", val: "29 Verified Pieces", icon: ShieldCheck }
          ].map((tile, i) => (
            <div key={i} className="bg-white p-4 rounded-2xl border border-[#E3D8C3] shadow-xs space-y-1">
              <span className="text-[10px] uppercase font-bold text-neutral-400 block">{tile.label}</span>
              <p className="font-serif text-lg sm:text-xl font-bold text-[#480930]">{tile.val}</p>
            </div>
          ))}
        </div>

        {/* Recent Orders Table */}
        <div className="bg-white rounded-3xl p-6 border border-[#E3D8C3] shadow-xs space-y-4">
          <h3 className="font-serif font-bold text-base text-[#261C1F]">Recent VIP Orders & Rental Bookings</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-[#FAF8F5] text-neutral-600 uppercase text-[10px]">
                <tr>
                  <th className="p-3">Order ID</th>
                  <th className="p-3">Patron Name</th>
                  <th className="p-3">Adorned Piece</th>
                  <th className="p-3">Order Type</th>
                  <th className="p-3">Total Amount</th>
                  <th className="p-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {[
                  { id: "PJ-2026-00124", name: "Ananya Nambiar", piece: "Royal Heritage Temple Haram", type: "Sale", amt: "₹4,899", status: "Delivered" },
                  { id: "PJ-2026-00123", name: "Dr. Radhika Sharma", piece: "Apsara 9-Piece Bridal Set", type: "Rental (4 Days)", amt: "₹14,999", status: "Rental Active" },
                  { id: "PJ-2026-00122", name: "Meera Venkataraman", piece: "Maharani Kundan & Emerald Choker", type: "Sale", amt: "₹3,499", status: "In Transit" },
                  { id: "PJ-2026-00121", name: "Kavita Reddy", piece: "Imperial Nakshi Kada Stack", type: "Sale", amt: "₹2,899", status: "Delivered" },
                ].map((row, idx) => (
                  <tr key={idx} className="hover:bg-[#FAF8F5]">
                    <td className="p-3 font-mono font-bold text-[#480930]">{row.id}</td>
                    <td className="p-3 font-medium">{row.name}</td>
                    <td className="p-3 text-neutral-600">{row.piece}</td>
                    <td className="p-3">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${row.type.startsWith("Rental") ? "bg-[#6D144A] text-white" : "bg-neutral-100 text-neutral-700"}`}>
                        {row.type}
                      </span>
                    </td>
                    <td className="p-3 font-bold text-[#480930]">{row.amt}</td>
                    <td className="p-3 text-emerald-700 font-semibold">{row.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </div>
  );
}
