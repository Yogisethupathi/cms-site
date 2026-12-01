import React, { useState, useEffect } from "react";
import {
  Globe, Copy, Check, ExternalLink,
  QrCode, X, ShieldCheck, Zap, Clock, Info
} from "lucide-react";

/**
 * PublishSuccessModal - Professional Subdomain Publishing Confirmation
 * 
 * Implements:
 * - Publication success status & version badge
 * - Generated public URL & dual local-development testing links
 * - Copy URL button with instant feedback
 * - Open Website action button
 * - Publication date and time timestamp
 * - Scannable QR code for mobile previews
 */
export default function PublishSuccessModal({
  isOpen,
  onClose,
  siteTitle = "My Website",
  publishUrl = "",
  subdomainUrl = "",
  directUrl = "",
  subdomain = "",
  publishedVersion = 1,
  publishedAt = null,
  onViewLive,
  onRepublish,
}) {
  const [copied, setCopied] = useState(false);
  const [copiedDirect, setCopiedDirect] = useState(false);
  const [showQr, setShowQr] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      setCopied(false);
      setCopiedDirect(false);
      setShowQr(false);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleCopy = (text, direct = false) => {
    if (!text) return;
    navigator.clipboard?.writeText(text);
    if (direct) {
      setCopiedDirect(true);
      setTimeout(() => setCopiedDirect(false), 2000);
    } else {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const displayUrl = publishUrl || directUrl || (typeof window !== "undefined" ? window.location.href : "");
  const formattedDate = publishedAt
    ? new Date(publishedAt).toLocaleString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })
    : new Date().toLocaleString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });

  const isLocal = typeof window !== "undefined" && (window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1");

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-slate-900/45 backdrop-blur-sm animate-in fade-in duration-200"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="clay-dropdown relative w-full max-w-lg overflow-hidden transform transition-all animate-in zoom-in-95 duration-200"
        style={{ background: "#f4f6fb", borderRadius: "2rem" }}
      >
        {/* Top Clay Accent Strip */}
        <div className="h-2.5 w-full bg-gradient-to-r from-teal-400 via-cyan-500 to-rose-400" />

        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          className="clay-btn absolute top-5 right-5 w-9 h-9 rounded-2xl flex items-center justify-center text-slate-500 hover:text-rose-500 cursor-pointer"
          aria-label="Close"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="p-6 sm:p-8">
          {/* Header & Status Indicator */}
          <div className="flex flex-col items-center text-center">
            <div className="flex flex-wrap items-center justify-center gap-2.5 mb-3">
              <span className="clay-pill inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-bold bg-teal-50/90 text-teal-700 border border-white">
                <span className="w-2 h-2 rounded-full bg-teal-500 animate-pulse" />
                Published &bull; Live v{publishedVersion}
              </span>
              <span className="clay-pill inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-mono text-slate-600 bg-white/90 border border-white">
                <Clock className="w-3 h-3 text-rose-400" />
                {formattedDate}
              </span>
            </div>

            <h2 className="text-2xl font-black text-slate-800 tracking-tight">
              Website Successfully Published
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-1.5 max-w-sm">
              <span className="font-bold text-rose-600">{siteTitle}</span> has been assigned a unique subdomain and published to the live edge router.
            </p>
          </div>

          {/* Verification & Infrastructure Badges */}
          <div className="mt-5 grid grid-cols-3 gap-2.5 clay-card-tinted p-3 rounded-2xl text-xs">
            <div className="flex items-center gap-2 text-slate-700 font-semibold">
              <span className="clay-bubble w-7 h-7 bg-teal-500 text-white flex items-center justify-center shrink-0">
                <ShieldCheck className="w-3.5 h-3.5" />
              </span>
              <span>TLS Secured</span>
            </div>
            <div className="flex items-center gap-2 text-slate-700 font-semibold">
              <span className="clay-bubble w-7 h-7 bg-amber-500 text-white flex items-center justify-center shrink-0">
                <Zap className="w-3.5 h-3.5" />
              </span>
              <span>Edge Router</span>
            </div>
            <div className="flex items-center gap-2 text-slate-700 font-semibold">
              <span className="clay-bubble w-7 h-7 bg-rose-500 text-white flex items-center justify-center shrink-0">
                <Globe className="w-3.5 h-3.5" />
              </span>
              <span>Public DNS</span>
            </div>
          </div>

          {/* Primary Public Web Address Card */}
          <div className="mt-5 p-4 sm:p-5 clay-card rounded-3xl">
            <div className="flex items-center justify-between text-xs font-bold text-slate-500 uppercase tracking-wider mb-2.5">
              <span>Assigned Public Address</span>
              <button
                type="button"
                onClick={() => setShowQr(!showQr)}
                className="clay-pill px-2.5 py-1 bg-teal-50/90 hover:bg-teal-100/80 text-teal-700 border border-white flex items-center gap-1 font-bold transition-colors cursor-pointer"
              >
                <QrCode className="w-3.5 h-3.5" />
                {showQr ? "Hide QR" : "Show QR"}
              </button>
            </div>

            <div className="clay-inset flex items-center gap-2.5 px-3.5 py-2.5 rounded-2xl">
              <Globe className="w-4 h-4 text-teal-600 shrink-0" />
              <input
                type="text"
                readOnly
                value={displayUrl}
                className="w-full text-xs sm:text-sm font-mono font-medium text-slate-800 bg-transparent focus:outline-none select-all"
              />
              <button
                type="button"
                onClick={() => handleCopy(displayUrl, false)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold shrink-0 cursor-pointer ${
                  copied ? "clay-btn-emerald text-white" : "clay-btn text-slate-700"
                }`}
                title="Copy URL"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    <span>Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 text-teal-600" />
                    <span>Copy</span>
                  </>
                )}
              </button>
            </div>

            {/* Development-Friendly Testing Links */}
            {isLocal && (
              <div className="mt-3.5 pt-3 border-t border-slate-200/70 space-y-2 text-xs">
                <div className="flex items-center justify-between text-[11px] text-slate-500 font-semibold">
                  <span className="flex items-center gap-1">
                    <Info className="w-3.5 h-3.5 text-teal-500" /> Local Test Endpoints:
                  </span>
                  <span className="font-mono text-teal-600">Dev Mode Active</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {subdomainUrl && (
                    <div className="clay-card-tinted p-2.5 rounded-xl flex items-center justify-between text-[11px]">
                      <span className="font-mono text-slate-700 truncate mr-2" title={subdomainUrl}>
                        {subdomain}.localhost
                      </span>
                      <a
                        href={subdomainUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="text-teal-600 hover:text-teal-700 font-bold flex items-center gap-0.5 shrink-0"
                      >
                        <span>Test</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  )}

                  {directUrl && (
                    <div className="clay-card-tinted p-2.5 rounded-xl flex items-center justify-between text-[11px]">
                      <span className="font-mono text-slate-700 truncate mr-2" title={directUrl}>
                        /?site={subdomain}
                      </span>
                      <a
                        href={directUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="text-rose-600 hover:text-rose-700 font-bold flex items-center gap-0.5 shrink-0"
                      >
                        <span>Direct</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Scannable Live QR code display */}
            {showQr && (
              <div className="mt-3.5 p-4 clay-card-tinted rounded-2xl flex flex-col items-center justify-center animate-in fade-in duration-150">
                <div className="clay-card w-40 h-40 p-2.5 rounded-2xl flex items-center justify-center">
                  <img
                    src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(displayUrl)}`}
                    alt="Live QR Code"
                    className="w-full h-full object-contain"
                    onError={(e) => {
                      // Fallback SVG if image api fails
                      e.currentTarget.style.display = "none";
                      const fallback = e.currentTarget.parentElement?.querySelector(".qr-svg-fallback");
                      if (fallback) fallback.style.display = "block";
                    }}
                  />
                  <svg viewBox="0 0 100 100" className="qr-svg-fallback w-full h-full fill-slate-900 hidden">
                    <rect x="0" y="0" width="30" height="30" fill="black" />
                    <rect x="5" y="5" width="20" height="20" fill="white" />
                    <rect x="10" y="10" width="10" height="10" fill="black" />
                    <rect x="70" y="0" width="30" height="30" fill="black" />
                    <rect x="75" y="5" width="20" height="20" fill="white" />
                    <rect x="80" y="10" width="10" height="10" fill="black" />
                    <rect x="0" y="70" width="30" height="30" fill="black" />
                    <rect x="5" y="75" width="20" height="20" fill="white" />
                    <rect x="10" y="80" width="10" height="10" fill="black" />
                    <rect x="40" y="20" width="10" height="10" fill="black" />
                    <rect x="50" y="35" width="15" height="15" fill="black" />
                    <rect x="35" y="50" width="10" height="10" fill="black" />
                    <rect x="45" y="65" width="20" height="10" fill="black" />
                    <rect x="75" y="75" width="15" height="15" fill="black" />
                  </svg>
                </div>
                <p className="text-[11px] text-slate-500 mt-2 font-medium">Scan with camera to test on mobile</p>
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="mt-6 flex flex-col sm:flex-row items-center gap-3">
            {onRepublish ? (
              <button
                type="button"
                onClick={onRepublish}
                className="clay-btn w-full sm:w-1/3 px-3 py-3 rounded-2xl text-xs sm:text-sm font-bold text-slate-700 whitespace-nowrap cursor-pointer"
              >
                Republish / Edit
              </button>
            ) : null}
            <button
              type="button"
              onClick={onClose}
              className={`clay-btn w-full ${onRepublish ? "sm:w-1/3" : "sm:w-1/2"} px-4 py-3 rounded-2xl text-xs sm:text-sm font-bold text-slate-700 whitespace-nowrap cursor-pointer`}
            >
              Back to Editor
            </button>
            <a
              href={displayUrl || "#"}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => {
                if (onViewLive) {
                  e.preventDefault();
                  onViewLive();
                }
              }}
              className={`clay-btn-cyan w-full ${onRepublish ? "sm:w-1/3" : "sm:w-1/2"} px-4 py-3 rounded-2xl text-xs sm:text-sm font-bold text-white flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer`}
            >
              <span>Open Website</span>
              <ExternalLink className="w-4 h-4 shrink-0" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
