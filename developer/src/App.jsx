import React, { useState, useEffect, lazy, Suspense } from "react";
import { GooeyToaster } from "goey-toast";
import "goey-toast/styles.css";
import "./utils/toast.js";
import { useScrollCraft, ScrollLetterReveal } from "@shared/scrollcraft";
import {
  getTickets,
  subscribeToTickets,
  exportTicketsAsJSON,
} from "@shared/utils/ticketService.js";
import DeveloperSidebar from "./components/DeveloperSidebar.jsx";
import DeveloperTopNav from "./components/DeveloperTopNav.jsx";
import LazyLoader from "./components/LazyLoader.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import toast from "./utils/toast.js";
import { getPortalUrl } from "@shared/utils/portalUrls.js";

const WebsitesManagementView = lazy(() => import("./components/WebsitesManagementView.jsx"));
const TicketsConsole = lazy(() => import("./components/TicketsConsole.jsx"));
const CustomDomainView = lazy(() => import("./components/CustomDomainView.jsx"));
const DiagnosticsView = lazy(() => import("./components/DiagnosticsView.jsx"));
const LegalDocsView = lazy(() => import("./components/LegalDocsView.jsx"));

export default function DeveloperApp() {
  // Initialize Lenis Smooth Scroll & ScrollCraft kinetic letter reveal runtime
  useScrollCraft();

  const [tickets, setTickets] = useState(() => getTickets());
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  // Resolve active tab from hash
  const resolveTabFromHash = (hash) => {
    if (hash === "#tickets" || hash === "#issues") return "tickets";
    if (hash === "#dns" || hash === "#domain") return "dns";
    if (hash === "#diagnostics" || hash === "#telemetry") return "diagnostics";
    if (hash === "#legal" || hash === "#privacy" || hash === "#terms") return "legal";
    return "websites";
  };

  const [activeTab, setActiveTab] = useState(() => {
    if (typeof window !== "undefined") {
      return resolveTabFromHash(window.location.hash);
    }
    return "websites";
  });

  // Sync hash changes
  useEffect(() => {
    const handleHash = () => {
      setActiveTab(resolveTabFromHash(window.location.hash));
    };
    window.addEventListener("hashchange", handleHash);
    return () => window.removeEventListener("hashchange", handleHash);
  }, []);

  // Listen to cross-app ticket stream from Admin panel (Port 5174) in real-time
  useEffect(() => {
    const unsubscribe = subscribeToTickets((latest) => {
      setTickets(latest);
    });
    return unsubscribe;
  }, []);

  const handleSelectTab = (tabId) => {
    setActiveTab(tabId);
    if (typeof window !== "undefined") {
      window.location.hash = `#${tabId}`;
    }
  };

  const handleRefresh = () => {
    const latest = getTickets();
    setTickets(latest);
    toast.success("Synchronized with ticket queue");
  };

  return (
    <ProtectedRoute
      portalName="Developer Console"
      portalDescription="Sign in with Developer credentials to triage tickets, configure apex DNS routing, and monitor telemetry."
      allowedRoles={["Developer"]}
      onBackToPublic={() => {
        if (typeof window !== "undefined") {
          window.location.href = getPortalUrl("frontend");
        }
      }}
    >
      {({ user, onLogout }) => (
        <div className="min-h-screen bg-[#f9fafb] text-[#09090b] flex flex-col font-sans antialiased selection:bg-[#5e6ad2] selection:text-white">
          {/* ScrollCraft Top Scroll Indicator Animation */}
          <div className="sc-scroll-indicator" />

          {/* Persistent Developer Top Nav */}
          <DeveloperTopNav
            isCollapsed={isSidebarCollapsed}
            onToggleSidebar={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            onRefresh={handleRefresh}
            onExport={exportTicketsAsJSON}
            currentUser={user}
            onLogout={onLogout}
          />

          <div className="flex-1 flex w-full">
            {/* Developer Sidebar */}
            <DeveloperSidebar
              activeTab={activeTab}
              onSelectTab={handleSelectTab}
              isCollapsed={isSidebarCollapsed}
              ticketCount={tickets.length}
            />

            {/* Main Console Canvas */}
            <main className="flex-1 p-4 md:p-6 lg:p-8 min-w-0 overflow-x-hidden">
              <div className="max-w-7xl mx-auto space-y-6">
                {/* Header Section with ScrollLetterReveal Kinetic Animation */}
                <div className="pb-4 border-b border-[#e5e7eb] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2 mb-1.5">
                      <span className="font-mono text-[10px] uppercase tracking-wider px-2 py-0.5 rounded bg-white text-[#4f46e5] border border-[#e5e7eb] shadow-xs">
                        Developer Console
                      </span>
                    </div>
                    <ScrollLetterReveal
                      as="h2"
                      text={
                        activeTab === "websites"
                          ? "Websites & Multi-Tenant Provisioning"
                          : activeTab === "tickets"
                          ? "Issue Queue & Incident Triage"
                          : activeTab === "dns"
                          ? "Custom Domain & DNS Matrix"
                          : activeTab === "diagnostics"
                          ? "System Telemetry & Health"
                          : "Legal Framework & Privacy Policies"
                      }
                      className="text-xl md:text-2xl font-bold tracking-tight text-[#09090b]"
                      mode="words"
                    />
                    <p className="text-xs text-[#6b7280] mt-1">
                      {activeTab === "websites"
                        ? "Manage platform websites, provision tenant ownership, publish to live domain, and launch portals."
                        : activeTab === "tickets"
                        ? "Real-time ticket ledger receiving issue submissions from the Admin Panel."
                        : activeTab === "dns"
                        ? "Production apex and subdomain verification matrix."
                        : activeTab === "diagnostics"
                        ? "Node runtime, API gateway latency, and memory footprint."
                        : "Official GDPR, CCPA, and standard platform terms."}
                    </p>
                  </div>
                </div>

                {/* Tab Views */}
                <Suspense
                  fallback={
                    <LazyLoader
                      fullScreen={false}
                      message="Loading Console Module..."
                      subtitle="Initializing developer environment and diagnostic metrics..."
                    />
                  }
                >
                  {activeTab === "websites" && <WebsitesManagementView />}

                  {activeTab === "tickets" && (
                    <TicketsConsole
                      tickets={tickets}
                      searchQuery={searchQuery}
                      onSearchChange={setSearchQuery}
                    />
                  )}

                  {activeTab === "dns" && <CustomDomainView />}

                  {activeTab === "diagnostics" && <DiagnosticsView />}

                  {activeTab === "legal" && <LegalDocsView />}
                </Suspense>
              </div>
            </main>
          </div>

          <GooeyToaster position="top-right" showProgress closeButton="top-right" />
        </div>
      )}
    </ProtectedRoute>
  );
}
