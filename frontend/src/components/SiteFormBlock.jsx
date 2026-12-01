import { useState, useEffect } from "react";
import { apiGet, apiPost, apiDelete, getStoredAccessToken } from "@shared/utils/apiClient.js";
import {
  CheckCircle2, Send, Star, AlertCircle, Plus, Trash2,
  Sliders, Settings, Download, RotateCcw, List, Check,
  ChevronDown, X, Eye, FileText, Sparkles, User, Mail, Phone, MessageSquare
} from "lucide-react";

// Pre-packaged Form Templates
export const FORM_PRESETS = [
  {
    id: "contact",
    name: "Contact Us",
    title: "Get in Touch with Us",
    description: "Fill out the form below and our team will get back to you within 24 hours.",
    submitText: "Send Message",
    buttonColor: "#2563eb",
    fields: [
      { id: "f1", type: "text", label: "Full Name", placeholder: "Jane Doe", required: true },
      { id: "f2", type: "email", label: "Email Address", placeholder: "jane@example.com", required: true },
      { id: "f3", type: "tel", label: "Phone Number", placeholder: "+1 (555) 000-0000", required: false },
      { id: "f4", type: "select", label: "Subject", options: ["General Inquiry", "Customer Support", "Partnership & Press", "Billing"], required: true },
      { id: "f5", type: "textarea", label: "Your Message", placeholder: "How can we help you today?", required: true },
    ],
  },
  {
    id: "feedback",
    name: "Customer Feedback",
    title: "We Value Your Feedback",
    description: "Tell us about your experience so we can continue improving our services.",
    submitText: "Submit Feedback",
    buttonColor: "#059669",
    fields: [
      { id: "f1", type: "text", label: "Your Name", placeholder: "Jane Doe", required: true },
      { id: "f2", type: "email", label: "Email Address", placeholder: "jane@example.com", required: true },
      { id: "f3", type: "rating", label: "Overall Satisfaction Rating", required: true },
      { id: "f4", type: "select", label: "Experience Quality", options: ["Exceptional - 5 Stars", "Very Good", "Met Expectations", "Needs Improvement"], required: true },
      { id: "f5", type: "textarea", label: "What did you like most or what could we improve?", placeholder: "Share your thoughts here...", required: true },
      { id: "f6", type: "checkbox", label: "May we share your feedback as a testimonial?", required: false },
    ],
  },
  {
    id: "registration",
    name: "Event & Consultation Booking",
    title: "Reserve Your Spot",
    description: "Book your consultation or reserve tickets for our upcoming event.",
    submitText: "Confirm Registration",
    buttonColor: "#7c3aed",
    fields: [
      { id: "f1", type: "text", label: "Full Name", placeholder: "Jane Doe", required: true },
      { id: "f2", type: "email", label: "Email Address", placeholder: "jane@example.com", required: true },
      { id: "f3", type: "tel", label: "Phone Number", placeholder: "+1 (555) 000-0000", required: true },
      { id: "f4", type: "select", label: "Number of Attendees", options: ["1 Person", "2 People", "3-5 Group", "6+ Private VIP Group"], required: true },
      { id: "f5", type: "text", label: "Preferred Date & Time", placeholder: "e.g. October 15 at 2:00 PM", required: true },
      { id: "f6", type: "textarea", label: "Special Dietary or Accessibility Requests", placeholder: "Any allergies or special requests?", required: false },
    ],
  },
  {
    id: "inquiry",
    name: "Lead & Project Inquiry",
    title: "Start a Project with Us",
    description: "Let us know about your project vision, timeline, and goals.",
    submitText: "Request Proposal",
    buttonColor: "#0f172a",
    fields: [
      { id: "f1", type: "text", label: "Your Name", placeholder: "Jane Doe", required: true },
      { id: "f2", type: "email", label: "Work Email", placeholder: "jane@company.com", required: true },
      { id: "f3", type: "text", label: "Company / Organization", placeholder: "Acme Inc.", required: false },
      { id: "f4", type: "select", label: "Service of Interest", options: ["Web & Mobile Development", "Brand Identity & UI/UX", "Cloud Architecture & AI", "Full-Service Retainer"], required: true },
      { id: "f5", type: "select", label: "Estimated Budget", options: ["< $5,000", "$5,000 - $15,000", "$15,000 - $50,000", "$50,000+"], required: false },
      { id: "f6", type: "textarea", label: "Project Brief & Objectives", placeholder: "Briefly outline your goals and timeline...", required: true },
    ],
  },
  {
    id: "reservation",
    name: "Table / Appointment Booking",
    title: "Book Your Table",
    description: "Reserve your spot in just a few clicks — we'll confirm by email or phone.",
    submitText: "Book Now",
    buttonColor: "#b45309",
    fields: [
      { id: "f1", type: "text", label: "Full Name", placeholder: "Jane Doe", required: true },
      { id: "f2", type: "email", label: "Email Address", placeholder: "jane@example.com", required: true },
      { id: "f3", type: "tel", label: "Phone Number", placeholder: "+1 (555) 000-0000", required: true },
      { id: "f4", type: "text", label: "Preferred Date & Time", placeholder: "e.g. Saturday, Oct 25 at 7:30 PM", required: true },
      { id: "f5", type: "select", label: "Party Size", options: ["1-2 Guests", "3-4 Guests", "5-8 Guests", "9+ Guests / Private Event"], required: true },
      { id: "f6", type: "textarea", label: "Special Requests", placeholder: "Allergies, seating preference, occasion...", required: false },
    ],
  },
  {
    id: "signup",
    name: "Account / Membership Signup",
    title: "Create Your Account",
    description: "Sign up to save your details, track orders, and get member-only perks.",
    submitText: "Create Account",
    buttonColor: "#4338ca",
    fields: [
      { id: "f1", type: "text", label: "Full Name", placeholder: "Jane Doe", required: true },
      { id: "f2", type: "email", label: "Email Address", placeholder: "jane@example.com", required: true },
      { id: "f3", type: "tel", label: "Phone Number", placeholder: "+1 (555) 000-0000", required: false },
      { id: "f4", type: "select", label: "How Did You Hear About Us?", options: ["Google Search", "Social Media", "Friend / Family", "Advertisement", "Other"], required: false },
      { id: "f5", type: "checkbox", label: "I agree to the Terms of Service & Privacy Policy", required: true },
      { id: "f6", type: "checkbox", label: "Send me news, offers & updates by email", required: false },
    ],
  },
  {
    id: "order",
    name: "Product Order (E-commerce)",
    title: "Place Your Order",
    description: "Tell us what you'd like and where to send it — we'll confirm pricing and delivery.",
    submitText: "Submit Order",
    buttonColor: "#be123c",
    fields: [
      { id: "f1", type: "text", label: "Full Name", placeholder: "Jane Doe", required: true },
      { id: "f2", type: "email", label: "Email Address", placeholder: "jane@example.com", required: true },
      { id: "f3", type: "tel", label: "Phone Number", placeholder: "+1 (555) 000-0000", required: true },
      { id: "f4", type: "text", label: "Product(s) & Quantity", placeholder: "e.g. 2x Artisan Loaf, 1x Gift Box", required: true },
      { id: "f5", type: "textarea", label: "Delivery Address", placeholder: "Street, city, postal code...", required: true },
      { id: "f6", type: "select", label: "Payment Method", options: ["Pay Online (Card)", "Cash on Delivery", "Pay In-Store / Pickup"], required: true },
      { id: "f7", type: "textarea", label: "Order Notes", placeholder: "Delivery instructions, gift message, etc.", required: false },
    ],
  },
  {
    id: "newsletter",
    name: "Newsletter Signup",
    title: "Stay in the Loop",
    description: "Get new arrivals, offers, and updates sent straight to your inbox.",
    submitText: "Subscribe",
    buttonColor: "#0d9488",
    fields: [
      { id: "f1", type: "text", label: "First Name", placeholder: "Jane", required: false },
      { id: "f2", type: "email", label: "Email Address", placeholder: "jane@example.com", required: true },
      { id: "f3", type: "checkbox", label: "I'd like to receive marketing emails", required: true },
    ],
  },
  {
    id: "job",
    name: "Job Application",
    title: "Join Our Team",
    description: "We're always looking for great people — tell us a bit about yourself.",
    submitText: "Submit Application",
    buttonColor: "#334155",
    fields: [
      { id: "f1", type: "text", label: "Full Name", placeholder: "Jane Doe", required: true },
      { id: "f2", type: "email", label: "Email Address", placeholder: "jane@example.com", required: true },
      { id: "f3", type: "tel", label: "Phone Number", placeholder: "+1 (555) 000-0000", required: true },
      { id: "f4", type: "select", label: "Position Applying For", options: ["Front of House", "Kitchen Staff", "Management", "Marketing", "Other"], required: true },
      { id: "f5", type: "text", label: "LinkedIn / Portfolio / Resume Link", placeholder: "https://...", required: false },
      { id: "f6", type: "textarea", label: "Why do you want to join us?", placeholder: "Tell us about your experience...", required: true },
    ],
  },
];

export default function SiteFormBlock({
  block,
  onUpdate,
  previewMode = false,
  siteId = null,
}) {
  // Form configuration defaults
  const title = block.title ?? "Get in Touch with Us";
  const description = block.description ?? "Fill out the form below and our team will get back to you.";
  const submitText = block.submitText ?? "Submit Form";
  const buttonColor = block.buttonColor ?? "#2563eb";
  const fields = block.fields ?? FORM_PRESETS[0].fields;

  // Live Form Filling State
  const [formData, setFormData] = useState({});
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [hoverRating, setHoverRating] = useState(0);

  // Editor mode modals
  const [showSettings, setShowSettings] = useState(false);
  const [showResponses, setShowResponses] = useState(false);
  const [responses, setResponses] = useState([]);

  // Load responses from MongoDB (/api/forms/:siteId/forms/:blockId/submissions)
  const loadResponses = () => {
    if (!getStoredAccessToken() || !siteId) {
      setResponses([]);
      return;
    }
    apiGet(`/api/forms/${encodeURIComponent(siteId)}/forms/${encodeURIComponent(block.id)}/submissions`)
      .then((res) => {
        if (res?.success && Array.isArray(res.submissions)) {
          setResponses(res.submissions);
        }
      })
      .catch(() => setResponses([]));
  };

  useEffect(() => {
    loadResponses();
  }, [block.id, siteId]);

  // Handle Input Changes during visitor form filling
  const handleInputChange = (fieldId, value) => {
    setFormData((prev) => ({ ...prev, [fieldId]: value }));
    // Clear error for field
    if (errors[fieldId]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[fieldId];
        return next;
      });
    }
  };

  // Form Submission Handler
  const handleSubmit = async (e) => {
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
      if (f.type === "email" && val) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(val)) {
          newErrors[f.id] = "Please enter a valid email address";
        }
      }
    });

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setIsSubmitting(true);

    const submission = {
      id: "sub_" + Date.now(),
      submittedAt: new Date().toISOString(),
      answers: fields.map((f) => ({
        fieldId: f.id,
        label: f.label,
        type: f.type,
        value: formData[f.id] ?? (f.type === "checkbox" ? false : ""),
      })),
    };

    try {
      await apiPost(`/api/public/forms/${encodeURIComponent(siteId || "default")}/${encodeURIComponent(block.id)}`, {
        data: Object.fromEntries(submission.answers.map((a) => [a.label || a.fieldId, a.value])),
        answers: submission.answers,
        formTitle: title,
      });
    } catch (err) {
      console.warn("Form submit API notice:", err.message);
    }

    setResponses((prev) => [submission, ...prev]);
    setIsSubmitting(false);
    setIsSubmitted(true);
  };

  // Reset form to fill another response
  const handleResetForm = () => {
    setFormData({});
    setErrors({});
    setIsSubmitted(false);
  };

  // Apply a template preset
  const handleApplyPreset = (preset) => {
    onUpdate((b) => ({
      ...b,
      title: preset.title,
      description: preset.description,
      submitText: preset.submitText,
      buttonColor: preset.buttonColor,
      fields: preset.fields,
    }));
  };

  // Add a new field
  const handleAddField = (type = "text") => {
    const newField = {
      id: "f_" + Date.now(),
      type,
      label: type === "select" ? "Select Option" : type === "textarea" ? "Comments" : "New Field",
      placeholder: "Enter value...",
      options: type === "select" ? ["Option 1", "Option 2", "Option 3"] : undefined,
      required: false,
    };
    onUpdate((b) => ({
      ...b,
      fields: [...(b.fields || fields), newField],
    }));
  };

  // Delete a field
  const handleDeleteField = (fieldId) => {
    onUpdate((b) => ({
      ...b,
      fields: (b.fields || fields).filter((f) => f.id !== fieldId),
    }));
  };

  // Update a field's properties
  const handleUpdateField = (fieldId, patch) => {
    onUpdate((b) => ({
      ...b,
      fields: (b.fields || fields).map((f) => (f.id === fieldId ? { ...f, ...patch } : f)),
    }));
  };

  // Export submissions to CSV
  const handleExportCSV = () => {
    if (responses.length === 0) return;
    const headers = ["Submission Date", ...fields.map((f) => f.label)];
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
      setResponses([]);
      if (getStoredAccessToken() && siteId) {
        apiDelete(`/api/forms/${encodeURIComponent(siteId)}/forms/${encodeURIComponent(block.id)}/submissions`).catch(() => {});
      }
    }
  };

  return (
    <div className="relative w-full py-10 px-4 sm:px-8">
      {/* Editor Top Control Bar (Only in Editor Mode) */}
      {!previewMode && (
        <div className="max-w-2xl mx-auto mb-6 flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-2xl bg-white/95 backdrop-blur-md border border-slate-200 shadow-sm">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-purple-100 text-purple-700 text-xs font-bold">
              <FileText className="w-3.5 h-3.5" /> Form Filling Section
            </span>
            <span className="text-xs text-slate-400">·</span>
            <button
              type="button"
              onClick={() => setShowResponses(true)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition-colors"
            >
              <Eye className="w-3.5 h-3.5 text-slate-500" />
              <span>Responses</span>
              <span className="px-1.5 py-0.2 rounded-full bg-blue-600 text-white text-[10px] font-bold">
                {responses.length}
              </span>
            </button>
          </div>

          <div className="flex items-center gap-1.5">
            {/* Template Presets Dropdown */}
            <div className="relative group/preset">
              <button
                type="button"
                className="px-2.5 py-1 rounded-lg border border-slate-200 hover:border-slate-300 text-slate-600 text-xs font-medium flex items-center gap-1"
                title="Choose form template preset"
              >
                <span>Templates</span>
                <ChevronDown className="w-3 h-3 text-slate-400" />
              </button>
              <div className="absolute right-0 top-full mt-1 w-52 bg-white rounded-xl shadow-xl border border-slate-200 py-1 z-30 hidden group-hover/preset:block animate-in fade-in zoom-in-95 duration-100">
                <div className="px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Switch Form Template
                </div>
                {FORM_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => handleApplyPreset(preset)}
                    className="w-full text-left px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 flex items-center justify-between"
                  >
                    <span>{preset.name}</span>
                    {preset.title === title && <Check className="w-3.5 h-3.5 text-blue-600" />}
                  </button>
                ))}
              </div>
            </div>

            {/* Customize Fields Modal Button */}
            <button
              type="button"
              onClick={() => setShowSettings(!showSettings)}
              className={`p-1.5 rounded-lg border transition-colors flex items-center gap-1 text-xs font-semibold ${
                showSettings
                  ? "bg-blue-50 border-blue-300 text-blue-600"
                  : "border-slate-200 hover:border-slate-300 text-slate-600 hover:bg-slate-50"
              }`}
              title="Customize Form Fields & Colors"
            >
              <Sliders className="w-3.5 h-3.5" />
              <span>Customize</span>
            </button>
          </div>
        </div>
      )}

      {/* Editor Settings Drawer / Popover */}
      {!previewMode && showSettings && (
        <div className="max-w-2xl mx-auto mb-8 p-5 rounded-2xl bg-white border border-slate-200 shadow-xl space-y-4 animate-in fade-in duration-150">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <h4 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
              <Sliders className="w-4 h-4 text-blue-600" /> Form Builder &amp; Fields Setup
            </h4>
            <button
              type="button"
              onClick={() => setShowSettings(false)}
              className="text-slate-400 hover:text-slate-700"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Submit Button Label</label>
              <input
                type="text"
                value={submitText}
                onChange={(e) => onUpdate((b) => ({ ...b, submitText: e.target.value }))}
                className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-xs outline-none focus:border-blue-500"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Button Colour</label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={buttonColor}
                  onChange={(e) => onUpdate((b) => ({ ...b, buttonColor: e.target.value }))}
                  className="w-8 h-8 rounded-lg cursor-pointer border border-slate-200 p-0.5"
                />
                <input
                  type="text"
                  value={buttonColor}
                  onChange={(e) => onUpdate((b) => ({ ...b, buttonColor: e.target.value }))}
                  className="flex-1 px-3 py-1.5 border border-slate-200 rounded-lg text-xs font-mono outline-none focus:border-blue-500"
                />
              </div>
            </div>
          </div>

          {/* Form Fields List in Builder */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-bold text-slate-700">Manage Fields ({fields.length})</label>
              {/* Add Field Dropdown / Buttons */}
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => handleAddField("text")}
                  className="px-2 py-0.5 rounded bg-blue-50 hover:bg-blue-100 text-blue-700 text-[11px] font-semibold"
                >
                  + Text
                </button>
                <button
                  type="button"
                  onClick={() => handleAddField("email")}
                  className="px-2 py-0.5 rounded bg-blue-50 hover:bg-blue-100 text-blue-700 text-[11px] font-semibold"
                >
                  + Email
                </button>
                <button
                  type="button"
                  onClick={() => handleAddField("select")}
                  className="px-2 py-0.5 rounded bg-blue-50 hover:bg-blue-100 text-blue-700 text-[11px] font-semibold"
                >
                  + Dropdown
                </button>
                <button
                  type="button"
                  onClick={() => handleAddField("textarea")}
                  className="px-2 py-0.5 rounded bg-blue-50 hover:bg-blue-100 text-blue-700 text-[11px] font-semibold"
                >
                  + Message
                </button>
                <button
                  type="button"
                  onClick={() => handleAddField("rating")}
                  className="px-2 py-0.5 rounded bg-blue-50 hover:bg-blue-100 text-blue-700 text-[11px] font-semibold"
                >
                  + Rating
                </button>
              </div>
            </div>

            <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
              {fields.map((field, idx) => (
                <div
                  key={field.id}
                  className="flex items-center gap-2 p-2 rounded-xl bg-slate-50 border border-slate-200 text-xs"
                >
                  <span className="w-5 h-5 rounded-full bg-slate-200 text-slate-600 flex items-center justify-center text-[10px] font-bold shrink-0">
                    {idx + 1}
                  </span>
                  <input
                    type="text"
                    value={field.label}
                    onChange={(e) => handleUpdateField(field.id, { label: e.target.value })}
                    className="flex-1 px-2.5 py-1 border border-slate-200 rounded-lg bg-white font-medium"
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

      {/* Main Interactive Form Card */}
      <div className="max-w-2xl mx-auto rounded-3xl bg-white/95 backdrop-blur-md border border-slate-200/80 shadow-xl overflow-hidden">
        {/* Form Header */}
        <div className="p-6 sm:p-8 pb-4 border-b border-slate-100">
          {!previewMode ? (
            <input
              type="text"
              value={title}
              onChange={(e) => onUpdate((b) => ({ ...b, title: e.target.value }))}
              placeholder="Form Heading Title"
              className="w-full text-2xl sm:text-3xl font-black text-slate-900 tracking-tight bg-transparent border-b border-transparent hover:border-slate-300 focus:border-blue-500 outline-none pb-1 transition-colors"
            />
          ) : (
            <h3 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">{title}</h3>
          )}

          {!previewMode ? (
            <input
              type="text"
              value={description}
              onChange={(e) => onUpdate((b) => ({ ...b, description: e.target.value }))}
              placeholder="Form description or instructions"
              className="w-full text-sm text-slate-500 mt-2 bg-transparent border-b border-transparent hover:border-slate-300 focus:border-blue-500 outline-none transition-colors"
            />
          ) : (
            description && <p className="text-sm text-slate-500 mt-2">{description}</p>
          )}
        </div>

        {/* Live Form Filling Container */}
        <div className="p-6 sm:p-8 pt-6">
          {isSubmitted ? (
            /* Animated Submission Success Confirmation Screen */
            <div className="py-12 flex flex-col items-center justify-center text-center animate-in zoom-in-95 duration-200">
              <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mb-4 shadow-lg shadow-emerald-500/20">
                <CheckCircle2 className="w-9 h-9" />
              </div>
              <h4 className="text-2xl font-black text-slate-900 tracking-tight">Form Submitted Successfully!</h4>
              <p className="text-sm text-slate-500 mt-2 max-w-md">
                Thank you for your response. Your submission has been securely recorded and our team will review it.
              </p>
              <button
                type="button"
                onClick={handleResetForm}
                className="mt-6 px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs flex items-center gap-2 shadow-md transition-all active:scale-95"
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
                    <label className="flex items-center justify-between text-xs font-bold text-slate-700">
                      <span>
                        {field.label}
                        {field.required && (
                          <span
                            className="text-rose-500 ml-1"
                            title="This field is required"
                          >
                            *
                          </span>
                        )}
                      </span>
                    </label>

                    {/* TEXT / TEL / EMAIL */}
                    {(field.type === "text" || field.type === "email" || field.type === "tel") && (
                      <input
                        type={field.type}
                        value={val}
                        onChange={(e) => handleInputChange(field.id, e.target.value)}
                        placeholder={field.placeholder || `Enter ${field.label.toLowerCase()}...`}
                        className={`w-full px-4 py-2.5 rounded-xl border text-sm text-slate-800 outline-none transition-all shadow-2xs ${
                          hasError
                            ? "border-rose-400 bg-rose-50/20 ring-1 ring-rose-400"
                            : "border-slate-200 bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10"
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
                        className={`w-full px-4 py-2.5 rounded-xl border text-sm text-slate-800 outline-none transition-all shadow-2xs resize-y ${
                          hasError
                            ? "border-rose-400 bg-rose-50/20 ring-1 ring-rose-400"
                            : "border-slate-200 bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10"
                        }`}
                      />
                    )}

                    {/* DROPDOWN / SELECT */}
                    {field.type === "select" && (
                      <select
                        value={val || (field.options?.[0] || "")}
                        onChange={(e) => handleInputChange(field.id, e.target.value)}
                        className={`w-full px-4 py-2.5 rounded-xl border text-sm text-slate-800 outline-none transition-all shadow-2xs bg-white ${
                          hasError
                            ? "border-rose-400 ring-1 ring-rose-400"
                            : "border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10"
                        }`}
                      >
                        <option value="" disabled>Select an option...</option>
                        {field.options?.map((opt, oIdx) => (
                          <option key={oIdx} value={opt}>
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
                              className="p-1 text-slate-300 hover:scale-110 transition-transform cursor-pointer"
                              title={`${star} Star${star > 1 ? "s" : ""}`}
                            >
                              <Star
                                className={`w-6 h-6 transition-colors ${
                                  isFilled ? "text-amber-400 fill-amber-400" : "text-slate-300"
                                }`}
                              />
                            </button>
                          );
                        })}
                        <span className="text-xs font-semibold text-slate-500 ml-2">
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
                        <span className="text-xs text-slate-700">{field.label}</span>
                      </label>
                    )}

                    {/* Error callout */}
                    {hasError && (
                      <div className="flex items-center gap-1 text-rose-500 text-xs mt-1 animate-in fade-in duration-100">
                        <AlertCircle className="w-3.5 h-3.5" />
                        <span>{errors[field.id]}</span>
                      </div>
                    )}
                  </div>
                );
              })}

              {/* Submit Button */}
              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  style={{ backgroundColor: buttonColor }}
                  className="w-full py-3.5 px-6 rounded-2xl text-white font-bold text-sm shadow-md hover:shadow-lg flex items-center justify-center gap-2 transition-all active:scale-[0.98] disabled:opacity-75 cursor-pointer"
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

      {/* Responses Modal (For Site Owner to View Submissions) */}
      {showResponses && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150">
          <div
            className="w-full max-w-2xl bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[85vh] animate-in zoom-in-95 duration-150"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
              <div>
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <FileText className="w-4 h-4 text-purple-600" /> Form Submissions ({responses.length})
                </h3>
                <p className="text-xs text-slate-500">Live responses submitted to "{title}"</p>
              </div>
              <div className="flex items-center gap-2">
                {responses.length > 0 && (
                  <>
                    <button
                      type="button"
                      onClick={handleExportCSV}
                      className="px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold flex items-center gap-1.5 shadow-2xs transition-colors"
                    >
                      <Download className="w-3.5 h-3.5 text-blue-600" /> Export CSV
                    </button>
                    <button
                      type="button"
                      onClick={handleClearResponses}
                      className="p-1.5 rounded-lg hover:bg-rose-50 text-slate-400 hover:text-rose-600 transition-colors"
                      title="Clear All Submissions"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </>
                )}
                <button
                  type="button"
                  onClick={() => setShowResponses(false)}
                  className="w-8 h-8 rounded-xl hover:bg-slate-200/60 text-slate-400 hover:text-slate-700 flex items-center justify-center"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Submissions List */}
            <div className="p-5 overflow-y-auto space-y-4 flex-1">
              {responses.length === 0 ? (
                <div className="py-12 flex flex-col items-center justify-center text-center text-slate-400">
                  <FileText className="w-10 h-10 text-slate-300 mb-2" />
                  <p className="font-semibold text-slate-600 text-sm">No responses yet</p>
                  <p className="text-xs text-slate-400 mt-1 max-w-sm">
                    Responses filled out by visitors or in preview mode will appear here in real-time.
                  </p>
                </div>
              ) : (
                responses.map((sub, idx) => (
                  <div
                    key={sub.id || idx}
                    className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 shadow-2xs space-y-2.5"
                  >
                    <div className="flex items-center justify-between text-xs pb-2 border-b border-slate-200/60">
                      <span className="font-bold text-slate-900">Submission #{responses.length - idx}</span>
                      <span className="text-[11px] font-mono text-slate-500">
                        {new Date(sub.submittedAt).toLocaleString()}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                      {sub.answers?.map((ans, aIdx) => (
                        <div key={aIdx} className="p-2 rounded-lg bg-white border border-slate-100">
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
            <div className="px-5 py-3 border-t border-slate-100 bg-slate-50 flex justify-end">
              <button
                type="button"
                onClick={() => setShowResponses(false)}
                className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition-all"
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