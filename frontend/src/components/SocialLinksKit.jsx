import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Facebook, Instagram, Twitter, Youtube, Linkedin, Mail, X as CloseIcon, ExternalLink } from "lucide-react";

/**
 * Shared social icon used by every template header/footer.
 *  - Live / preview: clicking opens the social page in a new tab.
 *  - Editor: clicking opens a small popup to paste the page URL (Save, or "Open page" to visit it).
 * URLs are stored per site in headerData.socialUrls[platform].
 */
export const SOCIAL_PLATFORMS = {
  facebook: { label: "Facebook", Icon: Facebook, home: "https://www.facebook.com/", ph: "https://facebook.com/yourpage" },
  instagram: { label: "Instagram", Icon: Instagram, home: "https://www.instagram.com/", ph: "https://instagram.com/yourhandle" },
  twitter: { label: "X (Twitter)", Icon: Twitter, home: "https://x.com/", ph: "https://x.com/yourhandle" },
  youtube: { label: "YouTube", Icon: Youtube, home: "https://www.youtube.com/", ph: "https://youtube.com/@yourchannel" },
  linkedin: { label: "LinkedIn", Icon: Linkedin, home: "https://www.linkedin.com/", ph: "https://linkedin.com/company/yourbrand" },
  email: { label: "Email", Icon: Mail, home: "", ph: "hello@yourbrand.com" },
};

export const fixSocialUrl = (platform, u) => {
  const t = String(u || "").trim();
  if (!t) return "";
  if (/^(https?:|mailto:|tel:)/i.test(t)) return t;
  if (platform === "email" || /^[^\s/@]+@[^\s/@]+\.[^\s/@]+$/.test(t)) return `mailto:${t}`;
  return `https://${t}`;
};

function SocialModal({ platform, value, onSave, onClose }) {
  const meta = SOCIAL_PLATFORMS[platform];
  const [url, setUrl] = useState(value || "");
  useEffect(() => {
    const k = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [onClose]);
  const href = fixSocialUrl(platform, url);
  return createPortal(
    <div className="fixed inset-0 z-[99999] flex items-center justify-center p-4" style={{ background: "rgba(15,23,42,.55)" }} onMouseDown={onClose}>
      <div className="w-full max-w-[420px] bg-white rounded-2xl p-6 shadow-2xl text-slate-800" style={{ fontFamily: "Inter, system-ui, sans-serif" }} onMouseDown={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-full bg-slate-100 flex items-center justify-center"><meta.Icon size={18} /></span>
            <h3 className="text-[16px] font-bold">{meta.label} link</h3>
          </div>
          <button type="button" aria-label="Close" onClick={onClose} className="w-8 h-8 rounded-full hover:bg-slate-100 flex items-center justify-center"><CloseIcon size={16} /></button>
        </div>
        <p className="text-[13px] text-slate-500 mb-3">Paste the {meta.label} page this icon should open when visitors click it.</p>
        <input autoFocus value={url} onChange={(e) => setUrl(e.target.value)} placeholder={meta.ph}
          onKeyDown={(e) => { if (e.key === "Enter") { onSave(url.trim()); onClose(); } }}
          className="w-full px-4 py-3 rounded-xl border border-slate-300 text-[14px] outline-none focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10" />
        <div className="mt-5 flex items-center justify-between gap-3">
          <button type="button" disabled={!href} onClick={() => window.open(href, "_blank", "noopener,noreferrer")}
            className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-slate-700 disabled:opacity-40 hover:underline"><ExternalLink size={14} /> Open page</button>
          <div className="flex gap-2">
            <button type="button" onClick={onClose} className="px-4 py-2 rounded-lg text-[13px] font-semibold text-slate-600 hover:bg-slate-100">Cancel</button>
            <button type="button" onClick={() => { onSave(url.trim()); onClose(); }} className="px-5 py-2 rounded-lg text-[13px] font-semibold text-white bg-slate-900 hover:bg-slate-800">Save</button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}

/**
 * <SocialIcon platform="instagram" headerData onUpdateHeader previewMode size={16}
 *             fallback="https://…" className="…" style={{…}}>optional label</SocialIcon>
 * `fallback` lets a template keep a URL it already stored under its own key.
 */
export function SocialIcon({ platform, headerData = {}, onUpdateHeader, previewMode, size = 16, fallback, className = "", style, color, children }) {
  const meta = SOCIAL_PLATFORMS[platform];
  const [open, setOpen] = useState(false);
  if (!meta) return null;
  const stored = headerData.socialUrls?.[platform];
  const current = stored ?? fallback ?? meta.home;
  const href = fixSocialUrl(platform, current);
  const save = (v) => onUpdateHeader?.((prev) => ({ ...prev, socialUrls: { ...(prev.socialUrls || {}), [platform]: v } }));
  const { Icon } = meta;
  const handle = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (previewMode) { if (href) window.open(href, "_blank", "noopener,noreferrer"); }
    else setOpen(true);
  };
  if (previewMode && !href) return null;
  return (
    <>
      <a href={previewMode && href ? href : "#"} target="_blank" rel="noopener noreferrer" aria-label={meta.label}
        title={previewMode ? meta.label : `Click to set ${meta.label} link`} onClick={handle}
        className={`cursor-pointer ${className}`} style={style}>
        <Icon size={size} color={color} />{children}
      </a>
      {open && <SocialModal platform={platform} value={current} onSave={save} onClose={() => setOpen(false)} />}
    </>
  );
}

export default SocialIcon;