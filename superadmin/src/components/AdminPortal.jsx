import React, { useState, useEffect, useMemo, lazy, Suspense } from "react";
import { apiGet } from "@shared/utils/apiClient.js";
import { getPortalUrl } from "@shared/utils/portalUrls.js";
import {
  getCurrentAdmin,
  getCurrentUser,
  isSuperAdmin,
  getAuthorizedDashboardUrl,
  hydrateUnifiedSession,
  logoutAdmin,
  subscribeAdminAuth,
} from "../utils/adminAuth.js";
import AdminLoginPage from "./AdminLoginPage.jsx";
import AdminSidePanel from "./AdminSidePanel.jsx";
import AdminDashboardOverview from "./AdminDashboardOverview.jsx";
import CMSCustomersView from "./CMSCustomersView.jsx";
import FeedbackManagementView from "./FeedbackManagementView.jsx";
import ContactInquiriesView from "./ContactInquiriesView.jsx";
import LazyLoader from "./LazyLoader.jsx";
import NotFoundEarthrise from "./NotFoundEarthrise.jsx";
import { toast } from "../utils/toast.js";
import {
  PanelLeft,
  ShieldCheck,
  ShieldAlert,
  KeyRound,
  ArrowLeft,
  Bell,
  Search,
  ExternalLink,
  Download,
  LogOut,
  Zap,
  Clock,
  ChevronRight,
  Layers,
  Store,
  Globe,
  ShoppingBag,
} from "lucide-react";
import { ScrollLetterReveal } from "@shared/scrollcraft";

// Code-split heavy subpanels
const SettingsPage = lazy(() => import("./SettingsPage.jsx"));

export default function AdminPortal({
  initialTab = "dashboard",
  onBackToHome,
  onOpenEditor,
  onOpenCanvaEditor,
}) {
  // Authentication session state - checked strictly for Super Admin
  const [currentAdmin, setCurrentAdmin] = useState(() => getCurrentUser());
  const [showDirectLogin, setShowDirectLogin] = useState(false);
  const [isCheckingSession, setIsCheckingSession] = useState(() => {
    const initial = getCurrentUser();
    return !initial || Boolean(initial.isGuest);
  });

  useEffect(() => {
    let active = true;
    hydrateUnifiedSession()
      .then((user) => {
        if (!active) return;
        if (user) {
          setCurrentAdmin(user);
          setShowDirectLogin(false);
        }
      })
      .finally(() => {
        if (active) setIsCheckingSession(false);
      });
    return () => {
      active = false;
    };
  }, []);

  // Helper to resolve route from hash
  const resolveTabFromHash = (hash) => {
    if (
      hash === "#electro-admin" ||
      hash === "#electronics-admin" ||
      hash === "#cms-tracker" ||
      hash === "#admin-panel" ||
      hash === "#/admin-panel"
    ) {
      if (typeof window !== "undefined") {
        window.location.href = getPortalUrl("admin");
      }
      return "dashboard";
    }
    if (!hash || hash === "#" || hash === "#dashboard") {
      return "dashboard";
    }
    if (hash === "#super-admin" || hash === "#admin" || hash === "#root-admin") {
      return "super-admin";
    }
    if (hash === "#feedback" || hash === "#user-feedback" || hash === "#reviews") return "feedback";
    if (hash === "#inquiries" || hash === "#contact-inquiries" || hash === "#submissions" || hash === "#contact-submissions" || hash === "#leads") return "inquiries";
    if (hash === "#customers" || hash === "#clients") return "customers";
    if (hash === "#users" || hash === "#roles") return "users";
    if (hash === "#sites") return "sites";
    if (hash === "#site-controls" || hash === "#site-availability") return "site-controls";
    if (hash === "#security") return "security";
    if (hash === "#audit" || hash === "#logs" || hash === "#audit-logs") return "audit";
    if (hash === "#backup") return "backup";
    if (hash === "#theme") return "theme";
    if (hash === "#general" || hash === "#settings") return "general";
    return "not-found";
  };

  // Active navigation tab
  const [activeTab, setActiveTab] = useState(() => {
    if (typeof window !== "undefined") {
      return resolveTabFromHash(window.location.hash);
    }
    return initialTab;
  });

  // Responsive sidebar collapse state
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [logoutModalOpen, setLogoutModalOpen] = useState(false);

  // Sync tab with URL hash change
  useEffect(() => {
    const handleHashChange = () => {
      setActiveTab(resolveTabFromHash(window.location.hash));
    };
    window.addEventListener("hashchange", handleHashChange);
    return () => window.removeEventListener("hashchange", handleHashChange);
  }, []);

  // Subscribe to real-time auth changes
  useEffect(() => {
    const unsub = subscribeAdminAuth((user) => {
      setCurrentAdmin(user);
    });
    return unsub;
  }, []);

  // Update hash when active tab changes
  const handleSelectTab = (tabId) => {
    if (tabId === "cms-tracker" || tabId === "electro-admin" || tabId === "admin-panel") {
      if (typeof window !== "undefined") {
        window.location.href = getPortalUrl("admin");
      }
      return;
    }
    setActiveTab(tabId);
    if (typeof window !== "undefined") {
      if (tabId === "dashboard" || tabId === "super-admin") {
        window.location.hash = "#super-admin";
      } else {
        window.location.hash = `#${tabId}`;
      }
    }
  };

  // Keyboard shortcut Ctrl+B for toggling sidebar
  useEffect(() => {
    const handleKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "b") {
        e.preventDefault();
        setIsSidebarCollapsed((prev) => !prev);
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, []);

  // Logout handler
  const handleConfirmLogout = () => {
    logoutAdmin();
    setLogoutModalOpen(false);
    toast.info("Signed out of administrative console.");
  };

  // Export system snapshot from MongoDB APIs
  const handleExportBackup = async () => {
    try {
      const [settingsRes, usersRes, sitesRes] = await Promise.allSettled([
        apiGet("/api/superadmin/settings"),
        apiGet("/api/superadmin/users?limit=100"),
        apiGet("/api/superadmin/sites?limit=100"),
      ]);

      const payload = {
        exportedAt: new Date().toISOString(),
        version: "5.4.0-marqwon-enterprise",
        admin: currentAdmin?.email,
        settings: settingsRes.status === "fulfilled" ? settingsRes.value?.settings || {} : {},
        users: usersRes.status === "fulfilled" ? usersRes.value?.users || [] : [],
        sites: sitesRes.status === "fulfilled" ? sitesRes.value?.sites || [] : [],
      };

      const blob = new Blob([JSON.stringify(payload, null, 2)], {
        type: "application/json",
      });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `marqwon-admin-snapshot-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      toast.success("Admin system snapshot exported from MongoDB!");
    } catch (e) {
      toast.error("Failed to export backup: " + e.message);
    }
  };

  // Dynamic Page Title
  const pageTitle = useMemo(() => {
    switch (activeTab) {
      case "dashboard":
        return "Platform Command Dashboard";
      case "super-admin":
        return "Super Admin Console & Switches";
      case "electro-admin":
        return "Voltix Electronics Store Portal";
      case "sites":
        return "Sites Registry & Deployments";
      case "site-controls":
        return "Site Availability & Access Controls";
      case "feedback":
        return "User Feedback & Satisfaction Telemetry";
      case "inquiries":
        return "Contact Inquiries & Form Submissions";
      case "customers":
        return "Registered Customers & Accounts";
      case "users":
      case "roles":
        return "Users & Roles";
      case "security":
        return "Security, 2FA & Master Keys";
      case "audit":
      case "logs":
        return "Audit Logs";
      case "backup":
        return "Disaster Recovery & Snapshots";
      case "general":
        return "General Platform Settings";
      default:
        return "Admin Console";
    }
  }, [activeTab]);

  // Super Admin Authorization Verification
  const isAuthorized = isSuperAdmin(currentAdmin);
  const isAuthenticated = Boolean(currentAdmin && !currentAdmin.isGuest);

  // Auto-redirect unauthorized logged-in users (e.g. Admin or Developer) to their own authorized dashboard
  useEffect(() => {
    if (!isCheckingSession && isAuthenticated && !isAuthorized && !showDirectLogin && typeof window !== "undefined") {
      toast.error("Access Denied: Super Admin role required. Redirecting to your dashboard...");
      const timer = setTimeout(() => {
        window.location.replace(getAuthorizedDashboardUrl(currentAdmin));
      }, 900);
      return () => clearTimeout(timer);
    }
  }, [isCheckingSession, isAuthenticated, isAuthorized, showDirectLogin, currentAdmin]);

  if (isCheckingSession && !isAuthenticated && !showDirectLogin) {
    return (
      <div className="min-h-screen w-full bg-slate-50 flex items-center justify-center p-6 font-sans">
        <div className="flex flex-col items-center gap-3 text-slate-600">
          <div className="w-7 h-7 border-2 border-slate-300 border-t-slate-900 rounded-full animate-spin" />
          <p className="text-xs font-semibold">Verifying Super Admin session...</p>
        </div>
      </div>
    );
  }

  // If user wants to log in or is not logged in / Guest, show Super Admin Login Page
  if (showDirectLogin || !currentAdmin || currentAdmin.isGuest) {
    return (
      <AdminLoginPage
        requireSuperAdmin={true}
        onLoginSuccess={(user) => {
          if (!isSuperAdmin(user)) {
            toast.error("Access Denied: This account is not a Super Admin.");
            return;
          }
          setCurrentAdmin(user);
          setShowDirectLogin(false);
        }}
        onCancel={onBackToHome}
        siteTitle="Marqwon Super Admin Console"
      />
    );
  }

  // If user is authenticated with another role (e.g. Admin or Developer), show 403 Forbidden Gate and redirect
  if (!isAuthorized) {
    const targetDashboard = getAuthorizedDashboardUrl(currentAdmin);
    return (
      <div className="min-h-screen bg-slate-50 text-slate-900 flex items-center justify-center p-4 select-none">
        <div className="w-full max-w-md bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 text-center shadow-xl relative overflow-hidden">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-center mb-4 text-amber-600 shadow-xs">
            <ShieldAlert className="w-8 h-8 text-amber-600" />
          </div>
          <span className="px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-red-50 text-red-600 border border-red-200 mb-3 inline-block">
            403 Restricted
          </span>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight mb-2">
            Super Admin Access Only
          </h2>
          <p className="text-xs text-slate-500 mb-6 leading-relaxed">
            This console is reserved exclusively for <strong className="text-amber-700 font-semibold">Root Super Administrators</strong>. You are currently signed in as <strong className="text-slate-900">{currentAdmin.name}</strong> ({currentAdmin.role}). Redirecting to your authorized dashboard...
          </p>
          
          <div className="space-y-2.5">
            <button
              type="button"
              onClick={() => {
                if (typeof window !== "undefined") window.location.replace(targetDashboard);
              }}
              className="w-full py-2.5 px-4 rounded-xl font-bold text-xs text-white bg-slate-900 hover:bg-slate-800 transition-all flex items-center justify-center gap-2 cursor-pointer shadow-xs"
            >
              <ArrowLeft className="w-4 h-4 text-amber-400" />
              <span>Go to Your Authorized Dashboard</span>
            </button>
            <button
              type="button"
              onClick={() => setShowDirectLogin(true)}
              className="w-full py-2.5 px-4 rounded-xl font-semibold text-xs text-slate-700 hover:text-slate-900 bg-slate-100 hover:bg-slate-200/80 transition-all flex items-center justify-center gap-2 cursor-pointer border border-slate-200"
            >
              <KeyRound className="w-4 h-4 text-amber-600" />
              <span>Sign In with Super Admin Account</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans antialiased select-none">
      <div className="flex-1 flex w-full bg-slate-50">
        {/* ───────────────────────────────────────────────────────────
            SIDE PANEL NAVIGATION
           ─────────────────────────────────────────────────────────── */}
        <AdminSidePanel
          activeTab={activeTab}
          onSelectTab={handleSelectTab}
          currentUser={currentAdmin}
          onLogout={() => setLogoutModalOpen(true)}
          onExitToWorkspace={onBackToHome}
          isCollapsed={isSidebarCollapsed}
          onToggleCollapsed={() => setIsSidebarCollapsed((prev) => !prev)}
          isMobileOpen={isMobileMenuOpen}
          onCloseMobile={() => setIsMobileMenuOpen(false)}
        />

        {/* ───────────────────────────────────────────────────────────
            MAIN ADMINISTRATIVE CONTENT AREA
           ─────────────────────────────────────────────────────────── */}
        <div className="flex-1 flex flex-col min-w-0 min-h-screen bg-slate-50">
          {/* TOP COMMAND HEADER BAR (Clean Minimal White) */}
          <header className="sticky top-0 z-20 h-16 sm:h-18 bg-white/95 backdrop-blur-md border-b border-slate-200/90 px-6 sm:px-8 lg:px-12 flex items-center justify-between gap-4 shadow-2xs text-slate-900">
            {/* Left: Mobile hamburger & Breadcrumbs */}
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setIsMobileMenuOpen(true)}
                className="p-2 rounded-xl text-slate-500 hover:text-slate-900 hover:bg-slate-100 md:hidden cursor-pointer"
                title="Toggle Sidebar Navigation"
                aria-label="Toggle Sidebar Navigation"
              >
                <PanelLeft className="w-5 h-5" />
              </button>



              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <ScrollLetterReveal
                    as="h1"
                    text={pageTitle}
                    className="text-base sm:text-lg font-bold text-slate-900 tracking-tight whitespace-nowrap"
                    mode="words"
                  />
                </div>
                <div className="flex items-center gap-2 text-xs text-slate-600 font-semibold truncate mt-0.5">
                  <span>Terminal</span>
                  <ChevronRight className="w-3 h-3 text-slate-500" />
                  <span className="text-slate-950 font-bold font-mono capitalize">
                    {activeTab.replace("-", " ")}
                  </span>
                </div>
              </div>
            </div>

            {/* Right: Quick actions & Profile status */}
            <div className="flex items-center gap-2 shrink-0">

              {/* Main Website button */}
              <a
                href={getPortalUrl("frontend")}
                target="_blank"
                rel="noopener noreferrer"
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold transition-all shadow-2xs cursor-pointer"
                title="Open Main Website in new tab"
              >
                <Globe className="w-3.5 h-3.5 text-slate-500" />
                <span>Main Website</span>
                <ExternalLink className="w-3 h-3 text-slate-400" />
              </a>

              {/* User indicator pill & Logout trigger */}
              <button
                type="button"
                onClick={() => setLogoutModalOpen(true)}
                className="flex items-center gap-2.5 p-1.5 sm:px-3 sm:py-1.5 rounded-xl bg-slate-100 hover:bg-rose-50 border border-slate-200 hover:border-rose-200 text-slate-800 hover:text-rose-700 transition-all text-xs font-semibold shadow-2xs cursor-pointer"
                title="Log out of Admin Session"
              >
                <div
                  className={`w-6 h-6 rounded-lg bg-gradient-to-tr ${
                    currentAdmin.avatarBg || "from-slate-800 to-slate-900"
                  } text-white flex items-center justify-center font-bold text-[10px] shadow-2xs`}
                >
                  {currentAdmin.initials || "SA"}
                </div>
                <span className="hidden sm:inline font-bold truncate max-w-[110px]">
                  {currentAdmin.name}
                </span>
                <LogOut className="w-3.5 h-3.5 text-slate-400 hover:text-rose-600" />
              </button>
            </div>
          </header>

          {/* MAIN TAB CONTENT CONTAINER */}
          <main className="flex-1 py-8 sm:py-10 px-6 sm:px-10 lg:px-12 max-w-[1700px] w-full mx-auto bg-slate-50">
            {activeTab === "not-found" ? (
              <NotFoundEarthrise
                onHome={() => {
                  if (typeof window !== "undefined") window.location.hash = "";
                  setActiveTab("dashboard");
                }}
                homeHref={getPortalUrl("superadmin")}
              />
            ) : activeTab === "dashboard" ? (
              <AdminDashboardOverview
                currentUser={currentAdmin}
                onNavigateTab={handleSelectTab}
                onOpenEditor={onOpenEditor}
                onOpenCanvaEditor={onOpenCanvaEditor}
                onExportBackup={handleExportBackup}
              />
            ) : activeTab === "feedback" ? (
              <FeedbackManagementView />
            ) : activeTab === "inquiries" ? (
              <ContactInquiriesView />
            ) : activeTab === "customers" ? (
              <CMSCustomersView onNavigateTab={handleSelectTab} />
            ) : activeTab === "electro-admin" ? (
              <div className="rounded-3xl border border-slate-200 p-8 sm:p-12 bg-white text-center space-y-4 shadow-xs text-slate-900">
                <div className="w-16 h-16 rounded-2xl bg-blue-50 text-blue-600 border border-blue-200 flex items-center justify-center mx-auto">
                  <ShoppingBag className="w-8 h-8" />
                </div>
                <div className="space-y-1.5 max-w-lg mx-auto">
                  <h3 className="text-xl font-bold text-slate-900">
                    Unified Admin Panel
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
                    Store and website operations are centrally managed and monitored via the Unified Admin Panel.
                  </p>
                </div>
                <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
                  <a
                    href={getPortalUrl("admin")}
                    className="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs shadow-xs transition-all flex items-center gap-2"
                  >
                    <ShoppingBag className="w-4 h-4 text-blue-400" />
                    <span>Open Admin Panel</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => handleSelectTab("dashboard")}
                    className="px-4 py-2.5 rounded-xl text-slate-500 hover:text-slate-900 text-xs font-semibold cursor-pointer"
                  >
                    Back to Dashboard
                  </button>
                </div>
              </div>
            ) : (
              <Suspense
                fallback={
                  <LazyLoader
                    message="Loading Administrative Console..."
                    subtitle="Initializing security policies and system controls..."
                  />
                }
              >
                <SettingsPage
                  isEmbedded={true}
                  activeTabOverride={activeTab}
                  onTabChange={handleSelectTab}
                  onBack={onBackToHome}
                  onOpenEditor={onOpenEditor}
                />
              </Suspense>
            )}
          </main>
        </div>
      </div>

      {/* ───────────────────────────────────────────────────────────
          LOGOUT CONFIRMATION MODAL (Clean White Minimal)
         ─────────────────────────────────────────────────────────── */}
      {logoutModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-3xl max-w-sm w-full p-6 shadow-2xl space-y-4 animate-in zoom-in-95 duration-150 text-slate-900">
            <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-600 border border-rose-200 flex items-center justify-center">
              <LogOut className="w-6 h-6" />
            </div>

            <div>
              <h3 className="text-lg font-bold text-slate-900">
                Sign Out of Admin Console?
              </h3>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                You will terminate the current privileged session. You can re-authenticate anytime with your security credentials.
              </p>
            </div>

            <div className="pt-2 flex gap-3">
              <button
                type="button"
                onClick={handleConfirmLogout}
                className="flex-1 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs shadow-xs transition-colors cursor-pointer"
              >
                Confirm Sign Out
              </button>
              <button
                type="button"
                onClick={() => setLogoutModalOpen(false)}
                className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold cursor-pointer border border-slate-200"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
