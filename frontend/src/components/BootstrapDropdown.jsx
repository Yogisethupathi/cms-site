import React, { useState, useRef, useEffect } from "react";
import { ChevronDown, Check } from "lucide-react";

/**
 * Bootstrap v5.3 Dark Dropdown Component
 * Reference: https://getbootstrap.com/docs/5.3/components/dropdowns/#dark-dropdowns
 * Supports:
 * - data-bs-theme="dark" (.dropdown-menu-dark)
 * - Header labels (.dropdown-header)
 * - Dividers (.dropdown-divider)
 * - Items (.dropdown-item) with icons, active state, badges
 * - Click outside to close
 * - Keyboard Escape to close
 */
export function BootstrapDropdown({
  trigger,
  label,
  icon: Icon,
  badge,
  items = [],
  value,
  onChange,
  className = "",
  menuClassName = "",
  buttonClassName = "",
  align = "left", // "left" | "right"
  variant = "dark", // "dark" | "secondary-dark" | "outline-dark" | "amber-dark"
  size = "md", // "sm" | "md" | "lg"
  disabled = false,
  title = "",
}) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Close on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
      document.addEventListener("touchstart", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("touchstart", handleClickOutside);
    };
  }, [isOpen]);

  // Close on Escape key
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape" && isOpen) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      window.addEventListener("keydown", handleKeyDown);
    }
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  // Size styling
  const sizeClasses = {
    sm: "px-2 py-1 text-[11px]",
    md: "px-2.5 py-1.5 text-xs",
    lg: "px-3.5 py-2 text-sm",
  }[size] || "px-2.5 py-1.5 text-xs";

  // Button variants matching Bootstrap dark themes
  const variantClasses = {
    dark: "bg-[#212529] hover:bg-[#2c3136] text-[#f8f9fa] border border-[#495057] shadow-xs",
    "secondary-dark": "bg-[#343a40] hover:bg-[#3d444b] text-[#f8f9fa] border border-[#495057] shadow-xs",
    "outline-dark": "bg-transparent hover:bg-[#212529] text-[#dee2e6] hover:text-[#f8f9fa] border border-[#6c757d]/80",
    "amber-dark": "bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-slate-950 font-bold shadow-md",
  }[variant] || "bg-[#212529] hover:bg-[#2c3136] text-[#f8f9fa] border border-[#495057]";

  return (
    <div
      ref={dropdownRef}
      className={`relative inline-block text-left select-none ${className}`}
      data-bs-theme="dark"
    >
      {/* Trigger Button (.btn.dropdown-toggle) */}
      {trigger ? (
        <div onClick={() => !disabled && setIsOpen(!isOpen)}>{trigger(isOpen)}</div>
      ) : (
        <button
          type="button"
          disabled={disabled}
          onClick={() => setIsOpen(!isOpen)}
          title={title || label}
          className={`dropdown-toggle inline-flex items-center justify-between gap-1.5 rounded-lg font-medium transition-colors cursor-pointer ${sizeClasses} ${variantClasses} ${
            disabled ? "opacity-50 cursor-not-allowed" : ""
          } ${buttonClassName}`}
          aria-expanded={isOpen}
        >
          <div className="flex items-center gap-1.5 min-w-0">
            {Icon && <Icon className="w-3.5 h-3.5 shrink-0 opacity-80" />}
            <span className="truncate">{label}</span>
            {badge && (
              <span className="px-1.5 py-0.2 rounded text-[10px] font-bold bg-[#495057] text-[#f8f9fa] border border-[#6c757d]/40">
                {badge}
              </span>
            )}
          </div>
          {/* Bootstrap Caret Arrow with rotation */}
          <ChevronDown
            className={`w-3.5 h-3.5 shrink-0 transition-transform duration-150 opacity-75 ${
              isOpen ? "rotate-180" : ""
            }`}
          />
        </button>
      )}

      {/* Bootstrap v5.3 Dark Dropdown Menu (.dropdown-menu.dropdown-menu-dark) */}
      {isOpen && (
        <div
          role="menu"
          className={`dropdown-menu dropdown-menu-dark absolute z-50 mt-1 py-1 rounded-lg border border-[#495057] bg-[#212529] text-[#dee2e6] shadow-xl text-xs overflow-hidden transition-all duration-150 animate-in fade-in zoom-in-95 ${
            align === "right" ? "right-0" : "left-0"
          } ${menuClassName}`}
          style={{
            boxShadow: "0 0.5rem 1.25rem rgba(0, 0, 0, 0.45)",
            minWidth: "10rem",
          }}
        >
          {items.map((item, idx) => {
            // Dropdown Divider (.dropdown-divider)
            if (item.type === "divider") {
              return (
                <div
                  key={`div-${idx}`}
                  className="dropdown-divider my-1 border-t border-[#343a40]"
                  role="separator"
                />
              );
            }

            // Dropdown Header (.dropdown-header)
            if (item.type === "header") {
              return (
                <h6
                  key={`hdr-${idx}`}
                  className="dropdown-header px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[#adb5bd] select-none"
                >
                  {item.label}
                </h6>
              );
            }

            // Dropdown Item (.dropdown-item)
            const isSelected = item.id !== undefined && value === item.id;
            const ItemIcon = item.icon;

            return (
              <button
                key={item.id || idx}
                type="button"
                role="menuitem"
                disabled={item.disabled}
                onClick={(e) => {
                  e.stopPropagation();
                  if (item.disabled) return;
                  if (onChange && item.id !== undefined) {
                    onChange(item.id, item);
                  }
                  if (item.onClick) {
                    item.onClick(item);
                  }
                  setIsOpen(false);
                }}
                className={`dropdown-item w-full flex items-center justify-between px-3 py-1.5 text-left transition-colors cursor-pointer group ${
                  item.disabled
                    ? "opacity-40 cursor-not-allowed pointer-events-none"
                    : isSelected
                    ? "bg-[#0d6efd] text-white font-semibold"
                    : "text-[#dee2e6] hover:bg-[#2b3035] hover:text-[#f8f9fa]"
                }`}
              >
                <div className="flex items-center gap-2 min-w-0 pr-2">
                  {ItemIcon && (
                    <ItemIcon
                      className={`w-3.5 h-3.5 shrink-0 ${
                        isSelected ? "text-white" : "text-[#adb5bd] group-hover:text-white"
                      }`}
                    />
                  )}
                  {item.colorSwatch && (
                    <span
                      className="w-3 h-3 rounded-full border border-white/20 shrink-0 shadow-2xs"
                      style={{ backgroundColor: item.colorSwatch }}
                    />
                  )}
                  <div className="min-w-0">
                    <span className="block truncate font-medium leading-tight">
                      {item.label}
                    </span>
                    {item.desc && (
                      <span
                        className={`block text-[10px] truncate leading-tight mt-0.5 ${
                          isSelected ? "text-blue-100" : "text-[#6c757d] group-hover:text-[#adb5bd]"
                        }`}
                      >
                        {item.desc}
                      </span>
                    )}
                  </div>
                </div>

                {/* Right side: Badge, shortcut, or selection checkmark */}
                <div className="flex items-center gap-1.5 shrink-0 ml-2">
                  {item.badge && (
                    <span
                      className={`px-1.5 py-0.2 rounded text-[9.5px] font-bold ${
                        isSelected
                          ? "bg-white/20 text-white"
                          : "bg-[#343a40] text-[#adb5bd] border border-[#495057]"
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                  {isSelected && (
                    <Check className="w-3.5 h-3.5 stroke-[2.5] text-white shrink-0" />
                  )}
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default BootstrapDropdown;
