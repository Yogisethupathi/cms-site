import React from "react";
import {
  PanelLeft,
  Search,
  Bell,
  HelpCircle,
  Plus,
  Terminal,
} from "lucide-react";
import ScrollhausMusicPlayer from "./ScrollhausMusicPlayer.jsx";

export default function CMSTopNav({
  isCollapsed,
  onToggleSidebar,
  searchQuery,
  onSearchChange,
  darkMode = false,
  onOpenNotifications,
  unreadCount = 3,
  onCreateNewSite,
  onRaiseTicket,
  onOpenDeveloperPanel,
}) {

  return (
    <header
      className="sticky top-[49px] sm:top-[53px] h-14 px-2.5 sm:px-4 md:px-6 flex items-center justify-between gap-2 border-b shrink-0 z-20 bg-[#edf1f5]/95 backdrop-blur-md border-[#d8e1ea] text-[#0f172a]"
    >
      {/* Left: Sidebar toggle & Global Search (Claymorphic Inset Input) */}
      <div className="flex items-center gap-2 sm:gap-3 flex-1 min-w-0 max-w-xl">
        <button
          type="button"
          onClick={onToggleSidebar}
          className="lg:hidden p-2 rounded-xl clay-btn text-[#64748b] hover:text-[#0f172a] transition-colors cursor-pointer shrink-0"
          title="Open navigation menu"
          aria-label="Open navigation menu"
        >
          <PanelLeft className="w-4 h-4" />
        </button>

        {/* Global Search Bar (Sunken Clay Inset) */}
        <div className="relative flex-1 min-w-0">
          <Search className="w-3.5 h-3.5 absolute left-3 sm:left-3.5 top-1/2 -translate-y-1/2 text-[#64748b]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search websites, domains, orders, products..."
            className="w-full pl-8 sm:pl-9 pr-3 sm:pr-4 py-2 text-xs clay-inset text-[#0f172a] placeholder-[#94a3b8] font-normal transition-all outline-none"
          />
        </div>
      </div>

      {/* Right: Actions, Notifications & Role Profile */}
      <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0 ml-1 sm:ml-4">
        {/* Help icon */}
        <button
          type="button"
          className="p-2 rounded-xl clay-btn text-[#64748b] hover:text-[#0f172a] transition-colors hidden sm:flex cursor-pointer"
          title="Help & Documentation"
        >
          <HelpCircle className="w-4 h-4" />
        </button>

        {/* Raise Engineering Ticket Action */}
        {onRaiseTicket && (
          <button
            type="button"
            onClick={onRaiseTicket}
            className="flex items-center gap-2 px-2 sm:px-3 py-1.5 clay-btn text-[#0f172a] font-medium text-xs transition-all cursor-pointer"
            title="Raise an engineering ticket to Developer Console"
          >
            <Terminal className="w-3.5 h-3.5 text-[#6366f1]" />
            <span className="hidden sm:inline">Raise Ticket</span>
          </button>
        )}

        {/* Quick New Site Action (Tactile Clay Button - No Unwanted Circle Box) */}
        {onCreateNewSite && (
          <button
            type="button"
            onClick={onCreateNewSite}
            className="flex items-center gap-1.5 px-2 sm:px-3 py-1.5 clay-btn-primary font-medium text-xs transition-all cursor-pointer"
            title="Create New Website Workspace"
          >
            <Plus className="w-3.5 h-3.5 text-white" />
            <span className="hidden sm:inline">New Site</span>
          </button>
        )}

        {/* Notifications Bell with Counter */}
        <button
          type="button"
          onClick={onOpenNotifications}
          className="relative p-2 rounded-xl clay-btn text-[#64748b] hover:text-[#0f172a] transition-colors cursor-pointer"
          title="View Notifications"
        >
          <Bell className="w-4 h-4" />
          {unreadCount > 0 && (
            <span className="absolute -top-1.5 -right-1.5 px-1.5 py-0.2 rounded-md bg-[#0f172a] text-white text-[9px] font-mono-numbers font-semibold">
              {unreadCount}
            </span>
          )}
        </button>

        <div className="h-4 w-px bg-[#d8e1ea] mx-1 hidden sm:block" />

        {/* Scrollhaus-Style Floating Music Player */}
        <ScrollhausMusicPlayer />
      </div>
    </header>
  );
}
