import {
  ArrowLeft, Palette, Undo2, Redo2, ZoomIn, ZoomOut, ChevronDown,
  Upload, Sparkles, Wand2, Printer, Download, CheckCircle2, SkipForward,
} from "lucide-react";

// Aspect ratio options shown in the header's ratio selector.
// Kept in sync with CanvaEditor.jsx's own ASPECT_RATIOS list.
export const ASPECT_RATIOS = [
  { id: "1:1", label: "1:1", w: 1, h: 1 },
  { id: "3:4", label: "3:4", w: 3, h: 4 },
  { id: "2:3", label: "2:3", w: 2, h: 3 },
  { id: "4:5", label: "4:5", w: 4, h: 5 },
  { id: "9:16", label: "9:16", w: 9, h: 16 },
  { id: "10:16", label: "10:16", w: 10, h: 16 },
];

/**
 * CanvaEditorHeader
 * Top application header (Canva-style) for the flyer/poster editor.
 * Split out of CanvaEditor.jsx so the header and the canvas/editing
 * area can be maintained as two separate files.
 */
export default function CanvaEditorHeader({
  onBack,
  projectTitle,
  setProjectTitle,
  savedStatus,
  handleUndo,
  handleRedo,
  historyIndex,
  history,
  zoom,
  setZoom,
  aspectRatio,
  setAspectRatio,
  setActiveTab,
  handleAiImprovement,
  handlePrint,
  exportMenuOpen,
  setExportMenuOpen,
  handleExport,
  onNextDesign,
}) {
  return (
    <header className="h-14 bg-white border-b border-gray-200 px-4 flex items-center justify-between z-30 flex-shrink-0 shadow-2xs">

      {/* Left: Back + Project Title */}
      <div className="flex items-center gap-3">
        <button
          onClick={onBack}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gray-50 hover:bg-gray-100 text-slate-700 text-xs font-semibold transition-colors border border-gray-300 shadow-2xs"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Sites Dashboard</span>
        </button>

        <div className="h-4 w-px bg-gray-200 mx-1" />

        <div className="flex items-center gap-2">
          <span className="p-1 rounded-md bg-gradient-to-tr from-amber-500 to-yellow-400 text-gray-950 shadow-xs">
            <Palette className="w-3.5 h-3.5 text-gray-950" />
          </span>
          <input
            type="text"
            value={projectTitle}
            onChange={(e) => setProjectTitle(e.target.value)}
            className="bg-transparent hover:bg-gray-100 focus:bg-white px-2 py-1 rounded text-sm font-bold text-slate-900 border border-transparent focus:border-amber-400 outline-none transition-all w-60 sm:w-80 truncate"
          />
        </div>

        <span className="hidden md:inline-flex items-center gap-1 text-[11px] text-slate-500 font-medium">
          <CheckCircle2 className="w-3 h-3 text-emerald-500" />
          {savedStatus}
        </span>
      </div>

      {/* Center: History, Zoom Controls & Next Design */}
      <div className="hidden lg:flex items-center gap-1 bg-gray-100/90 p-1 rounded-xl border border-gray-200 text-slate-700">
        <button
          onClick={handleUndo}
          disabled={historyIndex <= 0}
          title="Undo (Ctrl+Z)"
          className="p-1.5 rounded-lg hover:bg-gray-200 text-slate-700 disabled:opacity-30 disabled:hover:bg-transparent transition-colors"
        >
          <Undo2 className="w-4 h-4" />
        </button>
        <button
          onClick={handleRedo}
          disabled={historyIndex >= history.length - 1}
          title="Redo (Ctrl+Y)"
          className="p-1.5 rounded-lg hover:bg-gray-200 text-slate-700 disabled:opacity-30 disabled:hover:bg-transparent transition-colors"
        >
          <Redo2 className="w-4 h-4" />
        </button>

        <div className="h-4 w-px bg-gray-300 mx-1" />

        <button
          onClick={() => setZoom((z) => Math.max(0.5, z - 0.1))}
          className="p-1.5 rounded-lg hover:bg-gray-200 text-slate-700 transition-colors"
        >
          <ZoomOut className="w-3.5 h-3.5" />
        </button>
        <span className="text-xs font-mono px-1.5 text-slate-800 font-semibold">{Math.round(zoom * 100)}%</span>
        <button
          onClick={() => setZoom((z) => Math.min(1.8, z + 0.1))}
          className="p-1.5 rounded-lg hover:bg-gray-200 text-slate-700 transition-colors"
        >
          <ZoomIn className="w-3.5 h-3.5" />
        </button>
        <button
          onClick={() => setZoom(0.8)}
          className="text-[11px] font-semibold px-2 py-0.5 rounded bg-white text-slate-700 hover:bg-gray-50 border border-gray-200 shadow-2xs ml-1"
        >
          Fit
        </button>

        <div className="h-4 w-px bg-gray-300 mx-1" />

        <select
          value={aspectRatio}
          onChange={(e) => setAspectRatio(e.target.value)}
          title="Card aspect ratio"
          className="text-[11px] font-semibold px-2 py-1 rounded-lg bg-white text-slate-700 hover:bg-gray-50 border border-gray-200 shadow-2xs outline-none cursor-pointer"
        >
          {ASPECT_RATIOS.map((r) => (
            <option key={r.id} value={r.id}>
              {r.label}
            </option>
          ))}
        </select>

        <div className="h-4 w-px bg-gray-300 mx-1" />

        {/* Next Design: cycles the canvas to the next poster/flyer template */}
        <button
          onClick={onNextDesign}
          title="Go to next poster design"
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white text-xs font-semibold shadow-md transition-all active:scale-[0.98]"
        >
          <span className="hidden xl:inline">Next Design</span>
          <SkipForward className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Right: Quick Upload Logo, Festivals, AI Tools & Export Actions */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => setActiveTab("uploads")}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 text-xs font-semibold transition-all shadow-2xs cursor-pointer"
          title="Upload your brand logo or graphic"
        >
          <Upload className="w-3.5 h-3.5 text-blue-600" />
          <span className="hidden sm:inline">Upload Logo</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("festivals")}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 text-xs font-semibold transition-all shadow-2xs cursor-pointer"
          title="Explore popular festivals of India & World"
        >
          <Sparkles className="w-3.5 h-3.5 text-amber-600" />
          <span className="hidden sm:inline">Festivals</span>
        </button>

        <button
          onClick={() => handleAiImprovement("headline")}
          className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-purple-50 hover:bg-purple-100 text-purple-700 border border-purple-200 text-xs font-semibold transition-all shadow-2xs"
        >
          <Wand2 className="w-3.5 h-3.5 text-purple-600 animate-pulse" />
          <span>AI Magic Copy</span>
        </button>

        <button
          onClick={handlePrint}
          title="Print Flyer"
          className="p-2 rounded-xl bg-gray-50 hover:bg-gray-100 text-slate-700 border border-gray-200 transition-colors shadow-2xs"
        >
          <Printer className="w-4 h-4" />
        </button>

        <div className="relative">
          <button
            onClick={() => setExportMenuOpen((v) => !v)}
            className="flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-gray-950 font-bold text-xs shadow-md transition-all active:scale-[0.98]"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export</span>
            <ChevronDown className={`w-3.5 h-3.5 transition-transform ${exportMenuOpen ? "rotate-180" : ""}`} />
          </button>

          {exportMenuOpen && (
            <>
              <div className="fixed inset-0 z-30" onClick={() => setExportMenuOpen(false)} />
              <div className="absolute right-0 top-full mt-1.5 w-44 bg-white rounded-xl border border-gray-200 shadow-lg z-40 overflow-hidden py-1">
                {[
                  { id: "svg", label: "SVG", sub: "Vector, editable" },
                  { id: "png", label: "PNG", sub: "Transparent background" },
                  { id: "jpg", label: "JPG", sub: "Smaller file size" },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    onClick={() => handleExport(opt.id)}
                    className="w-full flex flex-col items-start px-3 py-2 hover:bg-gray-50 text-left transition-colors"
                  >
                    <span className="text-xs font-bold text-slate-800">{opt.label}</span>
                    <span className="text-[10px] text-slate-400">{opt.sub}</span>
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
}