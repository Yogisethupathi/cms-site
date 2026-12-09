import { useState, useEffect, lazy, Suspense } from "react";
import { Power, ShieldCheck, Lock, ExternalLink, LogOut, ArrowLeft } from "lucide-react";
import ProtectedRoute from "@shared/components/ProtectedRoute.jsx";
import {
  getCurrentUser,
  hydrateUnifiedSession,
  isSuperAdmin,
  isDeveloper,
  getAuthorizedDashboardUrl,
} from "@shared/utils/adminAuth.js";
import { initBootstrapTooltips } from "./components/BootstrapTooltip.jsx";
import LazyLoader from "./components/LazyLoader.jsx";
import ErrorBoundary from "./components/ErrorBoundary.jsx";
import NotFoundEarthrise from "./components/NotFoundEarthrise.jsx";
import OfflineEarthrise from "./components/OfflineEarthrise.jsx";
import { useOnlineStatus } from "@shared/utils/useOnlineStatus.js";
import { GooeyToaster } from "goey-toast";
import "goey-toast/styles.css";
import "./utils/toast.js";
import { getSubdomainFromUrl } from "@shared/utils/publishingService.js";
import { getPortalUrl } from "@shared/utils/portalUrls.js";
import { apiGet, getStoredAccessToken } from "@shared/utils/apiClient.js";
import { runBrowserToMongoMigration } from "@shared/utils/browserMigration.js";
import PublishedSiteViewer from "./components/PublishedSiteViewer.jsx";

let publicPlatformSettingsCache = { platformLockdown: false, siteAvailability: {} };

// Code-split heavy secondary editor modules with dynamic imports
const Home = lazy(() => import("./Home.jsx"));
const Editor = lazy(() => import("./Editor.jsx"));
const CanvaEditor = lazy(() => import("./CanvaEditor.jsx"));
const SwagathClonePage = lazy(() => import("./SwagathClonePage.jsx"));
const PrincessClonePage = lazy(() => import("./PrincessClonePage.jsx"));
const TajDiningClonePage = lazy(() => import("./TajDiningClonePage.jsx"));
const StoreCustomerPortal = lazy(() => import("./components/store/StoreCustomerPortal.jsx"));
const ElectroStoreAdminPanel = lazy(() => import("./components/ElectroStoreAdminPanel.jsx"));
const ContactPage = lazy(() => import("./components/ContactPage.jsx"));

// Check if a platform site has been suspended by the Super Admin
function isSiteDisabled(siteId) {
  return publicPlatformSettingsCache.siteAvailability?.[siteId] === false;
}

// Check if the entire platform is under emergency lockdown / maintenance break
function isPlatformLockedDown() {
  return Boolean(publicPlatformSettingsCache.platformLockdown);
}

function PlatformLockdownNotice() {
  return (
    <div className="min-h-screen bg-[#070d18] text-white flex items-center justify-center p-6 selection:bg-rose-500 selection:text-white">
      <div className="max-w-lg w-full bg-[#0B1728] border border-rose-500/30 rounded-3xl p-8 sm:p-10 text-center space-y-6 shadow-2xl backdrop-blur-xl animate-in zoom-in-95 duration-150">
        <div className="w-18 h-18 rounded-3xl bg-rose-500/10 border border-rose-500/30 text-rose-500 flex items-center justify-center mx-auto shadow-inner">
          <Lock className="w-10 h-10 animate-pulse" />
        </div>
        <div className="space-y-2">
          <span className="px-3.5 py-1 rounded-full text-[11px] font-extrabold uppercase tracking-wider bg-rose-500/20 text-rose-300 border border-rose-500/40 inline-block">
            🚨 Platform Under Maintenance Break
          </span>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white mt-3">
            System Security Lockdown
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 leading-relaxed max-w-md mx-auto">
            The platform is currently undergoing scheduled infrastructure upgrades and security maintenance. Public access across all client sites and portals is temporarily paused.
          </p>
        </div>

        <div className="p-3.5 rounded-2xl bg-slate-950/70 border border-slate-800 text-xs text-slate-400 flex items-center justify-between">
          <span className="flex items-center gap-1.5 font-semibold text-amber-400">
            <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
            Maintenance in progress
          </span>
          <span className="font-mono text-[11px] text-slate-500">Root Session Active</span>
        </div>

        <div className="pt-2 flex flex-col sm:flex-row gap-3">
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="flex-1 py-3 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer border border-slate-700"
          >
            <span>Check Status &amp; Refresh</span>
          </button>
          <a
            href={getPortalUrl("superadmin", "#backup")}
            className="flex-1 py-3 px-4 rounded-xl bg-gradient-to-r from-amber-600 to-rose-600 hover:from-amber-500 hover:to-rose-500 text-white text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer shadow-md shadow-amber-600/20"
          >
            <ShieldCheck className="w-4 h-4" />
            <span>Super Admin Bypass</span>
          </a>
        </div>
      </div>
    </div>
  );
}

function SuspendedSiteNotice({ siteName, onBackToDashboard }) {
  return (
    <div className="min-h-screen bg-slate-900 text-white flex items-center justify-center p-6 selection:bg-rose-500 selection:text-white">
      <div className="max-w-md w-full bg-slate-800/90 border border-slate-700/80 rounded-3xl p-8 text-center space-y-5 shadow-2xl backdrop-blur-xl animate-in zoom-in-95 duration-150">
        <div className="w-16 h-16 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-500 flex items-center justify-center mx-auto shadow-inner">
          <Power className="w-8 h-8" />
        </div>
        <div className="space-y-2">
          <span className="px-3 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-rose-500/20 text-rose-300 border border-rose-500/30 inline-block">
            Site Suspended
          </span>
          <h2 className="text-2xl font-black tracking-tight text-white mt-2">
            {siteName || "This Website"} is Offline
          </h2>
          <p className="text-xs text-slate-400 leading-relaxed">
            This website has been set to offline mode by the Super Administrator. Public preview and customer access are temporarily restricted.
          </p>
        </div>
        <div className="pt-2 flex flex-col sm:flex-row gap-2.5">
          <button
            type="button"
            onClick={onBackToDashboard}
            className="flex-1 py-2.5 px-4 rounded-xl bg-slate-700 hover:bg-slate-600 text-white text-xs font-bold transition-all cursor-pointer"
          >
            Return to Dashboard
          </button>
          <a
            href={getPortalUrl("superadmin", "#site-controls")}
            className="flex-1 py-2.5 px-4 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-md"
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Super Admin</span>
          </a>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  useEffect(() => {
    hydrateUnifiedSession();
    const cleanup = initBootstrapTooltips();
    return () => {
      if (cleanup) cleanup();
    };
  }, []);

  // Platform-wide network connectivity detection
  const { isOnline, isChecking, checkConnection } = useOnlineStatus();



  const [view, setView] = useState(() => {
    if (typeof window !== "undefined") {
      const rawHash = (window.location.hash || "").toLowerCase();
      const hash = rawHash.split("?")[0].replace(/\/+$/, "");
      // Guard privileged admin hashes behind ProtectedRoute
      if (
        hash === "#electro-admin" ||
        hash === "#/electro-admin" ||
        hash === "#store-admin"
      ) {
        return "electro-admin";
      }
      if (
        hash === "#admin-panel" ||
        hash === "#/admin-panel" ||
        hash === "#admin" ||
        hash === "#/admin" ||
        hash === "#cms-tracker" ||
        hash === "#/cms-tracker" ||
        hash === "#admin-guard" ||
        hash === "#/admin-guard"
      ) {
        return "admin-guard";
      }
      if (
        hash === "#super-admin" ||
        hash === "#/super-admin" ||
        hash === "#root-admin" ||
        hash === "#/root-admin"
      ) {
        const u = getCurrentUser();
        if (u && !u.isGuest && !isSuperAdmin(u)) {
          window.location.replace(getAuthorizedDashboardUrl(u));
        } else {
          window.location.href = getPortalUrl("superadmin");
        }
        return "home";
      }
      if (
        hash === "#developer" ||
        hash === "#/developer" ||
        hash === "#developer-panel" ||
        hash === "#/developer-panel"
      ) {
        const u = getCurrentUser();
        if (u && !u.isGuest && !isDeveloper(u)) {
          window.location.replace(getAuthorizedDashboardUrl(u));
        } else {
          window.location.href = getPortalUrl("developer");
        }
        return "home";
      }
      if (hash === "#editor" || hash.startsWith("#editor")) {
        return "editor";
      }

      if (hash === "#contact" || hash === "#/contact" || hash === "#custom-webapp" || hash === "#/custom-webapp" || hash === "#custom-webapplication") {
        return "contact";
      } else if (
        hash === "#store-user" ||
        hash === "#customer-portal" ||
        hash === "#my-store-account" ||
        hash === "#voltix-account" ||
        hash === "#store-customer"
      ) {
        return "site-user";
      }
      if (hash === "#swagath" || hash === "#swagath-clone") {
        return "swagath";
      }
      if (
        hash === "#princess" ||
        hash === "#princess-jewelery" ||
        hash === "#princess-clone"
      ) {
        return "princess";
      }
      if (
        hash === "#taj" ||
        hash === "#taj-dining" ||
        hash === "#tajhotels" ||
        hash === "#taj-clone"
      ) {
        return "taj";
      }
      if (hash === "#contact" || hash === "#/contact") {
        return "contact";
      }
      if (hash === "#account" || hash === "#/account") {
        return "home";
      }
      if (
        hash === "#liked" ||
        hash === "#/liked" ||
        hash === "#favorites" ||
        hash === "#/favorites" ||
        hash === "#saved" ||
        hash === "#/saved"
      ) {
        return "home";
      }
      if (
        hash &&
        hash !== "#editor" &&
        !hash.startsWith("#editor") &&
        hash !== "#home" &&
        hash !== "#account" &&
        hash !== "#/account" &&
        hash !== "#liked" &&
        hash !== "#/liked" &&
        hash !== "#favorites" &&
        hash !== "#/favorites" &&
        hash !== "#saved" &&
        hash !== "#/saved" &&
        hash !== "#templates" &&
        hash !== "#templates-catalog" &&
        hash !== "#gallery" &&
        hash !== "#canva" &&
        hash !== "#poster-editor" &&
        hash !== "#contact" &&
        hash !== "#/contact" &&
        hash !== "#custom-webapp" &&
        hash !== "#/custom-webapp" &&
        hash !== "#custom-webapplication"
      ) {
        return "not-found";
      }
    }
    return "home";
  }); // "home" | "editor" | "canva" | "swagath" | "princess" | "taj" | "site-user" | "not-found"

  // Listen to hash changes for smooth navigation (redirects cross-app routes to their own ports)
  useEffect(() => {
    const handleHashChange = () => {
      const rawHash = (window.location.hash || "").toLowerCase();
      const hash = rawHash.split("?")[0].replace(/\/+$/, "");
      if (
        hash === "#electro-admin" ||
        hash === "#/electro-admin" ||
        hash === "#store-admin"
      ) {
        setView("electro-admin");
        return;
      }
      if (
        hash === "#admin-panel" ||
        hash === "#/admin-panel" ||
        hash === "#admin" ||
        hash === "#/admin" ||
        hash === "#cms-tracker" ||
        hash === "#/cms-tracker" ||
        hash === "#admin-guard" ||
        hash === "#/admin-guard"
      ) {
        setView("admin-guard");
        return;
      }
      if (
        hash === "#super-admin" ||
        hash === "#/super-admin" ||
        hash === "#root-admin" ||
        hash === "#/root-admin"
      ) {
        const u = getCurrentUser();
        if (u && !u.isGuest && !isSuperAdmin(u)) {
          window.location.replace(getAuthorizedDashboardUrl(u));
        } else {
          window.location.href = getPortalUrl("superadmin");
        }
        return;
      }
      if (
        hash === "#developer" ||
        hash === "#/developer" ||
        hash === "#developer-panel" ||
        hash === "#/developer-panel"
      ) {
        const u = getCurrentUser();
        if (u && !u.isGuest && !isDeveloper(u)) {
          window.location.replace(getAuthorizedDashboardUrl(u));
        } else {
          window.location.href = getPortalUrl("developer");
        }
        return;
      }

      if (hash === "#editor" || hash.startsWith("#editor")) {
        setView("editor");
        return;
      }

      if (hash === "#contact" || hash === "#/contact" || hash === "#custom-webapp" || hash === "#/custom-webapp" || hash === "#custom-webapplication") {
        if (hash.includes("custom")) {
          setContactMode("custom-webapp");
        } else {
          setContactMode("default");
        }
        setView("contact");
      } else if (
        hash === "#store-user" ||
        hash === "#customer-portal" ||
        hash === "#my-store-account" ||
        hash === "#voltix-account" ||
        hash === "#store-customer"
      ) {
        setView("site-user");
      } else if (hash === "#swagath" || hash === "#swagath-clone") {
        setView("swagath");
      } else if (
        hash === "#princess" ||
        hash === "#princess-jewelery" ||
        hash === "#princess-clone"
      ) {
        setView("princess");
      } else if (
        hash === "#taj" ||
        hash === "#taj-dining" ||
        hash === "#tajhotels" ||
        hash === "#taj-clone"
      ) {
        setView("taj");
      } else if (hash === "#account" || hash === "#/account") {
        setView("home");
        setHomeTab("account");
      } else if (
        hash === "#liked" ||
        hash === "#/liked" ||
        hash === "#favorites" ||
        hash === "#/favorites" ||
        hash === "#saved" ||
        hash === "#/saved"
      ) {
        setView("home");
        setHomeTab("favorites");
      } else if (hash === "#canva" || hash === "#poster-editor") {
        setView("home");
        setHomeTab("canva");
      } else if (
        !hash ||
        hash === "#home" ||
        hash === "#templates" ||
        hash === "#templates-catalog" ||
        hash === "#gallery"
      ) {
        setView("home");
        setHomeTab(
          hash === "#templates" ||
          hash === "#templates-catalog" ||
          hash === "#gallery"
            ? "templates"
            : "home"
        );
      } else {
        setView("not-found");
      }
    };

    window.addEventListener("hashchange", handleHashChange);
    return () => window.removeEventListener("hashchange", handleHashChange);
  }, []);
  const [contactMode, setContactMode] = useState("default");
  const [homeTab, setHomeTab] = useState(() => {
    if (typeof window !== "undefined") {
      const rawHash = (window.location.hash || "").toLowerCase();
      const hash = rawHash.split("?")[0].replace(/\/+$/, "");
      if (hash === "#account" || hash === "#/account") return "account";
      if (
        hash === "#liked" ||
        hash === "#/liked" ||
        hash === "#favorites" ||
        hash === "#/favorites" ||
        hash === "#saved" ||
        hash === "#/saved"
      ) {
        return "favorites";
      }
      if (hash === "#canva" || hash === "#poster-editor") return "canva";
      if (
        hash === "#templates" ||
        hash === "#templates-catalog" ||
        hash === "#gallery"
      ) {
        return "templates";
      }
    }
    return "home";
  });

  const [editorData, setEditorData] = useState({
    id: 1,
    siteName: "Untitled site",
    pageTitle: "Your page title",
    heroColor: "#2f3b40",
    heroImage: null,
    blocks: [],
    initialSiteBgColor: "#ffffff",
    returnView: "home",
  });
  const [canvaData, setCanvaData] = useState(null);

  // Hydrate initial active site from MongoDB if authenticated, and run verified migration
  useEffect(() => {
    if (getStoredAccessToken()) {
      runBrowserToMongoMigration().catch(() => {});
      apiGet("/api/sites")
        .then((res) => {
          if (res?.success && Array.isArray(res.sites) && res.sites.length > 0) {
            const first = res.sites[0];
            setEditorData((prev) =>
              prev.id === 1 && prev.blocks.length === 0
                ? {
                    ...(first.clientData || {}),
                    ...first,
                    id: first.clientId && /^\d+$/.test(first.clientId) ? Number(first.clientId) : first.clientId || first._id,
                    _mongoId: first._id,
                    siteName: first.title || first.siteName || "Untitled site",
                    blocks: first.blocks || [],
                    returnView: "home",
                  }
                : prev
            );
          }
        })
        .catch(() => {});
    }
  }, []);

  const openEditor = (data) => {
    const origin = view !== "editor" ? view : "home";
    const normalizedData = data
      ? {
          ...data,
          id: data.id,
          siteName: data.siteName || data.title || "Untitled site",
          title: data.title || data.siteName || "Untitled site",
          pageTitle: data.pageTitle || "",
          heroColor: data.heroColor || "#2f3b40",
          heroImage: data.heroImage || null,
          heroVideo: data.heroVideo || null,
          blocks: data.blocks || [],
          initialSiteBgColor: data.initialSiteBgColor || data.siteBgColor || "#ffffff",
          templateId: data.templateId || null,
          returnView: data.returnView || origin,
        }
      : {
          id: Date.now(),
          siteName: "Untitled site",
          pageTitle: "Your page title",
          heroColor: "#2f3b40",
          heroImage: null,
          blocks: [],
          initialSiteBgColor: "#ffffff",
          returnView: origin,
        };

    setEditorData(normalizedData);
    try {
      sessionStorage.setItem("sites_clone_current_editor_site", JSON.stringify(normalizedData));
    } catch {}
    if (typeof window !== "undefined") {
      window.location.hash = `#editor?id=${normalizedData.id}`;
    }
    setView("editor");
  };

  const openCanvaEditor = (data) => {
    setCanvaData(data);
    setView("canva");
  };

  // Global Platform Lockdown & Maintenance Break Check synced with MongoDB (/api/settings/public)
  const [isLockedDown, setIsLockedDown] = useState(false);

  useEffect(() => {
    const syncPublicSettings = () => {
      apiGet("/api/settings/public")
        .then((res) => {
          if (res?.success) {
            publicPlatformSettingsCache = {
              platformLockdown: Boolean(res.platformLockdown || res.maintenanceMode),
              siteAvailability: res.siteAvailability || {},
            };
            setIsLockedDown(publicPlatformSettingsCache.platformLockdown);
          }
        })
        .catch(() => {});
    };
    syncPublicSettings();
    const handleVisibility = () => {
      if (document.visibilityState === "visible") syncPublicSettings();
    };
    const handleLockdownEvent = (e) => {
      if (e.detail?.lockdown !== undefined) setIsLockedDown(Boolean(e.detail.lockdown));
      else syncPublicSettings();
    };
    const pollId = setInterval(syncPublicSettings, 15000);
    window.addEventListener("focus", syncPublicSettings);
    document.addEventListener("visibilitychange", handleVisibility);
    window.addEventListener("cms_maintenance_lockdown_changed", handleLockdownEvent);
    window.addEventListener("cms_site_status_changed", syncPublicSettings);
    return () => {
      clearInterval(pollId);
      window.removeEventListener("focus", syncPublicSettings);
      document.removeEventListener("visibilitychange", handleVisibility);
      window.removeEventListener("cms_maintenance_lockdown_changed", handleLockdownEvent);
      window.removeEventListener("cms_site_status_changed", syncPublicSettings);
    };
  }, []);

  if (isLockedDown) {
    return (
      <ErrorBoundary onReset={() => setView("home")}>
        <PlatformLockdownNotice />
      </ErrorBoundary>
    );
  }

  // Global Offline Experience: Show Apollo 8 Offline Earthrise whenever network is lost
  if (!isOnline) {
    return (
      <ErrorBoundary onReset={() => setView("home")}>
        <OfflineEarthrise
          isChecking={isChecking}
          onRetry={checkConnection}
          onHome={() => {
            if (typeof window !== "undefined") window.location.hash = "";
            setView("home");
          }}
          homeHref="/"
          appName="CMS Platform"
        />
        <GooeyToaster position="top-left" showProgress closeButton="top-left" />
      </ErrorBoundary>
    );
  }

  // ── DYNAMIC SUBDOMAIN ROUTING (Wildcard, *.localhost, and ?site= fallback) ──
  const activeSubdomain = getSubdomainFromUrl();
  if (activeSubdomain && view !== "site-user") {
    return (
      <ErrorBoundary isPublicView={true} showHome={false} onReset={() => { window.location.href = window.location.origin; }}>
        <PublishedSiteViewer
          subdomain={activeSubdomain}
          onExit={() => {
            window.location.href = window.location.origin;
          }}
        />
        <GooeyToaster position="top-left" showProgress closeButton="top-left" />
      </ErrorBoundary>
    );
  }

  if (activeSubdomain && view === "site-user") {
    return (
      <ErrorBoundary onReset={() => { window.location.hash = ""; }}>
        <Suspense
          fallback={
            <LazyLoader
              message="Loading Store Customer Portal..."
              subtitle="Retrieving purchase history, active warranties and VIP loyalty rewards..."
            />
          }
        >
          <StoreCustomerPortal
            onBackToStorefront={() => {
              if (typeof window !== "undefined") window.location.hash = "";
              setView("home");
            }}
            onOpenStoreAdmin={() => {
              if (typeof window !== "undefined") {
                window.location.href = getPortalUrl("admin");
              }
            }}
            siteTitle={`${activeSubdomain.charAt(0).toUpperCase()}${activeSubdomain.slice(1)} Storefront`}
          />
        </Suspense>
        <GooeyToaster position="top-left" showProgress closeButton="top-left" />
      </ErrorBoundary>
    );
  }

  return (
    <ErrorBoundary onReset={() => setView("home")}>
      
      <div className="relative min-h-screen">
        {/* Lazy-loaded View Rendering with Suspense */}
        <div>
          {view === "editor" && (
            <Suspense
              fallback={
                <LazyLoader
                  message="Loading Website Editor..."
                  subtitle="Setting up page canvas, responsive grid and design controls..."
                />
              }
            >
              <Editor
                siteId={editorData?.id}
                onBack={() => {
                  if (typeof window !== "undefined") window.location.hash = "#home";
                  setView(editorData?.returnView || "home");
                }}
                initialSiteName={editorData?.siteName || editorData?.title || "Untitled site"}
                initialPageTitle={editorData?.pageTitle}
                initialHeroColor={editorData?.heroColor}
                initialHeroImage={editorData?.heroImage}
                initialHeroVideo={editorData?.heroVideo || null}
                initialBlocks={editorData?.blocks || []}
                initialLogo={editorData?.initialLogo ?? editorData?.logo}
                initialHeaderData={editorData?.initialHeaderData ?? editorData?.headerData ?? null}
                initialSiteBgColor={editorData?.initialSiteBgColor || editorData?.siteBgColor || "#ffffff"}
                initialCartBgColor={editorData?.cartBg || editorData?.cartBgColor || ""}
                initialCartTextColor={editorData?.cartText || editorData?.cartTextColor || ""}
                initialTemplateId={editorData?.templateId || null}
                initialPreviewMode={!!editorData?.startInPreview}
                onExitPreview={editorData?.startInPreview ? () => setView(editorData?.returnView || "home") : null}
              />
            </Suspense>
          )}

          {view === "canva" && (
            <Suspense
              fallback={
                <LazyLoader
                  message="Loading Poster Studio..."
                  subtitle="Loading canvas artboard, sticker library and vector elements..."
                />
              }
            >
              <CanvaEditor
                onBack={() => {
                  setHomeTab("canva");
                  if (typeof window !== "undefined") {
                    window.location.hash = "#poster-editor";
                  }
                  setView("home");
                }}
                initialTemplate={canvaData}
              />
            </Suspense>
          )}

          {view === "swagath" && (
            isSiteDisabled("swagath") ? (
              <SuspendedSiteNotice
                siteName="Swagath Seafood & Coastal"
                onBackToDashboard={() => {
                  if (typeof window !== "undefined") window.location.hash = "";
                  setView("home");
                }}
              />
            ) : (
              <Suspense
                fallback={
                  <LazyLoader
                    message="Loading Swagath Authentic Clone..."
                    subtitle="Preparing authentic coastal delicacies and heritage private dining..."
                  />
                }
              >
                <SwagathClonePage
                  onBackToDashboard={() => {
                    if (typeof window !== "undefined") window.location.hash = "";
                    setView("home");
                  }}
                />
              </Suspense>
            )
          )}

          {view === "princess" && (
            isSiteDisabled("princess-jewelery") ? (
              <SuspendedSiteNotice
                siteName="Princess Luxury Jewels"
                onBackToDashboard={() => {
                  if (typeof window !== "undefined") window.location.hash = "";
                  setView("home");
                }}
              />
            ) : (
              <Suspense
                fallback={
                  <LazyLoader
                    message="Loading Princess Luxury Bridal Clone..."
                    subtitle="Adorning royal temple harams, kundan chokers and bridal rental sanctuaries..."
                  />
                }
              >
                <PrincessClonePage
                  onBackToDashboard={() => {
                    if (typeof window !== "undefined") window.location.hash = "";
                    setView("home");
                  }}
                />
              </Suspense>
            )
          )}

          {view === "taj" && (
            isSiteDisabled("taj-dining") ? (
              <SuspendedSiteNotice
                siteName="Taj Dining Heritage Landmark"
                onBackToDashboard={() => {
                  if (typeof window !== "undefined") window.location.hash = "";
                  setView("home");
                }}
              />
            ) : (
              <Suspense
                fallback={
                  <LazyLoader
                    message="Loading Taj Dining Experience..."
                    subtitle="Curating regal palace banquets, master chef creations and signature dining landmarks..."
                  />
                }
              >
                <TajDiningClonePage
                  onBackToDashboard={() => {
                    if (typeof window !== "undefined") window.location.hash = "";
                    setView("home");
                  }}
                />
              </Suspense>
            )
          )}

          {/* Admin Protected Route Guard (Guards access to Admin Panel Port 5174) */}
          {view === "admin-guard" && (
            <ProtectedRoute
              portalName="Admin Console"
              portalDescription="Sign in with Admin credentials to access the Admin Panel and Multi-Site Manager."
              allowedRoles={["Admin"]}
              onBackToPublic={() => {
                if (typeof window !== "undefined") window.location.hash = "";
                setView("home");
              }}
            >
              {({ user, onLogout }) => (
                <div className="min-h-screen bg-[#edf1f5] text-[#0f172a] flex flex-col items-center justify-center p-4 sm:p-6 font-sans relative overflow-hidden select-none">
                  {/* Background mesh grid */}
                  <div
                    className="absolute inset-0 opacity-[0.04] pointer-events-none"
                    style={{
                      backgroundImage:
                        "linear-gradient(to right, #0f172a 1px, transparent 1px), linear-gradient(to bottom, #0f172a 1px, transparent 1px)",
                      backgroundSize: "32px 32px",
                    }}
                  />

                  <div className="relative z-10 w-full max-w-lg bg-white border border-[#d8e1ea] rounded-3xl p-6 sm:p-8 shadow-2xl text-center">
                    <div className="w-16 h-16 mx-auto rounded-2xl bg-[#18181b] flex items-center justify-center mb-5 text-white shadow-md">
                      <ShieldCheck className="w-8 h-8 text-emerald-400" />
                    </div>

                    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-emerald-50 text-emerald-700 border border-emerald-200 mb-3">
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Admin Verified & Authenticated</span>
                    </div>

                    <h2 className="text-2xl font-black text-[#0f172a] tracking-tight mb-2">
                      Welcome, {user?.name || "Administrator"}
                    </h2>

                    <p className="text-xs sm:text-sm text-[#64748b] mb-6 leading-relaxed">
                      Your session is verified with the role{" "}
                      <strong className="text-[#0f172a] font-semibold">{user?.role}</strong> ({user?.email}).
                      You are authorized to enter the Marqwon Admin Panel.
                    </p>

                    <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl mb-6 text-left flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-9 h-9 rounded-xl bg-gradient-to-tr ${
                            user?.avatarBg || "from-slate-700 to-slate-900"
                          } text-white flex items-center justify-center text-xs font-black shadow-xs`}
                        >
                          {user?.initials || "AD"}
                        </div>
                        <div>
                          <div className="text-xs font-bold text-[#0f172a]">{user?.name}</div>
                          <div className="text-[11px] text-[#64748b]">{user?.department || "Platform Administration"}</div>
                        </div>
                      </div>
                      <span className="text-[10px] font-bold uppercase px-2.5 py-1 rounded-lg bg-emerald-100/80 text-emerald-800 border border-emerald-200">
                        Active Session
                      </span>
                    </div>

                    <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                      <button
                        type="button"
                        onClick={() => {
                          if (typeof window !== "undefined") {
                            window.location.hash = "#electro-admin";
                            setView("electro-admin");
                          }
                        }}
                        className="w-full sm:flex-1 flex items-center justify-center gap-2 px-6 py-3 rounded-2xl bg-cyan-600 hover:bg-cyan-700 text-white font-bold text-xs tracking-wide shadow-md transition-all cursor-pointer"
                      >
                        <ShoppingBag className="w-4 h-4 text-white" />
                        <span>Store Orders & Admin</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          if (typeof window !== "undefined") {
                            window.location.href = getPortalUrl("admin");
                          }
                        }}
                        className="w-full sm:flex-1 flex items-center justify-center gap-2 px-6 py-3 rounded-2xl bg-[#18181b] hover:bg-black text-white font-bold text-xs tracking-wide shadow-md transition-all cursor-pointer"
                      >
                        <span>Launch Admin Console</span>
                        <ExternalLink className="w-4 h-4 text-emerald-400" />
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          if (typeof window !== "undefined") window.location.hash = "";
                          setView("home");
                        }}
                        className="w-full sm:w-auto px-4 py-3 rounded-2xl bg-slate-100 hover:bg-slate-200 text-[#0f172a] font-semibold text-xs transition-all cursor-pointer"
                      >
                        Back to Store
                      </button>

                      <button
                        type="button"
                        onClick={onLogout}
                        title="Sign Out"
                        className="w-full sm:w-auto p-3 rounded-2xl border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 font-semibold text-xs transition-all cursor-pointer flex items-center justify-center"
                      >
                        <LogOut className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </ProtectedRoute>
          )}

          {view === "electro-admin" && (
            <Suspense
              fallback={
                <LazyLoader
                  message="Loading Electronics Admin Panel..."
                  subtitle="Retrieving customer database, warranty records and order queue..."
                />
              }
            >
              <ElectroStoreAdminPanel
                onClose={() => {
                  if (typeof window !== "undefined") window.location.hash = "";
                  setView("home");
                }}
                initialTab="orders"
                siteTitle="Voltix Electronics Flagship"
              />
            </Suspense>
          )}

          {view === "site-user" && (
            <Suspense
              fallback={
                <LazyLoader
                  message="Loading Voltix Customer Portal..."
                  subtitle="Retrieving purchase history, active warranties and VIP loyalty rewards..."
                />
              }
            >
              <StoreCustomerPortal
                onBackToStorefront={() => {
                  if (typeof window !== "undefined") window.location.hash = "";
                  setView("home");
                }}
                onOpenStoreAdmin={() => {
                  if (typeof window !== "undefined") {
                    window.location.hash = "#admin-panel";
                    setView("admin-guard");
                  }
                }}
                siteTitle="Voltix Electronics Flagship"
              />
            </Suspense>
          )}

                    {view === "contact" && (
            <Suspense
              fallback={
                <LazyLoader
                  message="Loading Contact..."
                  subtitle="Connecting with MarqWon team..."
                />
              }
            >
              <ContactPage
                mode={contactMode}
                onBackToHome={() => {
                  if (typeof window !== "undefined") window.location.hash = "";
                  setView("home");
                }}
              />
            </Suspense>
          )}

          {view === "home" && (
            <Suspense
              fallback={
                <LazyLoader
                  message="Loading MarqWon Experience..."
                  subtitle="Curating templates, live storefronts and design suite..."
                />
              }
            >
              <Home
                onOpenEditor={openEditor}
                onOpenContact={(mode = "default") => {
                  setContactMode(mode);
                  if (typeof window !== "undefined") window.location.hash = mode === "custom-webapp" ? "#custom-webapp" : "#contact";
                  setView("contact");
                }}
                onOpenCanvaEditor={openCanvaEditor}
                onOpenSettings={(tab = "dashboard") => {
                  if (typeof window !== "undefined") {
                    if (tab === "electro-admin" || tab === "store-admin" || tab === "cms-tracker" || tab === "products" || tab === "inventory") {
                      const user = getCurrentUser();
                      const isAdmin = user && !user.isGuest && ["Super Admin", "Admin", "Site Admin"].includes(user.role);
                      if (isAdmin) {
                        window.location.href = getPortalUrl("admin", `#${tab}`);
                      } else {
                        window.location.hash = "#admin-panel";
                        setView("admin-guard");
                      }
                    } else {
                      window.location.href = getPortalUrl("superadmin", `#${tab}`);
                    }
                  }
                }}
                initialPage={homeTab}
                onPageChange={setHomeTab}
              />
            </Suspense>
          )}
          {view === "not-found" && (
            <NotFoundEarthrise
              onHome={() => {
                if (typeof window !== "undefined") window.location.hash = "";
                setView("home");
              }}
              homeHref="/"
            />
          )}
        </div>
      </div>
      <GooeyToaster position="top-left" showProgress closeButton="top-left" />
    </ErrorBoundary>
  );
}