/**
 * BusinessBrandingForm.jsx
 * A clean, modern Business Information & Branding Setup form.
 *
 * Props:
 *  - siteId   {string}   Required. MongoDB _id of the site to manage branding for.
 *  - onSaved  {Function} Optional. Called with the saved branding object after success.
 *  - compact  {boolean}  Optional. When true renders a smaller card-style form.
 */
import React, { useState, useEffect, useRef, useCallback } from "react";
import {
  Building2,
  Upload,
  Image as ImageIcon,
  X,
  Check,
  Loader2,
  AlertCircle,
  Trash2,
  RefreshCw,
  Crop,
} from "lucide-react";
import { FormFieldError, getInputValidationClass } from "@shared/components/FormFieldError.jsx";
import LogoCropModal from "./LogoCropModal.jsx";
import {
  fetchBranding,
  updateBranding,
  uploadLogo,
  deleteLogo,
} from "../utils/brandingApi.js";
import { uploadImageFile } from "@shared/utils/ecommerceApi.js";

// ─── Helpers ──────────────────────────────────────────────────────────────────

function dataUrlToFile(dataUrl, filename = "logo.png") {
  const [header, base64] = dataUrl.split(",");
  const mimeMatch = /data:([^;]+);/.exec(header || "");
  const mime = mimeMatch ? mimeMatch[1] : "image/png";
  const bin = atob(base64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new File([bytes], filename, { type: mime });
}

const ACCEPTED_TYPES = ["image/png", "image/jpeg", "image/jpg", "image/svg+xml", "image/webp"];
const ACCEPTED_EXTENSIONS = ".png,.jpg,.jpeg,.svg,.webp";
const MAX_SIZE_MB = 5;
const MAX_SIZE_BYTES = MAX_SIZE_MB * 1024 * 1024;

function validateBusinessName(name) {
  if (!name || !name.trim()) return "Business name is required";
  if (name.trim().length < 2) return "Business name must be at least 2 characters";
  if (name.trim().length > 120) return "Business name must be under 120 characters";
  return "";
}

function validateLogoFile(file) {
  if (!file) return "";
  if (!ACCEPTED_TYPES.includes(file.type))
    return "Only PNG, JPG, JPEG, SVG, or WebP files are allowed";
  if (file.size > MAX_SIZE_BYTES)
    return `Logo file must be under ${MAX_SIZE_MB} MB`;
  return "";
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function StatusBadge({ type, children }) {
  const styles = {
    success: "bg-emerald-50 text-emerald-700 border-emerald-200",
    error: "bg-rose-50 text-rose-700 border-rose-200",
    info: "bg-blue-50 text-blue-700 border-blue-200",
  };
  return (
    <div
      className={`flex items-center gap-2 px-4 py-3 rounded-xl border text-xs font-semibold ${styles[type] || styles.info}`}
    >
      {type === "success" && <Check className="w-4 h-4 shrink-0" />}
      {type === "error" && <AlertCircle className="w-4 h-4 shrink-0" />}
      <span>{children}</span>
    </div>
  );
}

function LogoDropZone({
  previewSrc,
  isDragging,
  isUploading,
  uploadPct,
  fileError,
  onFilePick,
  onDragOver,
  onDragLeave,
  onDrop,
  onRemove,
  onOpenCrop,
  inputRef,
}) {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <label className="block text-sm font-bold text-slate-700">
          Business Logo
          <span className="ml-1.5 text-[11px] font-normal text-slate-400">
            PNG, JPG, JPEG, SVG, WebP — max {MAX_SIZE_MB} MB
          </span>
        </label>
        <button
          type="button"
          disabled={isUploading}
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            inputRef.current?.click();
          }}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 text-xs font-bold transition-all cursor-pointer shrink-0"
        >
          <Upload className="w-3.5 h-3.5" />
          <span>{previewSrc ? "Replace Logo" : "Upload Logo"}</span>
        </button>
      </div>

      {/* Hidden file input */}
      <input
        ref={inputRef}
        type="file"
        accept={ACCEPTED_EXTENSIONS}
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) onFilePick(f);
          e.target.value = "";
        }}
        aria-label="Upload business logo"
      />

      {/* Drop zone / preview */}
      <div
        role="button"
        tabIndex={0}
        aria-label="Upload business logo"
        onDragOver={onDragOver}
        onDragLeave={onDragLeave}
        onDrop={onDrop}
        onClick={(e) => {
          e.stopPropagation();
          if (!isUploading) inputRef.current?.click();
        }}
        onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") inputRef.current?.click(); }}
        className={`
          relative flex flex-col items-center justify-center rounded-2xl border-2 border-dashed
          transition-all cursor-pointer select-none min-h-[160px]
          ${isDragging
            ? "border-blue-500 bg-blue-50 scale-[1.01]"
            : fileError
            ? "border-rose-400 bg-rose-50/40"
            : previewSrc
            ? "border-slate-200 bg-slate-50 hover:border-blue-400 hover:bg-blue-50/30"
            : "border-slate-200 bg-slate-50 hover:border-blue-400 hover:bg-blue-50/30"
          }
        `}
      >
        {isUploading ? (
          <div className="flex flex-col items-center gap-3 p-6">
            <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
            <div className="w-full max-w-[180px]">
              <div className="h-1.5 bg-slate-200 rounded-full overflow-hidden">
                <div
                  className="h-full bg-blue-500 rounded-full transition-all"
                  style={{ width: `${uploadPct}%` }}
                />
              </div>
              <p className="text-xs text-slate-500 text-center mt-1.5">{uploadPct}% uploaded</p>
            </div>
          </div>
        ) : previewSrc ? (
          <div className="relative p-4 flex flex-col items-center">
            <img
              src={previewSrc}
              alt="Business logo preview"
              className="max-h-28 max-w-full object-contain rounded-lg"
            />
            <div className="mt-3 text-center">
              <span className="text-xs text-slate-500 font-medium">
                Click to replace logo
              </span>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-2 p-8 text-center">
            <div className="w-14 h-14 rounded-2xl bg-blue-50 border border-blue-100 flex items-center justify-center">
              <ImageIcon className="w-7 h-7 text-blue-500" />
            </div>
            <div>
              <p className="text-sm font-bold text-slate-700 mt-1">
                Drop your logo here
              </p>
              <p className="text-xs text-slate-400 mt-0.5">
                or{" "}
                <span className="text-blue-600 underline underline-offset-2 font-semibold">
                  click to browse
                </span>
              </p>
            </div>
          </div>
        )}

        {/* Drag overlay glow */}
        {isDragging && (
          <div className="absolute inset-0 rounded-2xl pointer-events-none ring-2 ring-blue-500 ring-offset-1" />
        )}
      </div>

      {/* Error */}
      <FormFieldError error={fileError} />

      {/* Action bar when a logo is present */}
      {previewSrc && !isUploading && (
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={(e) => { e.stopPropagation(); onOpenCrop?.(); }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 text-xs font-bold transition-colors cursor-pointer"
          >
            <Crop className="w-3.5 h-3.5" />
            Crop &amp; Zoom
          </button>

          <button
            type="button"
            onClick={(e) => { e.stopPropagation(); onRemove(); }}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-600 hover:text-rose-700 transition-colors cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Remove logo
          </button>
        </div>
      )}
    </div>
  );
}

// ─── Main Form ────────────────────────────────────────────────────────────────

export default function BusinessBrandingForm({
  siteId,
  onSaved,
  onClose,
  onSkip,
  compact = false,
}) {
  /* ── State ── */
  const [loading, setLoading] = useState(true);       // initial fetch
  const [saving, setSaving] = useState(false);         // form submit
  const [uploadPct, setUploadPct] = useState(0);

  const [businessName, setBusinessName] = useState("");
  const [nameTouched, setNameTouched] = useState(false);

  // Logo state
  const [savedLogoUrl, setSavedLogoUrl] = useState(null);  // from server
  const [localFile, setLocalFile] = useState(null);         // newly picked file (not yet saved)
  const [localPreview, setLocalPreview] = useState(null);   // object URL for local preview
  const [isDragging, setIsDragging] = useState(false);
  const [fileError, setFileError] = useState("");
  const [removeLogo, setRemoveLogo] = useState(false);       // user wants to remove
  const [cropModalSrc, setCropModalSrc] = useState(null);    // image src open in LogoCropModal

  // Toast/status
  const [status, setStatus] = useState(null); // { type: "success"|"error", message: string }

  const fileInputRef = useRef(null);
  const nameInputRef = useRef(null);

  /* ── Load existing branding on mount ── */
  useEffect(() => {
    if (!siteId) {
      try {
        const raw = localStorage.getItem("sites_clone_pending_branding");
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed?.businessName) setBusinessName(parsed.businessName);
          if (parsed?.logoUrl) setSavedLogoUrl(parsed.logoUrl);
        }
      } catch {}
      setLoading(false);
      return;
    }
    setLoading(true);
    fetchBranding(siteId)
      .then((b) => {
        setBusinessName(b.businessName || "");
        setSavedLogoUrl(b.logoUrl || null);
      })
      .catch((err) => {
        setStatus({ type: "error", message: err.message || "Failed to load branding info" });
      })
      .finally(() => setLoading(false));
  }, [siteId]);

  /* ── Revoke preview URL on cleanup ── */
  useEffect(() => {
    return () => {
      if (localPreview && localPreview.startsWith("blob:")) URL.revokeObjectURL(localPreview);
    };
  }, [localPreview]);

  /* ── Computed ── */
  const nameError = nameTouched ? validateBusinessName(businessName) : "";
  const previewSrc = removeLogo ? null : (localPreview || savedLogoUrl);

  /* ── File pick handler ── */
  const handleFilePick = useCallback((file) => {
    const err = validateLogoFile(file);
    setFileError(err);
    if (err) return;
    if (localPreview && localPreview.startsWith("blob:")) URL.revokeObjectURL(localPreview);
    const objUrl = URL.createObjectURL(file);
    setLocalFile(file);
    setLocalPreview(objUrl);
    setRemoveLogo(false);
    setStatus(null);
    // Open interactive Crop & Zoom modal (matching SiteLogoUploadModal workflow)
    setCropModalSrc(objUrl);
  }, [localPreview]);

  /* ── Drag & Drop ── */
  const handleDragOver = (e) => { e.preventDefault(); setIsDragging(true); };
  const handleDragLeave = () => setIsDragging(false);
  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) handleFilePick(file);
  };

  /* ── Remove logo ── */
  const handleRemoveLogo = () => {
    if (localPreview) URL.revokeObjectURL(localPreview);
    setLocalFile(null);
    setLocalPreview(null);
    setFileError("");
    setRemoveLogo(true);   // mark for server-side removal on save
    setStatus(null);
  };

  /* ── Submit ── */
  const handleSubmit = async (e) => {
    e.preventDefault();
    setNameTouched(true);
    const nameErr = validateBusinessName(businessName);
    if (nameErr) { nameInputRef.current?.focus(); return; }

    setSaving(true);
    setStatus(null);
    setUploadPct(0);

    try {
      let branding;

      if (!siteId) {
        let finalLogoUrl = removeLogo ? null : savedLogoUrl;
        if (localFile) {
          setUploadPct(40);
          finalLogoUrl = await uploadImageFile(localFile, "logo");
          setUploadPct(100);
          setSavedLogoUrl(finalLogoUrl || null);
          if (localPreview) URL.revokeObjectURL(localPreview);
          setLocalFile(null);
          setLocalPreview(null);
        } else if (removeLogo) {
          setSavedLogoUrl(null);
          setRemoveLogo(false);
        }
        branding = {
          businessName: businessName.trim(),
          logoUrl: finalLogoUrl || null,
          brandingConfigured: true,
        };
        try {
          localStorage.setItem("sites_clone_pending_branding", JSON.stringify(branding));
        } catch {}
      } else if (localFile) {
        // Upload logo + name in one multipart request
        const res = await uploadLogo(siteId, localFile, businessName.trim(), setUploadPct);
        branding = res.branding;
        setSavedLogoUrl(branding.logoUrl || null);
        // Clean up local state
        if (localPreview) URL.revokeObjectURL(localPreview);
        setLocalFile(null);
        setLocalPreview(null);
      } else if (removeLogo) {
        // Remove logo from server, then update name
        await deleteLogo(siteId);
        branding = await updateBranding(siteId, {
          businessName: businessName.trim(),
          logoUrl: null,
        });
        setSavedLogoUrl(null);
        setRemoveLogo(false);
      } else {
        // Just update the name (or existing logo URL stays)
        branding = await updateBranding(siteId, { businessName: businessName.trim() });
        setSavedLogoUrl(branding.logoUrl || null);
      }

      setStatus({ type: "success", message: "Business branding saved successfully!" });
      if (onSaved) onSaved(branding);
    } catch (err) {
      setStatus({ type: "error", message: err.message || "Failed to save branding" });
    } finally {
      setSaving(false);
      setUploadPct(0);
    }
  };

  /* ── Loading skeleton ── */
  if (loading) {
    return (
      <div className={`${compact ? "p-5" : "p-6 sm:p-8"} rounded-3xl border border-slate-200 bg-white shadow-sm animate-pulse`}>
        <div className="h-6 bg-slate-100 rounded-lg w-48 mb-6" />
        <div className="h-11 bg-slate-100 rounded-xl mb-5" />
        <div className="h-40 bg-slate-100 rounded-2xl mb-5" />
        <div className="h-11 bg-slate-100 rounded-xl w-40" />
      </div>
    );
  }

  /* ── Form ── */
  return (
    <div
      className={`bg-white rounded-3xl border border-slate-200/80 shadow-sm ${
        compact ? "p-5" : "p-6 sm:p-8"
      }`}
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-3 mb-6">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-blue-50 border border-blue-100 flex items-center justify-center shrink-0">
            <Building2 className="w-5 h-5 text-blue-600" />
          </div>
          <div>
            <h2 className={`${compact ? "text-lg" : "text-xl sm:text-2xl"} font-extrabold text-slate-900 tracking-tight`}>
              Business Information
            </h2>
            <p className="text-xs text-slate-500 mt-0.5 font-medium">
              Your business name and logo appear across your published website.
            </p>
          </div>
        </div>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="w-8 h-8 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-400 hover:text-slate-700 transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Status banner */}
      {status && (
        <div className="mb-5">
          <StatusBadge type={status.type}>{status.message}</StatusBadge>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-6">

        {/* ── Business Name ── */}
        <div className="space-y-1.5">
          <label
            htmlFor="business-name"
            className="block text-sm font-bold text-slate-700"
          >
            Business Name <span className="text-rose-500">*</span>
          </label>
          <div className="relative">
            <Building2 className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="business-name"
              ref={nameInputRef}
              type="text"
              value={businessName}
              onChange={(e) => { setBusinessName(e.target.value); setStatus(null); }}
              onBlur={() => setNameTouched(true)}
              placeholder="e.g. Punjab Grill, Bayleaf Café…"
              maxLength={120}
              autoComplete="organization"
              className={getInputValidationClass(
                nameError,
                nameTouched && !nameError,
                "w-full pl-10 pr-4 py-3 text-sm bg-slate-50 border border-slate-200 rounded-xl outline-none focus:bg-white focus:border-blue-400 focus:ring-2 focus:ring-blue-500/15 text-slate-800 placeholder:text-slate-400 transition-all"
              )}
            />
            {/* Character counter */}
            <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[10px] text-slate-300 font-mono pointer-events-none">
              {businessName.length}/120
            </span>
          </div>
          <FormFieldError error={nameError} />
          <p className="text-[11px] text-slate-400 font-medium leading-relaxed">
            This name will appear in the header, footer, and other branded areas of your site.
          </p>
        </div>

        {/* ── Logo Upload ── */}
        <LogoDropZone
          previewSrc={previewSrc}
          isDragging={isDragging}
          isUploading={saving && Boolean(localFile)}
          uploadPct={uploadPct}
          fileError={fileError}
          onFilePick={handleFilePick}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onRemove={handleRemoveLogo}
          onOpenCrop={() => previewSrc && setCropModalSrc(previewSrc)}
          inputRef={fileInputRef}
        />

        {/* ── Actions ── */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex items-center gap-3">
            <button
              type="submit"
              disabled={saving || !!nameError}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-blue-600 hover:bg-blue-700 disabled:opacity-60 disabled:cursor-not-allowed text-white font-bold text-sm shadow-md shadow-blue-500/20 transition-all active:scale-95 cursor-pointer"
            >
              {saving ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Saving…</span>
                </>
              ) : (
                <>
                  <Upload className="w-4 h-4" />
                  <span>Save Branding</span>
                </>
              )}
            </button>

            {/* Reset local changes (only if something is pending) */}
            {(localFile || removeLogo) && !saving && (
              <button
                type="button"
                onClick={() => {
                  if (localPreview) URL.revokeObjectURL(localPreview);
                  setLocalFile(null);
                  setLocalPreview(null);
                  setRemoveLogo(false);
                  setFileError("");
                  setStatus(null);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-3 rounded-2xl border border-slate-200 hover:bg-slate-50 text-slate-600 font-semibold text-sm transition-all cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Reset
              </button>
            )}
          </div>

          {onSkip && !saving && (
            <button
              type="button"
              onClick={onSkip}
              className="px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors cursor-pointer"
            >
              Skip for now
            </button>
          )}
        </div>
      </form>

      {/* Interactive Crop & Zoom Modal */}
      {cropModalSrc && (
        <LogoCropModal
          src={cropModalSrc}
          onClose={() => setCropModalSrc(null)}
          onApply={(croppedDataUrl) => {
            if (localPreview && localPreview.startsWith("blob:")) {
              URL.revokeObjectURL(localPreview);
            }
            const croppedFile = dataUrlToFile(croppedDataUrl, "business-logo.png");
            setLocalFile(croppedFile);
            setLocalPreview(croppedDataUrl);
            setRemoveLogo(false);
            setFileError("");
            setStatus(null);
            setCropModalSrc(null);
          }}
        />
      )}
    </div>
  );
}
