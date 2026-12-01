import React from "react";
import { AlertTriangle, Inbox, RefreshCw } from "lucide-react";

/**
 * Claymorphic Error Element for Admin Panel views
 */
export function AdminErrorElement({
  title = "Unable to load data from server",
  message = "We encountered a problem connecting to the backend database. Please try again.",
  onRetry,
  retryLabel = "Retry",
  compact = false,
}) {
  return (
    <div
      role="alert"
      className={`clay-card border border-rose-200/80 bg-rose-50/70 ${
        compact ? "p-3.5 rounded-2xl" : "p-6 rounded-3xl"
      }`}
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="clay-bubble w-9 h-9 bg-rose-500 text-white flex items-center justify-center shrink-0">
            <AlertTriangle className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-xs sm:text-sm font-bold text-rose-900">{title}</h4>
            <p className="text-[11px] sm:text-xs text-rose-700 mt-0.5">{message}</p>
          </div>
        </div>

        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="clay-btn inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-rose-800 hover:text-rose-950 shrink-0 cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>{retryLabel}</span>
          </button>
        )}
      </div>
    </div>
  );
}

/**
 * Claymorphic No Data / Empty State Element for Admin Panel views
 */
export function AdminNoDataElement({
  icon: Icon = Inbox,
  title = "No Data Found",
  message = "There are no records to display right now.",
  actionLabel,
  onAction,
  compact = false,
}) {
  return (
    <div
      className={`clay-inset rounded-2xl text-center flex flex-col items-center justify-center ${
        compact ? "py-7 px-4" : "py-12 px-6"
      }`}
    >
      <div className="clay-bubble w-11 h-11 bg-white text-slate-500 flex items-center justify-center mb-3">
        <Icon className="w-5 h-5" />
      </div>
      <h4 className="text-sm font-bold text-[#0f172a]">{title}</h4>
      <p className="text-xs text-[#64748b] mt-1 max-w-sm leading-relaxed">{message}</p>
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="mt-4 clay-btn-primary px-4 py-2 text-xs font-semibold cursor-pointer"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}
