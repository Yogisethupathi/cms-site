import React, { useState, useEffect, useCallback, useMemo } from "react";
import {
  Globe,
  Plus,
  RefreshCw,
  Search,
  ExternalLink,
  Edit3,
  Sliders,
  CheckCircle2,
  Clock,
  Shield,
  Layers,
  Sparkles,
  UserCheck,
  Radio,
  X,
  AlertCircle,
  Copy,
  ChevronRight,
  Monitor,
  Layout,
  Store,
} from "lucide-react";
import { apiGet, apiPost } from "@shared/utils/apiClient.js";
import { getPortalUrl, getLiveSiteDirectUrl } from "@shared/utils/portalUrls.js";
import toast from "../utils/toast.js";

const TEMPLATES = [
  { id: "ecommerce", name: "Voltix Tech Flagship", type: "ecommerce", icon: Store, desc: "High-volume gadgets, electronics & hardware catalog" },
  { id: "jewels", name: "Princess Jewels & Bridal", type: "ecommerce", icon: Sparkles, desc: "Luxury boutique, bespoke gemstones & bridal rentals" },
  { id: "restaurant", name: "Punjab Grill Fine Dining", type: "restaurant_cafe", icon: Layout, desc: "Regal culinary menu, VIP table bookings & banqueting" },
  { id: "cafe", name: "Rameshwaram Cafe QuickService", type: "restaurant_cafe", icon: CoffeeIcon, desc: "Heritage south-Indian breakfast quick service" },
  { id: "portfolio", name: "Executive Portfolio & Agency", type: "other", icon: Monitor, desc: "Minimalist corporate agency & developer showcases" },
];

function CoffeeIcon(props) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M17 8h1a4 4 0 1 1 0 8h-1" />
      <path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4Z" />
      <line x1="6" y1="2" x2="6" y2="4" />
      <line x1="10" y1="2" x2="10" y2="4" />
      <line x1="14" y1="2" x2="14" y2="4" />
    </svg>
  );
}

export default function WebsitesManagementView() {
  const [sites, setSites] = useState([]);
  const [cmsSites, setCmsSites] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterStatus, setFilterStatus] = useState("all"); // "all" | "published" | "draft"

  // Create Modal State
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [createLoading, setCreateLoading] = useState(false);
  const [title, setTitle] = useState("");
  const [subdomain, setSubdomain] = useState("");
  const [subdomainStatus, setSubdomainStatus] = useState(null); // null | "checking" | "available" | "taken" | "invalid"
  const [selectedTemplate, setSelectedTemplate] = useState("ecommerce");
  const [selectedOwnerId, setSelectedOwnerId] = useState("");

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [sitesRes, cmsRes, usersRes] = await Promise.allSettled([
        apiGet("/api/developer/sites?all=true"),
        apiGet("/api/developer/cms-websites?all=true"),
        apiGet("/api/developer/users?limit=100"),
      ]);

      if (sitesRes.status === "fulfilled" && sitesRes.value?.success) {
        setSites(sitesRes.value.sites || []);
      }
      if (cmsRes.status === "fulfilled" && cmsRes.value?.success) {
        setCmsSites(cmsRes.value.websites || []);
      }
      if (usersRes.status === "fulfilled" && usersRes.value?.success) {
        setUsers(usersRes.value.users || []);
      }
    } catch (err) {
      toast.error("Failed loading website registry: " + err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Subdomain availability check debounced
  useEffect(() => {
    const clean = subdomain.trim().toLowerCase().replace(/[^a-z0-9-]/g, "");
    if (!clean) {
      setSubdomainStatus(null);
      return;
    }
    if (clean.length < 3) {
      setSubdomainStatus("invalid");
      return;
    }

    setSubdomainStatus("checking");
    const timer = setTimeout(async () => {
      try {
        const res = await apiGet(`/api/publish/subdomain/${encodeURIComponent(clean)}/available`);
        if (res?.available) {
          setSubdomainStatus("available");
        } else {
          setSubdomainStatus("taken");
        }
      } catch {
        setSubdomainStatus("available"); // graceful fallback
      }
    }, 350);

    return () => clearTimeout(timer);
  }, [subdomain]);

  const handleCreateSite = async (e) => {
    e.preventDefault();
    if (!title.trim()) {
      toast.error("Website title is required.");
      return;
    }
    if (subdomainStatus === "taken") {
      toast.error("Please choose an available subdomain.");
      return;
    }

    setCreateLoading(true);
    try {
      const payload = {
        title: title.trim(),
        templateId: selectedTemplate,
        subdomain: subdomain.trim().toLowerCase(),
        ownerId: selectedOwnerId || undefined,
      };

      const res = await apiPost("/api/developer/sites", payload);
      if (res?.success && res.site) {
        toast.success(`Website '${res.site.title}' created and registered.`);
        setIsCreateOpen(false);
        setTitle("");
        setSubdomain("");
        setSelectedOwnerId("");
        loadData();
      } else {
        toast.error(res?.message || "Failed creating website.");
      }
    } catch (err) {
      toast.error(err.message || "Failed creating website.");
    } finally {
      setCreateLoading(false);
    }
  };

  const handleTogglePublish = async (site) => {
    const isPublished = site.published || site.isPublished;
    const action = isPublished ? "unpublish" : "publish";
    try {
      const endpoint = `/api/developer/sites/${site._id}/${action}`;
      const res = await apiPost(endpoint, {});
      if (res?.success) {
        toast.success(`Website '${site.title}' is now ${isPublished ? "unpublished" : "live & published"}!`);
        loadData();
      } else {
        toast.error(res?.message || `Failed to ${action} website.`);
      }
    } catch (err) {
      toast.error(err.message || `Failed to ${action} website.`);
    }
  };

  const stats = useMemo(() => {
    const total = sites.length;
    const published = sites.filter((s) => s.published || s.isPublished).length;
    const drafts = total - published;
    const uniqueOwners = new Set(sites.map((s) => s.owner?._id || s.owner).filter(Boolean)).size;
    return { total, published, drafts, uniqueOwners };
  }, [sites]);

  const filteredSites = useMemo(() => {
    return sites.filter((site) => {
      const matchesSearch =
        !searchQuery ||
        (site.title || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
        (site.subdomain || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
        (site.clientId || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
        (site.owner?.name || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
        (site.owner?.email || "").toLowerCase().includes(searchQuery.toLowerCase());

      const isPub = site.published || site.isPublished;
      const matchesStatus =
        filterStatus === "all" ||
        (filterStatus === "published" && isPub) ||
        (filterStatus === "draft" && !isPub);

      return matchesSearch && matchesStatus;
    });
  }, [sites, searchQuery, filterStatus]);

  return (
    <div className="space-y-6">
      {/* Top Metrics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-xl border border-[#e5e7eb] shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-[#6b7280]">Total Registered Sites</p>
            <p className="text-2xl font-bold text-[#09090b] mt-1">{stats.total}</p>
          </div>
          <div className="w-10 h-10 rounded-lg bg-[#eef2ff] text-[#4f46e5] flex items-center justify-center">
            <Globe className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-[#e5e7eb] shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-[#6b7280]">Published & Live Sites</p>
            <p className="text-2xl font-bold text-emerald-600 mt-1">{stats.published}</p>
          </div>
          <div className="w-10 h-10 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-[#e5e7eb] shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-[#6b7280]">Drafts / In Development</p>
            <p className="text-2xl font-bold text-amber-600 mt-1">{stats.drafts}</p>
          </div>
          <div className="w-10 h-10 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
            <Clock className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-[#e5e7eb] shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-[#6b7280]">Assigned Site Owners</p>
            <p className="text-2xl font-bold text-indigo-600 mt-1">{stats.uniqueOwners}</p>
          </div>
          <div className="w-10 h-10 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
            <UserCheck className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Control Bar */}
      <div className="bg-white p-4 rounded-xl border border-[#e5e7eb] shadow-xs flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="flex items-center gap-3 w-full md:w-auto flex-1 max-w-lg">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#9ca3af] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by title, subdomain, owner or client ID..."
              className="w-full pl-9 pr-3 py-2 text-xs rounded-lg border border-[#e5e7eb] focus:outline-none focus:ring-2 focus:ring-[#5e6ad2] bg-[#f9fafb]"
            />
          </div>

          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="text-xs px-3 py-2 rounded-lg border border-[#e5e7eb] bg-white text-[#374151] focus:outline-none focus:ring-2 focus:ring-[#5e6ad2]"
          >
            <option value="all">All Statuses</option>
            <option value="published">Published</option>
            <option value="draft">Draft</option>
          </select>
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto justify-end">
          <button
            type="button"
            onClick={loadData}
            disabled={loading}
            className="p-2 text-xs font-medium text-[#4b5563] hover:text-[#09090b] hover:bg-[#f3f4f6] rounded-lg border border-[#e5e7eb] flex items-center gap-1.5 transition-colors cursor-pointer"
            title="Refresh registry"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
            <span className="hidden sm:inline">Refresh</span>
          </button>

          <button
            type="button"
            onClick={() => setIsCreateOpen(true)}
            className="px-3.5 py-2 text-xs font-semibold text-white bg-[#5e6ad2] hover:bg-[#4f5ac4] rounded-lg shadow-xs flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Create Website</span>
          </button>
        </div>
      </div>

      {/* Websites List Table */}
      <div className="bg-white rounded-xl border border-[#e5e7eb] shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#f9fafb] border-b border-[#e5e7eb] text-[11px] font-semibold text-[#6b7280] uppercase tracking-wider">
                <th className="py-3 px-4">Website & Client ID</th>
                <th className="py-3 px-4">Subdomain / Live URL</th>
                <th className="py-3 px-4">Assigned Owner</th>
                <th className="py-3 px-4">Template</th>
                <th className="py-3 px-4">Publish Status</th>
                <th className="py-3 px-4 text-right">Actions & Portals</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e5e7eb] text-xs">
              {filteredSites.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-[#6b7280]">
                    {loading ? (
                      <div className="flex items-center justify-center gap-2">
                        <RefreshCw className="w-4 h-4 animate-spin text-[#5e6ad2]" />
                        <span>Loading websites from database...</span>
                      </div>
                    ) : (
                      <div>
                        <Globe className="w-8 h-8 text-[#9ca3af] mx-auto mb-2 opacity-50" />
                        <p className="font-medium text-[#374151]">No websites found</p>
                        <p className="text-xs text-[#9ca3af] mt-0.5">Create your first website or adjust search filters.</p>
                      </div>
                    )}
                  </td>
                </tr>
              ) : (
                filteredSites.map((site) => {
                  const isPublished = site.published || site.isPublished;
                  const ownerName = site.owner?.name || "Unassigned";
                  const ownerEmail = site.owner?.email || "";
                  const liveUrl = getLiveSiteDirectUrl(site.subdomain || site.clientId || site._id);
                  const editorUrl = getLiveSiteDirectUrl(site.subdomain || site._id);
                  const adminUrl = getPortalUrl("admin", `?websiteId=${encodeURIComponent(site.clientId || site._id)}`);

                  return (
                    <tr key={site._id || site.id} className="hover:bg-[#f9fafb] transition-colors group">
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-lg bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-700 font-bold text-xs shrink-0">
                            {(site.title || "W")[0].toUpperCase()}
                          </div>
                          <div className="min-w-0">
                            <p className="font-semibold text-[#09090b] truncate">{site.title || "Untitled Website"}</p>
                            <p className="text-[11px] font-mono text-[#6b7280] truncate">
                              ID: {site.clientId || site._id}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="py-3.5 px-4">
                        {site.subdomain ? (
                          <div className="flex items-center gap-1.5 font-mono text-[11px]">
                            <span className="text-[#09090b] font-medium">{site.subdomain}</span>
                            <span className="text-[#9ca3af]">.marqwon.app</span>
                            <a
                              href={liveUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="text-[#5e6ad2] hover:text-[#4f5ac4] ml-1"
                              title="Open public website"
                            >
                              <ExternalLink className="w-3.5 h-3.5" />
                            </a>
                          </div>
                        ) : (
                          <span className="text-[#9ca3af] italic">None configured</span>
                        )}
                      </td>

                      <td className="py-3.5 px-4">
                        <div>
                          <p className="font-medium text-[#09090b]">{ownerName}</p>
                          {ownerEmail && <p className="text-[11px] text-[#6b7280] truncate">{ownerEmail}</p>}
                        </div>
                      </td>

                      <td className="py-3.5 px-4">
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-medium bg-slate-100 text-slate-700 border border-slate-200">
                          {site.templateId || "ecommerce"}
                        </span>
                      </td>

                      <td className="py-3.5 px-4">
                        {isPublished ? (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                            Published
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium bg-amber-50 text-amber-700 border border-amber-200">
                            <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                            Draft
                          </span>
                        )}
                      </td>

                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {/* Publish/Unpublish toggle */}
                          <button
                            type="button"
                            onClick={() => handleTogglePublish(site)}
                            className={`px-2.5 py-1 rounded text-[11px] font-medium border cursor-pointer transition-colors ${
                              isPublished
                                ? "bg-white text-rose-600 border-rose-200 hover:bg-rose-50"
                                : "bg-emerald-600 text-white border-emerald-600 hover:bg-emerald-700"
                            }`}
                          >
                            {isPublished ? "Unpublish" : "Publish"}
                          </button>

                          {/* Open Builder */}
                          <a
                            href={editorUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="px-2.5 py-1 rounded text-[11px] font-medium bg-white text-[#374151] border border-[#e5e7eb] hover:bg-[#f3f4f6] flex items-center gap-1 transition-colors"
                            title="Open in Website Builder / Editor (Port 5173)"
                          >
                            <Edit3 className="w-3 h-3 text-[#5e6ad2]" />
                            <span>Builder</span>
                          </a>

                          {/* Open Admin Panel */}
                          <a
                            href={adminUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="px-2.5 py-1 rounded text-[11px] font-medium bg-indigo-50 text-indigo-700 border border-indigo-200 hover:bg-indigo-100 flex items-center gap-1 transition-colors"
                            title="Open Connected Admin Panel (Port 5174)"
                          >
                            <Sliders className="w-3 h-3 text-indigo-600" />
                            <span>Admin Panel</span>
                          </a>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create Website Modal */}
      {isCreateOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-xl w-full p-6 shadow-2xl border border-[#e5e7eb] space-y-5 animate-in fade-in zoom-in duration-150">
            <div className="flex items-center justify-between border-b border-[#e5e7eb] pb-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-[#5e6ad2] text-white flex items-center justify-center font-bold text-sm">
                  <Globe className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-[#09090b]">Create & Provision Website</h3>
                  <p className="text-xs text-[#6b7280]">Connect directly with MongoDB, Admin Panel & live storefront</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsCreateOpen(false)}
                className="text-[#9ca3af] hover:text-[#09090b] p-1 rounded-md"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateSite} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#374151] mb-1">
                  Website Title *
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Apex Hardware & Gadgets"
                  className="w-full px-3 py-2 text-xs rounded-lg border border-[#e5e7eb] focus:outline-none focus:ring-2 focus:ring-[#5e6ad2]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#374151] mb-1">
                  Subdomain Route *
                </label>
                <div className="flex items-center rounded-lg border border-[#e5e7eb] focus-within:ring-2 focus-within:ring-[#5e6ad2] overflow-hidden bg-[#f9fafb]">
                  <input
                    type="text"
                    value={subdomain}
                    onChange={(e) => setSubdomain(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""))}
                    placeholder="e.g. apex-hardware"
                    className="flex-1 px-3 py-2 text-xs font-mono bg-transparent focus:outline-none"
                  />
                  <span className="px-3 py-2 text-xs font-mono text-[#6b7280] bg-[#f3f4f6] border-l border-[#e5e7eb]">
                    .marqwon.app
                  </span>
                </div>
                {subdomainStatus && (
                  <div className="mt-1 flex items-center gap-1.5 text-[11px]">
                    {subdomainStatus === "checking" && (
                      <span className="text-[#6b7280] flex items-center gap-1">
                        <RefreshCw className="w-3 h-3 animate-spin" /> Checking availability...
                      </span>
                    )}
                    {subdomainStatus === "available" && (
                      <span className="text-emerald-600 flex items-center gap-1 font-medium">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Subdomain is available!
                      </span>
                    )}
                    {subdomainStatus === "taken" && (
                      <span className="text-rose-600 flex items-center gap-1 font-medium">
                        <AlertCircle className="w-3.5 h-3.5" /> Subdomain is already taken.
                      </span>
                    )}
                    {subdomainStatus === "invalid" && (
                      <span className="text-amber-600">Must be at least 3 alphanumeric characters.</span>
                    )}
                  </div>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#374151] mb-1.5">
                  Select Architectural Foundation / Template
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-48 overflow-y-auto pr-1">
                  {TEMPLATES.map((tmpl) => {
                    const Icon = tmpl.icon;
                    const isSelected = selectedTemplate === tmpl.id;
                    return (
                      <div
                        key={tmpl.id}
                        onClick={() => setSelectedTemplate(tmpl.id)}
                        className={`p-2.5 rounded-lg border cursor-pointer transition-all ${
                          isSelected
                            ? "border-[#5e6ad2] bg-[#f0f2fe] ring-1 ring-[#5e6ad2]"
                            : "border-[#e5e7eb] hover:border-[#cbd5e1] bg-white"
                        }`}
                      >
                        <div className="flex items-center gap-2 mb-1">
                          <Icon className={`w-4 h-4 ${isSelected ? "text-[#5e6ad2]" : "text-[#6b7280]"}`} />
                          <span className="text-xs font-semibold text-[#09090b]">{tmpl.name}</span>
                        </div>
                        <p className="text-[11px] text-[#6b7280] leading-snug">{tmpl.desc}</p>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#374151] mb-1">
                  Assign Website Owner (Tenant Isolation)
                </label>
                <select
                  value={selectedOwnerId}
                  onChange={(e) => setSelectedOwnerId(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-[#e5e7eb] bg-white text-[#374151] focus:outline-none focus:ring-2 focus:ring-[#5e6ad2]"
                >
                  <option value="">Assign to Me (Developer)</option>
                  {users.map((u) => (
                    <option key={u._id || u.id} value={u._id || u.id}>
                      {u.name} ({u.email}) — Role: {u.role}
                    </option>
                  ))}
                </select>
                <p className="text-[11px] text-[#6b7280] mt-1">
                  Website ownership gives this tenant full isolated access to manage orders, products & customers in their Admin Panel.
                </p>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#e5e7eb]">
                <button
                  type="button"
                  onClick={() => setIsCreateOpen(false)}
                  className="px-3.5 py-2 text-xs font-medium text-[#4b5563] hover:text-[#09090b] hover:bg-[#f3f4f6] rounded-lg border border-[#e5e7eb] transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={createLoading || subdomainStatus === "taken"}
                  className="px-4 py-2 text-xs font-semibold text-white bg-[#5e6ad2] hover:bg-[#4f5ac4] disabled:opacity-50 rounded-lg shadow-xs flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  {createLoading ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      <span>Creating...</span>
                    </>
                  ) : (
                    <span>Create Website</span>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
