import React, { useState, useEffect, useRef } from "react";
import {
  X,
  Star,
  Sparkles,
  Bug,
  Lightbulb,
  Palette,
  Zap,
  MessageSquare,
  ShieldCheck,
  Send,
  Laptop,
  Check,
} from "lucide-react";
import { submitFeedback } from "@shared/utils/feedbackStore.js";
import {
  validateName,
  validateEmail,
  validateTextarea,
} from "@shared/utils/formValidation.js";
import FormFieldError, {
  getInputValidationClass,
} from "@shared/components/FormFieldError.jsx";

const CATEGORIES = [
  { id: "Feature Request", label: "Feature Request", icon: Lightbulb, iconColor: "text-amber-500" },
  { id: "Bug Report", label: "Bug Report", icon: Bug, iconColor: "text-rose-500" },
  { id: "UI & Design", label: "UI & Design", icon: Palette, iconColor: "text-purple-500" },
  { id: "Performance", label: "Performance", icon: Zap, iconColor: "text-blue-500" },
  { id: "General", label: "General Feedback", icon: MessageSquare, iconColor: "text-emerald-500" },
];

const RATING_LABELS = {
  1: "Needs significant improvement",
  2: "Encountered some obstacles",
  3: "Good, but could be better",
  4: "Very pleased with the experience",
  5: "Exceptional & state of the art!",
};

export default function FeedbackModal({ isOpen, onClose, currentUser = {}, onToast }) {
  const [submitting, setSubmitting] = useState(false);

  // Form states
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [category, setCategory] = useState("Feature Request");
  const [userName, setUserName] = useState(currentUser?.name || "");
  const [userEmail, setUserEmail] = useState(currentUser?.email || "");
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [touched, setTouched] = useState({});

  const nameRef = useRef(null);
  const emailRef = useRef(null);
  const titleRef = useRef(null);
  const messageRef = useRef(null);

  const errors = {
    userName: touched.userName && userName ? validateName(userName, "Your Name", 2, 80) : "",
    userEmail: touched.userEmail && userEmail ? validateEmail(userEmail) : "",
    title: touched.title ? validateName(title, "Subject / Summary", 3, 120) : "",
    message: touched.message ? validateTextarea(message, "Feedback", 5, 2000, true) : "",
  };

  // Keep user fields synced with currentUser prop
  useEffect(() => {
    if (currentUser?.name && !userName) setUserName(currentUser.name);
    if (currentUser?.email && !userEmail) setUserEmail(currentUser.email);
  }, [currentUser]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setTouched({
      userName: true,
      userEmail: true,
      title: true,
      message: true,
    });

    if (userName && userName.trim()) {
      const nameErr = validateName(userName, "Your Name", 2, 80);
      if (nameErr) {
        if (onToast) onToast(nameErr);
        nameRef.current?.focus();
        return;
      }
    }

    if (userEmail && userEmail.trim()) {
      const emailErr = validateEmail(userEmail);
      if (emailErr) {
        if (onToast) onToast(emailErr);
        emailRef.current?.focus();
        return;
      }
    }

    const titleErr = validateName(title, "Subject / Summary", 3, 120);
    if (titleErr) {
      if (onToast) onToast(titleErr);
      titleRef.current?.focus();
      return;
    }

    const msgErr = validateTextarea(message, "Feedback", 5, 2000, true);
    if (msgErr) {
      if (onToast) onToast(msgErr);
      messageRef.current?.focus();
      return;
    }

    setSubmitting(true);
    try {
      const deviceInfo = typeof window !== "undefined"
        ? `${window.innerWidth}x${window.innerHeight} • ${navigator.userAgent.includes("Edg") ? "Edge" : navigator.userAgent.includes("Chrome") ? "Chrome" : "Browser"}`
        : "Desktop";

      await submitFeedback({
        userName: userName.trim() || "Community User",
        userEmail: userEmail.trim() || "user@cms-platform.io",
        category,
        rating,
        title: title.trim(),
        message: message.trim(),
        deviceInfo,
      });

      setSubmitting(false);
      setTitle("");
      setMessage("");
      setTouched({});

      if (onToast) {
        onToast("Feedback sent to Super Admin! Thank you for helping us improve.");
      }
      onClose();
    } catch (err) {
      setSubmitting(false);
      if (onToast) onToast("Error submitting feedback. Please try again.");
    }
  };

  const activeStarCount = hoverRating || rating;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-5 bg-slate-950/45 backdrop-blur-md animate-in fade-in duration-150">
      {/* Claymorphic Modal Card */}
      <div
        className="relative w-full max-w-2xl bg-[#fafafa] rounded-[2rem] border-2 border-white/90 shadow-[0_24px_50px_-12px_rgba(15,23,42,0.22),0_8px_20px_-4px_rgba(15,23,42,0.1),inset_2.5px_2.5px_5px_rgba(255,255,255,0.95),inset_-2.5px_-2.5px_5px_rgba(15,23,42,0.04)] flex flex-col overflow-hidden text-slate-900 animate-in zoom-in-95 duration-150"
        role="dialog"
        aria-modal="true"
      >
        {/* Top Header: Generous breathing room, Clay Bubble & Badge */}
        <div className="px-6 sm:px-8 pt-6 pb-4 border-b border-slate-200/60 bg-gradient-to-b from-white to-[#fafafa] flex items-center justify-between">
          <div className="flex items-center gap-3.5">
            <div className="clay-bubble w-11 h-11 bg-gradient-to-tr from-amber-500 via-amber-400 to-orange-400 text-white flex items-center justify-center shrink-0 border-2 border-white/90 shadow-[0_6px_16px_-2px_rgba(245,158,11,0.4),inset_2px_2px_4px_rgba(255,255,255,0.7),inset_-2px_-2px_4px_rgba(0,0,0,0.15)]">
              <Sparkles className="w-5 h-5 drop-shadow-xs" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 tracking-tight">
                  Share Your Feedback
                </h2>
                <span className="clay-pill px-2.5 py-0.5 bg-amber-50 text-amber-800 border border-amber-200/80 font-bold text-[10px] tracking-wide uppercase flex items-center gap-1 shadow-xs">
                  <ShieldCheck className="w-3 h-3 text-amber-700" /> Super Admin
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                Your suggestions, bug reports, and ideas route directly to the platform leadership team.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="clay-btn w-9 h-9 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-800 cursor-pointer transition-all active:scale-95"
            title="Close dialog"
            aria-label="Close dialog"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Scrollable Body: Form Only */}
        <div className="flex-1 overflow-y-auto px-6 sm:px-8 py-5 max-h-[76vh]">
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* 1. Tactile Clay Star Rating Card (Zero clipping, generous padding) */}
            <div className="clay-card-tinted bg-gradient-to-br from-amber-50/70 via-white to-amber-50/40 p-5 text-center space-y-2.5 border-2 border-white/90 shadow-[0_8px_20px_-4px_rgba(245,158,11,0.12),inset_2px_2px_4px_rgba(255,255,255,0.95),inset_-2px_-2px_4px_rgba(245,158,11,0.06)]">
              <span className="text-[11px] font-extrabold uppercase tracking-widest text-amber-900/80 block">
                How would you rate your platform experience?
              </span>

              {/* 5-Star Clay Track */}
              <div className="inline-flex items-center justify-center gap-2.5 p-2 rounded-2xl bg-white/80 border border-amber-100 shadow-[inset_1.5px_1.5px_3px_rgba(15,23,42,0.04),inset_-1.5px_-1.5px_3px_rgba(255,255,255,0.9)]">
                {[1, 2, 3, 4, 5].map((starVal) => {
                  const isFilled = starVal <= activeStarCount;
                  return (
                    <button
                      key={starVal}
                      type="button"
                      onClick={() => setRating(starVal)}
                      onMouseEnter={() => setHoverRating(starVal)}
                      onMouseLeave={() => setHoverRating(0)}
                      className="p-1 rounded-xl transition-all duration-150 hover:scale-120 active:scale-90 cursor-pointer focus:outline-none"
                      title={`${starVal} Star - ${RATING_LABELS[starVal]}`}
                    >
                      <Star
                        className={`w-7 h-7 sm:w-8 sm:h-8 transition-colors ${
                          isFilled
                            ? "fill-amber-400 text-amber-500 drop-shadow-[0_3px_8px_rgba(251,191,36,0.55)]"
                            : "text-slate-300 fill-slate-100/70 hover:text-amber-300"
                        }`}
                      />
                    </button>
                  );
                })}
              </div>

              {/* Responsive Rating Pill */}
              <div className="pt-0.5">
                <span className="clay-pill inline-block px-3.5 py-1 text-xs font-bold text-amber-900 bg-white/90 border border-amber-200/80 shadow-xs">
                  ★ {activeStarCount} • {RATING_LABELS[activeStarCount]}
                </span>
              </div>
            </div>

            {/* 2. Feedback Category (Tactile Clay Pill Chips) */}
            <div>
              <label className="block text-[11px] font-extrabold text-slate-700 uppercase tracking-wider mb-2">
                Select Category
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {CATEGORIES.map((cat) => {
                  const isSelected = category === cat.id;
                  const IconComp = cat.icon;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setCategory(cat.id)}
                      className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-2xl text-xs font-bold transition-all duration-150 cursor-pointer text-left ${
                        isSelected
                          ? "bg-slate-900 text-white border border-slate-900 shadow-[0_6px_16px_-3px_rgba(15,23,42,0.35),inset_2px_2px_3px_rgba(255,255,255,0.25),inset_-2px_-2px_3px_rgba(0,0,0,0.4)] translate-y-0.5"
                          : "clay-btn bg-white text-slate-700 hover:text-slate-950 hover:bg-slate-50 border-white/80"
                      }`}
                    >
                      <IconComp
                        className={`w-4 h-4 shrink-0 ${
                          isSelected ? "text-amber-400" : cat.iconColor
                        }`}
                      />
                      <span className="truncate">{cat.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 3. User Identity Row (Tactile Clay Insets) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Your Name
                </label>
                <input
                  ref={nameRef}
                  type="text"
                  value={userName}
                  onChange={(e) => setUserName(e.target.value)}
                  onBlur={() => setTouched((p) => ({ ...p, userName: true }))}
                  placeholder="e.g. Sarah Connor"
                  className={getInputValidationClass(
                    errors.userName,
                    touched.userName && !errors.userName && userName,
                    "clay-inset w-full px-4 py-2.5 rounded-2xl text-xs font-medium text-slate-900 focus:outline-none focus:bg-white transition-all placeholder:text-slate-400"
                  )}
                />
                <FormFieldError error={errors.userName} />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Email Address
                </label>
                <input
                  ref={emailRef}
                  type="email"
                  value={userEmail}
                  onChange={(e) => setUserEmail(e.target.value)}
                  onBlur={() => setTouched((p) => ({ ...p, userEmail: true }))}
                  placeholder="e.g. sarah@domain.com"
                  className={getInputValidationClass(
                    errors.userEmail,
                    touched.userEmail && !errors.userEmail && userEmail,
                    "clay-inset w-full px-4 py-2.5 rounded-2xl text-xs font-medium text-slate-900 focus:outline-none focus:bg-white transition-all placeholder:text-slate-400"
                  )}
                />
                <FormFieldError error={errors.userEmail} />
              </div>
            </div>

            {/* 4. Subject / Summary */}
            <div>
              <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Subject / Summary <span className="text-rose-500">*</span>
              </label>
              <input
                ref={titleRef}
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                onBlur={() => setTouched((p) => ({ ...p, title: true }))}
                placeholder="e.g. Feature request for custom palette tokens"
                className={getInputValidationClass(
                  errors.title,
                  touched.title && !errors.title,
                  "clay-inset w-full px-4 py-2.5 rounded-2xl text-xs font-semibold text-slate-900 focus:outline-none focus:bg-white transition-all placeholder:text-slate-400"
                )}
              />
              <FormFieldError error={errors.title} />
            </div>

            {/* 5. Detailed Feedback */}
            <div>
              <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Detailed Feedback <span className="text-rose-500">*</span>
              </label>
              <textarea
                ref={messageRef}
                rows={4}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                onBlur={() => setTouched((p) => ({ ...p, message: true }))}
                placeholder="Tell us what worked well, what was confusing, or what new feature you'd love to see (min 5 characters)..."
                className={getInputValidationClass(
                  errors.message,
                  touched.message && !errors.message,
                  "clay-inset w-full p-4 rounded-2xl text-xs font-medium text-slate-900 focus:outline-none focus:bg-white transition-all resize-none placeholder:text-slate-400 leading-relaxed"
                )}
              />
              <FormFieldError error={errors.message} />
            </div>

            {/* 6. Footer Actions: Clay Tactile Buttons */}
            <div className="pt-3 flex flex-col sm:flex-row items-center justify-between gap-3.5 border-t border-slate-200/70">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-400">
                <Laptop className="w-3.5 h-3.5 text-slate-400" />
                <span>Auto-routed to Super Admin telemetry console</span>
              </div>

              <div className="flex items-center gap-2.5 w-full sm:w-auto">
                <button
                  type="button"
                  onClick={onClose}
                  className="clay-btn flex-1 sm:flex-none px-5 py-2.5 rounded-2xl text-xs font-bold text-slate-600 hover:text-slate-900 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="clay-btn-amber flex-1 sm:flex-none flex items-center justify-center gap-2 px-6 py-2.5 rounded-2xl font-extrabold text-xs text-white shadow-lg cursor-pointer disabled:opacity-50"
                >
                  <Send className="w-3.5 h-3.5 text-white" />
                  <span>{submitting ? "Transmitting..." : "Submit Feedback"}</span>
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
