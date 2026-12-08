import React, { useState, useEffect, lazy, Suspense } from "react";
import {
  ShoppingBag,
  ExternalLink,
  Globe,
  LogOut,
  ShieldCheck,
} from "lucide-react";
import { GooeyToaster } from "goey-toast";
import "goey-toast/styles.css";
import "./utils/toast.js";
import {
  getCurrentUser,
  logoutAdmin,
  subscribeAdminAuth,
  hydrateUnifiedSession,
} from "./utils/adminAuth.js";
import { initBootstrapTooltips } from "./components/BootstrapTooltip.jsx";
import LazyLoader from "./components/LazyLoader.jsx";
import ErrorBoundary from "./components/ErrorBoundary.jsx";
import OfflineEarthrise from "./components/OfflineEarthrise.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import { useOnlineStatus } from "@shared/utils/useOnlineStatus.js";
import { useScrollCraft, ScrollLetterReveal } from "@shared/scrollcraft";
import { getPortalUrl } from "@shared/utils/portalUrls.js";
import { MusicPlayerProvider } from "./context/MusicPlayerContext.jsx";

// Code-split the CMS Tracker Portal
const CMSTrackerPortal = lazy(() =>
  import("./components/CMSTrackerPortal.jsx")
);

export default function AdminApp() {
  const [currentUser, setCurrentUser] = useState(() => getCurrentUser());

  // Global offline detection
  const { isOnline, isChecking, checkConnection } = useOnlineStatus();

  // Initialize Lenis Smooth Scroll & ScrollCraft kinetic letter reveal runtime
  useScrollCraft();

  // Initialize tooltips
  useEffect(() => {
    const cleanup = initBootstrapTooltips();
    return () => {
      if (cleanup) cleanup();
    };
  }, []);

  // Subscribe to real-time authentication updates
  useEffect(() => {
    hydrateUnifiedSession();
    const unsub = subscribeAdminAuth((user) => {
      setCurrentUser(user);
    });
    return unsub;
  }, []);

  const handleReturnToMainApp = () => {
    if (typeof window !== "undefined") {
      window.location.href = getPortalUrl("frontend");
    }
  };

  const handleOpenSuperAdmin = () => {
    if (typeof window !== "undefined") {
      window.location.href = getPortalUrl("superadmin");
    }
  };

  const handleOpenEditor = () => {
    if (typeof window !== "undefined") {
      window.open(getPortalUrl("frontend", "#editor"), "_blank");
    }
  };

  const handleOpenCanvaEditor = () => {
    if (typeof window !== "undefined") {
      window.open(getPortalUrl("frontend", "#canva"), "_blank");
    }
  };

  const handleLogout = () => {
    logoutAdmin();
  };

  return (
    <ErrorBoundary>
      <MusicPlayerProvider>
        {!isOnline ? (
          <OfflineEarthrise
            isChecking={isChecking}
            onRetry={checkConnection}
            onHome={() => {
              if (typeof window !== "undefined") window.location.hash = "";
            }}
            homeHref={getPortalUrl("admin")}
            appName="Admin Panel"
          />
        ) : (
          <ProtectedRoute
            portalName="Admin Console"
            portalDescription="Sign in with Admin credentials to manage websites, store catalogues, orders, and telemetry."
            allowedRoles={["Admin"]}
            onBackToPublic={handleReturnToMainApp}
          >
            {({ user, onLogout }) => (
              <div className="min-h-screen bg-[#edf1f5] text-[#0f172a] flex flex-col font-sans antialiased selection:bg-[#18181b] selection:text-white admin-theme">
                {/* Scroll-Craft Top Scroll Indicator */}
                <div className="sc-scroll-indicator" />

                {/* ─────────────────────────────────────────────────────────────
                    ADMIN PANEL MASTER TOPBAR (Claymorphism + Anti-AI Slop)
                   ───────────────────────────────────────────────────────────── */}
                <header className="sticky top-0 z-50 bg-[#edf1f5]/90 backdrop-blur-md text-[#0f172a] border-b border-[#d8e1ea]">
                  <div className="max-w-[1920px] mx-auto px-3 sm:px-4 py-2 sm:py-2.5 flex items-center justify-between gap-2 sm:gap-4">
                    {/* Admin Brand */}
                    <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
                      <div
                        className="w-8 h-8 rounded-xl bg-[#18181b] flex items-center justify-center font-semibold text-white text-xs shadow-sm shrink-0"
                        style={{
                          boxShadow:
                            "3px 3px 7px rgba(160, 175, 195, 0.4), inset 1px 1px 2px rgba(255,255,255,0.3)",
                        }}
                      >
                        <ShoppingBag className="w-4 h-4 text-white" />
                      </div>
                      <div className="flex flex-col min-w-0">
                        <div className="flex items-center gap-2">
                          <ScrollLetterReveal
                            as="span"
                            text="Admin Panel"
                            className="font-semibold text-xs md:text-sm tracking-tight text-[#0f172a]"
                            mode="words"
                          />
                        </div>
                        <span className="hidden sm:block text-[11px] text-[#64748b] truncate">
                          Multi-Website Registry, Orders, Catalog CRM & Analytics
                        </span>
                      </div>
                    </div>

                    {/* Cross-App Navigation & User Actions */}
                    <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
                      {/* Link to Main Storefront */}
                      <button
                        type="button"
                        onClick={handleReturnToMainApp}
                        title="Launch the Main Website Storefront & Template Editor"
                        className="flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3 py-1.5 text-xs font-medium clay-btn text-[#0f172a] cursor-pointer"
                      >
                        <Globe className="w-3.5 h-3.5 text-[#0f172a]" />
                        <span className="hidden sm:inline">Main Website</span>
                        <ExternalLink className="w-3 h-3 text-[#64748b]" />
                      </button>

                      {/* Active Authenticated Admin Persona Badge */}
                      {user && !user.isGuest && (
                        <div className="flex items-center gap-1.5 sm:gap-2 pl-1.5 sm:pl-2 border-l border-[#d8e1ea]">
                          <div className="flex items-center gap-2 px-2 sm:px-2.5 py-1 rounded-xl bg-white border border-[#d8e1ea] shadow-2xs">
                            <div
                              className={`w-5 h-5 rounded-md bg-gradient-to-tr ${
                                user.avatarBg || "from-slate-700 to-slate-900"
                              } text-white flex items-center justify-center text-[10px] font-bold shrink-0`}
                            >
                              {user.initials || "AD"}
                            </div>
                            <div className="hidden sm:flex flex-col text-left">
                              <span className="text-[11px] font-bold text-[#0f172a] leading-tight truncate max-w-[110px]">
                                {user.name}
                              </span>
                              <span className="text-[9px] text-[#64748b] leading-tight font-medium">
                                {user.role}
                              </span>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={onLogout || handleLogout}
                            title="Sign out of Admin Console"
                            className="p-1.5 rounded-xl text-[#64748b] hover:text-rose-600 hover:bg-rose-50 border border-transparent hover:border-rose-200 transition-colors cursor-pointer"
                          >
                            <LogOut className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </header>

                {/* ─────────────────────────────────────────────────────────────
                    CMS TRACKER & ADMIN COMPONENT
                   ───────────────────────────────────────────────────────────── */}
                <main className="flex-1 flex flex-col bg-[#edf1f5]">
                  <Suspense
                    fallback={
                      <LazyLoader
                        message="Loading Admin Panel..."
                        subtitle="Syncing multi-store catalogues, order pipelines and customer telemetry..."
                      />
                    }
                  >
                    <CMSTrackerPortal
                      onBackToHome={handleReturnToMainApp}
                      onOpenEditor={handleOpenEditor}
                      onOpenCanvaEditor={handleOpenCanvaEditor}
                    />
                  </Suspense>
                </main>
              </div>
            )}
          </ProtectedRoute>
        )}
        <GooeyToaster position="top-left" showProgress closeButton="top-left" />
      </MusicPlayerProvider>
    </ErrorBoundary>
  );
}
