import React, { useState, useMemo } from "react";
import {
  Search,
  Plus,
  Pencil,
  Eye,
  Trash2,
  Copy,
  ExternalLink,
  Layout,
  Globe,
  Share2,
  TrendingUp,
} from "lucide-react";

export default function CMSMyWebsitesView({
  sites = [],
  currentUser = null,
  onCreateNewSite,
  onOpenEditor,
  onOpenLivePreview,
  onTogglePublish,
  onDeleteSite,
  onDuplicateSite,
  darkMode = false,
}) {
  const [searchQuery, setSearchQuery] = useState("");
  const [filterCategory, setFilterCategory] = useState("all");
  const isSuperAdmin = currentUser?.role === "super_admin";
  const singleWebsiteReached = !isSuperAdmin && sites.length >= 1;

  const handleCopyLink = (domain, e) => {
    if (e && e.stopPropagation) e.stopPropagation();
    const url = `https://${domain}`;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(url);
    }
  };

  const filteredSites = useMemo(() => {
    return sites.filter((site) => {
      const matchesSearch =
        site.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        site.domain?.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory =
        filterCategory === "all" ||
        site.category?.toLowerCase() === filterCategory.toLowerCase();
      return matchesSearch && matchesCategory;
    });
  }, [sites, searchQuery, filterCategory]);

  return (
    <div className="space-y-6">
      {/* ── 1. HEADER & ACTIONS ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <h1 className="text-xl md:text-2xl font-bold tracking-tight text-[#0f172a]">
              My Websites & Studio Workspaces
            </h1>
            <span className="clay-pill text-[10px] font-semibold text-[#0f172a]">
              {isSuperAdmin ? "Site Builder" : "1 Website Plan"}
            </span>
          </div>
          <p className="text-xs md:text-sm text-[#64748b] font-medium">
            {isSuperAdmin
              ? "Design, edit in page builder, preview live, duplicate workspaces, and deploy custom landing pages"
              : "Your user plan includes 1 website workspace — design, customize, and publish it live."}
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            if (singleWebsiteReached && sites[0]) {
              onOpenEditor && onOpenEditor(sites[0]);
              return;
            }
            onCreateNewSite && onCreateNewSite();
          }}
          className="clay-btn-primary inline-flex items-center justify-center gap-1.5 px-4 py-2 font-semibold text-xs shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>{singleWebsiteReached ? "Open My Website (1/1)" : "New Website"}</span>
        </button>
      </div>

      {/* ── 2. SEARCH & CATEGORY FILTER ── */}
      <div className="clay-card p-3.5 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#64748b]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search my websites by title or domain..."
            className="clay-inset w-full pl-9 pr-4 py-2 text-xs text-[#0f172a] outline-none"
          />
        </div>

        <div className="flex items-center gap-2.5">
          <select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            className="clay-btn text-xs px-3 py-2 outline-none cursor-pointer text-[#0f172a] font-semibold"
          >
            <option value="all">All Categories</option>
            <option value="Hospitality">Hospitality</option>
            <option value="Fine Dining">Fine Dining</option>
            <option value="Heritage">Heritage</option>
            <option value="Portfolio">Portfolio</option>
            <option value="Custom">Custom</option>
          </select>

          <span className="text-xs text-[#64748b] font-mono-numbers hidden sm:inline">
            {filteredSites.length} of {sites.length} sites
          </span>
        </div>
      </div>

      {/* ── 3. SITES GRID ── */}
      {filteredSites.length === 0 ? (
        <div className="clay-card p-12 text-center max-w-md mx-auto my-6">
          <Layout className="w-8 h-8 text-[#0f172a] mx-auto mb-3" />
          <h4 className="text-sm font-bold text-[#0f172a]">No Sites Found</h4>
          <p className="text-xs text-[#64748b] mt-1 mb-4">
            {searchQuery
              ? `No websites matched "${searchQuery}".`
              : "Create your first website project to begin designing in the visual builder."}
          </p>
          <button
            type="button"
            onClick={onCreateNewSite}
            className="clay-btn-primary inline-flex items-center gap-1.5 px-4 py-2 font-semibold text-xs cursor-pointer"
          >
            <Plus className="w-4 h-4" /> Create New Site
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filteredSites.map((site) => {
            const isPublished = site.status !== "Draft";

            return (
              <div
                key={site.id}
                onClick={() => onOpenEditor && onOpenEditor(site)}
                className="group relative clay-card clay-card-interactive overflow-hidden flex flex-col cursor-pointer"
              >
                {/* Thumbnail / Hero Preview Bar */}
                <div
                  className="h-40 w-full relative overflow-hidden bg-slate-100 flex items-center justify-center"
                  style={{ backgroundColor: site.heroColor || undefined }}
                >
                  {site.heroImage ? (
                    <img
                      src={site.heroImage}
                      alt={site.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  ) : (
                    <div className="flex flex-col items-center gap-2 text-[#64748b]">
                      <Layout className="w-8 h-8" />
                      <span className="text-xs font-mono">Workspace Canvas</span>
                    </div>
                  )}

                  <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-60" />

                  {/* Status badge with click to toggle */}
                  <div className="absolute top-3 left-3 flex items-center gap-1.5 z-10">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (onTogglePublish) onTogglePublish(site);
                      }}
                      title="Click to toggle publication status"
                      className="clay-pill text-[10px] font-mono-numbers font-semibold text-[#0f172a] cursor-pointer"
                    >
                      <span>{site.status || "Published"}</span>
                    </button>
                  </div>

                  {/* Views counter */}
                  <div className="absolute top-3 right-3 clay-pill text-[10px] font-mono-numbers font-semibold text-[#0f172a] flex items-center gap-1 z-10">
                    <TrendingUp className="w-3 h-3 text-cyan-600" />
                    <span>{site.views || "1.2k"} views</span>
                  </div>

                  {/* Edit & Preview hover overlay buttons */}
                  <div className="absolute inset-0 bg-slate-950/40 backdrop-blur-[2px] opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2.5 z-20">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (onOpenEditor) onOpenEditor(site);
                      }}
                      className="clay-btn-primary px-3.5 py-2 font-semibold text-xs flex items-center gap-1.5 cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      <span>Open in Builder</span>
                    </button>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (onOpenLivePreview) onOpenLivePreview(site);
                        else if (onOpenEditor) onOpenEditor({ ...site, startInPreview: true });
                      }}
                      className="clay-btn px-3.5 py-2 font-semibold text-xs flex items-center gap-1.5 cursor-pointer text-[#0f172a]"
                    >
                      <Eye className="w-3.5 h-3.5 text-cyan-600" />
                      <span>Live Preview</span>
                    </button>
                  </div>
                </div>

                {/* Site Content Info */}
                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="text-sm sm:text-base font-bold truncate text-[#0f172a] group-hover:text-amber-600 transition-colors">
                        {site.title}
                      </h4>
                      <span className="clay-pill text-[10px] font-semibold text-[#0f172a] shrink-0">
                        {site.category || "General"}
                      </span>
                    </div>

                    <p className="text-xs text-[#64748b] line-clamp-2 leading-relaxed">
                      {site.pageTitle || "Custom website built with Marqwon Studio."}
                    </p>

                    <div className="flex items-center gap-1 text-[11px] font-mono text-[#0f172a] pt-1">
                      <Globe className="w-3 h-3 shrink-0 text-[#64748b]" />
                      <span className="truncate">{site.domain || "marqwon.app"}</span>
                    </div>
                  </div>

                  {/* Footer Actions */}
                  <div className="pt-3 border-t border-[#d8e1ea] flex items-center justify-between text-xs">
                    <span className="text-[11px] text-[#64748b] font-mono-numbers">
                      {site.opened || "Recent"}
                    </span>

                    <div className="flex items-center gap-1.5">
                      {/* Live Preview Button */}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          if (onOpenLivePreview) onOpenLivePreview(site);
                          else if (onOpenEditor) onOpenEditor({ ...site, startInPreview: true });
                        }}
                        title="Live Preview"
                        className="clay-btn p-1.5 text-[#64748b] hover:text-[#0f172a]"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>

                      {/* Copy Link */}
                      <button
                        type="button"
                        onClick={(e) => handleCopyLink(site.domain, e)}
                        title="Copy Public Link"
                        className="clay-btn p-1.5 text-[#64748b] hover:text-[#0f172a]"
                      >
                        <Share2 className="w-3.5 h-3.5" />
                      </button>

                      {/* Duplicate (hidden when user is at 1-website limit) */}
                      {!singleWebsiteReached && (
                        <button
                          type="button"
                          onClick={(e) => onDuplicateSite && onDuplicateSite(site, e)}
                          title="Duplicate Site"
                          className="clay-btn p-1.5 text-[#64748b] hover:text-[#0f172a]"
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </button>
                      )}

                      {/* Delete */}
                      <button
                        type="button"
                        onClick={(e) => onDeleteSite && onDeleteSite(site.id, e)}
                        title="Delete Site"
                        className="clay-btn p-1.5 text-[#64748b] hover:text-rose-600"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
