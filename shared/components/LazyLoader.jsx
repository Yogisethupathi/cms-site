import React from "react";
import HamsterWheelLoader from "./HamsterLoader.jsx";

/**
 * LazyLoader with animated Hamster Wheel running animation,
 * clean claymorphic surface, and animated progress indicator.
 */
export default function LazyLoader({
  message = "Loading experience...",
  subtitle = "Preparing assets and components, please hold on...",
  fullScreen = true,
  hamsterSize = "12px",
}) {
  const containerClasses = fullScreen
    ? "fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#f4f7fb]/95 backdrop-blur-md text-slate-800 p-6 selection:bg-orange-500 selection:text-white"
    : "w-full py-16 flex flex-col items-center justify-center bg-[#f4f7fb] text-slate-800 p-6";

  return (
    <div className={containerClasses} role="status" aria-label="Loading content">
      {/* Ambient background soft pastel glow */}
      <div className="absolute w-72 h-72 rounded-full bg-amber-200/40 blur-3xl pointer-events-none -z-10 animate-pulse" />
      <div className="absolute w-60 h-60 rounded-full bg-orange-200/30 blur-3xl pointer-events-none -z-10 translate-x-20 translate-y-10" />

      {/* Main Claymorphic Box */}
      <div className="clay-loader-card bg-white rounded-[32px] p-8 sm:p-10 flex flex-col items-center text-center max-w-sm w-full relative z-10 transition-all">
        
        {/* Hamster Wheel Animation */}
        <div className="mb-6 flex items-center justify-center py-1">
          <HamsterWheelLoader size={hamsterSize} />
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
        .clay-loader-card {
          box-shadow: 
            14px 14px 32px rgba(186, 198, 216, 0.5),
            -14px -14px 32px #ffffff,
            inset 3px 3px 6px #ffffff,
            inset -3px -3px 6px rgba(190, 203, 222, 0.2);
          border: 1px solid rgba(255, 255, 255, 0.9);
        }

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
