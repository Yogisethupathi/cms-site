import React from "react";
import {
  LayoutDashboard,
  Globe,
  ShoppingBag,
  TrendingUp,
  Bell,
  Settings,
  CreditCard,
  Layers,
  ChevronRight,
  ShieldCheck,
  ArrowLeft,
  Layout,
  Package,
  HardDrive,
  Clock,
  User,
  Users,
  Terminal,
  LifeBuoy,
  Gift,
  PanelLeft,
  X,
} from "lucide-react";

export default function CMSSidebar({
  activeView,
  onSelectView,
  isCollapsed,
  onToggleSidebar,
  isMobileOpen = false,
  onCloseMobile,
  currentUser,
  darkMode = false,
  onBackToMainApp,
  onRaiseTicket,
}) {
  const navItems = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "websites", label: "CMS Websites", icon: Globe, badge: "Core" },
    { id: "customers", label: "Customer Details", icon: Users, badge: "Store" },
    { id: "orders", label: "Orders", icon: ShoppingBag },
    { id: "products", label: "Products & Stock", icon: Package },
    { id: "referrals", label: "Referral Generator", icon: Gift, badge: "Generator" },
    { id: "enquiries", label: "Enquiries & Bookings", icon: Layers },
    { id: "analytics", label: "Analytics", icon: TrendingUp },
    { id: "storage", label: "Storage Quota", icon: HardDrive },
    { id: "activity", label: "Activity Trail", icon: Clock },
    { id: "notifications", label: "Notifications", icon: Bell, badgeCount: 3 },
    { id: "account", label: "Account / Profile", icon: User },
    { id: "settings", label: "Settings", icon: Settings },
  ];

  const showFull = isMobileOpen || !isCollapsed;

  return (
    <>
      {isMobileOpen && (
        <div
          onClick={onCloseMobile}
          className="fixed inset-0 bg-slate-900/45 backdrop-blur-xs z-[55] lg:hidden animate-in fade-in duration-150"
        />
      )}
      <aside
        className={`fixed inset-y-0 left-0 z-[60] w-64 flex flex-col transition-transform duration-200 select-none shrink-0 border-r bg-[#edf1f5] border-[#d8e1ea] text-[#0f172a] ${
          isMobileOpen ? "translate-x-0" : "-translate-x-full"
        } lg:translate-x-0 lg:sticky lg:top-[53px] lg:h-[calc(100vh-53px)] lg:z-30 ${
          isCollapsed ? "lg:w-16" : "lg:w-60"
        }`}
      >
        {/* Sidebar Toggle Header */}
        <div
          className={`h-14 flex items-center px-3 border-b border-[#d8e1ea] shrink-0 ${
            !showFull ? "justify-center" : "justify-between"
          }`}
        >
          {showFull && (
            <span className="lg:hidden text-xs font-semibold uppercase tracking-wider text-[#64748b] pl-1">
              Menu
            </span>
          )}
          {onToggleSidebar && (
            <button
              type="button"
              onClick={onToggleSidebar}
              className="hidden lg:inline-flex p-2 rounded-xl clay-btn text-[#64748b] hover:text-[#0f172a] transition-colors cursor-pointer"
              title={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
              aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
            >
              <PanelLeft className="w-4 h-4" />
            </button>
          )}
          {onCloseMobile && (
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Close sidebar"
              className="lg:hidden p-1.5 rounded-lg text-[#64748b] hover:text-[#0f172a] hover:bg-white/70 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Navigation Links (Claymorphic Tactile States) */}
        <nav className="flex-1 overflow-y-auto px-2.5 py-3 space-y-1.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive =
              activeView === item.id ||
              (item.id === "websites" && activeView === "website-detail");

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelectView(item.id);
                  onCloseMobile?.();
                }}
                title={item.label}
                className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs transition-all group cursor-pointer ${
                  isActive
                    ? "clay-inset text-[#0f172a] font-semibold border-l-2 border-[#18181b]"
                    : "text-[#64748b] hover:text-[#0f172a] hover:bg-white/60 font-medium"
                } ${!showFull ? "justify-center px-2" : ""}`}
              >
                <Icon
                  className={`w-4 h-4 shrink-0 transition-transform ${
                    isActive
                      ? "text-[#0f172a]"
                      : "text-[#64748b] group-hover:text-[#0f172a]"
                  }`}
                />

                {showFull && (
                  <div className="flex-1 flex items-center justify-between truncate">
                    <span className="truncate">{item.label}</span>
                    {item.badge && (
                      <span
                        className="text-[9px] font-semibold px-2 py-0.5 clay-pill text-[#0f172a]"
                      >
                        {item.badge}
                      </span>
                    )}
                    {item.badgeCount && (
                      <span className="px-1.5 py-0.2 rounded-md bg-[#0f172a] text-white text-[9px] font-mono-numbers font-semibold">
                        {item.badgeCount}
                      </span>
                    )}
                  </div>
                )}
              </button>
            );
          })}
        </nav>

        {/* Back to Studio / System Footer */}
        <div className="p-3 border-t border-[#d8e1ea] shrink-0 bg-[#edf1f5] space-y-2">
          {/* Raise Ticket Button */}
          {onRaiseTicket && (
            <button
              type="button"
              onClick={() => {
                onCloseMobile?.();
                onRaiseTicket();
              }}
              className={`w-full flex items-center gap-2 px-3 py-2 text-xs font-medium clay-btn-primary transition-all cursor-pointer ${!showFull ? "justify-center px-2" : ""}`}
              title="Raise an Engineering Ticket"
            >
              <Terminal className="w-3.5 h-3.5 text-[#818cf8]" />
              {showFull && <span>Raise Ticket</span>}
            </button>
          )}

          {/* Return to Public Workspace */}
          {onBackToMainApp && (
            <button
              type="button"
              onClick={() => {
                onCloseMobile?.();
                onBackToMainApp();
              }}
              className={`w-full flex items-center gap-2 px-3 py-2 text-xs font-medium clay-btn text-[#0f172a] transition-all cursor-pointer ${!showFull ? "justify-center px-2" : ""}`}
              title="Return to Public Site Builder"
            >
              <ArrowLeft className="w-3.5 h-3.5 text-[#64748b]" />
              {showFull && <span>Return to Builder</span>}
            </button>
          )}
        </div>
      </aside>
    </>
  );
}
