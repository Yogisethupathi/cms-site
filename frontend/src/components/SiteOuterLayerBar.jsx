import { useState, useRef, useEffect } from "react";
import { ChevronDown, Check, Globe, Plus } from "lucide-react";

/**
 * SiteOuterLayerBar
 * Browser window chrome bar framing each site canvas:
 * - Left: 3 window control dots (macOS style) + Page switcher dropdown pill
 * - Center: "Connect Domain" button (or active custom domain)
 * - Right: Responsive device mode switcher (Desktop, Mobile)
 */
export default function SiteOuterLayerBar({
  pages = [],
  currentPageId,
  onSelectPage,
  onAddPage,
  deviceMode = "desktop",
  onChangeDeviceMode,
  customDomain = "",
  onOpenDomainModal,
  previewMode = false,
  rightSlot = null,
}) {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const currentPage = pages.find((p) => p.id === currentPageId) || pages[0];
  const currentPageName = currentPage ? currentPage.name : "Home";

  return (
    <div
      data-site-outerlayer="true"
      data-no-white-override="true"
      className="w-full h-11 px-3.5 sm:px-4 bg-[#f8fafc] border-b border-slate-200/90 flex items-center justify-between select-none z-20 shrink-0 text-black"
      style={{ color: "#000000" }}
    >
      {/* ── LEFT: Page Switcher Dropdown ── */}
      <div className="flex items-center gap-3 min-w-0" data-no-white-override="true">
        {/* Window Dots (Subtle Silver / macOS style) */}
        <div className="hidden xs:flex items-center gap-1.5 shrink-0 pl-0.5" title="Browser window controls">
          <span className="w-2.5 h-2.5 rounded-full bg-slate-300/90 shadow-[inset_0_1px_1px_rgba(0,0,0,0.1)] inline-block transition-transform hover:scale-110" />
          <span className="w-2.5 h-2.5 rounded-full bg-slate-300/90 shadow-[inset_0_1px_1px_rgba(0,0,0,0.1)] inline-block transition-transform hover:scale-110" />
          <span className="w-2.5 h-2.5 rounded-full bg-slate-300/90 shadow-[inset_0_1px_1px_rgba(0,0,0,0.1)] inline-block transition-transform hover:scale-110" />
        </div>

        {/* Page Switcher Pill Dropdown */}
        <div className="relative" ref={dropdownRef} data-no-white-override="true">
          <button
            type="button"
            onClick={() => setDropdownOpen((prev) => !prev)}
            data-no-white-override="true"
            className="flex items-center gap-1 sm:gap-1.5 px-2 sm:px-2.5 py-1 bg-white border border-slate-200/90 hover:border-slate-300 rounded-lg text-xs font-semibold text-slate-800 shadow-2xs hover:bg-slate-50 active:scale-98 transition-all cursor-pointer"
            style={{ color: "#1e293b" }}
            title="Switch or view site pages"
          >
            <span className="truncate max-w-[80px] xs:max-w-[120px] sm:max-w-[160px]" style={{ color: "#1e293b" }}>{currentPageName}</span>
            <ChevronDown className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-150 ${dropdownOpen ? "rotate-180 text-blue-600" : ""}`} />
          </button>

          {/* Dropdown Menu */}
          {dropdownOpen && (
            <div className="absolute top-full left-0 mt-1.5 w-48 bg-white rounded-xl shadow-xl border border-slate-200 py-1.5 z-50 animate-in fade-in zoom-in-95 duration-100" data-no-white-override="true">
              <div className="px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Site Pages
              </div>
              <div className="max-h-56 overflow-y-auto">
                {pages.map((p) => {
                  const isCurrent = p.id === currentPageId;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => {
                        onSelectPage?.(p.id);
                        setDropdownOpen(false);
                      }}
                      data-no-white-override="true"
                      className={`w-full flex items-center justify-between px-3 py-1.5 text-xs text-left transition-colors ${
                        isCurrent
                          ? "bg-blue-50 text-blue-700 font-semibold"
                          : "text-slate-700 hover:bg-slate-50 font-medium"
                      }`}
                    >
                      <span className="truncate">{p.name}</span>
                      {isCurrent && <Check className="w-3.5 h-3.5 text-blue-600 shrink-0" />}
                    </button>
                  );
                })}
              </div>

              {!previewMode && onAddPage && (
                <div className="border-t border-slate-100 pt-1 mt-1 px-1" data-no-white-override="true">
                  <button
                    type="button"
                    onClick={() => {
                      setDropdownOpen(false);
                      onAddPage();
                    }}
                    data-no-white-override="true"
                    className="w-full flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add New Page</span>
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* ── CENTER: Connect Domain ── */}
      <div className="flex items-center justify-center min-w-0 px-1 sm:px-2 flex-1" data-no-white-override="true">
        <button
          type="button"
          onClick={onOpenDomainModal}
          data-no-white-override="true"
          className="text-xs font-semibold text-black hover:text-slate-700 hover:underline transition-colors flex items-center gap-1 sm:gap-1.5 cursor-pointer max-w-[220px] truncate"
          style={{ color: "#000000" }}
          title="Connect or manage custom domain"
        >
          {customDomain ? (
            <>
              <Globe className="w-3.5 h-3.5 text-black shrink-0" style={{ color: "#000000" }} />
              <span
                data-no-white-override="true"
                className="truncate text-black font-bold tracking-tight"
                style={{ color: "#000000" }}
              >
                {customDomain}
              </span>
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" title="Domain connected" />
            </>
          ) : (
            <>
              <Globe className="w-3.5 h-3.5 text-black shrink-0" style={{ color: "#000000" }} />
              <span className="hidden sm:inline text-black font-semibold" style={{ color: "#000000" }}>Connect Domain</span>
              <span className="sm:hidden text-[11px] text-black font-semibold" style={{ color: "#000000" }}>Domain</span>
            </>
          )}
        </button>
      </div>

      {/* ── RIGHT: optional slot (e.g. template Theme button) ── */}
      {rightSlot ? <div className="flex items-center shrink-0 pl-2">{rightSlot}</div> : null}
    </div>
  );
}