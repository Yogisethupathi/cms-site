import { useContext, useEffect, useRef, useState } from "react";
import { PromptContext } from "./editorPresetsData.jsx";
import { STICKER_ICON_CATEGORIES, STICKERS_AND_ICONS_DATA, renderStickerOrIcon } from "../stickersAndIcons.jsx";
import {
  Pencil, Copy, Trash2, X, Send, Plus, Move, RotateCcw,
  Sparkles, Search, Download, Tag, Pin, Upload, Lock, Unlock, Anchor
} from "lucide-react";

export function Modal({ title, onClose, children }) {
  return (
    <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center z-50 p-4" onClick={onClose}>
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6 border border-slate-200/90 animate-in zoom-in-95 duration-150"
      >
        <div className="flex items-center justify-between mb-4 pb-2 border-b border-slate-100">
          <h3 className="text-sm sm:text-base font-bold text-slate-900">{title}</h3>
          <button onClick={onClose} className="w-7 h-7 rounded-lg hover:bg-slate-100 flex items-center justify-center text-slate-400 hover:text-slate-700 transition-colors">
            <X className="w-4 h-4" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

/**
 * IconsAndStickersModal
 * Inspired by the user reference screenshots:
 * - DuoTone Vector Icon Collection browser (Search, Categories, Card Grid)
 * - Deep navy inspector card with live sticker preview, peeled badge text customizer, and 1-click insert!
 */
export function IconsAndStickersModal({ onClose, onInsert }) {
  const [activeCategory, setActiveCategory] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedItem, setSelectedItem] = useState(() => STICKERS_AND_ICONS_DATA[0]);

  // Live overrides for inspector
  const [companyName, setCompanyName] = useState("COMPANY NAME");
  const [slogan, setSlogan] = useState("YOUR SLOGAN GOES HERE");
  const [estYear, setEstYear] = useState("EST. 2026");
  const [accentColor, setAccentColor] = useState("#00e5a3");
  const [strokeColor, setStrokeColor] = useState("#0d1b2a");
  const [fillColor, setFillColor] = useState("#ffffff");
  const [tilt, setTilt] = useState(-3);
  const [size, setSize] = useState("md");

  // When selection changes, update defaults
  const handleSelectItem = (item) => {
    setSelectedItem(item);
    if (item.accent) setAccentColor(item.accent);
    if (item.stroke) setStrokeColor(item.stroke);
    if (item.fill) setFillColor(item.fill);
  };

  const filteredItems = STICKERS_AND_ICONS_DATA.filter((item) => {
    const matchesCat =
      activeCategory === "all"
        ? true
        : item.category === activeCategory;
    const matchesSearch =
      !searchQuery.trim() ||
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (item.tags && item.tags.some((t) => t.toLowerCase().includes(searchQuery.toLowerCase())));
    return matchesCat && matchesSearch;
  });

  const isSticker = selectedItem?.type === "sticker";

  return (
    <div
      className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-3xl shadow-2xl w-full max-w-5xl h-[88vh] max-h-[760px] flex flex-col overflow-hidden border border-slate-200 animate-in zoom-in-95 duration-200"
      >
        {/* Top Header Bar */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between gap-4 shrink-0 bg-slate-50/50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-teal-500 to-emerald-400 text-white flex items-center justify-center shadow-md shadow-teal-500/20">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900 leading-tight">Icons & Stickers Collection</h2>
              <p className="text-xs text-slate-500">Vector duo-tone icons & realistic peeled badge stickers</p>
            </div>
          </div>

          {/* Search bar */}
          <div className="relative flex-1 max-w-xs">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={`Search ${STICKERS_AND_ICONS_DATA.length} assets...`}
              className="w-full pl-9 pr-3 py-1.5 text-xs rounded-xl bg-white border border-slate-200 focus:outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-100 transition-all placeholder:text-slate-400 text-slate-800"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-slate-600 bg-slate-100 px-2.5 py-1 rounded-full border border-slate-200">
              {filteredItems.length} items
            </span>
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-xl hover:bg-slate-200/80 flex items-center justify-center text-slate-500 hover:text-slate-800 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Categories Bar */}
        <div className="px-6 py-2.5 border-b border-slate-100 bg-white flex items-center gap-2 overflow-x-auto scrollbar-none shrink-0">
          <button
            onClick={() => setActiveCategory("all")}
            className={`px-3 py-1 rounded-xl text-xs font-semibold transition-all ${
              activeCategory === "all"
                ? "bg-slate-900 text-white shadow-xs"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            }`}
          >
            All Assets ({STICKERS_AND_ICONS_DATA.length})
          </button>
          {STICKER_ICON_CATEGORIES.filter((c) => c.id !== "all").map((cat) => {
            const count = STICKERS_AND_ICONS_DATA.filter((i) => i.category === cat.id).length;
            const isActive = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className={`px-3 py-1 rounded-xl text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-1.5 ${
                  isActive
                    ? "bg-teal-600 text-white shadow-xs"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                <span>{cat.name || cat.label}</span>
                <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${isActive ? "bg-teal-700/60 text-white" : "bg-slate-200 text-slate-500"}`}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Modal Main Content: Left Grid + Right Inspector */}
        <div className="flex-1 flex overflow-hidden">
          {/* Left Grid */}
          <div className="flex-1 p-6 overflow-y-auto bg-slate-50/40">
            {filteredItems.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-8">
                <Search className="w-10 h-10 text-slate-300 mb-2" />
                <p className="text-sm font-semibold text-slate-700">No assets found</p>
                <p className="text-xs text-slate-400 mt-0.5">Try searching with a different term or select another category</p>
              </div>
            ) : (
              <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-3.5">
                {filteredItems.map((item) => {
                  const isSelected = selectedItem?.id === item.id;
                  return (
                    <div
                      key={item.id}
                      onClick={() => handleSelectItem(item)}
                      className={`group relative p-3 rounded-2xl bg-white border cursor-pointer transition-all flex flex-col items-center text-center ${
                        isSelected
                          ? "border-teal-500 ring-2 ring-teal-500/20 shadow-md scale-[1.02]"
                          : "border-slate-200/90 hover:border-slate-300 hover:shadow-xs"
                      }`}
                    >
                      {/* Badge indicator */}
                      {item.type === "sticker" && (
                        <span className="absolute top-1.5 right-1.5 text-[8px] font-bold uppercase tracking-wider bg-amber-100 text-amber-800 px-1.5 py-0.5 rounded-md">
                          Badge
                        </span>
                      )}

                      {/* Icon Viewport */}
                      <div className="w-16 h-16 flex items-center justify-center group-hover:scale-105 transition-transform my-1">
                        {renderStickerOrIcon(item, {
                          fill: item.fill,
                          accent: item.accent,
                          stroke: item.stroke,
                          companyName: "BRAND",
                          slogan: "EST. 2026",
                        })}
                      </div>

                      <span className="text-[11px] font-semibold text-slate-700 truncate w-full mt-1.5 group-hover:text-teal-700 transition-colors">
                        {item.name}
                      </span>

                      {/* Quick Add Button on hover */}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onInsert(item, {
                            accent: item.accent,
                            stroke: item.stroke,
                            fill: item.fill,
                            companyName,
                            slogan,
                            estYear,
                          });
                        }}
                        className="opacity-0 group-hover:opacity-100 absolute inset-x-2 bottom-2 py-1 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-[10px] font-bold transition-all shadow-sm flex items-center justify-center gap-1"
                        title="Quick Insert"
                      >
                        <Plus className="w-3 h-3" />
                        <span>Add</span>
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Right Inspector Drawer (Inspired by Image 1's dark collection card) */}
          <div className="w-80 md:w-96 bg-[#0d1b2a] text-slate-200 p-5 flex flex-col justify-between border-l border-slate-800 overflow-y-auto">
            <div className="space-y-4">
              {/* Header */}
              <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full bg-teal-400 animate-pulse" />
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-300">Inspector & Preview</span>
                </div>
                <span className="text-[10px] font-semibold text-teal-300 bg-teal-950/80 border border-teal-800/60 px-2 py-0.5 rounded-full">
                  {selectedItem?.type === "sticker" ? "Peeled Sticker" : "DuoTone Icon"}
                </span>
              </div>

              {/* Live Preview Stage */}
              <div className="w-full h-44 rounded-2xl bg-gradient-to-b from-[#132338] to-[#0d1724] border border-slate-700/60 flex items-center justify-center relative overflow-hidden shadow-inner">
                {/* Subtle checkered pattern */}
                <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:12px_12px] pointer-events-none" />

                <div
                  style={{
                    width: size === "sm" ? "80px" : size === "md" ? "120px" : size === "lg" ? "150px" : "170px",
                    height: size === "sm" ? "80px" : size === "md" ? "120px" : size === "lg" ? "150px" : "170px",
                    transform: `rotate(${tilt}deg)`,
                    transition: "transform 0.15s ease-out, width 0.15s ease-out, height 0.15s ease-out",
                  }}
                  className="flex items-center justify-center filter drop-shadow-xl"
                >
                  {renderStickerOrIcon(selectedItem, {
                    fill: fillColor,
                    accent: accentColor,
                    stroke: strokeColor,
                    companyName,
                    slogan,
                    estYear,
                    subText: "WWW.YOURWEBSITE.COM",
                  })}
                </div>
              </div>

              {/* Title & Tag */}
              <div>
                <h3 className="text-sm font-bold text-white">{selectedItem?.name}</h3>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  {isSticker ? "Circular badge with photorealistic paper peel effect" : "High quality DuoTone vector graphic"}
                </p>
              </div>

              {/* Size & Tilt Controls */}
              <div className="space-y-2 pt-1">
                <div className="flex items-center justify-between text-[11px] text-slate-400 font-semibold">
                  <span>Size Preset</span>
                  <div className="flex items-center gap-1">
                    {["sm", "md", "lg", "xl"].map((s) => (
                      <button
                        key={s}
                        onClick={() => setSize(s)}
                        className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase transition-colors ${
                          size === s ? "bg-teal-500 text-slate-950" : "bg-slate-800 text-slate-400 hover:bg-slate-700"
                        }`}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-between text-[11px] text-slate-400 font-semibold">
                  <span>Playful Tilt</span>
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => setTilt((t) => Math.max(-15, t - 3))}
                      className="w-5 h-5 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 flex items-center justify-center text-xs"
                    >
                      -
                    </button>
                    <span className="font-mono text-[10px] text-teal-300 w-8 text-center">{tilt}°</span>
                    <button
                      onClick={() => setTilt((t) => Math.min(15, t + 3))}
                      className="w-5 h-5 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 flex items-center justify-center text-xs"
                    >
                      +
                    </button>
                    <button
                      onClick={() => setTilt(0)}
                      className="text-[9px] text-slate-500 hover:text-slate-300 px-1 py-0.5 rounded ml-1"
                    >
                      0°
                    </button>
                  </div>
                </div>
              </div>

              {/* Color Presets */}
              <div className="space-y-1.5 pt-1">
                <span className="text-[11px] text-slate-400 font-semibold block">DuoTone Color Schemes</span>
                <div className="grid grid-cols-4 gap-1.5">
                  {[
                    { label: "Teal", accent: "#00e5a3", stroke: "#0d1b2a", fill: "#ffffff" },
                    { label: "Cyan", accent: "#00d2ff", stroke: "#0f172a", fill: "#ffffff" },
                    { label: "Amber", accent: "#f59e0b", stroke: "#1c1917", fill: "#ffffff" },
                    { label: "Dark", accent: "#ffffff", stroke: "#111827", fill: "#111827" },
                  ].map((scheme) => (
                    <button
                      key={scheme.label}
                      onClick={() => {
                        setAccentColor(scheme.accent);
                        setStrokeColor(scheme.stroke);
                        setFillColor(scheme.fill);
                      }}
                      className="p-1.5 rounded-lg bg-slate-800/80 hover:bg-slate-700 border border-slate-700/60 flex items-center gap-1.5 transition-colors"
                    >
                      <div className="w-3.5 h-3.5 rounded-full border border-white/20 flex items-center justify-center overflow-hidden shrink-0">
                        <div className="w-1/2 h-full" style={{ backgroundColor: scheme.stroke }} />
                        <div className="w-1/2 h-full" style={{ backgroundColor: scheme.accent }} />
                      </div>
                      <span className="text-[10px] text-slate-300 font-medium">{scheme.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* If Peeled Sticker: Text customization */}
              {isSticker && (
                <div className="space-y-2 pt-2 border-t border-slate-800">
                  <span className="text-[11px] text-slate-300 font-bold block">Customize Sticker Copy</span>
                  <div className="space-y-1.5">
                    <div>
                      <label className="text-[10px] text-slate-400 block mb-0.5">Company / Badge Name</label>
                      <input
                        type="text"
                        value={companyName}
                        onChange={(e) => setCompanyName(e.target.value)}
                        className="w-full px-2 py-1 text-xs rounded bg-slate-900 border border-slate-700 text-white focus:outline-none focus:border-teal-500 font-bold"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] text-slate-400 block mb-0.5">Slogan / Arc Tagline</label>
                      <input
                        type="text"
                        value={slogan}
                        onChange={(e) => setSlogan(e.target.value)}
                        className="w-full px-2 py-1 text-xs rounded bg-slate-900 border border-slate-700 text-white focus:outline-none focus:border-teal-500"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] text-slate-400 block mb-0.5">Badge Year</label>
                      <input
                        type="text"
                        value={estYear}
                        onChange={(e) => setEstYear(e.target.value)}
                        className="w-full px-2 py-1 text-xs rounded bg-slate-900 border border-slate-700 text-white focus:outline-none focus:border-teal-500"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Bottom Action Button (styled exactly like the "Download collection" button in reference Image 1) */}
            <div className="pt-4 border-t border-slate-800 mt-4">
              <button
                onClick={() =>
                  onInsert(selectedItem, {
                    accent: accentColor,
                    stroke: strokeColor,
                    fill: fillColor,
                    companyName,
                    slogan,
                    estYear,
                    size,
                    tilt,
                  })
                }
                className="w-full py-3 px-4 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-teal-500/20 transition-all active:scale-98"
              >
                <Download className="w-4 h-4" />
                <span>Insert into Page</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * FloatingCanvasSticker
 * Free-floating vector sticker / icon with Canva-style drag & drop positioning and Z-Index layering.
 */
export function FloatingCanvasSticker({
  block,
  containerRef,
  isSelected,
  onSelect,
  onUpdate,
  onDelete,
  previewMode,
}) {
  const requestPrompt = useContext(PromptContext);
  const [pos, setPos] = useState(() => block.position || { x: 380, y: 220 });
  const [isDragging, setIsDragging] = useState(false);
  const dragStartRef = useRef(null);

  useEffect(() => {
    if (block.position) {
      setPos(block.position);
    }
  }, [block.position]);

  const size = block.size || "md";
  const sizeMap = {
    sm: { w: 76, h: 76 },
    md: { w: 128, h: 128 },
    lg: { w: 180, h: 180 },
    xl: { w: 240, h: 240 },
  };
  const currentSize = sizeMap[size] || sizeMap.md;
  const tilt = block.tilt ?? -3;
  const zIndex = block.zIndex ?? 35;
  const isPeeledSticker = block.subType && block.subType.startsWith("sticker-");

  const handlePointerDown = (e) => {
    if (previewMode || block.isLocked) return;
    if (e.button !== 0) return; // left click only
    if (e.target.closest("button") || e.target.closest("input") || e.target.closest("label")) return;

    e.preventDefault();
    e.stopPropagation();
    onSelect();

    const container = containerRef?.current;
    if (!container) return;

    const containerRect = container.getBoundingClientRect();

    dragStartRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      initialX: pos.x,
      initialY: pos.y,
      containerRect,
    };

    setIsDragging(true);

    const onPointerMove = (moveEvent) => {
      if (!dragStartRef.current) return;
      const dx = moveEvent.clientX - dragStartRef.current.startX;
      const dy = moveEvent.clientY - dragStartRef.current.startY;

      const maxW = Math.max(100, dragStartRef.current.containerRect.width - currentSize.w);
      const newX = Math.max(0, Math.min(maxW, dragStartRef.current.initialX + dx));
      const newY = Math.max(0, dragStartRef.current.initialY + dy);

      setPos({ x: Math.round(newX), y: Math.round(newY) });
    };

    const onPointerUp = () => {
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      setIsDragging(false);
      dragStartRef.current = null;
      setPos((finalPos) => {
        onUpdate((b) => ({ ...b, position: finalPos }));
        return finalPos;
      });
    };

    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
  };

  const changeZIndex = (delta) => {
    const nextZ = Math.max(1, Math.min(99, zIndex + delta));
    onUpdate((b) => ({ ...b, zIndex: nextZ }));
  };

  return (
    <div
      style={{
        position: "absolute",
        left: `${pos.x}px`,
        top: `${pos.y}px`,
        zIndex,
        width: `${currentSize.w}px`,
        height: `${currentSize.h}px`,
        cursor: previewMode ? "default" : block.isLocked ? "pointer" : isDragging ? "grabbing" : "grab",
        userSelect: "none",
        touchAction: "none",
        transition: isDragging ? "none" : "box-shadow 0.15s",
      }}
      onPointerDown={handlePointerDown}
      onClick={(e) => {
        e.stopPropagation();
        if (!previewMode) onSelect();
      }}
      className={`group/floating-sticker ${
        isSelected && !previewMode ? "ring-2 ring-teal-500 ring-offset-2 ring-offset-transparent rounded-2xl" : ""
      }`}
    >
      {/* Position Freeze Lock Badge */}
      {block.isLocked && !previewMode && (
        <div
          className="absolute top-1 right-1 z-20 w-5 h-5 rounded-full bg-amber-500/90 text-slate-950 flex items-center justify-center shadow-md cursor-pointer pointer-events-auto"
          title="Sticker position is locked. Click sticker to unlock."
          onClick={(e) => {
            e.stopPropagation();
            onUpdate((b) => ({ ...b, isLocked: false }));
          }}
        >
          <Lock className="w-2.5 h-2.5" />
        </div>
      )}

      {/* Visual Canvas Element */}
      <div
        style={{
          width: "100%",
          height: "100%",
          transform: `rotate(${tilt}deg)`,
          transition: "transform 0.15s ease-out",
        }}
        className="relative hover:scale-105 transition-transform filter drop-shadow-xl"
      >
        {renderStickerOrIcon(block, {
          fill: block.fill,
          accent: block.accent,
          stroke: block.stroke,
          companyName: block.companyName,
          slogan: block.slogan,
          estYear: block.estYear,
          subText: block.subText,
          src: block.src,
        })}
      </div>

      {/* Floating Canva-style Toolbar (visible when selected or on hover) */}
      {!previewMode && (
        <div
          onClick={(e) => e.stopPropagation()}
          className={`absolute -top-12 left-1/2 -translate-x-1/2 z-50 flex items-center gap-1.5 bg-slate-900/95 text-white px-2.5 py-1 rounded-xl shadow-2xl border border-slate-700/80 backdrop-blur-md transition-opacity whitespace-nowrap text-xs ${
            isSelected || isDragging ? "opacity-100 pointer-events-auto" : "opacity-0 group-hover/floating-sticker:opacity-100 pointer-events-auto"
          }`}
        >
          {/* Grab Drag Indicator */}
          <div className="flex items-center gap-1 pr-1.5 border-r border-slate-700 text-slate-300 font-semibold cursor-grab active:cursor-grabbing">
            <Move className="w-3 h-3 text-teal-400" />
            <span className="text-[10px]">{block.isLocked ? "Frozen" : "Move"}</span>
          </div>

          {/* Position Lock / Unlock Toggle */}
          <button
            type="button"
            onClick={() => {
              const nextLocked = !block.isLocked;
              onUpdate((b) => ({ ...b, isLocked: nextLocked }));
            }}
            className={`flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded transition-all ${
              block.isLocked
                ? "bg-amber-500/25 text-amber-300 border border-amber-400/50 shadow-xs"
                : "text-slate-300 hover:text-white hover:bg-slate-800"
            }`}
            title={
              block.isLocked
                ? "Sticker position is locked in place. Click to unlock"
                : "Lock sticker position to freeze drag movement"
            }
          >
            {block.isLocked ? (
              <>
                <Lock className="w-3 h-3 text-amber-400" />
                <span>Locked</span>
              </>
            ) : (
              <>
                <Unlock className="w-3 h-3 text-slate-400" />
                <span>Lock</span>
              </>
            )}
          </button>

          {/* Scroll Anchor Toggle: Lock to Page (scrolls with section) vs Pin to Viewport */}
          <button
            type="button"
            onClick={() => {
              const isCurrentlyScreen = block.lockMode === "screen";
              const nextLockMode = isCurrentlyScreen ? "page" : "screen";
              if (nextLockMode === "screen") {
                const scrollY = containerRef?.current?.scrollTop || 0;
                const screenY = Math.max(60, pos.y - scrollY);
                onUpdate((b) => ({ ...b, lockMode: "screen", position: { x: pos.x, y: screenY } }));
              } else {
                const scrollY = containerRef?.current?.scrollTop || 0;
                const pageY = Math.max(0, pos.y + scrollY);
                onUpdate((b) => ({ ...b, lockMode: "page", position: { x: pos.x, y: pageY } }));
              }
            }}
            className={`flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded transition-all ${
              block.lockMode === "screen"
                ? "bg-purple-500/25 text-purple-300 border border-purple-400/50"
                : "bg-blue-500/25 text-blue-300 border border-blue-400/50"
            }`}
            title={
              block.lockMode === "screen"
                ? "Pinned to Viewport (stays fixed on screen as page scrolls). Click to lock to page content."
                : "Locked to Page (stays in its section, scrolls naturally with page). Click to pin to viewport."
            }
          >
            {block.lockMode === "screen" ? (
              <>
                <Pin className="w-2.5 h-2.5 text-purple-400" />
                <span>Pinned to Screen</span>
              </>
            ) : (
              <>
                <Anchor className="w-2.5 h-2.5 text-blue-400" />
                <span>Locked to Page</span>
              </>
            )}
          </button>

          {/* Z-Index Controls */}
          <div className="flex items-center gap-1 px-1 border-r border-slate-700">
            <span className="text-[9px] uppercase font-bold text-slate-400">Layer</span>
            <button
              type="button"
              onClick={() => changeZIndex(-5)}
              className="w-4 h-4 rounded bg-slate-800 hover:bg-slate-700 flex items-center justify-center text-[10px] font-bold text-slate-300"
              title="Send layer backwards (-5)"
            >
              -
            </button>
            <span className="font-mono text-[10px] font-bold text-teal-300 min-w-[28px] text-center bg-slate-800/80 px-1 py-0.5 rounded border border-slate-700">
              z:{zIndex}
            </span>
            <button
              type="button"
              onClick={() => changeZIndex(5)}
              className="w-4 h-4 rounded bg-slate-800 hover:bg-slate-700 flex items-center justify-center text-[10px] font-bold text-slate-300"
              title="Bring layer forward (+5)"
            >
              +
            </button>
            <button
              type="button"
              onClick={() => onUpdate((b) => ({ ...b, zIndex: 60 }))}
              className="text-[9px] font-bold text-teal-400 hover:text-white px-1"
              title="Bring to Front (z: 60)"
            >
              Front
            </button>
          </div>

          {/* Tilt */}
          <button
            type="button"
            onClick={() => onUpdate((b) => ({ ...b, tilt: ((b.tilt ?? -3) + 6 > 15 ? -15 : (b.tilt ?? -3) + 6) }))}
            className="flex items-center gap-1 text-[10px] font-semibold text-slate-300 hover:text-teal-300 px-1"
            title="Tilt angle"
          >
            <RotateCcw className="w-2.5 h-2.5" />
            <span>{tilt}°</span>
          </button>

          {/* Size */}
          <div className="flex items-center gap-0.5 bg-slate-800 p-0.5 rounded text-[9px] font-bold text-slate-400">
            {["sm", "md", "lg", "xl"].map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => onUpdate((b) => ({ ...b, size: s }))}
                className={`px-1 py-0.5 rounded uppercase ${
                  size === s ? "bg-teal-500 text-slate-950 font-black" : "hover:text-white"
                }`}
              >
                {s}
              </button>
            ))}
          </div>

          {/* Upload / Replace custom logo image */}
          {(block.subType === "logo-sticker" || block.logoSrc) && (
            <label
              className="flex items-center gap-1 text-[10px] font-semibold text-teal-300 hover:text-teal-200 px-1.5 py-0.5 rounded bg-slate-800 hover:bg-slate-700 cursor-pointer"
              title="Replace brand logo with an image file"
            >
              <Upload className="w-2.5 h-2.5" />
              <span>Logo</span>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    const reader = new FileReader();
                    reader.onload = (ev) => {
                      onUpdate((b) => ({ ...b, logoSrc: ev.target.result }));
                    };
                    reader.readAsDataURL(file);
                  }
                }}
              />
            </label>
          )}

          {/* Edit text for peeled stickers or logo stickers */}
          {(isPeeledSticker || block.subType === "logo-sticker") && (
            <button
              type="button"
              onClick={async () => {
                const nextName = await requestPrompt("Edit Sticker / Brand Title", block.companyName || "BRAND NAME");
                if (nextName !== null) {
                  const nextSlogan = await requestPrompt("Edit Slogan / Tagline", block.slogan || block.subText || "OFFICIAL LOGO");
                  onUpdate((b) => ({
                    ...b,
                    companyName: nextName.trim() || b.companyName,
                    slogan: nextSlogan !== null ? nextSlogan.trim() : b.slogan,
                    subText: nextSlogan !== null ? nextSlogan.trim() : b.subText,
                  }));
                }
              }}
              className="flex items-center gap-1 text-[10px] font-semibold text-amber-300 hover:text-amber-200 px-1"
              title="Edit sticker text"
            >
              <Pencil className="w-2.5 h-2.5" />
              <span>Edit</span>
            </button>
          )}

          {/* Mode toggle to Pin as section block */}
          <button
            type="button"
            onClick={() => onUpdate((b) => ({ ...b, mode: "inline" }))}
            className="flex items-center gap-1 text-[9px] font-semibold text-slate-400 hover:text-white px-1"
            title="Pin as standard section block"
          >
            <Pin className="w-2.5 h-2.5" />
            <span>Pin</span>
          </button>

          {/* Delete */}
          <button
            type="button"
            onClick={onDelete}
            className="w-5 h-5 rounded hover:bg-red-500/20 text-slate-400 hover:text-red-400 flex items-center justify-center"
            title="Delete sticker"
          >
            <Trash2 className="w-3 h-3" />
          </button>
        </div>
      )}

      {/* Interactive Corner Resize Handles */}
      {!previewMode && isSelected && !block.isLocked && (
        <>
          <div
            onPointerDown={(e) => {
              e.stopPropagation();
              e.preventDefault();
              const nextSizes = ["sm", "md", "lg", "xl"];
              const currentIdx = nextSizes.indexOf(size);
              const nextIdx = (currentIdx + 1) % nextSizes.length;
              onUpdate((b) => ({ ...b, size: nextSizes[nextIdx] }));
            }}
            className="absolute -bottom-2.5 -right-2.5 w-7 h-7 flex items-center justify-center cursor-nwse-resize z-40 touch-none select-none group/sh"
            title="Touch / click to resize sticker"
          >
            <span className="w-3.5 h-3.5 rounded-full bg-teal-500 border-2 border-white shadow-md group-hover/sh:scale-125 transition-transform pointer-events-none" />
          </div>
          <div
            onPointerDown={(e) => {
              e.stopPropagation();
              e.preventDefault();
              const nextSizes = ["sm", "md", "lg", "xl"];
              const currentIdx = nextSizes.indexOf(size);
              const prevIdx = (currentIdx - 1 + nextSizes.length) % nextSizes.length;
              onUpdate((b) => ({ ...b, size: nextSizes[prevIdx] }));
            }}
            className="absolute -top-2.5 -left-2.5 w-7 h-7 flex items-center justify-center cursor-nwse-resize z-40 touch-none select-none group/sh"
            title="Touch / click to resize sticker"
          >
            <span className="w-3.5 h-3.5 rounded-full bg-teal-500 border-2 border-white shadow-md group-hover/sh:scale-125 transition-transform pointer-events-none" />
          </div>
        </>
      )}
    </div>
  );
}