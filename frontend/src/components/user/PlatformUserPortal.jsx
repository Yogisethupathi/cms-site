import React, { useState, useEffect, useMemo } from "react";
import { apiGet, apiPost, apiDelete, getStoredAccessToken } from "@shared/utils/apiClient.js";
import { getPortalUrl } from "@shared/utils/portalUrls.js";
import {
  Globe,
  Layout,
  Sparkles,
  ExternalLink,
  Plus,
  Trash2,
  Copy,
  Pencil,
  Eye,
  CheckCircle2,
  Clock,
  HardDrive,
  Download,
  ShieldCheck,
  ArrowLeft,
  Search,
  Filter,
  User,
  Settings,
  Bell,
  LogOut,
  SlidersHorizontal,
  Layers,
  Palette,
  ChevronRight,
  TrendingUp,
  RefreshCw,
  Share2,
  Zap,
  Image as ImageIcon,
  Crown
} from "lucide-react";
import { getCurrentAdmin, getCurrentUser, isSuperAdmin } from "../../utils/adminAuth.js";
import { toast } from "../../utils/toast.js";

export default function PlatformUserPortal({
  onBackToHome,
  onOpenEditor,
  onOpenCanvaEditor,
  onOpenSuperAdmin,
  onOpenSiteAdmin,
}) {
  const [currentUser, setCurrentUser] = useState(() => {
    const admin = getCurrentAdmin();
    if (admin) return admin;
    return {
      id: "usr_creator_me",
      name: "Marcus Vance",
      email: "marcus.creator@marqwon.internal",
      role: "Platform Creator",
      roleLabel: "Site Architect & Designer",
      avatarBg: "from-amber-600 via-orange-600 to-amber-700",
      initials: "MV",
      tier: "Creator Pro",
      memberSince: "March 2024",
    };
  });

  const [activeTab, setActiveTab] = useState("sites"); // "sites" | "posters" | "storage" | "activity"
  const [searchQuery, setSearchQuery] = useState("");
  const [filterCategory, setFilterCategory] = useState("all");

  // Load user's sites from MongoDB (/api/sites)
  const [sites, setSites] = useState([]);

  useEffect(() => {
    if (!getStoredAccessToken()) return;
    apiGet("/api/sites")
      .then((res) => {
        if (res?.success && Array.isArray(res.sites)) {
          const valid = res.sites.map((s) => ({
            ...(s.clientData || {}),
            ...s,
            id: s.clientId && /^\d+$/.test(s.clientId) ? Number(s.clientId) : s.clientId || s._id,
            _mongoId: s._id,
          }));
          setSites(isSuperAdmin(currentUser) ? valid : valid.slice(0, 1));
        }
      })
      .catch(() => {});
  }, [currentUser]);

  // User's Canva poster designs
  const [posters, setPosters] = useState([
    {
      id: "post_1",
      title: "Weekend Brunch Feast Special",
      dimensions: "1080 × 1920 (Story)",
      edited: "2 days ago",
      thumb: "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=600&q=80",
      downloads: 48,
      category: "Social Story",
    },
    {
      id: "post_2",
      title: "Diwali Royale Grand Banquet Flyer",
      dimensions: "1080 × 1350 (Portrait)",
      edited: "4 days ago",
      thumb: "https://images.unsplash.com/photo-1514933651103-005eec06c04b?auto=format&fit=crop&w=600&q=80",
      downloads: 120,
      category: "Festive Flyer",
    },
    {
      id: "post_3",
      title: "Flat 40% Off Weekend Electronics Rush",
      dimensions: "1200 × 630 (Banner)",
      edited: "1 week ago",
      thumb: "https://images.unsplash.com/photo-1550009158-9ebf69173e03?auto=format&fit=crop&w=600&q=80",
      downloads: 85,
      category: "E-Commerce",
    },
    {
      id: "post_4",
      title: "Signature Chef Tasting Menu Card",
      dimensions: "800 × 1200 (Print A4)",
      edited: "2 weeks ago",
      thumb: "https://images.unsplash.com/photo-1541544741938-0af808871cc0?auto=format&fit=crop&w=600&q=80",
      downloads: 34,
      category: "Print Menu",
    },
  ]);

  // Personal activity history
  const activityLogs = [
    {
      id: "act_1",
      action: "Published site update",
      target: "The Rameshwaram Cafe Heritage",
      time: "2 hours ago",
      badge: "Edge Deployed",
      color: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
    },
    {
      id: "act_2",
      action: "Exported high-res PNG",
      target: "Diwali Royale Grand Banquet Flyer",
      time: "Yesterday, 18:40",
      badge: "Canva Studio",
      color: "bg-cyan-500/15 text-cyan-400 border-cyan-500/30",
    },
    {
      id: "act_3",
      action: "Created new page draft",
      target: "Aura Minimalist Architecture Portfolio",
      time: "3 days ago",
      badge: "Builder",
      color: "bg-amber-500/15 text-amber-400 border-amber-500/30",
    },
    {
      id: "act_4",
      action: "Generated Live QR Code & Domain link",
      target: "Third Wave Coffee Flagship",
      time: "5 days ago",
      badge: "QR Engine",
      color: "bg-purple-500/15 text-purple-400 border-purple-500/30",
    },
  ];

  // Actions
  const singleWebsiteReached = !isSuperAdmin(currentUser) && sites.length >= 1;

  const handleCreateNewSite = () => {
    if (singleWebsiteReached && sites[0]) {
      toast.info("Each user account provides 1 website. Opening your website workspace.");
      if (onOpenEditor) onOpenEditor(sites[0]);
      return;
    }
    const newSite = {
      id: Date.now(),
      title: "Untitled Project " + (sites.length + 1),
      pageTitle: "Welcome to My New Site",
      heroColor: "#1e293b",
      heroImage: null,
      blocks: [],
      opened: "Just created",
      status: "Draft",
      views: "0",
      domain: `site-${Date.now().toString().slice(-4)}.marqwon.app`,
      category: "Custom",
    };
    const updated = [newSite, ...sites];
    setSites(updated);
    if (getStoredAccessToken()) {
      apiPost("/api/sites", { ...newSite, clientId: String(newSite.id), clientData: newSite }).catch(() => {});
    }
    toast.success("Created new website workspace!");
    if (onOpenEditor) onOpenEditor(newSite);
  };

  const handleDeleteSite = (id, e) => {
    e.stopPropagation();
    if (window.confirm("Are you sure you want to delete this website project?")) {
      const target = sites.find((s) => s.id === id);
      const updated = sites.filter((s) => s.id !== id);
      setSites(updated);
      if (getStoredAccessToken()) {
        apiDelete(`/api/sites/${encodeURIComponent(target?._mongoId || id)}`).catch(() => {});
      }
      toast.info("Website project moved to Trash.");
    }
  };

  const handleDuplicateSite = (site, e) => {
    e.stopPropagation();
    if (!isSuperAdmin(currentUser) && sites.length >= 1) {
      toast.error("Plan limit: Only 1 website is allowed per user.");
      return;
    }
    const copy = {
      ...site,
      id: Date.now(),
      title: `${site.title} (Copy)`,
      opened: "Just now",
      status: "Draft",
      views: "0",
    };
    const updated = [copy, ...sites];
    setSites(updated);
    if (getStoredAccessToken()) {
      apiPost("/api/sites", { ...copy, clientId: String(copy.id), clientData: copy }).catch(() => {});
    }
    toast.success(`Duplicated "${site.title}"!`);
  };

  const handleCopyLink = (domain, e) => {
    e.stopPropagation();
    navigator.clipboard?.writeText(`https://${domain}`);
    toast.success(`Copied https://${domain} to clipboard!`);
  };

  // Filtered sites
  const filteredSites = useMemo(() => {
    return sites.filter((site) => {
      const matchesSearch =
        site.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (site.pageTitle && site.pageTitle.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (site.domain && site.domain.toLowerCase().includes(searchQuery.toLowerCase()));
      const matchesCategory =
        filterCategory === "all" ||
        (site.category && site.category.toLowerCase() === filterCategory.toLowerCase());
      return matchesSearch && matchesCategory;
    });
  }, [sites, searchQuery, filterCategory]);

  return (
    <div className="min-h-screen bg-white text-slate-800 flex flex-col font-sans antialiased selection:bg-amber-500 selection:text-black">
      {/* ───────────────────────────────────────────────────────────
          TOP CREATOR COMMAND BAR
         ─────────────────────────────────────────────────────────── */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-xl border-b border-slate-200/90 px-6 sm:px-10 lg:px-14 h-18 flex items-center justify-between gap-4 shadow-2xs">
        {/* Left: Branding & Back Button */}
        <div className="flex items-center gap-3 min-w-0">
          {onBackToHome && (
            <button
              type="button"
              onClick={onBackToHome}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 hover:text-slate-950 bg-slate-50 hover:bg-slate-100 px-3.5 py-2 rounded-xl border border-slate-200 transition-colors shadow-2xs group cursor-pointer"
              title="Return to Public Workspace"
            >
              <ArrowLeft className="w-3.5 h-3.5 transition-transform group-hover:-translate-x-1" />
              <span>Public Workspace</span>
            </button>
          )}

          <div className="h-5 w-px bg-slate-200 hidden sm:block" />

          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="text-sm sm:text-base font-extrabold text-slate-900 truncate tracking-tight">
                Platform Creator & User Portal
              </h1>
              <span className="hidden sm:inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-cyan-50 text-cyan-700 border border-cyan-200">
                <Sparkles className="w-2.5 h-2.5" /> USER PANEL
              </span>
            </div>
            <p className="text-[11px] text-slate-500 truncate">
              Manage personal websites, storage quota & account profile
            </p>
          </div>
        </div>

        {/* Right: Quick actions & Super Admin Switcher */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          {/* Prominent Switcher to Platform Super Admin (Only for Super Admins) */}
          {isSuperAdmin(currentUser) && (
            <button
              type="button"
              onClick={() => {
                if (onOpenSuperAdmin) onOpenSuperAdmin();
                else window.location.href = getPortalUrl("superadmin");
              }}
              className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 font-bold text-xs shadow-2xs transition-all cursor-pointer group"
              title="Open Platform Super Admin Console (Root Controls)"
            >
              <ShieldCheck className="w-3.5 h-3.5 transition-transform group-hover:scale-110" />
              <span className="hidden md:inline">Super Admin Console</span>
              <ChevronRight className="w-3 h-3 text-amber-700/70" />
            </button>
          )}

          {/* Quick Create Site Button */}
          <button
            type="button"
            onClick={handleCreateNewSite}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-xs transition-all cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{singleWebsiteReached ? "Open My Site (1/1)" : "New Site"}</span>
          </button>

          {/* User Profile Pill */}
          <div className="flex items-center gap-2 pl-2 border-l border-slate-200">
            <div
              className={`w-8 h-8 rounded-xl bg-gradient-to-tr ${
                currentUser.avatarBg || "from-amber-600 to-orange-600"
              } text-white flex items-center justify-center font-bold text-xs shadow-xs`}
            >
              {currentUser.initials || "MV"}
            </div>
          </div>
        </div>
      </header>

      {/* ───────────────────────────────────────────────────────────
          MAIN PORTAL BODY (GENEROUS PADDING & TOTAL WHITE THEME)
         ─────────────────────────────────────────────────────────── */}
      <main className="flex-1 max-w-[1600px] w-full mx-auto px-6 sm:px-10 lg:px-14 py-8 sm:py-12 space-y-8 bg-white">
        {/* ── 1. USER PROFILE & PLAN BANNER ── */}
        <div className="relative overflow-hidden rounded-3xl bg-slate-50/70 border border-slate-200/90 p-6 sm:p-8 shadow-xs">
          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="flex items-center gap-4 sm:gap-5">
              <div
                className={`w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-gradient-to-tr ${
                  currentUser.avatarBg || "from-amber-600 via-orange-600 to-amber-700"
                } text-white flex items-center justify-center text-2xl sm:text-3xl font-black shadow-md ring-4 ring-white`}
              >
                {currentUser.initials || "MV"}
              </div>

              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                    {currentUser.name}
                  </h2>
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-amber-100 text-amber-900 border border-amber-300">
                    <Crown className="w-3 h-3 text-amber-700" />
                    {currentUser.tier || "Creator Pro"}
                  </span>
                  <span className="text-[11px] font-mono text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                    Active Session
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-slate-500">
                  {currentUser.email} · {currentUser.roleLabel || "Site Architect & Designer"}
                </p>
                <div className="flex items-center gap-3 text-[11px] text-slate-500 pt-0.5">
                  <span>Member since {currentUser.memberSince || "2024"}</span>
                  <span>•</span>
                  <span className="text-amber-700 font-bold">{sites.length} Active Websites</span>
                </div>
              </div>
            </div>

            {/* Storage Quota Quick Glance */}
            <div className="bg-white border border-slate-200/90 rounded-2xl p-4 sm:w-80 space-y-2 shadow-2xs">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-600 font-medium flex items-center gap-1.5">
                  <HardDrive className="w-3.5 h-3.5 text-cyan-600" /> Cloud Storage
                </span>
                <span className="font-mono font-bold text-slate-900">3.42 GB / 15 GB</span>
              </div>
              <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                <div
                  className="bg-gradient-to-r from-cyan-500 via-teal-500 to-emerald-500 h-2 rounded-full transition-all duration-500"
                  style={{ width: "22.8%" }}
                />
              </div>
              <div className="flex items-center justify-between text-[10px] text-slate-500">
                <span>22.8% consumed</span>
                <span className="text-emerald-700 font-semibold">11.58 GB Available</span>
              </div>
            </div>
          </div>
        </div>

        {/* ── 2. PORTAL TABS NAVIGATION ── */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
          <div className="flex items-center gap-1.5 bg-slate-100 p-1.5 rounded-2xl border border-slate-200/80">
            <button
              type="button"
              onClick={() => setActiveTab("sites")}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === "sites"
                  ? "bg-white text-slate-900 shadow-xs"
                  : "text-slate-600 hover:text-slate-900 hover:bg-white/60"
              }`}
            >
              <Globe className="w-3.5 h-3.5" />
              <span>My Websites</span>
              <span className={`px-1.5 py-0.2 rounded-full text-[10px] ${
                activeTab === "sites" ? "bg-slate-100 text-slate-800" : "bg-slate-200 text-slate-600"
              }`}>
                {sites.length}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("storage")}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === "storage"
                  ? "bg-white text-slate-900 shadow-xs"
                  : "text-slate-600 hover:text-slate-900 hover:bg-white/60"
              }`}
            >
              <HardDrive className="w-3.5 h-3.5" />
              <span>Storage Quota</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("activity")}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === "activity"
                  ? "bg-white text-slate-900 shadow-xs"
                  : "text-slate-600 hover:text-slate-900 hover:bg-white/60"
              }`}
            >
              <Clock className="w-3.5 h-3.5" />
              <span>Activity Trail</span>
            </button>
          </div>

          {/* Search bar inside tab header */}
          {activeTab === "sites" && (
            <div className="flex items-center gap-2.5">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search my sites..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="bg-white border border-slate-200 text-slate-800 placeholder:text-slate-400 text-xs rounded-xl pl-8 pr-3 py-2 w-48 sm:w-64 focus:outline-none focus:border-amber-500 transition-colors shadow-2xs"
                />
              </div>

              <select
                value={filterCategory}
                onChange={(e) => setFilterCategory(e.target.value)}
                className="bg-white border border-slate-200 text-slate-700 text-xs rounded-xl px-3 py-2 focus:outline-none focus:border-amber-500 shadow-2xs"
              >
                <option value="all">All Categories</option>
                <option value="Hospitality">Hospitality</option>
                <option value="Fine Dining">Fine Dining</option>
                <option value="Heritage">Heritage</option>
                <option value="Portfolio">Portfolio</option>
                <option value="Custom">Custom</option>
              </select>
            </div>
          )}
        </div>

        {/* ── 3. TAB 1: MY WEBSITES GRID ── */}
        {activeTab === "sites" && (
          <div className="space-y-4 animate-in fade-in duration-200">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-900">Created Sites & Deployments</h3>
                <p className="text-xs text-slate-500">
                  Click any site to open in the page builder canvas or launch live preview
                </p>
              </div>

              <span className="text-xs text-slate-500 font-mono">
                Showing {filteredSites.length} of {sites.length} sites
              </span>
            </div>

            {filteredSites.length === 0 ? (
              <div className="rounded-3xl border border-slate-200 bg-slate-50/70 p-12 text-center max-w-md mx-auto my-6">
                <div className="w-12 h-12 rounded-2xl bg-amber-500/15 text-amber-700 flex items-center justify-center mx-auto mb-3">
                  <Layout className="w-6 h-6" />
                </div>
                <h4 className="text-sm font-bold text-slate-900">No Sites Yet</h4>
                <p className="text-xs text-slate-500 mt-1 mb-4">
                  {searchQuery ? `No sites match "${searchQuery}".` : "You haven't worked on any sites yet. Start editing a site in the studio to see it appear here."}
                </p>
                <button
                  type="button"
                  onClick={handleCreateNewSite}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs transition-colors cursor-pointer shadow-xs"
                >
                  <Plus className="w-4 h-4" /> Create New Site
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
              {filteredSites.map((site) => (
                <div
                  key={site.id}
                  onClick={() => onOpenEditor && onOpenEditor(site)}
                  className="group relative rounded-3xl bg-white border border-slate-200/90 hover:border-amber-400 hover:shadow-xl hover:shadow-slate-200/60 transition-all duration-200 overflow-hidden flex flex-col cursor-pointer"
                >
                  {/* Thumbnail / Hero Preview Bar */}
                  <div
                    className="h-40 w-full relative overflow-hidden bg-slate-100 flex items-center justify-center"
                    style={{ backgroundColor: site.heroColor || "#f1f5f9" }}
                  >
                    {site.heroImage ? (
                      <img
                        src={site.heroImage}
                        alt={site.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    ) : (
                      <div className="flex flex-col items-center gap-2 text-slate-400">
                        <Layout className="w-8 h-8" />
                        <span className="text-xs font-mono">Blank Canvas</span>
                      </div>
                    )}

                    <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-60" />

                    {/* Status badge */}
                    <div className="absolute top-3 left-3 flex items-center gap-1.5">
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-white/95 backdrop-blur-md text-emerald-800 border border-emerald-300 shadow-xs flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 animate-pulse" />
                        {site.status || "Published"}
                      </span>
                    </div>

                    {/* Views counter */}
                    <div className="absolute top-3 right-3 text-[11px] font-mono text-slate-700 bg-white/95 backdrop-blur-md px-2 py-0.5 rounded-full border border-slate-200 shadow-xs flex items-center gap-1">
                      <TrendingUp className="w-3 h-3 text-cyan-600" />
                      {site.views || "1.2k"} views
                    </div>

                    {/* Edit hover overlay prompt */}
                    <div className="absolute inset-0 bg-slate-950/40 backdrop-blur-[2px] opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          if (onOpenEditor) onOpenEditor(site);
                        }}
                        className="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-xs shadow-lg flex items-center gap-1.5 cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                        <span>Open in Builder</span>
                      </button>
                    </div>
                  </div>

                  {/* Site Content Info */}
                  <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <h4 className="text-sm sm:text-base font-extrabold text-slate-900 truncate group-hover:text-amber-600 transition-colors">
                          {site.title}
                        </h4>
                        <span className="text-[10px] font-semibold text-slate-600 bg-slate-100 px-2 py-0.5 rounded-md shrink-0">
                          {site.category || "General"}
                        </span>
                      </div>

                      <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
                        {site.pageTitle || "Custom website built with Marqwon Studio."}
                      </p>

                      <div className="flex items-center gap-1 text-[11px] font-mono text-cyan-700 pt-1">
                        <Globe className="w-3 h-3 shrink-0" />
                        <span className="truncate">{site.domain || "marqwon.app"}</span>
                      </div>
                    </div>

                    {/* Footer Actions */}
                    <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-400">
                      <span className="text-[11px] text-slate-500">{site.opened || "Recent"}</span>

                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={(e) => handleCopyLink(site.domain, e)}
                          title="Copy Public Link"
                          className="p-1.5 rounded-lg text-slate-400 hover:text-slate-800 hover:bg-slate-100 transition-colors"
                        >
                          <Share2 className="w-3.5 h-3.5" />
                        </button>
                        {!singleWebsiteReached && (
                          <button
                            type="button"
                            onClick={(e) => handleDuplicateSite(site, e)}
                            title="Duplicate Site"
                            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-800 hover:bg-slate-100 transition-colors"
                          >
                            <Copy className="w-3.5 h-3.5" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={(e) => handleDeleteSite(site.id, e)}
                          title="Delete Site"
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
              </div>
            )}
          </div>
        )}

        {/* ── 3. TAB 2: STORAGE QUOTA BREAKDOWN ── */}
        {activeTab === "storage" && (
          <div className="space-y-6 animate-in fade-in duration-200">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <div className="rounded-3xl bg-white border border-slate-200/90 p-6 space-y-3 shadow-xs">
                <div className="w-10 h-10 rounded-xl bg-cyan-50 text-cyan-600 border border-cyan-200 flex items-center justify-center">
                  <ImageIcon className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-lg font-bold text-slate-900">Media & Uploads</h4>
                  <p className="text-xs text-slate-500 mt-1">
                    High-resolution photos, hero banners and optimized WebP graphics
                  </p>
                </div>
                <div className="text-2xl font-mono font-black text-cyan-700">1.84 GB</div>
                <div className="text-[11px] text-slate-400">142 assets stored</div>
              </div>

              <div className="rounded-3xl bg-white border border-slate-200/90 p-6 space-y-3 shadow-xs">
                <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-700 border border-amber-200 flex items-center justify-center">
                  <Globe className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-lg font-bold text-slate-900">Published Sites</h4>
                  <p className="text-xs text-slate-500 mt-1">
                    HTML bundle payloads, static block trees and custom CSS sheets
                  </p>
                </div>
                <div className="text-2xl font-mono font-black text-amber-700">920 MB</div>
                <div className="text-[11px] text-slate-400">4 sites edge-cached</div>
              </div>

              <div className="rounded-3xl bg-white border border-slate-200/90 p-6 space-y-3 shadow-xs">
                <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-700 border border-purple-200 flex items-center justify-center">
                  <Palette className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-lg font-bold text-slate-900">Vector Posters & SVG</h4>
                  <p className="text-xs text-slate-500 mt-1">
                    Poster Studio layered canvases, SVG vectors and brand icons
                  </p>
                </div>
                <div className="text-2xl font-mono font-black text-purple-700">660 MB</div>
                <div className="text-[11px] text-slate-400">28 vector artboards</div>
              </div>
            </div>

            <div className="rounded-3xl bg-slate-50/70 border border-slate-200 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h4 className="text-sm font-bold text-slate-900">Optimize & Purge Cache</h4>
                <p className="text-xs text-slate-500 mt-0.5">
                  Clean unreferenced template images and compress static snapshots to free up quota
                </p>
              </div>

              <button
                type="button"
                onClick={() => toast.success("Storage cache optimized! 480 MB reclaimed.")}
                className="px-4 py-2.5 rounded-xl bg-white hover:bg-slate-100 text-slate-800 font-bold text-xs border border-slate-200 shadow-2xs transition-colors shrink-0 flex items-center gap-2 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Optimize Storage</span>
              </button>
            </div>
          </div>
        )}

        {/* ── 6. TAB 4: ACTIVITY & REVISION TRAIL ── */}
        {activeTab === "activity" && (
          <div className="space-y-4 animate-in fade-in duration-200">
            <h3 className="text-base font-bold text-slate-900">Personal Revision Trail</h3>
            <div className="rounded-3xl bg-white border border-slate-200 divide-y divide-slate-100 overflow-hidden shadow-xs">
              {activityLogs.map((log) => (
                <div key={log.id} className="p-4 sm:p-5 flex items-center justify-between gap-4 hover:bg-slate-50/60 transition-colors">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-8 h-8 rounded-xl bg-slate-100 flex items-center justify-center text-slate-500 shrink-0">
                      <Clock className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs sm:text-sm font-bold text-slate-900 truncate">
                        {log.action}: <span className="text-amber-700 font-semibold">{log.target}</span>
                      </div>
                      <div className="text-[11px] text-slate-400 mt-0.5 font-mono">
                        {log.time}
                      </div>
                    </div>
                  </div>

                  <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border shrink-0 ${log.color}`}>
                    {log.badge}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
