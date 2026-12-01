import React, { useState } from "react";
import {
  LayoutDashboard,
  ShieldCheck,
  Store,
  Layout,
  Users,
  KeyRound,
  Activity,
  Database,
  Settings,
  ChevronLeft,
  ChevronRight,
  LogOut,
  Search,
  ExternalLink,
  Zap,
  Server,
  Cpu,
  Layers,
  ArrowLeft,
  X,
  Plus,
  ShoppingBag,
  Power,
  UserCheck,
  FileText,
  MessageSquareHeart,
  Inbox,
} from "lucide-react";

export const ADMIN_NAV_GROUPS = [
  {
    title: "Command & Control",
    items: [
      {
        id: "dashboard",
        label: "Dashboard",
        icon: LayoutDashboard,
        badge: "Live",
        badgeColor: "bg-blue-50 text-blue-700 border-blue-200",
        description: "Platform command radar, sites velocity & KPIs",
      },
      {
        id: "super-admin",
        label: "Super Admin Console",
        icon: ShieldCheck,
        badge: "Root",
        badgeColor: "bg-rose-50 text-rose-700 border-rose-200",
        description: "Master switches, feature flags & maintenance controls",
      },
    ],
  },
  {
    title: "Platform Sites & Design",
    items: [
      {
        id: "sites",
        label: "Sites Registry & Storage",
        icon: Layout,
        badge: "Multi-tenant",
        badgeColor: "bg-emerald-50 text-emerald-700 border-emerald-200",
        description: "Published sites directory, domains & edge cache quotas",
      },
      {
        id: "site-controls",
        label: "Site Availability & Access",
        icon: Power,
        badge: "Live Toggles",
        badgeColor: "bg-amber-50 text-amber-800 border-amber-200",
        description: "Enable or disable live access and visibility for every site",
      },
    ],
  },
  {
    title: "Governance & Security",
    items: [
      {
        id: "feedback",
        label: "User Feedback",
        icon: MessageSquareHeart,
        badge: "Live",
        badgeColor: "bg-amber-50 text-amber-800 border-amber-200",
        description: "User feedback submissions, satisfaction ratings & reviews",
      },
      {
        id: "inquiries",
        label: "Contact Inquiries",
        icon: Inbox,
        badge: "Live",
        badgeColor: "bg-lime-50 text-lime-800 border-lime-200",
        description: "Website contact & digital experience form submissions",
      },
      {
        id: "customers",
        label: "Customers",
        icon: Users,
        badge: "Admin",
        description: "Registered client accounts, website tenants & contact directory",
      },
      {
        id: "users",
        label: "Users & Roles",
        icon: UserCheck,
        badge: "RBAC",
        badgeColor: "bg-blue-50 text-blue-700 border-blue-200",
        description: "Administrative staff, permissions matrix & invitations",
      },
      {
        id: "audit",
        label: "Audit Logs",
        icon: FileText,
        badge: "Events",
        badgeColor: "bg-purple-50 text-purple-700 border-purple-200",
        description: "Real-time chronological events stream & audit trail",
      },
      {
        id: "security",
        label: "Security & API Keys",
        icon: KeyRound,
        badge: "2FA Active",
        badgeColor: "bg-purple-50 text-purple-700 border-purple-200",
        description: "Master API keys, 2FA policy & CORS domain whitelist",
      },
      {
        id: "backup",
        label: "Backup & Maintenance",
        icon: Database,
        description: "JSON export, snapshot restore & disaster recovery",
      },
      {
        id: "general",
        label: "General Settings",
        icon: Settings,
        description: "Brand identity, localization, SEO & domain defaults",
      },
    ],
  },
];

export default function AdminSidePanel({
  activeTab = "dashboard",
  onSelectTab,
  currentUser,
  onLogout,
  onExitToWorkspace,
  isCollapsed = false,
  onToggleCollapsed,
  isMobileOpen = false,
  onCloseMobile,
  counts = {},
}) {
  const [searchFilter, setSearchFilter] = useState("");

  // Filter navigation items if search is entered
  const filteredGroups = ADMIN_NAV_GROUPS.map((group) => ({
    ...group,
    items: group.items.filter(
      (item) =>
        item.label.toLowerCase().includes(searchFilter.toLowerCase()) ||
        (item.description &&
          item.description.toLowerCase().includes(searchFilter.toLowerCase()))
    ),
  })).filter((group) => group.items.length > 0);

  return (
    <>
      {/* Mobile Backdrop Overlay */}
      {isMobileOpen && (
        <div
          onClick={onCloseMobile}
          className="fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-xs md:hidden animate-in fade-in duration-200"
        />
      )}

      {/* Main Sidebar Element */}
      <aside
        className={`fixed md:sticky top-0 z-50 md:z-30 h-screen bg-white border-r border-slate-200 flex flex-col transition-all duration-300 ease-in-out select-none shadow-xs ${
          isMobileOpen
            ? "translate-x-0 w-72 sm:w-80 shadow-2xl"
            : "-translate-x-full md:translate-x-0"
        } ${isCollapsed ? "md:w-20" : "md:w-72 lg:w-80"}`}
      >
        {/* TOP BRAND HEADER */}
        <div className="h-16 sm:h-18 px-4 border-b border-slate-200 flex items-center justify-between shrink-0 bg-white">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-slate-900 flex items-center justify-center text-white shadow-xs shrink-0">
              <ShieldCheck className="w-4 h-4 text-blue-400" />
            </div>

            {!isCollapsed && (
              <div className="min-w-0 transition-opacity duration-200">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="font-bold text-xs sm:text-sm text-slate-900 tracking-tight truncate">
                    Super Admin Panel
                  </span>
                  <span className="text-[9px] font-semibold px-1.5 py-0.5 rounded bg-rose-50 text-rose-700 border border-rose-200">
                    CONSOLE
                  </span>
                </div>
                <p className="text-[10px] text-slate-400 font-medium truncate mt-0.5">
                  Platform Command, Global Sites & Controls
                </p>
              </div>
            )}
          </div>

          {/* Desktop Collapse & Mobile Close Buttons */}
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={onCloseMobile}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 md:hidden"
              title="Close Navigation"
            >
              <X className="w-5 h-5" />
            </button>

            <button
              type="button"
              onClick={onToggleCollapsed}
              className="hidden md:flex p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
              title={isCollapsed ? "Expand sidebar (Ctrl+B)" : "Collapse sidebar"}
            >
              {isCollapsed ? (
                <ChevronRight className="w-4 h-4" />
              ) : (
                <ChevronLeft className="w-4 h-4" />
              )}
            </button>
          </div>
        </div>

        {/* QUICK SEARCH (when expanded) */}
        {!isCollapsed && (
          <div className="p-3 border-b border-slate-200 bg-white">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchFilter}
                onChange={(e) => setSearchFilter(e.target.value)}
                placeholder="Search panels & controls..."
                className="w-full pl-8 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 focus:outline-none focus:bg-white focus:ring-1 focus:ring-blue-500/40 shadow-2xs"
              />
              {searchFilter && (
                <button
                  onClick={() => setSearchFilter("")}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>
          </div>
        )}

        {/* NAVIGATION LIST (SCROLLABLE) */}
        <div className="flex-1 overflow-y-auto px-2.5 py-4 space-y-4 site-content-scroll bg-white">
          {filteredGroups.map((group, groupIdx) => (
            <div key={groupIdx} className="space-y-1">
              {!isCollapsed && (
                <div className="px-3 pt-1 pb-1.5 text-[10px] font-extrabold uppercase tracking-wider text-slate-900">
                  {group.title}
                </div>
              )}

              {group.items.map((item) => {
                const Icon = item.icon;
                const isActive =
                  activeTab === item.id ||
                  (item.id === "audit" && activeTab === "logs") ||
                  (item.id === "users" && activeTab === "roles");
                const dynamicCount =
                  item.id === "sites"
                    ? counts.sites
                    : item.id === "users"
                    ? counts.users
                    : item.id === "electro-admin"
                    ? counts.orders
                    : null;

                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      onSelectTab(item.id);
                      if (onCloseMobile) onCloseMobile();
                    }}
                    title={isCollapsed ? `${item.label} - ${item.description || ""}` : undefined}
                    className={`group w-full flex items-center justify-between rounded-xl transition-all ${
                      isCollapsed
                        ? "p-2.5 justify-center"
                        : "px-3 py-2 text-left"
                    } ${
                      isActive
                        ? "bg-slate-900 text-white shadow-xs font-semibold"
                        : "text-slate-800 hover:text-slate-950 hover:bg-slate-100 font-semibold"
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`w-7 h-7 rounded-lg flex items-center justify-center transition-colors shrink-0 ${
                          isActive
                            ? "text-white"
                            : "text-slate-700 group-hover:text-slate-950"
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                      </div>

                      {!isCollapsed && (
                        <div className="min-w-0 flex-1">
                          <div className={`text-xs truncate leading-tight ${isActive ? "font-semibold text-white" : "font-bold text-slate-950"}`}>
                            {item.label}
                          </div>
                          {item.description && (
                            <div className={`text-[10px] truncate mt-0.5 ${isActive ? "text-slate-200" : "text-slate-700 font-semibold"}`}>
                              {item.description}
                            </div>
                          )}
                        </div>
                      )}
                    </div>

                    {!isCollapsed && (
                      <div className="flex items-center gap-1.5 ml-2 shrink-0">
                        {dynamicCount !== undefined && dynamicCount !== null && (
                          <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full border ${
                            isActive
                              ? "bg-white/20 text-white border-transparent"
                              : "bg-slate-100 text-slate-700 border-slate-300"
                          }`}>
                            {dynamicCount}
                          </span>
                        )}
                        {item.badge && (
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded-md shrink-0 transition-colors ${
                              isActive
                                ? "bg-white/20 text-white"
                                : item.badgeColor || "bg-slate-100 text-slate-700 border border-slate-300"
                            }`}
                          >
                            {item.badge}
                          </span>
                        )}
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          ))}

          {/* CLUSTER TELEMETRY STATUS (When expanded) */}
          {!isCollapsed && (
            <div className="pt-2">
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-2xl space-y-2">
                <div className="flex items-center justify-between text-[11px] font-semibold text-slate-700">
                  <span className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                    <span>Cluster Nominal</span>
                  </span>
                  <span className="text-[10px] font-mono text-emerald-600 font-bold">99.98%</span>
                </div>
                <div className="grid grid-cols-2 gap-1.5 text-[10px] text-slate-500">
                  <div className="bg-white p-1.5 rounded-lg border border-slate-200 shadow-2xs">
                    <span className="text-slate-500 font-medium block text-[9px]">Edge Latency</span>
                    <span className="text-slate-800 font-mono font-bold">38ms</span>
                  </div>
                  <div className="bg-white p-1.5 rounded-lg border border-slate-200 shadow-2xs">
                    <span className="text-slate-500 font-medium block text-[9px]">Active Engine</span>
                    <span className="text-slate-800 font-mono font-bold">Vite 5.4</span>
                  </div>
                </div>

                {/* ── Separate Site Cross-Navigation ── */}
                <div className="pt-2 border-t border-slate-200 space-y-2">
                  <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-slate-600">
                    <span className="flex items-center gap-1">
                      <Store className="w-3 h-3 text-blue-600" />
                      Separate Site: Voltix
                    </span>
                    <span className="text-[9px] px-1.5 py-0.2 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 font-bold">Live</span>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-1.5">
                    <a
                      href="#home"
                      className="p-1.5 rounded-lg bg-white hover:bg-slate-100 border border-slate-200 text-[10px] font-semibold text-slate-700 hover:text-slate-900 text-center transition-colors shadow-2xs block truncate"
                      title="Open storefront for Voltix Electronics Store"
                    >
                      Storefront
                    </a>
                    <a
                      href="#store-user"
                      className="p-1.5 rounded-lg bg-white hover:bg-slate-100 border border-slate-200 text-[10px] font-semibold text-slate-700 hover:text-slate-900 text-center transition-colors shadow-2xs block truncate"
                      title="Open customer / user panel for Voltix Electronics Store"
                    >
                      User Panel
                    </a>
                  </div>
                </div>

              </div>
            </div>
          )}
        </div>

        {/* BOTTOM USER PROFILE & LOGOUT BAR */}
        <div className="p-3.5 border-t border-slate-200 bg-white shrink-0">
          <div
            className={`flex items-center ${
              isCollapsed ? "justify-center" : "justify-between"
            } gap-2.5`}
          >
            {/* User Avatar & Info */}
            <div className="flex items-center gap-2.5 min-w-0">
              <div
                className={`w-8 h-8 rounded-xl bg-gradient-to-tr ${
                  currentUser?.avatarBg || "from-slate-800 to-slate-900"
                } text-white flex items-center justify-center font-bold text-xs shadow-2xs shrink-0`}
                title={currentUser?.email || "Super Admin"}
              >
                {currentUser?.initials || "SA"}
              </div>

              {!isCollapsed && (
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-bold text-slate-950 truncate">
                      {currentUser?.name || "Super Admin"}
                    </span>
                    <span className="text-[9px] font-extrabold uppercase px-1 py-0.2 rounded bg-slate-100 text-slate-900 border border-slate-300">
                      {currentUser?.role === "Super Admin" ? "Root" : "Admin"}
                    </span>
                  </div>
                  <p className="text-[10px] text-slate-700 font-semibold truncate">
                    {currentUser?.email || "admin@marqwon.internal"}
                  </p>
                </div>
              )}
            </div>

            {/* Logout Action */}
            <div className="flex items-center gap-1">
              {!isCollapsed && onExitToWorkspace && (
                <button
                  type="button"
                  onClick={onExitToWorkspace}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
                  title="Exit to Public Site"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
              )}

              <button
                type="button"
                onClick={onLogout}
                className="p-1.5 rounded-lg text-rose-500 hover:text-rose-700 hover:bg-rose-50 transition-colors"
                title="Sign out of Administrator Session"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
