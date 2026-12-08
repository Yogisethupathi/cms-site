import React from "react";
import SquareGridLoader from "./SquareGridLoader.jsx";

/**
 * LazyLoader with animated 5-square sliding grid animation,
 * clean claymorphic surface, and animated progress indicator.
 */
export default function LazyLoader({
  message = "Loading experience...",
  subtitle = "Preparing assets and components, please hold on...",
  fullScreen = true,
  hamsterSize: _hamsterSize,
}) {
  const containerClasses = fullScreen
    ? "fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#f4f7fb]/95 backdrop-blur-md text-slate-800 p-6 selection:bg-orange-500 selection:text-white"
    : "w-full py-16 flex flex-col items-center justify-center bg-[#f4f7fb] text-slate-800 p-6";

  return (
    <div className={containerClasses} role="status" aria-label="Loading content">
      {/* Loader Content (no container box/outline) */}
      <div className="p-8 sm:p-10 flex flex-col items-center text-center max-w-sm w-full relative z-10 transition-all">
        
        {/* Square Grid Animation */}
        <div className="mb-2 flex items-center justify-center py-1">
          <SquareGridLoader />
        </div>

        {/* Title & message */}
        <div className="text-center space-y-1.5 mb-6">
          <h3 className="text-lg md:text-xl font-black tracking-tight text-slate-900">
            {message}
          </h3>
          {subtitle && (
            <p className="text-xs md:text-sm text-slate-500 font-medium leading-relaxed">
              {subtitle}
            </p>
          )}
        </div>

        {/* Claymorphic Inset Progress Trench */}
        <div className="w-48 sm:w-56 h-2 bg-[#edf2f7] rounded-full overflow-hidden clay-progress-trench relative">
          <div
            className="h-full bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 rounded-full clay-progress-bar animate-shimmer"
            style={{
              animation: "clayShimmer 2.2s cubic-bezier(0.4, 0, 0.2, 1) infinite",
              width: "45%",
            }}
          />
        </div>
      </div>

      <style>{`
        /* Claymorphism styles for Lazy Loader on light background */
        .clay-progress-trench {
          box-shadow: 
            inset 2px 2px 4px rgba(186, 198, 216, 0.6),
            inset -2px -2px 4px #ffffff;
        }

        .clay-progress-bar {
          box-shadow: 0 1px 4px rgba(245, 158, 11, 0.4);
        }

        @keyframes clayShimmer {
          0% {
            transform: translateX(-120%);
          }
          50% {
            transform: translateX(100%);
          }
          100% {
            transform: translateX(250%);
          }
        }
      `}</style>
    </div>
  );
}
