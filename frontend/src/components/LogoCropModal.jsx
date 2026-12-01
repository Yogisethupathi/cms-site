import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { X, Check, RotateCcw, ZoomIn, ZoomOut } from "lucide-react";

const STAGE = 340; // size of the square crop stage in px
const MIN_SIZE = 40; // smallest allowed crop box in px
const OUTPUT = 512; // exported logo size in px

const SHAPES = [
  { id: "circle", label: "Circle" },
  { id: "rounded", label: "Rounded" },
  { id: "sharp", label: "Sharp" },
];

// Two-headed diagonal arrow used on each corner handle
function ArrowIcon({ flip = false }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className="w-3.5 h-3.5 text-slate-800 pointer-events-none"
      style={{ transform: flip ? "rotate(90deg)" : undefined }}
      fill="none"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M6 6l12 12" />
      <path d="M6 6h6M6 6v6" />
      <path d="M18 18h-6M18 18v-6" />
    </svg>
  );
}

const CORNERS = [
  { id: "nw", style: { left: -14, top: -14 }, cursor: "nwse-resize", flip: false },
  { id: "ne", style: { right: -14, top: -14 }, cursor: "nesw-resize", flip: true },
  { id: "sw", style: { left: -14, bottom: -14 }, cursor: "nesw-resize", flip: true },
  { id: "se", style: { right: -14, bottom: -14 }, cursor: "nwse-resize", flip: false },
];

export default function LogoCropModal({ src, onClose, onApply }) {
  const imgRef = useRef(null);
  const [nat, setNat] = useState(null); // natural image size
  const [box, setBox] = useState({ x: 0, y: 0, size: 100 });
  const [shape, setShape] = useState("circle");
  const dragRef = useRef(null);

  // Where the image sits inside the stage (fit, centered)
  const layout = useMemo(() => {
    if (!nat) return null;
    const scale = Math.min(STAGE / nat.w, STAGE / nat.h);
    const w = nat.w * scale;
    const h = nat.h * scale;
    return { scale, w, h, x: (STAGE - w) / 2, y: (STAGE - h) / 2 };
  }, [nat]);

  const initialBox = (L) => {
    const size = Math.min(L.w, L.h) * 0.8;
    return { size, x: L.x + (L.w - size) / 2, y: L.y + (L.h - size) / 2 };
  };

  const clampBox = (b, L = layout) => {
    if (!L) return b;
    const maxSize = Math.min(L.w, L.h);
    const size = Math.max(Math.min(MIN_SIZE, maxSize), Math.min(maxSize, b.size));
    const x = Math.max(L.x, Math.min(L.x + L.w - size, b.x));
    const y = Math.max(L.y, Math.min(L.y + L.h - size, b.y));
    return { x, y, size };
  };

  const handleImgLoad = (e) => {
    const w = e.currentTarget.naturalWidth;
    const h = e.currentTarget.naturalHeight;
    setNat({ w, h });
    const scale = Math.min(STAGE / w, STAGE / h);
    const L = { w: w * scale, h: h * scale, x: (STAGE - w * scale) / 2, y: (STAGE - h * scale) / 2 };
    setBox(initialBox(L));
  };

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose?.();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  // ── Drag the crop box around ──
  const startMove = (e) => {
    if (!layout) return;
    e.preventDefault();
    dragRef.current = { sx: e.clientX, sy: e.clientY, start: box };
    const onMove = (ev) => {
      const d = dragRef.current;
      if (!d) return;
      setBox(
        clampBox({
          ...d.start,
          x: d.start.x + (ev.clientX - d.sx),
          y: d.start.y + (ev.clientY - d.sy),
        })
      );
    };
    const onUp = () => {
      dragRef.current = null;
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
  };

  // ── Resize from a corner arrow (opposite corner stays fixed, shape stays square) ──
  const startResize = (corner) => (e) => {
    if (!layout) return;
    e.preventDefault();
    e.stopPropagation();
    const L = layout;
    const start = box;
    const anchors = {
      se: { x: start.x, y: start.y },
      nw: { x: start.x + start.size, y: start.y + start.size },
      ne: { x: start.x, y: start.y + start.size },
      sw: { x: start.x + start.size, y: start.y },
    };
    const a = anchors[corner];
    const maxByCorner = {
      se: Math.min(L.x + L.w - a.x, L.y + L.h - a.y),
      nw: Math.min(a.x - L.x, a.y - L.y),
      ne: Math.min(L.x + L.w - a.x, a.y - L.y),
      sw: Math.min(a.x - L.x, L.y + L.h - a.y),
    };
    const sx = e.clientX;
    const sy = e.clientY;

    const onMove = (ev) => {
      const dx = ev.clientX - sx;
      const dy = ev.clientY - sy;
      let delta = 0;
      if (corner === "se") delta = (dx + dy) / 2;
      if (corner === "nw") delta = (-dx - dy) / 2;
      if (corner === "ne") delta = (dx - dy) / 2;
      if (corner === "sw") delta = (-dx + dy) / 2;
      const size = Math.max(MIN_SIZE, Math.min(maxByCorner[corner], start.size + delta));
      const next = {
        size,
        x: corner === "se" || corner === "ne" ? a.x : a.x - size,
        y: corner === "se" || corner === "sw" ? a.y : a.y - size,
      };
      setBox(next);
    };
    const onUp = () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
  };

  // Slider / scroll wheel resize the box around its center
  const resizeAroundCenter = (newSize) => {
    if (!layout) return;
    const cx = box.x + box.size / 2;
    const cy = box.y + box.size / 2;
    setBox(clampBox({ size: newSize, x: cx - newSize / 2, y: cy - newSize / 2 }));
  };

  const maxSize = layout ? Math.min(layout.w, layout.h) : 100;
  const sliderPct = maxSize > MIN_SIZE ? ((box.size - MIN_SIZE) / (maxSize - MIN_SIZE)) * 100 : 100;

  const reset = () => {
    if (layout) setBox(initialBox(layout));
    setShape("circle");
  };

  const radiusFor = (size) => {
    if (shape === "circle") return "50%";
    if (shape === "rounded") return `${Math.round(size * 0.22)}px`;
    return "0px";
  };

  const apply = () => {
    const img = imgRef.current;
    if (!img || !layout) return;
    const sSize = box.size / layout.scale;
    const sx = (box.x - layout.x) / layout.scale;
    const sy = (box.y - layout.y) / layout.scale;

    const canvas = document.createElement("canvas");
    canvas.width = OUTPUT;
    canvas.height = OUTPUT;
    const ctx = canvas.getContext("2d");

    ctx.beginPath();
    if (shape === "circle") {
      ctx.arc(OUTPUT / 2, OUTPUT / 2, OUTPUT / 2, 0, Math.PI * 2);
    } else if (shape === "rounded") {
      const r = OUTPUT * 0.22;
      ctx.moveTo(r, 0);
      ctx.arcTo(OUTPUT, 0, OUTPUT, OUTPUT, r);
      ctx.arcTo(OUTPUT, OUTPUT, 0, OUTPUT, r);
      ctx.arcTo(0, OUTPUT, 0, 0, r);
      ctx.arcTo(0, 0, OUTPUT, 0, r);
    } else {
      ctx.rect(0, 0, OUTPUT, OUTPUT);
    }
    ctx.closePath();
    ctx.clip();
    ctx.drawImage(img, sx, sy, sSize, sSize, 0, 0, OUTPUT, OUTPUT);

    onApply?.(canvas.toDataURL("image/png"));
  };

  return createPortal(
    <div
      data-modal="true"
      className="fixed inset-0 z-[9999999] bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-3xl shadow-2xl w-full max-w-md border border-slate-200 overflow-hidden text-left"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-xl hover:bg-slate-100 flex items-center justify-center text-slate-500"
            title="Close"
          >
            <X className="w-5 h-5" />
          </button>
          <h3 className="text-base font-bold text-slate-900">Crop your logo</h3>
          <button
            type="button"
            onClick={apply}
            disabled={!layout}
            className="px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-1.5 active:scale-95 transition-all bg-blue-600 hover:bg-blue-700 !text-white disabled:bg-slate-200 disabled:!text-slate-500 disabled:cursor-not-allowed"
          >
            <Check className="w-4 h-4" /> Apply
          </button>
        </div>

        <div className="p-5 space-y-4">
          {/* Crop stage */}
          <div className="flex justify-center">
            <div
              className="relative overflow-hidden rounded-2xl select-none touch-none"
              style={{
                width: STAGE,
                height: STAGE,
                backgroundColor: "#f1f5f9",
                backgroundImage:
                  "linear-gradient(45deg,#cbd5e1 25%,transparent 25%),linear-gradient(-45deg,#cbd5e1 25%,transparent 25%),linear-gradient(45deg,transparent 75%,#cbd5e1 75%),linear-gradient(-45deg,transparent 75%,#cbd5e1 75%)",
                backgroundSize: "16px 16px",
                backgroundPosition: "0 0,0 8px,8px -8px,-8px 0",
              }}
              onWheel={(e) => resizeAroundCenter(box.size + (e.deltaY < 0 ? -12 : 12))}
            >
              {layout && (
                <img
                  ref={imgRef}
                  src={src}
                  crossOrigin={src && src.startsWith("http") ? "anonymous" : undefined}
                  alt=""
                  draggable={false}
                  onLoad={handleImgLoad}
                  className="absolute pointer-events-none"
                  style={{ left: layout.x, top: layout.y, width: layout.w, height: layout.h }}
                />
              )}
              {!layout && (
                <img
                  ref={imgRef}
                  src={src}
                  crossOrigin={src && src.startsWith("http") ? "anonymous" : undefined}
                  alt=""
                  onLoad={handleImgLoad}
                  className="absolute opacity-0 pointer-events-none"
                />
              )}

              {/* Crop box: dims everything outside it and shows the chosen shape */}
              {layout && (
                <div
                  onPointerDown={startMove}
                  className="absolute cursor-move"
                  style={{
                    left: box.x,
                    top: box.y,
                    width: box.size,
                    height: box.size,
                    borderRadius: radiusFor(box.size),
                    boxShadow: "0 0 0 9999px rgba(15,23,42,0.55)",
                    border: "2px solid #ffffff",
                    touchAction: "none",
                  }}
                >
                  {/* Four corner resize arrows */}
                  {CORNERS.map((c) => (
                    <div
                      key={c.id}
                      onPointerDown={startResize(c.id)}
                      className="absolute w-7 h-7 rounded-full bg-white border border-slate-300 shadow-md flex items-center justify-center hover:scale-110 transition-transform"
                      style={{ ...c.style, cursor: c.cursor, touchAction: "none" }}
                      title="Drag to resize"
                    >
                      <ArrowIcon flip={c.flip} />
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Size slider */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => resizeAroundCenter(box.size + 20)}
              className="text-slate-400 hover:text-slate-700"
              title="Larger crop area (zoom out)"
            >
              <ZoomOut className="w-5 h-5" />
            </button>
            <input
              type="range"
              min={0}
              max={100}
              value={sliderPct}
              onChange={(e) =>
                resizeAroundCenter(MIN_SIZE + (parseFloat(e.target.value) / 100) * (maxSize - MIN_SIZE))
              }
              className="flex-1 accent-blue-600 cursor-pointer"
            />
            <button
              type="button"
              onClick={() => resizeAroundCenter(box.size - 20)}
              className="text-slate-400 hover:text-slate-700"
              title="Smaller crop area (zoom in)"
            >
              <ZoomIn className="w-5 h-5" />
            </button>
          </div>

          {/* Shape + reset */}
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center bg-slate-100 p-1 rounded-xl gap-0.5">
              {SHAPES.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setShape(s.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${
                    shape === s.id
                      ? "bg-white text-slate-900 shadow-sm"
                      : "text-slate-500 hover:text-slate-800"
                  }`}
                >
                  <span
                    className="w-3.5 h-3.5 border-2 border-current inline-block"
                    style={{
                      borderRadius: s.id === "circle" ? "50%" : s.id === "rounded" ? "4px" : "0",
                    }}
                  />
                  {s.label}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={reset}
              className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-800"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Reset
            </button>
          </div>

          <p className="text-center text-[11px] text-slate-400">
            Drag the box to move it · drag the corner arrows to resize · scroll to zoom
          </p>
        </div>
      </div>
    </div>,
    document.body
  );
}