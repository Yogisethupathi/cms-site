import React from "react";
import {
  PanelLeft,
  Terminal,
  Search,
  RefreshCw,
  Download,
  LogOut,
  Globe,
  ExternalLink,
} from "lucide-react";
import { ScrollLetterReveal } from "@shared/scrollcraft";
import { getPortalUrl } from "@shared/utils/portalUrls.js";

export default function DeveloperTopNav({
  isCollapsed,
  onToggleSidebar,
  searchQuery,
  onSearchChange,
  onRefresh,
  onExport,
  currentUser,
  onLogout,
}) {
  const handleReturnToMainApp = () => {
    if (typeof window !== "undefined") {
      window.location.href = getPortalUrl("frontend");
    }
  };

  return (
    <header className="sticky top-0 z-40 h-[53px] px-4 md:px-6 bg-white/95 backdrop-blur-xs border-b border-[#e5e7eb] flex items-center justify-between gap-4 text-[#09090b]">
      {/* Left: Sidebar Toggle & Animated Branding */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onToggleSidebar}
          className="p-1.5 rounded text-[#6b7280] hover:text-[#09090b] hover:bg-[#f3f4f6] transition-colors cursor-pointer"
          title={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          <PanelLeft className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-2.5">
          <div className="w-6 h-6 rounded bg-[#09090b] text-white flex items-center justify-center shadow-xs">
            <Terminal className="w-3.5 h-3.5 text-white" />
          </div>
          <div className="flex items-center gap-2">
            <ScrollLetterReveal
              as="h1"
              text="Developer Console"
              className="text-xs md:text-sm font-semibold tracking-tight text-[#09090b]"
              mode="words"
            />
          </div>
        </div>
      </div>

      {/* Right: Search, Export & Actions */}
      <div className="flex items-center gap-2">
        {/* Search Input */}
        <div className="relative hidden md:block w-56 lg:w-64">
          <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-[#9ca3af]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search tickets by ID, name, or text..."
            className="w-full pl-8 pr-3 py-1.5 text-xs rounded bg-[#f9fafb] border border-[#e5e7eb] text-[#09090b] placeholder-[#9ca3af] outline-none focus:border-[#5e6ad2] focus:bg-white transition-colors"
          />
        </div>

        {/* Link to Main Storefront */}
        <button
          type="button"
          onClick={handleReturnToMainApp}
          title="Return to Public Storefront & Workspace"
          className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded text-xs font-medium bg-white hover:bg-[#f9fafb] text-[#374151] border border-[#e5e7eb] transition-colors cursor-pointer shadow-xs"
        >
          <Globe className="w-3.5 h-3.5 text-[#6b7280]" />
          <span>Main Site</span>
        </button>

        {/* Force Refresh */}
        <button
          type="button"
          onClick={onRefresh}
          className="p-1.5 rounded text-[#6b7280] hover:text-[#09090b] hover:bg-[#f3f4f6] border border-[#e5e7eb] transition-colors cursor-pointer bg-white"
          title="Synchronize queue"
        >
          <RefreshCw className="w-3.5 h-3.5" />
        </button>

        {/* Export JSON */}
        <button
          type="button"
          onClick={onExport}
          className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded text-xs font-medium bg-white hover:bg-[#f9fafb] text-[#374151] border border-[#e5e7eb] transition-colors cursor-pointer shadow-xs"
          title="Export tickets JSON"
        >
          <Download className="w-3.5 h-3.5 text-[#6b7280]" />
          <span>Export</span>
        </button>

        {/* Active Developer Persona & Sign Out */}
        {currentUser && !currentUser.isGuest && (
          <div className="flex items-center gap-2 pl-2 border-l border-[#e5e7eb]">
            <div className="flex items-center gap-2 px-2.5 py-1 rounded-lg bg-[#f9fafb] border border-[#e5e7eb]">
              <div
                className={`w-5 h-5 rounded-md bg-gradient-to-tr ${
                  currentUser.avatarBg || "from-indigo-600 to-blue-700"
                } text-white flex items-center justify-center text-[10px] font-bold`}
              >
                {currentUser.initials || "DEV"}
              </div>
              <div className="hidden sm:flex flex-col text-left">
                <span className="text-[11px] font-bold text-[#09090b] leading-tight truncate max-w-[120px]">
                  {currentUser.name}
                </span>
                <span className="text-[9px] text-[#6b7280] leading-tight font-medium">
                  {currentUser.role}
                </span>
              </div>
            </div>
            {onLogout && (
              <button
                type="button"
                onClick={onLogout}
                title="Sign Out Developer Console"
                className="p-1.5 rounded-lg text-[#6b7280] hover:text-rose-600 hover:bg-rose-50 border border-transparent hover:border-rose-200 transition-colors cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        )}
      </div>
    </header>
  );
}
