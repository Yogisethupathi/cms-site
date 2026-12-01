import React, { useState, useEffect, lazy, Suspense } from "react";
import {
  ShieldCheck,
  ShoppingBag,
  ExternalLink,
  Zap,
  Globe,
  SlidersHorizontal,
} from "lucide-react";
import { GooeyToaster } from "goey-toast";
import "goey-toast/styles.css";
import "./utils/toast.js";
import {
  getCurrentUser,
  isSuperAdmin,
  subscribeAdminAuth,
  hydrateUnifiedSession,
} from "./utils/adminAuth.js";
import { initBootstrapTooltips } from "./components/BootstrapTooltip.jsx";
import LazyLoader from "./components/LazyLoader.jsx";
import ErrorBoundary from "./components/ErrorBoundary.jsx";
import OfflineEarthrise from "./components/OfflineEarthrise.jsx";
import { useOnlineStatus } from "@shared/utils/useOnlineStatus.js";
import { useScrollCraft } from "@shared/scrollcraft";
import { getPortalUrl } from "@shared/utils/portalUrls.js";

// Code-split the Platform Super Admin Portal
const AdminPortal = lazy(() =>
  import("./components/AdminPortal.jsx")
);

export default function SuperAdminApp() {
  const [currentUser, setCurrentUser] = useState(() => getCurrentUser());
  const userIsSuperAdmin = isSuperAdmin(currentUser);

  // Global offline detection
  const { isOnline, isChecking, checkConnection } = useOnlineStatus();

  // Initialize Lenis Smooth Scroll & ScrollCraft kinetic animations
  useScrollCraft();

  // Initialize tooltips & sync unified session
  useEffect(() => {
    hydrateUnifiedSession();
    const unsub = subscribeAdminAuth((user) => {
      setCurrentUser(user);
    });
    const cleanup = initBootstrapTooltips();
    return () => {
      unsub();
      if (cleanup) cleanup();
    };
  }, []);

  const handleReturnToMainApp = () => {
    if (typeof window !== "undefined") {
      window.location.href = getPortalUrl("frontend");
    }
  };

  const handleOpenAdminPanel = () => {
    if (typeof window !== "undefined") {
      window.location.href = getPortalUrl("admin");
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

  return (
    <ErrorBoundary>
      {!isOnline ? (
        <OfflineEarthrise
          isChecking={isChecking}
          onRetry={checkConnection}
          onHome={() => {
            if (typeof window !== "undefined") window.location.hash = "";
          }}
          homeHref={getPortalUrl("superadmin")}
          appName="Super Admin Command Console"
        />
      ) : (
        <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans antialiased selection:bg-blue-600 selection:text-white">
          {/* ScrollCraft Top Indicator */}
          <div className="sc-scroll-indicator" />

          {/* ─────────────────────────────────────────────────────────────
              SUPER ADMIN CONSOLE COMPONENT
             ───────────────────────────────────────────────────────────── */}
          <main className="flex-1 flex flex-col bg-slate-50">
            <Suspense
              fallback={
                <LazyLoader
                  message="Loading Super Admin Command Center..."
                  subtitle="Initializing platform security matrices, live site availability monitors and telemetry..."
                />
              }
            >
              <AdminPortal
                initialTab="dashboard"
                onBackToHome={handleReturnToMainApp}
                onOpenEditor={handleOpenEditor}
                onOpenCanvaEditor={handleOpenCanvaEditor}
              />
            </Suspense>
          </main>
        </div>
      )}
      <GooeyToaster position="top-left" showProgress closeButton="top-left" />
    </ErrorBoundary>
  );
}
