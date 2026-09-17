import React, { useRef } from "react";

export function CustomColorButton({
  color,
  onChange,
  onMouseDown, // optional: called right before the native picker opens/steals focus,
               // so a caller can snapshot the current text selection (see SiteHero.jsx)
  title = "Change text color",
  className = "",
}) {
  const inputRef = useRef(null);

  const handleClick = (e) => {
    e.stopPropagation();
    if (inputRef.current) {
      inputRef.current.click();
    }
  };

  const currentColor = color || "#000000";

  return (
    <div
      onClick={handleClick}
      className={`relative w-7 h-7 rounded-lg flex items-center justify-center cursor-pointer hover:bg-slate-100 text-slate-600 transition-colors ml-0.5 ${className}`}
      title={title}
    >
      {/* Text color icon */}
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="w-3.5 h-3.5"
      >
        <path d="M18 20V6a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v14" />
        <path d="M2 20h20" />
        <path d="M14 12H4" />
      </svg>

      {/* Color indicator dot */}
      <span
        className="absolute bottom-0.5 right-0.5 w-2.5 h-2.5 rounded-full border-2 border-white shadow-xs pointer-events-none"
        style={{ backgroundColor: currentColor }}
      />

      {/* Direct overlay native color input */}
      <input
        ref={inputRef}
        type="color"
        value={currentColor}
        onClick={(e) => e.stopPropagation()}
        onMouseDown={(e) => {
          e.stopPropagation();
          onMouseDown?.(e);
        }}
        onChange={(e) => {
          e?.stopPropagation?.();
          onChange?.(e.target.value);
        }}
        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
        title={title}
      />
    </div>
  );
}

export default CustomColorButton;