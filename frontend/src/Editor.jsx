import { lazy, Suspense, useCallback, useContext, useEffect, useRef, useState, useMemo } from "react";
import { createPortal } from "react-dom";
import { gooeyToast } from "goey-toast";
import SiteFooter from "./components/SiteFooter.jsx";
import EditableSiteHeader, { HEADER_THEMES, HEADER_LAYOUTS } from "./components/EditableSiteHeader.jsx";
import SiteHero, { HERO_THEMES, HERO_LAYOUTS, HERO_HEIGHTS } from "./components/SiteHero.jsx";
import ScrollReveal from "./components/ScrollReveal.jsx";
import { validateSubdomain, slugifySubdomain, buildPublicUrls } from "@shared/utils/publishingService.js";
import { getPortalUrl, getLiveSiteDirectUrl } from "@shared/utils/portalUrls.js";
import { editorStorage, hydrateEditorStorageFromServer, flushPendingEditorChanges } from "@shared/utils/editorRemoteStore.js";
import { apiPost, apiGet, getStoredAccessToken } from "@shared/utils/apiClient.js";
import { fetchBranding, updateBranding } from "./utils/brandingApi.js";
import { RameshwaramSiteHeader } from "./components/SiteTemplateBlocks.jsx";
import { TheobromaSiteHeader, TheobromaSiteFooter, TheobromaThemeButton, TheobromaTableBookingModal } from "./components/TheobromaTemplateBlocks.jsx";
import { DaryaganjSiteHeader, DaryaganjSiteFooter } from "./components/DaryaganjTemplateBlocks.jsx";
import { SaffronSiteHeader, SaffronSiteFooter } from "./components/SaffronTemplateBlocks.jsx";
import { GeethamSiteHeader, GeethamSiteFooter } from "./components/GeethamVegTemplateBlocks.jsx";
import { SwagathSiteHeader, SwagathSiteFooter } from "./components/SwagathTemplateBlocks.jsx";
import { CafeThemeButton, OPENHOUSE_THEME, BAYLEAF_THEME, GRAND_THEME, ATELIER_THEME, CARE_THEME, DENTAL_THEME } from "./components/CafeThemeKit.jsx";
import { AtelierSiteHeader, AtelierSiteFooter } from "./components/AtelierDiningTemplateBlocks.jsx";
import { DentalSiteHeader, DentalSiteFooter } from "./components/DentalTemplateBlocks.jsx";
import { CareSiteHeader, CareSiteFooter } from "./components/CareSpringHospitalBlocks.jsx";
import { GrandSiteHeader, GrandSiteFooter } from "./components/GrandHotelTemplateBlocks.jsx";
import { BayleafSiteHeader, BayleafSiteFooter } from "./components/BayleafCafeTemplateBlocks.jsx";
import { OpenhouseSiteHeader, OpenhouseSiteFooter } from "./components/OpenhouseCafeTemplateBlocks.jsx";
import { BigCupSiteHeader, BigCupSiteFooter } from "./components/BigCupTemplateBlocks.jsx";
import { ZamZamSiteHeader, ZamZamSiteFooter, ZamZamThemeButton } from "./components/ZamZamTemplateBlocks.jsx";
import { FinderSiteHeader, FinderSiteFooter } from "./components/GymFinderTemplateBlocks.jsx";
import { GymSiteHeader, GymSiteFooter } from "./components/GymTemplateBlocks.jsx";
import { MartSiteHeader, MartSiteFooter } from "./components/MartElectronicsTemplateBlocks.jsx";
import { ElectroStoreSiteHeader, ElectroStoreSiteFooter } from "./components/ElectroStoreTemplateBlocks.jsx";
import { SweetsSiteHeader, SweetsSiteFooter, SweetsThemeButton } from "./components/SweetsShopTemplateBlocks.jsx";
import { CakeStudioSiteHeader, CakeStudioThemeButton, CakeStudioSiteFooter } from "./components/CakeStudioTemplateBlocks.jsx";
import { PrincessSiteHeader, PrincessSiteFooter } from "./components/PrincessTemplateBlocks.jsx";
import { PrincessThemeButton, usePrincessTheme } from "./components/PrincessThemeSelector.jsx";
import { TajSiteHeader, TajSiteFooter } from "./components/TajDiningTemplateBlocks.jsx";
import SiteOuterLayerBar from "./components/SiteOuterLayerBar.jsx";
import DeviceFrame from "./components/DeviceFrame.jsx";
import { FORM_PRESETS } from "./components/SiteFormBlock.jsx";
import SiteCartDrawer from "./components/SiteCartDrawer.jsx";
import { getTypeContent } from "./typeTemplatesData.js";
import { getCartItems, subscribeCart } from "./utils/cartStore.js";
import { FESTIVAL_THEMES } from "./festivalThemes.js";
import { MapPin, Undo2, Redo2, Link2, UserPlus, Pencil, Copy, Trash2, Type, Image as ImageIcon, ChevronUp, ChevronDown, X, Send, Clock, Eye, UtensilsCrossed, CalendarCheck, Images, Plus, GripVertical, ChevronsUpDown, List, GalleryHorizontal, RectangleHorizontal, Minus, Space, Share2, SquareDashedBottom, Frame, Youtube, Calendar, Instagram, Facebook, Move, RotateCcw, RotateCw, Sparkles, Globe, RefreshCw, Check, CaseUpper, Palette, Monitor, Tablet, Smartphone, CheckCircle2, Layers, ArrowRight, Tag, AlertCircle, ShieldCheck, Video, ClipboardList, Upload, LogOut, ShoppingBag, TextCursorInput, CodeXml, Clapperboard, FileSignature, Menu, Settings, Camera, MessageCircle, User, KeyRound, UserCheck, Crop, Building2 } from "lucide-react";
import { getCurrentUser, isSuperAdmin, loginAsGuest, logoutAdmin, subscribeAdminAuth, GUEST_USER } from "./utils/adminAuth.js";
import { STICKER_ICON_CATEGORIES, STICKERS_AND_ICONS_DATA, renderStickerOrIcon } from "./stickersAndIcons.jsx";
import CanvasBlock from "./editor/CanvasBlock.jsx";
import {
  isBgColorLight,
  isDarkColor,
  THEME_FONTS,
  TITLE_SIZE_PRESETS,
  FONT_WEIGHT_OPTIONS,
  BODY_SIZE_PRESETS,
  probeImage,
  WEBSITE_TEMPLATE_CONTENT,
  WEBSITE_TEMPLATES,
  HOME_TEMPLATE_TO_WEBSITE_TEMPLATE_IDS,
  TEMPLATE_COLOR_OPTIONS,
  TEMPLATE_TYPE_TABS,
  getTemplateVariants,
  BODY_SIZE_PX,
  TEXT_COLOR_PRESETS,
  TextColorIcon,
  BLOCK_VARIANTS,
  LAYOUT_DEFAULTS,
  BlockThumb,
  TopIconBtn,
  slugify,
  PromptContext,
} from "./editor/editorPresetsData.jsx";
import {
  ReadOnlyPageSection,
  getSiteSpecificMenuMeta,
  slugifyPageName,
  getPageSlug,
  renderStaticPage,
  buildDefaultPages,
  RANDOM_SITE_BG_COLORS,
  getRandomSiteBgColor,
} from "./editor/editorPageHelpers.jsx";
import { Modal, FloatingCanvasSticker } from "./editor/EditorModals.jsx";

// Lazy-loaded heavy secondary modals for faster initial load & smaller chunks
const PublishSuccessModal = lazy(() => import("./components/PublishSuccessModal.jsx"));
const ConnectDomainModal = lazy(() => import("./components/ConnectDomainModal.jsx"));
const SectionBackgroundModal = lazy(() => import("./components/SectionBackgroundModal.jsx"));
const SiteLogoUploadModal = lazy(() => import("./components/SiteLogoUploadModal.jsx"));
const IconsAndStickersModal = lazy(() =>
  import("./editor/EditorModals.jsx").then((m) => ({ default: m.IconsAndStickersModal }))
);
const BulkEcommerceProductsModal = lazy(() => import("./components/BulkEcommerceProductsModal.jsx"));
const ProductPricingModal = lazy(() => import("./components/ProductPricingModal.jsx"));
const BusinessBrandingForm = lazy(() => import("./components/BusinessBrandingForm.jsx"));
const LogoCropModal = lazy(() => import("./components/LogoCropModal.jsx"));

// Re-export shared constants & context so existing consumers keep working seamlessly
export {
  PromptContext,
  THEME_FONTS,
  TITLE_SIZE_PRESETS,
  FONT_WEIGHT_OPTIONS,
  BODY_SIZE_PRESETS,
  WEBSITE_TEMPLATE_CONTENT,
  WEBSITE_TEMPLATES,
  HOME_TEMPLATE_TO_WEBSITE_TEMPLATE_IDS,
  TEMPLATE_COLOR_OPTIONS,
  TEMPLATE_TYPE_TABS,
  getTemplateVariants,
  TEXT_COLOR_PRESETS,
  TextColorIcon,
  getSiteSpecificMenuMeta,
  RANDOM_SITE_BG_COLORS,
  getRandomSiteBgColor,
};

// Stable module-level toast timer — survives component re-renders.
let _editorToastTimer = null;

export default function Editor({
  onBack,
  siteId = null,
  initialSiteName = "Untitled site",
  initialPageTitle = "Your page title",
  initialHeroColor = "#2f3b40",
  initialHeroImage = null,
  initialHeroVideo = null,
  initialBlocks = [],
  initialPages = null,
  initialSiteMode = null,
  initialLogo = undefined,
  initialSiteBgColor = null,
  initialShowHeader = undefined,
  initialHeaderData = null,
  initialShowHero = undefined,
  initialHeroData = null,
  initialActiveTemplateId = null,
  initialThemeFont = null,
  initialTitleSize = undefined,
  initialFontWeight = null,
  initialFontStyle = null,
  initialBodySize = null,
  initialTextColor = null,
  initialHeroPositions = null,
  initialCartBgColor = "",
  initialCartTextColor = "",
  initialToastBgColor = "",
  initialToastTextColor = "",
  initialPageTitleAlign = "left",
  initialPreviewMode = false,
  onExitPreview = null,
  // The business type id chosen on the Home page (e.g. "hospital"). Used to
  // restrict the Theme tab's Website Templates gallery to only the look(s)
  // matching that business type.
  initialTemplateId = null,
  isPublicView = false,
}) {
  const isPublicSite = isPublicView || (initialPreviewMode && !onBack);
  const currentSiteIdRef = useRef(siteId || Date.now());
  const sId = currentSiteIdRef.current;

  useEffect(() => {
    if (!isPublicSite) {
      hydrateEditorStorageFromServer(sId);
    }
    return () => {
      if (!isPublicSite) flushPendingEditorChanges();
    };
  }, [sId, isPublicSite]);
  const [siteName, setSiteName] = useState(initialSiteName === "Untitled site" ? "" : initialSiteName);
  // NOTE: pageTitle itself is NOT declared here — it's per-page (see the
  // "Multi-page navigation" section below, next to `pages`/`currentPageId`).
  // That's what makes each page's Hero headline actually change when you
  // navigate, instead of every page showing the exact same title.
  const [pageTitleAlign, setPageTitleAlign] = useState(initialPageTitleAlign || "left"); // "left" | "center" | "right"
  const isRameshwaramInit =
    initialTemplateId === "rameshwaram-cafe" ||
    (initialSiteName && initialSiteName.toLowerCase().includes("rameshwaram"));

  const [heroColor, setHeroColor] = useState(initialHeroColor);
  const [heroImage, setHeroImage] = useState(initialHeroImage);
  const [heroVideo, setHeroVideo] = useState(
    initialHeroVideo ||
    (isRameshwaramInit
      ? "https://therameshwaramcafe.org/wp-content/uploads/2026/01/Pudi-Dosa-and-idlee.mp4"
      : null)
  );
  const [logo, setLogo] = useState(() => {
    if (isPublicSite && initialLogo !== undefined) return initialLogo;
    try {
      const saved = editorStorage.getItem(`sites_clone_logo_${sId}`);
      if (saved) {
        if (
          typeof saved === "string" &&
          (saved.includes("punjab-grill-logo") || saved.includes("saffron-red") || saved.includes("saffron-white"))
        ) {
          editorStorage.removeItem(`sites_clone_logo_${sId}`);
        } else {
          return saved;
        }
      }
    } catch {
      return initialLogo || null;
    }
    if (initialLogo) return initialLogo;
    if (
      initialTemplateId === "rameshwaram-cafe" ||
      (initialSiteName && initialSiteName.toLowerCase().includes("rameshwaram"))
    ) {
      return "https://therameshwaramcafe.org/wp-content/uploads/2025/10/Rameshwaram-Cafe-Logo.svg";
    }
    if (
      initialTemplateId === "saravana-bhavan" ||
      (initialSiteName && initialSiteName.toLowerCase().includes("saravana"))
    ) {
      return "/saravana-bhavan-logo.svg";
    }
    return null;
  });

  const updateLogo = (newLogo) => {
    setLogo(newLogo);
    try {
      if (newLogo) {
        editorStorage.setItem(`sites_clone_logo_${sId}`, newLogo);
      } else {
        editorStorage.removeItem(`sites_clone_logo_${sId}`);
      }
    } catch { }
  };

  useEffect(() => {
    if (
      logo &&
      typeof logo === "string" &&
      (logo.includes("punjab-grill-logo") || logo.includes("saffron-red") || logo.includes("saffron-white"))
    ) {
      updateLogo(null);
    }
  }, [logo]);

  const [siteLogoModalOpen, setSiteLogoModalOpen] = useState(false);
  const [brandingModalOpen, setBrandingModalOpen] = useState(false);

  // Show the Business Information & Branding Setup popup when entering the editor
  // if branding hasn't been configured/dismissed for this site yet.
  useEffect(() => {
    if (isPublicSite || initialPreviewMode || !sId) return;
    let cancelled = false;
    const doneKey = `sites_clone_branding_done_${sId}`;
    try {
      if (editorStorage.getItem(doneKey) === "1") return;
    } catch {}

    // If branding was already filled in the #templates popup, apply it now
    try {
      const pendingRaw = localStorage.getItem("sites_clone_pending_branding");
      if (pendingRaw) {
        const pending = JSON.parse(pendingRaw);
        if (pending && (pending.businessName || pending.logoUrl)) {
          const headerPatch = {};
          if (pending.businessName) {
            setSiteName(pending.businessName);
            headerPatch.siteName = pending.businessName;
          }
          if (pending.logoUrl) {
            updateLogo(pending.logoUrl);
            headerPatch.showLogo = true;
          }
          if (Object.keys(headerPatch).length > 0) {
            updateHeaderData(headerPatch);
          }
          if (getStoredAccessToken()) {
            updateBranding(sId, {
              ...(pending.businessName ? { businessName: pending.businessName } : {}),
              ...(pending.logoUrl !== undefined ? { logoUrl: pending.logoUrl } : {}),
            }).catch(() => {});
          }
          editorStorage.setItem(doneKey, "1");
          localStorage.removeItem("sites_clone_pending_branding");
          return;
        }
      }
    } catch {}

    if (getStoredAccessToken()) {
      fetchBranding(sId)
        .then((b) => {
          if (cancelled) return;
          if (b?.brandingConfigured) {
            try { editorStorage.setItem(doneKey, "1"); } catch {}
          } else {
            setBrandingModalOpen(true);
          }
        })
        .catch(() => {
          if (!cancelled) setBrandingModalOpen(true);
        });
    } else {
      setBrandingModalOpen(true);
    }

    return () => { cancelled = true; };
  }, [sId, isPublicSite, initialPreviewMode]);

  const [logoCropSrc, setLogoCropSrc] = useState(null);
  const logoPickRef = useRef(null);
  const pickLogoFile = (file) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => setLogoCropSrc(ev.target.result);
    reader.readAsDataURL(file);
  };
  const insertMap = () => pushBlock({ id: Date.now(), type: "map" });

  const [festivalFilter, setFestivalFilter] = useState("all"); // "all" | "india" | "world"

  const [activeCartSiteId, setActiveCartSiteId] = useState(null);
  const cartSiteId =
    activeCartSiteId ||
    (initialTemplateId === "rameshwaram-cafe" ||
      (siteName && siteName.toLowerCase().includes("rameshwaram"))
      ? "rameshwaram-cafe"
      : initialTemplateId === "saravana-bhavan" ||
        (siteName && siteName.toLowerCase().includes("saravana"))
        ? "saravana-bhavan"
        : initialTemplateId === "punjab-grill" ||
          (siteName && siteName.toLowerCase().includes("punjab"))
          ? "punjab-grill"
          : initialTemplateId === "princess-jewelery" ||
            (siteName && (siteName.toLowerCase().includes("princess") || siteName.toLowerCase().includes("jewel"))) ||
            (initialBlocks && initialBlocks.some((b) => b.type && b.type.startsWith("princess-")))
            ? "princess-jewelery"
            : String(siteId || sId || "default"));

  const [isCartDrawerOpen, setIsCartDrawerOpen] = useState(false);
  const [isTheobromaBookingOpen, setIsTheobromaBookingOpen] = useState(false);
  const [cartItemCount, setCartItemCount] = useState(() => {
    return getCartItems(cartSiteId).reduce((sum, it) => sum + (it.qty || 1), 0);
  });
  const [cartNotification, setCartNotification] = useState(null);

  useEffect(() => {
    const handleOpenCart = (e) => {
      if (e?.detail?.siteId) {
        setActiveCartSiteId(e.detail.siteId);
      }
      setIsCartDrawerOpen(true);
    };
    window.addEventListener("open_site_cart_drawer", handleOpenCart);
    return () => window.removeEventListener("open_site_cart_drawer", handleOpenCart);
  }, []);

  useEffect(() => {
    const updateCount = () => {
      const items = getCartItems(cartSiteId);
      setCartItemCount(items.reduce((sum, it) => sum + (it.qty || 1), 0));
    };
    updateCount();
    const unsub = subscribeCart(cartSiteId, (items) => {
      setCartItemCount(items.reduce((sum, it) => sum + (it.qty || 1), 0));
    });
    const handleCartNotif = (e) => {
      if (e.detail?.message) {
        setCartNotification(e.detail.message);
        setTimeout(() => setCartNotification(null), 2500);
      }
    };
    window.addEventListener("site_cart_notification", handleCartNotif);
    return () => {
      unsub();
      window.removeEventListener("site_cart_notification", handleCartNotif);
    };
  }, [cartSiteId]);

  // Site background colour (defaults to white, supports all hues)
  const [siteBgColor, setSiteBgColor] = useState(() => {
    const isPunjabInit =
      initialTemplateId === "punjab-grill" ||
      (initialSiteName && initialSiteName.toLowerCase().includes("punjab"));
    const isRameshwaramInit =
      initialTemplateId === "rameshwaram-cafe" ||
      (initialSiteName && initialSiteName.toLowerCase().includes("rameshwaram"));
    if (isPublicSite && initialSiteBgColor) {
      if (isPunjabInit && initialSiteBgColor === "#ffffff") return "#0e0e10";
      if (isRameshwaramInit && initialSiteBgColor === "#ffffff") return "#FAF5EF";
      return initialSiteBgColor;
    }
    try {
      const saved = editorStorage.getItem(`sites_clone_site_bg_${sId}`);
      if (saved) {
        if (isPunjabInit && saved === "#ffffff") return "#0e0e10";
        if (isRameshwaramInit && saved === "#ffffff") return "#FAF5EF";
        return saved;
      }
    } catch { }
    if (initialSiteBgColor) {
      if (isPunjabInit && initialSiteBgColor === "#ffffff") return "#0e0e10";
      if (isRameshwaramInit && initialSiteBgColor === "#ffffff") return "#FAF5EF";
      return initialSiteBgColor;
    }
    return isPunjabInit ? "#0e0e10" : isRameshwaramInit ? "#FAF5EF" : "#ffffff";
  });

  const updateSiteBgColor = (color) => {
    setSiteBgColor(color);
    try {
      editorStorage.setItem(`sites_clone_site_bg_${sId}`, color);
    } catch { }
  };

  // Default site footer state with social media embeds (Facebook, Instagram, YouTube)
  const [footerData, setFooterData] = useState(() => {
    const isPunjab =
      initialTemplateId === "punjab-grill" ||
      (initialSiteName && (initialSiteName.toLowerCase().includes("punjab grill") || initialSiteName.toLowerCase().includes("indian grill")));
    const isSaravana =
      initialTemplateId === "saravana-bhavan" ||
      (initialSiteName && initialSiteName.toLowerCase().includes("saravana"));
    const isRameshwaram =
      initialTemplateId === "rameshwaram-cafe" ||
      (initialSiteName && initialSiteName.toLowerCase().includes("rameshwaram"));
    return {
      copyright: isRameshwaram
        ? `© ${new Date().getFullYear()} The Rameshwaram Cafe. All Rights Reserved. A Taste of South Indian Soul.`
        : isPunjab
          ? `All rights reserved by Indian Grill Gourmet, a unit of Lite Bite Foods © ${new Date().getFullYear()}`
          : isSaravana
            ? `© 1981 - ${new Date().getFullYear()} Saravanaa Bhavan Global. All Rights Reserved. World's Favourite South Indian Veg.`
            : `© ${new Date().getFullYear()} ${initialSiteName || "Site"}. All rights reserved.`,
      tagline: isRameshwaram
        ? "Pure cow ghee, hot podi idlis & aromatic degree filter kaapi · 6:30 AM to 1:00 AM non-stop service."
        : isPunjab
          ? "We are driven by uncompromising freshness, gracious royal hospitality, and culinary passion."
          : isSaravana
            ? "The World's Favourite South Indian Vegetarian Restaurant · Dedicated to the purity of vegetarian tradition since 1981."
            : "Follow us on social media for daily specials and updates.",
      theme: (isPunjab || isSaravana || isRameshwaram) ? "dark" : "light",
      align: "center",
      styleVariant: "brand",
      socialLinks: isRameshwaram
        ? [
          { id: "ig", platform: "instagram", label: "Instagram", url: "https://www.instagram.com/therameshwaramcafe/", active: true },
          { id: "fb", platform: "facebook", label: "Facebook", url: "https://www.facebook.com/therameshwaramcafe/", active: true },
          { id: "yt", platform: "youtube", label: "YouTube", url: "https://www.youtube.com/@therameshwaramcafe", active: true },
        ]
        : isSaravana
          ? [
            { id: "fb", platform: "facebook", label: "Facebook", url: "https://www.facebook.com/saravanaabhavan/", active: true },
            { id: "ig", platform: "instagram", label: "Instagram", url: "https://www.instagram.com/saravanaabhavan/", active: true },
            { id: "yt", platform: "youtube", label: "YouTube", url: "https://www.youtube.com/@saravanaabhavan", active: true },
          ]
          : [
            { id: "fb", platform: "facebook", label: "Facebook", url: "https://facebook.com/punjabgrill.official", active: true },
            { id: "ig", platform: "instagram", label: "Instagram", url: "https://instagram.com/punjabgrillofficial", active: true },
            { id: "yt", platform: "youtube", label: "YouTube", url: "https://youtube.com/punjabgrill", active: true },
          ],
      embeddedVideoUrl: "",
    };
  });

  // Header configuration state (per-site isolation)
  const [headerData, setHeaderData] = useState(() => {
    const isPunjab =
      initialTemplateId === "punjab-grill" ||
      (initialSiteName && (initialSiteName.toLowerCase().includes("punjab grill") || initialSiteName.toLowerCase().includes("indian grill")));
    const isSaravana =
      initialTemplateId === "saravana-bhavan" ||
      (initialSiteName && initialSiteName.toLowerCase().includes("saravana"));
    const isRameshwaram =
      initialTemplateId === "rameshwaram-cafe" ||
      (initialSiteName && initialSiteName.toLowerCase().includes("rameshwaram"));
    if (isPublicSite && initialHeaderData && typeof initialHeaderData === "object" && Object.keys(initialHeaderData).length > 0) {
      return initialHeaderData;
    }
    try {
      const saved = editorStorage.getItem(`sites_clone_header_data_${sId}`);
      return saved
        ? JSON.parse(saved)
        : {
          theme: isRameshwaram ? "amber" : isPunjab ? "amber" : isSaravana ? "emerald" : "minimal",
          layout: "standard",
          customBgColor: isRameshwaram ? "#121212" : isPunjab ? "#111111" : isSaravana ? "#0f3813" : "#ffffff",
          customTextColor: (isRameshwaram || isPunjab || isSaravana) ? "#FAF5EF" : "#1e293b",
          showTagline: isRameshwaram || isPunjab || isSaravana,
          tagline: isRameshwaram
            ? "A taste of south indian soul!"
            : isPunjab
              ? "The Grand Regal Taste of Frontier & Punjab"
              : isSaravana
                ? "World's Favourite South Indian Veg"
                : "Modern Dining & Experiences",
          showSearch: true,
          showCta: true,
          ctaText: isRameshwaram ? "Order Online" : isPunjab ? "Reserve Table" : isSaravana ? "Order Online" : "Get in Touch",
          ctaUrl: "#",
          ctaStyle: "solid",
          ctaColor: isRameshwaram ? "#D97200" : isPunjab ? "#d97706" : isSaravana ? "#1e6621" : "#2563eb",
          ctaTextColor: "#ffffff",
          isSticky: true,
        };
    } catch {
      return {
        theme: isRameshwaram ? "amber" : isPunjab ? "amber" : isSaravana ? "emerald" : "minimal",
        layout: "standard",
        customBgColor: isRameshwaram ? "#121212" : isPunjab ? "#111111" : isSaravana ? "#0f3813" : "#ffffff",
        customTextColor: (isRameshwaram || isPunjab || isSaravana) ? "#FAF5EF" : "#1e293b",
        showTagline: isRameshwaram || isPunjab || isSaravana,
        tagline: isRameshwaram
          ? "A taste of south indian soul!"
          : isPunjab
            ? "The Grand Regal Taste of Frontier & Punjab"
            : isSaravana
              ? "World's Favourite South Indian Veg"
              : "Modern Dining & Experiences",
        showSearch: true,
        showCta: true,
        ctaText: isRameshwaram ? "Order Online" : isPunjab ? "Reserve Table" : isSaravana ? "Order Online" : "Get in Touch",
        ctaUrl: "#",
        ctaStyle: "solid",
        ctaColor: isRameshwaram ? "#D97200" : isPunjab ? "#d97706" : isSaravana ? "#1e6621" : "#2563eb",
        ctaTextColor: "#ffffff",
        isSticky: true,
      };
    }
  });

  const updateHeaderData = (patchOrUpdater) => {
    setHeaderData((prev) => {
      const next = typeof patchOrUpdater === "function" ? patchOrUpdater(prev) : { ...prev, ...patchOrUpdater };
      try {
        editorStorage.setItem(`sites_clone_header_data_${sId}`, JSON.stringify(next));
      } catch { }
      return next;
    });
  };

  // Header section visibility state (per-site isolation)
  const [showSiteHeader, setShowSiteHeader] = useState(() => {
    if (isPublicSite && initialShowHeader !== undefined) return Boolean(initialShowHeader);
    try {
      const saved = editorStorage.getItem(`sites_clone_show_header_${sId}`);
      return saved !== null ? saved === "true" : true;
    } catch {
      return true;
    }
  });

  const updateShowSiteHeader = (val) => {
    setShowSiteHeader(val);
    try {
      editorStorage.setItem(`sites_clone_show_header_${sId}`, val.toString());
    } catch { }
  };

  // Hero configuration state (per-site isolation)
  const [heroData, setHeroData] = useState(() => {
    if (isPublicSite && initialHeroData && typeof initialHeroData === "object" && Object.keys(initialHeroData).length > 0) {
      return initialHeroData;
    }
    try {
      const saved = editorStorage.getItem(`sites_clone_hero_data_${sId}`);
      return saved
        ? JSON.parse(saved)
        : {
          theme: "midnight",
          layout: "center",
          height: "medium",
          showBadge: true,
          badgeText: "✨ Handcrafted Experiences & Artisan Quality",
          showSubtitle: true,
          subtitle: "Discover exceptional dining, curated flavors, and unforgettable moments prepared fresh daily.",
          showPrimaryBtn: true,
          primaryBtnText: "Explore Offerings",
          primaryBtnUrl: "#",
          showSecondaryBtn: true,
          secondaryBtnText: "Learn More",
          secondaryBtnUrl: "#",
          overlayOpacity: 60,
          customBgColor: initialHeroColor || "#2f3b40",
          showSpotlight: true,
          spotlightTag: "Featured Spotlight",
          spotlightTitle: initialSiteName || "",
          spotlightDesc: "Curated culinary elegance, crafted with passion and precision.",
          spotlightInfo: "Open Everyday",
          spotlightAction: "Reserve Table →",
          spotlightActionUrl: "#",
        };
    } catch {
      return {
        theme: "midnight",
        layout: "center",
        height: "medium",
        showBadge: true,
        badgeText: "✨ Handcrafted Experiences & Artisan Quality",
        showSubtitle: true,
        subtitle: "Discover exceptional dining, curated flavors, and unforgettable moments prepared fresh daily.",
        showPrimaryBtn: true,
        primaryBtnText: "Explore Offerings",
        primaryBtnUrl: "#",
        showSecondaryBtn: true,
        secondaryBtnText: "Learn More",
        secondaryBtnUrl: "#",
        overlayOpacity: 60,
        customBgColor: initialHeroColor || "#2f3b40",
        showSpotlight: true,
        spotlightTag: "Featured Spotlight",
        spotlightTitle: initialSiteName || "",
        spotlightDesc: "Curated culinary elegance, crafted with passion and precision.",
        spotlightInfo: "Open Everyday",
        spotlightAction: "Reserve Table →",
        spotlightActionUrl: "#",
      };
    }
  });

  const updateHeroData = (patchOrUpdater) => {
    setHeroData((prev) => {
      const next = typeof patchOrUpdater === "function" ? patchOrUpdater(prev) : { ...prev, ...patchOrUpdater };
      try {
        editorStorage.setItem(`sites_clone_hero_data_${sId}`, JSON.stringify(next));
      } catch { }
      return next;
    });
  };

  // The Website Templates gallery, restricted to the business type the site
  // was created as (e.g. only "Medical & Healthcare" when created from the
  // "hospital" card on Home). Falls back to the full list when the business
  // type has no dedicated look mapped, so nothing is ever hidden by mistake.
  const allowedWebsiteTemplateIds = initialTemplateId
    ? HOME_TEMPLATE_TO_WEBSITE_TEMPLATE_IDS[initialTemplateId]
    : null;
  const visibleWebsiteTemplates =
    allowedWebsiteTemplateIds && allowedWebsiteTemplateIds.length > 0
      ? WEBSITE_TEMPLATES.filter((t) => allowedWebsiteTemplateIds.includes(t.id))
      : WEBSITE_TEMPLATES;

  // Themes Sidebar SubTab: "all" | "templates" | "header" | "hero" | "typography"
  const [themesSubTab, setThemesSubTab] = useState("all");
  // When set to a WEBSITE_TEMPLATES id (e.g. "medical"), the Website Templates
  // panel drills down to show only that category's photo/colour variants.
  const [templateCategoryDrill, setTemplateCategoryDrill] = useState(null);
  const [templateSwitcherOpen, setTemplateSwitcherOpen] = useState(false);
  const [templateDietaryFilter, setTemplateDietaryFilter] = useState("all");
  const [templateStyleType, setTemplateStyleType] = useState("all");
  // Which photo/colour variant (within the drilled-down category) is applied.
  const [activeTemplateVariantIndex, setActiveTemplateVariantIndex] = useState(0);
  // Which full-look Website Template (if any) was last applied, for highlighting in the gallery
  const [activeWebsiteTemplateId, setActiveWebsiteTemplateId] = useState(() => {
    if (isPublicSite && initialActiveTemplateId) return initialActiveTemplateId;
    try {
      return editorStorage.getItem(`sites_clone_active_template_${sId}`) || null;
    } catch {
      return null;
    }
  });
  const [imagesLibrarySubTab, setImagesLibrarySubTab] = useState("images"); // "images" | "designs"
  const [imageSearchQuery, setImageSearchQuery] = useState("");

  // Theme Typography & Text Size State (per-site isolation)
  const [themeFont, setThemeFont] = useState(() => {
    if (isPublicSite && initialThemeFont) return initialThemeFont;
    try {
      return editorStorage.getItem(`sites_clone_theme_font_${sId}`) || "google-sans";
    } catch {
      return "google-sans";
    }
  });
  const [themeTitleSize, setThemeTitleSize] = useState(() => {
    if (isPublicSite && initialTitleSize !== undefined) return Number(initialTitleSize) || 56;
    try {
      const saved = editorStorage.getItem(`sites_clone_title_size_${sId}`);
      return saved ? parseInt(saved, 10) : 56;
    } catch {
      return 56;
    }
  });
  const [themeFontWeight, setThemeFontWeight] = useState(() => {
    if (isPublicSite && initialFontWeight) return initialFontWeight;
    try {
      return editorStorage.getItem(`sites_clone_font_weight_${sId}`) || "300";
    } catch {
      return "300";
    }
  });
  const [themeFontStyle, setThemeFontStyle] = useState(() => {
    if (isPublicSite && initialFontStyle) return initialFontStyle;
    try {
      return editorStorage.getItem(`sites_clone_font_style_${sId}`) || "normal";
    } catch {
      return "normal";
    }
  });
  const [themeBodySize, setThemeBodySize] = useState(() => {
    if (isPublicSite && initialBodySize) return initialBodySize;
    try {
      return editorStorage.getItem(`sites_clone_body_size_${sId}`) || "text-base";
    } catch {
      return "text-base";
    }
  });
  const [themeTextColor, setThemeTextColor] = useState(() => {
    if (isPublicSite && initialTextColor) return initialTextColor;
    const isPunjabInit =
      initialTemplateId === "punjab-grill" ||
      (initialSiteName && initialSiteName.toLowerCase().includes("punjab"));
    const isSaffronInit =
      initialTemplateId === "saffron" ||
      (initialSiteName && initialSiteName.toLowerCase().includes("saffron"));
    const isDaryaganjInit =
      initialTemplateId === "daryaganj" ||
      (initialSiteName && initialSiteName.toLowerCase().includes("daryaganj"));
    try {
      const saved = editorStorage.getItem(`sites_clone_text_color_${sId}`);
      if (saved) {
        if (isPunjabInit && (saved === "#000000" || saved === "#0f172a" || saved === "#1e293b" || saved === "#111827")) {
          return "#ffffff";
        }
        if (isSaffronInit && (saved === "#ffffff" || saved === "#f8fafc" || saved === "#f1f5f9" || saved === "#fff")) {
          return "#000000";
        }
        if (isDaryaganjInit && (saved === "#ffffff" || saved === "#f8fafc" || saved === "#f1f5f9" || saved === "#ffffff")) {
          return "#700D21";
        }
        return saved;
      }
      return isPunjabInit ? "#ffffff" : isDaryaganjInit ? "#700D21" : "#000000";
    } catch {
      return isPunjabInit ? "#ffffff" : isDaryaganjInit ? "#700D21" : "#000000";
    }
  });
  const [showTextColorPicker, setShowTextColorPicker] = useState(false);

  // Hero section visibility (allows deleting / hiding and restoring the hero)
  const [showHero, setShowHero] = useState(() => {
    if (isPublicSite && initialShowHero !== undefined) return Boolean(initialShowHero);
    try {
      const saved = editorStorage.getItem(`sites_clone_show_hero_${sId}`);
      return saved !== null ? saved === "true" : true;
    } catch {
      return true;
    }
  });

  const updateShowHero = (val) => {
    setShowHero(val);
    try {
      editorStorage.setItem(`sites_clone_show_hero_${sId}`, val.toString());
    } catch { }
  };

  // Selected element & Draggable position states for each hero element
  const [selectedElementId, setSelectedElementId] = useState(null);
  const [heroTitlePos, setHeroTitlePos] = useState(() => {
    if (isPublicSite && initialHeroPositions?.title) return initialHeroPositions.title;
    try {
      const saved = editorStorage.getItem(`sites_clone_hero_title_pos_${sId}`);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [heroSubtitlePos, setHeroSubtitlePos] = useState(() => {
    if (isPublicSite && initialHeroPositions?.subtitle) return initialHeroPositions.subtitle;
    try {
      const saved = editorStorage.getItem(`sites_clone_hero_subtitle_pos_${sId}`);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [heroBadgePos, setHeroBadgePos] = useState(() => {
    if (isPublicSite && initialHeroPositions?.badge) return initialHeroPositions.badge;
    try {
      const saved = editorStorage.getItem(`sites_clone_hero_badge_pos_${sId}`);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [heroButtonsPos, setHeroButtonsPos] = useState(() => {
    if (isPublicSite && initialHeroPositions?.buttons) return initialHeroPositions.buttons;
    try {
      const saved = editorStorage.getItem(`sites_clone_hero_buttons_pos_${sId}`);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [heroSiteNamePos, setHeroSiteNamePos] = useState(() => {
    if (isPublicSite && initialHeroPositions?.siteName) return initialHeroPositions.siteName;
    try {
      const saved = editorStorage.getItem(`sites_clone_hero_sitename_pos_${sId}`);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [heroSpotlightPos, setHeroSpotlightPos] = useState(() => {
    if (isPublicSite && initialHeroPositions?.spotlight) return initialHeroPositions.spotlight;
    try {
      const saved = editorStorage.getItem(`sites_clone_hero_spotlight_pos_${sId}`);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  // Custom domain connection scoped per site
  const [customDomain, setCustomDomain] = useState(() => {
    try {
      return editorStorage.getItem(`sites_clone_custom_domain_${sId}`) || "";
    } catch {
      return "";
    }
  });
  const [domainModalOpen, setDomainModalOpen] = useState(false);

  // Free subdomain used to publish the site — required before publishing
  const [subdomain, setSubdomain] = useState(() => {
    try {
      return editorStorage.getItem(`sites_clone_subdomain_${sId}`) || slugify(siteName);
    } catch {
      return slugify(siteName);
    }
  });
  const [publishModalOpen, setPublishModalOpen] = useState(false);
  const [publishSuccessOpen, setPublishSuccessOpen] = useState(false);
  const [lastPublishedUrl, setLastPublishedUrl] = useState(() => {
    try {
      const sub = editorStorage.getItem(`sites_clone_subdomain_${sId}`) || slugify(siteName);
      const cust = editorStorage.getItem(`sites_clone_custom_domain_${sId}`);
      const urls = buildPublicUrls(sub, cust || null);
      return urls.primaryUrl || urls.subdomainUrl || "";
    } catch {
      return "";
    }
  });
  const [publishedDirectUrl, setPublishedDirectUrl] = useState(() => {
    try {
      const sub = editorStorage.getItem(`sites_clone_subdomain_${sId}`) || slugify(siteName);
      const cust = editorStorage.getItem(`sites_clone_custom_domain_${sId}`);
      const urls = buildPublicUrls(sub, cust || null);
      return urls.directUrl || urls.primaryUrl || "";
    } catch {
      return "";
    }
  });
  const [publishedVersion, setPublishedVersion] = useState(() => {
    try {
      const v = editorStorage.getItem(`sites_clone_published_version_${sId}`);
      return v ? parseInt(v, 10) : 1;
    } catch {
      return 1;
    }
  });
  const [publishedAtDate, setPublishedAtDate] = useState(() => {
    try {
      return editorStorage.getItem(`sites_clone_published_at_${sId}`) || null;
    } catch {
      return null;
    }
  });
  const [subdomainChecking, setSubdomainChecking] = useState(false);
  const [subdomainAvailable, setSubdomainAvailable] = useState(true);
  const [subdomainCheckMsg, setSubdomainCheckMsg] = useState("");
  const lastWarnedSubdomainRef = useRef("");
  const [suggestedSubdomain, setSuggestedSubdomain] = useState(null);
  const [isPublishingInProgress, setIsPublishingInProgress] = useState(false);
  const [publishError, setPublishError] = useState("");

  // Verify subdomain availability against backend MongoDB database in real time
  useEffect(() => {
    if (!publishModalOpen) {
      setSubdomainChecking(false);
      return;
    }

    const clean = slugifySubdomain(subdomain || "");
    if (!clean || clean.length < 3) {
      setSubdomainAvailable(true);
      setSubdomainChecking(false);
      setSubdomainCheckMsg(clean.length > 0 ? "Subdomain must be at least 3 characters" : "");
      return;
    }

    let isMounted = true;
    setSubdomainChecking(true);

    const timer = setTimeout(async () => {
      try {
        const querySiteId = sId ? `?siteId=${encodeURIComponent(sId)}` : "";
        const res = await apiGet(`/api/publish/subdomain/${encodeURIComponent(clean)}/available${querySiteId}`);
        if (!isMounted) return;

        if (res && res.available === false) {
          setSubdomainAvailable(false);
          const reason = res.reason || `Subdomain "${clean}" is already taken`;
          setSubdomainCheckMsg(reason);
          // Show warning gooey toast notification
          if (lastWarnedSubdomainRef.current !== clean) {
            lastWarnedSubdomainRef.current = clean;
            gooeyToast.warning("Subdomain Already Exists", {
              description: `"${clean}.sitesapp.io" is already in use by another website. Please choose another name.`,
              preset: "smooth",
            });
          }
        } else {
          setSubdomainAvailable(true);
          setSubdomainCheckMsg("");
          lastWarnedSubdomainRef.current = "";
        }
      } catch (err) {
        if (!isMounted) return;
        console.warn("[subdomain check error]", err);
      } finally {
        if (isMounted) setSubdomainChecking(false);
      }
    }, 350);

    return () => {
      isMounted = false;
      clearTimeout(timer);
    };
  }, [subdomain, publishModalOpen, sId]);

  const handleSaveDomain = (domain) => {
    setCustomDomain(domain);
    try {
      editorStorage.setItem(`sites_clone_custom_domain_${sId}`, domain);
    } catch { }
    if (domain) {
      showToast(`Domain "${domain}" connected successfully!`);
    } else {
      showToast("Custom domain disconnected");
    }
  };

  const heroContainerRef = useRef(null);
  const siteCanvasRef = useRef(null);
  const siteContentScrollRef = useRef(null);
  const stickerTimersRef = useRef([]);

  // Helper for active font configuration
  const activeFontObj = THEME_FONTS.find((f) => f.id === themeFont) || THEME_FONTS[0];

  // Apply a full "Website Template" preset: header theme, hero theme, font,
  // weight, sizing, text colour & site background in one shot.
  const applyWebsiteTemplate = (tpl) => {
    clearThemeStickers();
    updateHeaderData({ theme: tpl.headerTheme });
    updateHeroData({ theme: tpl.heroTheme });
    updateThemeFont(tpl.font);
    updateThemeTitleSize(tpl.titleSize);
    updateThemeFontWeight(tpl.fontWeight);
    updateThemeBodySize(tpl.bodySize);
    updateThemeTextColor(tpl.textColor);
    updateSiteBgColor(tpl.siteBgColor);
    setActiveWebsiteTemplateId(tpl.id);
    try {
      editorStorage.setItem(`sites_clone_active_template_${sId}`, tpl.id);
    } catch { }
    // Swap the hero copy & page content for topic-specific content, so only
    // material related to THIS template is shown.
    const c = getTypeContent(tpl.id, tpl.typeId) || WEBSITE_TEMPLATE_CONTENT[tpl.id];
    if (c) {
      updateHeroData({
        showBadge: true,
        badgeText: c.badgeText,
        showSubtitle: true,
        subtitle: c.subtitle,
        showPrimaryBtn: true,
        primaryBtnText: c.primaryBtnText,
        showSecondaryBtn: true,
        secondaryBtnText: c.secondaryBtnText,
        spotlightTag: c.spotlightTag,
        spotlightTitle: c.spotlightTitle,
        spotlightDesc: c.spotlightDesc,
        spotlightInfo: c.spotlightInfo,
        spotlightAction: c.spotlightAction,
      });
      setPageTitle(c.pageTitle);
      const t0 = Date.now();
      setBlocks((bs) => [
        // keep floating stickers / icons, replace everything else
        ...bs.filter((b) => b.type === "sticker" || b.type === "icon"),
        { id: t0 + 1, type: "text", content: c.welcome, align: "left" },
        ...(c.menuItems
          ? [{
            id: t0 + 2,
            type: "menu",
            title: c.menuTitle || "Menu",
            itemLabel: c.itemLabel,
            items: c.menuItems.map((mi, i) => ({ id: t0 + 20 + i, ...mi })),
          }]
          : c.showcase
            ? [{ id: t0 + 2, type: c.showcase }]
            : []),
        { id: t0 + 3, type: "hours", title: c.hoursTitle, rows: c.hours },
      ]);
    }
    showToast(`"${tpl.name}" template applied`);

    // Put the template's real photography INSIDE the site: hero background +
    // a photo gallery section. Only photos that actually load are used.
    (async () => {
      const heroUrl = (tpl.image || "").replace(/w=640/, "w=1600");
      const [heroOk, ...galOk] = await Promise.all([
        heroUrl ? probeImage(heroUrl) : Promise.resolve(false),
        ...(tpl.gallery || []).map((u) => probeImage(u)),
      ]);
      if (heroOk) {
        setHeroVideo(null);
        setHeroImage(heroUrl);
      }
      const goodGallery = (tpl.gallery || []).filter((_, i) => galOk[i]);
      if (goodGallery.length) {
        setBlocks((bs) => [
          // drop a gallery added by a previously applied template
          ...bs.filter((b) => !b.templateGallery),
          { id: Date.now() + 1000, type: "gallery", images: goodGallery, templateGallery: true },
        ]);
      }
      if (heroOk || goodGallery.length) showToast(`"${tpl.name}" photos added to your site`);
    })();
  };

  // Small default photos shown in the hero corners. Uses the applied Website
  // Template's photos, otherwise picks a template by the site's name/topic.
  const heroCornerPhotos = (() => {
    const byId = (id) => WEBSITE_TEMPLATES.find((t) => t.id === id);
    let tpl = activeWebsiteTemplateId ? byId(activeWebsiteTemplateId) : null;
    if (!tpl && allowedWebsiteTemplateIds && allowedWebsiteTemplateIds.length === 1) {
      tpl = byId(allowedWebsiteTemplateIds[0]);
    }
    if (!tpl) {
      const text = `${siteName} ${initialSiteName} ${initialPageTitle}`.toLowerCase();
      const rules = [
        [/bake|patisserie|pastr|brownie|cake|bread|theobroma|bakingo|zam.?zam|sweets/, "bakery"],
        [/care|health|medic|hospital|clinic|dental|doctor/, "medical"],
        [/cafe|café|coffee|restaurant|dine|dining|darbar|kitchen|bistro|food/, "restaurant"],
        [/gym|fitness|athletic|training|sport/, "fitness"],
        [/estate|property|architect|realty|homes/, "real-estate"],
        [/spa|beauty|salon|wellness|resort|hotel/, "beauty-spa"],
        [/law|legal|attorney/, "law"],
        [/school|academy|education|college|learn/, "education"],
        [/charity|nonprofit|foundation|donate/, "nonprofit"],
        [/boutique|fashion|retail|store|shop|verve/, "fashion"],
        [/saas|cloud|\bai\b|tech|software|nexus/, "saas"],
        [/portfolio|studio|creative|design/, "portfolio"],
      ];
      const hit = rules.find(([re]) => re.test(text));
      tpl = byId(hit ? hit[1] : "agency");
    }
    const g = (tpl.gallery || []).map((u) => u.replace(/w=900/, "w=320"));
    if (!g.length) return [];
    return [g[0], g[1] || g[0], g[2] || g[0], g[0]];
  })();

  const updateThemeFont = (fontId) => {
    setThemeFont(fontId);
    try {
      editorStorage.setItem(`sites_clone_theme_font_${sId}`, fontId);
    } catch { }
    const fontObj = THEME_FONTS.find((f) => f.id === fontId);
    showToast(`Font style "${fontObj?.name}" applied`);
  };

  const updateThemeTitleSize = (size) => {
    const numSize = typeof size === "number" ? size : parseInt(size, 10);
    setThemeTitleSize(numSize);
    try {
      editorStorage.setItem(`sites_clone_title_size_${sId}`, numSize.toString());
    } catch { }
  };

  const updateThemeFontWeight = (weight) => {
    setThemeFontWeight(weight);
    try {
      editorStorage.setItem(`sites_clone_font_weight_${sId}`, weight);
    } catch { }
  };

  const updateThemeFontStyle = (style) => {
    setThemeFontStyle(style);
    try {
      editorStorage.setItem(`sites_clone_font_style_${sId}`, style);
    } catch { }
  };

  const updateThemeBodySize = (size) => {
    setThemeBodySize(size);
    try {
      editorStorage.setItem(`sites_clone_body_size_${sId}`, size);
    } catch { }
  };

  const updateThemeTextColor = (color) => {
    setThemeTextColor(color);
    try {
      editorStorage.setItem(`sites_clone_text_color_${sId}`, color);
    } catch { }
    updateHeaderData((prev) => ({ ...prev, textColor: color, customTextColor: color }));
    updateHeroData((prev) => ({ ...prev, textColor: color }));
    showToast(`Text color updated to ${color}`);
  };

  const updateHeroTitlePos = (pos) => {
    setHeroTitlePos(pos);
    try {
      editorStorage.setItem(`sites_clone_hero_title_pos_${sId}`, JSON.stringify(pos));
    } catch { }
  };

  const resetHeroTitlePos = () => {
    setHeroTitlePos(null);
    try {
      editorStorage.removeItem(`sites_clone_hero_title_pos_${sId}`);
    } catch { }
    showToast("Title position reset to default flow");
  };

  const updateHeroSubtitlePos = (pos) => {
    setHeroSubtitlePos(pos);
    try {
      editorStorage.setItem(`sites_clone_hero_subtitle_pos_${sId}`, JSON.stringify(pos));
    } catch { }
  };

  const resetHeroSubtitlePos = () => {
    setHeroSubtitlePos(null);
    try {
      editorStorage.removeItem(`sites_clone_hero_subtitle_pos_${sId}`);
    } catch { }
    showToast("Subtitle position reset to default flow");
  };

  const updateHeroBadgePos = (pos) => {
    setHeroBadgePos(pos);
    try {
      editorStorage.setItem(`sites_clone_hero_badge_pos_${sId}`, JSON.stringify(pos));
    } catch { }
  };

  const resetHeroBadgePos = () => {
    setHeroBadgePos(null);
    try {
      editorStorage.removeItem(`sites_clone_hero_badge_pos_${sId}`);
    } catch { }
    showToast("Badge position reset to default flow");
  };

  const updateHeroButtonsPos = (pos) => {
    setHeroButtonsPos(pos);
    try {
      editorStorage.setItem(`sites_clone_hero_buttons_pos_${sId}`, JSON.stringify(pos));
    } catch { }
  };

  const resetHeroButtonsPos = () => {
    setHeroButtonsPos(null);
    try {
      editorStorage.removeItem(`sites_clone_hero_buttons_pos_${sId}`);
    } catch { }
    showToast("Buttons position reset to default flow");
  };

  const updateHeroSiteNamePos = (pos) => {
    setHeroSiteNamePos(pos);
    try {
      editorStorage.setItem(`sites_clone_hero_sitename_pos_${sId}`, JSON.stringify(pos));
    } catch { }
  };

  const resetHeroSiteNamePos = () => {
    setHeroSiteNamePos(null);
    try {
      editorStorage.removeItem(`sites_clone_hero_sitename_pos_${sId}`);
    } catch { }
    showToast("Site name position reset to default flow");
  };

  const updateHeroSpotlightPos = (pos) => {
    setHeroSpotlightPos(pos);
    try {
      if (pos) {
        editorStorage.setItem(`sites_clone_hero_spotlight_pos_${sId}`, JSON.stringify(pos));
      } else {
        editorStorage.removeItem(`sites_clone_hero_spotlight_pos_${sId}`);
      }
    } catch { }
  };

  const resetHeroSpotlightPos = () => {
    setHeroSpotlightPos(null);
    try {
      editorStorage.removeItem(`sites_clone_hero_spotlight_pos_${sId}`);
    } catch { }
    showToast("Spotlight card position reset to default flow");
  };

  // Multi-page navigation. Pages are persisted to localStorage (same pattern as
  // the rest of the editor's data) so a fresh page/file always has the content.
  const [pages, setPages] = useState(() => {
    if (isPublicSite && Array.isArray(initialPages) && initialPages.length > 0) return initialPages;
    try {
      const saved = editorStorage.getItem(`sites_clone_pages_${sId}`);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length) return parsed;
      }
      // Check current editor site cache
      const curr = editorStorage.getItem("sites_clone_current_editor_site");
      if (curr) {
        const parsedCurr = JSON.parse(curr);
        if (parsedCurr && parsedCurr.pages && Array.isArray(parsedCurr.pages) && parsedCurr.pages.length) {
          return parsedCurr.pages;
        }
      }
    } catch { }
    return buildDefaultPages(initialBlocks, initialSiteName, initialPageTitle, initialTemplateId);
  });
  useEffect(() => {
    if (isPublicSite) return;
    try {
      editorStorage.setItem(`sites_clone_pages_${sId}`, JSON.stringify(pages));
    } catch { }
  }, [pages, sId, isPublicSite]);

  // Whether this site is locked to a single page or allowed to have many.
  // Defaults to "multi" when nothing is saved yet — no forced picker dialog;
  // the choice is always changeable later from the rounded toggle in the Pages tab.
  const [siteMode, setSiteMode] = useState(() => {
    if (isPublicSite && (initialSiteMode === "single" || initialSiteMode === "multi")) return initialSiteMode;
    try {
      const saved = editorStorage.getItem(`sites_clone_mode_${sId}`);
      if (saved === "single" || saved === "multi") return saved;
    } catch { }
    return "multi"; // no saved choice yet — default straight into multi-page editing
  });
  useEffect(() => {
    try {
      if (siteMode) editorStorage.setItem(`sites_clone_mode_${sId}`, siteMode);
    } catch { }
  }, [siteMode, sId]);

  const [currentPageId, setCurrentPageId] = useState(() => {
    try {
      const hash = window.location.hash.replace("#", "");
      if (hash) {
        const matched = pages.find((p) => getPageSlug(p, pages) === hash);
        if (matched) return matched.id;
      }
    } catch { }
    return pages[0].id;
  });
  const currentPageIndex = Math.max(0, pages.findIndex((p) => p.id === currentPageId));
  const currentPage = pages[currentPageIndex] || pages[0];
  const blocks = currentPage.blocks;

  // Single-page mode: every page's content stacks in one continuous scroll
  // instead of swapping out when you click a nav link. The page you're
  // actively editing (currentPage) keeps full drag/edit controls; the other
  // pages render read-only so their content still shows in the right order.
  const isSinglePageSite = siteMode === "single";
  const pagesBeforeCurrent = isSinglePageSite ? pages.slice(0, currentPageIndex) : [];
  const pagesAfterCurrent = isSinglePageSite ? pages.slice(currentPageIndex + 1) : [];
  const pageSectionAnchorId = (page) => `page-section-${getPageSlug(page, pages)}`;

  const isTheobroma =
    initialTemplateId === "theobroma" ||
    Boolean(siteName && siteName.toLowerCase().includes("theobroma")) ||
    blocks.some((b) => b.type && b.type.startsWith("theobroma-"));

  const isDaryaganj =
    initialTemplateId === "daryaganj" ||
    activeWebsiteTemplateId === "daryaganj" ||
    Boolean(siteName && siteName.toLowerCase().includes("daryaganj")) ||
    Boolean(initialSiteName && initialSiteName.toLowerCase().includes("daryaganj")) ||
    blocks.some((b) => b.type && b.type.startsWith("daryaganj-"));

  const isPunjab =
    initialTemplateId === "punjab-grill" ||
    activeWebsiteTemplateId === "punjab-grill" ||
    Boolean(siteName && (siteName.toLowerCase().includes("punjab") || siteName.toLowerCase().includes("indian grill"))) ||
    Boolean(initialSiteName && (initialSiteName.toLowerCase().includes("punjab") || initialSiteName.toLowerCase().includes("indian grill"))) ||
    blocks.some((b) => b.type && b.type.startsWith("punjab-grill-"));

  const isRameshwaram =
    initialTemplateId === "rameshwaram-cafe" ||
    activeWebsiteTemplateId === "rameshwaram-cafe" ||
    Boolean(siteName && siteName.toLowerCase().includes("rameshwaram")) ||
    Boolean(initialSiteName && initialSiteName.toLowerCase().includes("rameshwaram")) ||
    blocks.some((b) => b.type && b.type.startsWith("rameshwaram-"));

  const isSaffron =
    initialTemplateId === "saffron" ||
    activeWebsiteTemplateId === "saffron" ||
    Boolean(siteName && siteName.toLowerCase().includes("saffron")) ||
    Boolean(initialSiteName && initialSiteName.toLowerCase().includes("saffron")) ||
    blocks.some((b) => b.type && b.type.startsWith("saffron-"));

  const isGeetham =
    initialTemplateId === "geetham-veg" ||
    activeWebsiteTemplateId === "geetham-veg" ||
    Boolean(siteName && siteName.toLowerCase().includes("geetham")) ||
    Boolean(initialSiteName && initialSiteName.toLowerCase().includes("geetham")) ||
    blocks.some((b) => b.type && b.type.startsWith("geetham-"));

  const isSwagath =
    initialTemplateId === "swagath" ||
    activeWebsiteTemplateId === "swagath" ||
    Boolean(siteName && siteName.toLowerCase().includes("swagath")) ||
    Boolean(initialSiteName && initialSiteName.toLowerCase().includes("swagath")) ||
    blocks.some((b) => b.type && b.type.startsWith("swagath-"));

  const isPrincess =
    initialTemplateId === "princess-jewelery" ||
    activeWebsiteTemplateId === "princess-jewelery" ||
    Boolean(siteName && siteName.toLowerCase().includes("princess")) ||
    Boolean(initialSiteName && initialSiteName.toLowerCase().includes("princess")) ||
    blocks.some((b) => b.type && b.type.startsWith("princess-"));

  usePrincessTheme(headerData, isPrincess);


  const isCakeStudio =
    initialTemplateId === "cake-studio" ||
    blocks.some((b) => b.type && b.type.startsWith("cakestudio-"));

  const isSweetsShop =
    initialTemplateId === "sweets-shop" ||
    blocks.some((b) => b.type && b.type.startsWith("sweets-"));

  const isElectro =
    initialTemplateId === "electro-store" ||
    initialTemplateId === "electronics" ||
    blocks.some((b) => b.type && b.type.startsWith("electro-"));

  const isMart =
    initialTemplateId === "mart-electronics" ||
    blocks.some((b) => b.type && b.type.startsWith("mart-"));

  const isEcommerceSite = Boolean(
    isElectro || isMart || initialTemplateId === "ecommerce"
  );
  const [bulkProductsModalOpen, setBulkProductsModalOpen] = useState(false);
  const [bulkPricingModalOpen, setBulkPricingModalOpen] = useState(false);
  const bulkPromptedSiteRef = useRef(null);

  useEffect(() => {
    if (isPublicSite || initialPreviewMode || !isEcommerceSite) return;
    if (bulkPromptedSiteRef.current === sId) return;
    bulkPromptedSiteRef.current = sId;
    setBulkProductsModalOpen(true);
  }, [isPublicSite, initialPreviewMode, isEcommerceSite, sId]);

  useEffect(() => {
    if (isPublicSite) return undefined;
    const handleOpenBulk = () => setBulkProductsModalOpen(true);
    window.addEventListener("mq:open-bulk-products", handleOpenBulk);
    return () => window.removeEventListener("mq:open-bulk-products", handleOpenBulk);
  }, [isPublicSite]);

  const isGym =
    initialTemplateId === "gym-club" ||
    initialTemplateId === "fitness" ||
    blocks.some((b) => b.type && b.type.startsWith("gym-"));

  const isFinder =
    initialTemplateId === "gym-finder" ||
    blocks.some((b) => b.type && b.type.startsWith("finder-"));

  const isZamZam =
    initialTemplateId === "zam-zam-sweets" ||
    blocks.some((b) => b.type && b.type.startsWith("zamzam-"));

  const isBigCup =
    initialTemplateId === "big-cup-cafe" ||
    blocks.some((b) => b.type && b.type.startsWith("bigcup-"));

  const isOpenhouse =
    initialTemplateId === "open-house-cafe" ||
    blocks.some((b) => b.type && b.type.startsWith("openhouse-"));

  const isBayleaf =
    initialTemplateId === "bay-leaf-cafe" ||
    blocks.some((b) => b.type && b.type.startsWith("bayleaf-"));

  const isGrand =
    initialTemplateId === "grand-hotel" ||
    initialTemplateId === "hotel" ||
    blocks.some((b) => b.type && b.type.startsWith("grand-"));

  const isCare =
    initialTemplateId === "carespring-hospital" ||
    initialTemplateId === "hospital" ||
    blocks.some((b) => b.type && b.type.startsWith("care-"));

  const isDental =
    initialTemplateId === "brightsmile-dental" ||
    blocks.some((b) => b.type && (b.type.startsWith("dn-") || b.type.startsWith("dental-")));

  const isAtelier =
    initialTemplateId === "alinea" ||
    initialTemplateId === "atelier-dining" ||
    blocks.some((b) => b.type && b.type.startsWith("atelier-"));

  const isTaj =
    initialTemplateId === "taj-dining" ||
    activeWebsiteTemplateId === "taj-dining" ||
    Boolean(siteName && siteName.toLowerCase().includes("taj")) ||
    Boolean(initialSiteName && initialSiteName.toLowerCase().includes("taj")) ||
    blocks.some((b) => b.type && b.type.startsWith("taj-"));

  const isRestaurantOrBakery =
    isAtelier ||
    isDental ||
    isCare ||
    isGrand ||
    isBayleaf ||
    isOpenhouse ||
    isBigCup ||
    isZamZam ||
    isFinder ||
    isGym ||
    isMart ||
    isElectro ||
    isSweetsShop ||
    isCakeStudio ||
    isTheobroma ||
    isDaryaganj ||
    isSaffron ||
    isGeetham ||
    isSwagath ||
    isPrincess ||
    isTaj ||
    initialTemplateId === "taj-dining" ||
    initialTemplateId === "princess-jewelery" ||
    initialTemplateId === "swagath" ||
    initialTemplateId === "geetham-veg" ||
    initialTemplateId === "saffron" ||
    initialTemplateId === "daryaganj" ||
    initialTemplateId === "rameshwaram-cafe" ||
    initialTemplateId === "saravana-bhavan" ||
    initialTemplateId === "punjab-grill" ||
    initialTemplateId === "restaurant" ||
    initialTemplateId === "bakery" ||
    initialTemplateId === "cafe" ||
    (siteName && (
      siteName.toLowerCase().includes("rameshwaram") ||
      siteName.toLowerCase().includes("saravana") ||
      siteName.toLowerCase().includes("restaurant") ||
      siteName.toLowerCase().includes("baker") ||
      siteName.toLowerCase().includes("bakery") ||
      siteName.toLowerCase().includes("cafe") ||
      siteName.toLowerCase().includes("grill") ||
      siteName.toLowerCase().includes("diner") ||
      siteName.toLowerCase().includes("bistro")
    )) ||
    Boolean(headerData?.showCart) ||
    blocks.some((b) => b.type === "rameshwaram-menu" || b.type === "saravana-bhavan-menu" || b.type === "punjab-grill-menu" || b.type === "cafe-menu" || b.type === "menu" || b.type === "cart");

  // The Hero headline is PER PAGE (not a single shared value) — this is what
  // makes navigating to About/Services/etc. actually look and feel like a
  // different page, instead of the exact same Hero sitting above whatever
  // blocks happen to be loaded underneath it. Falls back to the page's own
  // name so pages created before this field existed still show something
  // sensible instead of a blank headline.
  const pageTitle = currentPage.pageTitle ?? currentPage.name ?? initialPageTitle;
  const setPageTitle = (valueOrUpdater) => {
    setPages((ps) =>
      ps.map((p) => {
        if (p.id !== currentPageId) return p;
        const prevTitle = p.pageTitle ?? p.name;
        const nextTitle = typeof valueOrUpdater === "function" ? valueOrUpdater(prevTitle) : valueOrUpdater;
        return { ...p, pageTitle: nextTitle };
      })
    );
  };

  // Builds the data package renderStaticPage() needs to generate any page of
  // the site as a standalone HTML document (kept only for a possible future
  // "export/download site" feature — not used for in-app navigation).
  const buildSitePayload = () => ({
    siteName,
    heroImage,
    heroColor,
    heroData,
    showHero,
    themeTextColor,
    siteBgColor,
    pages: pages.map((p) => ({ id: p.id, name: p.name, slug: getPageSlug(p, pages), blocks: p.blocks })),
  });

  // Kept for a possible future "download/export site" feature. Not called by
  // goToPage/enterPreview any more — navigation stays inside this same file/tab.
  const openPageAsSeparateFile = (slug) => {
    const html = renderStaticPage(buildSitePayload(), slug);
    const win = window.open("", "_blank");
    if (!win) {
      showToast("Your browser blocked the new tab — please allow pop-ups to preview pages.");
      return;
    }
    win.document.open();
    win.document.write(html);
    win.document.close();
  };

  // Navigating between pages (Home/About/Services/etc.) always happens inside
  // this same running app — no new tabs, no separate documents/files.
  // Clicking any page link, whether it's in the header nav or the
  // browser-mockup tab bar at the top of the canvas, swaps which page's
  // blocks are shown AND updates the address bar (e.g. "#about"), so each
  // page feels like a real, distinct page — shareable, bookmarkable, and
  // navigable with the browser's Back/Forward buttons — while staying in
  // this same file/tab/component the whole time.
  const goToPage = (pageId) => {
    const page = pages.find((p) => p.id === pageId);
    if (!page) return;
    if (isSinglePageSite) {
      // Single page site: don't swap content out — scroll to that page's
      // section in place, right where it already sits in the stacked layout.
      setCurrentPageId(pageId);
      try {
        const el = document.getElementById(pageSectionAnchorId(page));
        el?.scrollIntoView({ behavior: "smooth", block: "start" });
      } catch { }
      return;
    }
    setCurrentPageId(pageId);
    try {
      const slug = getPageSlug(page, pages);
      const newUrl = `${window.location.pathname}${window.location.search}#${slug}`;
      window.history.pushState({ pageId }, "", newUrl);
    } catch { }
  };

  // Support the browser's Back/Forward buttons so they move between pages
  // the same way real multi-page navigation would.
  useEffect(() => {
    const onPopState = () => {
      try {
        const hash = window.location.hash.replace("#", "");
        const matched = pages.find((p) => getPageSlug(p, pages) === hash);
        if (matched) setCurrentPageId(matched.id);
        else if (!hash) setCurrentPageId(pages[0].id);
      } catch { }
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, [pages]);

  // Preview mode just hides the editing chrome (side panel, drag handles,
  // block toolbars) and renders the current page the way a visitor would
  // see it — still the same file, same tab, same component.
  const enterPreview = () => {
    setPreviewMode(true);
    gooeyToast.success('Changes saved', {
      description: 'Your changes have been saved and synced successfully.',
      preset: 'smooth',
      showProgress: true,
      timing: {
        displayDuration: 6500,
      },
    });
  };
  const exitPreview = () => {
    // If this editor was opened purely to preview a template (see Home.jsx's
    // openTemplate startInPreview flow), exiting preview should take the
    // person back to the Home page instead of dropping them into the normal
    // edit canvas, since editing was never the intent.
    if (onExitPreview) {
      onExitPreview();
      return;
    }
    setPreviewMode(false);
  };

  // Whenever the visitor/editor switches pages (e.g. clicking a header nav link
  // like "Home" or "Services"), jump the content area back to the top so the
  // page change is immediately visible instead of landing mid-scroll.
  useEffect(() => {
    if (isSinglePageSite) return; // goToPage already smooth-scrolls to the right section
    if (siteContentScrollRef.current) {
      if (typeof siteContentScrollRef.current.scrollTo === "function") {
        siteContentScrollRef.current.scrollTo({ top: 0, behavior: "smooth" });
      } else {
        siteContentScrollRef.current.scrollTop = 0;
      }
    }
  }, [currentPageId]);

  const setBlocks = (updaterOrValue) => {
    setPages((ps) =>
      ps.map((p) =>
        p.id === currentPageId
          ? { ...p, blocks: typeof updaterOrValue === "function" ? updaterOrValue(p.blocks) : updaterOrValue }
          : p
      )
    );
  };

  // Remove existing stickers when theme changes (keeps custom uploaded logo-sticker)
  const clearThemeStickers = () => {
    if (stickerTimersRef.current && stickerTimersRef.current.length > 0) {
      stickerTimersRef.current.forEach((t) => clearTimeout(t));
      stickerTimersRef.current = [];
    }
    setBlocks((prev) =>
      prev.filter(
        (b) =>
          (b.type !== "sticker" && b.type !== "icon") ||
          b.subType === "logo-sticker"
      )
    );
    setSelectedElementId(null);
  };

  const handleApplyFestivalTheme = (fest) => {
    // 1. Remove previous stickers when the theme changes!
    clearThemeStickers();

    const prevHero = { ...heroData };
    const prevHeader = { ...headerData };
    const prevSiteBg = siteBgColor;
    const prevFont = themeFont;
    const prevTextColor = themeTextColor;

    updateHeroData({
      theme: "custom",
      customBgGradient: fest.siteTheme.heroBg,
      textColor: fest.siteTheme.heroTextColor,
      subtitleColor: fest.siteTheme.heroSubtitleColor,
      badgeText: fest.siteTheme.badgeText,
      badgeTextColor: fest.siteTheme.badgeTextColor,
      badgeBg: fest.siteTheme.badgeBg,
      badgeBorder: fest.siteTheme.badgeBorder,
      primaryBtnText: fest.siteTheme.primaryBtnText,
      primaryBtnClass: fest.siteTheme.primaryBtnClass,
      secondaryBtnClass: fest.siteTheme.secondaryBtnClass,
      showBadge: true,
      showSubtitle: true,
      showPrimaryBtn: true,
    });

    updateHeaderData({
      theme: fest.siteTheme.headerTheme || "custom",
      customBgColor: fest.siteTheme.headerBg,
      customTextColor: fest.siteTheme.headerText,
      textColor: fest.siteTheme.headerText,
      ctaCustomBg: fest.siteTheme.headerCtaBg,
      ctaCustomColor: fest.siteTheme.headerCtaText,
      showLogo: true,
    });

    updateSiteBgColor(fest.siteTheme.siteBgColor);
    updateThemeTextColor(fest.siteTheme.siteTextColor || fest.siteTheme.heroTextColor || "#ffffff");

    // Automatically place default festive stickers onto page canvas
    if (fest.id === "eid") {
      // 1. Eid Crescent Moon sticker on upper-left of Hero
      insertSticker({
        id: "sticker-eid-moon-auto",
        name: "Eid Crescent Moon & Lantern",
        subType: "sticker-eid-moon",
        category: "festive",
        size: "lg",
      }, {
        size: "lg",
        lockMode: "page",
        position: { x: 55, y: 150 },
        tilt: -5,
      });

      // 2. Eid Grand Mosque sticker on upper-right of Hero
      const timerId = setTimeout(() => {
        insertSticker({
          id: "sticker-eid-mosque-auto",
          name: "Eid Grand Mosque & Minarets",
          subType: "sticker-eid-mosque",
          category: "festive",
          size: "lg",
        }, {
          size: "lg",
          lockMode: "page",
          position: { x: 560, y: 150 },
          tilt: 4,
        });
      }, 100);
      stickerTimersRef.current.push(timerId);
    } else if (fest.id === "christmas") {
      // Iceman sticker on the right of Hero
      insertSticker({
        id: "sticker-iceman",
        name: "Frosty Iceman",
        subType: "sticker-iceman",
        category: "festive",
        size: "lg",
      }, {
        size: "lg",
        lockMode: "page",
        position: { x: 580, y: 150 },
        tilt: 2,
      });

      // Snow flurry sticker on the left
      const timerId = setTimeout(() => {
        insertSticker({
          id: "sticker-snowfall",
          name: "Snow Flurry",
          subType: "sticker-snowfall",
          category: "festive",
          size: "md",
        }, {
          size: "md",
          lockMode: "page",
          position: { x: 45, y: 180 },
          tilt: -5,
        });
      }, 100);
      stickerTimersRef.current.push(timerId);
    } else if (fest.id === "diwali") {
      // 3 Diwali Crackers stickers placed randomly across the page canvas
      const crackerPositions = [
        { x: Math.floor(50 + Math.random() * 90), y: Math.floor(130 + Math.random() * 70), tilt: -8 },
        { x: Math.floor(520 + Math.random() * 100), y: Math.floor(160 + Math.random() * 90), tilt: 6 },
        { x: Math.floor(250 + Math.random() * 150), y: Math.floor(320 + Math.random() * 80), tilt: -3 }
      ];

      crackerPositions.forEach((cPos, idx) => {
        const timerId = setTimeout(() => {
          insertSticker({
            id: `sticker-diwali-crackers-${idx + 1}`,
            name: `Diwali Crackers #${idx + 1}`,
            subType: "sticker-diwali-crackers",
            category: "festive",
            size: idx === 1 ? "lg" : "md",
          }, {
            size: idx === 1 ? "lg" : "md",
            lockMode: "page",
            position: { x: cPos.x, y: cPos.y },
            tilt: cPos.tilt,
          });
        }, idx * 100);
        stickerTimersRef.current.push(timerId);
      });
    }

    showToast(`🎉 ${fest.name} theme applied across your entire site!`, () => {
      clearThemeStickers();
      updateHeroData(prevHero);
      updateHeaderData(prevHeader);
      updateSiteBgColor(prevSiteBg);
      updateThemeFont(prevFont);
      updateThemeTextColor(prevTextColor);
      showToast("Reverted to previous theme");
    });
  };

  const createNewPage = async () => {
    const name = await requestPrompt("New page name", "New page");
    if (!name || !name.trim()) return;
    const id = Date.now();
    setPages((ps) => [...ps, { id, name: name.trim(), pageTitle: name.trim(), blocks: [] }]);
    setCurrentPageId(id);
    try {
      const slug = slugifyPageName(name.trim());
      const newUrl = `${window.location.pathname}${window.location.search}#${slug}`;
      window.history.pushState({ pageId: id }, "", newUrl);
    } catch { }
    showToast(`Page "${name.trim()}" created`);
  };

  const addPage = () => {
    if (siteMode === "single") {
      showToast("This site is set to a single page — switch to \"Multiple pages\" above to add more.");
      return;
    }
    if (siteMode !== "multi") setSiteMode("multi");
    createNewPage();
  };

  // Switches between a locked single-page site and a full multi-page site.
  // Going single no longer deletes anything — About/Services/etc. stay as
  // sections that stack in one scroll, with nav links scrolling to them
  // instead of navigating away. It just turns off Add/Delete page.
  const setSiteModeChoice = (mode) => {
    if (mode === siteMode) return;
    setSiteMode(mode);
    showToast(
      mode === "single"
        ? "Site set to a single page — other pages now show as sections you scroll to"
        : "Site set to multiple pages"
    );
  };

  const renamePage = async (id) => {
    const page = pages.find((p) => p.id === id);
    const name = await requestPrompt("Rename page", page.name);
    if (!name || !name.trim()) return;
    setPages((ps) => ps.map((p) => (p.id === id ? { ...p, name: name.trim() } : p)));
    showToast(`Page renamed to "${name.trim()}"`);
  };

  const removePage = (id) => {
    if (pages.length <= 1) {
      showToast("Cannot delete the only page");
      return;
    }
    const pageToDelete = pages.find((p) => p.id === id);
    const remaining = pages.filter((p) => p.id !== id);
    setPages(remaining);
    if (currentPageId === id) setCurrentPageId(remaining[0].id);
    showToast(`Page "${pageToDelete?.name || ""}" deleted`);
  };

  const historyRef = useRef([]);
  const redoRef = useRef([]);
  const lastSnapshotRef = useRef(null);
  const isApplyingHistoryRef = useRef(false);
  const [historyCounts, setHistoryCounts] = useState({ undo: 0, redo: 0 });

  // Shared file picker
  const fileInputRef = useRef(null);
  const fileCallbackRef = useRef(null);

  // accept defaults to images; pass "video/*" to browse for background videos instead
  const openFileBrowser = (callback, accept = "image/*") => {
    fileCallbackRef.current = callback;
    if (fileInputRef.current) {
      fileInputRef.current.accept = accept;
      fileInputRef.current.value = "";
      fileInputRef.current.click();
    } else {
      const input = document.createElement("input");
      input.type = "file";
      input.accept = accept;
      input.onchange = (e) => handleFileChange(e);
      input.click();
    }
  };

  const MAX_VIDEO_SIZE_MB = 15;

  const handleFileChange = (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    if (file.type.startsWith("video/") && file.size > MAX_VIDEO_SIZE_MB * 1024 * 1024) {
      showToast(`Video is too large (max ${MAX_VIDEO_SIZE_MB}MB). Please choose a shorter/smaller clip.`);
      fileCallbackRef.current = null;
      e.target.value = "";
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (fileCallbackRef.current) fileCallbackRef.current(reader.result, file);
      fileCallbackRef.current = null;
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const handleDirectMediaUpload = (e, forcedType = null) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const isVideo = forcedType === "video" || (!forcedType && file.type.startsWith("video/"));

    if (isVideo && file.size > MAX_VIDEO_SIZE_MB * 1024 * 1024) {
      showToast(`Video is too large (max ${MAX_VIDEO_SIZE_MB}MB). Please choose a shorter/smaller clip.`);
      e.target.value = "";
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result;
      const newBlockId = Date.now();
      if (isVideo) {
        pushBlock({ id: newBlockId, type: "video", src: dataUrl, name: file.name || "Video" });
        showToast("Video uploaded & added to page");
      } else {
        pushBlock({ id: newBlockId, type: "image", src: dataUrl, name: file.name || "Image" });
        showToast("Image uploaded & added to page");
      }
      setTimeout(() => {
        const el = document.getElementById(`block-${newBlockId}`);
        if (el) {
          el.scrollIntoView({ behavior: "smooth", block: "center" });
        } else if (siteContentScrollRef.current) {
          siteContentScrollRef.current.scrollTo({
            top: siteContentScrollRef.current.scrollHeight,
            behavior: "smooth",
          });
        }
      }, 150);
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const [tab, setTab] = useState("insert");
  const [isEditDrawerOpen, setIsEditDrawerOpen] = useState(false);
  const [showUploadTypePicker, setShowUploadTypePicker] = useState(false);
  const [blocksOpen, setBlocksOpen] = useState(true);
  const [previewMode, setPreviewMode] = useState(initialPreviewMode);
  const [moreOpen, setMoreOpen] = useState(false);

  const [deviceMode, setDeviceMode] = useState("desktop"); // "desktop" | "tablet" | "mobile"
  const [isCompactViewport, setIsCompactViewport] = useState(() =>
    typeof window !== "undefined" ? window.innerWidth < 1024 : false
  );

  // Reset simulated device frame to fluid full-width when the Editor itself is in mobile/tablet viewport (< 1024px)
  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(max-width: 1023px)");
    const syncDeviceMode = (matches) => {
      setIsCompactViewport(matches);
      if (matches) setDeviceMode("desktop");
    };
    syncDeviceMode(mq.matches);
    const onChange = (e) => syncDeviceMode(e.matches);
    mq.addEventListener?.("change", onChange);
    return () => mq.removeEventListener?.("change", onChange);
  }, []);

  const [canvasReloadKey, setCanvasReloadKey] = useState(0);

  const handleReloadPreview = () => {
    if (siteCanvasRef.current) {
      siteCanvasRef.current.scrollTo({ top: 0, behavior: "smooth" });
    }
    setCanvasReloadKey((k) => k + 1);
    toast.info("Viewport reloaded");
  };
  const [modal, setModal] = useState(null); // null | "share" | "settings" | "history"

  // In-app replacement for window.prompt(): resolves the promise handed out
  // by requestPrompt() with the typed value (OK) or null (Cancel/close).
  const [promptState, setPromptState] = useState(null); // { message, resolve } | null
  const [promptValue, setPromptValue] = useState("");
  const requestPrompt = useCallback((message, defaultValue = "") => {
    return new Promise((resolve) => {
      setPromptState({ message, resolve });
      setPromptValue(defaultValue ?? "");
    });
  }, []);
  const resolvePrompt = (value) => {
    promptState?.resolve(value);
    setPromptState(null);
  };
  const [toast, setToast] = useState(null); // { message: string, onUndo?: () => void } | null
  const [hasUnpublishedChanges, setHasUnpublishedChanges] = useState(false);
  const editorHasLoadedRef = useRef(false);
  const [published, setPublished] = useState(() => {
    try {
      if (editorStorage.getItem(`sites_clone_published_${sId}`) === "true") return true;
      const saved = editorStorage.getItem("sites_clone_recent_sites");
      if (saved) {
        const list = JSON.parse(saved);
        const match = Array.isArray(list) && list.find((s) => s.id === sId);
        if (match && (match.isPublished || match.status === "Published")) return true;
      }
    } catch { }
    return false;
  });
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState(() => getCurrentUser());
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalTab, setAuthModalTab] = useState("signup");

  useEffect(() => {
    return subscribeAdminAuth((user) => {
      setCurrentUser(user || GUEST_USER);
    });
  }, []);
  const [collaborators, setCollaborators] = useState([]); // [{ email, role: "Editor" | "Viewer" }]
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState("Editor");
  const [visibility, setVisibility] = useState("Restricted");
  const [linkAccessRole, setLinkAccessRole] = useState("Viewer");
  const [iconsModalOpen, setIconsModalOpen] = useState(false);
  const [selectedStickerCat, setSelectedStickerCat] = useState("stickers");
  const [modalSearchQuery, setModalSearchQuery] = useState("");
  const [modalActiveItem, setModalActiveItem] = useState(() => STICKERS_AND_ICONS_DATA[0]);
  const [activeSectionBgBlock, setActiveSectionBgBlock] = useState(null);

  const showToast = useCallback((message, onUndo = null) => {
    setToast({ message, onUndo });
    window.clearTimeout(_editorToastTimer);
    _editorToastTimer = window.setTimeout(() => setToast(null), 3500);
  }, []);  // stable — only created once

  // Cart & Drawer Color Customization State (per-site isolation)
  const [cartBgColor, setCartBgColor] = useState(() => {
    if (initialCartBgColor) return initialCartBgColor;
    try {
      const saved = editorStorage.getItem(`sites_clone_cart_bg_${sId}`);
      if (saved) return saved;
      const curr = editorStorage.getItem("sites_clone_current_editor_site");
      if (curr) {
        const parsed = JSON.parse(curr);
        if (parsed?.cartBg || parsed?.cartBgColor) return parsed.cartBg || parsed.cartBgColor;
      }
    } catch { }
    return "";
  });

  useEffect(() => {
    if (initialCartBgColor) setCartBgColor(initialCartBgColor);
  }, [initialCartBgColor]);

  const updateCartBgColor = (color) => {
    setCartBgColor(color);
    try {
      if (color) editorStorage.setItem(`sites_clone_cart_bg_${sId}`, color);
      else editorStorage.removeItem(`sites_clone_cart_bg_${sId}`);
    } catch { }
    showToast(color ? `Cart background set to ${color}` : "Cart background reset to default");
  };

  const [cartTextColor, setCartTextColor] = useState(() => {
    if (initialCartTextColor) return initialCartTextColor;
    try {
      const saved = editorStorage.getItem(`sites_clone_cart_text_${sId}`);
      if (saved) return saved;
      const curr = editorStorage.getItem("sites_clone_current_editor_site");
      if (curr) {
        const parsed = JSON.parse(curr);
        if (parsed?.cartText || parsed?.cartTextColor) return parsed.cartText || parsed.cartTextColor;
      }
    } catch { }
    return "";
  });

  useEffect(() => {
    if (initialCartTextColor) setCartTextColor(initialCartTextColor);
  }, [initialCartTextColor]);

  const updateCartTextColor = (color) => {
    setCartTextColor(color);
    try {
      if (color) editorStorage.setItem(`sites_clone_cart_text_${sId}`, color);
      else editorStorage.removeItem(`sites_clone_cart_text_${sId}`);
    } catch { }
    showToast(color ? `Cart text color set to ${color}` : "Cart text color reset to default");
  };

  // Toast Notification Color Customization State (per-site isolation)
  const [toastBgColor, setToastBgColor] = useState(() => {
    if (initialToastBgColor) return initialToastBgColor;
    try {
      return editorStorage.getItem(`sites_clone_toast_bg_${sId}`) || "#0f172a";
    } catch {
      return "#0f172a";
    }
  });

  const updateToastBgColor = (color) => {
    setToastBgColor(color);
    try {
      editorStorage.setItem(`sites_clone_toast_bg_${sId}`, color);
    } catch { }
    showToast(`Toast background set to ${color}`);
  };

  const [toastTextColor, setToastTextColor] = useState(() => {
    if (initialToastTextColor) return initialToastTextColor;
    try {
      return editorStorage.getItem(`sites_clone_toast_text_${sId}`) || "#ffffff";
    } catch {
      return "#ffffff";
    }
  });

  const updateToastTextColor = (color) => {
    setToastTextColor(color);
    try {
      editorStorage.setItem(`sites_clone_toast_text_${sId}`, color);
    } catch { }
    showToast(`Toast text color set to ${color}`);
  };

  const pushBlock = (block) => {
    setBlocks((b) => [...b, block]);
    showToast("Block added");
  };

  const removeBlock = (id) => {
    const targetBlock = blocks.find((b) => b.id === id);
    const targetIndex = blocks.findIndex((b) => b.id === id);
    setBlocks((b) => b.filter((blk) => blk.id !== id));
    showToast("Block deleted", () => {
      if (targetBlock) {
        setBlocks((b) => {
          const arr = [...b];
          arr.splice(targetIndex, 0, targetBlock);
          return arr;
        });
      }
    });
  };

  const updateBlock = (id, updater) => {
    setBlocks((b) =>
      b.map((blk) => {
        if (blk.id !== id) return blk;
        const patch = typeof updater === "function" ? updater(blk) : updater;
        return { ...blk, ...patch };
      })
    );
  };

  // Drag-and-drop reordering with visual drop indicators.
  // dragIndexRef is a ref (not state) so event handlers always read the
  // current value — drag events fire between React renders and would
  // otherwise see a stale null from the previous render cycle.
  const dragIndexRef = useRef(null);
  const [dragIndex, setDragIndex] = useState(null); // mirror for visual opacity
  const [dropTarget, setDropTarget] = useState(null); // { index: number, position: 'before' | 'after' } | null

  const reorderBlocks = (from, to) => {
    if (from === to || from == null || to == null) return;
    setBlocks((b) => {
      const arr = [...b];
      const [moved] = arr.splice(from, 1);
      arr.splice(to, 0, moved);
      return arr;
    });
  };

  const handleDragStart = (e, index) => {
    if (previewMode) return;
    dragIndexRef.current = index;
    setDragIndex(index);
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/plain", `${index}`);
  };

  const handleDragOver = (e, index) => {
    if (previewMode || dragIndexRef.current === null) return;
    e.preventDefault();
    e.stopPropagation();
    e.dataTransfer.dropEffect = "move";

    const rect = e.currentTarget.getBoundingClientRect();
    const relY = e.clientY - rect.top;
    const position = relY < rect.height / 2 ? "before" : "after";

    setDropTarget((prev) => {
      if (prev && prev.index === index && prev.position === position) return prev;
      return { index, position };
    });
  };

  const handleDrop = (e, index) => {
    if (previewMode) return;
    e.preventDefault();
    e.stopPropagation();

    const fromIndex = dragIndexRef.current;
    const dt = dropTarget; // capture before clearing

    dragIndexRef.current = null;
    setDragIndex(null);
    setDropTarget(null);

    if (fromIndex === null || dt === null) return;

    // Compute the true destination index.
    // When we splice `fromIndex` out, indices shift — account for that.
    let toIndex = dt.index;
    if (dt.position === "after") toIndex += 1;

    // If dragging downward, removing the source shifts later items up by 1.
    if (fromIndex < toIndex) toIndex -= 1;

    if (fromIndex !== toIndex && toIndex >= 0 && toIndex < blocks.length) {
      reorderBlocks(fromIndex, toIndex);
      showToast("Block moved");
    }
  };

  const handleDragEnd = () => {
    dragIndexRef.current = null;
    setDragIndex(null);
    setDropTarget(null);
  };

  const moveBlockUp = (index) => {
    if (index <= 0) return;
    reorderBlocks(index, index - 1);
    showToast("Moved up");
  };

  const moveBlockDown = (index) => {
    if (index >= blocks.length - 1) return;
    reorderBlocks(index, index + 1);
    showToast("Moved down");
  };

  const duplicateBlock = (index) => {
    const block = blocks[index];
    let uid = Date.now();
    const nextId = () => uid++;
    const cloned = { ...block, id: nextId() };
    if (cloned.items) cloned.items = cloned.items.map((it) => ({ ...it, id: nextId() }));
    if (cloned.rows) cloned.rows = cloned.rows.map((r) => ({ ...r }));
    if (cloned.images) cloned.images = [...cloned.images];

    setBlocks((b) => {
      const arr = [...b];
      arr.splice(index + 1, 0, cloned);
      return arr;
    });
    showToast("Block duplicated");
  };

  // Track full editor state snapshots automatically so every edit (blocks, hero, header, theme, pages) is undoable
  useEffect(() => {
    const snapshotJson = JSON.stringify({
      pages,
      currentPageId,
      heroData,
      headerData,
      siteBgColor,
      siteName,
      pageTitleAlign,
      logo,
      heroColor,
      heroImage,
      heroVideo,
      showSiteHeader,
      themeFont,
      themeTextColor,
      themeTitleSize,
      themeFontWeight,
      themeFontStyle,
      themeBodySize,
    });

    if (lastSnapshotRef.current === null) {
      lastSnapshotRef.current = snapshotJson;
      return;
    }
    if (snapshotJson === lastSnapshotRef.current) return;

    if (isApplyingHistoryRef.current) {
      isApplyingHistoryRef.current = false;
      lastSnapshotRef.current = snapshotJson;
      setHistoryCounts({ undo: historyRef.current.length, redo: redoRef.current.length });
      return;
    }

    historyRef.current.push(lastSnapshotRef.current);
    if (historyRef.current.length > 60) {
      historyRef.current.shift();
    }
    redoRef.current = [];
    lastSnapshotRef.current = snapshotJson;
    setHistoryCounts({ undo: historyRef.current.length, redo: redoRef.current.length });
  }, [
    pages,
    currentPageId,
    heroData,
    headerData,
    siteBgColor,
    siteName,
    pageTitleAlign,
    logo,
    heroColor,
    heroImage,
    heroVideo,
    showSiteHeader,
    themeFont,
    themeTextColor,
    themeTitleSize,
    themeFontWeight,
    themeFontStyle,
    themeBodySize,
  ]);

  const applyEditorSnapshot = useCallback((snapshotJson) => {
    if (!snapshotJson) return;
    try {
      const snap = JSON.parse(snapshotJson);
      isApplyingHistoryRef.current = true;
      if (Array.isArray(snap.pages)) setPages(snap.pages);
      if (snap.currentPageId !== undefined) setCurrentPageId(snap.currentPageId);
      if (snap.heroData) {
        setHeroData(snap.heroData);
        try { editorStorage.setItem(`sites_clone_hero_data_${sId}`, JSON.stringify(snap.heroData)); } catch {}
      }
      if (snap.headerData) {
        setHeaderData(snap.headerData);
        try { editorStorage.setItem(`sites_clone_header_data_${sId}`, JSON.stringify(snap.headerData)); } catch {}
      }
      if (snap.siteBgColor !== undefined) setSiteBgColor(snap.siteBgColor);
      if (snap.siteName !== undefined) setSiteName(snap.siteName);
      if (snap.pageTitleAlign !== undefined) setPageTitleAlign(snap.pageTitleAlign);
      if (snap.logo !== undefined) updateLogo(snap.logo);
      if (snap.heroColor !== undefined) setHeroColor(snap.heroColor);
      if (snap.heroImage !== undefined) setHeroImage(snap.heroImage);
      if (snap.heroVideo !== undefined) setHeroVideo(snap.heroVideo);
      if (snap.showSiteHeader !== undefined) setShowSiteHeader(snap.showSiteHeader);
      if (snap.themeFont !== undefined) setThemeFont(snap.themeFont);
      if (snap.themeTextColor !== undefined) setThemeTextColor(snap.themeTextColor);
      if (snap.themeTitleSize !== undefined) setThemeTitleSize(snap.themeTitleSize);
      if (snap.themeFontWeight !== undefined) setThemeFontWeight(snap.themeFontWeight);
      if (snap.themeFontStyle !== undefined) setThemeFontStyle(snap.themeFontStyle);
      if (snap.themeBodySize !== undefined) setThemeBodySize(snap.themeBodySize);
    } catch (err) {
      isApplyingHistoryRef.current = false;
      console.warn("[Editor] Failed applying history snapshot:", err);
    }
  }, [sId]);

  const undo = useCallback(() => {
    if (historyRef.current.length === 0) {
      showToast("Nothing to undo");
      return;
    }
    const prevJson = historyRef.current.pop();
    if (lastSnapshotRef.current !== null) {
      redoRef.current.push(lastSnapshotRef.current);
    }
    applyEditorSnapshot(prevJson);
    setHistoryCounts({ undo: historyRef.current.length, redo: redoRef.current.length });
    showToast("Action undone");
  }, [applyEditorSnapshot, showToast]);

  const redo = useCallback(() => {
    if (redoRef.current.length === 0) {
      showToast("Nothing to redo");
      return;
    }
    const nextJson = redoRef.current.pop();
    if (lastSnapshotRef.current !== null) {
      historyRef.current.push(lastSnapshotRef.current);
    }
    applyEditorSnapshot(nextJson);
    setHistoryCounts({ undo: historyRef.current.length, redo: redoRef.current.length });
    showToast("Action redone");
  }, [applyEditorSnapshot, showToast]);

  // Keyboard shortcuts: Ctrl/Cmd+Z for Undo, Ctrl/Cmd+Y or Ctrl/Cmd+Shift+Z for Redo
  useEffect(() => {
    if (previewMode) return;
    const onKeyDown = (e) => {
      if (!(e.ctrlKey || e.metaKey) || e.altKey) return;
      const target = e.target;
      const isEditable =
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable);
      if (isEditable) return;

      const key = (e.key || "").toLowerCase();
      if (key === "z" && !e.shiftKey) {
        e.preventDefault();
        undo();
      } else if (key === "y" || (key === "z" && e.shiftKey)) {
        e.preventDefault();
        redo();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [previewMode, undo, redo]);

  const insertForm = (presetType = "contact") => {
    const preset = FORM_PRESETS.find((p) => p.id === presetType) || FORM_PRESETS[0];
    pushBlock({
      id: Date.now(),
      type: "form",
      title: preset.title,
      description: preset.description,
      submitText: preset.submitText,
      buttonColor: preset.buttonColor,
      fields: preset.fields,
    });
  };

  const insertText = () => pushBlock({ id: Date.now(), type: "text", content: "New text block — click to edit", align: "left" });
  const insertImage = () => {
    openFileBrowser((dataUrl, file) => {
      const newBlockId = Date.now();
      pushBlock({ id: newBlockId, type: "image", src: dataUrl, name: file?.name || "Image" });
      showToast("Image added to page");
      setTimeout(() => {
        const el = document.getElementById(`block-${newBlockId}`);
        if (el) el.scrollIntoView({ behavior: "smooth", block: "center" });
        else if (siteContentScrollRef.current) {
          siteContentScrollRef.current.scrollTo({ top: siteContentScrollRef.current.scrollHeight, behavior: "smooth" });
        }
      }, 150);
    }, "image/*");
  };
  const insertVideo = () => {
    openFileBrowser((dataUrl, file) => {
      const newBlockId = Date.now();
      pushBlock({ id: newBlockId, type: "video", src: dataUrl, name: file?.name || "Video" });
      showToast("Video added to page");
      setTimeout(() => {
        const el = document.getElementById(`block-${newBlockId}`);
        if (el) el.scrollIntoView({ behavior: "smooth", block: "center" });
        else if (siteContentScrollRef.current) {
          siteContentScrollRef.current.scrollTo({ top: siteContentScrollRef.current.scrollHeight, behavior: "smooth" });
        }
      }, 150);
    }, "video/*");
  };
  const insertEmbed = async () => {
    const url = await requestPrompt("Paste a URL to embed (YouTube, Google Maps, etc.)");
    if (!url || !url.trim()) return;
    pushBlock({ id: Date.now(), type: "embed", url: url.trim() });
  };
  const insertDrive = async () => {
    const url = await requestPrompt("Paste a Google Drive file link");
    if (!url || !url.trim()) return;
    const name = (await requestPrompt("File name to display", "Drive file")) || "Drive file";
    pushBlock({ id: Date.now(), type: "drive", url: url.trim(), name: name.trim() });
  };

  const handleUploadLogo = () => {
    openFileBrowser((dataUrl) => {
      setLogoCropSrc(dataUrl);
    }, "image/*");
  };

  const insertWhatsApp = async () => {
    const number = await requestPrompt("Enter WhatsApp phone number with country code (e.g. +91 98765 43210):", "+91 98765 43210");
    if (!number || !number.trim()) return;
    pushBlock({
      id: Date.now(),
      type: "whatsapp",
      phone: number.trim(),
      message: "Hello! I am reaching out from your website.",
      title: "Chat with Us on WhatsApp",
      subtitle: "Have questions or need instant support? Message our team directly on WhatsApp.",
      buttonText: "Message on WhatsApp",
    });
    showToast("WhatsApp integration added to page");
  };

  const insertLayout = (variant) => {
    const defaults = LAYOUT_DEFAULTS[variant] || {};
    pushBlock({
      id: Date.now(),
      type: "layout",
      variant,
      images: defaults.images ? [...defaults.images] : [],
      texts: defaults.texts ? defaults.texts.map((t) => ({ ...t })) : [],
    });
  };
  const insertMenu = () => {
    const uid = Date.now();
    const meta = getSiteSpecificMenuMeta(siteName, pageTitle);
    pushBlock({
      id: uid,
      type: "menu",
      title: meta.title,
      itemLabel: meta.itemLabel,
      items: [{ id: uid + 1, name: meta.defaultName, desc: meta.defaultDesc, price: meta.defaultPrice }],
    });
  };
  const insertBakeryAbout = () => pushBlock({ id: Date.now(), type: "bakery-about" });
  const insertHours = () =>
    pushBlock({ id: Date.now(), type: "hours", rows: [{ day: "Monday – Friday", time: "9:00 AM – 9:00 PM" }] });
  const insertReservation = () => pushBlock({ id: Date.now(), type: "reservation" });
  const insertGallery = () => pushBlock({ id: Date.now(), type: "gallery", count: 3 });
  const insertCart = () => {
    pushBlock({
      id: Date.now(),
      type: "cart",
      title: "Your Selected Delicacies",
      subtitle: "Review your authentic selections before placing your order"
    });
    updateHeaderData({ showCart: true });
    setIsCartDrawerOpen(true);
    showToast("Cart function activated: Navbar Cart button added & Menu ordering enabled");
  };

  const insertSticker = (preset, overrides = {}) => {
    const newId = Date.now();
    const fallbackLogo = headerData?.logo || (typeof festivalTheme !== "undefined" ? festivalTheme?.logoUrl : null);
    const resolvedLogo = overrides.logoSrc || preset.logoSrc || (preset.subType === "logo-sticker" ? fallbackLogo : undefined);

    // Position relative to current content viewport scroll so it appears directly where the user is looking
    const isScreenLocked = overrides.lockMode === "screen";
    const currentScrollY = isScreenLocked ? 0 : (siteContentScrollRef.current?.scrollTop || 0);
    const defaultY = overrides.position?.y !== undefined ? overrides.position.y : (180 + currentScrollY);
    const defaultX = overrides.position?.x !== undefined ? overrides.position.x : 380;

    pushBlock({
      id: newId,
      type: "sticker",
      subType: preset.subType,
      name: preset.name,
      src: overrides.src || preset.src,
      fill: overrides.fill || preset.fill,
      accent: overrides.accent || preset.accent,
      peelColor: overrides.peelColor || preset.peelColor,
      companyName: overrides.companyName || preset.companyName || (preset.subType === "logo-sticker" ? (headerData?.siteTitle || "BRAND LOGO") : "COMPANY NAME"),
      slogan: overrides.slogan || preset.slogan || "YOUR SLOGAN GOES HERE",
      estYear: overrides.estYear || preset.estYear || "EST. 2026",
      subText: overrides.subText || preset.subText || (preset.subType === "logo-sticker" ? "OFFICIAL LOGO" : "WWW.YOURWEBSITE.COM"),
      logoSrc: resolvedLogo,
      size: overrides.size || preset.size || (preset.subType === "logo-sticker" ? "lg" : "md"),
      align: "center",
      tilt: overrides.tilt !== undefined ? overrides.tilt : (preset.subType === "logo-sticker" ? 0 : -3),
      mode: "floating", // Canva-style floating placement anywhere!
      lockMode: overrides.lockMode || "page", // "page" (anchored to page section, scrolls with content) or "screen" (pinned to screen viewport)
      isLocked: overrides.isLocked || false, // true = freeze coordinates
      position: { x: defaultX, y: defaultY },
      zIndex: overrides.zIndex || (preset.subType === "logo-sticker" ? 50 : 35),
    });
    setSelectedElementId(`sticker-${newId}`);
    showToast(`Added ${preset.name} — Anchored to page content!`);
  };

  const insertLogoSticker = (customLogoUrl = null) => {
    const fallbackLogo = headerData?.logo || (typeof festivalTheme !== "undefined" ? festivalTheme?.logoUrl : null);
    const defaultLogo = customLogoUrl || fallbackLogo;
    const currentScrollY = siteContentScrollRef.current?.scrollTop || 0;
    insertSticker({
      id: "sticker-brand-logo-custom",
      name: "Brand Logo (Floating)",
      subType: "logo-sticker",
      category: "logos",
      companyName: headerData?.siteTitle || "BRAND LOGO",
      subText: "OFFICIAL LOGO",
      fill: "#ffffff",
      accent: "#2563eb",
      stroke: "#cbd5e1",
      logoSrc: defaultLogo,
    }, {
      logoSrc: defaultLogo,
      size: "lg",
      lockMode: "page",
      position: { x: 260, y: 180 + currentScrollY },
      zIndex: 50,
      tilt: 0,
    });
  };

  // Add a picked image (from the Images library or uploaded by the user) onto the current site page
  const insertImageOnSite = (imageUrl, imageName = "Image") => {
    insertSticker(
      {
        id: `image-${Date.now()}`,
        name: imageName,
        subType: "image-sticker",
        category: "images",
        src: imageUrl,
      },
      { size: "lg", lockMode: "page" }
    );
  };

  const insertCollapsible = () =>
    pushBlock({ id: Date.now(), type: "collapsible", title: "Section title", content: "Add details here.", expanded: true });
  const insertToc = () => pushBlock({ id: Date.now(), type: "toc" });
  const insertCarousel = () => pushBlock({ id: Date.now(), type: "carousel", images: [null, null, null], index: 0 });
  const insertButton = () => pushBlock({ id: Date.now(), type: "button", label: "Button", url: "" });
  const insertDivider = () => pushBlock({ id: Date.now(), type: "divider" });
  const insertSpacer = () => pushBlock({ id: Date.now(), type: "spacer", height: 56 });
  const insertSocial = () =>
    pushBlock({
      id: Date.now(), type: "social",
      links: [{ platform: "instagram", url: "" }, { platform: "facebook", url: "" }, { platform: "twitter", url: "" }],
    });
  const insertPlaceholder = () => pushBlock({ id: Date.now(), type: "placeholder" });
  const insertYoutube = async () => {
    const url = await requestPrompt("Paste a YouTube video URL");
    if (!url || !url.trim()) return;
    pushBlock({ id: Date.now(), type: "youtube", url: url.trim() });
  };
  const insertCalendar = async () => {
    const url = await requestPrompt("Paste a Google Calendar link");
    if (!url || !url.trim()) return;
    const name = (await requestPrompt("Calendar name to display", "Restaurant hours calendar")) || "Calendar";
    pushBlock({ id: Date.now(), type: "calendar", url: url.trim(), name: name.trim() });
  };

  const copyLink = async () => {
    const url = `https://sites.google.com/view/${slugify(siteName)}`;
    try {
      await navigator.clipboard.writeText(url);
      showToast("Link copied to clipboard");
    } catch {
      showToast(url);
    }
    setMoreOpen(false);
  };

  const handlePublish = async () => {
    if (published && !hasUnpublishedChanges) {
      setPublishSuccessOpen(true);
      return;
    }
    if (!published) {
      setPublishError("");
      setPublishModalOpen(true);
      return;
    }
    await confirmPublish();
  };

  const confirmPublish = async (e) => {
    e?.preventDefault();
    if (!subdomainAvailable) {
      gooeyToast.warning("Subdomain Already Exists", {
        description: subdomainCheckMsg || "This subdomain is already in use by another website. Please pick a different name.",
        preset: "smooth",
      });
      setPublishError(subdomainCheckMsg || "This subdomain is already taken.");
      return;
    }

    const cleanSubdomain = slugifySubdomain(subdomain || siteName || "site");
    const subValidationErr = validateSubdomain(cleanSubdomain);
    if (subValidationErr) {
      setPublishError(subValidationErr);
      return;
    }

    try {
      const checkRes = await apiGet(`/api/publish/subdomain/${encodeURIComponent(cleanSubdomain)}/available?siteId=${encodeURIComponent(sId || "")}`);
      if (checkRes && checkRes.available === false) {
        setSubdomainAvailable(false);
        const reason = checkRes.reason || `Subdomain "${cleanSubdomain}" is already taken`;
        setSubdomainCheckMsg(reason);
        gooeyToast.warning("Subdomain Already Exists", {
          description: `"${cleanSubdomain}.sitesapp.io" is already in use. Please choose another name.`,
          preset: "smooth",
        });
        setPublishError(reason);
        return;
      }
    } catch {}

    setSubdomain(cleanSubdomain);
    setIsPublishingInProgress(true);

    const now = new Date();
    const newVersion = (publishedVersion || 1) + (published ? 1 : 0);
    const urls = buildPublicUrls(cleanSubdomain, customDomain || null);
    const primaryLiveUrl = urls.primaryUrl || (customDomain ? `https://${customDomain}` : getLiveSiteDirectUrl(cleanSubdomain));

    try {
      editorStorage.setItem(`sites_clone_subdomain_${sId}`, cleanSubdomain);
      if (customDomain) {
        editorStorage.setItem(`sites_clone_custom_domain_${sId}`, customDomain);
      }
      editorStorage.setItem(`sites_clone_published_${sId}`, "true");
      editorStorage.setItem(`sites_clone_published_version_${sId}`, String(newVersion));
      editorStorage.setItem(`sites_clone_published_at_${sId}`, now.toISOString());
    } catch { }

    setPublished(true);
    setPublishedVersion(newVersion);
    setPublishedAtDate(now.toISOString());
    setLastPublishedUrl(urls.primaryUrl || urls.subdomainUrl);
    setPublishedDirectUrl(urls.directUrl || urls.primaryUrl);

    const snapshot = {
      siteName: siteName || "Published Website",
      title: siteName || "Published Website",
      pageTitle: pageTitle || "",
      pageTitleAlign: pageTitleAlign || "left",
      logo: logo || null,
      blocks: blocks || [],
      pages: pages || [],
      siteMode: siteMode || "multi",
      heroColor: heroColor || "#2f3b40",
      heroImage: heroImage || null,
      heroVideo: heroVideo || null,
      siteBgColor: siteBgColor || "#ffffff",
      showHeader: showSiteHeader !== false,
      headerData: headerData || {},
      showHero: showHero !== false,
      heroData: heroData || {},
      activeTemplate: activeWebsiteTemplateId || null,
      themeFont: themeFont || "google-sans",
      titleSize: Number(themeTitleSize) || 56,
      fontWeight: themeFontWeight || "300",
      fontStyle: themeFontStyle || "normal",
      bodySize: themeBodySize || "text-base",
      textColor: themeTextColor || "#000000",
      heroPositions: {
        title: heroTitlePos || null,
        subtitle: heroSubtitlePos || null,
        badge: heroBadgePos || null,
        buttons: heroButtonsPos || null,
        siteName: heroSiteNamePos || null,
        spotlight: heroSpotlightPos || null,
      },
      cartBg: cartBgColor || null,
      cartText: cartTextColor || null,
      toastBg: toastBgColor || null,
      toastText: toastTextColor || null,
      templateId: initialTemplateId || null,
      subdomain: cleanSubdomain,
      customDomain: customDomain || null,
    };

    try {
      editorStorage.setItem(`sites_clone_published_snapshot_${cleanSubdomain.toLowerCase()}`, JSON.stringify(snapshot));
      editorStorage.setItem(`sites_clone_pages_${sId}`, JSON.stringify(pages));
      editorStorage.setItem("sites_clone_current_editor_site", JSON.stringify({
        id: sId,
        siteName: siteName || "Untitled Website",
        title: siteName || "Untitled Website",
        pageTitle: pageTitle || "",
        blocks,
        pages,
        heroColor,
        heroImage,
        heroVideo,
        siteBgColor,
        cartBg: cartBgColor || null,
        cartText: cartTextColor || null,
        toastBg: toastBgColor || null,
        toastText: toastTextColor || null,
        templateId: initialTemplateId,
        subdomain: cleanSubdomain,
        customDomain,
        isPublished: true,
        status: "Published",
      }));
      const saved = editorStorage.getItem("sites_clone_recent_sites");
      let list = saved ? JSON.parse(saved) : [];
      if (Array.isArray(list)) {
        const idx = list.findIndex((s) => String(s.id) === String(sId));
        const siteRecord = {
          id: sId,
          siteName: siteName || "Untitled Website",
          title: siteName || "Untitled Website",
          pageTitle: pageTitle || "",
          blocks,
          pages,
          heroColor,
          heroImage,
          siteBgColor,
          cartBg: cartBgColor || null,
          cartText: cartTextColor || null,
          toastBg: toastBgColor || null,
          toastText: toastTextColor || null,
          initialSiteBgColor: siteBgColor,
          templateId: initialTemplateId,
          isPublished: true,
          status: "Published",
          domain: primaryLiveUrl,
          subdomain: cleanSubdomain,
          customDomain: customDomain || null,
          publishedVersion: newVersion,
          opened: "Published just now",
        };
        if (idx >= 0) {
          list[idx] = { ...list[idx], ...siteRecord };
        } else {
          list.unshift(siteRecord);
        }
        editorStorage.setItem("sites_clone_recent_sites", JSON.stringify(list));
        editorStorage.setItem("sites_clone_current_editor_site", JSON.stringify(siteRecord));
      }
    } catch { }

    await flushPendingEditorChanges().catch(() => { });

    try {
      await apiPost(`/api/publish/${encodeURIComponent(sId)}`, {
        projectName: siteName,
        subdomain: cleanSubdomain,
        customDomain: customDomain || null,
        cartBg: cartBgColor || null,
        cartText: cartTextColor || null,
        toastBg: toastBgColor || null,
        toastText: toastTextColor || null,
        snapshot,
      });
    } catch (err) {
      setPublished(false);
      try {
        editorStorage.removeItem(`sites_clone_published_${sId}`);
      } catch {}
      setIsPublishingInProgress(false);
      const errMsg = err?.message || "Failed to publish website.";
      setPublishError(errMsg);
      gooeyToast.error("Publish Blocked", {
        description: errMsg,
        preset: "smooth",
      });
      return;
    }

    setIsPublishingInProgress(false);
    setHasUnpublishedChanges(false);
    setPublishModalOpen(false);
    showToast(`Published! Live at ${urls.directUrl || urls.primaryUrl}`);
    if (typeof window !== "undefined") {
      const adminUrl = getPortalUrl("admin", `?websiteId=${encodeURIComponent(sId)}`);
      window.location.href = adminUrl;
    }
  };

  const sendInvite = () => {
    if (!inviteEmail.trim()) return;
    setCollaborators((c) => [...c, { email: inviteEmail.trim(), role: inviteRole }]);
    setInviteEmail("");
    showToast(`Invited as ${inviteRole}`);
  };

  // Auto-sync working site back to recent sites in localStorage
  const syncWorkingSiteToRecent = useCallback(() => {
    // If opened purely in template preview mode and user hasn't switched to edit, do not save
    if (initialPreviewMode && previewMode) return;
    if (editorHasLoadedRef.current && published) {
      setHasUnpublishedChanges(true);
    }
    editorHasLoadedRef.current = true;
    try {
      const saved = editorStorage.getItem("sites_clone_recent_sites");
      let list = saved ? JSON.parse(saved) : [];
      if (!Array.isArray(list)) list = [];
      const currentId = currentSiteIdRef.current;
      const existingIdx = list.findIndex((s) => s.id === currentId);
      const isSitePublished =
        published ||
        (() => {
          try {
            if (editorStorage.getItem(`sites_clone_published_${currentId}`) === "true") return true;
            if (existingIdx >= 0 && (list[existingIdx].isPublished || list[existingIdx].status === "Published")) return true;
          } catch { }
          return false;
        })();
      const resolvedDomain = customDomain || (subdomain ? `${subdomain}.sitesapp.io` : (existingIdx >= 0 ? list[existingIdx].domain : null));
      const resolvedSubdomain = subdomain || (existingIdx >= 0 ? list[existingIdx].subdomain : null);
      const siteObj = {
        id: currentId,
        title: siteName || initialSiteName || "Untitled site",
        opened: "Edited just now",
        thumb: initialTemplateId || "blank",
        pageTitle: pageTitle || "",
        heroColor: heroColor || "#2f3b40",
        heroImage: heroImage || null,
        // Background video is intentionally left out of the lightweight "recent sites"
        // snapshot — as a base64 data URL it can easily blow past localStorage's quota.
        blocks: blocks || [],
        siteBgColor: siteBgColor || "#ffffff",
        cartBg: cartBgColor || null,
        cartText: cartTextColor || null,
        toastBg: toastBgColor || null,
        toastText: toastTextColor || null,
        templateId: initialTemplateId || null,
        isPublished: isSitePublished,
        status: isSitePublished ? "Published" : "Draft",
        domain: resolvedDomain,
        subdomain: resolvedSubdomain,
      };
      if (existingIdx >= 0) {
        list[existingIdx] = { ...list[existingIdx], ...siteObj };
      } else {
        list.unshift(siteObj);
      }
      editorStorage.setItem("sites_clone_recent_sites", JSON.stringify(list));
      editorStorage.setItem("sites_clone_current_editor_site", JSON.stringify(siteObj));

      if (isSitePublished && resolvedSubdomain) {
        try {
          editorStorage.setItem(
            `sites_clone_published_snapshot_${resolvedSubdomain.toLowerCase()}`,
            JSON.stringify({
              siteName: siteName || siteObj.title,
              title: siteName || siteObj.title,
              pageTitle: pageTitle || "",
              blocks: blocks || [],
              pages: pages || [],
              heroColor: heroColor || "#2f3b40",
              heroImage: heroImage || null,
              siteBgColor: siteBgColor || "#ffffff",
              cartBg: cartBgColor || null,
              cartText: cartTextColor || null,
              toastBg: toastBgColor || null,
              toastText: toastTextColor || null,
              templateId: initialTemplateId || null,
              subdomain: resolvedSubdomain,
              customDomain: customDomain || null,
            })
          );
          fetch(`/api/publish/${encodeURIComponent(currentId)}/sync`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              projectName: siteName || siteObj.title,
              subdomain: resolvedSubdomain,
              customDomain: customDomain || null,
              cartBg: cartBgColor || null,
              cartText: cartTextColor || null,
              snapshot: {
                siteName: siteName || siteObj.title,
                title: siteName || siteObj.title,
                pageTitle: pageTitle || "",
                blocks: blocks || [],
                pages: pages || [],
                heroColor: heroColor || "#2f3b40",
                heroImage: heroImage || null,
                siteBgColor: siteBgColor || "#ffffff",
                cartBg: cartBgColor || null,
                cartText: cartTextColor || null,
                toastBg: toastBgColor || null,
                toastText: toastTextColor || null,
                templateId: initialTemplateId || null,
                subdomain: resolvedSubdomain,
                customDomain: customDomain || null,
              },
            }),
          }).catch(() => { });
        } catch { }
      }
    } catch (e) {
      console.error("Failed to save site to recent:", e);
    }
  }, [initialPreviewMode, previewMode, siteName, initialSiteName, initialTemplateId, pageTitle, heroColor, heroImage, blocks, pages, siteBgColor, cartBgColor, cartTextColor, published, customDomain, subdomain]);

  useEffect(() => {
    syncWorkingSiteToRecent();
  }, [syncWorkingSiteToRecent]);

  const handleBack = () => {
    if (!(initialPreviewMode && previewMode)) {
      syncWorkingSiteToRecent();
    }
    if (onBack) onBack();
  };

  return (
    <PromptContext.Provider value={requestPrompt}>
      <div className={`w-full flex flex-col bg-white font-sans text-gray-900 ${previewMode ? "min-h-screen overflow-y-auto select-auto" : "h-screen overflow-hidden select-none sm:select-auto"}`}>
        {previewMode && !isPublicSite && (
          <div className="fixed top-4 right-4 z-50 flex items-center gap-2">
            <button onClick={exitPreview} className="flex items-center gap-2 px-4 py-2 rounded-full bg-slate-900/90 hover:bg-slate-900 text-white text-xs font-bold shadow-2xl backdrop-blur-md border border-white/20 transition-all active:scale-95 cursor-pointer">
              <X className="w-3.5 h-3.5" />
              <span>Exit Preview</span>
            </button>
          </div>
        )}
        {/* Hidden native file picker shared by every "browse for an image" action */}
        <input ref={fileInputRef} type="file" accept="image/*" onChange={handleFileChange} className="hidden" />

        {/* Top bar */}
        {!previewMode && (
          <div className="h-14 sm:h-16 flex items-center px-2 sm:px-4 gap-1.5 sm:gap-3 border-b border-slate-200/90 shrink-0 bg-white relative z-40 shadow-[0_1px_2px_rgba(0,0,0,0.02)]">
            <button onClick={handleBack} className="shrink-0 transition-transform active:scale-95 group flex items-center gap-2">
              {logo ? (
                <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-white border border-slate-200 p-0.5 flex items-center justify-center overflow-hidden shadow-xs group-hover:shadow-md transition-all">
                  <img src={logo} alt="Site logo" className="w-full h-full object-contain" draggable={false} />
                </div>
              ) : (
                <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-gradient-to-br from-indigo-500 via-purple-600 to-indigo-700 flex items-center justify-center shadow-xs group-hover:shadow-md transition-all">
                  <svg viewBox="0 0 24 24" className="w-4 h-4 sm:w-5 sm:h-5 text-white" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <rect width="18" height="18" x="3" y="3" rx="2" />
                    <path d="M3 9h18" />
                    <path d="M9 21V9" />
                  </svg>
                </div>
              )}
            </button>
            <div className="flex items-center gap-1 min-w-0">
              <input
                value={siteName}
                onChange={(e) => setSiteName(e.target.value)}
                placeholder="Untitled site"
                className="text-xs sm:text-base font-semibold text-slate-800 outline-none bg-transparent hover:bg-slate-100/80 focus:bg-white focus:ring-2 focus:ring-slate-300 px-1.5 sm:px-2.5 py-1 rounded-lg border border-transparent hover:border-slate-200 transition-all w-20 sm:w-44 lg:w-56 truncate placeholder:text-slate-400"
              />
            </div>

            <div className="flex-1 min-w-0" />

            {/* Center: Device Viewport Switcher (hidden in mobile/tablet responsive mode) */}
            <div className="hidden lg:flex items-center bg-slate-100/90 p-1 rounded-xl border border-slate-200/70 gap-0.5 shadow-2xs">
              <button
                type="button"
                onClick={() => setDeviceMode("desktop")}
                className={`p-1.5 rounded-lg text-xs font-medium flex items-center justify-center transition-all cursor-pointer ${deviceMode === "desktop"
                  ? "bg-white text-slate-900 shadow-xs font-semibold"
                  : "text-slate-500 hover:text-slate-900"
                  }`}
                title="Desktop View"
                aria-label="Desktop View"
              >
                <Monitor className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setDeviceMode("tablet")}
                className={`p-1.5 rounded-lg text-xs font-medium flex items-center justify-center transition-all cursor-pointer ${deviceMode === "tablet"
                  ? "bg-white text-slate-900 shadow-xs font-semibold"
                  : "text-slate-500 hover:text-slate-900"
                  }`}
                title="Tablet View"
                aria-label="Tablet View"
              >
                <Tablet className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setDeviceMode("mobile")}
                className={`p-1.5 rounded-lg text-xs font-medium flex items-center justify-center transition-all cursor-pointer ${deviceMode === "mobile"
                  ? "bg-white text-slate-900 shadow-xs font-semibold"
                  : "text-slate-500 hover:text-slate-900"
                  }`}
                title="Mobile View"
                aria-label="Mobile View"
              >
                <Smartphone className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Single page / Multiple page toggle (hidden in mobile/tablet responsive mode) */}
            <div className="hidden lg:flex items-center bg-slate-100/90 p-1 rounded-xl border border-slate-200/70 gap-0.5 shadow-2xs ml-2">
              <button
                type="button"
                onClick={() => setSiteModeChoice("single")}
                className={`px-2.5 py-1 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-all whitespace-nowrap ${siteMode === "single"
                  ? "bg-white text-slate-900 shadow-xs font-semibold"
                  : "text-slate-500 hover:text-slate-900"
                  }`}
                title="Single page website"
              >
                <RectangleHorizontal className="w-3.5 h-3.5" />
                <span className="hidden lg:inline">Single page</span>
              </button>
              <button
                type="button"
                onClick={() => setSiteModeChoice("multi")}
                className={`px-2.5 py-1 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-all whitespace-nowrap ${siteMode !== "single"
                  ? "bg-white text-slate-900 shadow-xs font-semibold"
                  : "text-slate-500 hover:text-slate-900"
                  }`}
                title="Multiple page website"
              >
                <Layers className="w-3.5 h-3.5" />
                <span className="hidden lg:inline">Multiple pages</span>
              </button>
            </div>

            <div className="flex-1" />

            {!previewMode && (
              <div className="flex items-center gap-1 sm:gap-2 shrink-0">
                <TopIconBtn title={historyCounts.undo > 0 ? "Undo (Ctrl+Z)" : "Nothing to undo"} onClick={undo}>
                  <Undo2 className={`w-4 h-4 transition-opacity ${historyCounts.undo === 0 ? "opacity-35" : ""}`} />
                </TopIconBtn>
                <TopIconBtn title={historyCounts.redo > 0 ? "Redo (Ctrl+Y)" : "Nothing to redo"} onClick={redo}>
                  <Redo2 className={`w-4 h-4 transition-opacity ${historyCounts.redo === 0 ? "opacity-35" : ""}`} />
                </TopIconBtn>

                {/* Desktop Direct Action Icons */}
                <div className="hidden lg:flex items-center gap-1">
                  <TopIconBtn title="Copy link" onClick={copyLink}><Link2 className="w-4 h-4" /></TopIconBtn>
                  <TopIconBtn title="Share" onClick={() => setModal("share")}><UserPlus className="w-4 h-4" /></TopIconBtn>
                </div>

                {isEcommerceSite && (
                  <button
                    type="button"
                    onClick={() => setBulkProductsModalOpen(true)}
                    title="Bulk Add Products (Table Form)"
                    className="button-name !px-2.5 sm:!px-3.5 ml-0.5 sm:ml-1 gap-1.5"
                  >
                    <ClipboardList className="w-4 h-4 text-emerald-700" />
                    <span className="hidden md:inline">Bulk Products</span>
                  </button>
                )}

                {/* Preview & Publish Buttons (From Uiverse.io by TCdesign-dev) */}
                <button
                  onClick={enterPreview}
                  title="Preview"
                  aria-label="Preview"
                  role="button"
                  className="button-name !px-2.5 sm:!px-3.5 ml-0.5 sm:ml-1.5 gap-1.5"
                >
                  <Eye className="w-4 h-4 text-emerald-600" />
                  <span className="hidden sm:inline">Preview</span>
                </button>
                <button
                  onClick={handlePublish}
                  role="button"
                  aria-label={hasUnpublishedChanges ? "Publish Updates" : published ? "Published" : "Publish"}
                  title={hasUnpublishedChanges ? "Publish latest changes to your live website" : published ? "Published (click to view live site)" : "Publish to live website"}
                  className={`button-name !px-2.5 sm:!px-3.5 gap-1.5 shrink-0 ${hasUnpublishedChanges ? "bg-amber-500 hover:bg-amber-600 text-white border-amber-600 shadow-sm font-semibold" : ""}`}
                >
                  {hasUnpublishedChanges ? (
                    <RefreshCw className="w-4 h-4 text-white" />
                  ) : published ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  ) : (
                    <Globe className="w-4 h-4 text-blue-600" />
                  )}
                  <span className="hidden sm:inline">{hasUnpublishedChanges ? "Publish Updates" : published ? "Published" : "Publish"}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setIsEditDrawerOpen(true)}
                  title="Open Editor Tools"
                  aria-label="Open Editor Tools"
                  className="lg:hidden button-name !px-2.5 sm:!px-3 gap-1.5 shrink-0"
                >
                  <Menu className="w-4 h-4 text-indigo-600" />
                  <span className="hidden sm:inline">Tools</span>
                </button>
                <div className="relative ml-1">
                  <button
                    type="button"
                    onClick={() => setAccountMenuOpen((v) => !v)}
                    className={`relative w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0 transition-transform cursor-pointer ${currentUser.isGuest
                      ? "clay-bubble bg-gradient-to-br from-slate-50 via-slate-100 to-slate-200 text-slate-700 border-2 border-white hover:scale-105 active:scale-95 shadow-[0_3px_8px_-1px_rgba(15,23,42,0.1),inset_1.5px_1.5px_2.5px_rgba(255,255,255,0.9),inset_-1.5px_-1.5px_2.5px_rgba(15,23,42,0.08)]"
                      : "clay-bubble bg-gradient-to-tr from-amber-600 to-amber-400 text-white border-2 border-white/80 hover:scale-105 active:scale-95 shadow-[0_3px_8px_-1px_rgba(245,158,11,0.35),inset_1.5px_1.5px_2.5px_rgba(255,255,255,0.5),inset_-1.5px_-1.5px_2.5px_rgba(0,0,0,0.2)]"
                      }`}
                    title={currentUser.isGuest ? "Guest Mode — Click to Sign In or Sign Up" : `Account: ${currentUser.name} (${currentUser.role})`}
                  >
                    {currentUser.isGuest ? (
                      <User className="w-4 h-4 text-slate-600" />
                    ) : (
                      currentUser.initials || "SA"
                    )}
                    {currentUser.isGuest && (
                      <span className="clay-pill absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-amber-500 border-2 border-white rounded-full shadow-xs" title="Guest" />
                    )}
                  </button>

                  {accountMenuOpen && (
                    <>
                      <div className="fixed inset-0 z-40" onClick={() => setAccountMenuOpen(false)} />
                      <div className="clay-dropdown absolute right-0 top-11 w-[340px] sm:w-[350px] max-w-[calc(100vw-24px)] max-h-[calc(100vh-80px)] overflow-y-auto overflow-x-hidden p-4 z-50 animate-in fade-in slide-in-from-top-2 duration-150 text-slate-800 shadow-2xl">
                        <div className="flex flex-col items-center text-center pb-3 border-b border-slate-100/80">
                          {/* Avatar Bubble */}
                          <div
                            className={`clay-avatar w-14 h-14 flex items-center justify-center text-lg font-bold mb-2 transition-transform hover:scale-105 ${currentUser.isGuest
                              ? "bg-gradient-to-br from-slate-50 via-slate-100 to-slate-200 text-slate-600"
                              : "bg-gradient-to-tr from-amber-500 via-amber-600 to-amber-700 text-white"
                              }`}
                          >
                            {currentUser.isGuest ? (
                              <User className="w-6 h-6 text-slate-500 drop-shadow-xs" />
                            ) : (
                              <span className="tracking-tight drop-shadow-xs">{currentUser.initials || "SA"}</span>
                            )}
                          </div>

                          <div className="flex items-center gap-1.5">
                            <h3 className="font-extrabold text-slate-800 text-base tracking-tight truncate max-w-[190px]">
                              {currentUser.name || (currentUser.isGuest ? "Guest User" : "Super Admin")}
                            </h3>
                            <span
                              className={`clay-pill text-[10px] font-extrabold uppercase px-2 py-0.5 border shrink-0 ${currentUser.isGuest
                                ? "bg-slate-100 text-slate-700 border-white"
                                : currentUser.role === "Super Admin"
                                  ? "bg-amber-100 text-amber-900 border-amber-200/70"
                                  : "bg-indigo-100 text-indigo-900 border-indigo-200/70"
                                }`}
                            >
                              {currentUser.isGuest ? "Guest" : currentUser.role === "Super Admin" ? "Root" : currentUser.role}
                            </span>
                          </div>
                          <p className="text-xs text-slate-500 font-medium mt-0.5 truncate max-w-full">
                            {currentUser.isGuest ? "Browsing in Guest Preview Mode" : currentUser.email}
                          </p>

                          {currentUser.isGuest ? (
                            <div className="mt-3 w-full space-y-2">
                              {/* Button Colours: Tactile Emerald Green for Sign In & Sunset Rose/Coral for Sign Up */}
                              <div className="grid grid-cols-2 gap-2 w-full">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setAccountMenuOpen(false);
                                    setAuthModalTab("signin");
                                    setAuthModalOpen(true);
                                  }}
                                  className="clay-btn-emerald py-2 px-3 text-xs font-extrabold rounded-xl flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
                                >
                                  <KeyRound className="w-3.5 h-3.5 shrink-0" />
                                  <span>Sign In</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setAccountMenuOpen(false);
                                    setAuthModalTab("signup");
                                    setAuthModalOpen(true);
                                  }}
                                  className="clay-btn-rose py-2 px-3 text-xs font-extrabold rounded-xl flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
                                >
                                  <Sparkles className="w-3.5 h-3.5 shrink-0" />
                                  <span>Sign Up</span>
                                </button>
                              </div>

                            </div>
                          ) : (
                            <button
                              onClick={() => {
                                setAccountMenuOpen(false);
                                if (typeof window !== "undefined") window.location.hash = "#settings";
                              }}
                              className="clay-card-interactive mt-3 px-4 py-1.5 text-xs font-bold text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200/80 rounded-xl shadow-[0_3px_8px_-2px_rgba(15,23,42,0.06),inset_1.5px_1.5px_2px_rgba(255,255,255,0.9)] transition-all cursor-pointer whitespace-nowrap"
                            >
                              Manage Account & Settings
                            </button>
                          )}
                        </div>

                        {/* Tactile Clay List Items */}
                        <div className="py-2 space-y-1.5">
                          {!currentUser.isGuest ? (
                            <>
                              {isSuperAdmin(currentUser) && (
                                <button
                                  onClick={() => {
                                    setAccountMenuOpen(false);
                                    if (typeof window !== "undefined") window.location.href = getPortalUrl("superadmin");
                                  }}
                                  className="clay-list-item w-full flex items-center justify-between p-2 group cursor-pointer text-left hover:border-amber-200 hover:bg-amber-50/30"
                                >
                                  <div className="flex items-center gap-2.5 min-w-0">
                                    <span className="w-7 h-7 rounded-lg bg-amber-50 border border-amber-200/60 flex items-center justify-center text-amber-600 shrink-0 shadow-[inset_1.5px_1.5px_2.5px_rgba(255,255,255,0.95)]">
                                      <ShieldCheck className="w-3.5 h-3.5" />
                                    </span>
                                    <span className="text-xs font-bold text-slate-800 group-hover:text-amber-800 transition-colors truncate">
                                      Super Admin Console
                                    </span>
                                  </div>
                                  <span className="clay-pill text-[10px] font-bold uppercase bg-amber-100 text-amber-900 border border-amber-200/50 px-2 py-0.5 shrink-0 whitespace-nowrap ml-2">
                                    Root
                                  </span>
                                </button>
                              )}

                              <button
                                type="button"
                                onClick={() => {
                                  loginAsGuest();
                                  setAccountMenuOpen(false);
                                  showToast("Switched to Guest mode.");
                                }}
                                className="clay-list-item w-full flex items-center gap-2.5 p-2 group cursor-pointer text-left"
                              >
                                <span className="w-7 h-7 rounded-lg bg-slate-100 border border-slate-200/60 flex items-center justify-center text-slate-500 shrink-0 shadow-[inset_1.5px_1.5px_2px_rgba(255,255,255,0.95)]">
                                  <User className="w-3.5 h-3.5" />
                                </span>
                                <span className="text-xs font-semibold text-slate-700 group-hover:text-slate-900 transition-colors truncate">
                                  Switch to Guest Mode
                                </span>
                              </button>

                              <button
                                onClick={() => {
                                  setAccountMenuOpen(false);
                                  logoutAdmin();
                                  showToast("Signed out. Switched to Guest mode.");
                                }}
                                className="clay-list-item w-full flex items-center gap-2.5 p-2 group cursor-pointer text-left hover:border-red-200 hover:bg-red-50/30"
                              >
                                <span className="w-7 h-7 rounded-lg bg-red-50 border border-red-200/60 flex items-center justify-center text-red-500 shrink-0 shadow-[inset_1.5px_1.5px_2.5px_rgba(255,255,255,0.95)]">
                                  <LogOut className="w-3.5 h-3.5" />
                                </span>
                                <span className="text-xs font-bold text-red-600 transition-colors truncate">
                                  Sign out
                                </span>
                              </button>
                            </>
                          ) : (
                            <button
                              type="button"
                              onClick={() => {
                                setAccountMenuOpen(false);
                                setAuthModalTab("signup");
                                setAuthModalOpen(true);
                              }}
                              className="clay-list-item w-full flex items-center gap-2.5 p-2 group cursor-pointer text-left hover:border-rose-200 hover:bg-rose-50/30"
                            >
                              <span className="w-7 h-7 rounded-lg bg-rose-50 border border-rose-200/60 flex items-center justify-center text-rose-500 shrink-0 shadow-[inset_1.5px_1.5px_2.5px_rgba(255,255,255,0.95)]">
                                <UserCheck className="w-3.5 h-3.5" />
                              </span>
                              <span className="text-xs font-bold text-rose-600 group-hover:text-rose-700 transition-colors truncate">
                                Create Free Account (Sign Up)
                              </span>
                            </button>
                          )}
                        </div>

                        <div className="pt-2 border-t border-slate-100 flex items-center justify-center gap-2 text-[11px] text-slate-400 font-medium whitespace-nowrap">
                          <span className="hover:text-slate-600 hover:underline cursor-pointer transition-colors">Privacy Policy</span>
                          <span>•</span>
                          <span className="hover:text-slate-600 hover:underline cursor-pointer transition-colors">Terms of Service</span>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              </div>
            )}

          </div>
        )}

        {/* Body: canvas + right panel */}
        <div className="flex-1 flex overflow-hidden min-h-0">
          {/* Canvas */}
          <div
            onClick={(e) => {
              if (!e.target.closest("[data-dragbox]") && !e.target.closest("[data-hero-container]")) {
                setSelectedElementId(null);
              }
            }}
            className={`relative flex-1 transition-all min-h-0 flex justify-center ${
              previewMode
                ? "overflow-auto p-0 bg-transparent w-full min-h-screen"
                : isCompactViewport
                ? "overflow-auto bg-[#0a0a0c] p-2"
                : "overflow-hidden bg-[#0a0a0c] p-2 sm:py-3 sm:px-4"
            }`}
          >
            {/* Realistic Device Frame (MacBook Laptop / iPad Tablet / iPhone 16 Pro Max) */}
            <DeviceFrame device={previewMode || isCompactViewport ? "plain" : deviceMode}>
              <div
                id="site-canvas-container"
                ref={siteCanvasRef}
                key={canvasReloadKey}
                data-site-canvas="true"
                data-device-mode={deviceMode}
                className={`relative mx-auto flex flex-col transition-all duration-300 ease-in-out w-full ${
                  previewMode
                    ? "max-w-none rounded-none border-none shadow-none min-h-screen"
                    : deviceMode === "mobile"
                    ? "flex-1 min-h-0 h-full overflow-y-auto overflow-x-hidden pb-16"
                    : deviceMode === "tablet"
                    ? "flex-1 min-h-0 h-full overflow-y-auto overflow-x-hidden pb-24"
                    : "flex-1 min-h-0 h-full overflow-y-auto overflow-x-hidden"
                } ${isPrincess ? "princess-theme-wrapper" : ""}`}
                style={{
                  background: isPrincess ? "var(--pj-bg, #FFF9F0)" : (isPunjab && siteBgColor === "#ffffff" ? "#0e0e10" : siteBgColor),
                  backgroundColor: isPrincess ? "var(--pj-bg, #FFF9F0)" : (isPunjab && siteBgColor === "#ffffff" ? "#0e0e10" : (siteBgColor?.startsWith("#") ? siteBgColor : undefined)),
                  fontFamily: activeFontObj.family,
                  fontSize: deviceMode === "mobile" ? "13px" : (BODY_SIZE_PX[themeBodySize] || "16px"),
                  fontWeight: themeFontWeight,
                  fontStyle: themeFontStyle,
                  color: isPunjab ? "#ffffff" : isSaffron ? "#000000" : isPrincess ? "var(--pj-text, #242020)" : themeTextColor,
                  "--theme-font": activeFontObj.family,
                  "--theme-title-size": `${themeTitleSize}px`,
                  "--theme-font-weight": themeFontWeight,
                  "--theme-font-style": themeFontStyle,
                  "--theme-text-color": isPunjab ? "#ffffff" : isSaffron ? "#000000" : isPrincess ? "var(--pj-text, #242020)" : themeTextColor,
                  "--theme-body-size": deviceMode === "mobile" ? "13px" : (BODY_SIZE_PX[themeBodySize] || "16px"),
                }}
              >
                <style>{`
              /* Typography & Font Theme Enforcement across all canvas sections */
              #site-canvas-container {
                --theme-font: ${activeFontObj.family};
                --theme-title-size: ${themeTitleSize}px;
                --theme-font-weight: ${themeFontWeight};
                --theme-font-style: ${themeFontStyle};
                --theme-text-color: ${isPunjab ? "#ffffff" : isSaffron ? "#000000" : isPrincess ? "var(--pj-text, #242020)" : themeTextColor};
                --theme-body-size: ${deviceMode === "mobile" ? "13px" : (BODY_SIZE_PX[themeBodySize] || "16px")};
                font-family: var(--theme-font);
              }

              #site-canvas-container,
              #site-canvas-container [data-block-type],
              #site-canvas-container section:not([data-block-type^="punjab-grill-"]):not([data-block-type^="daryaganj-"]):not([data-block-type^="saffron-"]):not([data-block-type^="swagath-"]):not([data-block-type^="geetham-"]),
              #site-canvas-container [data-block-type^="electro-"],
              #site-canvas-container [data-block-type^="mart-"],
              #site-canvas-container [data-block-type^="sweets-"] {
                font-family: var(--theme-font) !important;
              }

              #site-canvas-container h1,
              #site-canvas-container h2,
              #site-canvas-container h3,
              #site-canvas-container h4,
              #site-canvas-container [data-hero-title],
              #site-canvas-container .section-title,
              #site-canvas-container .electro-section-title {
                font-family: var(--theme-font) !important;
                font-style: var(--theme-font-style, normal);
              }

              #site-canvas-container .electro-section-title,
              #site-canvas-container #electro-deals h2,
              #site-canvas-container #electro-launches h2,
              #site-canvas-container #electro-categories h2,
              #site-canvas-container #electro-curated h2,
              #site-canvas-container [data-block-type^="electro-"] h2:not([data-hero-slide-title]) {
                font-size: clamp(20px, calc(var(--theme-title-size, 56px) * 0.48), 54px) !important;
                font-family: var(--theme-font) !important;
                font-weight: var(--theme-font-weight, 600) !important;
                font-style: var(--theme-font-style, normal) !important;
                line-height: 1.25 !important;
              }

              /* Global canvas text colour enforcement (excluding modals, popups, form cards, edit toolbars & authentic sections, dark slides & explicit custom colours) */
              #site-canvas-container:not([data-modal="true"]):not([data-header-modal="true"]):not([data-hero-modal="true"]):not([data-form-card="true"]):not([data-block-type="punjab-grill-about"]):not([data-block-type^="daryaganj-"]):not(#daryaganj-site-header):not(#daryaganj-site-footer):not(.princess-theme-wrapper):not(.princess-theme-wrapper *):not(#princess-site-header):not(#princess-site-header *):not(#princess-site-footer):not(#princess-site-footer *):not([data-no-white-override="true"]):not([data-no-white-override="true"] *):not([data-theme-block="true"] *):not(.ev-slide *):not(.ev-slide-img *):not([data-princess-hero="true"]):not([data-princess-hero="true"] *),
              #site-canvas-container h1:not([data-custom-color="true"]):not([data-custom-color="true"] *):not([data-princess-hero="true"] *):not([data-modal="true"] *):not([data-header-modal="true"] *):not([data-hero-modal="true"] *):not([data-form-card="true"] *):not([data-form-chrome="true"] *):not([data-block-type="punjab-grill-about"] *):not([data-block-type^="daryaganj-"] *):not(#daryaganj-site-header *):not(#daryaganj-site-footer *):not(.princess-theme-wrapper *):not(#princess-site-header *):not(#princess-site-footer *):not([data-no-white-override="true"] *):not([data-theme-block="true"] *):not(.ev-slide *):not([style*="--custom-text-color"]):not([style*="--custom-text-color"] *),
              #site-canvas-container h2:not([data-custom-color="true"]):not([data-custom-color="true"] *):not([data-princess-hero="true"] *):not([data-modal="true"] *):not([data-header-modal="true"] *):not([data-hero-modal="true"] *):not([data-form-card="true"] *):not([data-form-chrome="true"] *):not([data-block-type="punjab-grill-about"] *):not([data-block-type^="daryaganj-"] *):not(#daryaganj-site-header *):not(#daryaganj-site-footer *):not(.princess-theme-wrapper *):not(#princess-site-header *):not(#princess-site-footer *):not([data-no-white-override="true"] *):not([data-theme-block="true"] *):not(.ev-slide *):not([style*="--custom-text-color"]):not([style*="--custom-text-color"] *),
              #site-canvas-container h3:not([data-custom-color="true"]):not([data-custom-color="true"] *):not([data-princess-hero="true"] *):not([data-modal="true"] *):not([data-header-modal="true"] *):not([data-hero-modal="true"] *):not([data-form-card="true"] *):not([data-form-chrome="true"] *):not([data-block-type="punjab-grill-about"] *):not([data-block-type^="daryaganj-"] *):not(#daryaganj-site-header *):not(#daryaganj-site-footer *):not(.princess-theme-wrapper *):not(#princess-site-header *):not(#princess-site-footer *):not([data-no-white-override="true"] *):not([data-theme-block="true"] *):not(.ev-slide *):not([style*="--custom-text-color"]):not([style*="--custom-text-color"] *),
              #site-canvas-container h4:not([data-custom-color="true"]):not([data-custom-color="true"] *):not([data-princess-hero="true"] *):not([data-modal="true"] *):not([data-header-modal="true"] *):not([data-hero-modal="true"] *):not([data-form-card="true"] *):not([data-form-chrome="true"] *):not([data-block-type="punjab-grill-about"] *):not([data-block-type^="daryaganj-"] *):not(#daryaganj-site-header *):not(#daryaganj-site-footer *):not(.princess-theme-wrapper *):not(#princess-site-header *):not(#princess-site-footer *):not([data-no-white-override="true"] *):not([data-theme-block="true"] *):not(.ev-slide *):not([style*="--custom-text-color"]):not([style*="--custom-text-color"] *),
              #site-canvas-container h5:not([data-custom-color="true"]):not([data-custom-color="true"] *):not([data-princess-hero="true"] *):not([data-modal="true"] *):not([data-header-modal="true"] *):not([data-hero-modal="true"] *):not([data-form-card="true"] *):not([data-form-chrome="true"] *):not([data-block-type="punjab-grill-about"] *):not([data-block-type^="daryaganj-"] *):not(#daryaganj-site-header *):not(#daryaganj-site-footer *):not(.princess-theme-wrapper *):not(#princess-site-header *):not(#princess-site-footer *):not([data-no-white-override="true"] *):not([data-theme-block="true"] *):not(.ev-slide *):not([style*="--custom-text-color"]):not([style*="--custom-text-color"] *),
              #site-canvas-container h6:not([data-custom-color="true"]):not([data-custom-color="true"] *):not([data-princess-hero="true"] *):not([data-modal="true"] *):not([data-header-modal="true"] *):not([data-hero-modal="true"] *):not([data-form-card="true"] *):not([data-form-chrome="true"] *):not([data-block-type="punjab-grill-about"] *):not([data-block-type^="daryaganj-"] *):not(#daryaganj-site-header *):not(#daryaganj-site-footer *):not(.princess-theme-wrapper *):not(#princess-site-header *):not(#princess-site-footer *):not([data-no-white-override="true"] *):not([data-theme-block="true"] *):not(.ev-slide *):not([style*="--custom-text-color"]):not([style*="--custom-text-color"] *),
              #site-canvas-container p:not([data-custom-color="true"]):not([data-custom-color="true"] *):not([data-princess-hero="true"] *):not([data-modal="true"] *):not([data-header-modal="true"] *):not([data-hero-modal="true"] *):not([data-form-card="true"] *):not([data-form-chrome="true"] *):not([data-block-type="punjab-grill-about"] *):not([data-block-type^="daryaganj-"] *):not(#daryaganj-site-header *):not(#daryaganj-site-footer *):not(.princess-theme-wrapper *):not(#princess-site-header *):not(#princess-site-footer *):not([data-no-white-override="true"] *):not([data-theme-block="true"] *):not(.ev-slide *):not([style*="--custom-text-color"]):not([style*="--custom-text-color"] *),
              #site-canvas-container [contenteditable="true"]:not([data-custom-color="true"]):not([data-custom-color="true"] *):not([data-princess-hero="true"] *):not([data-block-type="punjab-grill-about"] *):not([data-block-type^="daryaganj-"] *):not(#daryaganj-site-header *):not(#daryaganj-site-footer *):not(.princess-theme-wrapper *):not(#princess-site-header *):not(#princess-site-footer *):not([data-no-white-override="true"] *):not([data-theme-block="true"] *):not(.ev-slide *):not([style*="--custom-text-color"]):not([style*="--custom-text-color"] *),
              #site-canvas-container [data-hero-title]:not([data-custom-color="true"]),
              #site-canvas-container [data-hero-subtitle]:not([data-custom-color="true"]),
              #site-canvas-container [data-sitename-text]:not(#editable-site-header *):not([data-custom-color="true"]):not([data-block-type="punjab-grill-about"] *):not([data-block-type^="daryaganj-"] *):not(#daryaganj-site-header *):not(#daryaganj-site-footer *):not(.princess-theme-wrapper *):not(#princess-site-header *):not(#princess-site-footer *):not([data-no-white-override="true"] *),
              #site-canvas-container .text-black:not(#editable-site-header *):not([data-custom-color="true"]):not([data-custom-color="true"] *):not([data-modal="true"] *):not([data-header-modal="true"] *):not([data-hero-modal="true"] *):not([data-form-card="true"] *):not([data-form-chrome="true"] *):not([data-block-type="punjab-grill-about"] *):not([data-block-type^="daryaganj-"] *):not(#daryaganj-site-header *):not(#daryaganj-site-footer *):not(.princess-theme-wrapper *):not(#princess-site-header *):not(#princess-site-footer *):not([data-no-white-override="true"] *):not(.ev-slide *),
              #site-canvas-container .text-slate-900:not(#editable-site-header *):not([data-custom-color="true"]):not([data-custom-color="true"] *):not([data-modal="true"] *):not([data-header-modal="true"] *):not([data-hero-modal="true"] *):not([data-header-chrome="true"] *):not([data-hero-chrome="true"] *):not([data-element-toolbar="true"] *):not([data-form-card="true"] *):not([data-form-chrome="true"] *):not([data-block-type="punjab-grill-about"] *):not([data-block-type^="daryaganj-"] *):not(#daryaganj-site-header *):not(#daryaganj-site-footer *):not(.princess-theme-wrapper *):not(#princess-site-header *):not(#princess-site-footer *):not([data-no-white-override="true"] *):not(.ev-slide *),
              #site-canvas-container .text-slate-800:not(#editable-site-header *):not([data-custom-color="true"]):not([data-custom-color="true"] *):not([data-modal="true"] *):not([data-header-modal="true"] *):not([data-hero-modal="true"] *):not([data-header-chrome="true"] *):not([data-hero-chrome="true"] *):not([data-element-toolbar="true"] *):not([data-form-card="true"] *):not([data-form-chrome="true"] *):not([data-block-type="punjab-grill-about"] *):not([data-block-type^="daryaganj-"] *):not(#daryaganj-site-header *):not(#daryaganj-site-footer *):not(.princess-theme-wrapper *):not(#princess-site-header *):not(#princess-site-footer *):not([data-no-white-override="true"] *):not(.ev-slide *),
              #site-canvas-container .text-slate-700:not(#editable-site-header *):not([data-custom-color="true"]):not([data-custom-color="true"] *):not([data-modal="true"] *):not([data-header-modal="true"] *):not([data-hero-modal="true"] *):not([data-header-chrome="true"] *):not([data-hero-chrome="true"] *):not([data-element-toolbar="true"] *):not([data-form-card="true"] *):not([data-form-chrome="true"] *):not([data-block-type="punjab-grill-about"] *):not([data-block-type^="daryaganj-"] *):not(#daryaganj-site-header *):not(#daryaganj-site-footer *):not(.princess-theme-wrapper *):not(#princess-site-header *):not(#princess-site-footer *):not([data-no-white-override="true"] *):not(.ev-slide *),
              #site-canvas-container .text-gray-900:not(#editable-site-header *):not([data-custom-color="true"]):not([data-custom-color="true"] *):not([data-modal="true"] *):not([data-header-modal="true"] *):not([data-hero-modal="true"] *):not([data-header-chrome="true"] *):not([data-hero-chrome="true"] *):not([data-element-toolbar="true"] *):not([data-form-card="true"] *):not([data-form-chrome="true"] *):not([data-block-type="punjab-grill-about"] *):not([data-block-type^="daryaganj-"] *):not(#daryaganj-site-header *):not(#daryaganj-site-footer *):not(.princess-theme-wrapper *):not(#princess-site-header *):not(#princess-site-footer *):not([data-no-white-override="true"] *):not(.ev-slide *),
              #site-canvas-container .text-gray-800:not(#editable-site-header *):not([data-custom-color="true"]):not([data-custom-color="true"] *):not([data-modal="true"] *):not([data-header-modal="true"] *):not([data-hero-modal="true"] *):not([data-header-chrome="true"] *):not([data-hero-chrome="true"] *):not([data-element-toolbar="true"] *):not([data-form-card="true"] *):not([data-form-chrome="true"] *):not([data-block-type="punjab-grill-about"] *):not([data-block-type^="daryaganj-"] *):not(#daryaganj-site-header *):not(#daryaganj-site-footer *):not(.princess-theme-wrapper *):not(#princess-site-header *):not(#princess-site-footer *):not([data-no-white-override="true"] *):not(.ev-slide *),
              #site-canvas-container .text-amber-950:not(#editable-site-header *):not([data-custom-color="true"]):not([data-custom-color="true"] *):not([data-modal="true"] *):not([data-header-modal="true"] *):not([data-hero-modal="true"] *):not([data-form-card="true"] *):not([data-form-chrome="true"] *):not([data-block-type="punjab-grill-about"] *):not([data-block-type^="daryaganj-"] *):not(#daryaganj-site-header *):not(#daryaganj-site-footer *):not(.princess-theme-wrapper *):not(#princess-site-header *):not(#princess-site-footer *):not([data-no-white-override="true"] *):not(.ev-slide *),
              #site-canvas-container .text-amber-900:not(#editable-site-header *):not([data-custom-color="true"]):not([data-custom-color="true"] *):not([data-modal="true"] *):not([data-header-modal="true"] *):not([data-hero-modal="true"] *):not([data-form-card="true"] *):not([data-form-chrome="true"] *):not([data-block-type="punjab-grill-about"] *):not([data-block-type^="daryaganj-"] *):not(#daryaganj-site-header *):not(#daryaganj-site-footer *):not(.princess-theme-wrapper *):not(#princess-site-header *):not(#princess-site-footer *):not([data-no-white-override="true"] *):not(.ev-slide *) {
                color: ${isPunjab ? "#ffffff" : isSaffron ? "#000000" : isDaryaganj ? "#1f2428" : isPrincess ? "var(--pj-text, #242020)" : themeTextColor} !important;
              }

              /* Domain bar & browser window chrome text colors */
              [data-site-outerlayer="true"],
              [data-site-outerlayer="true"] * {
                color: #000000 !important;
              }
              [data-site-outerlayer="true"] .text-slate-400,
              [data-site-outerlayer="true"] .text-slate-500 {
                color: #64748b !important;
              }
              [data-site-outerlayer="true"] .text-blue-600 {
                color: #2563eb !important;
              }
              [data-site-outerlayer="true"] .bg-emerald-500 {
                background-color: #10b981 !important;
              }

              /* When an element has custom color chosen in the toolbar or header, its custom color wins */
              #site-canvas-container [data-custom-color="true"]:not([data-header-cta]):not([data-header-cta] *):not([data-header-chrome]):not([data-header-chrome] *):not([data-hero-chrome]):not([data-hero-chrome] *):not([data-modal="true"] *):not([data-form-card="true"] *),
              #site-canvas-container [style*="--custom-text-color"]:not([data-header-cta]):not([data-header-cta] *):not([data-header-chrome]):not([data-header-chrome] *):not([data-hero-chrome]):not([data-hero-chrome] *):not([data-modal="true"] *):not([data-form-card="true"] *) {
                color: var(--custom-text-color) !important;
              }

              /* ── 🍷 DARYAGANJ HERITAGE WARM PALETTE ENFORCEMENT ── */
              ${isDaryaganj ? `
              #site-canvas-container,
              #site-canvas-container [data-block-type^="daryaganj-"],
              #site-canvas-container #daryaganj-site-header,
              #site-canvas-container #daryaganj-site-footer {
                color: #1f2428 !important;
              }
              #site-canvas-container [data-block-type^="daryaganj-"] h1,
              #site-canvas-container [data-block-type^="daryaganj-"] h2,
              #site-canvas-container [data-block-type^="daryaganj-"] h3,
              #site-canvas-container [data-block-type^="daryaganj-"] h4,
              #site-canvas-container #daryaganj-site-header h1,
              #site-canvas-container #daryaganj-site-header h2,
              #site-canvas-container #daryaganj-site-header .text-primary {
                color: #700D21 !important;
              }
              ` : ""}

              /* ── 🌶️ SAFFRON RESTAURANT AUTHENTIC STYLING ── */
              ${isSaffron ? `
              #site-canvas-container,
              #site-canvas-container [data-block-type^="saffron-"],
              #site-canvas-container #saffron-site-header,
              #site-canvas-container #saffron-site-footer {
                font-family: 'Asap', 'Montserrat', sans-serif !important;
                color: #000000;
              }
              #site-canvas-container [data-block-type^="saffron-"] p:not(#saffron-about *):not(.text-white):not([class*="bg-black"] *):not([class*="bg-stone-900"] *),
              #site-canvas-container [data-block-type^="saffron-"] h1:not(#saffron-about *):not(.text-white):not([class*="bg-black"] *):not([class*="bg-stone-900"] *),
              #site-canvas-container [data-block-type^="saffron-"] h2:not(#saffron-about *):not(.text-white):not([class*="bg-black"] *):not([class*="bg-stone-900"] *),
              #site-canvas-container [data-block-type^="saffron-"] h3:not(#saffron-about *):not(.text-white):not([class*="bg-black"] *):not([class*="bg-stone-900"] *),
              #site-canvas-container [data-block-type^="saffron-"] h4:not(#saffron-about *):not(.text-white):not([class*="bg-black"] *):not([class*="bg-stone-900"] *),
              #site-canvas-container [data-block-type^="saffron-"] h5:not(#saffron-about *):not(.text-white):not([class*="bg-black"] *):not([class*="bg-stone-900"] *),
              #site-canvas-container [data-block-type^="saffron-"] h6:not(#saffron-about *):not(.text-white):not([class*="bg-black"] *):not([class*="bg-stone-900"] *),
              #site-canvas-container [data-block-type^="saffron-"] [contenteditable="true"]:not(#saffron-about *):not(.text-white):not([class*="bg-black"] *):not([class*="bg-stone-900"] *) {
                color: #000000;
              }
              #site-canvas-container #saffron-about .saffron-dark-card,
              #site-canvas-container #saffron-about .saffron-dark-card * {
                color: #ffffff !important;
              }
              ` : ""}

              /* ── 🦀 SWAGATH AUTHENTIC PRIVATE DINING STYLING ── */
              ${isSwagath ? `
              @import url('https://fonts.googleapis.com/css2?family=Gilda+Display&family=Hind:wght@400;500;600;700&display=swap');
              #site-canvas-container [data-block-type^="swagath-"] h1,
              #site-canvas-container [data-block-type^="swagath-"] h2,
              #site-canvas-container [data-block-type^="swagath-"] h3 {
                font-family: 'Gilda Display', serif !important;
              }
              #site-canvas-container [data-block-type^="swagath-"] .hindi-words {
                font-family: 'Hind', sans-serif !important;
                color: #8F2925 !important;
              }
              ` : ""}

              /* ── 🌿 GEETHAM VEG RESTAURANT AUTHENTIC STYLING ── */
              ${isGeetham ? `
              #site-canvas-container,
              #site-canvas-container [data-block-type^="geetham-"],
              #site-canvas-container #geetham-site-header,
              #site-canvas-container #geetham-site-footer {
                font-family: 'Poppins', sans-serif !important;
              }
              ` : ""}

              /* ── 🪔 RAMESHWARAM CAFE PALETTE ENFORCEMENT ── */
              ${isRameshwaram ? `
              #site-canvas-container [data-block-type^="rameshwaram-"] button:not([data-custom-color="true"]):not([data-custom-color="true"] *):not([data-header-cta]):not([data-header-cta] *),
              #site-canvas-container #rameshwaram-site-header button:not([data-custom-color="true"]):not([data-custom-color="true"] *):not([data-header-cta]):not([data-header-cta] *) {
                color: #FAF5EF !important;
              }
              ` : ""}

              /* ── 🎨 CUSTOM SECTION BACKGROUND OVERRIDES ── */
              /* When user sets a custom section background (color, gradient, or image),
                 override opaque backgrounds on the outer block container so the custom background shines through! */
              [data-custom-section-bg="true"] [data-block-type],
              [data-custom-section-bg="true"] section,
              [data-custom-section-bg="true"] .custom-section-bg-active > div > [data-block-type],
              [data-custom-section-bg="true"] .custom-section-bg-active > div > section,
              [data-custom-section-bg="true"] .custom-section-bg-active > div > div:first-child:not([data-no-bg-clear="true"]) {
                background-color: transparent !important;
                background-image: none !important;
              }

              /* If a section background is explicitly light, ensure text adapts */
              [data-light-section-bg="true"] h1,
              [data-light-section-bg="true"] h2,
              [data-light-section-bg="true"] h3,
              [data-light-section-bg="true"] h4,
              [data-light-section-bg="true"] h5,
              [data-light-section-bg="true"] h6,
              [data-light-section-bg="true"] p,
              [data-light-section-bg="true"] li,
              [data-light-section-bg="true"] blockquote,
              [data-light-section-bg="true"] strong,
              [data-light-section-bg="true"] em {
                color: #111827 !important;
              }

              /* ── 👑 PUNJAB GRILL WHITE TEXT RULE: ALL TEXT WHITE EXCEPT ABOUT, MENU & WHITE CONTAINERS ── */
              ${isPunjab ? `
              #site-canvas-container,
              #site-canvas-container [data-block-type^="punjab-grill-"]:not([data-block-type="punjab-grill-about"]):not([data-block-type="punjab-grill-menu"]):not([data-no-white-override="true"]):not([data-no-white-override="true"] *),
              #site-canvas-container [data-block-type^="punjab-grill-"]:not([data-block-type="punjab-grill-about"]):not([data-block-type="punjab-grill-menu"]):not([data-no-white-override="true"]):not([data-no-white-override="true"] *) h1,
              #site-canvas-container [data-block-type^="punjab-grill-"]:not([data-block-type="punjab-grill-about"]):not([data-block-type="punjab-grill-menu"]):not([data-no-white-override="true"]):not([data-no-white-override="true"] *) h2,
              #site-canvas-container [data-block-type^="punjab-grill-"]:not([data-block-type="punjab-grill-about"]):not([data-block-type="punjab-grill-menu"]):not([data-no-white-override="true"]):not([data-no-white-override="true"] *) h3,
              #site-canvas-container [data-block-type^="punjab-grill-"]:not([data-block-type="punjab-grill-about"]):not([data-block-type="punjab-grill-menu"]):not([data-no-white-override="true"]):not([data-no-white-override="true"] *) h4,
              #site-canvas-container [data-block-type^="punjab-grill-"]:not([data-block-type="punjab-grill-about"]):not([data-block-type="punjab-grill-menu"]):not([data-no-white-override="true"]):not([data-no-white-override="true"] *) h5,
              #site-canvas-container [data-block-type^="punjab-grill-"]:not([data-block-type="punjab-grill-about"]):not([data-block-type="punjab-grill-menu"]):not([data-no-white-override="true"]):not([data-no-white-override="true"] *) h6,
              #site-canvas-container [data-block-type^="punjab-grill-"]:not([data-block-type="punjab-grill-about"]):not([data-block-type="punjab-grill-menu"]):not([data-no-white-override="true"]):not([data-no-white-override="true"] *) p,
              #site-canvas-container [data-block-type^="punjab-grill-"]:not([data-block-type="punjab-grill-about"]):not([data-block-type="punjab-grill-menu"]):not([data-no-white-override="true"]):not([data-no-white-override="true"] *) li,
              #site-canvas-container [data-block-type^="punjab-grill-"]:not([data-block-type="punjab-grill-about"]):not([data-block-type="punjab-grill-menu"]):not([data-no-white-override="true"]):not([data-no-white-override="true"] *) blockquote,
              #site-canvas-container [data-block-type^="punjab-grill-"]:not([data-block-type="punjab-grill-about"]):not([data-block-type="punjab-grill-menu"]):not([data-no-white-override="true"]):not([data-no-white-override="true"] *) strong,
              #site-canvas-container [data-block-type^="punjab-grill-"]:not([data-block-type="punjab-grill-about"]):not([data-block-type="punjab-grill-menu"]):not([data-no-white-override="true"]):not([data-no-white-override="true"] *) em,
              #site-canvas-container [data-block-type^="punjab-grill-"]:not([data-block-type="punjab-grill-about"]):not([data-block-type="punjab-grill-menu"]):not([data-no-white-override="true"]):not([data-no-white-override="true"] *) label,
              #site-canvas-container [data-block-type^="punjab-grill-"]:not([data-block-type="punjab-grill-about"]):not([data-block-type="punjab-grill-menu"]):not([data-no-white-override="true"]):not([data-no-white-override="true"] *) .text-slate-400,
              #site-canvas-container [data-block-type^="punjab-grill-"]:not([data-block-type="punjab-grill-about"]):not([data-block-type="punjab-grill-menu"]):not([data-no-white-override="true"]):not([data-no-white-override="true"] *) .text-slate-300,
              #site-canvas-container [data-block-type^="punjab-grill-"]:not([data-block-type="punjab-grill-about"]):not([data-block-type="punjab-grill-menu"]):not([data-no-white-override="true"]):not([data-no-white-override="true"] *) .text-slate-200,
              #site-canvas-container [data-block-type^="punjab-grill-"]:not([data-block-type="punjab-grill-about"]):not([data-block-type="punjab-grill-menu"]):not([data-no-white-override="true"]):not([data-no-white-override="true"] *) .text-gray-400,
              #site-canvas-container [data-block-type^="punjab-grill-"]:not([data-block-type="punjab-grill-about"]):not([data-block-type="punjab-grill-menu"]):not([data-no-white-override="true"]):not([data-no-white-override="true"] *) .text-gray-300 {
                color: #ffffff !important;
              }
              #site-canvas-container [data-block-type^="punjab-grill-"]:not([data-block-type="punjab-grill-about"]):not([data-block-type="punjab-grill-menu"]):not([data-no-white-override="true"]):not([data-no-white-override="true"] *) span:not([class*="text-amber-"]):not([class*="text-orange-"]):not([class*="text-yellow-"]):not([class*="text-red-"]):not([class*="text-emerald-"]) {
                color: #ffffff !important;
              }
              #site-canvas-container [data-hero-subtitle] {
                color: rgba(255, 255, 255, 0.95) !important;
              }
              #site-canvas-container [data-hero-title] {
                color: #ffffff !important;
              }
              ` : ""}

              /* ── 🛡️ ABOUT PUNJAB GRILL SECTION KEEPS DARK TEXT ON CREAM BACKGROUND ── */
              #site-canvas-container [data-block-type="punjab-grill-about"],
              #site-canvas-container [data-block-type="punjab-grill-about"] h2,
              #site-canvas-container [data-block-type="punjab-grill-about"] [data-no-white-override="true"] h2 {
                color: #1f2428 !important;
              }
              #site-canvas-container [data-block-type="punjab-grill-about"] p,
              #site-canvas-container [data-block-type="punjab-grill-about"] [data-no-white-override="true"] p {
                color: #333333 !important;
              }

              /* ── 🛡️ SHOWCASE WHITE CONTAINER KEEPS BLACK TEXT ON WHITE BACKGROUND ── */
              #site-canvas-container [data-showcase-container="true"],
              #site-canvas-container [data-showcase-container="true"] h1,
              #site-canvas-container [data-showcase-container="true"] h2,
              #site-canvas-container [data-showcase-container="true"] h3,
              #site-canvas-container [data-showcase-container="true"] h4,
              #site-canvas-container [data-showcase-container="true"] p,
              #site-canvas-container [data-showcase-container="true"] div,
              #site-canvas-container [data-showcase-container="true"] span:not([class*="text-amber-"]):not([class*="text-orange-"]):not([class*="text-yellow-"]):not([class*="text-red-"]):not([class*="text-emerald-"]) {
                color: #111827 !important;
              }
              #site-canvas-container [data-showcase-container="true"] .text-gray-700,
              #site-canvas-container [data-showcase-container="true"] .text-gray-600 {
                color: #4b5563 !important;
              }

              /* ── 🛡️ PUNJAB GRILL MENU SECTION KEEPS BLACK TEXT ON WHITE BACKGROUND ── */
              #site-canvas-container [data-block-type="punjab-grill-menu"],
              #site-canvas-container [data-block-type="punjab-grill-menu"] h1,
              #site-canvas-container [data-block-type="punjab-grill-menu"] h2,
              #site-canvas-container [data-block-type="punjab-grill-menu"] h3,
              #site-canvas-container [data-block-type="punjab-grill-menu"] h4,
              #site-canvas-container [data-block-type="punjab-grill-menu"] div,
              #site-canvas-container [data-block-type="punjab-grill-menu"] span:not([class*="text-amber-"]):not([class*="text-orange-"]):not([class*="text-yellow-"]):not([class*="text-red-"]):not([class*="text-emerald-"]):not([class*="text-rose-"]) {
                color: #0f172a !important;
              }
              #site-canvas-container [data-block-type="punjab-grill-menu"] p {
                color: #475569 !important;
              }

              /* Form Chrome text & button styling */
              [data-form-chrome="true"] button {
                color: #334155 !important;
              }
              [data-form-chrome="true"] button:hover {
                color: #0f172a !important;
              }

              /* Header CTA Button & Hover Chrome Protection */
              #site-canvas-container [data-header-cta],
              #site-canvas-container [data-header-cta] * {
                color: ${headerData.ctaTextColor || "#ffffff"} !important;
              }

              ${((headerData.theme === "custom" && headerData.customTextColor) || headerData.textColor) ? `
              #site-canvas-container #editable-site-header:not([data-header-cta]):not([data-header-cta] *):not([data-header-chrome]):not([data-header-chrome] *):not([data-modal="true"]):not([data-modal="true"] *):not([data-header-modal="true"]):not([data-header-modal="true"] *),
              #site-canvas-container #editable-site-header *:not([data-header-cta]):not([data-header-cta] *):not([data-header-chrome]):not([data-header-chrome] *):not([data-modal="true"]):not([data-modal="true"] *):not([data-header-modal="true"]):not([data-header-modal="true"] *),
              #site-canvas-container #editable-site-header button:not([data-header-cta]):not([data-header-cta] *):not([data-header-chrome]):not([data-header-chrome] *):not([data-modal="true"]):not([data-modal="true"] *):not([data-header-modal="true"]):not([data-header-modal="true"] *),
              #site-canvas-container #editable-site-header input:not([data-header-cta]):not([data-header-cta] *):not([data-header-chrome]):not([data-header-chrome] *):not([data-modal="true"]):not([data-modal="true"] *):not([data-header-modal="true"]):not([data-header-modal="true"] *) {
                color: ${(headerData.theme === "custom" && headerData.customTextColor) ? headerData.customTextColor : (headerData.textColor || headerData.customTextColor)} !important;
                --custom-text-color: ${(headerData.theme === "custom" && headerData.customTextColor) ? headerData.customTextColor : (headerData.textColor || headerData.customTextColor)} !important;
              }
              ` : ""}

              /* ── 🛡️ MODALS, POPUPS & EDIT TOOLBARS HIGH-CONTRAST PROTECTION ── */
              [data-modal="true"],
              [data-modal="true"] *,
              [data-header-modal="true"],
              [data-header-modal="true"] *,
              [data-hero-modal="true"],
              [data-hero-modal="true"] *,
              [data-header-chrome="true"],
              [data-header-chrome="true"] *,
              [data-hero-chrome="true"],
              [data-hero-chrome="true"] *,
              [data-element-toolbar="true"],
              [data-element-toolbar="true"] * {
                --custom-text-color: initial !important;
              }

              /* Crisp dark text inside all modal surfaces */
              [data-modal="true"] h1, [data-modal="true"] h2, [data-modal="true"] h3, [data-modal="true"] h4,
              [data-header-modal="true"] h1, [data-header-modal="true"] h2, [data-header-modal="true"] h3, [data-header-modal="true"] h4,
              [data-hero-modal="true"] h1, [data-hero-modal="true"] h2, [data-hero-modal="true"] h3, [data-hero-modal="true"] h4,
              [data-modal="true"] .text-slate-900, [data-header-modal="true"] .text-slate-900, [data-hero-modal="true"] .text-slate-900,
              [data-modal="true"] .text-gray-900, [data-header-modal="true"] .text-gray-900, [data-hero-modal="true"] .text-gray-900,
              [data-modal="true"] .text-slate-800, [data-header-modal="true"] .text-slate-800, [data-hero-modal="true"] .text-slate-800,
              [data-modal="true"] .text-gray-800, [data-header-modal="true"] .text-gray-800, [data-hero-modal="true"] .text-gray-800,
              [data-modal="true"] .font-bold, [data-header-modal="true"] .font-bold, [data-hero-modal="true"] .font-bold,
              [data-modal="true"] .font-semibold, [data-header-modal="true"] .font-semibold, [data-hero-modal="true"] .font-semibold {
                color: #0f172a !important;
              }

              [data-modal="true"] p, [data-header-modal="true"] p, [data-hero-modal="true"] p,
              [data-modal="true"] label, [data-header-modal="true"] label, [data-hero-modal="true"] label {
                color: #334155 !important;
              }

              [data-modal="true"] .text-slate-500, [data-header-modal="true"] .text-slate-500, [data-hero-modal="true"] .text-slate-500,
              [data-modal="true"] .text-gray-500, [data-header-modal="true"] .text-gray-500, [data-hero-modal="true"] .text-gray-500,
              [data-modal="true"] .text-slate-400, [data-header-modal="true"] .text-slate-400, [data-hero-modal="true"] .text-slate-400,
              [data-modal="true"] .text-gray-400, [data-header-modal="true"] .text-gray-400, [data-hero-modal="true"] .text-gray-400 {
                color: #64748b !important;
              }

              [data-modal="true"] input:not([type="color"]):not([type="checkbox"]),
              [data-header-modal="true"] input:not([type="color"]):not([type="checkbox"]),
              [data-hero-modal="true"] input:not([type="color"]):not([type="checkbox"]),
              [data-modal="true"] textarea, [data-header-modal="true"] textarea, [data-hero-modal="true"] textarea {
                color: #0f172a !important;
                background-color: #ffffff !important;
              }

              /* High contrast for edit chromes and contextual toolbars */
              [data-header-chrome="true"] button,
              [data-hero-chrome="true"] button,
              [data-element-toolbar="true"] button {
                color: #334155 !important;
              }
              [data-header-chrome="true"] button:hover,
              [data-hero-chrome="true"] button:hover,
              [data-element-toolbar="true"] button:hover {
                color: #0f172a !important;
              }
              [data-header-chrome="true"] svg,
              [data-hero-chrome="true"] svg:not(.text-red-500):not(.text-blue-600),
              [data-element-toolbar="true"] svg:not(.text-blue-500) {
                stroke: currentColor !important;
              }

              /* A selected/active toolbar button (black pill background) needs
                 white text — this must win over the blanket dark-gray button
                 rule above, since that rule's [data-*-chrome] attribute
                 selector otherwise outranks a plain inline style or a
                 Tailwind !text-white utility class. */
              [data-hero-chrome="true"] button[data-toolbar-selected="true"],
              [data-header-chrome="true"] button[data-toolbar-selected="true"],
              [data-element-toolbar="true"] button[data-toolbar-selected="true"] {
                color: #ffffff !important;
              }

              /* Mobile View Mode: Auto-Scaling Typography */
              #site-canvas-container[data-device-mode="mobile"] [data-hero-title] {
                font-size: min(24px, 6.2vw) !important;
                line-height: 1.22 !important;
                word-break: normal !important;
                overflow-wrap: break-word !important;
                letter-spacing: -0.01em !important;
              }

              #site-canvas-container[data-device-mode="mobile"] [data-hero-subtitle] {
                font-size: 13px !important;
                line-height: 1.45 !important;
              }

              #site-canvas-container[data-device-mode="mobile"] h1,
              #site-canvas-container[data-device-mode="mobile"] .text-3xl,
              #site-canvas-container[data-device-mode="mobile"] .text-4xl,
              #site-canvas-container[data-device-mode="mobile"] .text-5xl,
              #site-canvas-container[data-device-mode="mobile"] .text-6xl {
                font-size: 20px !important;
                line-height: 1.25 !important;
              }

              #site-canvas-container[data-device-mode="mobile"] h2,
              #site-canvas-container[data-device-mode="mobile"] .text-2xl {
                font-size: 18px !important;
                line-height: 1.3 !important;
              }

              #site-canvas-container[data-device-mode="mobile"] h3,
              #site-canvas-container[data-device-mode="mobile"] .text-xl {
                font-size: 15px !important;
                line-height: 1.35 !important;
              }

              #site-canvas-container[data-device-mode="mobile"] h4,
              #site-canvas-container[data-device-mode="mobile"] .text-lg {
                font-size: 13.5px !important;
                line-height: 1.4 !important;
              }

              #site-canvas-container[data-device-mode="mobile"] p,
              #site-canvas-container[data-device-mode="mobile"] .text-base {
                font-size: 13px !important;
                line-height: 1.5 !important;
              }

              #site-canvas-container[data-device-mode="mobile"] .text-sm {
                font-size: 11.5px !important;
              }

              /* Collapse multi-column grid layouts inside 390px mobile canvas */
              #site-canvas-container[data-device-mode="mobile"] .md\\:grid-cols-12,
              #site-canvas-container[data-device-mode="mobile"] .md\\:grid-cols-4,
              #site-canvas-container[data-device-mode="mobile"] .md\\:grid-cols-3,
              #site-canvas-container[data-device-mode="mobile"] .md\\:grid-cols-2,
              #site-canvas-container[data-device-mode="mobile"] .lg\\:grid-cols-4,
              #site-canvas-container[data-device-mode="mobile"] .lg\\:grid-cols-3,
              #site-canvas-container[data-device-mode="mobile"] .lg\\:grid-cols-2,
              #site-canvas-container[data-device-mode="mobile"] .sm\\:grid-cols-2,
              #site-canvas-container[data-device-mode="mobile"] .grid-cols-2,
              #site-canvas-container[data-device-mode="mobile"] .grid-cols-3,
              #site-canvas-container[data-device-mode="mobile"] .grid-cols-4 {
                grid-template-columns: 1fr !important;
              }

              #site-canvas-container[data-device-mode="mobile"] .lg\\:col-span-5,
              #site-canvas-container[data-device-mode="mobile"] .lg\\:col-span-7,

              #site-canvas-container[data-device-mode="mobile"] .md\\:col-span-7,
              #site-canvas-container[data-device-mode="mobile"] .md\\:col-span-5,
              #site-canvas-container[data-device-mode="mobile"] .md\\:col-span-6,
              #site-canvas-container[data-device-mode="mobile"] .md\\:col-span-8,
              #site-canvas-container[data-device-mode="mobile"] .md\\:col-span-4 {
                grid-column: span 1 / span 1 !important;
                width: 100% !important;
              }

              #site-canvas-container[data-device-mode="mobile"] .md\\:flex-row {
                flex-direction: column !important;
              }

              /* Spotlight Card: compact, small, not stretched */
              #site-canvas-container[data-device-mode="mobile"] #draggable-hero-spotlight,
              #site-canvas-container[data-device-mode="mobile"] [id*="hero-spotlight"] {
                max-width: 270px !important;
                width: 100% !important;
                margin-left: auto !important;
                margin-right: auto !important;
              }

              #site-canvas-container[data-device-mode="mobile"] #draggable-hero-spotlight > div,
              #site-canvas-container[data-device-mode="mobile"] [id*="hero-spotlight"] > div {
                max-width: 270px !important;
                aspect-ratio: auto !important;
                height: auto !important;
                min-height: 0 !important;
                padding: 12px 14px !important;
              }

              /* Site Outer Layer (Browser Window Chrome) Protection */
              #site-canvas-container [data-site-outerlayer="true"],
              #site-canvas-container [data-site-outerlayer="true"] * {
                color: initial;
              }

              /* Tablet View Mode Typography Auto-Scaling */
              #site-canvas-container[data-device-mode="tablet"] [data-hero-title] {
                font-size: min(34px, 5vw) !important;
                line-height: 1.15 !important;
              }

              /* ── 👑 PRINCESS JEWELS RESPONSIVE HEADER ADAPTATIONS IN EDITOR ── */
              #site-canvas-container[data-device-mode="mobile"] #princess-site-header nav {
                display: none !important;
              }
              #site-canvas-container[data-device-mode="mobile"] #princess-site-header button[aria-label="Open navigation menu"] {
                display: flex !important;
              }
              #site-canvas-container[data-device-mode="mobile"] #princess-site-header button.hidden.xl\\:flex,
              #site-canvas-container[data-device-mode="mobile"] #princess-site-header button.hidden.lg\\:flex {
                display: none !important;
              }
              #site-canvas-container[data-device-mode="mobile"] #princess-site-header button.xl\\:hidden,
              #site-canvas-container[data-device-mode="mobile"] #princess-site-header button.lg\\:hidden {
                display: flex !important;
              }
              #site-canvas-container[data-device-mode="mobile"] #princess-site-header [id*="concierge"] {
                display: none !important;
              }
              #site-canvas-container[data-device-mode="mobile"] #princess-site-header [id*="brand"] {
                font-size: 16px !important;
                letter-spacing: 0.15em !important;
              }
              #site-canvas-container[data-device-mode="mobile"] #princess-site-header [id*="slogan"] {
                font-size: 9px !important;
                letter-spacing: 0.05em !important;
              }

              /* Tablet Mode Princess Header Adaptations */
              #site-canvas-container[data-device-mode="tablet"] #princess-site-header nav ul {
                gap: 12px !important;
                font-size: 10px !important;
                letter-spacing: 0.08em !important;
              }
              #site-canvas-container[data-device-mode="tablet"] #princess-site-header button.hidden.xl\\:flex {
                display: none !important;
              }
              #site-canvas-container[data-device-mode="tablet"] #princess-site-header button.xl\\:hidden {
                display: flex !important;
              }
              #site-canvas-container[data-device-mode="tablet"] #princess-site-header [id*="concierge"] {
                display: none !important;
              }
              #site-canvas-container[data-device-mode="tablet"] #princess-site-header [id*="brand"] {
                font-size: 20px !important;
                letter-spacing: 0.18em !important;
              }

              /* Snowfall animation for Christmas Theme */
              @keyframes snowfall {
                0% {
                  transform: translateY(-20px) translateX(0);
                  opacity: 0;
                }
                20% {
                  opacity: 0.9;
                }
                80% {
                  opacity: 0.8;
                }
                100% {
                  transform: translateY(900px) translateX(35px);
                  opacity: 0.2;
                }
              }

              .snow-particle {
                position: absolute;
                top: -10px;
                border-radius: 50%;
                background: radial-gradient(circle, #ffffff 40%, rgba(224,242,254,0.8) 100%);
                pointer-events: none;
                animation: snowfall linear infinite;
              }
            `}</style>

                {/* Christmas Falling Snowflakes Particle Overlay */}
                {(heroData?.customBgGradient?.includes("snowfall") || siteBgColor?.includes("snowfall")) && (
                  <div className="absolute inset-0 pointer-events-none overflow-hidden z-20">
                    {Array.from({ length: 28 }).map((_, i) => (
                      <div
                        key={i}
                        className="snow-particle"
                        style={{
                          left: `${(i * 3.6 + (i % 4) * 1.5)}%`,
                          width: `${(i % 3 === 0 ? 6 : i % 2 === 0 ? 4 : 3)}px`,
                          height: `${(i % 3 === 0 ? 6 : i % 2 === 0 ? 4 : 3)}px`,
                          opacity: 0.35 + (i % 5) * 0.14,
                          animationDuration: `${3.5 + (i % 4) * 1.3}s`,
                          animationDelay: `${(i * 0.3) % 3}s`,
                        }}
                      />
                    ))}
                  </div>
                )}

                {/* Screen-Pinned Floating Stickers (fixed viewport overlay badges) */}
                {blocks
                  .filter((b) => (b.type === "sticker" || b.type === "icon") && b.mode === "floating" && b.lockMode === "screen")
                  .map((b) => (
                    <FloatingCanvasSticker
                      key={b.id}
                      block={b}
                      containerRef={siteCanvasRef}
                      isSelected={selectedElementId === `sticker-${b.id}`}
                      onSelect={() => setSelectedElementId(`sticker-${b.id}`)}
                      onUpdate={(updater) => updateBlock(b.id, updater)}
                      onDelete={() => removeBlock(b.id)}
                      previewMode={previewMode}
                    />
                  ))}

                {/* Browser Window Outer Layer Frame Bar (matching user reference) */}
                {!previewMode && (
                  <SiteOuterLayerBar
                    pages={pages}
                    currentPageId={currentPageId}
                    onSelectPage={goToPage}
                    onAddPage={addPage}
                    deviceMode={deviceMode}
                    onChangeDeviceMode={setDeviceMode}
                    customDomain={customDomain}
                    onOpenDomainModal={() => setDomainModalOpen(true)}
                    previewMode={previewMode}
                    rightSlot={
                      previewMode ? null : isAtelier ? (
                        <CafeThemeButton cfg={ATELIER_THEME} headerData={headerData} onUpdateHeader={updateHeaderData} />
                      ) : isDental ? (
                        <CafeThemeButton cfg={DENTAL_THEME} headerData={headerData} onUpdateHeader={updateHeaderData} />
                      ) : isCare ? (
                        <CafeThemeButton cfg={CARE_THEME} headerData={headerData} onUpdateHeader={updateHeaderData} />
                      ) : isGrand ? (
                        <CafeThemeButton cfg={GRAND_THEME} headerData={headerData} onUpdateHeader={updateHeaderData} />
                      ) : isOpenhouse ? (
                        <CafeThemeButton cfg={OPENHOUSE_THEME} headerData={headerData} onUpdateHeader={updateHeaderData} />
                      ) : isBayleaf ? (
                        <CafeThemeButton cfg={BAYLEAF_THEME} headerData={headerData} onUpdateHeader={updateHeaderData} />
                      ) : isTheobroma ? (
                        <TheobromaThemeButton headerData={headerData} onUpdateHeader={updateHeaderData} />
                      ) : isCakeStudio ? (
                        <CakeStudioThemeButton headerData={headerData} onUpdateHeader={updateHeaderData} />
                      ) : isSweetsShop ? (
                        <SweetsThemeButton headerData={headerData} onUpdateHeader={updateHeaderData} />
                      ) : isZamZam ? (
                        <ZamZamThemeButton headerData={headerData} onUpdateHeader={updateHeaderData} />
                      ) : isPrincess ? (
                        <PrincessThemeButton headerData={headerData} onUpdateHeader={updateHeaderData} />
                      ) : null
                    }
                  />
                )}

                {/* Site navigation header: fully editable, themes, text color & element deletions */}
                {isAtelier ? (
                  <AtelierSiteHeader
                    siteName={siteName}
                    pages={pages}
                    currentPageId={currentPageId}
                    onSelectPage={goToPage}
                    previewMode={previewMode}
                    headerData={headerData}
                    onUpdateHeader={updateHeaderData}
                  />
                ) : isDental ? (
                  <DentalSiteHeader
                    siteName={siteName}
                    pages={pages}
                    currentPageId={currentPageId}
                    onSelectPage={goToPage}
                    previewMode={previewMode}
                    headerData={headerData}
                    onUpdateHeader={updateHeaderData}
                  />
                ) : isCare ? (
                  <CareSiteHeader
                    siteName={siteName}
                    pages={pages}
                    currentPageId={currentPageId}
                    onSelectPage={goToPage}
                    previewMode={previewMode}
                    headerData={headerData}
                    onUpdateHeader={updateHeaderData}
                  />
                ) : isGrand ? (
                  <GrandSiteHeader
                    siteName={siteName}
                    pages={pages}
                    currentPageId={currentPageId}
                    onSelectPage={goToPage}
                    previewMode={previewMode}
                    headerData={headerData}
                    onUpdateHeader={updateHeaderData}
                  />
                ) : isBayleaf ? (
                  <BayleafSiteHeader
                    siteName={siteName}
                    pages={pages}
                    currentPageId={currentPageId}
                    onSelectPage={goToPage}
                    previewMode={previewMode}
                    headerData={headerData}
                    onUpdateHeader={updateHeaderData}
                  />
                ) : isOpenhouse ? (
                  <OpenhouseSiteHeader
                    siteName={siteName}
                    pages={pages}
                    currentPageId={currentPageId}
                    onSelectPage={goToPage}
                    previewMode={previewMode}
                    headerData={headerData}
                    onUpdateHeader={updateHeaderData}
                  />
                ) : isBigCup ? (
                  <BigCupSiteHeader
                    logo={logo}
                    siteName={siteName}
                    pages={pages}
                    currentPageId={currentPageId}
                    onSelectPage={goToPage}
                    cartCount={cartItemCount}
                    onOpenCart={() => setIsCartDrawerOpen(true)}
                    previewMode={previewMode}
                    headerData={headerData}
                    onUpdateHeader={updateHeaderData}
                  />
                ) : isZamZam ? (
                  <ZamZamSiteHeader
                    logo={logo}
                    siteName={siteName}
                    pages={pages}
                    currentPageId={currentPageId}
                    onSelectPage={goToPage}
                    cartCount={cartItemCount}
                    onOpenCart={() => setIsCartDrawerOpen(true)}
                    previewMode={previewMode}
                    headerData={headerData}
                    onUpdateHeader={updateHeaderData}
                  />
                ) : isFinder ? (
                  <FinderSiteHeader
                    logo={logo}
                    siteName={siteName}
                    pages={pages}
                    onSelectPage={goToPage}
                    previewMode={previewMode}
                    headerData={headerData}
                    onUpdateHeader={updateHeaderData}
                  />
                ) : isGym ? (
                  <GymSiteHeader
                    logo={logo}
                    siteName={siteName}
                    pages={pages}
                    onSelectPage={goToPage}
                    previewMode={previewMode}
                    headerData={headerData}
                    onUpdateHeader={updateHeaderData}
                  />
                ) : isMart ? (
                  <MartSiteHeader
                    logo={logo}
                    siteName={siteName}
                    pages={pages}
                    onSelectPage={goToPage}
                    cartCount={cartItemCount}
                    onOpenCart={() => setIsCartDrawerOpen(true)}
                    previewMode={previewMode}
                    headerData={headerData}
                    onUpdateHeader={updateHeaderData}
                  />
                ) : isElectro ? (
                  <ElectroStoreSiteHeader
                    logo={logo}
                    siteName={siteName}
                    pages={pages}
                    currentPageId={currentPageId}
                    onSelectPage={goToPage}
                    cartCount={cartItemCount}
                    onOpenCart={() => setIsCartDrawerOpen(true)}
                    previewMode={previewMode}
                    headerData={headerData}
                    onUpdateHeader={updateHeaderData}
                  />
                ) : isSweetsShop ? (
                  <SweetsSiteHeader
                    logo={logo}
                    siteName={siteName}
                    pages={pages}
                    currentPageId={currentPageId}
                    onSelectPage={goToPage}
                    cartCount={cartItemCount}
                    onOpenCart={() => setIsCartDrawerOpen(true)}
                    previewMode={previewMode}
                    headerData={headerData}
                    onUpdateHeader={updateHeaderData}
                  />
                ) : isCakeStudio ? (
                  <CakeStudioSiteHeader
                    logo={logo}
                    siteName={siteName}
                    pages={pages}
                    onSelectPage={goToPage}
                    cartCount={cartItemCount}
                    onOpenCart={() => setIsCartDrawerOpen(true)}
                    previewMode={previewMode}
                    headerData={headerData}
                    onUpdateHeader={updateHeaderData}
                  />
                ) : isTheobroma ? (
                  <TheobromaSiteHeader
                    logo={logo}
                    siteName={siteName}
                    pages={pages}
                    currentPageId={currentPageId}
                    onSelectPage={goToPage}
                    cartCount={cartItemCount}
                    onOpenCart={() => setIsCartDrawerOpen(true)}
                    previewMode={previewMode}
                    headerData={headerData}
                    onUpdateHeader={updateHeaderData}
                  />
                ) : isDaryaganj ? (
                  <DaryaganjSiteHeader
                    siteName={siteName}
                    pages={pages}
                    currentPageId={currentPageId}
                    onSelectPage={goToPage}
                    cartCount={cartItemCount}
                    onOpenCart={() => setIsCartDrawerOpen(true)}
                    previewMode={previewMode}
                    headerData={headerData}
                    onUpdateHeader={updateHeaderData}
                  />
                ) : isPrincess ? (
                  <PrincessSiteHeader
                    siteName={siteName}
                    previewMode={previewMode}
                    headerData={headerData}
                    onUpdateHeader={updateHeaderData}
                    onNavigate={(page) => {
                      const targetPage = pages.find((p) => p.name.toLowerCase().includes(page));
                      if (targetPage) goToPage(targetPage.id);
                    }}
                    onOpenSearch={() => { }}
                    onOpenCart={() => setIsCartDrawerOpen(true)}
                    cartCount={cartItemCount}
                  />
                ) : isTaj ? (
                  <TajSiteHeader
                    headerData={headerData}
                    onUpdateHeader={updateHeaderData}
                    previewMode={previewMode}
                    onNavigate={(page) => {
                      const targetPage = pages.find((p) => p.name.toLowerCase().includes(page));
                      if (targetPage) goToPage(targetPage.id);
                    }}
                    onOpenBooking={() => { }}
                  />
                ) : isSwagath ? (
                  <SwagathSiteHeader
                    siteName={siteName}
                    previewMode={previewMode}
                    standalone={false}
                    headerData={headerData}
                    onUpdateHeader={updateHeaderData}
                    onLocateClick={() => {
                      const el = document.querySelector("#locations");
                      if (el) el.scrollIntoView({ behavior: "smooth" });
                    }}
                    onBookTableClick={() => {
                      const el = document.querySelector("#dining");
                      if (el) el.scrollIntoView({ behavior: "smooth" });
                    }}
                  />
                ) : isSaffron ? (
                  <SaffronSiteHeader
                    siteName={siteName}
                    pages={pages}
                    currentPageId={currentPageId}
                    onSelectPage={goToPage}
                    cartCount={cartItemCount}
                    onOpenCart={() => setIsCartDrawerOpen(true)}
                    previewMode={previewMode}
                    headerData={headerData}
                    onUpdateHeader={updateHeaderData}
                    logo={logo}
                    onUpdateLogo={updateLogo}
                  />
                ) : isGeetham ? (
                  <GeethamSiteHeader
                    siteName={siteName}
                    pages={pages}
                    currentPageId={currentPageId}
                    onSelectPage={goToPage}
                    cartCount={cartItemCount}
                    onOpenCart={() => setIsCartDrawerOpen(true)}
                    previewMode={previewMode}
                    headerData={headerData}
                    onUpdateHeader={updateHeaderData}
                  />
                ) : isRameshwaram ? (
                  blocks.some((b) => b.type === "rameshwaram-hero") ? null : (
                    <RameshwaramSiteHeader
                      siteName={siteName}
                      pages={pages}
                      currentPageId={currentPageId}
                      onSelectPage={goToPage}
                      cartCount={cartItemCount}
                      onOpenCart={() => setIsCartDrawerOpen(true)}
                      previewMode={previewMode}
                      headerData={headerData}
                      onUpdateHeader={updateHeaderData}
                    />
                  )
                ) : showSiteHeader ? (
                  <EditableSiteHeader
                    headerData={headerData}
                    onUpdateHeader={updateHeaderData}
                    themeTextColor={themeTextColor}
                    siteName={siteName}
                    onUpdateSiteName={setSiteName}
                    logo={logo}
                    onUpdateLogo={updateLogo}
                    pages={pages}
                    currentPageId={currentPageId}
                    onSelectPage={goToPage}
                    onAddPage={addPage}
                    onRenamePage={renamePage}
                    onRemovePage={removePage}
                    blocks={blocks}
                    previewMode={previewMode}
                    deviceMode={deviceMode}
                    openFileBrowser={openFileBrowser}
                    showToast={showToast}
                    siteId={cartSiteId}
                    showCart={isRestaurantOrBakery}
                    onDeleteHeader={() => {
                      updateShowSiteHeader(false);
                      showToast("Header section deleted", () => updateShowSiteHeader(true));
                    }}
                  />
                ) : !previewMode ? (
                  <div className="p-3.5 mx-6 my-3 border-2 border-dashed border-gray-200 rounded-2xl bg-gray-50/60 flex items-center justify-between text-xs text-gray-500 animate-in fade-in duration-150">
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-gray-300" />
                      <span>Header navigation is currently hidden / deleted from this page</span>
                    </div>
                    <button
                      onClick={() => {
                        updateShowSiteHeader(true);
                        showToast("Header section restored");
                      }}
                      className="px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-semibold shadow-xs flex items-center gap-1.5 transition-all"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add / Restore Header</span>
                    </button>
                  </div>
                ) : null}

                {/* Everything below the site header scrolls in its own boxed region */}
                <div
                  ref={siteContentScrollRef}
                  className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden site-content-scroll relative"
                >
                  {/* Page-Locked Floating Stickers (scroll with page content, anchored to their section!) */}
                  {blocks
                    .filter((b) => (b.type === "sticker" || b.type === "icon") && b.mode === "floating" && b.lockMode !== "screen")
                    .map((b) => (
                      <FloatingCanvasSticker
                        key={b.id}
                        block={b}
                        containerRef={siteContentScrollRef}
                        isSelected={selectedElementId === `sticker-${b.id}`}
                        onSelect={() => setSelectedElementId(`sticker-${b.id}`)}
                        onUpdate={(updater) => updateBlock(b.id, updater)}
                        onDelete={() => removeBlock(b.id)}
                        previewMode={previewMode}
                      />
                    ))}

                  {/* Site Hero Banner: fully editable, themes, layout & subtitle/buttons */}
                  {isTheobroma || isCakeStudio || isSweetsShop || isElectro || isMart || isGym || isFinder || isZamZam || isBigCup || isOpenhouse || isBayleaf || isGrand || isAtelier || isCare || isDental || isDaryaganj || isPrincess || isTaj || isSwagath || isSaffron || isGeetham || isRameshwaram || isPunjab || blocks.some((b) => b.type && (b.type.endsWith("-hero") || b.type.startsWith("sb-") || b.type.startsWith("rameshwaram-") || b.type.startsWith("saffron-") || b.type.startsWith("geetham-") || b.type.startsWith("swagath-") || b.type.startsWith("taj-") || b.type.startsWith("princess-") || b.type.startsWith("daryaganj-") || b.type.startsWith("punjab-"))) ? null : showHero ? (
                    <SiteHero
                      heroData={heroData}
                      onUpdateHero={updateHeroData}
                      pageTitle={pageTitle}
                      onUpdatePageTitle={setPageTitle}
                      pageTitleAlign={pageTitleAlign}
                      onUpdatePageTitleAlign={setPageTitleAlign}
                      heroTitlePos={heroTitlePos}
                      onUpdateHeroTitlePos={updateHeroTitlePos}
                      onResetHeroTitlePos={resetHeroTitlePos}
                      heroSubtitlePos={heroSubtitlePos}
                      onUpdateHeroSubtitlePos={updateHeroSubtitlePos}
                      onResetHeroSubtitlePos={resetHeroSubtitlePos}
                      heroBadgePos={heroBadgePos}
                      onUpdateHeroBadgePos={updateHeroBadgePos}
                      onResetHeroBadgePos={resetHeroBadgePos}
                      heroButtonsPos={heroButtonsPos}
                      onUpdateHeroButtonsPos={updateHeroButtonsPos}
                      onResetHeroButtonsPos={resetHeroButtonsPos}
                      heroSiteNamePos={heroSiteNamePos}
                      onUpdateHeroSiteNamePos={updateHeroSiteNamePos}
                      onResetHeroSiteNamePos={resetHeroSiteNamePos}
                      heroSpotlightPos={heroSpotlightPos}
                      onUpdateHeroSpotlightPos={updateHeroSpotlightPos}
                      onResetHeroSpotlightPos={resetHeroSpotlightPos}
                      heroColor={heroColor}
                      onUpdateHeroColor={setHeroColor}
                      heroImage={heroImage}
                      onUpdateHeroImage={setHeroImage}
                      cornerPhotos={heroCornerPhotos}
                      heroVideo={heroVideo}
                      onUpdateHeroVideo={setHeroVideo}
                      siteName={siteName}
                      onUpdateSiteName={setSiteName}
                      themeFont={themeFont}
                      activeFontObj={activeFontObj}
                      themeTitleSize={themeTitleSize}
                      themeFontWeight={themeFontWeight}
                      themeFontStyle={themeFontStyle}
                      themeTextColor={themeTextColor}
                      previewMode={previewMode}
                      deviceMode={deviceMode}
                      selectedElementId={selectedElementId}
                      onSelectElement={setSelectedElementId}
                      openFileBrowser={openFileBrowser}
                      showToast={showToast}
                      onDuplicateTitle={() => {
                        pushBlock({ id: Date.now(), type: "text", content: pageTitle || "Title copy", align: pageTitleAlign, color: themeTextColor });
                        showToast("Title cloned to page");
                      }}
                      onDeleteHero={() => {
                        updateShowHero(false);
                        showToast("Hero section deleted", () => updateShowHero(true));
                      }}
                    />
                  ) : !previewMode ? (
                    <div className="p-4 mx-6 my-4 border-2 border-dashed border-gray-200 rounded-2xl bg-gray-50/60 flex items-center justify-between text-xs text-gray-500 animate-in fade-in duration-150">
                      <div className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-gray-300" />
                        <span>Hero section is currently hidden / deleted from this page</span>
                      </div>
                      <button
                        onClick={() => {
                          updateShowHero(true);
                          showToast("Hero section restored");
                        }}
                        className="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-semibold shadow-xs flex items-center gap-1.5 transition-all"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add / Restore Hero Section</span>
                      </button>
                    </div>
                  ) : null}

                  {/* Inserted content blocks — draggable to reorder with visual drop line */}
                  {isSinglePageSite &&
                    pagesBeforeCurrent.map((page) => (
                      <ReadOnlyPageSection
                        key={page.id}
                        page={page}
                        themeTextColor={themeTextColor}
                        siteId={cartSiteId}
                        siteBgColor={siteBgColor}
                        heroData={heroData}
                        anchorId={pageSectionAnchorId(page)}
                      />
                    ))}

                  <div id={isSinglePageSite ? pageSectionAnchorId(currentPage) : undefined} className="scroll-mt-20">
                    {blocks.map((block, idx) => {
                      if ((block.type === "sticker" || block.type === "icon") && block.mode === "floating") {
                        // In floating mode, sticker is rendered absolutely above with z-index; no in-flow space taken
                        return null;
                      }
                      return (
                        <div
                          key={block.id}
                          id={`block-${block.id}`}
                          className={`relative group/dragwrap transition-all duration-150 ${dragIndex === idx ? "opacity-30 scale-[0.99]" : ""}`}
                          onDragOver={(e) => handleDragOver(e, idx)}
                          onDrop={(e) => handleDrop(e, idx)}
                        >
                          {/* Drop indicator line before */}
                          {dropTarget && dropTarget.index === idx && dropTarget.position === "before" && dragIndex !== idx && (
                            <div className="absolute -top-1 left-0 right-0 h-1 bg-blue-500 rounded-full shadow-md shadow-blue-500/50 z-30 flex items-center justify-between pointer-events-none animate-in fade-in duration-100">
                              <div className="w-3 h-3 rounded-full bg-blue-600 -ml-1 border-2 border-white shadow"></div>
                              <span className="bg-blue-600 text-white text-[10px] font-semibold px-2 py-0.5 rounded-full shadow">Move here</span>
                              <div className="w-3 h-3 rounded-full bg-blue-600 -mr-1 border-2 border-white shadow"></div>
                            </div>
                          )}

                          {/* Dedicated Google Sites-style Left Section Hover Controls */}
                          {!previewMode && (
                            <div className="absolute left-2 top-1/2 -translate-y-1/2 z-20 flex flex-col items-center gap-1 p-1 rounded-xl bg-white/95 backdrop-blur-md border border-slate-200/90 shadow-md opacity-0 group-hover/dragwrap:opacity-100 transition-all hover:scale-105">
                              {/* Drag Handle */}
                              <div
                                draggable
                                onDragStart={(e) => handleDragStart(e, idx)}
                                onDragEnd={handleDragEnd}
                                title="Drag to reorder this section"
                                className="w-6 h-6 rounded-lg flex items-center justify-center text-slate-400 hover:text-blue-600 hover:bg-blue-50 cursor-grab active:cursor-grabbing transition-colors"
                              >
                                <GripVertical className="w-3.5 h-3.5" />
                              </div>

                              {/* Section Background (Palette) Button */}
                              <button
                                type="button"
                                onClick={() => setActiveSectionBgBlock(block)}
                                title="Section background colour & image"
                                className="w-6 h-6 rounded-lg flex items-center justify-center text-blue-600 hover:bg-blue-50 transition-colors"
                              >
                                <Palette className="w-3.5 h-3.5" />
                              </button>

                              {/* Duplicate Section Button */}
                              <button
                                type="button"
                                onClick={() => duplicateBlock(idx)}
                                title="Duplicate section"
                                className="w-6 h-6 rounded-lg flex items-center justify-center text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
                              >
                                <Copy className="w-3 h-3" />
                              </button>

                              {/* Delete Section Button */}
                              <button
                                type="button"
                                onClick={() => removeBlock(block.id)}
                                title="Delete section"
                                className="w-6 h-6 rounded-lg flex items-center justify-center text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                              >
                                <Trash2 className="w-3 h-3" />
                              </button>
                            </div>
                          )}

                          {/* Section Container with Custom Background Colour & Image & Scroll Reveal */}
                          {(() => {
                            const hasCustomBg = Boolean((block.bgColor && block.bgColor !== "transparent") || block.bgImage);
                            const isLightBg = isBgColorLight(block.bgColor);
                            const isTopBlock = idx === 0;
                            const isSelectedBlock = selectedElementId === `block-${block.id}` || selectedElementId === `sticker-${block.id}`;
                            return (
                              <ScrollReveal
                                forceVisible={isTopBlock || isSelectedBlock || dragIndex !== null}
                                containerRef={siteContentScrollRef}
                                delay={Math.min(idx * 40, 200)}
                              >
                                <div
                                  data-custom-section-bg={hasCustomBg ? "true" : undefined}
                                  data-light-section-bg={hasCustomBg && isLightBg ? "true" : undefined}
                                  className="relative w-full overflow-hidden transition-all duration-200"
                                  style={{
                                    backgroundColor: block.bgColor && block.bgColor !== "transparent" ? block.bgColor : undefined,
                                    backgroundImage: block.bgImage
                                      ? (block.bgImage.startsWith("url") || block.bgImage.startsWith("linear-gradient") || block.bgImage.startsWith("radial-gradient")
                                        ? block.bgImage
                                        : `url("${block.bgImage}")`)
                                      : undefined,
                                    backgroundSize: block.bgSize || "cover",
                                    backgroundPosition: block.bgPosition || "center",
                                    backgroundRepeat: block.bgRepeat || "no-repeat",
                                  }}
                                >
                                  {/* Background Tint Overlay */}
                                  {block.bgImage && (
                                    <div
                                      className="absolute inset-0 pointer-events-none transition-opacity duration-200"
                                      style={{
                                        backgroundColor: block.bgOverlayColor || "#000000",
                                        opacity: (block.bgOverlayOpacity ?? 40) / 100,
                                      }}
                                    />
                                  )}

                                  <div className={`relative z-10 ${hasCustomBg ? "custom-section-bg-active" : ""}`}>
                                    <CanvasBlock
                                      block={block}
                                      onDelete={() => removeBlock(block.id)}
                                      onUpdate={(updater) => updateBlock(block.id, updater)}
                                      onBrowseImage={openFileBrowser}
                                      pageBlocks={blocks}
                                      onMoveUp={() => moveBlockUp(idx)}
                                      onMoveDown={() => moveBlockDown(idx)}
                                      onDuplicate={() => duplicateBlock(idx)}
                                      isFirst={idx === 0}
                                      isLast={idx === blocks.length - 1}
                                      themeTextColor={themeTextColor}
                                      previewMode={previewMode}
                                      siteId={cartSiteId}
                                      onOpenSectionBg={(b) => setActiveSectionBgBlock(b)}
                                      siteBgColor={siteBgColor}
                                      cartBgColor={cartBgColor}
                                      cartTextColor={cartTextColor}
                                      heroData={heroData}
                                    />
                                  </div>
                                </div>
                              </ScrollReveal>
                            );
                          })()}

                          {/* Drop indicator line after */}
                          {dropTarget && dropTarget.index === idx && dropTarget.position === "after" && dragIndex !== idx && (
                            <div className="absolute -bottom-1 left-0 right-0 h-1 bg-blue-500 rounded-full shadow-md shadow-blue-500/50 z-30 flex items-center justify-between pointer-events-none animate-in fade-in duration-100">
                              <div className="w-3 h-3 rounded-full bg-blue-600 -ml-1 border-2 border-white shadow"></div>
                              <span className="bg-blue-600 text-white text-[10px] font-semibold px-2 py-0.5 rounded-full shadow">Move here</span>
                              <div className="w-3 h-3 rounded-full bg-blue-600 -mr-1 border-2 border-white shadow"></div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {isSinglePageSite &&
                    pagesAfterCurrent.map((page) => (
                      <ReadOnlyPageSection
                        key={page.id}
                        page={page}
                        themeTextColor={themeTextColor}
                        siteId={cartSiteId}
                        siteBgColor={siteBgColor}
                        cartBgColor={cartBgColor}
                        cartTextColor={cartTextColor}
                        heroData={heroData}
                        anchorId={pageSectionAnchorId(page)}
                      />
                    ))}

                  {blocks.length === 0 && (
                    <div className="min-h-[220px] flex flex-col items-center justify-center text-sm text-gray-400 gap-2 p-8">
                      {previewMode ? (
                        <span>This page is empty.</span>
                      ) : (
                        <>
                          <p className="font-medium text-gray-500">This page has no blocks yet.</p>
                          <button
                            onClick={insertText}
                            className="px-4 py-2 bg-blue-50 text-blue-600 rounded-xl hover:bg-blue-100 text-sm font-medium transition-colors flex items-center gap-1.5"
                          >
                            <Type className="w-4 h-4" /> Add a Text box
                          </button>
                        </>
                      )}
                    </div>
                  )}

                  {/* Default site footer with embed options for Facebook, Instagram, YouTube */}
                  {isAtelier ? (
                    <AtelierSiteFooter siteName={headerData?.siteName || siteName || "Atelier"} previewMode={previewMode} headerData={headerData} onUpdateHeader={updateHeaderData} />
                  ) : isDental ? (
                    <DentalSiteFooter siteName={headerData?.siteName || siteName || "BrightSmile Dental"} previewMode={previewMode} headerData={headerData} onUpdateHeader={updateHeaderData} />
                  ) : isCare ? (
                    <CareSiteFooter siteName={headerData?.siteName || siteName || "CareSpring"} previewMode={previewMode} headerData={headerData} onUpdateHeader={updateHeaderData} />
                  ) : isGrand ? (
                    <GrandSiteFooter previewMode={previewMode} headerData={headerData} onUpdateHeader={updateHeaderData} />
                  ) : isBayleaf ? (
                    <BayleafSiteFooter siteName={headerData?.siteName || siteName || "Bayleaf"} previewMode={previewMode} headerData={headerData} onUpdateHeader={updateHeaderData} />
                  ) : isOpenhouse ? (
                    <OpenhouseSiteFooter siteName={headerData?.siteName || siteName || "Openhouse"} previewMode={previewMode} headerData={headerData} onUpdateHeader={updateHeaderData} />
                  ) : isBigCup ? (
                    <BigCupSiteFooter siteName={headerData?.siteName || siteName || "Big Cup Café"} previewMode={previewMode} headerData={headerData} onUpdateHeader={updateHeaderData} />
                  ) : isZamZam ? (
                    <ZamZamSiteFooter siteName={headerData?.siteName || siteName || "Zam Zam Sweets"} previewMode={previewMode} headerData={headerData} onUpdateHeader={updateHeaderData} />
                  ) : isFinder ? (
                    <FinderSiteFooter siteName={headerData?.siteName || siteName || "FitFinder"} previewMode={previewMode} headerData={headerData} onUpdateHeader={updateHeaderData} />
                  ) : isGym ? (
                    <GymSiteFooter siteName={headerData?.siteName || siteName || "IRONPEAK"} previewMode={previewMode} headerData={headerData} onUpdateHeader={updateHeaderData} />
                  ) : isMart ? (
                    <MartSiteFooter siteName={headerData?.siteName || siteName || "kartly"} previewMode={previewMode} headerData={headerData} onUpdateHeader={updateHeaderData} />
                  ) : isElectro ? (
                    <ElectroStoreSiteFooter siteName={headerData?.siteName || siteName || "voltix"} previewMode={previewMode} headerData={headerData} onUpdateHeader={updateHeaderData} />
                  ) : isSweetsShop ? (
                    <SweetsSiteFooter siteName={headerData?.siteName || siteName || "Heritage Sweets"} previewMode={previewMode} headerData={headerData} onUpdateHeader={updateHeaderData} />
                  ) : isCakeStudio ? (
                    <CakeStudioSiteFooter siteName={headerData?.siteName || siteName || "Sugar & Bloom"} previewMode={previewMode} headerData={headerData} onUpdateHeader={updateHeaderData} />
                  ) : isTheobroma ? (
                    <TheobromaSiteFooter siteName={headerData?.siteName || siteName || "Theobroma"} previewMode={previewMode} headerData={headerData} onUpdateHeader={updateHeaderData} />
                  ) : isDaryaganj ? (
                    <DaryaganjSiteFooter siteName={headerData?.siteName || siteName || "Daryaganj"} previewMode={previewMode} />
                  ) : isPrincess ? (
                    <PrincessSiteFooter
                      siteName={siteName || "Princess Jewels"}
                      footerData={footerData}
                      previewMode={previewMode}
                      onUpdateFooter={setFooterData}
                      onNavigate={(page) => {
                        const targetPage = pages.find((p) => p.name.toLowerCase().includes(page));
                        if (targetPage) goToPage(targetPage.id);
                      }}
                    />
                  ) : isTaj ? (
                    <TajSiteFooter
                      footerData={footerData}
                      onUpdateFooter={setFooterData}
                      previewMode={previewMode}
                      onNavigate={(page) => {
                        const targetPage = pages.find((p) => p.name.toLowerCase().includes(page));
                        if (targetPage) goToPage(targetPage.id);
                      }}
                    />
                  ) : isSwagath ? (
                    <SwagathSiteFooter
                      siteName={siteName || "Swagath Restaurant"}
                      previewMode={previewMode}
                      footerData={footerData}
                      onUpdateFooter={setFooterData}
                    />
                  ) : isSaffron ? (
                    <SaffronSiteFooter
                      siteName={siteName || "Saffron Restaurant"}
                      previewMode={previewMode}
                      footerData={footerData}
                      onUpdateFooter={setFooterData}
                      logo={logo || headerData?.logo}
                      onUpdateLogo={(newLogo) => {
                        updateLogo(newLogo);
                        updateHeaderData({ ...(headerData || {}), logo: newLogo });
                      }}
                    />
                  ) : isGeetham ? (
                    <GeethamSiteFooter
                      siteName={siteName || "Geetham Veg Restaurant"}
                      previewMode={previewMode}
                      footerData={footerData}
                      onUpdateFooter={setFooterData}
                    />
                  ) : (
                    <SiteFooter
                      data={footerData}
                      onUpdate={setFooterData}
                      previewMode={previewMode}
                      deviceMode={deviceMode}
                      siteName={siteName || initialSiteName}
                      showToast={showToast}
                    />
                  )}
                </div>

                {/* ── FLOATING CART BUTTON INSIDE SITE CANVAS (From Uiverse.io by mi-series) ── */}
                {(isRestaurantOrBakery || cartItemCount > 0) && !isTheobroma && !isDaryaganj && !isSaffron && !isGeetham && !isSwagath && cartItemCount > 0 && (
                  <div
                    className={`absolute z-40 pointer-events-auto ${deviceMode === "mobile"
                      ? "bottom-3 right-3"
                      : deviceMode === "tablet"
                        ? "bottom-4 right-4"
                        : "bottom-5 right-5 sm:bottom-6 sm:right-6"
                      }`}
                  >
                    <button
                      type="button"
                      onClick={() => setIsCartDrawerOpen(true)}
                      className="uiverse-cart-btn btn-uiverse-cart btn"
                      style={
                        cartBgColor
                          ? { backgroundColor: cartBgColor, color: cartTextColor || "#ffffff" }
                          : undefined
                      }
                      title="View your food cart"
                    >
                      <i className="animation" aria-hidden="true" />
                      <span className="inline-flex items-center gap-2 px-1">
                        <ShoppingBag className="w-4 h-4 text-white shrink-0" />
                        <span>{deviceMode === "mobile" ? `CART (${cartItemCount})` : `YOUR CART (${cartItemCount})`}</span>
                      </span>
                      <i className="animation" aria-hidden="true" />
                    </button>
                  </div>
                )}

                {/* ── TOAST NOTIFICATION INSIDE SITE CANVAS ── */}
                {cartNotification && (
                  <div
                    className={`absolute z-50 text-xs px-4 py-2.5 rounded-2xl shadow-xl flex items-center gap-2 border animate-in fade-in slide-in-from-bottom-2 ${deviceMode === "mobile"
                      ? "bottom-14 left-3 right-3 justify-center text-center"
                      : "bottom-20 right-6 max-w-xs"
                      }`}
                    style={{
                      backgroundColor: toastBgColor || "#0f172a",
                      color: toastTextColor || "#ffffff",
                      borderColor: isDarkColor(toastBgColor || "#0f172a") ? "rgba(255,255,255,0.15)" : "rgba(0,0,0,0.12)",
                    }}
                  >
                    <Check className={`w-4 h-4 shrink-0 ${isDarkColor(toastBgColor || "#0f172a") ? "text-emerald-400" : "text-emerald-600"}`} />
                    <span className="font-semibold truncate">{cartNotification}</span>
                  </div>
                )}

                {/* Theobroma Booking Modal */}
                <TheobromaTableBookingModal
                  isOpen={isTheobromaBookingOpen}
                  onClose={() => setIsTheobromaBookingOpen(false)}
                  restaurantName={siteName || "Theobroma Patisserie"}
                  onConfirmBooking={(details) => {
                    showToast(`Table reserved! Booking Ref: ${details.bookingRef}`);
                  }}
                />

                {/* ── SITE CART DRAWER INSIDE SITE CANVAS ── */}
                {(isRestaurantOrBakery || isCartDrawerOpen) && (
                  <SiteCartDrawer
                    isOpen={isCartDrawerOpen}
                    onClose={() => setIsCartDrawerOpen(false)}
                    siteId={cartSiteId}
                    contained={false}
                    deviceMode={deviceMode}
                    previewMode={previewMode}
                    cartBgColor={cartBgColor}
                    cartTextColor={cartTextColor}
                    onUpdateCartBg={updateCartBgColor}
                    onUpdateCartText={updateCartTextColor}
                    toastBgColor={toastBgColor}
                    toastTextColor={toastTextColor}
                    onUpdateToastBg={updateToastBgColor}
                    onUpdateToastText={updateToastTextColor}
                    onTriggerTestToast={(msg) => {
                      setCartNotification(msg || "Items added to your cart!");
                      showToast(msg || "Toast notification preview!");
                      setTimeout(() => setCartNotification(null), 3500);
                    }}
                    onNavigateToMenu={() => {
                      setIsCartDrawerOpen(false);
                      const menuPage = pages.find((p) => p.name.toLowerCase().includes("menu"));
                      if (menuPage) {
                        goToPage(menuPage.id);
                      } else {
                        setTimeout(() => {
                          const el =
                            document.getElementById("rameshwaram-menu-section") ||
                            document.getElementById("punjab-grill-menu-section") ||
                            document.getElementById("saravana-menu-section") ||
                            document.querySelector('[data-block-type="menu"]');
                          if (el) el.scrollIntoView({ behavior: "smooth" });
                        }, 100);
                      }
                    }}
                  />
                )}
              </div>
            </DeviceFrame>

            {/* Floating Reload button for Mobile & Tablet View */}
            {!previewMode && (deviceMode === "mobile" || deviceMode === "tablet") && (
              <button
                type="button"
                onClick={handleReloadPreview}
                className="absolute bottom-4 right-4 z-40 flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#1e293b]/95 hover:bg-[#334155] text-white text-[11px] font-medium backdrop-blur-md shadow-lg border border-white/10 transition-all cursor-pointer hover:scale-105 active:scale-95 select-none"
                title="Reload Preview"
              >
                <RotateCw className="w-3 h-3 text-slate-300" />
                <span>Reload</span>
              </button>
            )}
          </div>

          {/* Mobile Backdrop Overlay for Edit Options Drawer */}
          {!previewMode && isEditDrawerOpen && (
            <div
              onClick={() => setIsEditDrawerOpen(false)}
              className="fixed inset-0 bg-black/50 backdrop-blur-xs z-40 lg:hidden animate-in fade-in duration-200"
            />
          )}

          {/* Right panel - Responsive Slide-out Drawer on Mobile / Docked on Desktop */}
          {!previewMode && (
            <div
              className={`fixed inset-y-0 right-0 z-50 w-[88vw] max-w-[380px] bg-[#f0f4f9] shadow-2xl flex flex-col transition-transform duration-300 ease-in-out lg:relative lg:inset-auto lg:z-auto lg:w-[360px] lg:border-l lg:border-white/80 lg:shadow-[-8px_0_30px_rgba(15,23,42,0.05)] lg:shrink-0 lg:translate-x-0 ${isEditDrawerOpen ? "translate-x-0" : "translate-x-full lg:translate-x-0"
                } overflow-hidden`}
            >
              {/* Mobile-only drawer header with close button */}
              <div className="flex items-center justify-between px-4 py-3 border-b border-slate-200/80 bg-white/80 lg:hidden shrink-0">
                <div className="flex items-center gap-2">
                  <Menu className="w-4 h-4 text-indigo-600" />
                  <span className="text-sm font-bold text-slate-800">Site Edit Options</span>
                </div>
                <button
                  type="button"
                  onClick={() => setIsEditDrawerOpen(false)}
                  className="w-8 h-8 rounded-xl bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-600 transition-colors"
                  title="Close Edit Options"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="p-3 border-b border-slate-200/60 bg-[#f0f4f9] shrink-0">
                <div className="clay-inset flex p-1 rounded-2xl gap-1 border border-white/60">
                  {[
                    { id: "insert", label: "Insert", icon: Plus },
                    { id: "pages", label: "Pages", icon: Layers },
                    { id: "themes", label: "Themes", icon: Palette },
                  ].map(({ id, label, icon: TabIcon }) => (
                    <button
                      key={id}
                      onClick={() => setTab(id)}
                      className={`flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-semibold transition-all ${tab === id
                        ? "clay-card text-slate-900 font-bold shadow-xs scale-[1.02]"
                        : "text-slate-500 hover:text-slate-800 hover:bg-white/40"
                        }`}
                    >
                      <TabIcon className="w-3.5 h-3.5" />
                      <span>{label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {tab === "insert" && (
                <div className="flex-1 overflow-y-auto no-scrollbar p-4 space-y-4 pb-12">
                  {/* Primary Creation Tools with Clay Bubbles */}
                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      onClick={insertText}
                      className="clay-card clay-card-interactive flex flex-col items-center gap-2 p-3 rounded-2xl border border-slate-200/80 text-slate-700 hover:text-indigo-600 transition-all group"
                    >
                      <div className="clay-bubble w-9 h-9 bg-indigo-50 text-indigo-600 flex items-center justify-center group-hover:scale-110 transition-transform">
                        <TextCursorInput className="w-5 h-5" />
                      </div>
                      <span className="text-xs font-bold">Text Box</span>
                    </button>
                    <label
                      className={`clay-card clay-card-interactive flex flex-col items-center gap-2 p-3 rounded-2xl border transition-all group relative cursor-pointer ${showUploadTypePicker
                        ? "border-rose-300 text-rose-600 ring-2 ring-rose-200"
                        : "border-slate-200/80 text-slate-700 hover:text-rose-600"
                        }`}
                      title="Upload images or videos — click to choose file"
                    >
                      <input
                        type="file"
                        accept="image/*,video/*"
                        className="hidden"
                        onChange={(e) => handleDirectMediaUpload(e)}
                      />
                      <div className="clay-bubble w-9 h-9 bg-rose-50 text-rose-600 flex items-center justify-center group-hover:scale-110 transition-transform">
                        <Upload className="w-5 h-5" />
                      </div>
                      <div className="flex items-center gap-1">
                        <span className="text-xs font-bold">Uploads</span>
                        <span
                          role="button"
                          tabIndex={0}
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            setShowUploadTypePicker((v) => !v);
                          }}
                          onKeyDown={(e) => {
                            if (e.key === "Enter" || e.key === " ") {
                              e.preventDefault();
                              e.stopPropagation();
                              setShowUploadTypePicker((v) => !v);
                            }
                          }}
                          className="w-4 h-4 rounded-full hover:bg-rose-100 flex items-center justify-center text-rose-500 transition-colors cursor-pointer"
                          title="Upload options (Images / Video)"
                        >
                          <ChevronDown className={`w-3 h-3 transition-transform ${showUploadTypePicker ? "rotate-180" : ""}`} />
                        </span>
                      </div>
                    </label>

                    {/* Uploads type picker — immediately accessible right next to Uploads button */}
                    {showUploadTypePicker && (
                      <div className="col-span-2 clay-card p-3 rounded-2xl border border-rose-200/80 shadow-xs space-y-2 animate-in fade-in slide-in-from-top-1 duration-150 bg-rose-50/30">
                        <div className="flex items-center justify-between px-0.5">
                          <span className="text-[11px] font-bold text-slate-600 uppercase tracking-wider">
                            Upload to Page
                          </span>
                          <button
                            type="button"
                            onClick={() => setShowUploadTypePicker(false)}
                            className="text-slate-400 hover:text-slate-600 p-0.5 rounded cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <label className="clay-card clay-card-interactive flex flex-col items-center gap-1.5 p-2.5 rounded-xl border border-slate-200/80 text-slate-700 hover:text-rose-600 bg-white transition-all group cursor-pointer">
                            <input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={(e) => {
                                setShowUploadTypePicker(false);
                                handleDirectMediaUpload(e, "image");
                              }}
                            />
                            <Images className="w-5 h-5 text-rose-600 group-hover:scale-110 transition-transform" />
                            <span className="text-[11px] font-bold">Images</span>
                          </label>
                          <label className="clay-card clay-card-interactive flex flex-col items-center gap-1.5 p-2.5 rounded-xl border border-slate-200/80 text-slate-700 hover:text-violet-600 bg-white transition-all group cursor-pointer">
                            <input
                              type="file"
                              accept="video/*"
                              className="hidden"
                              onChange={(e) => {
                                setShowUploadTypePicker(false);
                                handleDirectMediaUpload(e, "video");
                              }}
                            />
                            <Clapperboard className="w-5 h-5 text-violet-600 group-hover:scale-110 transition-transform" />
                            <span className="text-[11px] font-bold">Video</span>
                          </label>
                        </div>
                      </div>
                    )}
                    <button
                      type="button"
                      onClick={handleUploadLogo}
                      className="clay-card clay-card-interactive flex flex-col items-center gap-2 p-3 rounded-2xl border border-slate-200/80 text-slate-700 hover:text-blue-600 transition-all group relative cursor-pointer"
                      title={logo ? "Click to change brand logo in site header" : "Upload brand logo — appears in site header"}
                    >
                      {logo && (
                        <div className="absolute top-1.5 right-1.5 flex items-center gap-1 z-10">
                          <span
                            role="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setLogoCropSrc(logo);
                            }}
                            className="w-4 h-4 rounded-full bg-blue-100 hover:bg-blue-200 text-blue-600 flex items-center justify-center transition-colors cursor-pointer shadow-2xs"
                            title="Crop your logo"
                          >
                            <Crop className="w-2.5 h-2.5" />
                          </span>
                          <span
                            role="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              const prev = logo;
                              updateLogo(null);
                              showToast("Logo removed", () => updateLogo(prev));
                            }}
                            className="w-4 h-4 rounded-full bg-rose-100 hover:bg-rose-200 text-rose-600 flex items-center justify-center transition-colors cursor-pointer shadow-2xs"
                            title="Remove logo"
                          >
                            <X className="w-2.5 h-2.5" />
                          </span>
                        </div>
                      )}
                      <div className="clay-bubble w-9 h-9 bg-blue-50 text-blue-600 flex items-center justify-center group-hover:scale-110 transition-transform overflow-hidden shrink-0">
                        {logo ? (
                          <img src={logo} alt="Brand Logo" className="w-full h-full object-contain p-0.5" />
                        ) : (
                          <Tag className="w-5 h-5" />
                        )}
                      </div>
                      <span className="text-xs font-bold text-center leading-tight truncate max-w-full">
                        {logo ? "Change Logo" : "Upload Logo"}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={insertWhatsApp}
                      className="clay-card clay-card-interactive flex flex-col items-center gap-2 p-3 rounded-2xl border border-slate-200/80 text-slate-700 hover:text-emerald-600 transition-all group cursor-pointer"
                      title="Insert WhatsApp chat integration block"
                    >
                      <div className="clay-bubble w-9 h-9 bg-emerald-50 text-emerald-600 flex items-center justify-center group-hover:scale-110 transition-transform">
                        <MessageCircle className="w-5 h-5" />
                      </div>
                      <span className="text-xs font-bold text-center leading-tight">WhatsApp</span>
                    </button>

                    <button
                      onClick={() => insertForm("feedback")}
                      className="clay-card clay-card-interactive flex flex-col items-center gap-2 p-3 rounded-2xl border border-slate-200/80 text-slate-700 hover:text-purple-600 transition-all group cursor-pointer"
                      title="Insert feedback or survey form block"
                    >
                      <div className="clay-bubble w-9 h-9 bg-purple-50 text-purple-600 flex items-center justify-center group-hover:scale-110 transition-transform">
                        <FileSignature className="w-5 h-5" />
                      </div>
                      <span className="text-xs font-bold">Forms</span>
                    </button>
                    <button
                      onClick={insertEmbed}
                      className="clay-card clay-card-interactive flex flex-col items-center gap-2 p-3 rounded-2xl border border-slate-200/80 text-slate-700 hover:text-amber-600 transition-all group"
                    >
                      <div className="clay-bubble w-9 h-9 bg-amber-50 text-amber-600 flex items-center justify-center group-hover:scale-110 transition-transform">
                        <CodeXml className="w-5 h-5" />
                      </div>
                      <span className="text-xs font-bold">Embed</span>
                    </button>
                    <button
                      onClick={insertCart}
                      className="clay-card clay-card-interactive flex flex-col items-center gap-2 p-3 rounded-2xl border border-slate-200/80 text-slate-700 hover:text-emerald-700 transition-all group cursor-pointer"
                      title="Insert Cart block on this page & activate navbar cart"
                    >
                      <div className="clay-bubble w-9 h-9 bg-emerald-50 text-emerald-700 flex items-center justify-center group-hover:scale-110 transition-transform">
                        <ShoppingBag className="w-5 h-5" />
                      </div>
                      <span className="text-xs font-bold">Cart</span>
                    </button>
                    <button
                      onClick={insertMenu}
                      className="clay-card clay-card-interactive flex flex-col items-center gap-2 p-3 rounded-2xl border border-slate-200/80 text-slate-700 hover:text-teal-700 transition-all group cursor-pointer"
                      title="Insert Menu block on this page"
                    >
                      <div className="clay-bubble w-9 h-9 bg-teal-50 text-teal-700 flex items-center justify-center group-hover:scale-110 transition-transform">
                        <UtensilsCrossed className="w-5 h-5" />
                      </div>
                      <span className="text-xs font-bold">Menu</span>
                    </button>
                    <button
                      onClick={insertMap}
                      className="clay-card clay-card-interactive flex flex-col items-center gap-2 p-3 rounded-2xl border border-slate-200/80 text-slate-700 hover:text-sky-600 transition-all group cursor-pointer"
                      title="Insert a Google Map block on this page"
                    >
                      <div className="w-9 h-9 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center shadow-xs group-hover:scale-110 transition-transform">
                        <MapPin className="w-4 h-4" />
                      </div>
                      <span className="text-xs font-bold">Map</span>
                    </button>

                  </div>



                  {/* Stickers & DuoTone Icons Pack Section */}
                  <div className="clay-card p-3.5 rounded-2xl border border-teal-200/70 shadow-xs space-y-2.5 relative z-0 mt-1">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5 text-teal-600" />
                        <span className="text-xs font-bold text-slate-800">Stickers &amp; DuoTone Icons</span>
                      </div>
                      <span className="clay-pill text-[10px] font-bold text-teal-700 bg-teal-100/70 px-2 py-0.5 rounded-full">
                        {STICKERS_AND_ICONS_DATA.length} Items
                      </span>
                    </div>

                    {/* Category Pills */}
                    <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none text-[10px]">
                      {STICKER_ICON_CATEGORIES.map((cat) => (
                        <button
                          key={cat.id}
                          type="button"
                          onClick={() => setSelectedStickerCat(cat.id)}
                          className={`clay-pill px-2.5 py-1 rounded-full font-semibold whitespace-nowrap transition-all focus:outline-none ${selectedStickerCat === cat.id
                            ? "!bg-black !text-white shadow-xs font-bold"
                            : "bg-white text-slate-600 hover:bg-slate-100 border border-slate-200/80"
                            }`}
                          style={selectedStickerCat === cat.id ? { backgroundColor: "#000000", color: "#ffffff" } : undefined}
                        >
                          {cat.name}
                        </button>
                      ))}
                    </div>

                    {/* Quick Pick 4-Item Grid */}
                    <div className="grid grid-cols-4 gap-1.5">
                      {STICKERS_AND_ICONS_DATA
                        .filter((item) => (selectedStickerCat === "all" ? true : item.category === selectedStickerCat))
                        .slice(0, 4)
                        .map((item) => (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => insertSticker(item)}
                            className="clay-card-interactive flex flex-col items-center justify-center p-2 rounded-xl bg-white border border-slate-200/80 hover:border-teal-500 transition-all group aspect-square"
                            title={`Insert ${item.name}`}
                          >
                            <div className="w-8 h-8 flex items-center justify-center group-hover:scale-110 transition-transform">
                              {renderStickerOrIcon(item, {
                                fill: item.fill,
                                accent: item.accent,
                                stroke: item.stroke,
                                companyName: "BRAND",
                                slogan: "EST. 2026",
                              })}
                            </div>
                            <span className="text-[9px] font-semibold text-slate-700 truncate w-full text-center mt-1">
                              {item.name.replace(/^(Peeled\s*|Badge\s*|Icon\s*)/i, "")}
                            </span>
                          </button>
                        ))}
                    </div>

                    {/* Open Full Collection Library Modal Button */}
                    <button
                      type="button"
                      onClick={() => setIconsModalOpen(true)}
                      className="clay-btn w-full py-2 px-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold flex items-center justify-center gap-1.5 shadow-sm active:scale-95 transition-transform group"
                    >
                      <span>Browse All Stickers &amp; Icons</span>
                      <ArrowRight className="w-3.5 h-3.5 text-teal-400 group-hover:translate-x-0.5 transition-transform" />
                    </button>

                    {/* Clear Stickers from Canvas Button if stickers present */}
                    {blocks.some((b) => (b.type === "sticker" || b.type === "icon") && b.subType !== "logo-sticker") && (
                      <button
                        type="button"
                        onClick={() => {
                          clearThemeStickers();
                          showToast("All stickers cleared from page");
                        }}
                        className="w-full py-1.5 px-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-[11px] font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Remove Stickers from Page</span>
                      </button>
                    )}
                  </div>

                  {/* Restaurant Section */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      <span>Restaurant Widgets</span>
                      <span className="clay-pill text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full font-mono">4 items</span>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        onClick={insertMenu}
                        className="clay-card clay-card-interactive flex items-center gap-2.5 p-2.5 rounded-xl border border-slate-200/80 hover:border-orange-400 text-slate-700 hover:text-orange-600 transition-all group text-left"
                      >
                        <div className="clay-bubble w-7 h-7 bg-orange-50 text-orange-600 flex items-center justify-center shrink-0">
                          <UtensilsCrossed className="w-3.5 h-3.5" />
                        </div>
                        <span className="text-xs font-medium">Menu</span>
                      </button>
                      <button
                        onClick={insertHours}
                        className="clay-card clay-card-interactive flex items-center gap-2.5 p-2.5 rounded-xl border border-slate-200/80 hover:border-blue-400 text-slate-700 hover:text-blue-600 transition-all group text-left"
                      >
                        <div className="clay-bubble w-7 h-7 bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                          <Clock className="w-3.5 h-3.5" />
                        </div>
                        <span className="text-xs font-medium">Hours</span>
                      </button>
                      <button
                        onClick={insertReservation}
                        className="clay-card clay-card-interactive flex items-center gap-2.5 p-2.5 rounded-xl border border-slate-200/80 hover:border-emerald-400 text-slate-700 hover:text-emerald-600 transition-all group text-left"
                      >
                        <div className="clay-bubble w-7 h-7 bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                          <CalendarCheck className="w-3.5 h-3.5" />
                        </div>
                        <span className="text-xs font-medium">Book Table</span>
                      </button>
                      <button
                        onClick={insertGallery}
                        className="clay-card clay-card-interactive flex items-center gap-2.5 p-2.5 rounded-xl border border-slate-200/80 hover:border-purple-400 text-slate-700 hover:text-purple-600 transition-all group text-left"
                      >
                        <div className="clay-bubble w-7 h-7 bg-purple-50 text-purple-600 flex items-center justify-center shrink-0">
                          <Images className="w-3.5 h-3.5" />
                        </div>
                        <span className="text-xs font-medium">Gallery</span>
                      </button>
                    </div>
                  </div>

                  {/* More Blocks list */}
                  <div className="space-y-1.5 pt-1 border-t border-slate-200/60">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">
                      Components &amp; Media
                    </div>
                    <div className="space-y-1">
                      {[
                        { onClick: () => insertForm("contact"), Icon: ClipboardList, label: "Form Filling (Contact & Leads)" },
                        { onClick: insertCollapsible, Icon: ChevronsUpDown, label: "Collapsible Group" },
                        { onClick: insertToc, Icon: List, label: "Table of Contents" },
                        { onClick: insertCarousel, Icon: GalleryHorizontal, label: "Image Carousel" },
                        { onClick: insertButton, Icon: RectangleHorizontal, label: "Button Component" },
                        { onClick: insertDivider, Icon: Minus, label: "Divider Line" },
                        { onClick: insertSpacer, Icon: Space, label: "Spacer" },
                        { onClick: insertSocial, Icon: Share2, label: "Social Links" },
                        { onClick: insertPlaceholder, Icon: SquareDashedBottom, label: "Placeholder Box" },
                        { onClick: insertYoutube, Icon: Youtube, label: "YouTube Embed" },
                        { onClick: insertCalendar, Icon: Calendar, label: "Calendar Event" },
                      ].map(({ onClick, Icon, label }) => (
                        <button
                          key={label}
                          onClick={onClick}
                          className="clay-card-interactive w-full flex items-center justify-between px-3 py-2 rounded-xl bg-white/70 hover:bg-white text-slate-700 text-left transition-all border border-slate-200/50 group"
                        >
                          <div className="flex items-center gap-2.5">
                            <Icon className="w-4 h-4 text-slate-400 group-hover:text-slate-900 transition-colors" />
                            <span className="text-xs font-medium text-slate-700 group-hover:text-slate-900">{label}</span>
                          </div>
                          <Plus className="w-3.5 h-3.5 text-slate-300 group-hover:text-slate-700 opacity-0 group-hover:opacity-100 transition-all" />
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Layout Blocks */}
                  <div className="pt-2 border-t border-slate-200/60">
                    <button
                      onClick={() => setBlocksOpen((o) => !o)}
                      className="w-full flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2.5 hover:text-slate-700 transition-colors"
                    >
                      <span>Layout Blocks</span>
                      <ChevronUp className={`w-3.5 h-3.5 transition-transform ${blocksOpen ? "" : "rotate-180"}`} />
                    </button>

                    {blocksOpen && (
                      <div className="grid grid-cols-2 gap-2.5 animate-in fade-in duration-150">
                        {BLOCK_VARIANTS.map((variant) => (
                          <div
                            key={variant}
                            onClick={() => insertLayout(variant)}
                            className="clay-card clay-card-interactive aspect-[4/3] border border-slate-200/90 rounded-2xl hover:border-slate-800 cursor-pointer transition-all overflow-hidden bg-white group p-1"
                          >
                            <BlockThumb variant={variant} />
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {tab === "pages" && (
                <div className="flex-1 p-4 overflow-y-auto no-scrollbar space-y-4">
                  <div>
                    <span className="text-xs font-extrabold tracking-wider text-slate-800 uppercase">Site Pages</span>
                    <p className="text-[11px] text-slate-400">Manage structure &amp; navigation</p>
                  </div>

                  <div className="clay-inset flex p-1 rounded-2xl gap-1 border border-white/60">
                    <button
                      type="button"
                      onClick={() => setSiteModeChoice("single")}
                      className={`flex-1 py-1.5 px-2 text-xs font-semibold rounded-xl whitespace-nowrap transition-all ${siteMode === "single"
                        ? "clay-card text-slate-900 shadow-xs font-bold scale-[1.02]"
                        : "text-slate-500 hover:text-slate-900"
                        }`}
                    >
                      Single page website
                    </button>
                    <button
                      type="button"
                      onClick={() => setSiteModeChoice("multi")}
                      className={`flex-1 py-1.5 px-2 text-xs font-semibold rounded-xl whitespace-nowrap transition-all ${siteMode !== "single"
                        ? "clay-card text-slate-900 shadow-xs font-bold scale-[1.02]"
                        : "text-slate-500 hover:text-slate-900"
                        }`}
                    >
                      Multiple page website
                    </button>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-[11px] text-slate-400">
                      {siteMode === "single"
                        ? `${pages.length} section${pages.length === 1 ? "" : "s"} · locked`
                        : `${pages.length} page${pages.length === 1 ? "" : "s"}`}
                    </span>
                    <button
                      onClick={addPage}
                      disabled={siteMode === "single"}
                      title={siteMode === "single" ? "This site is locked to a single page" : "Add page"}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-xs transition-transform active:scale-95 ${siteMode === "single"
                        ? "bg-slate-100 text-slate-400 cursor-not-allowed"
                        : "clay-btn-primary"
                        }`}
                    >
                      <Plus className="w-3.5 h-3.5" /> Add page
                    </button>
                  </div>
                  <div className="space-y-2">
                    {pages.map((p) => {
                      const isCurrent = p.id === currentPageId;
                      return (
                        <div
                          key={p.id}
                          onClick={() => goToPage(p.id)}
                          className={`clay-card-interactive flex items-center justify-between p-3 rounded-2xl cursor-pointer transition-all ${isCurrent
                            ? "clay-card-tinted border-blue-400/80 shadow-xs ring-2 ring-blue-500/20"
                            : "bg-white border-slate-200/80 text-slate-700 hover:border-slate-300"
                            }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <div className={`clay-bubble w-7 h-7 flex items-center justify-center shrink-0 ${isCurrent ? "bg-blue-600 text-white" : "bg-slate-100 text-slate-500"}`}>
                              <Layers className="w-3.5 h-3.5" />
                            </div>
                            <div className="min-w-0">
                              <span className="text-xs font-bold truncate block">{p.name}</span>
                              {isCurrent && (
                                <span className="text-[9px] font-semibold text-blue-600">Active Page</span>
                              )}
                            </div>
                          </div>
                          <div className="flex items-center gap-1">
                            <button
                              onClick={(e) => { e.stopPropagation(); renamePage(p.id); }}
                              className="clay-btn w-7 h-7 rounded-xl flex items-center justify-center text-slate-500 hover:text-slate-800 transition-colors"
                              title="Rename page"
                            >
                              <Pencil className="w-3 h-3" />
                            </button>
                            {pages.length > 1 && siteMode !== "single" && (
                              <button
                                onClick={(e) => { e.stopPropagation(); removePage(p.id); }}
                                className="clay-btn w-7 h-7 rounded-xl flex items-center justify-center text-slate-400 hover:text-rose-600 transition-colors"
                                title="Delete page"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  <div className="clay-card p-3 rounded-2xl text-[11px] text-slate-500 border border-slate-200/60 bg-white/60 flex items-center gap-2">
                    <span className="text-sm">💡</span>
                    <span>
                      {siteMode === "single"
                        ? "Click any page above to jump straight to that section and edit it — visitors scroll to it instead of leaving the page."
                        : "Click any page above to switch views and customize individual layout content."}
                    </span>
                  </div>
                </div>
              )}

              {tab === "themes" && (
                <div className="flex-1 p-4 overflow-y-auto no-scrollbar space-y-4">
                  <div className="clay-inset flex p-1 rounded-2xl gap-1 border border-white/60 overflow-x-auto">
                    {[
                      { id: "all", label: "All" },
                      { id: "festivals", label: "Festivals 🎉" },
                      { id: "header", label: "Header" },
                      { id: "hero", label: "Hero" },
                      { id: "typography", label: "Fonts" },
                    ].map((st) => (
                      <button
                        key={st.id}
                        type="button"
                        onClick={() => setThemesSubTab(st.id)}
                        className={`flex-1 py-1.5 px-2 text-xs font-semibold rounded-xl whitespace-nowrap transition-all ${themesSubTab === st.id
                          ? "clay-card text-slate-900 shadow-xs font-bold scale-[1.02]"
                          : "text-slate-500 hover:text-slate-900"
                          }`}
                      >
                        {st.label}
                      </button>
                    ))}
                  </div>

                  {/* Active Theme Summary Card */}
                  <div className="clay-card p-4 rounded-2xl border border-slate-200/80 shadow-xs">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Current Theme Overview</span>
                      <span className="clay-pill flex items-center gap-1 text-[11px] font-semibold text-slate-900 bg-white border border-slate-200/80 px-2 py-0.5 rounded-full shadow-2xs">
                        <Sparkles className="w-3 h-3 text-amber-500" /> Live
                      </span>
                    </div>
                    <div className="space-y-2 pt-1 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="text-slate-500">Header Theme:</span>
                        <span className="font-semibold text-slate-800 capitalize">
                          {HEADER_THEMES.find((t) => t.id === headerData.theme)?.name || headerData.theme}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-slate-500">Hero Theme:</span>
                        <span className="font-semibold text-slate-800 capitalize">
                          {HERO_THEMES.find((t) => t.id === heroData.theme)?.name || heroData.theme}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-slate-500">Font Typography:</span>
                        <span className="font-semibold text-slate-800" style={{ fontFamily: activeFontObj.family }}>
                          {activeFontObj.name} ({themeTitleSize}px)
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* ── POPULAR FESTIVAL THEMES (INDIA & WORLD) ── */}
                  {(themesSubTab === "all" || themesSubTab === "festivals") && (
                    <div className="clay-card-tinted p-4 rounded-2xl border border-amber-200/80 shadow-xs space-y-3.5">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className="clay-bubble w-7 h-7 bg-amber-500 text-white flex items-center justify-center shadow-xs">
                            <Sparkles className="w-4 h-4" />
                          </div>
                          <div>
                            <div className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                              Popular Festival Themes
                            </div>
                            <div className="text-[10px] text-slate-500 font-medium">
                              1-click themes for India &amp; World popular festivals
                            </div>
                          </div>
                        </div>
                        <span className="clay-pill text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-amber-200/70 text-amber-900">
                          {FESTIVAL_THEMES.length} Themes
                        </span>
                      </div>

                      {/* Region Filter Buttons */}
                      <div className="clay-inset flex items-center gap-1 p-1 rounded-xl border border-slate-200/80 shadow-2xs">
                        {[
                          { id: "all", label: "All (12)" },
                          { id: "india", label: "🇮🇳 India (6)" },
                          { id: "world", label: "🌍 World (6)" },
                        ].map((rf) => (
                          <button
                            key={rf.id}
                            type="button"
                            onClick={() => setFestivalFilter(rf.id)}
                            className={`flex-1 py-1 text-[11px] font-semibold rounded-lg transition-all ${festivalFilter === rf.id
                              ? "clay-card text-white bg-slate-900 shadow-2xs font-bold"
                              : "text-slate-500 hover:text-slate-900 hover:bg-slate-100"
                              }`}
                          >
                            {rf.label}
                          </button>
                        ))}
                      </div>

                      {/* Festival Cards */}
                      <div className="space-y-2.5 max-h-[460px] overflow-y-auto pr-1">
                        {FESTIVAL_THEMES.filter((f) => festivalFilter === "all" || f.region === festivalFilter).map((fest) => {
                          return (
                            <div
                              key={fest.id}
                              className="clay-card clay-card-interactive p-3 rounded-2xl border border-slate-200/90 bg-white hover:border-amber-400 transition-all space-y-2 group"
                            >
                              <div className="flex items-start justify-between gap-2">
                                <div className="flex items-center gap-2">
                                  <span className="text-2xl select-none" role="img" aria-label={fest.name}>
                                    {fest.emoji}
                                  </span>
                                  <div>
                                    <div className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                                      <span>{fest.name}</span>
                                      <span className="text-[10px] text-slate-400 font-normal">({fest.flag})</span>
                                    </div>
                                    <div className="text-[10px] text-slate-500 line-clamp-1">
                                      {fest.tagline}
                                    </div>
                                  </div>
                                </div>
                                <span className="clay-pill text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 shrink-0">
                                  {fest.region === "india" ? "India" : "World"}
                                </span>
                              </div>

                              <div className="flex items-center justify-between gap-2 pt-1 border-t border-slate-100">
                                <div className="flex items-center gap-1.5">
                                  <span
                                    className="clay-bubble w-4 h-4 rounded-full border border-slate-300 shadow-2xs"
                                    style={{ backgroundColor: fest.colors.primary }}
                                    title="Primary Color"
                                  />
                                  <span
                                    className="clay-bubble w-4 h-4 rounded-full border border-slate-300 shadow-2xs"
                                    style={{ backgroundColor: fest.colors.secondary }}
                                    title="Secondary Color"
                                  />
                                  <span
                                    className="clay-bubble w-4 h-4 rounded-full border border-slate-300 shadow-2xs"
                                    style={{ backgroundColor: fest.colors.accent }}
                                    title="Accent Color"
                                  />
                                  <span
                                    className="clay-bubble w-4 h-4 rounded-full border border-slate-300 shadow-2xs"
                                    style={{ backgroundColor: fest.colors.bg }}
                                    title="Canvas Bg"
                                  />
                                </div>
                                <div className="flex items-center gap-1.5">
                                  {fest.id === "eid" ? (
                                    <div className="flex items-center gap-1">
                                      <button
                                        type="button"
                                        onClick={() =>
                                          insertSticker({
                                            id: `sticker-eid-moon-${Date.now()}`,
                                            name: "Eid Crescent Moon & Lantern",
                                            subType: "sticker-eid-moon",
                                            category: "festivals",
                                            size: "lg",
                                          }, {
                                            size: "lg",
                                            lockMode: "page",
                                          })
                                        }
                                        className="clay-pill px-2 py-1 rounded-xl text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-300 text-[10px] font-bold transition-all shadow-2xs flex items-center gap-1 cursor-pointer"
                                        title="Add Eid Crescent Moon sticker to page"
                                      >
                                        <span>🌙 Moon</span>
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() =>
                                          insertSticker({
                                            id: `sticker-eid-mosque-${Date.now()}`,
                                            name: "Eid Grand Mosque & Minarets",
                                            subType: "sticker-eid-mosque",
                                            category: "festivals",
                                            size: "lg",
                                          }, {
                                            size: "lg",
                                            lockMode: "page",
                                          })
                                        }
                                        className="clay-pill px-2 py-1 rounded-xl text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-300 text-[10px] font-bold transition-all shadow-2xs flex items-center gap-1 cursor-pointer"
                                        title="Add Eid Grand Mosque sticker to page"
                                      >
                                        <span>🕌 Mosque</span>
                                      </button>
                                    </div>
                                  ) : (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        insertSticker({
                                          id: `fest-sticker-${fest.id}`,
                                          name: `${fest.name} Sticker`,
                                          subType: "image-sticker",
                                          category: "festivals",
                                          src: `/stickers/sticker-${fest.id}.png`,
                                        })
                                      }
                                      className="clay-pill px-2.5 py-1 rounded-xl text-teal-700 bg-teal-50 hover:bg-teal-100 border border-teal-200 text-[10px] font-bold transition-all shadow-2xs flex items-center gap-1 cursor-pointer"
                                      title={`Add ${fest.name} sticker to page`}
                                    >
                                      <span>🏷️ Add Sticker</span>
                                    </button>
                                  )}
                                  <button
                                    type="button"
                                    onClick={() => handleApplyFestivalTheme(fest)}
                                    className="clay-btn-primary px-3 py-1 rounded-xl text-white text-[11px] font-bold transition-all shadow-xs flex items-center gap-1 active:scale-95 cursor-pointer"
                                  >
                                    <Sparkles className="w-3 h-3 text-amber-400" />
                                    <span>Apply to Site</span>
                                  </button>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Site Canvas Background Colour Control */}
                  <div className="bg-slate-50 border border-slate-200/90 rounded-2xl p-4 shadow-xs space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        <Palette className="w-4 h-4 text-slate-800" />
                        <span className="text-xs font-bold uppercase tracking-wider text-slate-800">
                          Site Canvas Background
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          const nextBg = getRandomSiteBgColor();
                          updateSiteBgColor(nextBg);
                          showToast(`Random background applied: ${nextBg}`);
                        }}
                        className="px-2.5 py-1 rounded-lg bg-white hover:bg-slate-100 text-slate-800 border border-slate-200 text-[11px] font-bold shadow-2xs flex items-center gap-1 transition-all active:scale-95"
                        title="Shuffle a new random background color"
                      >
                        <span>🎲 Shuffle</span>
                      </button>
                    </div>
                    <div className="flex items-center gap-2">
                      <label className="flex items-center gap-2 text-xs text-slate-600 cursor-pointer bg-white border border-slate-200 px-3 py-1.5 rounded-lg flex-1">
                        <input
                          type="color"
                          value={siteBgColor && siteBgColor.startsWith("#") ? siteBgColor.slice(0, 7) : "#ffffff"}
                          onInput={(e) => updateSiteBgColor(e.target.value)}
                          onChange={(e) => updateSiteBgColor(e.target.value)}
                          className="w-5 h-5 rounded cursor-pointer border-0 p-0"
                        />
                        <span className="font-mono text-xs uppercase font-semibold text-slate-800 truncate max-w-[130px]" title={siteBgColor}>
                          {siteBgColor?.startsWith("linear-gradient") ? "🌈 Gradient" : siteBgColor}
                        </span>
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          updateSiteBgColor("#ffffff");
                          showToast("Canvas background set to White");
                        }}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-all flex items-center gap-1.5 ${siteBgColor?.toLowerCase() === "#ffffff" || siteBgColor?.toLowerCase() === "white"
                          ? "bg-white text-blue-600 border-blue-500 ring-2 ring-blue-500/20 shadow-xs"
                          : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
                          }`}
                        title="Set canvas background to white"
                      >
                        <span className="w-3.5 h-3.5 rounded-full bg-white border border-slate-400 shadow-2xs inline-block shrink-0" />
                        <span>White</span>
                      </button>
                    </div>
                    {/* Preset quick colors */}
                    <div className="flex items-center gap-1.5 flex-wrap pt-1">
                      {RANDOM_SITE_BG_COLORS.slice(0, 12).map((c) => (
                        <button
                          key={c}
                          type="button"
                          onClick={() => {
                            updateSiteBgColor(c);
                            showToast(`Canvas background set to ${c === "#ffffff" ? "White" : c}`);
                          }}
                          style={{ backgroundColor: c }}
                          className={`w-6 h-6 rounded-full border transition-all ${c === "#ffffff" ? "border-slate-400 shadow-xs" : "border-slate-300/60"
                            } ${siteBgColor.toLowerCase() === c.toLowerCase() ? "ring-2 ring-blue-500 scale-110 border-blue-500" : "hover:scale-105"
                            }`}
                          title={c === "#ffffff" ? "White (#ffffff)" : c}
                        />
                      ))}
                    </div>
                  </div>

                  {/* ── SECTION 1: HEADER THEMES & LAYOUTS ── */}
                  {(themesSubTab === "all" || themesSubTab === "header") && (
                    <div className="border-t border-slate-100 pt-4 space-y-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1.5">
                          <Sparkles className="w-4 h-4 text-slate-800" />
                          <span className="text-xs font-bold tracking-wider text-slate-800 uppercase">
                            Header Themes
                          </span>
                        </div>
                        <span className="text-[11px] text-slate-400 font-medium">
                          {HEADER_THEMES.length} styles
                        </span>
                      </div>

                      {/* Header Section Visibility Toggle */}
                      <div className="p-3 bg-slate-50 border border-slate-200/80 rounded-xl flex items-center justify-between">
                        <div>
                          <div className="text-xs font-semibold text-slate-900">Header Visibility</div>
                          <div className="text-[11px] text-slate-500">Show or delete header navigation on this page</div>
                        </div>
                        <input
                          type="checkbox"
                          checked={showSiteHeader}
                          onChange={(e) => {
                            updateShowSiteHeader(e.target.checked);
                            showToast(e.target.checked ? "Header displayed" : "Header hidden");
                          }}
                          className="w-4 h-4 accent-slate-900 rounded cursor-pointer"
                        />
                      </div>

                      {/* Header Text Colour Control */}
                      <div className="p-3 bg-slate-50 border border-slate-200/80 rounded-xl space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-semibold text-slate-900">Header Text Colour</span>
                          {headerData.textColor && (
                            <button
                              type="button"
                              onClick={() => {
                                updateHeaderData({ textColor: "" });
                                showToast("Header text colour reset to theme default");
                              }}
                              className="text-[10px] text-slate-500 hover:text-slate-800 font-medium"
                            >
                              Reset
                            </button>
                          )}
                        </div>
                        <div className="flex items-center gap-2">
                          <label className="flex items-center gap-2 text-xs text-slate-600 cursor-pointer bg-white border border-slate-200 px-3 py-1.5 rounded-lg flex-1">
                            <input
                              type="color"
                              value={headerData.textColor || "#1f2937"}
                              onInput={(e) => updateHeaderData({ textColor: e.target.value })}
                              onChange={(e) => updateHeaderData({ textColor: e.target.value })}
                              className="w-5 h-5 rounded cursor-pointer border-0 p-0"
                            />
                            <span className="font-mono text-xs uppercase">
                              {headerData.textColor || "Theme Default"}
                            </span>
                          </label>
                        </div>
                      </div>

                      {/* Header Theme Presets Grid */}
                      <div className="grid grid-cols-1 gap-2">
                        {HEADER_THEMES.map((th) => {
                          const isSelected = headerData.theme === th.id;
                          return (
                            <button
                              key={th.id}
                              type="button"
                              onClick={() => {
                                clearThemeStickers();
                                updateHeaderData({ theme: th.id });
                                showToast(`Header theme "${th.name}" applied`);
                              }}
                              className={`p-2.5 rounded-xl border text-left flex items-center gap-2.5 transition-all shadow-2xs ${isSelected
                                ? "border-slate-900 bg-slate-50/80 ring-2 ring-slate-900/10 font-medium"
                                : "border-slate-200 hover:border-slate-300 hover:bg-slate-50"
                                }`}
                            >
                              <span
                                className="w-5 h-5 rounded-full border border-slate-300 shrink-0 shadow-2xs"
                                style={{ background: th.previewBg }}
                              />
                              <div className="min-w-0 flex-1">
                                <div className="text-xs font-semibold text-slate-900 truncate">{th.name}</div>
                                <div className="text-[10px] text-slate-400 truncate">{th.desc}</div>
                              </div>
                              {isSelected && <Check className="w-3.5 h-3.5 text-slate-900 shrink-0" />}
                            </button>
                          );
                        })}
                      </div>

                      {/* Custom Header Colors if Custom */}
                      {headerData.theme === "custom" && (
                        <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-2.5">
                          <div className="text-[11px] font-bold text-slate-700">Custom Header Colors</div>
                          <div className="grid grid-cols-2 gap-2">
                            <div>
                              <label className="text-[10px] text-slate-500 block mb-1">Background</label>
                              <div className="flex items-center gap-1.5">
                                <input
                                  type="color"
                                  value={headerData.customBgColor}
                                  onInput={(e) => updateHeaderData({ customBgColor: e.target.value })}
                                  onChange={(e) => updateHeaderData({ customBgColor: e.target.value })}
                                  className="w-6 h-6 rounded cursor-pointer border-0 p-0"
                                />
                                <input
                                  type="text"
                                  value={headerData.customBgColor}
                                  onChange={(e) => updateHeaderData({ customBgColor: e.target.value })}
                                  className="w-full text-xs font-mono px-1.5 py-1 border rounded"
                                />
                              </div>
                            </div>
                            <div>
                              <label className="text-[10px] text-slate-500 block mb-1">Text Color</label>
                              <div className="flex items-center gap-1.5">
                                <input
                                  type="color"
                                  value={headerData.customTextColor || "#1e293b"}
                                  onInput={(e) => updateHeaderData({ customTextColor: e.target.value, textColor: e.target.value })}
                                  onChange={(e) => updateHeaderData({ customTextColor: e.target.value, textColor: e.target.value })}
                                  className="w-6 h-6 rounded cursor-pointer border-0 p-0"
                                />
                                <input
                                  type="text"
                                  value={headerData.customTextColor || "#1e293b"}
                                  onChange={(e) => updateHeaderData({ customTextColor: e.target.value, textColor: e.target.value })}
                                  className="w-full text-xs font-mono px-1.5 py-1 border rounded"
                                />
                              </div>
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Header Layout */}
                      <div>
                        <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                          Header Layout
                        </label>
                        <div className="grid grid-cols-2 gap-1.5">
                          {HEADER_LAYOUTS.map((lay) => {
                            const isSelected = headerData.layout === lay.id;
                            return (
                              <button
                                key={lay.id}
                                type="button"
                                onClick={() => {
                                  updateHeaderData({ layout: lay.id });
                                  showToast(`Header layout: ${lay.label}`);
                                }}
                                className={`py-1.5 px-2 rounded-lg text-xs font-medium border transition-all ${isSelected
                                  ? "bg-slate-900 text-white border-slate-900 shadow-xs"
                                  : "border-slate-200 text-slate-700 hover:bg-slate-50"
                                  }`}
                              >
                                {lay.label}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Header CTA & Tagline Toggles */}
                      <div className="space-y-2 pt-1 border-t border-slate-100">
                        <div className="flex items-center justify-between">
                          <span className="text-xs text-slate-700 font-medium">Header CTA Button</span>
                          <input
                            type="checkbox"
                            checked={headerData.showCta}
                            onChange={(e) => updateHeaderData({ showCta: e.target.checked })}
                            className="w-4 h-4 accent-slate-900 rounded cursor-pointer"
                          />
                        </div>
                        {headerData.showCta && (
                          <div className="space-y-2 pt-1 pl-2 border-l-2 border-slate-300">
                            <input
                              type="text"
                              value={headerData.ctaText}
                              onChange={(e) => updateHeaderData({ ctaText: e.target.value })}
                              placeholder="Button label"
                              className="w-full text-xs border border-slate-200 rounded-lg px-2 py-1.5 outline-none focus:border-slate-400"
                            />
                            <div>
                              <label className="text-[11px] text-slate-500 block mb-1">Links to</label>
                              <select
                                value={headerData.ctaPageId || ""}
                                onChange={(e) => updateHeaderData({ ctaPageId: e.target.value || null })}
                                className="w-full text-xs border border-slate-200 rounded-lg px-2 py-1.5 outline-none focus:border-slate-400 bg-white"
                              >
                                <option value="">Auto-detect (Contact page, if any)</option>
                                {pages.map((p) => (
                                  <option key={p.id} value={p.id}>
                                    {p.name}
                                  </option>
                                ))}
                              </select>
                            </div>
                            <div className="grid grid-cols-4 gap-1">
                              {["solid", "outline", "pill", "gradient"].map((st) => (
                                <button
                                  key={st}
                                  type="button"
                                  onClick={() => updateHeaderData({ ctaStyle: st })}
                                  className={`py-1 text-[11px] capitalize rounded border ${headerData.ctaStyle === st
                                    ? "bg-slate-900 border-slate-900 text-white font-bold"
                                    : "border-slate-200 text-slate-600 hover:bg-slate-50"
                                    }`}
                                >
                                  {st}
                                </button>
                              ))}
                            </div>
                          </div>
                        )}

                        <div className="flex items-center justify-between pt-1">
                          <span className="text-xs text-slate-700 font-medium">Brand Tagline</span>
                          <input
                            type="checkbox"
                            checked={headerData.showTagline}
                            onChange={(e) => updateHeaderData({ showTagline: e.target.checked })}
                            className="w-4 h-4 accent-slate-900 rounded cursor-pointer"
                          />
                        </div>
                        {headerData.showTagline && (
                          <input
                            type="text"
                            value={headerData.tagline}
                            onChange={(e) => updateHeaderData({ tagline: e.target.value })}
                            placeholder="Brand tagline"
                            className="w-full text-xs border border-slate-200 rounded-lg px-2 py-1.5 outline-none focus:border-slate-400"
                          />
                        )}
                      </div>
                    </div>
                  )}

                  {/* ── SECTION 2: HERO SECTION THEMES & PRESETS ── */}
                  {(themesSubTab === "all" || themesSubTab === "hero") && (
                    <div className="border-t border-slate-100 pt-4 space-y-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1.5">
                          <Sparkles className="w-4 h-4 text-slate-800" />
                          <span className="text-xs font-bold tracking-wider text-slate-800 uppercase">
                            Hero Banner Themes
                          </span>
                        </div>
                        <span className="text-[11px] text-slate-400 font-medium">
                          {HERO_THEMES.length} presets
                        </span>
                      </div>

                      {/* Hero Section Visibility Toggle */}
                      <div className="p-3 bg-slate-50 border border-slate-200/80 rounded-xl flex items-center justify-between">
                        <div>
                          <div className="text-xs font-semibold text-slate-900">Hero Section Visibility</div>
                          <div className="text-[11px] text-slate-500">Show or delete hero banner on this page</div>
                        </div>
                        <input
                          type="checkbox"
                          checked={showHero}
                          onChange={(e) => {
                            updateShowHero(e.target.checked);
                            showToast(e.target.checked ? "Hero section displayed" : "Hero section hidden");
                          }}
                          className="w-4 h-4 accent-slate-900 rounded cursor-pointer"
                        />
                      </div>

                      {/* Hero Text Colour Control */}
                      <div className="p-3 bg-slate-50 border border-slate-200/80 rounded-xl space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-semibold text-slate-900">Hero Text Colour</span>
                          {heroData.textColor && (
                            <button
                              type="button"
                              onClick={() => {
                                updateHeroData({ textColor: "" });
                                showToast("Hero text colour reset to theme default");
                              }}
                              className="text-[10px] text-slate-500 hover:text-slate-800 font-medium"
                            >
                              Reset
                            </button>
                          )}
                        </div>
                        <div className="flex items-center gap-2">
                          <label className="flex items-center gap-2 text-xs text-slate-600 cursor-pointer bg-white border border-slate-200 px-3 py-1.5 rounded-lg flex-1">
                            <input
                              type="color"
                              value={heroData.textColor || themeTextColor || "#000000"}
                              onInput={(e) => updateHeroData({ textColor: e.target.value })}
                              onChange={(e) => updateHeroData({ textColor: e.target.value })}
                              className="w-5 h-5 rounded cursor-pointer border-0 p-0"
                            />
                            <span className="font-mono text-xs uppercase">
                              {heroData.textColor || themeTextColor || "Theme Default"}
                            </span>
                          </label>
                        </div>
                      </div>

                      {/* Hero Theme Presets Grid */}
                      <div className="grid grid-cols-1 gap-2">
                        {HERO_THEMES.map((th) => {
                          const isSelected = heroData.theme === th.id;
                          return (
                            <button
                              key={th.id}
                              type="button"
                              onClick={() => {
                                clearThemeStickers();
                                updateHeroData({ theme: th.id });
                                showToast(`Hero theme "${th.name}" applied`);
                              }}
                              className={`p-2.5 rounded-xl border text-left flex items-center gap-2.5 transition-all shadow-2xs ${isSelected
                                ? "border-slate-900 bg-slate-50/80 ring-2 ring-slate-900/10 font-medium"
                                : "border-slate-200 hover:border-slate-300 hover:bg-slate-50"
                                }`}
                            >
                              <span
                                className="w-5 h-5 rounded-full border border-slate-300 shrink-0 shadow-2xs"
                                style={{ background: th.previewBg }}
                              />
                              <div className="min-w-0 flex-1">
                                <div className="text-xs font-semibold text-slate-900 truncate">{th.name}</div>
                                <div className="text-[10px] text-slate-400 truncate">{th.desc}</div>
                              </div>
                              {isSelected && <Check className="w-3.5 h-3.5 text-slate-900 shrink-0" />}
                            </button>
                          );
                        })}
                      </div>

                      {/* Hero Layout */}
                      <div>
                        <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                          Hero Layout
                        </label>
                        <div className="grid grid-cols-2 gap-1.5">
                          {HERO_LAYOUTS.map((lay) => {
                            const isSelected = heroData.layout === lay.id;
                            return (
                              <button
                                key={lay.id}
                                type="button"
                                onClick={() => {
                                  updateHeroData({ layout: lay.id });
                                  showToast(`Hero layout: ${lay.label}`);
                                }}
                                className={`py-1.5 px-2 rounded-lg text-xs font-medium border transition-all ${isSelected
                                  ? "bg-slate-900 text-white border-slate-900 shadow-xs"
                                  : "border-slate-200 text-slate-700 hover:bg-slate-50"
                                  }`}
                              >
                                {lay.label}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Hero Height */}
                      <div>
                        <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                          Hero Height
                        </label>
                        <div className="grid grid-cols-4 gap-1.5">
                          {HERO_HEIGHTS.map((h) => {
                            const isSelected = heroData.height === h.id;
                            return (
                              <button
                                key={h.id}
                                type="button"
                                onClick={() => {
                                  updateHeroData({ height: h.id });
                                  showToast(`Hero height: ${h.label}`);
                                }}
                                className={`py-1.5 px-1 rounded-lg text-xs font-medium border transition-all text-center ${isSelected
                                  ? "bg-slate-900 text-white border-slate-900 shadow-xs"
                                  : "border-slate-200 text-slate-700 hover:bg-slate-50"
                                  }`}
                              >
                                {h.label}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Hero Elements Toggles */}
                      <div className="space-y-2 pt-1 border-t border-slate-100">
                        <div className="flex items-center justify-between">
                          <span className="text-xs text-slate-700 font-medium">Hero Badge</span>
                          <input
                            type="checkbox"
                            checked={heroData.showBadge}
                            onChange={(e) => updateHeroData({ showBadge: e.target.checked })}
                            className="w-4 h-4 accent-slate-900 rounded cursor-pointer"
                          />
                        </div>
                        {heroData.showBadge && (
                          <input
                            type="text"
                            value={heroData.badgeText}
                            onChange={(e) => updateHeroData({ badgeText: e.target.value })}
                            placeholder="Badge text"
                            className="w-full text-xs border border-slate-200 rounded-lg px-2 py-1.5 outline-none focus:border-slate-400"
                          />
                        )}

                        <div className="flex items-center justify-between pt-1">
                          <span className="text-xs text-slate-700 font-medium">Hero Subtitle</span>
                          <input
                            type="checkbox"
                            checked={heroData.showSubtitle}
                            onChange={(e) => updateHeroData({ showSubtitle: e.target.checked })}
                            className="w-4 h-4 accent-slate-900 rounded cursor-pointer"
                          />
                        </div>
                        {heroData.showSubtitle && (
                          <textarea
                            rows={2}
                            value={heroData.subtitle}
                            onChange={(e) => updateHeroData({ subtitle: e.target.value })}
                            placeholder="Hero description"
                            className="w-full text-xs border border-slate-200 rounded-lg p-2 outline-none focus:border-slate-400 resize-none"
                          />
                        )}

                        <div className="flex items-center justify-between pt-1">
                          <span className="text-xs text-slate-700 font-medium">Primary CTA Button</span>
                          <input
                            type="checkbox"
                            checked={heroData.showPrimaryBtn}
                            onChange={(e) => updateHeroData({ showPrimaryBtn: e.target.checked })}
                            className="w-4 h-4 accent-slate-900 rounded cursor-pointer"
                          />
                        </div>
                        {heroData.showPrimaryBtn && (
                          <input
                            type="text"
                            value={heroData.primaryBtnText}
                            onChange={(e) => updateHeroData({ primaryBtnText: e.target.value })}
                            placeholder="Primary button text"
                            className="w-full text-xs border border-slate-200 rounded-lg px-2 py-1.5 outline-none focus:border-slate-400"
                          />
                        )}

                        <div className="flex items-center justify-between pt-1">
                          <span className="text-xs text-slate-700 font-medium">Secondary Button</span>
                          <input
                            type="checkbox"
                            checked={heroData.showSecondaryBtn}
                            onChange={(e) => updateHeroData({ showSecondaryBtn: e.target.checked })}
                            className="w-4 h-4 accent-slate-900 rounded cursor-pointer"
                          />
                        </div>
                        {heroData.showSecondaryBtn && (
                          <input
                            type="text"
                            value={heroData.secondaryBtnText}
                            onChange={(e) => updateHeroData({ secondaryBtnText: e.target.value })}
                            placeholder="Secondary button text"
                            className="w-full text-xs border border-slate-200 rounded-lg px-2 py-1.5 outline-none focus:border-slate-400"
                          />
                        )}

                        {/* Split Showcase Card options when layout is split */}
                        {heroData.layout === "split" && (
                          <div className="pt-2 border-t border-slate-100 space-y-2">
                            <div className="flex items-center justify-between">
                              <span className="text-xs text-slate-700 font-medium">Showcase Spotlight Card</span>
                              <input
                                type="checkbox"
                                checked={heroData.showSpotlight !== false}
                                onChange={(e) => updateHeroData({ showSpotlight: e.target.checked })}
                                className="w-4 h-4 accent-slate-900 rounded cursor-pointer"
                              />
                            </div>
                            {heroData.showSpotlight !== false && (
                              <div className="space-y-2 pt-1 bg-slate-50 p-2.5 rounded-xl border border-slate-200/80">
                                <div>
                                  <label className="text-[10px] uppercase font-bold text-slate-500">Spotlight Tagline</label>
                                  <input
                                    type="text"
                                    value={heroData.spotlightTag || ""}
                                    onChange={(e) => updateHeroData({ spotlightTag: e.target.value })}
                                    placeholder="Featured Spotlight"
                                    className="w-full text-xs border border-slate-200 rounded-lg px-2 py-1 bg-white outline-none focus:border-slate-400"
                                  />
                                </div>
                                <div>
                                  <label className="text-[10px] uppercase font-bold text-slate-500">Card Title</label>
                                  <input
                                    type="text"
                                    value={heroData.spotlightTitle ?? ""}
                                    onChange={(e) => updateHeroData({ spotlightTitle: e.target.value })}
                                    placeholder={siteName || "The Grand Azure"}
                                    className="w-full text-xs border border-slate-200 rounded-lg px-2 py-1 bg-white outline-none focus:border-slate-400"
                                  />
                                </div>
                                <div>
                                  <label className="text-[10px] uppercase font-bold text-slate-500">Description</label>
                                  <textarea
                                    rows={2}
                                    value={heroData.spotlightDesc || ""}
                                    onChange={(e) => updateHeroData({ spotlightDesc: e.target.value })}
                                    placeholder="Curated culinary elegance, crafted with passion and precision."
                                    className="w-full text-xs border border-slate-200 rounded-lg p-2 bg-white outline-none focus:border-slate-400 resize-none"
                                  />
                                </div>
                                <div className="grid grid-cols-2 gap-1.5">
                                  <div>
                                    <label className="text-[10px] uppercase font-bold text-slate-500">Info Note</label>
                                    <input
                                      type="text"
                                      value={heroData.spotlightInfo || ""}
                                      onChange={(e) => updateHeroData({ spotlightInfo: e.target.value })}
                                      placeholder="Open Everyday"
                                      className="w-full text-xs border border-slate-200 rounded-lg px-2 py-1 bg-white outline-none focus:border-slate-400"
                                    />
                                  </div>
                                  <div>
                                    <label className="text-[10px] uppercase font-bold text-slate-500">Action Text</label>
                                    <input
                                      type="text"
                                      value={heroData.spotlightAction || ""}
                                      onChange={(e) => updateHeroData({ spotlightAction: e.target.value })}
                                      placeholder="Reserve Table →"
                                      className="w-full text-xs border border-slate-200 rounded-lg px-2 py-1 bg-white outline-none focus:border-slate-400"
                                    />
                                  </div>
                                </div>
                                <div>
                                  <label className="text-[10px] uppercase font-bold text-slate-500">Action Link URL</label>
                                  <input
                                    type="text"
                                    value={heroData.spotlightActionUrl || "#"}
                                    onChange={(e) => updateHeroData({ spotlightActionUrl: e.target.value })}
                                    placeholder="#reservations or https://..."
                                    className="w-full text-xs border border-slate-200 rounded-lg px-2 py-1 bg-white outline-none focus:border-slate-400"
                                  />
                                </div>
                              </div>
                            )}
                          </div>
                        )}
                      </div>

                      {/* Hero Photo & Background */}
                      <div className="border-t border-slate-100 pt-3 space-y-2.5">
                        <div className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                          Hero Photo & Scrim
                        </div>
                        {heroImage ? (
                          <div>
                            <button
                              onClick={() => openFileBrowser((dataUrl) => setHeroImage(dataUrl))}
                              className="relative group/hphoto w-full aspect-[16/7] rounded-xl bg-cover bg-center border border-slate-200 block overflow-hidden shadow-xs"
                              style={{ backgroundImage: `url(${heroImage})` }}
                              title="Replace hero photo"
                            >
                              <span className="absolute inset-0 rounded-xl bg-black/35 flex items-center justify-center opacity-0 group-hover/hphoto:opacity-100 transition-all">
                                <span className="flex items-center gap-1.5 bg-white/95 px-3 py-1.5 rounded-full text-xs text-slate-800 shadow font-medium">
                                  <Pencil className="w-3 h-3" /> Replace photo
                                </span>
                              </span>
                            </button>
                            <div className="flex items-center justify-between mt-2">
                              <button
                                onClick={() => {
                                  const prev = heroImage;
                                  setHeroImage(null);
                                  showToast("Hero photo removed", () => setHeroImage(prev));
                                }}
                                className="flex items-center gap-1 text-xs text-rose-600 hover:text-rose-700 font-medium"
                              >
                                <Trash2 className="w-3.5 h-3.5" /> Remove photo
                              </button>
                              <span className="text-[11px] text-slate-500">
                                Scrim: {heroData.overlayOpacity ?? 60}%
                              </span>
                            </div>
                            <input
                              type="range"
                              min="0"
                              max="90"
                              step="5"
                              value={heroData.overlayOpacity ?? 60}
                              onChange={(e) => updateHeroData({ overlayOpacity: parseInt(e.target.value, 10) })}
                              className="w-full accent-slate-900 h-1.5 bg-slate-200 rounded-lg cursor-pointer mt-1"
                            />
                          </div>
                        ) : (
                          <button
                            onClick={() => openFileBrowser((dataUrl) => setHeroImage(dataUrl))}
                            className="w-full aspect-[16/7] rounded-xl border border-dashed border-slate-300 flex flex-col items-center justify-center gap-2 text-slate-400 hover:border-slate-800 hover:text-slate-800 hover:bg-slate-50 transition-all"
                          >
                            <ImageIcon className="w-5 h-5" />
                            <span className="text-xs font-medium">Browse for hero background photo</span>
                          </button>
                        )}
                      </div>

                      {/* Hero Video & Background */}
                      <div className="border-t border-slate-100 pt-3 space-y-2.5">
                        <div className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                          Hero Background Video
                        </div>
                        {heroVideo ? (
                          <div>
                            <div className="relative w-full aspect-[16/7] rounded-xl border border-slate-200 overflow-hidden shadow-xs bg-black">
                              <video
                                src={heroVideo}
                                className="w-full h-full object-cover"
                                muted
                                loop
                                autoPlay
                                playsInline
                              />
                            </div>
                            <div className="flex items-center justify-between mt-2">
                              <button
                                onClick={() => {
                                  const prev = heroVideo;
                                  setHeroVideo(null);
                                  showToast("Hero video removed", () => setHeroVideo(prev));
                                }}
                                className="flex items-center gap-1 text-xs text-rose-600 hover:text-rose-700 font-medium"
                              >
                                <Trash2 className="w-3.5 h-3.5" /> Remove video
                              </button>
                              <button
                                onClick={() => openFileBrowser((dataUrl) => setHeroVideo(dataUrl), "video/*")}
                                className="text-xs text-slate-700 hover:text-slate-900 font-medium"
                              >
                                Replace video
                              </button>
                            </div>
                            <p className="text-[11px] text-slate-400 mt-1">
                              Video plays behind the hero content; the scrim opacity above still applies on top of it.
                            </p>
                          </div>
                        ) : (
                          <button
                            onClick={() => openFileBrowser((dataUrl) => setHeroVideo(dataUrl), "video/*")}
                            className="w-full aspect-[16/7] rounded-xl border border-dashed border-slate-300 flex flex-col items-center justify-center gap-2 text-slate-400 hover:border-slate-800 hover:text-slate-800 hover:bg-slate-50 transition-all"
                          >
                            <Video className="w-5 h-5" />
                            <span className="text-xs font-medium">Browse for hero background video</span>
                            <span className="text-[10px] text-slate-300">MP4 recommended, up to {MAX_VIDEO_SIZE_MB}MB</span>
                          </button>
                        )}
                      </div>
                    </div>
                  )}

                  {/* ── SECTION 3: TYPOGRAPHY & FONT STYLES ── */}
                  {(themesSubTab === "all" || themesSubTab === "typography") && (
                    <div className="border-t border-slate-100 pt-4 space-y-5">
                      {/* Text Style (Font Family) */}
                      <div>
                        <div className="flex items-center justify-between mb-2.5">
                          <div className="flex items-center gap-1.5">
                            <Type className="w-4 h-4 text-slate-800" />
                            <span className="text-xs font-bold tracking-wider text-slate-700 uppercase">
                              Font Style
                            </span>
                          </div>
                          <span className="text-xs text-slate-400 font-medium">{THEME_FONTS.length} styles</span>
                        </div>

                        <div className="grid grid-cols-2 gap-2.5">
                          {THEME_FONTS.map((f) => {
                            const isActive = themeFont === f.id;
                            return (
                              <button
                                key={f.id}
                                onClick={() => updateThemeFont(f.id)}
                                className={`relative text-left p-3 rounded-xl border transition-all shadow-2xs group ${isActive
                                  ? "border-slate-900 bg-slate-50/80 ring-2 ring-slate-900/10"
                                  : "border-slate-200 hover:border-slate-300 hover:bg-slate-50"
                                  }`}
                              >
                                <div className="flex items-center justify-between mb-1">
                                  <span
                                    className={`text-2xl leading-none font-medium transition-transform group-hover:scale-105 ${isActive ? "text-slate-900 font-bold" : "text-slate-700"
                                      }`}
                                    style={{ fontFamily: f.family }}
                                  >
                                    {f.preview}
                                  </span>
                                  {isActive && (
                                    <div className="w-4 h-4 rounded-full bg-slate-900 text-white flex items-center justify-center">
                                      <Check className="w-2.5 h-2.5 stroke-[3]" />
                                    </div>
                                  )}
                                </div>
                                <div
                                  className="font-semibold text-xs text-slate-900 truncate"
                                  style={{ fontFamily: f.family }}
                                >
                                  {f.name}
                                </div>
                                <div className="text-[10px] text-slate-400 truncate mt-0.5">{f.category}</div>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Title Text Size */}
                      <div className="border-t border-slate-100 pt-4">
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center gap-1.5">
                            <CaseUpper className="w-4 h-4 text-slate-800" />
                            <span className="text-xs font-bold tracking-wider text-slate-700 uppercase">
                              Title Size
                            </span>
                          </div>
                          <span className="text-xs font-semibold text-slate-900 bg-slate-100 px-2 py-0.5 rounded-full">
                            {themeTitleSize} px
                          </span>
                        </div>

                        <div className="grid grid-cols-4 gap-1.5 mb-3">
                          {TITLE_SIZE_PRESETS.map((p) => {
                            const isSelected = themeTitleSize === p.value;
                            return (
                              <button
                                type="button"
                                key={p.value}
                                onClick={() => {
                                  updateThemeTitleSize(p.value);
                                  showToast(`Title size set to ${p.value}px`);
                                }}
                                className={`py-1.5 px-2 rounded-lg text-xs font-semibold transition-all ${isSelected
                                  ? "bg-slate-900 text-white shadow-xs"
                                  : "bg-slate-100 hover:bg-slate-200 text-slate-700"
                                  }`}
                              >
                                {p.label}
                              </button>
                            );
                          })}
                        </div>

                        <div className="flex items-center gap-3">
                          <span className="text-[11px] text-slate-400 font-medium">28px</span>
                          <input
                            type="range"
                            min="28"
                            max="96"
                            step="2"
                            value={themeTitleSize}
                            onChange={(e) => updateThemeTitleSize(parseInt(e.target.value, 10))}
                            className="flex-1 accent-slate-900 cursor-pointer h-1.5 bg-slate-200 rounded-lg appearance-none"
                          />
                          <span className="text-[11px] text-slate-400 font-medium">96px</span>
                        </div>
                      </div>

                      {/* Font Weight & Italic */}
                      <div className="border-t border-slate-100 pt-4">
                        <div className="text-xs font-bold tracking-wider text-slate-700 uppercase mb-2.5">
                          Font Weight & Style
                        </div>
                        <div className="flex gap-1.5 flex-wrap mb-2.5">
                          {FONT_WEIGHT_OPTIONS.map((w) => {
                            const isSelected = themeFontWeight === w.value;
                            return (
                              <button
                                type="button"
                                key={w.value}
                                onClick={() => {
                                  updateThemeFontWeight(w.value);
                                  showToast(`Weight: ${w.label}`);
                                }}
                                className={`flex-1 min-w-[50px] py-1.5 text-xs rounded-lg font-semibold transition-all text-center ${isSelected
                                  ? "bg-slate-900 text-white shadow-xs"
                                  : "bg-slate-100 hover:bg-slate-200 text-slate-700"
                                  }`}
                                style={{ fontWeight: w.value }}
                              >
                                {w.label}
                              </button>
                            );
                          })}
                        </div>

                        <button
                          type="button"
                          onClick={() => {
                            const next = themeFontStyle === "italic" ? "normal" : "italic";
                            updateThemeFontStyle(next);
                            showToast(next === "italic" ? "Italic style enabled" : "Normal font style");
                          }}
                          className={`w-full py-2 px-3 rounded-lg text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 ${themeFontStyle === "italic"
                            ? "bg-slate-900 text-white"
                            : "bg-slate-100 hover:bg-slate-200 text-slate-700"
                            }`}
                        >
                          <span className="italic font-serif">I</span>
                          <span>{themeFontStyle === "italic" ? "Italic (Active)" : "Italic (Off)"}</span>
                        </button>
                      </div>

                      {/* Body Text Size */}
                      <div className="border-t border-slate-100 pt-4">
                        <div className="text-xs font-bold tracking-wider text-slate-700 uppercase mb-2.5">
                          Body Text Size
                        </div>
                        <div className="grid grid-cols-3 gap-1.5">
                          {BODY_SIZE_PRESETS.map((b) => {
                            const isSelected = themeBodySize === b.value;
                            return (
                              <button
                                type="button"
                                key={b.value}
                                onClick={() => {
                                  updateThemeBodySize(b.value);
                                  showToast(`Body text: ${b.label}`);
                                }}
                                className={`py-2 px-2.5 rounded-xl border text-left transition-all ${isSelected
                                  ? "border-slate-900 bg-slate-50 text-slate-900 ring-1 ring-slate-900/10 font-medium"
                                  : "border-slate-200 hover:bg-slate-50 text-slate-700"
                                  }`}
                              >
                                <div className="font-semibold text-xs">{b.label}</div>
                                <div className="text-[10px] text-slate-400">{b.desc}</div>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Text Colour */}
                      <div className="border-t border-slate-100 pt-4">
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center gap-1.5">
                            <TextColorIcon className="w-4 h-4 text-slate-800" />
                            <span className="text-xs font-bold tracking-wider text-slate-700 uppercase">Text Colour</span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <span
                              className="w-3.5 h-3.5 rounded-full border border-slate-300 shadow-xs"
                              style={{ backgroundColor: themeTextColor }}
                            />
                            <span className="text-xs font-mono text-slate-500 uppercase">{themeTextColor}</span>
                          </div>
                        </div>

                        <div className="flex gap-2 flex-wrap mb-3">
                          {TEXT_COLOR_PRESETS.map((c) => (
                            <button
                              type="button"
                              key={c}
                              onClick={() => updateThemeTextColor(c)}
                              className={`w-7 h-7 rounded-full border shadow-2xs transition-transform hover:scale-110 flex items-center justify-center ${themeTextColor.toLowerCase() === c.toLowerCase()
                                ? "border-slate-900 ring-2 ring-slate-900/20 scale-110"
                                : "border-slate-200"
                                }`}
                              style={{ backgroundColor: c }}
                              title={c}
                            >
                              {themeTextColor.toLowerCase() === c.toLowerCase() && (
                                <Check className={`w-3.5 h-3.5 ${c === "#ffffff" || c === "#f8fafc" ? "text-black" : "text-white"}`} />
                              )}
                            </button>
                          ))}
                        </div>

                        <div className="flex items-center gap-2">
                          <label className="flex items-center gap-2 text-xs text-slate-600 cursor-pointer bg-slate-50 hover:bg-slate-100 border border-slate-200 px-3 py-1.5 rounded-xl flex-1 transition-colors">
                            <input
                              type="color"
                              value={themeTextColor}
                              onInput={(e) => updateThemeTextColor(e.target.value)}
                              onChange={(e) => updateThemeTextColor(e.target.value)}
                              className="w-5 h-5 rounded cursor-pointer border-0 p-0 bg-transparent"
                            />
                            <span className="font-medium">Custom colour</span>
                          </label>
                          <button
                            type="button"
                            onClick={() => updateThemeTextColor("#000000")}
                            className="text-xs text-slate-500 hover:text-slate-800 px-2 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 font-medium"
                            title="Reset text colour to black"
                          >
                            Reset
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Reset All Theme Defaults */}
                  <div className="border-t border-slate-100 pt-5 pb-2">
                    <button
                      type="button"
                      onClick={() => {
                        updateThemeFont("google-sans");
                        updateThemeTitleSize(56);
                        updateThemeFontWeight("300");
                        updateThemeFontStyle("normal");
                        updateThemeBodySize("text-base");
                        updateThemeTextColor("#000000");
                        updateHeaderData({
                          theme: "minimal",
                          layout: "standard",
                          showTagline: false,
                          showCta: true,
                          ctaText: "Get in Touch",
                          ctaStyle: "solid",
                          isSticky: false,
                        });
                        updateHeroData({
                          theme: "midnight",
                          layout: "center",
                          height: "medium",
                          showBadge: true,
                          showSubtitle: true,
                          showPrimaryBtn: true,
                          showSecondaryBtn: true,
                          overlayOpacity: 60,
                        });
                        setHeroColor(initialHeroColor || "#2f3b40");
                        updateSiteBgColor("#ffffff");
                        updateShowHero(true);
                        updateShowSiteHeader(true);
                        resetHeroTitlePos();
                        resetHeroSubtitlePos();
                        resetHeroBadgePos();
                        resetHeroButtonsPos();
                        resetHeroSiteNamePos();
                        resetHeroSpotlightPos();
                        clearThemeStickers();
                        showToast("All themes & settings reset to defaults");
                      }}
                      className="w-full py-2.5 px-3 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-600 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors shadow-2xs"
                    >
                      <RotateCcw className="w-3.5 h-3.5" /> Reset all themes to defaults
                    </button>
                  </div>
                </div>
              )}

              {/* ── BRANDING TAB ── */}
              {tab === "branding" && (
                <div className="flex-1 overflow-y-auto no-scrollbar p-4 pb-12">
                  <Suspense fallback={
                    <div className="flex items-center justify-center py-12">
                      <div className="w-6 h-6 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
                    </div>
                  }>
                    <BusinessBrandingForm
                      siteId={sId}
                      compact
                      onSaved={(branding) => {
                        // Sync the editor's live state with the saved branding
                        const headerPatch = {};
                        if (branding.businessName) {
                          setSiteName(branding.businessName);
                          headerPatch.siteName = branding.businessName;
                        }
                        if (branding.logoUrl !== undefined) {
                          updateLogo(branding.logoUrl || null);
                          if (branding.logoUrl) {
                            headerPatch.showLogo = true;
                          }
                        }
                        if (Object.keys(headerPatch).length > 0) {
                          updateHeaderData(headerPatch);
                        }
                        showToast("Business branding updated!");
                      }}
                    />
                  </Suspense>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Floating Toast Notification with Undo */}
        {toast && (
          <div className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-slate-900 text-white text-xs sm:text-sm font-medium px-4 py-2.5 rounded-xl shadow-2xl z-50 flex items-center gap-3 animate-in fade-in slide-in-from-bottom-2 duration-150 border border-slate-700/50">
            <span>{typeof toast === "string" ? toast : toast.message}</span>
            {toast.onUndo && (
              <button
                onClick={() => {
                  toast.onUndo();
                  setToast(null);
                }}
                className="text-blue-400 hover:text-blue-300 font-semibold text-xs uppercase tracking-wider pl-2 border-l border-slate-700"
              >
                Undo
              </button>
            )}
          </div>
        )}

        {/* Share modal */}
        {modal === "share" && (
          <Modal title="Share with people" onClose={() => setModal(null)}>
            <input
              value={inviteEmail}
              onChange={(e) => setInviteEmail(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && sendInvite()}
              placeholder="Add people by email"
              className="w-full mb-2 border border-slate-200 rounded-xl px-3.5 py-2 text-xs sm:text-sm outline-none focus:border-slate-400"
            />
            <div className="flex gap-2 mb-1.5">
              <select
                value={inviteRole}
                onChange={(e) => setInviteRole(e.target.value)}
                title="Permission this person gets on the site"
                data-bs-toggle="tooltip"
                data-bs-placement="top"
                className="flex-1 border border-slate-200 rounded-xl px-3.5 py-2 text-xs sm:text-sm outline-none focus:border-slate-400 bg-white cursor-pointer"
              >
                <option value="Editor">Editor</option>
                <option value="Viewer">Viewer</option>
              </select>
              <button onClick={sendInvite} className="w-28 shrink-0 px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl flex items-center justify-center gap-1.5 text-xs sm:text-sm font-semibold transition-all shadow-xs active:scale-95">
                <Send className="w-3.5 h-3.5" /> Send
              </button>
            </div>
            <p className="text-[11px] text-slate-400 mb-4">
              Editors can make changes to the site; Viewers can only preview it.
            </p>

            {collaborators.length > 0 ? (
              <div className="space-y-1.5 mb-4">
                {collaborators.map((collab, i) => {
                  const { email, role } = typeof collab === "string" ? { email: collab, role: "Editor" } : collab;
                  return (
                    <div key={i} className="flex items-center justify-between gap-2 text-xs text-slate-700 py-2 px-3 rounded-xl hover:bg-slate-50 border border-slate-200/80">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="w-6 h-6 rounded-full bg-slate-900 text-white flex items-center justify-center text-[11px] font-bold shrink-0">
                          {email[0]?.toUpperCase()}
                        </div>
                        <span className="truncate font-medium">{email}</span>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <select
                          value={role}
                          onChange={(e) => {
                            const newRole = e.target.value;
                            setCollaborators((c) => c.map((item, idx) => {
                              if (idx !== i) return item;
                              const cur = typeof item === "string" ? { email: item, role: "Editor" } : item;
                              return { ...cur, role: newRole };
                            }));
                          }}
                          title="Change this person's permission"
                          data-bs-toggle="tooltip"
                          data-bs-placement="top"
                          className="w-20 shrink-0 border border-slate-200 rounded-lg px-2 py-1 text-[11px] font-semibold outline-none focus:border-slate-400 bg-white cursor-pointer text-slate-600"
                        >
                          <option value="Editor">Editor</option>
                          <option value="Viewer">Viewer</option>
                        </select>
                        <button
                          onClick={() => {
                            setCollaborators((c) => c.filter((_, idx) => idx !== i));
                            showToast(`Removed ${email}`);
                          }}
                          className="w-6 h-6 rounded-lg hover:bg-rose-50 hover:text-rose-600 text-slate-400 flex items-center justify-center transition-colors"
                          title="Remove collaborator"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-xs text-slate-400 py-2 mb-2">No one else has access yet. Invite collaborators above.</p>
            )}

            {/* General access — Google Docs-style link permissions, right inside Share */}
            <div className="pt-3 border-t border-slate-100">
              <div className="flex items-center gap-1.5 mb-2">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">General access</p>
                <span
                  className="text-slate-400"
                  data-bs-toggle="tooltip"
                  data-bs-placement="top"
                  title="Controls who else, beyond the people invited above, can open this site"
                >
                  <AlertCircle className="w-3 h-3" />
                </span>
              </div>
              <div className="flex items-center gap-2">
                <select
                  value={visibility}
                  onChange={(e) => setVisibility(e.target.value)}
                  className="flex-1 border border-slate-200 rounded-xl px-3.5 py-2 text-xs sm:text-sm outline-none focus:border-slate-400 bg-white cursor-pointer"
                >
                  <option>Restricted</option>
                  <option>Anyone with the link</option>
                  <option>Public on the web</option>
                </select>
                {visibility !== "Restricted" && (
                  <select
                    value={linkAccessRole}
                    onChange={(e) => setLinkAccessRole(e.target.value)}
                    title="Permission granted to anyone who opens the link"
                    data-bs-toggle="tooltip"
                    data-bs-placement="top"
                    className="w-28 shrink-0 border border-slate-200 rounded-xl px-2.5 py-2 text-xs sm:text-sm outline-none focus:border-slate-400 bg-white cursor-pointer"
                  >
                    <option value="Viewer">Viewer</option>
                    <option value="Editor">Editor</option>
                  </select>
                )}
              </div>
              <p className="text-[11px] text-slate-400 mt-1.5">
                {visibility === "Restricted"
                  ? "Only people added above can open this site."
                  : `Anyone with the link can open it as ${linkAccessRole === "Editor" ? "an Editor" : "a Viewer"}.`}
              </p>
            </div>
          </Modal>
        )}

        {/* Settings modal */}
        {modal === "settings" && (
          <Modal title="Site settings" onClose={() => setModal(null)}>
            {/* Brand Logo Section */}
            <div className="mb-4 p-3 bg-slate-50 border border-slate-200/80 rounded-2xl">
              <div className="flex items-center justify-between mb-2">
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                  Brand Logo
                </label>
                <span className="text-[10px] text-slate-400">Header &amp; Branding</span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-11 h-11 rounded-xl bg-white border border-slate-200 shadow-2xs flex items-center justify-center overflow-hidden p-1">
                    {logo ? (
                      <img src={logo} alt="Brand Logo" className="w-full h-full object-contain" />
                    ) : (
                      <Upload className="w-4 h-4 text-slate-400" />
                    )}
                  </div>
                  <div>
                    <div className="text-xs font-bold text-slate-800">
                      {logo ? "Custom Logo Configured" : "No Custom Logo"}
                    </div>
                    <div className="text-[11px] text-slate-500">
                      {logo ? "Displayed on site header" : "Upload an emblem or monogram"}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setSiteLogoModalOpen(true)}
                    className="px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition-all shadow-xs flex items-center gap-1 cursor-pointer"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>{logo ? "Change" : "Upload Logo"}</span>
                  </button>
                  {logo && (
                    <button
                      type="button"
                      onClick={() => {
                        updateLogo(null);
                        showToast("Brand logo removed");
                      }}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                      title="Remove logo"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            </div>

            <label className="block text-xs font-semibold text-slate-600 mb-1">Site name</label>
            <input
              value={siteName}
              onChange={(e) => setSiteName(e.target.value)}
              className="w-full border border-slate-200 rounded-xl px-3.5 py-2 text-xs sm:text-sm outline-none focus:border-slate-400 mb-4"
            />
            <label className="block text-xs font-semibold text-slate-600 mb-1">Visibility</label>
            <select
              value={visibility}
              onChange={(e) => setVisibility(e.target.value)}
              className="w-full border border-slate-200 rounded-xl px-3.5 py-2 text-xs sm:text-sm outline-none focus:border-slate-400 mb-5 bg-white cursor-pointer"
            >
              <option>Restricted</option>
              <option>Anyone with the link</option>
              <option>Public on the web</option>
            </select>
            <button
              onClick={() => { setModal(null); showToast("Settings saved"); }}
              className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs sm:text-sm font-semibold transition-all shadow-xs active:scale-95"
            >
              Save Settings
            </button>
          </Modal>
        )}

        {/* Dedicated Site Logo Upload Modal */}
        {siteLogoModalOpen && (
          <Suspense fallback={null}>
            <SiteLogoUploadModal
              isOpen={siteLogoModalOpen}
              onClose={() => setSiteLogoModalOpen(false)}
              currentLogo={logo}
              onSaveLogo={(newLogo) => {
                updateLogo(newLogo);
                updateHeaderData({ showLogo: true });
                showToast("Brand logo updated successfully");
              }}
              onRemoveLogo={() => {
                updateLogo(null);
                showToast("Brand logo removed");
              }}
            />
          </Suspense>
        )}

        {/* Interactive Logo Crop & Zoom Modal for Direct Upload / Edit */}
        {logoCropSrc && (
          <Suspense fallback={null}>
            <LogoCropModal
              src={logoCropSrc}
              onClose={() => setLogoCropSrc(null)}
              onApply={(croppedUrl) => {
                updateLogo(croppedUrl);
                updateHeaderData({ showLogo: true });
                setLogoCropSrc(null);
                showToast("Brand logo cropped and updated");
              }}
            />
          </Suspense>
        )}

        {/* Version history modal */}
        {modal === "history" && (
          <Modal title="Version history" onClose={() => setModal(null)}>
            <ul className="text-xs text-slate-600 space-y-3">
              <li className="flex justify-between font-medium items-center p-2 rounded-lg bg-slate-50 border border-slate-200/60">
                <span className="font-semibold text-slate-900">Current version</span>
                <span className="text-slate-400 text-[11px]">Just now</span>
              </li>
              {blocks.length > 0 && (
                <li className="flex justify-between font-medium items-center p-2 rounded-lg hover:bg-slate-50">
                  <span>{blocks.length} block{blocks.length > 1 ? "s" : ""} active</span>
                  <span className="text-slate-400 text-[11px]">This session</span>
                </li>
              )}
              <li className="flex justify-between font-medium items-center p-2 rounded-lg hover:bg-slate-50">
                <span>Site created</span>
                <span className="text-slate-400 text-[11px]">Today</span>
              </li>
            </ul>
          </Modal>
        )}

        {/* Stickers & DuoTone Icons Collection Modal */}
        {iconsModalOpen && (
          <Suspense fallback={null}>
            <IconsAndStickersModal
              onClose={() => setIconsModalOpen(false)}
              onInsert={(preset, overrides) => {
                insertSticker(preset, overrides);
                setIconsModalOpen(false);
              }}
            />
          </Suspense>
        )}

        {/* Connect Custom Domain Modal */}
        {domainModalOpen && (
          <Suspense fallback={null}>
            <ConnectDomainModal
              isOpen={domainModalOpen}
              onClose={() => setDomainModalOpen(false)}
              currentDomain={customDomain}
              onSaveDomain={handleSaveDomain}
              siteName={siteName}
            />
          </Suspense>
        )}

        {/* Publish Modal — collects a required subdomain (and optional custom domain) before going live */}
        {publishModalOpen && (
          <Modal title="Publish your website" onClose={() => setPublishModalOpen(false)}>
            <form onSubmit={confirmPublish} className="space-y-4">
              <div>
                <label className="flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                  <span>Subdomain</span>
                  <span
                    className="text-rose-500"
                    data-bs-toggle="tooltip"
                    data-bs-placement="top"
                    title="This field is required — your site needs a subdomain to go live"
                  >
                    *
                  </span>
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={subdomain}
                    onChange={(e) => {
                      setSubdomain(e.target.value);
                      if (publishError) setPublishError("");
                    }}
                    placeholder="e.g. lumina-artisan-cafe"
                    required
                    className={`w-full pl-3 pr-24 py-2.5 text-xs sm:text-sm border rounded-xl outline-none focus:ring-2 transition-all font-medium text-slate-800 ${
                      !subdomainAvailable || publishError
                        ? "border-rose-400 focus:border-rose-500 focus:ring-rose-500/20 text-rose-900 bg-rose-50/20"
                        : "border-slate-200 focus:border-blue-500 focus:ring-blue-500/20"
                    }`}
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[11px] text-slate-400 font-mono">
                    .sitesapp.io
                  </span>
                </div>
                {subdomainChecking ? (
                  <p className="mt-1.5 text-[11px] text-slate-500 flex items-center gap-1.5">
                    <RefreshCw className="w-3 h-3 animate-spin text-slate-400" />
                    Checking subdomain availability...
                  </p>
                ) : !subdomainAvailable ? (
                  <p className="mt-1.5 text-[11px] text-rose-600 font-semibold flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                    <span>{subdomainCheckMsg || "This subdomain is already taken. Please choose another."}</span>
                  </p>
                ) : publishError ? (
                  <p className="mt-1.5 text-[11px] text-rose-600 font-medium">{publishError}</p>
                ) : (
                  <p className="mt-1.5 text-[11px] text-slate-400">Your free live link — always included.</p>
                )}
              </div>

              <div>
                <label className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                  <span>Custom Domain</span>
                  <span className="normal-case font-medium text-slate-400">(optional)</span>
                  <span
                    className="text-slate-400"
                    data-bs-toggle="tooltip"
                    data-bs-placement="top"
                    title="Connect a domain you already own instead of using the free subdomain"
                  >
                    <AlertCircle className="w-3 h-3" />
                  </span>
                </label>
                <input
                  type="text"
                  value={customDomain}
                  onChange={(e) => setCustomDomain(e.target.value)}
                  placeholder="e.g. www.luminaartisancafe.com"
                  className="w-full px-3 py-2.5 text-xs sm:text-sm border border-slate-200 rounded-xl outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all font-medium text-slate-800"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setPublishModalOpen(false)}
                  className="px-3.5 py-2 text-xs font-semibold text-slate-600 hover:text-slate-800 rounded-xl border border-slate-200 hover:bg-slate-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!subdomainAvailable || subdomainChecking || !subdomain.trim()}
                  className={`px-4 py-2 text-xs font-semibold rounded-xl shadow-xs transition-all flex items-center gap-1.5 ${
                    !subdomainAvailable || subdomainChecking || !subdomain.trim()
                      ? "opacity-50 cursor-not-allowed bg-slate-400 text-white pointer-events-none"
                      : "text-white bg-blue-600 hover:bg-blue-700 active:scale-95"
                  }`}
                >
                  <Globe className="w-3.5 h-3.5 text-white" />
                  <span>Publish</span>
                </button>
              </div>
            </form>
          </Modal>
        )}

        {/* Published Box Modal with Live Link, Test Endpoints, and QR Code */}
        {publishSuccessOpen && (
          <Suspense fallback={null}>
            <PublishSuccessModal
              isOpen={publishSuccessOpen}
              onClose={() => setPublishSuccessOpen(false)}
              siteTitle={siteName || "My Website"}
              publishUrl={lastPublishedUrl || (subdomain ? getLiveSiteDirectUrl(subdomain) : "")}
              subdomainUrl={lastPublishedUrl || (subdomain ? getLiveSiteDirectUrl(subdomain) : "")}
              directUrl={publishedDirectUrl || (subdomain ? getLiveSiteDirectUrl(subdomain) : "")}
              subdomain={subdomain}
              publishedVersion={publishedVersion || 1}
              publishedAt={publishedAtDate}
              onRepublish={() => {
                setPublishSuccessOpen(false);
                setPublishError("");
                setPublishModalOpen(true);
              }}
              onViewLive={() => {
                const target = publishedDirectUrl || lastPublishedUrl || (subdomain ? getLiveSiteDirectUrl(subdomain) : "");
                if (target) window.open(target, "_blank", "noopener,noreferrer");
              }}
            />
          </Suspense>
        )}

        {/* Section Background Customization Modal */}
        {Boolean(activeSectionBgBlock) && (
          <Suspense fallback={null}>
            <SectionBackgroundModal
              isOpen={Boolean(activeSectionBgBlock)}
              onClose={() => setActiveSectionBgBlock(null)}
              block={activeSectionBgBlock}
              onUpdateBlock={(updater) => {
                if (!activeSectionBgBlock) return;
                updateBlock(activeSectionBgBlock.id, updater);
                setActiveSectionBgBlock((prev) => (prev ? { ...prev, ...updater(prev) } : null));
              }}
            />
          </Suspense>
        )}

        {/* Bulk Table Product Entry Modal (shown on entering E-commerce Editor or via toolbar) */}
        {bulkProductsModalOpen && !isPublicSite && (
          <Suspense fallback={null}>
            <BulkEcommerceProductsModal
              isOpen={bulkProductsModalOpen}
              onClose={() => setBulkProductsModalOpen(false)}
              siteId={String(sId || "electro-store")}
              defaultBrand={siteName ? siteName.toUpperCase().slice(0, 18) : "VOLTIX"}
              onLimitReached={() => {
                setBulkProductsModalOpen(false);
                setBulkPricingModalOpen(true);
              }}
            />
          </Suspense>
        )}

        {bulkPricingModalOpen && !isPublicSite && (
          <Suspense fallback={null}>
            <ProductPricingModal
              isOpen={bulkPricingModalOpen}
              onClose={() => setBulkPricingModalOpen(false)}
              siteId={String(sId || "electro-store")}
            />
          </Suspense>
        )}

        {/* Business Information & Branding Setup Popup on Editor Entry */}
        {brandingModalOpen && !isPublicSite && !initialPreviewMode && typeof document !== "undefined" && createPortal(
          <div
            data-modal="true"
            onClick={() => {
              try { editorStorage.setItem(`sites_clone_branding_done_${sId}`, "1"); } catch {}
              setBrandingModalOpen(false);
            }}
            className="fixed inset-0 z-[99999] flex items-center justify-center p-4 bg-slate-900/55 backdrop-blur-sm animate-in fade-in duration-150 overflow-y-auto"
          >
            <div
              data-modal="true"
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-lg my-auto animate-in zoom-in-95 duration-150"
            >
              <Suspense fallback={
                <div className="bg-white rounded-3xl p-8 flex items-center justify-center shadow-2xl">
                  <div className="w-6 h-6 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
                </div>
              }>
                <BusinessBrandingForm
                  siteId={sId}
                  onClose={() => {
                    try { editorStorage.setItem(`sites_clone_branding_done_${sId}`, "1"); } catch {}
                    setBrandingModalOpen(false);
                  }}
                  onSkip={() => {
                    try { editorStorage.setItem(`sites_clone_branding_done_${sId}`, "1"); } catch {}
                    setBrandingModalOpen(false);
                  }}
                  onSaved={(branding) => {
                    const headerPatch = {};
                    if (branding.businessName) {
                      setSiteName(branding.businessName);
                      headerPatch.siteName = branding.businessName;
                    }
                    if (branding.logoUrl !== undefined) {
                      updateLogo(branding.logoUrl || null);
                      if (branding.logoUrl) {
                        headerPatch.showLogo = true;
                      }
                    }
                    if (Object.keys(headerPatch).length > 0) {
                      updateHeaderData(headerPatch);
                    }
                    try { editorStorage.setItem(`sites_clone_branding_done_${sId}`, "1"); } catch {}
                    setBrandingModalOpen(false);
                    showToast("Business branding saved and applied!");
                  }}
                />
              </Suspense>
            </div>
          </div>,
          document.body
        )}

        {/* In-app prompt dialog — replaces the native browser "localhost says"
          popup for every URL/name entry across the editor. */}
        {promptState && (
          <Modal title="Enter a value" onClose={() => resolvePrompt(null)}>
            <p className="text-xs text-slate-500 mb-3 whitespace-pre-line">{promptState.message}</p>
            <input
              autoFocus
              value={promptValue}
              onChange={(e) => setPromptValue(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") resolvePrompt(promptValue);
                if (e.key === "Escape") resolvePrompt(null);
              }}
              className="w-full border border-slate-200 rounded-xl px-3.5 py-2 text-xs sm:text-sm outline-none focus:border-slate-400 mb-4"
            />
            <div className="flex justify-end gap-2">
              <button
                onClick={() => resolvePrompt(null)}
                className="px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold text-slate-600 hover:bg-slate-100 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => resolvePrompt(promptValue)}
                className="px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-slate-900 hover:bg-slate-800 text-white transition-all shadow-xs active:scale-95"
              >
                OK
              </button>
            </div>
          </Modal>
        )}
      </div>
    </PromptContext.Provider>
  );
}

