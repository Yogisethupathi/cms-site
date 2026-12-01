import React, { useState, useRef, useEffect, useCallback } from "react";
import { createPortal } from "react-dom";
import { ChevronDown, Check } from "lucide-react";

/**
 * DarkDropdown
 * Custom dropdown styled after Bootstrap's `.dropdown > .btn-secondary.dropdown-toggle`
 * paired with `.dropdown-menu.dropdown-menu-dark`, rendered via portal to avoid modal clipping.
 *
 * @param {Object} props
 * @param {string} props.value
 * @param {(value: string) => void} props.onChange
 * @param {() => void} [props.onBlur]
 * @param {Array<{ value: string, label: string, disabled?: boolean, dividerAfter?: boolean }>} props.options
 * @param {string} [props.placeholder]
 * @param {boolean} [props.required]
 * @param {boolean} [props.disabled]
 * @param {string} [props.className]
 * @param {string} [props.buttonClassName]
 */
export default function DarkDropdown({
  value = "",
  onChange,
  onBlur,
  options = [],
  placeholder = "Dropdown button",
  required = false,
  disabled = false,
  className = "",
  buttonClassName = "",
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [coords, setCoords] = useState({ top: 0, left: 0, width: 220, openUp: false });
  const containerRef = useRef(null);
  const buttonRef = useRef(null);
  const menuRef = useRef(null);

  const selectedOption = options.find((opt) => opt.value === value);
  const displayLabel = selectedOption ? selectedOption.label : placeholder;

  const updatePosition = useCallback(() => {
    const btn = buttonRef.current;
    if (!btn) return;
    const rect = btn.getBoundingClientRect();
    const estimatedMenuHeight = Math.min(options.length * 38 + 20, 260);
    const spaceBelow = window.innerHeight - rect.bottom;
    const openUp = spaceBelow < estimatedMenuHeight && rect.top > spaceBelow;

    setCoords({
      left: rect.left,
      width: rect.width,
      top: openUp ? rect.top - 6 : rect.bottom + 6,
      openUp,
    });
  }, [options.length]);

  useEffect(() => {
    if (!isOpen) return undefined;
    updatePosition();

    const handleOutside = (e) => {
      const target = e.target;
      if (
        containerRef.current?.contains(target) ||
        menuRef.current?.contains(target)
      ) {
        return;
      }
      setIsOpen(false);
      onBlur?.();
    };

    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        setIsOpen(false);
        buttonRef.current?.focus();
        onBlur?.();
      }
    };

    const handleReposition = () => updatePosition();

    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("touchstart", handleOutside);
    document.addEventListener("keydown", handleKeyDown);
    window.addEventListener("resize", handleReposition);
    window.addEventListener("scroll", handleReposition, true);

    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("touchstart", handleOutside);
      document.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("resize", handleReposition);
      window.removeEventListener("scroll", handleReposition, true);
    };
  }, [isOpen, updatePosition, onBlur]);

  const handleSelect = (opt) => {
    if (opt.disabled) return;
    onChange?.(opt.value);
    setIsOpen(false);
    buttonRef.current?.focus();
    onBlur?.();
  };

  return (
    <div ref={containerRef} className={`relative w-full ${className}`}>
      {required && (
        <input
          type="text"
          tabIndex={-1}
          aria-hidden="true"
          required
          value={value}
          onChange={() => {}}
          className="sr-only pointer-events-none"
        />
      )}

      <button
        ref={buttonRef}
        type="button"
        disabled={disabled}
        aria-expanded={isOpen}
        aria-haspopup="listbox"
        onClick={() => {
          if (!disabled) setIsOpen((prev) => !prev);
        }}
        className={`w-full flex items-center justify-between gap-2 px-3 py-2 text-sm font-medium rounded-xl bg-white hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-slate-900/15 text-black border border-slate-200 shadow-xs transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed ${buttonClassName}`}
      >
        <span className="truncate text-left">{displayLabel}</span>
        <ChevronDown
          className={`w-4 h-4 shrink-0 text-slate-700 transition-transform duration-150 ${
            isOpen ? "rotate-180" : ""
          }`}
        />
      </button>

      {isOpen &&
        typeof document !== "undefined" &&
        createPortal(
          <ul
            ref={menuRef}
            role="listbox"
            style={{
              position: "fixed",
              left: `${coords.left}px`,
              top: `${coords.top}px`,
              minWidth: `${coords.width}px`,
              maxWidth: `${Math.max(coords.width, 280)}px`,
              transform: coords.openUp ? "translateY(-100%)" : "none",
              zIndex: 10050,
            }}
            className="max-h-60 overflow-y-auto py-1.5 rounded-xl bg-white text-slate-900 border border-slate-200 shadow-xl text-sm list-none m-0"
          >
            {options.length === 0 ? (
              <li className="px-3.5 py-2 text-xs text-slate-400">
                No options available
              </li>
            ) : (
              options.map((opt, idx) => {
                const isActive = opt.value === value;
                return (
                  <React.Fragment key={`${opt.value}-${idx}`}>
                    <li role="option" aria-selected={isActive}>
                      <button
                        type="button"
                        disabled={opt.disabled}
                        onClick={() => handleSelect(opt)}
                        className={`w-full flex items-center justify-between gap-2 px-3.5 py-2 text-left text-[13px] transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
                          isActive
                            ? "bg-[#0d6efd] text-white font-semibold"
                            : "text-slate-900 hover:bg-slate-100 hover:text-slate-950"
                        }`}
                      >
                        <span className="truncate">{opt.label}</span>
                        {isActive && <Check className="w-3.5 h-3.5 shrink-0" />}
                      </button>
                    </li>
                    {opt.dividerAfter && idx < options.length - 1 && (
                      <li role="separator" className="my-1">
                        <hr className="border-t border-slate-200 m-0" />
                      </li>
                    )}
                  </React.Fragment>
                );
              })
            )}
          </ul>,
          document.body
        )}
    </div>
  );
}
