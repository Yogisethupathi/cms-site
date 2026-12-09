import React, { useState, useMemo, useEffect } from "react";
import { apiGet, apiPut } from "@shared/utils/apiClient.js";
import { getPortalUrl, getLiveSiteDirectUrl } from "@shared/utils/portalUrls.js";
import {
  Power,
  Globe,
  CheckCircle2,
  AlertTriangle,
  Search,
  ExternalLink,
  Pencil,
  Check,
  X,
  SlidersHorizontal,
  Layout,
  RefreshCw,
  Eye,
  Store,
  Layers,
  LayoutDashboard,
  ShieldCheck,
  Building,
  HeartPulse,
  ShoppingBag,
  Sparkles,
} from "lucide-react";
import { ScrollLetterReveal } from "@shared/scrollcraft";

// Master platform catalog — empty by default; populated strictly from live MongoDB websites
export const BASE_PLATFORM_SITES = [];

function resolveSiteCategory(cs) {
  if (cs?.categoryGroup && cs.categoryGroup !== "custom") {
    return {
      category: cs.category || cs.categoryGroup,
      categoryGroup: cs.categoryGroup,
    };
  }
  const raw = `${cs?.category || ""} ${cs?.templateId || ""} ${cs?.title || cs?.siteName || ""}`.toLowerCase();
  if (/restaurant|cafe|grill|dining|bakery|sweet|cup|biryani|tandoor|food|swagath|taj|punjab|saravana|rameshwaram|openhouse|zamzam/.test(raw)) {
    return { category: cs?.category || "Restaurants & Dining", categoryGroup: "restaurant" };
  }
  if (/health|dental|clinic|hospital|med|pharma|care/.test(raw)) {
    return { category: cs?.category || "Healthcare & Dental", categoryGroup: "health" };
  }
  if (/electro|voltix|jewel|princess|store|shop|retail|commerce|boutique|fashion/.test(raw)) {
    return { category: cs?.category || "E-Commerce & Retail", categoryGroup: "retail" };
  }
  if (/hotel|resort|luxury|stay|villa|inn|grand/.test(raw)) {
    return { category: cs?.category || "Hospitality & Resorts", categoryGroup: "hospitality" };
  }
  if (/saas|tech|cloud|ai|software|app|dev|startup/.test(raw)) {
    return { category: cs?.category || "Technology & SaaS", categoryGroup: "tech" };
  }
  if (/gym|fitness|sport|athletic|yoga/.test(raw)) {
    return { category: cs?.category || "Athletics & Gym", categoryGroup: "fitness" };
  }
  if (/design|studio|creative|agency|portfolio|photo|art/.test(raw)) {
    return { category: cs?.category || "Creative & Design", categoryGroup: "creative" };
  }
  if (/arch|interior|real estate|property|build/.test(raw)) {
    return { category: cs?.category || "Architecture", categoryGroup: "architecture" };
  }
  return { category: cs?.category || "User Custom", categoryGroup: "custom" };
}

export default function SiteAvailabilityPage({
  customSites = [],
  onOpenEditor,
  addAuditLog,
  showToast,
}) {
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all"); // "all" | "active" | "disabled"
  const [viewMode, setViewMode] = useState("table"); // "table" | "cards"
  const [confirmBulkModal, setConfirmBulkModal] = useState(null); // "enable-all" | "disable-all" | null

  // Site availability state (siteId -> boolean) loaded from MongoDB
  const [siteAvailability, setSiteAvailability] = useState({});

  const fetchAvailabilityFromServer = () => {
    apiGet("/api/superadmin/site-availability")
      .then((res) => {
        if (res?.success && res.siteAvailability) {
          setSiteAvailability(res.siteAvailability);
        }
      })
      .catch(() => {
        apiGet("/api/settings/public")
          .then((res) => {
            if (res?.success && res.siteAvailability) setSiteAvailability(res.siteAvailability);
          })
          .catch(() => {});
      });
  };

  useEffect(() => {
    fetchAvailabilityFromServer();
    const handleStatusSync = () => fetchAvailabilityFromServer();
    window.addEventListener("cms_site_status_changed", handleStatusSync);
    return () => {
      window.removeEventListener("cms_site_status_changed", handleStatusSync);
    };
  }, []);

  // Merge base platform catalog with user-created custom sites
  const allSites = useMemo(() => {
    const map = new Map();
    // Add base sites
    BASE_PLATFORM_SITES.forEach((site) => {
      map.set(site.id, { ...site });
    });

    // Merge in user custom sites from backend
    if (Array.isArray(customSites)) {
      customSites.forEach((cs) => {
        const idStr = String(cs.id || cs._id || cs.clientId);
        const siteTitle = cs.title || cs.siteName || cs.name || "Untitled Site";
        const { category, categoryGroup } = resolveSiteCategory(cs);
        if (!map.has(idStr)) {
          map.set(idStr, {
            id: idStr,
            name: siteTitle,
            title: siteTitle,
            category,
            categoryGroup,
            domain:
              cs.customDomain ||
              cs.domain ||
              (cs.subdomain ? `${cs.subdomain}.sitesapp.io` : `${siteTitle.toLowerCase().replace(/[^a-z0-9]/g, "") || "site"}.sitesapp.io`),
            templateId: cs.templateId || cs.thumb || "blank",
            desc: cs.pageTitle || "Published website instance",
            heroColor: cs.heroColor || "#0f172a",
            badge: cs.isPublished ? "Published" : "Draft",
            source: "MongoDB Live",
            storage: `${((cs.blocks?.length || 3) * 1.4).toFixed(1)} MB`,
            isCustomUserSite: true,
            rawSite: cs,
          });
        }
      });
    }

    return Array.from(map.values());
  }, [customSites]);

  // Check if a site is enabled
  const isSiteEnabled = (siteId) => {
    return siteAvailability[siteId] !== false;
  };

  // Toggle single site status & persist to MongoDB
  const toggleSite = (siteId, siteName) => {
    const current = isSiteEnabled(siteId);
    const next = !current;
    const updated = { ...siteAvailability, [siteId]: next };
    setSiteAvailability(updated);
    apiPut("/api/superadmin/site-availability", { siteAvailability: updated }).catch(() => {});
    window.dispatchEvent(
      new CustomEvent("cms_site_status_changed", {
        detail: { siteId, enabled: next, siteName },
      })
    );

    if (addAuditLog) {
      addAuditLog(
        next ? "SITE_ENABLED" : "SITE_DISABLED",
        `Site '${siteName || siteId}' set to ${next ? "LIVE (Active)" : "SUSPENDED (Disabled)"} by Super Admin`,
        next ? "info" : "warning"
      );
    }
    if (showToast) {
      showToast(
        `Site "${siteName || siteId}" is now ${next ? "ENABLED & LIVE" : "DISABLED & SUSPENDED"}.`
      );
    }
  };

  // Bulk set all sites & persist to MongoDB
  const handleBulkSet = (enableAll) => {
    const updated = {};
    allSites.forEach((s) => {
      updated[s.id] = enableAll;
    });
    setSiteAvailability(updated);
    apiPut("/api/superadmin/site-availability", { siteAvailability: updated }).catch(() => {});
    window.dispatchEvent(
      new CustomEvent("cms_site_status_changed", {
        detail: { all: true, enabled: enableAll },
      })
    );

    if (addAuditLog) {
      addAuditLog(
        enableAll ? "ALL_SITES_ENABLED" : "ALL_SITES_DISABLED",
        enableAll
          ? "Super Admin enabled all platform sites"
          : "Super Admin suspended all platform sites (Emergency Shutdown)",
        enableAll ? "success" : "critical"
      );
    }
    if (showToast) {
      showToast(
        enableAll
          ? `All ${allSites.length} websites are now ENABLED and live.`
          : `All ${allSites.length} websites have been SUSPENDED.`
      );
    }
    setConfirmBulkModal(null);
  };

  // Quick stats
  const totalCount = allSites.length;
  const activeCount = useMemo(() => {
    return allSites.filter((s) => isSiteEnabled(s.id)).length;
  }, [allSites, siteAvailability]);
  const disabledCount = totalCount - activeCount;
  const uptimePercent = totalCount > 0 ? ((activeCount / totalCount) * 100).toFixed(0) : 100;

  // Filtered sites
  const filteredSites = useMemo(() => {
    return allSites.filter((site) => {
      const isEnabled = isSiteEnabled(site.id);
      const matchesSearch =
        site.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        site.domain.toLowerCase().includes(searchTerm.toLowerCase()) ||
        site.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
        site.id.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "active" && isEnabled) ||
        (statusFilter === "disabled" && !isEnabled);

      const matchesCategory =
        categoryFilter === "all" || site.categoryGroup === categoryFilter;

      return matchesSearch && matchesStatus && matchesCategory;
    });
  }, [allSites, searchTerm, statusFilter, categoryFilter, siteAvailability]);

  return (
    <div className="space-y-6">
      {/* ── HEADER BANNER ── */}
      <div className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-8 shadow-xs">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-6 border-b border-slate-100">
          <div>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-600 shadow-inner">
                <Power className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2.5">
                  <ScrollLetterReveal
                    as="h2"
                    text="Site Availability & Master Controls"
                    className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight"
                    mode="words"
                  />
                  <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 border border-amber-200">
                    Root Switches
                  </span>
                </div>
                <ScrollLetterReveal
                  as="p"
                  text="Centrally toggle and manage live accessibility for every site on the platform. Disabled sites are instantly suspended from public access."
                  className="text-xs sm:text-sm text-slate-500 mt-0.5"
                  delayMs={60}
                  mode="words"
                />
              </div>
            </div>
          </div>

          {/* Bulk Master Actions */}
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => handleBulkSet(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-xs font-bold transition-all shadow-xs cursor-pointer active:scale-95"
              title="Activate every site on the platform"
            >
              <Check className="w-3.5 h-3.5 text-emerald-600" />
              <span>Enable All Sites</span>
            </button>
            <button
              type="button"
              onClick={() => setConfirmBulkModal("disable-all")}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-800 border border-rose-200 text-xs font-bold transition-all shadow-xs cursor-pointer active:scale-95"
              title="Suspend all websites across the platform"
            >
              <AlertTriangle className="w-3.5 h-3.5 text-rose-600" />
              <span>Suspend All Sites</span>
            </button>
          </div>
        </div>

        {/* ── REAL-TIME STATS ROW ── */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5 pt-6">
          <div className="p-4 rounded-2xl bg-slate-50/80 border border-slate-200/80">
            <div className="flex items-center justify-between text-slate-500 mb-1">
              <span className="text-xs font-bold">Total Platform Sites</span>
              <Globe className="w-4 h-4 text-blue-600" />
            </div>
            <div className="text-2xl font-black text-slate-900">{totalCount}</div>
            <div className="text-[11px] text-slate-500 mt-0.5">100% cataloged & tracked</div>
          </div>

          <div className="p-4 rounded-2xl bg-emerald-50/50 border border-emerald-200/80">
            <div className="flex items-center justify-between text-emerald-700 mb-1">
              <span className="text-xs font-bold">Live & Active</span>
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            </div>
            <div className="text-2xl font-black text-emerald-800">{activeCount}</div>
            <div className="text-[11px] text-emerald-700 mt-0.5">Publicly accessible</div>
          </div>

          <div className={`p-4 rounded-2xl border ${disabledCount > 0 ? "bg-rose-50/60 border-rose-200/80 text-rose-900" : "bg-slate-50/80 border-slate-200/80 text-slate-700"}`}>
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs font-bold">Suspended / Offline</span>
              <Power className={`w-4 h-4 ${disabledCount > 0 ? "text-rose-600" : "text-slate-400"}`} />
            </div>
            <div className={`text-2xl font-black ${disabledCount > 0 ? "text-rose-700" : "text-slate-900"}`}>{disabledCount}</div>
            <div className="text-[11px] text-slate-500 mt-0.5">{disabledCount > 0 ? "Restricted by Root" : "Zero suspended"}</div>
          </div>

          <div className="p-4 rounded-2xl bg-amber-50/50 border border-amber-200/80">
            <div className="flex items-center justify-between text-amber-800 mb-1">
              <span className="text-xs font-bold">Platform Uptime</span>
              <ShieldCheck className="w-4 h-4 text-amber-600" />
            </div>
            <div className="text-2xl font-black text-amber-900">{uptimePercent}%</div>
            <div className="text-[11px] text-amber-700 mt-0.5">Availability ratio</div>
          </div>
        </div>
      </div>

      {/* ── SEARCH & FILTER CONTROLS ── */}
      <div className="bg-white rounded-3xl border border-slate-200/90 p-5 shadow-xs space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          {/* Search bar */}
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search site title, domain, id or category..."
              className="w-full pl-9 pr-8 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:border-amber-400 focus:ring-2 focus:ring-amber-100 bg-slate-50/50 transition-all font-medium text-slate-800"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm("")}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Status filter & View toggle */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center rounded-xl bg-slate-100 p-0.5 text-xs font-bold">
              <button
                type="button"
                onClick={() => setStatusFilter("all")}
                className={`px-3 py-1.5 rounded-lg transition-all ${statusFilter === "all" ? "bg-white text-slate-900 shadow-2xs" : "text-slate-600 hover:text-slate-900"}`}
              >
                All ({allSites.length})
              </button>
              <button
                type="button"
                onClick={() => setStatusFilter("active")}
                className={`px-3 py-1.5 rounded-lg transition-all ${statusFilter === "active" ? "bg-emerald-600 text-white shadow-2xs" : "text-slate-600 hover:text-slate-900"}`}
              >
                Active ({activeCount})
              </button>
              <button
                type="button"
                onClick={() => setStatusFilter("disabled")}
                className={`px-3 py-1.5 rounded-lg transition-all ${statusFilter === "disabled" ? "bg-rose-600 text-white shadow-2xs" : "text-slate-600 hover:text-slate-900"}`}
              >
                Disabled ({disabledCount})
              </button>
            </div>

            {/* View Mode Toggle */}
            <div className="flex items-center rounded-xl bg-slate-100 p-0.5">
              <button
                type="button"
                onClick={() => setViewMode("table")}
                className={`p-1.5 rounded-lg transition-all ${viewMode === "table" ? "bg-white text-slate-900 shadow-2xs" : "text-slate-500 hover:text-slate-900"}`}
                title="Table List View"
              >
                <Layers className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode("cards")}
                className={`p-1.5 rounded-lg transition-all ${viewMode === "cards" ? "bg-white text-slate-900 shadow-2xs" : "text-slate-500 hover:text-slate-900"}`}
                title="Cards Grid View"
              >
                <LayoutDashboard className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs scrollbar-none">
          {[
            { id: "all", label: "All Categories" },
            { id: "restaurant", label: "Restaurants & Dining" },
            { id: "health", label: "Healthcare & Dental" },
            { id: "retail", label: "E-Commerce & Retail" },
            { id: "hospitality", label: "Hospitality & Resorts" },
            { id: "tech", label: "Technology & SaaS" },
            { id: "fitness", label: "Athletics & Gym" },
            { id: "creative", label: "Creative & Design" },
            { id: "architecture", label: "Architecture" },
            { id: "custom", label: "User Custom Sites" },
          ].map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setCategoryFilter(cat.id)}
              className={`px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                categoryFilter === cat.id
                  ? "bg-amber-600 text-white shadow-xs font-bold"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* ── SITE LIST CONTENT ── */}
      {filteredSites.length === 0 ? (
        <div className="bg-white rounded-3xl border border-slate-200/90 p-12 text-center space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
            <Search className="w-6 h-6" />
          </div>
          <h3 className="text-base font-bold text-slate-900">No sites matching your filters</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            No websites match "{searchTerm}". Try clearing your search or category filter.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchTerm("");
              setCategoryFilter("all");
              setStatusFilter("all");
            }}
            className="px-4 py-2 text-xs font-bold bg-slate-100 hover:bg-slate-200 rounded-xl text-slate-700 transition-colors"
          >
            Clear All Filters
          </button>
        </div>
      ) : viewMode === "table" ? (
        /* TABLE VIEW */
        <div className="bg-white rounded-3xl border border-slate-200/90 overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-700">
              <thead className="bg-slate-50/80 border-b border-slate-200 text-xs font-bold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-5 py-4">Website & Domain</th>
                  <th className="px-5 py-4">Category & Source</th>
                  <th className="px-5 py-4">Availability Status</th>
                  <th className="px-5 py-4 text-center">Master Switch</th>
                  <th className="px-5 py-4 text-right">Quick Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredSites.map((site) => {
                  const isEnabled = isSiteEnabled(site.id);
                  return (
                    <tr
                      key={site.id}
                      className={`transition-colors ${
                        isEnabled ? "hover:bg-slate-50/70" : "bg-rose-50/15 hover:bg-rose-50/30"
                      }`}
                    >
                      {/* Name & Domain */}
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div
                            className="w-10 h-10 rounded-2xl flex items-center justify-center text-white font-black text-sm shrink-0 shadow-xs"
                            style={{ backgroundColor: site.heroColor || "#0f172a" }}
                          >
                            {site.name.charAt(0)}
                          </div>
                          <div className="min-w-0">
                            <div className="font-bold text-slate-900 truncate flex items-center gap-2">
                              <span>{site.name}</span>
                              {site.isCustomUserSite && (
                                <span className="text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.2 rounded bg-blue-100 text-blue-800">
                                  Custom
                                </span>
                              )}
                            </div>
                            <div className="text-xs text-slate-400 font-mono flex items-center gap-2 mt-0.5">
                              <span className="text-slate-500 font-semibold">{site.domain}</span>
                              <span>&bull;</span>
                              <span className="text-slate-400">id: {site.id}</span>
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Category & Source */}
                      <td className="px-5 py-4">
                        <div className="space-y-1">
                          <span className="inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-700 border border-slate-200/60">
                            {site.category}
                          </span>
                          <div className="text-[10px] text-slate-400 font-medium">
                            {site.source}
                          </div>
                        </div>
                      </td>

                      {/* Status */}
                      <td className="px-5 py-4">
                        {isEnabled ? (
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-800 border border-emerald-200 shadow-2xs">
                            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                            <span>Live & Enabled</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-rose-50 text-rose-800 border border-rose-200 shadow-2xs">
                            <span className="w-2 h-2 rounded-full bg-rose-500"></span>
                            <span>Suspended / Offline</span>
                          </span>
                        )}
                      </td>

                      {/* Toggle Switch */}
                      <td className="px-5 py-4 text-center">
                        <label className="relative inline-flex items-center cursor-pointer shrink-0">
                          <input
                            type="checkbox"
                            checked={isEnabled}
                            onChange={() => toggleSite(site.id, site.name)}
                            className="sr-only peer"
                          />
                          <div className="w-12 h-6.5 bg-slate-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5.5 after:w-5.5 after:transition-all peer-checked:bg-emerald-600 shadow-inner"></div>
                        </label>
                      </td>

                      {/* Actions */}
                      <td className="px-5 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <a
                            href={getLiveSiteDirectUrl(site.rawSite?.subdomain || site.id)}
                            target="_blank"
                            rel="noreferrer"
                            className="px-2.5 py-1.5 text-xs font-semibold rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-100 transition-all flex items-center gap-1"
                            title="Open live site"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                            <span>View</span>
                          </a>
                          <button
                            type="button"
                            onClick={() => {
                              if (onOpenEditor) {
                                onOpenEditor(
                                  site.rawSite || {
                                    id: site.id,
                                    siteName: site.name,
                                    templateId: site.templateId,
                                    pageTitle: site.desc,
                                    heroColor: site.heroColor,
                                    startInPreview: false,
                                  }
                                );
                              } else {
                                window.open(getPortalUrl("frontend", `?site=${encodeURIComponent(site.id)}#editor`), "_blank");
                              }
                            }}
                            className="px-3 py-1.5 text-xs font-bold rounded-xl bg-slate-900 hover:bg-slate-800 text-white transition-all shadow-xs flex items-center gap-1.5 cursor-pointer"
                            title="Open website builder"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                            <span>Builder</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => toggleSite(site.id, site.name)}
                            className={`px-3 py-1.5 text-xs font-bold rounded-xl border transition-all cursor-pointer ${
                              isEnabled
                                ? "border-rose-200 text-rose-700 hover:bg-rose-50"
                                : "border-emerald-200 text-emerald-700 hover:bg-emerald-50"
                            }`}
                          >
                            {isEnabled ? "Disable" : "Enable"}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* CARDS GRID VIEW */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredSites.map((site) => {
            const isEnabled = isSiteEnabled(site.id);
            return (
              <div
                key={site.id}
                className={`p-5 rounded-3xl border transition-all duration-200 flex flex-col justify-between space-y-4 shadow-xs ${
                  isEnabled
                    ? "bg-white border-slate-200 hover:border-slate-300 hover:shadow-md"
                    : "bg-rose-50/20 border-rose-200"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-3 mb-3">
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200/60">
                      {site.category}
                    </span>
                    <span className="text-[10px] text-slate-400 font-medium">
                      {site.source}
                    </span>
                  </div>

                  <div className="flex items-start gap-3">
                    <div
                      className="w-10 h-10 rounded-2xl flex items-center justify-center text-white font-black text-sm shrink-0 shadow-xs"
                      style={{ backgroundColor: site.heroColor || "#0f172a" }}
                    >
                      {site.name.charAt(0)}
                    </div>
                    <div className="min-w-0 flex-1">
                      <h4 className="font-bold text-slate-900 text-sm truncate">
                        {site.name}
                      </h4>
                      <p className="text-xs text-cyan-700 font-mono mt-0.5 truncate font-semibold">
                        {site.domain}
                      </p>
                    </div>
                  </div>

                  <p className="text-xs text-slate-500 mt-3 line-clamp-2 leading-relaxed">
                    {site.desc}
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
                  <div>
                    {isEnabled ? (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                        <span>Active</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold bg-rose-50 text-rose-800 border border-rose-200">
                        <span className="w-1.5 h-1.5 rounded-full bg-rose-500"></span>
                        <span>Disabled</span>
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-3">
                    <a
                      href={getLiveSiteDirectUrl(site.rawSite?.subdomain || site.id)}
                      target="_blank"
                      rel="noreferrer"
                      className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors"
                      title="Open Live Site"
                    >
                      <ExternalLink className="w-4 h-4" />
                    </a>
                    <button
                      type="button"
                      onClick={() => {
                        if (onOpenEditor) {
                          onOpenEditor(
                            site.rawSite || {
                              id: site.id,
                              siteName: site.name,
                              templateId: site.templateId,
                              pageTitle: site.desc,
                              heroColor: site.heroColor,
                              startInPreview: false,
                            }
                          );
                        } else {
                          window.open(getPortalUrl("frontend", `?site=${encodeURIComponent(site.id)}#editor`), "_blank");
                        }
                      }}
                      className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                      title="Edit in Website Builder"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>

                    <label className="relative inline-flex items-center cursor-pointer shrink-0">
                      <input
                        type="checkbox"
                        checked={isEnabled}
                        onChange={() => toggleSite(site.id, site.name)}
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-slate-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-600"></div>
                    </label>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ── CONFIRM SUSPEND ALL MODAL ── */}
      {confirmBulkModal === "disable-all" && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150">
          <div className="bg-white rounded-3xl shadow-2xl max-w-sm w-full p-6 text-center space-y-4 border border-rose-100">
            <div className="w-12 h-12 rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center mx-auto">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900">Emergency Suspend All Sites?</h3>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                This will immediately disable all {allSites.length} websites across the entire platform. Visitors and customers will see maintenance mode.
              </p>
            </div>
            <div className="flex gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setConfirmBulkModal(null)}
                className="flex-1 py-2 rounded-xl border border-slate-200 text-slate-700 text-xs font-semibold hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => handleBulkSet(false)}
                className="flex-1 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold shadow-xs cursor-pointer"
              >
                Confirm Suspend
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
