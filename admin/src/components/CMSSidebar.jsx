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
} from "lucide-react";

export default function CMSSidebar({
  activeView,
  onSelectView,
  isCollapsed,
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

  return (
    <aside
      className={`sticky top-[45px] h-[calc(100vh-45px)] flex flex-col transition-all duration-200 select-none z-30 shrink-0 border-r bg-[#edf1f5] border-[#d8e1ea] text-[#0f172a] ${isCollapsed ? "w-16" : "w-60"}`}
    >
      {/* Brand Header */}
      <div
        className={`h-14 flex items-center px-4 border-b border-[#d8e1ea] shrink-0 ${
          isCollapsed ? "justify-center" : "justify-between"
        }`}
      >
        <div className="flex items-center gap-2.5 overflow-hidden cursor-pointer" onClick={() => onSelectView("dashboard")}>
          <div className="w-7 h-7 rounded-xl bg-[#18181b] text-white flex items-center justify-center font-semibold text-xs shrink-0 shadow-sm" style={{ boxShadow: "2px 2px 5px rgba(160, 175, 195, 0.4), inset 1px 1px 2px rgba(255,255,255,0.3)" }}>
            <ShoppingBag className="w-3.5 h-3.5" />
          </div>
          {!isCollapsed && (
            <div className="min-w-0">
              <span className="font-semibold text-xs md:text-sm tracking-tight truncate block text-[#0f172a]">
                Admin <span className="text-[#64748b] font-medium text-[11px] ml-0.5">PANEL</span>
              </span>
              <span className="text-[10px] text-[#64748b] block font-normal truncate">
                Unified Operations
              </span>
            </div>
          )}
        </div>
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
              onClick={() => onSelectView(item.id)}
              title={item.label}
              className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs transition-all group cursor-pointer ${
                isActive
                  ? "clay-inset text-[#0f172a] font-semibold border-l-2 border-[#18181b]"
                  : "text-[#64748b] hover:text-[#0f172a] hover:bg-white/60 font-medium"
              } ${isCollapsed ? "justify-center px-2" : ""}`}
            >
              <Icon
                className={`w-4 h-4 shrink-0 transition-transform ${
                  isActive
                    ? "text-[#0f172a]"
                    : "text-[#64748b] group-hover:text-[#0f172a]"
                }`}
              />

              {!isCollapsed && (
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
            onClick={onRaiseTicket}
            className={`w-full flex items-center gap-2 px-3 py-2 text-xs font-medium clay-btn-primary transition-all cursor-pointer ${isCollapsed ? "justify-center px-2" : ""}`}
            title="Raise an Engineering Ticket"
          >
            <Terminal className="w-3.5 h-3.5 text-[#818cf8]" />
            {!isCollapsed && <span>Raise Ticket</span>}
          </button>
        )}

        {/* Return to Public Workspace */}
        {onBackToMainApp && (
          <button
            type="button"
            onClick={onBackToMainApp}
            className={`w-full flex items-center gap-2 px-3 py-2 text-xs font-medium clay-btn text-[#0f172a] transition-all cursor-pointer ${isCollapsed ? "justify-center px-2" : ""}`}
            title="Return to Public Site Builder"
          >
            <ArrowLeft className="w-3.5 h-3.5 text-[#64748b]" />
            {!isCollapsed && <span>Return to Builder</span>}
          </button>
        )}
      </div>
    </aside>
  );
}
