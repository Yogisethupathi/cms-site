import React from "react";
import {
  Terminal,
  Layers,
  Globe,
  Cpu,
  FileText,
  Layout,
} from "lucide-react";

export default function DeveloperSidebar({
  activeTab,
  onSelectTab,
  isCollapsed,
  ticketCount = 0,
}) {
  const navItems = [
    {
      id: "websites",
      label: "Websites & Provisioning",
      icon: Layout,
    },
    {
      id: "tickets",
      label: "Tickets & Issues",
      icon: Layers,
      count: ticketCount,
    },
    {
      id: "dns",
      label: "Custom Domain & DNS",
      icon: Globe,
    },
    {
      id: "diagnostics",
      label: "System Diagnostics",
      icon: Cpu,
    },
    {
      id: "legal",
      label: "Legal & Compliance",
      icon: FileText,
    },
  ];

  return (
    <aside
      className={`sticky top-[53px] h-[calc(100vh-53px)] flex flex-col transition-all duration-200 select-none z-30 shrink-0 border-r bg-white border-[#eaecf0] text-[#09090b] ${
        isCollapsed ? "w-16" : "w-60"
      }`}
    >
      {/* Brand Header */}
      <div
        className={`h-14 flex items-center px-4 border-b border-[#eaecf0] shrink-0 ${
          isCollapsed ? "justify-center" : "justify-between"
        }`}
      >
        <div
          className="flex items-center gap-2.5 overflow-hidden cursor-pointer"
          onClick={() => onSelectTab("tickets")}
        >
          <div className="w-7 h-7 rounded bg-[#09090b] text-white flex items-center justify-center font-mono font-bold text-xs shrink-0 shadow-xs">
            <Terminal className="w-4 h-4 text-white" />
          </div>
          {!isCollapsed && (
            <div className="min-w-0">
              <span className="font-semibold text-xs tracking-tight truncate block text-[#09090b]">
                Developer <span className="text-[#5e6ad2] font-mono text-[11px] ml-0.5">CONSOLE</span>
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Navigation Items */}
      <nav className="flex-1 overflow-y-auto px-2.5 py-3 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              title={item.label}
              className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded text-xs transition-colors cursor-pointer group ${
                isActive
                  ? "bg-[#f3f4f6] text-[#09090b] font-semibold border-l-2 border-[#5e6ad2]"
                  : "text-[#4b5563] hover:text-[#09090b] hover:bg-[#f9fafb] font-medium"
              } ${isCollapsed ? "justify-center px-2" : ""}`}
            >
              <Icon
                className={`w-4 h-4 shrink-0 transition-colors ${
                  isActive ? "text-[#5e6ad2]" : "text-[#9ca3af] group-hover:text-[#4b5563]"
                }`}
              />

              {!isCollapsed && (
                <div className="flex-1 flex items-center justify-between truncate">
                  <span className="truncate">{item.label}</span>
                  {typeof item.count === "number" && (
                    <span className="font-mono text-[10px] px-1.5 py-0.2 rounded bg-white text-[#374151] border border-[#e5e7eb] shadow-xs">
                      {item.count}
                    </span>
                  )}
                </div>
              )}
            </button>
          );
        })}
      </nav>
    </aside>
  );
}
