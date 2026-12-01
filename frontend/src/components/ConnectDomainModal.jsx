import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { X, Globe, ShieldCheck, CheckCircle2, Copy, AlertCircle } from "lucide-react";

export default function ConnectDomainModal({
  isOpen,
  onClose,
  currentDomain = "",
  onSaveDomain,
  siteName = "Site",
}) {
  const [domainInput, setDomainInput] = useState(currentDomain);
  const [copied, setCopied] = useState(false);

  // Lock body scroll and handle Escape key
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === "Escape") onClose?.();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSave = (e) => {
    e?.preventDefault();
    let cleaned = (domainInput || "").trim().toLowerCase();
    cleaned = cleaned.replace(/^https?:\/\//, "").replace(/\/+$/, "");
    onSaveDomain(cleaned);
    onClose();
  };

  const handleCopy = (text) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const handleDisconnect = () => {
    setDomainInput("");
    onSaveDomain("");
    onClose();
  };

  const modalContent = (
    <div
      onClick={onClose}
      className="fixed inset-0 bg-black/60 backdrop-blur-md flex flex-col items-center justify-start z-[999999] p-4 animate-in fade-in duration-150 select-none sm:select-auto overflow-y-auto overflow-x-hidden"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative bg-white/95 backdrop-blur-2xl rounded-2xl sm:rounded-3xl shadow-[0_25px_60px_-15px_rgba(0,0,0,0.35),0_0_0_1px_rgba(255,255,255,0.8)] w-full max-w-md overflow-hidden border border-white/70 animate-in zoom-in-95 duration-150 my-auto shrink-0 max-h-[88vh]"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50/50">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center border border-blue-100 shadow-2xs">
              <Globe className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">Connect Custom Domain</h3>
              <p className="text-[11px] text-slate-500">Route your own web domain to {siteName}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg hover:bg-slate-100 flex items-center justify-center text-slate-400 hover:text-slate-700 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSave} className="p-6 space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
              Domain Name
            </label>
            <div className="relative">
              <input
                type="text"
                value={domainInput}
                onChange={(e) => setDomainInput(e.target.value)}
                placeholder="e.g. www.auracarehealth.com"
                className="w-full pl-3 pr-20 py-2.5 text-xs sm:text-sm border border-slate-200 rounded-xl outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all font-medium text-slate-800"
              />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[11px] text-slate-400 font-mono">
                HTTPS
              </span>
            </div>
          </div>

          {/* SSL & Security Badge */}
          <div className="p-3 bg-emerald-50/70 border border-emerald-200/60 rounded-xl flex items-start gap-2.5">
            <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
            <div className="text-xs">
              <div className="font-semibold text-emerald-900">Free SSL Certificate Included</div>
              <div className="text-[11px] text-emerald-700">
                Automatic HTTPS encryption & 99.9% uptime global edge delivery.
              </div>
            </div>
          </div>

          {/* DNS Records Guide */}
          <div className="border border-slate-200 rounded-xl p-3 bg-slate-50/50 space-y-2">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Required DNS Settings (CNAME Record)
            </div>
            <div className="bg-white p-2.5 rounded-lg border border-slate-200 text-xs flex items-center justify-between font-mono">
              <div>
                <span className="text-slate-400">CNAME: </span>
                <span className="text-slate-800 font-semibold">cname.sites-app.io</span>
              </div>
              <button
                type="button"
                onClick={() => handleCopy("cname.sites-app.io")}
                className="text-[10px] text-blue-600 hover:text-blue-700 flex items-center gap-1 font-sans font-semibold ml-2 shrink-0"
              >
                {copied ? <CheckCircle2 className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
                <span>{copied ? "Copied" : "Copy"}</span>
              </button>
            </div>
          </div>

          {/* Actions */}
          <div className="pt-2 flex items-center justify-between gap-3">
            {currentDomain ? (
              <button
                type="button"
                onClick={handleDisconnect}
                className="text-xs text-red-600 hover:text-red-700 font-semibold px-2 py-1.5 rounded-lg hover:bg-red-50 transition-colors"
              >
                Disconnect Domain
              </button>
            ) : (
              <div />
            )}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-3.5 py-2 text-xs font-semibold text-slate-600 hover:text-slate-800 rounded-xl border border-slate-200 hover:bg-slate-50 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-xs active:scale-95 transition-all"
              >
                Save & Connect
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );

  return typeof document !== "undefined" ? createPortal(modalContent, document.body) : modalContent;
}
