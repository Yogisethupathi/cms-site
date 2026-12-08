import React, { useState, useRef, useEffect } from "react";
import {
  PanelLeft,
  Search,
  Bell,
  HelpCircle,
  ChevronDown,
  ShieldCheck,
  User,
  Users,
  Check,
  LogOut,
  Plus,
  Terminal,
} from "lucide-react";
import { INITIAL_CMS_CUSTOMERS } from "../utils/cmsTrackerData";
import ScrollhausMusicPlayer from "./ScrollhausMusicPlayer.jsx";

export default function CMSTopNav({
  isCollapsed,
  onToggleSidebar,
  searchQuery,
  onSearchChange,
  currentUser,
  onSwitchUser,
  darkMode = false,
  onOpenNotifications,
  unreadCount = 3,
  onCreateNewSite,
  onRaiseTicket,
  onOpenDeveloperPanel,
}) {
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClick = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setUserDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const isSuperAdmin = currentUser?.role === "super_admin";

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

        {/* Role & User Profile Switcher */}
        <div className="relative" ref={dropdownRef}>
          <button
            type="button"
            onClick={() => setUserDropdownOpen(!userDropdownOpen)}
            className="flex items-center gap-2 sm:gap-2.5 px-2 sm:px-3 py-1.5 rounded-xl clay-btn text-[#0f172a] transition-all cursor-pointer text-xs"
          >
            {/* Avatar Badge with Initials */}
            <div
              className={`w-6 h-6 rounded-lg flex items-center justify-center font-bold text-[10px] text-white clay-pill ${
                isSuperAdmin
                  ? "bg-[#18181b]"
                  : "bg-[#475569]"
              }`}
            >
              {isSuperAdmin ? "SA" : currentUser?.initials || "CU"}
            </div>

            <div className="text-left hidden md:block">
              <span className="text-xs font-semibold leading-tight block truncate max-w-[130px] text-[#0f172a]">
                {currentUser?.name || "Admin User"}
              </span>
              <span className="text-[10px] text-[#64748b] font-medium block leading-tight">
                {isSuperAdmin ? "Super Admin" : "Website Owner"}
              </span>
            </div>

            <ChevronDown className="w-3.5 h-3.5 text-[#64748b]" />
          </button>

          {/* User Switcher Dropdown */}
          {userDropdownOpen && (
            <div
              className="absolute right-0 mt-2 w-72 max-w-[calc(100vw-24px)] clay-card p-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150"
            >
              <div className="px-3 py-2 border-b border-[#e2e8f0]">
                <div className="text-[10px] font-semibold uppercase tracking-wider text-[#64748b]">
                  Switch Active Role & Account
                </div>
                <p className="text-[11px] text-[#64748b] mt-0.5">
                  Test role-based access control and tenant isolation
                </p>
              </div>

              {/* Super Admin Option */}
              <div className="py-1">
                <button
                  type="button"
                  onClick={() => {
                    onSwitchUser({
                      id: "usr_root",
                      name: "Super Admin",
                      email: "superadmin@marqwon.internal",
                      role: "super_admin",
                      company: "Marqwon Platform Owner",
                      initials: "SA",
                    });
                    setUserDropdownOpen(false);
                  }}
                  className={`w-full flex items-center justify-between px-3 py-2 text-xs font-medium rounded-xl transition-colors ${
                    isSuperAdmin ? "text-[#0f172a] font-semibold clay-inset" : "text-[#0f172a] hover:bg-[#eef2f6]"
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <div className="w-6 h-6 rounded-lg bg-[#18181b] text-white flex items-center justify-center font-bold text-[10px] clay-pill">
                      SA
                    </div>
                    <div className="text-left">
                      <div className="text-xs font-medium text-[#0f172a]">Super Admin (Platform Owner)</div>
                      <div className="text-[10px] text-[#64748b]">All 7 CMS Websites, Full Access</div>
                    </div>
                  </div>
                  {isSuperAdmin && <Check className="w-4 h-4 text-[#0f172a]" />}
                </button>
              </div>

              <div className="px-3.5 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-[#5d5f60] border-t border-[#e8eaec]">
                Customer Accounts (Isolated Views)
              </div>

              {INITIAL_CMS_CUSTOMERS.map((cust) => {
                const isSelected = currentUser?.id === cust.id;
                return (
                  <button
                    key={cust.id}
                    type="button"
                    onClick={() => {
                      onSwitchUser(cust);
                      setUserDropdownOpen(false);
                    }}
                    className={`w-full flex items-center justify-between px-3.5 py-2 text-xs font-medium hover:bg-[#ebedee] transition-colors ${
                      isSelected ? "text-[#1b6c80] font-semibold bg-[#eaf4f7]" : "text-[#131416]"
                    }`}
                  >
                    <div className="flex items-center gap-2.5 truncate">
                      <div className={`w-6 h-6 rounded bg-gradient-to-br ${cust.avatarBg} text-white flex items-center justify-center font-bold text-[10px] shrink-0`}>
                        {cust.initials}
                      </div>
                      <div className="text-left truncate">
                        <div className="text-xs truncate text-[#131416]">{cust.name}</div>
                        <div className="text-[10px] text-[#5d5f60] truncate">{cust.company}</div>
                      </div>
                    </div>
                    {isSelected && <Check className="w-4 h-4 text-[#1b6c80] shrink-0" />}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
