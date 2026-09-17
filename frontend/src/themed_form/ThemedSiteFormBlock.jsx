import { useState, useEffect, useRef } from "react";
import {
  CheckCircle2, Send, Star, AlertCircle, Plus, Trash2,
  Sliders, Settings, Download, RotateCcw, List, Check,
  ChevronDown, X, Eye, FileText, Sparkles, User, Mail, Phone,
  MessageSquare, Palette, ChevronUp, Copy, Move, Layers
} from "lucide-react";
import { FORM_PRESETS } from "../components/SiteFormBlock.jsx";
import { FORM_BOX_THEMES, resolveFormTheme } from "./formThemes.js";

export { FORM_PRESETS };

export default function ThemedSiteFormBlock({
  block,
  onUpdate,
  previewMode = false,
  siteId = null,
  themeTextColor = "#000000",
  siteBgColor = "",
  activeFestivalTheme = null,
  heroData = null,
  onMoveUp = null,
  onMoveDown = null,
  onDuplicate = null,
  onDelete = null,
  isFirst = false,
  isLast = false,
  onOpenSectionBg = null,
}) {
  // Form configuration defaults
  const title = block.title ?? "Get in Touch with Us";
  const description = block.description ?? "Fill out the form below and our team will get back to you within 24 hours.";
  const submitText = block.submitText ?? "Submit Form";
  const buttonColor = block.buttonColor ?? "";
  const fields = block.fields ?? FORM_PRESETS[0].fields;
  const formThemeId = block.formTheme || "match-site";

  // Resolve the active visual theme for the inner space of the form box
  const activeTheme = resolveFormTheme({
    formThemeId,
    siteBgColor,
    themeTextColor,
    activeFestivalTheme,
    heroData,
  });

  // Effective submit button color
  const effectiveBtnColor = buttonColor || activeTheme.btnBg;

  // Live Form Filling State
  const [formData, setFormData] = useState({});
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [hoverRating, setHoverRating] = useState(0);

  // Editor mode modals & dropdowns
  const [showSettings, setShowSettings] = useState(false);
  const [showTemplates, setShowTemplates] = useState(false);
  const [showResponses, setShowResponses] = useState(false);
  const [responses, setResponses] = useState([]);

  const templatesRef = useRef(null);

  // Storage key for form responses
  const storageKey = `sites_clone_form_responses_${siteId || "default"}_${block.id}`;

  // Load responses from localStorage
  const loadResponses = () => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) {
        setResponses(JSON.parse(saved));
      } else {
        setResponses([]);
      }
    } catch {
      setResponses([]);
    }
  };

  useEffect(() => {
    loadResponses();
  }, [block.id, siteId]);

  // Click outside listener for templates dropdown
  useEffect(() => {
    const handlePointerDown = (e) => {
      if (templatesRef.current && !templatesRef.current.contains(e.target)) {
        setShowTemplates(false);
      }
    };
    if (showTemplates) {
      document.addEventListener("pointerdown", handlePointerDown);
    }
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
    };
  }, [showTemplates]);

  // Handle Input Changes during visitor form filling
  const handleInputChange = (fieldId, value) => {
    setFormData((prev) => ({ ...prev, [fieldId]: value }));
    if (errors[fieldId]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[fieldId];
        return next;
      });
    }
  };

  // Form Submission Handler
  const handleSubmit = (e) => {
    e.preventDefault();

    // Validate required fields
    const newErrors = {};
    fields.forEach((f) => {
      const val = formData[f.id];
      if (f.required) {
        if (f.type === "checkbox") {
          if (!val) newErrors[f.id] = `${f.label} is required`;
        } else if (f.type === "rating") {
          if (!val || val === 0) newErrors[f.id] = "Please select a star rating";
        } else if (!val || String(val).trim() === "") {
          newErrors[f.id] = `${f.label} is required`;
        }
      }
    });

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setIsSubmitting(true);

    setTimeout(() => {
      const newResponse = {
        id: Date.now().toString(),
        submittedAt: new Date().toISOString(),
        answers: fields.map((f) => ({
          fieldId: f.id,
          label: f.label,
          type: f.type,
          value: formData[f.id] ?? "",
        })),
      };

      try {
        const existing = JSON.parse(localStorage.getItem(storageKey) || "[]");
        const updated = [newResponse, ...existing];
        localStorage.setItem(storageKey, JSON.stringify(updated));
        setResponses(updated);
      } catch (err) {
        console.error("Failed to store submission", err);
      }

      setIsSubmitting(false);
      setIsSubmitted(true);
    }, 550);
  };

  const handleResetForm = () => {
    setFormData({});
    setErrors({});
    setIsSubmitted(false);
  };

  // Add / Delete / Edit Form Fields
  const handleAddField = (type) => {
    const newId = `f_${Date.now()}`;
    const defaults = {
      text: { label: "New Text Field", placeholder: "Enter text..." },
      email: { label: "Email Address", placeholder: "you@example.com" },
      textarea: { label: "Detailed Notes", placeholder: "Share your details..." },
      select: { label: "Options Choice", options: ["Option A", "Option B", "Option C"] },
      rating: { label: "Satisfaction Rating" },
      checkbox: { label: "I agree to the terms and privacy conditions" },
    };
    const newField = {
      id: newId,
      type,
      required: false,
      ...(defaults[type] || { label: "New Field", placeholder: "" }),
    };

    onUpdate?.((b) => ({
      ...b,
      fields: [...(b.fields || fields), newField],
    }));
  };

  const handleDeleteField = (fieldId) => {
    onUpdate?.((b) => ({
      ...b,
      fields: (b.fields || fields).filter((f) => f.id !== fieldId),
    }));
  };

  const handleUpdateField = (fieldId, updates) => {
    onUpdate?.((b) => ({
      ...b,
      fields: (b.fields || fields).map((f) => (f.id === fieldId ? { ...f, ...updates } : f)),
    }));
  };

  // Apply Template Preset
  const handleApplyPreset = (preset) => {
    onUpdate?.((b) => ({
      ...b,
      title: preset.title,
      description: preset.description,
      submitText: preset.submitText,
      buttonColor: preset.buttonColor,
      fields: preset.fields,
    }));
    setShowTemplates(false);
  };

  // Export CSV
  const handleExportCSV = () => {
    if (!responses.length) return;
    const headers = ["Submission Date", ...fields.map((f) => `"${f.label.replace(/"/g, '""')}"`)];
    const rows = responses.map((r) => {
      const date = new Date(r.submittedAt).toLocaleString();
      const vals = fields.map((f) => {
        const a = r.answers.find((ans) => ans.fieldId === f.id);
        return `"${(a?.value ?? "").toString().replace(/"/g, '""')}"`;
      });
      return [`"${date}"`, ...vals].join(",");
    });
    const csvContent = "data:text/csv;charset=utf-8," + [headers.join(","), ...rows].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `form-submissions-${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Clear all submissions
  const handleClearResponses = () => {
    if (window.confirm("Are you sure you want to clear all form responses?")) {
      try {
        localStorage.removeItem(storageKey);
        setResponses([]);
      } catch {}
    }
  };

  return (
    <div className="relative w-full py-10 px-4 sm:px-8">
      {/* ── EDITOR TOP CONTROL BAR ── */}
      {!previewMode && (
        <div
          data-form-chrome="true"
          className="relative z-30 max-w-2xl mx-auto mb-6 flex flex-wrap items-center justify-between gap-2 p-2 rounded-2xl bg-white/95 backdrop-blur-md border border-slate-200 shadow-md transition-all"
        >
          {/* Left: Section Identity & Submissions Counter */}
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-purple-100 text-purple-800 text-xs font-bold tracking-tight shadow-2xs">
              <FileText className="w-3.5 h-3.5" />
              <span>Form Filling Section</span>
            </span>
            <span className="text-xs text-slate-300">·</span>
            <button
              type="button"
              onClick={() => setShowResponses(true)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition-colors cursor-pointer"
            >
              <Eye className="w-3.5 h-3.5 text-slate-500" />
              <span>Responses</span>
              <span className="px-1.5 py-0.2 rounded-full bg-blue-600 text-white text-[10px] font-bold">
                {responses.length}
              </span>
            </button>
          </div>

          {/* Right: Interactive Tools (Templates, Customize & Section Tools) */}
          <div className="flex items-center gap-1.5">
            {/* Template Presets Dropdown */}
            <div className="relative" ref={templatesRef}>
              <button
                type="button"
                onClick={() => setShowTemplates(!showTemplates)}
                className={`px-3 py-1.5 rounded-xl border text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                  showTemplates
                    ? "bg-blue-50 border-blue-400 text-blue-700 shadow-xs"
                    : "border-slate-200 hover:border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
                }`}
                title="Choose form template preset"
                data-bs-toggle="tooltip"
                data-bs-placement="top"
              >
                <span>Templates</span>
                <ChevronDown className={`w-3.5 h-3.5 text-slate-500 transition-transform ${showTemplates ? "rotate-180" : ""}`} />
              </button>

              {/* Opened Popover Menu */}
              {showTemplates && (
                <div
                  data-modal="true"
                  style={{ color: "#0f172a" }}
                  className="absolute left-0 sm:right-0 sm:left-auto top-full mt-2 w-72 bg-white rounded-2xl shadow-2xl border border-slate-200 py-2 z-50 animate-in fade-in zoom-in-95 duration-150"
                >
                  <div className="px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400 border-b border-slate-100">
                    Switch Form Template
                  </div>
                  <div className="p-1 space-y-1">
                    {FORM_PRESETS.map((preset) => (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => handleApplyPreset(preset)}
                        className="w-full text-left px-3 py-2 rounded-xl text-xs font-medium text-slate-800 hover:bg-slate-100 flex items-center justify-between transition-colors cursor-pointer"
                      >
                        <div>
                          <div className="font-bold text-slate-900">{preset.name}</div>
                          <div className="text-[11px] text-slate-500 line-clamp-1">{preset.title}</div>
                        </div>
                        {preset.title === title && (
                          <div className="w-5 h-5 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                            <Check className="w-3.5 h-3.5" />
                          </div>
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Customize Form Drawer Toggle */}
            <button
              type="button"
              onClick={() => setShowSettings(!showSettings)}
              className={`px-3 py-1.5 rounded-xl border transition-all flex items-center gap-1.5 text-xs font-bold cursor-pointer ${
                showSettings
                  ? "bg-blue-600 border-blue-600 text-white shadow-xs"
                  : "border-slate-200 hover:border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
              }`}
              title="Customize Form Fields, Theme & Colors"
            >
              <Sliders className="w-3.5 h-3.5" />
              <span>Customize</span>
            </button>

            {/* Section Tools Divider & Buttons */}
            {(onMoveUp || onMoveDown || onDuplicate || onDelete || onOpenSectionBg) && (
              <>
                <div className="w-px h-4 bg-slate-200 mx-0.5" />

                {onOpenSectionBg && (
                  <button
                    type="button"
                    onClick={() => onOpenSectionBg(block)}
                    className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-600 hover:text-blue-600 transition-colors"
                    title="Section background"
                  >
                    <Palette className="w-3.5 h-3.5" />
                  </button>
                )}

                {onMoveUp && (
                  <button
                    type="button"
                    onClick={onMoveUp}
                    disabled={isFirst}
                    className={`p-1.5 rounded-lg transition-colors ${
                      isFirst ? "text-slate-300 cursor-not-allowed" : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                    }`}
                    title="Move section up"
                  >
                    <ChevronUp className="w-3.5 h-3.5" />
                  </button>
                )}

                {onMoveDown && (
                  <button
                    type="button"
                    onClick={onMoveDown}
                    disabled={isLast}
                    className={`p-1.5 rounded-lg transition-colors ${
                      isLast ? "text-slate-300 cursor-not-allowed" : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                    }`}
                    title="Move section down"
                  >
                    <ChevronDown className="w-3.5 h-3.5" />
                  </button>
                )}

                {onDuplicate && (
                  <button
                    type="button"
                    onClick={onDuplicate}
                    className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-600 hover:text-slate-900 transition-colors"
                    title="Duplicate section"
                  >
                    <Copy className="w-3.5 h-3.5" />
                  </button>
                )}

                {onDelete && (
                  <button
                    type="button"
                    onClick={onDelete}
                    className="p-1.5 rounded-lg hover:bg-rose-50 text-slate-400 hover:text-rose-600 transition-colors"
                    title="Delete section"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </>
            )}
          </div>
        </div>
      )}

      {/* ── FORM BUILDER & THEME DRAWER ── */}
      {!previewMode && showSettings && (
        <div
          data-modal="true"
          style={{ color: "#0f172a" }}
          className="max-w-2xl mx-auto mb-8 p-6 rounded-3xl bg-white border border-slate-200 shadow-2xl space-y-5 animate-in fade-in zoom-in-95 duration-150"
        >
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Sliders className="w-4 h-4 text-blue-600" />
              <span>Form Box Customization &amp; Inner Theme</span>
            </h4>
            <button
              type="button"
              onClick={() => setShowSettings(false)}
              className="w-7 h-7 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-700 flex items-center justify-center transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Form Box Inner Theme Selection */}
          <div>
            <label className="text-xs font-bold text-slate-800 block mb-2">
              Inner Space Theme (Card Background &amp; Contrast)
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {FORM_BOX_THEMES.map((theme) => {
                const isSelected = formThemeId === theme.id;
                return (
                  <button
                    key={theme.id}
                    type="button"
                    onClick={() => onUpdate?.((b) => ({ ...b, formTheme: theme.id }))}
                    className={`p-2.5 rounded-xl border text-left flex flex-col justify-between transition-all cursor-pointer ${
                      isSelected
                        ? "border-blue-600 bg-blue-50/50 ring-2 ring-blue-500/20 shadow-xs"
                        : "border-slate-200 hover:border-slate-300 bg-slate-50/50"
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span
                        className="w-3 h-3 rounded-full shrink-0 shadow-2xs"
                        style={{ backgroundColor: theme.badgeColor }}
                      />
                      {isSelected && <Check className="w-3.5 h-3.5 text-blue-600" />}
                    </div>
                    <span className="text-[11px] font-bold text-slate-900 line-clamp-1">
                      {theme.name.split(" ")[0]}
                    </span>
                    <span className="text-[10px] text-slate-500 line-clamp-1">{theme.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Button & Label Options */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1 border-t border-slate-100">
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Submit Button Text</label>
              <input
                type="text"
                value={submitText}
                onChange={(e) => onUpdate?.((b) => ({ ...b, submitText: e.target.value }))}
                className="w-full px-3 py-1.5 border border-slate-200 rounded-xl text-xs outline-none focus:border-blue-500 text-slate-900 bg-white"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Custom Button Colour</label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={effectiveBtnColor}
                  onChange={(e) => onUpdate?.((b) => ({ ...b, buttonColor: e.target.value }))}
                  className="w-8 h-8 rounded-xl cursor-pointer border border-slate-200 p-0.5 bg-white shrink-0"
                />
                <input
                  type="text"
                  value={buttonColor || activeTheme.btnBg}
                  onChange={(e) => onUpdate?.((b) => ({ ...b, buttonColor: e.target.value }))}
                  className="flex-1 px-3 py-1.5 border border-slate-200 rounded-xl text-xs font-mono outline-none focus:border-blue-500 text-slate-900 bg-white"
                />
              </div>
            </div>
          </div>

          {/* Form Fields List in Builder */}
          <div className="pt-2 border-t border-slate-100">
            <div className="flex items-center justify-between mb-2.5">
              <label className="text-xs font-bold text-slate-800">
                Manage Form Fields ({fields.length})
              </label>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => handleAddField("text")}
                  className="px-2 py-1 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 text-[11px] font-bold transition-colors cursor-pointer"
                >
                  + Text
                </button>
                <button
                  type="button"
                  onClick={() => handleAddField("email")}
                  className="px-2 py-1 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 text-[11px] font-bold transition-colors cursor-pointer"
                >
                  + Email
                </button>
                <button
                  type="button"
                  onClick={() => handleAddField("select")}
                  className="px-2 py-1 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 text-[11px] font-bold transition-colors cursor-pointer"
                >
                  + Select
                </button>
                <button
                  type="button"
                  onClick={() => handleAddField("textarea")}
                  className="px-2 py-1 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 text-[11px] font-bold transition-colors cursor-pointer"
                >
                  + Notes
                </button>
                <button
                  type="button"
                  onClick={() => handleAddField("rating")}
                  className="px-2 py-1 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 text-[11px] font-bold transition-colors cursor-pointer"
                >
                  + Rating
                </button>
              </div>
            </div>

            <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
              {fields.map((field, idx) => (
                <div
                  key={field.id}
                  className="flex items-center gap-2 p-2 rounded-xl bg-slate-50 border border-slate-200 text-xs"
                >
                  <span className="w-5 h-5 rounded-full bg-slate-200 text-slate-700 flex items-center justify-center text-[10px] font-bold shrink-0">
                    {idx + 1}
                  </span>
                  <input
                    type="text"
                    value={field.label}
                    onChange={(e) => handleUpdateField(field.id, { label: e.target.value })}
                    className="flex-1 px-2.5 py-1 border border-slate-200 rounded-lg bg-white font-semibold text-slate-900"
                    placeholder="Field Label"
                  />
                  <span className="px-2 py-0.5 rounded bg-slate-200 text-slate-600 text-[10px] font-mono shrink-0">
                    {field.type}
                  </span>
                  <label className="flex items-center gap-1 text-[11px] text-slate-600 shrink-0 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={field.required}
                      onChange={(e) => handleUpdateField(field.id, { required: e.target.checked })}
                      className="rounded text-blue-600"
                    />
                    <span>Required</span>
                  </label>
                  <button
                    type="button"
                    onClick={() => handleDeleteField(field.id)}
                    className="w-6 h-6 rounded hover:bg-rose-100 text-slate-400 hover:text-rose-600 flex items-center justify-center shrink-0 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ── MAIN INTERACTIVE FORM CARD (THEMED INNER SPACE) ── */}
      <div
        data-form-card="true"
        data-custom-color="true"
        style={{
          background: activeTheme.background,
          backdropFilter: activeTheme.backdropFilter,
          WebkitBackdropFilter: activeTheme.backdropFilter,
          border: activeTheme.border,
          boxShadow: activeTheme.boxShadow,
          color: activeTheme.titleColor,
        }}
        className="relative z-10 max-w-2xl mx-auto rounded-3xl overflow-hidden transition-all duration-300"
      >
        {/* Form Header (Title & Subtitle with high-contrast theme typography) */}
        <div
          className="p-6 sm:p-8 pb-4"
          style={{
            borderBottom: activeTheme.isDark ? "1px solid rgba(255, 255, 255, 0.1)" : "1px solid rgba(0, 0, 0, 0.08)",
          }}
        >
          {!previewMode ? (
            <input
              type="text"
              value={title}
              onChange={(e) => onUpdate?.((b) => ({ ...b, title: e.target.value }))}
              placeholder="Form Heading Title"
              style={{ color: activeTheme.titleColor }}
              className="w-full text-2xl sm:text-3xl font-black tracking-tight bg-transparent border-b border-transparent hover:border-white/30 focus:border-blue-400 outline-none pb-1 transition-colors"
            />
          ) : (
            <h3 style={{ color: activeTheme.titleColor }} className="text-2xl sm:text-3xl font-black tracking-tight">
              {title}
            </h3>
          )}

          {!previewMode ? (
            <input
              type="text"
              value={description}
              onChange={(e) => onUpdate?.((b) => ({ ...b, description: e.target.value }))}
              placeholder="Form description or instructions"
              style={{ color: activeTheme.descColor }}
              className="w-full text-sm mt-2 bg-transparent border-b border-transparent hover:border-white/30 focus:border-blue-400 outline-none transition-colors"
            />
          ) : (
            description && (
              <p style={{ color: activeTheme.descColor }} className="text-sm mt-2 font-normal">
                {description}
              </p>
            )
          )}
        </div>

        {/* Live Form Filling Container */}
        <div className="p-6 sm:p-8 pt-6">
          {isSubmitted ? (
            /* Animated Submission Success Confirmation Screen */
            <div className="py-12 flex flex-col items-center justify-center text-center animate-in zoom-in-95 duration-200">
              <div
                className="w-16 h-16 rounded-full flex items-center justify-center mb-4 shadow-xl"
                style={{
                  backgroundColor: activeTheme.isDark ? "rgba(16, 185, 129, 0.25)" : "#d1fae5",
                  color: activeTheme.isDark ? "#34d399" : "#059669",
                }}
              >
                <CheckCircle2 className="w-9 h-9" />
              </div>
              <h4 style={{ color: activeTheme.titleColor }} className="text-2xl font-black tracking-tight">
                Form Submitted Successfully!
              </h4>
              <p style={{ color: activeTheme.descColor }} className="text-sm mt-2 max-w-md">
                Thank you for your response. Your submission has been securely recorded and our team will review it.
              </p>
              <button
                type="button"
                onClick={handleResetForm}
                style={{ backgroundColor: effectiveBtnColor }}
                className="mt-6 px-6 py-2.5 rounded-xl text-white font-bold text-xs flex items-center gap-2 shadow-lg transition-all active:scale-95 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Submit Another Response</span>
              </button>
            </div>
          ) : (
            /* Interactive Live Form Input Fields */
            <form onSubmit={handleSubmit} className="space-y-4">
              {fields.map((field) => {
                const hasError = Boolean(errors[field.id]);
                const val = formData[field.id] ?? "";

                return (
                  <div key={field.id} className="space-y-1.5">
                    <label
                      data-custom-color="true"
                      style={{ color: activeTheme.labelColor }}
                      className="flex items-center justify-between text-xs font-bold"
                    >
                      <span>
                        {field.label}
                        {field.required && <span className="text-rose-400 ml-1">*</span>}
                      </span>
                    </label>

                    {/* TEXT / TEL / EMAIL */}
                    {(field.type === "text" || field.type === "email" || field.type === "tel") && (
                      <input
                        type={field.type}
                        value={val}
                        onChange={(e) => handleInputChange(field.id, e.target.value)}
                        placeholder={field.placeholder || `Enter ${field.label.toLowerCase()}...`}
                        data-custom-color="true"
                        style={{
                          backgroundColor: activeTheme.inputBg,
                          borderColor: hasError ? "#f43f5e" : activeTheme.inputBorder,
                          color: activeTheme.inputText,
                        }}
                        className={`w-full px-4 py-2.5 rounded-xl border text-sm outline-none transition-all shadow-2xs backdrop-blur-xs ${
                          activeTheme.isDark ? "placeholder:text-white/45 focus:border-white/50" : "placeholder:text-slate-400 focus:border-blue-500"
                        }`}
                      />
                    )}

                    {/* TEXTAREA */}
                    {field.type === "textarea" && (
                      <textarea
                        rows={4}
                        value={val}
                        onChange={(e) => handleInputChange(field.id, e.target.value)}
                        placeholder={field.placeholder || "Type your message or notes here..."}
                        data-custom-color="true"
                        style={{
                          backgroundColor: activeTheme.inputBg,
                          borderColor: hasError ? "#f43f5e" : activeTheme.inputBorder,
                          color: activeTheme.inputText,
                        }}
                        className={`w-full px-4 py-2.5 rounded-xl border text-sm outline-none transition-all shadow-2xs resize-y backdrop-blur-xs ${
                          activeTheme.isDark ? "placeholder:text-white/45 focus:border-white/50" : "placeholder:text-slate-400 focus:border-blue-500"
                        }`}
                      />
                    )}

                    {/* DROPDOWN / SELECT */}
                    {field.type === "select" && (
                      <select
                        value={val || (field.options?.[0] || "")}
                        onChange={(e) => handleInputChange(field.id, e.target.value)}
                        data-custom-color="true"
                        style={{
                          backgroundColor: activeTheme.isDark ? "rgba(20, 30, 45, 0.95)" : "#ffffff",
                          borderColor: hasError ? "#f43f5e" : activeTheme.inputBorder,
                          color: activeTheme.inputText,
                        }}
                        className="w-full px-4 py-2.5 rounded-xl border text-sm outline-none transition-all shadow-2xs cursor-pointer"
                      >
                        <option value="" disabled style={{ color: activeTheme.inputText }}>
                          Select an option...
                        </option>
                        {field.options?.map((opt, oIdx) => (
                          <option
                            key={oIdx}
                            value={opt}
                            style={{
                              backgroundColor: activeTheme.isDark ? "#0f172a" : "#ffffff",
                              color: activeTheme.isDark ? "#ffffff" : "#0f172a",
                            }}
                          >
                            {opt}
                          </option>
                        ))}
                      </select>
                    )}

                    {/* STAR RATING */}
                    {field.type === "rating" && (
                      <div className="flex items-center gap-1.5 py-1">
                        {[1, 2, 3, 4, 5].map((star) => {
                          const isFilled = (hoverRating || val || 0) >= star;
                          return (
                            <button
                              key={star}
                              type="button"
                              onMouseEnter={() => setHoverRating(star)}
                              onMouseLeave={() => setHoverRating(0)}
                              onClick={() => handleInputChange(field.id, star)}
                              className="p-1 hover:scale-110 transition-transform cursor-pointer"
                              title={`${star} Star${star > 1 ? "s" : ""}`}
                            >
                              <Star
                                className={`w-6 h-6 transition-colors ${
                                  isFilled ? "text-amber-400 fill-amber-400" : activeTheme.isDark ? "text-white/30" : "text-slate-300"
                                }`}
                              />
                            </button>
                          );
                        })}
                        <span
                          style={{ color: activeTheme.descColor }}
                          className="text-xs font-semibold ml-2"
                        >
                          {val ? `${val} / 5 Stars` : "Click to rate"}
                        </span>
                      </div>
                    )}

                    {/* CHECKBOX */}
                    {field.type === "checkbox" && (
                      <label className="flex items-center gap-2.5 cursor-pointer pt-1">
                        <input
                          type="checkbox"
                          checked={Boolean(val)}
                          onChange={(e) => handleInputChange(field.id, e.target.checked)}
                          className="w-4 h-4 rounded text-blue-600 border-slate-300 focus:ring-blue-500"
                        />
                        <span style={{ color: activeTheme.labelColor }} className="text-xs font-medium">
                          {field.label}
                        </span>
                      </label>
                    )}

                    {/* Error callout */}
                    {hasError && (
                      <div className="flex items-center gap-1 text-rose-400 text-xs mt-1 animate-in fade-in duration-100">
                        <AlertCircle className="w-3.5 h-3.5" />
                        <span>{errors[field.id]}</span>
                      </div>
                    )}
                  </div>
                );
              })}

              {/* Submit Button */}
              <div className="pt-3">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  style={{ backgroundColor: effectiveBtnColor }}
                  className="w-full py-3.5 px-6 rounded-2xl text-white font-bold text-sm shadow-lg hover:shadow-xl flex items-center justify-center gap-2 transition-all active:scale-[0.98] disabled:opacity-75 cursor-pointer"
                >
                  {isSubmitting ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      <span>Submitting Response...</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      <span>{submitText}</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>

      {/* ── RESPONSES MODAL (SITE OWNER VIEW) ── */}
      {showResponses && (
        <div
          data-modal="true"
          onClick={() => setShowResponses(false)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150"
        >
          <div
            data-modal="true"
            style={{ color: "#0f172a" }}
            className="w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[85vh] animate-in zoom-in-95 duration-150"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/80">
              <div>
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <FileText className="w-4 h-4 text-purple-600" />
                  <span>Form Submissions ({responses.length})</span>
                </h3>
                <p className="text-xs text-slate-500">Live responses submitted to "{title}"</p>
              </div>
              <div className="flex items-center gap-2">
                {responses.length > 0 && (
                  <>
                    <button
                      type="button"
                      onClick={handleExportCSV}
                      className="px-3 py-1.5 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold flex items-center gap-1.5 shadow-2xs transition-colors cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5 text-blue-600" /> Export CSV
                    </button>
                    <button
                      type="button"
                      onClick={handleClearResponses}
                      className="p-1.5 rounded-xl hover:bg-rose-50 text-slate-400 hover:text-rose-600 transition-colors cursor-pointer"
                      title="Clear All Submissions"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </>
                )}
                <button
                  type="button"
                  onClick={() => setShowResponses(false)}
                  className="w-8 h-8 rounded-xl hover:bg-slate-200/60 text-slate-400 hover:text-slate-700 flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Submissions List */}
            <div className="p-6 overflow-y-auto space-y-4 flex-1">
              {responses.length === 0 ? (
                <div className="py-12 flex flex-col items-center justify-center text-center text-slate-400">
                  <FileText className="w-12 h-12 text-slate-300 mb-3" />
                  <p className="font-bold text-slate-700 text-base">No responses yet</p>
                  <p className="text-xs text-slate-400 mt-1 max-w-sm">
                    Responses filled out by visitors or in preview mode will appear here in real-time.
                  </p>
                </div>
              ) : (
                responses.map((sub, idx) => (
                  <div
                    key={sub.id || idx}
                    className="p-4 rounded-2xl bg-slate-50/80 border border-slate-200/80 shadow-2xs space-y-2.5"
                  >
                    <div className="flex items-center justify-between text-xs pb-2 border-b border-slate-200/60">
                      <span className="font-bold text-slate-900">Submission #{responses.length - idx}</span>
                      <span className="text-[11px] font-mono text-slate-500">
                        {new Date(sub.submittedAt).toLocaleString()}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                      {sub.answers?.map((ans, aIdx) => (
                        <div key={aIdx} className="p-2.5 rounded-xl bg-white border border-slate-100">
                          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                            {ans.label}
                          </span>
                          <span className="font-semibold text-slate-800 mt-0.5 block break-words">
                            {ans.type === "checkbox"
                              ? ans.value ? "Yes (Agreed)" : "No"
                              : ans.type === "rating"
                              ? `${ans.value} / 5 Stars`
                              : ans.value || "—"}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Modal Footer */}
            <div className="px-6 py-3.5 border-t border-slate-100 bg-slate-50 flex justify-end">
              <button
                type="button"
                onClick={() => setShowResponses(false)}
                className="px-5 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition-all cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}