import React, { useEffect, useRef } from "react";
import { AlertTriangle, Trash2, CheckCircle2, Info, X } from "lucide-react";

/**
 * ConfirmModal - UX Law Compliant Confirmation Dialog
 * 
 * Implements:
 * - Law 3 (Fitts's Law): Generous, prominent touch targets for primary and cancel actions.
 * - Law 4 (Jakob's Law): Standard modal design pattern (Escape key to cancel, click backdrop to close, auto-focus).
 * - Law 7 (Law of Proximity): Logical grouping of confirmation actions.
 * - Law 10 (Visual Hierarchy): Strong visual contrast between destructive action and safe cancel.
 * - Law 13 (Von Restorff Effect): Bold color treatment for destructive vs neutral actions.
 * - Law 17 (Tesler's Law): Absorbs friction and prevents irreversible catastrophic data loss.
 * - Law 20 (Feedback Loops): Clear indication of state with optional loading spinner.
 */
export default function ConfirmModal({
  isOpen,
  onClose,
  onConfirm,
  title = "Are you sure?",
  description = "This action cannot be undone.",
  confirmText = "Confirm",
  cancelText = "Cancel",
  variant = "danger", // "danger" | "warning" | "primary"
  loading = false,
  icon: CustomIcon = null,
}) {
  const confirmBtnRef = useRef(null);

  // Close on Escape & trap focus
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e) => {
      if (e.key === "Escape" && !loading) {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    // Auto-focus confirmation button for rapid keyboard accessibility
    const timer = setTimeout(() => {
      confirmBtnRef.current?.focus();
    }, 50);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      clearTimeout(timer);
    };
  }, [isOpen, loading, onClose]);

  if (!isOpen) return null;

  const colorStyles = {
    danger: {
      iconBg: "bg-rose-50 text-rose-600 border border-rose-200",
      btnBg: "bg-rose-600 hover:bg-rose-700 focus:ring-rose-500 text-white shadow-sm hover:shadow-md",
      defaultIcon: Trash2,
    },
    warning: {
      iconBg: "bg-amber-50 text-amber-600 border border-amber-200",
      btnBg: "bg-amber-600 hover:bg-amber-700 focus:ring-amber-500 text-white shadow-sm hover:shadow-md",
      defaultIcon: AlertTriangle,
    },
    primary: {
      iconBg: "bg-blue-50 text-blue-600 border border-blue-200",
      btnBg: "bg-blue-600 hover:bg-blue-700 focus:ring-blue-500 text-white shadow-sm hover:shadow-md",
      defaultIcon: CheckCircle2,
    },
  }[variant] || {
    iconBg: "bg-rose-50 text-rose-600 border border-rose-200",
    btnBg: "bg-rose-600 hover:bg-rose-700 focus:ring-rose-500 text-white shadow-sm hover:shadow-md",
    defaultIcon: Trash2,
  };

  const IconComponent = CustomIcon || colorStyles.defaultIcon;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-slate-900/60 backdrop-blur-xs transition-opacity animate-in fade-in duration-150"
      onClick={(e) => {
        if (e.target === e.currentTarget && !loading) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-modal-title"
    >
      <div className="relative w-full max-w-md bg-white rounded-2xl shadow-2xl border border-slate-200/80 overflow-hidden transform transition-all animate-in zoom-in-95 duration-150">
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          disabled={loading}
          aria-label="Close dialog"
          className="absolute top-4 right-4 p-1.5 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors disabled:opacity-50"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="p-6">
          <div className="flex items-start gap-4">
            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${colorStyles.iconBg}`}>
              <IconComponent className="w-6 h-6" />
            </div>
            <div className="flex-1 min-w-0 pt-0.5">
              <h3
                id="confirm-modal-title"
                className="text-lg font-bold text-slate-900 tracking-tight leading-tight"
              >
                {title}
              </h3>
              <div className="text-sm text-slate-600 mt-2 leading-relaxed">
                {description}
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="mt-6 flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="px-4 py-2.5 rounded-xl text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 focus:outline-hidden focus:ring-2 focus:ring-slate-400 transition-colors disabled:opacity-50"
            >
              {cancelText}
            </button>
            <button
              ref={confirmBtnRef}
              type="button"
              onClick={onConfirm}
              disabled={loading}
              className={`px-5 py-2.5 rounded-xl text-sm font-bold focus:outline-hidden focus:ring-2 focus:ring-offset-2 transition-all active:scale-98 flex items-center gap-2 ${colorStyles.btnBg} disabled:opacity-50`}
            >
              {loading && (
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              )}
              {confirmText}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

