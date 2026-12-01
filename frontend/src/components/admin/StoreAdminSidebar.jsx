import React from "react";
import {
  LayoutDashboard,
  Users,
  ShoppingBag,
  ShieldCheck,
  Activity,
  TrendingUp,
  Settings,
  ChevronLeft,
  ChevronRight,
  LogOut,
  Store,
  ArrowLeft,
  X,
  Package,
  Award,
  Truck,
  Sparkles,
} from "lucide-react";

export const STORE_NAV_ITEMS = [
  {
    id: "dashboard",
    label: "Store Dashboard",
    icon: LayoutDashboard,
    badge: "Live",
    badgeColor: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
    description: "Revenue KPIs, sales velocity & operations radar",
  },
  {
    id: "customers",
    label: "Customer Directory",
    icon: Users,
    badgeKey: "customersCount",
    badgeColor: "bg-cyan-500/15 text-cyan-400 border-cyan-500/30",
    description: "VIP Platinum buyers, contacts & spend history",
  },
  {
    id: "orders",
    label: "Orders & Fulfillment",
    icon: ShoppingBag,
    badgeKey: "ordersCount",
    badgeColor: "bg-amber-500/15 text-amber-400 border-amber-500/30",
    description: "Live shipments, tracking numbers & invoices",
  },
  {
    id: "warranties",
    label: "Warranty Registry",
    icon: ShieldCheck,
    badge: "14 Active",
    badgeColor: "bg-teal-500/15 text-teal-400 border-teal-500/30",
    description: "ProtectPlus claims & device serial tracking",
  },
  {
    id: "activity",
    label: "Live Activity Stream",
    icon: Activity,
    badgeColor: "bg-purple-500/15 text-purple-400 border-purple-500/30",
    description: "Real-time purchase events & audit telemetry",
  },
  {
    id: "analytics",
    label: "Sales & Analytics",
    icon: TrendingUp,
    description: "Category breakdown & basket size insights",
  },
  {
    id: "settings",
    label: "Store Settings",
    icon: Settings,
    description: "Shipping gateways, tax rates & store profile",
  },
];

export default function StoreAdminSidebar({
  activeTab = "dashboard",
  onSelectTab,
  currentUser,
  onLogout,
  onExit,
  isCollapsed = false,
  onToggleCollapsed,
  isMobileOpen = false,
  onCloseMobile,
  counts = {},
}) {
  return (
    <>
      {/* Mobile Drawer Backdrop */}
      {isMobileOpen && (
        <div
          onClick={onCloseMobile}
          className="fixed inset-0 z-40 bg-black/75 backdrop-blur-xs md:hidden animate-in fade-in duration-150"
        />
      )}

      {/* Sidebar Panel */}
      <aside
        className={`fixed md:sticky top-0 z-50 md:z-30 h-screen bg-[#090d16] border-r border-slate-800/80 flex flex-col transition-all duration-300 ease-in-out select-none ${
          isMobileOpen
            ? "translate-x-0 w-72 shadow-2xl"
            : "-translate-x-full md:translate-x-0"
        } ${isCollapsed ? "md:w-20" : "md:w-64 lg:w-72"}`}
      >
        {/* Top Brand Header */}
        <div className="h-18 px-4 border-b border-slate-800/80 flex items-center justify-between shrink-0 bg-[#0c1220]/60">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-emerald-500 via-teal-500 to-cyan-500 flex items-center justify-center text-slate-950 font-black shadow-md shadow-emerald-500/25 shrink-0 ring-2 ring-emerald-500/20">
              <Store className="w-5 h-5 font-black" />
            </div>

            {!isCollapsed && (
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="font-extrabold text-sm text-white tracking-tight truncate">
                    Voltix Admin
                  </span>
                  <span className="text-[9px] font-bold px-1.5 py-0.2 rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 uppercase">
                    Store
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 truncate">
                  Flagship Store Operations
                </p>
              </div>
            )}
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={onCloseMobile}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white md:hidden cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <button
              type="button"
              onClick={onToggleCollapsed}
              className="hidden md:flex p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800/80 transition-colors cursor-pointer"
              title={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
            >
              {isCollapsed ? (
                <ChevronRight className="w-4 h-4" />
              ) : (
                <ChevronLeft className="w-4 h-4" />
              )}
            </button>
          </div>
        </div>

        {/* Navigation Items List */}
        <div className="flex-1 overflow-y-auto px-2.5 py-3 space-y-1.5 site-content-scroll">
          {!isCollapsed && (
            <div className="px-3 pt-1 pb-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-500">
              Navigation
            </div>
          )}

          {STORE_NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            const dynamicBadge =
              item.badgeKey && counts[item.badgeKey] !== undefined
                ? counts[item.badgeKey]
                : item.badge;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelectTab(item.id);
                  if (onCloseMobile) onCloseMobile();
                }}
                title={isCollapsed ? item.label : undefined}
                className={`group w-full flex items-center justify-between rounded-xl transition-all cursor-pointer ${
                  isCollapsed ? "p-2.5 justify-center" : "px-3 py-2.5 text-left"
                } ${
                  isActive
                    ? "bg-gradient-to-r from-emerald-500/20 via-emerald-500/10 to-transparent border-l-3 border-emerald-400 text-white font-semibold shadow-xs"
                    : "text-slate-400 hover:text-slate-100 hover:bg-slate-800/60 font-medium"
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors shrink-0 ${
                      isActive
                        ? "bg-emerald-500 text-slate-950 font-black shadow-xs"
                        : "bg-slate-900 group-hover:bg-slate-800 text-slate-400 group-hover:text-emerald-400"
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                  </div>

                  {!isCollapsed && (
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-semibold truncate leading-tight">
                        {item.label}
                      </div>
                      {item.description && (
                        <div className="text-[10px] text-slate-400 font-normal truncate mt-0.5">
                          {item.description}
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {!isCollapsed && dynamicBadge && (
                  <span
                    className={`text-[9px] font-bold px-1.5 py-0.5 rounded border shrink-0 ${
                      item.badgeColor || "bg-slate-800 text-slate-400 border-slate-700"
                    }`}
                  >
                    {dynamicBadge}
                  </span>
                )}
              </button>
            );
          })}

          {/* Store Live Sync Pill */}
          {!isCollapsed && (
            <div className="pt-4 px-2">
              <div className="p-3 bg-[#0e1422] border border-slate-800 rounded-2xl space-y-2">
                <div className="flex items-center justify-between text-[11px] font-semibold text-slate-400">
                  <span className="flex items-center gap-1.5 text-emerald-400">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    <span>Storefront Online</span>
                  </span>
                  <span className="text-[10px] font-mono text-emerald-400">Voltix v3.2</span>
                </div>
                <div className="text-[10px] text-slate-400 leading-tight">
                  Customer &amp; order data synchronized in real-time.
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Bottom Profile Bar & Logout */}
        <div className="p-3 border-t border-slate-800/80 bg-[#0c1220]/80 shrink-0">
          <div
            className={`flex items-center ${
              isCollapsed ? "justify-center" : "justify-between"
            } gap-2`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <div
                className={`w-9 h-9 rounded-xl bg-gradient-to-tr ${
                  currentUser?.avatarBg || "from-emerald-600 to-cyan-600"
                } text-white flex items-center justify-center font-bold text-xs shadow-xs shrink-0 ring-2 ring-emerald-500/20`}
                title={currentUser?.email || "Store Admin"}
              >
                {currentUser?.initials || "AM"}
              </div>

              {!isCollapsed && (
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1">
                    <span className="text-xs font-bold text-white truncate">
                      {currentUser?.name || "Store Administrator"}
                    </span>
                  </div>
                  <p className="text-[10px] text-emerald-400 truncate">
                    {currentUser?.role || "Store Administrator"}
                  </p>
                </div>
              )}
            </div>

            <div className="flex items-center gap-1">
              {!isCollapsed && onExit && (
                <button
                  type="button"
                  onClick={onExit}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
                  title="Exit Store Admin"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
              )}

              <button
                type="button"
                onClick={onLogout}
                className="p-1.5 rounded-lg text-rose-400 hover:text-white hover:bg-rose-950/60 transition-colors cursor-pointer"
                title="Log out of Store Admin"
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
