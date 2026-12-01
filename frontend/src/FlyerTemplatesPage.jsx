import { ArrowLeft } from "lucide-react";
import CanvaDesignSection from "./components/CanvaDesignSection.jsx";

/**
 * FlyerTemplatesPage
 * A standalone page (separate from the Home dashboard) dedicated to browsing
 * the Canva Flyer & Marketing Templates. Reached by clicking "Browse Flyer
 * Templates" on the Home templates section.
 */
export default function FlyerTemplatesPage({ onBack, onOpenCanvaEditor, showToast }) {
  return (
    <div className="min-h-screen w-full bg-slate-50">
      {/* Page Header */}
      <header className="h-16 bg-white border-b border-gray-200 px-4 sm:px-6 lg:px-8 flex items-center gap-3 sticky top-0 z-30 shadow-2xs">
        <button
          onClick={onBack}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gray-50 hover:bg-gray-100 text-slate-700 text-xs font-semibold transition-colors border border-gray-300 shadow-2xs"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Sites</span>
        </button>
        <div className="h-4 w-px bg-gray-200" />
        <h1 className="text-sm sm:text-base font-extrabold text-slate-900 tracking-tight">
          Poster Design Flyer &amp; Marketing Templates
        </h1>
      </header>

      {/* Page Content */}
      <main className="w-full max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-10 py-6 sm:py-8">
        <CanvaDesignSection
          onOpenEditor={onOpenCanvaEditor}
          onOpenCanvaEditor={onOpenCanvaEditor}
          showToast={showToast}
        />
      </main>
    </div>
  );
}