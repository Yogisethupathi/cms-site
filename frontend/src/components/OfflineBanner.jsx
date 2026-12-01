import React from "react";
import { WifiOff, RefreshCw, Maximize2 } from "lucide-react";

/**
 * Top persistent claymorphic banner displayed when user dismisses
 * the full offline page to continue reviewing or working in offline mode.
 */
export default function OfflineBanner({
  onOpenFullOffline,
  onRetry,
  isChecking = false,
  isSimulated = false,
}) {
  return (
    <div className="fixed top-3 inset-x-3 sm:inset-x-6 z-50 bg-white/95 backdrop-blur-md rounded-2xl px-4 py-2.5 text-xs sm:text-sm flex items-center justify-between shadow-[8px_8px_20px_rgba(186,198,216,0.5),-8px_-8px_20px_#ffffff,inset_1px_1px_2px_#ffffff,inset_-1px_-1px_2px_rgba(186,198,216,0.2)] border border-rose-100 text-slate-800 transition-all animate-fadeIn">
      <div className="flex items-center gap-2.5 overflow-hidden">
        <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-ping shrink-0" />
        <WifiOff className="w-4 h-4 text-rose-500 shrink-0" />
        <span className="font-bold text-slate-900 truncate">
          Connection error:
        </span>
        <span className="text-rose-600 font-medium truncate hidden xs:inline">
          Please check your internet connection
        </span>
        {isSimulated && (
          <span className="px-2 py-0.5 rounded-full bg-rose-100 text-rose-700 text-[10px] font-mono font-semibold shrink-0">
            Demo
          </span>
        )}
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <button
          onClick={onRetry}
          disabled={isChecking}
          className="px-3 py-1.5 rounded-xl bg-gradient-to-br from-indigo-500 to-indigo-600 active:scale-95 text-white font-bold text-xs flex items-center gap-1.5 shadow-[3px_3px_8px_rgba(79,70,229,0.3),inset_1px_1px_2px_rgba(255,255,255,0.4)] transition-all cursor-pointer disabled:opacity-60"
        >
          <RefreshCw className={`w-3 h-3 ${isChecking ? "animate-spin" : ""}`} />
          <span>{isChecking ? "Checking..." : "Retry"}</span>
        </button>

        <button
          onClick={onOpenFullOffline}
          className="px-2.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 active:scale-95 text-slate-700 font-semibold text-xs flex items-center gap-1 shadow-[inset_1px_1px_2px_rgba(186,198,216,0.3),inset_-1px_-1px_2px_#ffffff] transition-all cursor-pointer"
          title="Open full offline page"
        >
          <Maximize2 className="w-3 h-3" />
          <span className="hidden sm:inline">Details</span>
        </button>
      </div>
    </div>
  );
}
