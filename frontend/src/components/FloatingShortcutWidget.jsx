import { useState, useEffect, useRef } from "react";
import {
  Plus,
  Palette,
  Globe,
  LayoutTemplate,
  Search,
  X,
  Command,
  Sparkles,
} from "lucide-react";

/**
 * FloatingShortcutWidget:
 * A 3D Claymorphic floating circular expandable shortcut launcher.
 * Floats in the bottom-right corner and expands smoothly into circular action pills.
 */
export default function FloatingShortcutWidget({
  onNewBlankSite,
  onOpenCanva,
  onScrollRecent,
  onScrollTemplates,
  onFocusSearch,
  recentCount = 0,
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [hoveredItem, setHoveredItem] = useState(null);
  const widgetRef = useRef(null);

  // Close on outside click
  useEffect(() => {
    if (!isOpen) return;
    const handleClickOutside = (e) => {
      if (widgetRef.current && !widgetRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        setIsOpen(false);
      }
    };
    window.addEventListener("mousedown", handleClickOutside);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  const shortcuts = [
    {
      id: "blank",
      title: "New Blank Site",
      subtitle: "Start fresh with zero constraints",
      icon: Plus,
      color: "from-blue-600 to-indigo-600 text-white shadow-blue-500/30",
      action: () => {
        setIsOpen(false);
        if (onNewBlankSite) onNewBlankSite();
      },
    },
    {
      id: "canva",
      title: "Poster Editor Studio",
      subtitle: "Design & export festival posters",
      icon: Palette,
      color: "from-purple-600 to-pink-600 text-white shadow-purple-500/30",
      action: () => {
        setIsOpen(false);
        if (onOpenCanva) onOpenCanva();
      },
    },
    {
      id: "recent",
      title: `Recent Sites (${recentCount})`,
      subtitle: "Jump to your ongoing drafts",
      icon: Globe,
      color: "from-emerald-600 to-teal-600 text-white shadow-emerald-500/30",
      action: () => {
        setIsOpen(false);
        if (onScrollRecent) onScrollRecent();
      },
    },
    {
      id: "templates",
      title: "Website Templates",
      subtitle: "Browse Marqwon architectures",
      icon: LayoutTemplate,
      color: "from-amber-500 to-orange-600 text-white shadow-amber-500/30",
      action: () => {
        setIsOpen(false);
        if (onScrollTemplates) onScrollTemplates();
      },
    },
    {
      id: "search",
      title: "Quick Search",
      subtitle: "Find sites, templates & flyers",
      icon: Search,
      color: "from-cyan-600 to-blue-700 text-white shadow-cyan-500/30",
      action: () => {
        setIsOpen(false);
        if (onFocusSearch) onFocusSearch();
      },
    },
  ];

  return (
    <div
      ref={widgetRef}
      className="fixed bottom-6 right-6 sm:bottom-8 sm:right-8 z-50 flex flex-col items-end pointer-events-none select-none"
    >
      {/* Dimmed backdrop when open on mobile */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-slate-900/20 backdrop-blur-[2px] -z-10 transition-opacity duration-200 pointer-events-auto"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Expandable Circular Shortcut Items List */}
      <div
        className={`flex flex-col items-end gap-3 mb-3 transition-all duration-300 origin-bottom-right ${
          isOpen
            ? "opacity-100 scale-100 translate-y-0 pointer-events-auto"
            : "opacity-0 scale-90 translate-y-6 pointer-events-none"
        }`}
      >
        {/* Header pill when expanded */}
        <div className="clay-card py-1 px-3 rounded-full border border-white/80 shadow-xs mb-1 flex items-center gap-1.5 bg-white/90 text-slate-700 text-[11px] font-extrabold uppercase tracking-wider">
          <Command className="w-3.5 h-3.5 text-blue-600" />
          <span>Quick Shortcuts</span>
        </div>

        {shortcuts.map((sc, index) => {
          const Icon = sc.icon;
          const isHovered = hoveredItem === sc.id;
          return (
            <div
              key={sc.id}
              className="flex items-center gap-2.5 group cursor-pointer transition-transform active:scale-95"
              style={{
                transitionDelay: isOpen ? `${index * 35}ms` : "0ms",
              }}
              onClick={sc.action}
              onMouseEnter={() => setHoveredItem(sc.id)}
              onMouseLeave={() => setHoveredItem(null)}
            >
              {/* Expandable Text Pill */}
              <div
                className={`clay-card py-2 px-3.5 rounded-2xl border border-white/90 shadow-md bg-white/95 backdrop-blur-md flex flex-col items-end transition-all duration-200 group-hover:scale-105 ${
                  isHovered ? "ring-2 ring-blue-400 shadow-lg" : ""
                }`}
              >
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-bold text-slate-800 tracking-tight whitespace-nowrap">
                    {sc.title}
                  </span>
                </div>
                <span className="text-[10px] text-slate-500 font-medium whitespace-nowrap">
                  {sc.subtitle}
                </span>
              </div>

              {/* Circular 3D Clay Button */}
              <button
                type="button"
                className={`clay-bubble w-12 h-12 rounded-full p-0 flex items-center justify-center bg-gradient-to-tr ${sc.color} shadow-lg transition-transform duration-200 group-hover:scale-110 group-hover:rotate-6 active:scale-90 border border-white/40`}
                title={sc.title}
              >
                <Icon className="w-5 h-5 text-white stroke-[2.2]" />
              </button>
            </div>
          );
        })}
      </div>

      {/* Floating Circular Main Trigger Button */}
      <div className="relative group pointer-events-auto">
        {/* Subtle pulsating outer clay halo */}
        <div
          className={`absolute -inset-1 rounded-full bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-500 opacity-40 blur-sm transition-opacity duration-300 ${
            isOpen ? "opacity-0" : "group-hover:opacity-75 animate-pulse"
          }`}
        />

        <button
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          className={`relative clay-bubble w-14 h-14 sm:w-16 sm:h-16 rounded-full flex items-center justify-center transition-all duration-300 shadow-xl cursor-pointer border-2 border-white/70 active:scale-95 ${
            isOpen
              ? "bg-slate-900 text-white rotate-90 shadow-slate-900/40"
              : "bg-gradient-to-tr from-blue-600 via-indigo-600 to-blue-500 text-white shadow-blue-600/40 hover:scale-105"
          }`}
          title={isOpen ? "Close shortcuts" : "Quick Shortcuts (⌘)"}
          aria-label="Toggle shortcut widget"
        >
          {isOpen ? (
            <X className="w-6 h-6 stroke-[2.5] text-white transition-transform duration-200" />
          ) : (
            <div className="relative flex items-center justify-center">
              <Command className="w-6 h-6 sm:w-7 sm:h-7 text-white stroke-[2.3] group-hover:scale-110 transition-transform drop-shadow-xs" />
              {/* Notification dot */}
              <span className="absolute -top-1 -right-1 flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-300 opacity-75" />
                <span className="relative inline-flex rounded-full h-3 w-3 bg-amber-400 border border-white" />
              </span>
            </div>
          )}
        </button>

        {/* Floating Tooltip Hint when closed */}
        {!isOpen && (
          <div className="absolute right-full top-1/2 -translate-y-1/2 mr-3 pointer-events-none opacity-0 group-hover:opacity-100 transition-all duration-200 translate-x-2 group-hover:translate-x-0 hidden sm:block">
            <div className="clay-pill px-3 py-1.5 rounded-full bg-slate-900/90 text-white text-xs font-bold whitespace-nowrap shadow-lg backdrop-blur-xs flex items-center gap-1.5 border border-white/20">
              <Command className="w-3.5 h-3.5 text-blue-400" />
              <span>Shortcuts</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
