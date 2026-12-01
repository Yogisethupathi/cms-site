import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Link2, X, Check } from "lucide-react";
import { PLATFORMS, getPlatform, buildSocialUrl } from "./socialShared.js";

export default function SocialEditModal({ initial, isNew, onSave, onCancel }) {
  const [platform, setPlatform] = useState(initial.platform);
  const [url, setUrl] = useState(initial.url || "");
  const [label, setLabel] = useState(initial.label || getPlatform(initial.platform).name);
  const [error, setError] = useState("");

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onCancel();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onCancel]);

  const current = getPlatform(platform);

  const pick = (id) => {
    if (!label.trim() || label === current.name) setLabel(getPlatform(id).name);
    setPlatform(id);
    setError("");
  };

  const save = () => {
    const finalUrl = buildSocialUrl(platform, url);
    if (!finalUrl) {
      setError(platform === "whatsapp" ? "Please enter a phone number." : "Please enter a URL.");
      return;
    }
    onSave({ platform, url: finalUrl, label: label.trim() });
  };

  const inputCls =
    "w-full px-4 py-3 rounded-2xl border border-slate-200 text-sm text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

  return createPortal(
    <div
      data-modal="true"
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/40"
      onClick={onCancel}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg bg-white rounded-3xl shadow-2xl p-6 max-h-[92vh] overflow-y-auto"
      >
        <div className="flex items-start gap-3 mb-5">
          <div className="w-11 h-11 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
            <Link2 className="w-5 h-5" />
          </div>
          <div className="flex-1">
            <h3 className="text-lg font-bold text-slate-900">
              {isNew ? "Add Social Link" : "Edit Social Embed"}
            </h3>
            <p className="text-sm text-slate-500">
              Add interactive Facebook, Instagram, WhatsApp or YouTube links
            </p>
          </div>
          <button type="button" onClick={onCancel} className="text-slate-400 hover:text-slate-700">
            <X className="w-5 h-5" />
          </button>
        </div>

        <label className="block text-sm font-bold text-slate-800 mb-2">Select Platform</label>
        <div className="grid grid-cols-3 gap-2.5 mb-5">
          {PLATFORMS.map((p) => {
            const active = platform === p.id;
            const cls = active
              ? "border-blue-500 bg-blue-50 ring-1 ring-blue-500 font-bold text-blue-900"
              : "border-slate-200 bg-white text-slate-500 hover:bg-slate-50";
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => pick(p.id)}
                className={"flex flex-col items-center gap-1.5 py-3.5 rounded-2xl border text-sm " + cls}
              >
                <p.Icon className="w-5 h-5" style={{ color: p.color }} />
                <span>{p.name}</span>
              </button>
            );
          })}
        </div>

        <label className="block text-sm font-bold text-slate-800 mb-1.5">
          {platform === "whatsapp" ? "WhatsApp Number" : "Profile / Channel URL"}{" "}
          <span className="text-rose-500">*</span>
        </label>
        <input
          autoFocus
          value={url}
          onChange={(e) => { setUrl(e.target.value); setError(""); }}
          onKeyDown={(e) => e.key === "Enter" && save()}
          placeholder={current.placeholder}
          className={inputCls}
        />
        {error && <p className="text-xs text-rose-600 font-medium mt-1.5">{error}</p>}

        <label className="block text-sm font-bold text-slate-800 mt-4 mb-1.5">
          Display Label (Optional)
        </label>
        <input
          value={label}
          onChange={(e) => setLabel(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && save()}
          placeholder={current.name}
          className={inputCls}
        />

        <div className="flex items-center justify-end gap-3 mt-6 pt-5 border-t border-slate-100">
          <button type="button" onClick={onCancel} className="px-4 py-2.5 text-sm font-semibold text-slate-600">
            Cancel
          </button>
          <button
            type="button"
            onClick={save}
            className="px-6 py-3 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold flex items-center gap-2"
          >
            <Check className="w-4 h-4" />
            Save Changes
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}