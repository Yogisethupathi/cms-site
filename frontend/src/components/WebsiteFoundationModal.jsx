import React, { useEffect, useState, useRef } from "react";
import { createPortal } from "react-dom";
import {
  X,
  Sparkles,
  ShoppingBag,
  Globe,
  ArrowRight,
  ArrowLeft,
  Check,
  User,
  Mail,
  Lock,
  Eye,
  EyeOff,
  UserCheck,
  KeyRound,
  AlertCircle,
} from "lucide-react";
import {
  signUpUser,
  loginAdmin,
  getCurrentUser,
} from "../utils/adminAuth.js";
import { toast } from "../utils/toast.js";
import {
  validateName,
  validateEmail,
  validatePassword,
  validateConfirmPassword,
} from "@shared/utils/formValidation.js";
import FormFieldError, {
  PasswordStrengthMeter,
  getInputValidationClass,
} from "@shared/components/FormFieldError.jsx";
import ForgotPasswordFlow from "./auth/ForgotPasswordFlow.jsx";

/**
 * WebsiteFoundationModal
 * 
 * Clean, high-contrast modal dialog rendered via React Portal directly into document.body.
 * Step 1: Selection of Foundation (E-Commerce vs Professional).
 * Step 2: Sign Up & Sign In Gate - Enforces authentication so user can enter the application
 *         only after signing up or signing in.
 */
export default function WebsiteFoundationModal({
  isOpen,
  onClose,
  onSelectType,
  onStartBlank,
  onViewAll,
  currentUser: propUser,
  onAuthSuccess,
}) {
  const [mounted, setMounted] = useState(false);
  const [step, setStep] = useState("select"); // "select" | "auth"
  const [selectedFoundation, setSelectedFoundation] = useState("ecommerce"); // "ecommerce" | "professional" | "blank" | "all"
  const [authTab, setAuthTab] = useState("signup"); // "signup" | "signin"
  const [forgotPasswordMode, setForgotPasswordMode] = useState(false);

  // Auth Form State
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [role, setRole] = useState("Site Creator");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [touched, setTouched] = useState({});

  const nameInputRef = useRef(null);
  const emailInputRef = useRef(null);
  const passwordInputRef = useRef(null);
  const confirmPasswordInputRef = useRef(null);

  const errors = {
    name: authTab === "signup" && touched.name ? validateName(name, "Full Name", 2, 80) : "",
    email: touched.email ? validateEmail(email) : "",
    password: touched.password
      ? authTab === "signup"
        ? validatePassword(password, 6, true)
        : !password
        ? "Password is required"
        : ""
      : "",
    confirmPassword:
      authTab === "signup" && touched.confirmPassword
        ? validateConfirmPassword(password, confirmPassword)
        : "",
  };

  useEffect(() => {
    setMounted(true);
  }, []);

  // Reset state whenever modal is opened/closed
  useEffect(() => {
    if (isOpen) {
      setStep("select");
      setAuthTab("signup");
      setForgotPasswordMode(false);
      setErrorMessage("");
      setPassword("");
      setConfirmPassword("");
    }
  }, [isOpen]);

  // Lock background scrolling and trap Escape key when modal is open
  useEffect(() => {
    if (!isOpen) return;

    const originalOverflowBody = document.body.style.overflow;
    const originalOverflowHtml = document.documentElement.style.overflow;
    const originalPaddingRight = document.body.style.paddingRight;

    // Compensate for scrollbar disappearance to prevent page content jumping
    const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;
    if (scrollbarWidth > 0) {
      document.body.style.paddingRight = `${scrollbarWidth}px`;
    }
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";

    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        onClose();
      }
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = originalOverflowBody;
      document.documentElement.style.overflow = originalOverflowHtml;
      document.body.style.paddingRight = originalPaddingRight;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen || !mounted || typeof document === "undefined") {
    return null;
  }

  const effectiveUser = propUser || getCurrentUser();
  const isAuthenticated = effectiveUser && !effectiveUser.isGuest;

  // Handler when user selects either block
  const handleSelectFoundation = (type) => {
    setSelectedFoundation(type);

    // If user is already authenticated, allow immediate entry into application
    if (isAuthenticated) {
      if (type === "blank" && onStartBlank) {
        onStartBlank(effectiveUser);
      } else if (type === "all" && onViewAll) {
        onViewAll(effectiveUser);
      } else {
        onSelectType(type, effectiveUser);
      }
      return;
    }

    // Unauthenticated: gate entry behind Sign Up / Sign In
    setStep("auth");
    setAuthTab("signup");
    setErrorMessage("");
  };

  // Execute entry into application after successful authentication
  const completeEntry = (user) => {
    const targetType = selectedFoundation;
    if (targetType === "blank" && onStartBlank) {
      onStartBlank(user);
    } else if (targetType === "all" && onViewAll) {
      onViewAll(user);
    } else {
      onSelectType(targetType, user);
    }
  };

  // Handler for Auth Form Submit
  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage("");

    if (authTab === "signup") {
      setTouched({ name: true, email: true, password: true, confirmPassword: true });
      const nameErr = validateName(name, "Full Name", 2, 80);
      const emailErr = validateEmail(email);
      const passErr = validatePassword(password, 6, true);
      const confirmErr = validateConfirmPassword(password, confirmPassword);

      if (nameErr) {
        setErrorMessage(nameErr);
        nameInputRef.current?.focus();
        return;
      }
      if (emailErr) {
        setErrorMessage(emailErr);
        emailInputRef.current?.focus();
        return;
      }
      if (passErr) {
        setErrorMessage(passErr);
        passwordInputRef.current?.focus();
        return;
      }
      if (confirmErr) {
        setErrorMessage(confirmErr);
        confirmPasswordInputRef.current?.focus();
        return;
      }

      setIsLoading(true);
      try {
        const res = await signUpUser({
          name: name.trim(),
          email: email.trim().toLowerCase(),
          password,
          role,
        });

        if (res.success && res.user) {
          toast.success(`Account created! Welcome, ${res.user.name}!`);
          if (onAuthSuccess) onAuthSuccess(res.user);
          completeEntry(res.user);
        } else {
          setErrorMessage(res.error || "Sign up failed. Please try another email.");
        }
      } catch (err) {
        setErrorMessage(err.message || "Registration error occurred.");
      } finally {
        setIsLoading(false);
      }
    } else {
      // Sign In mode
      setTouched({ email: true, password: true });
      const emailErr = validateEmail(email);
      if (emailErr) {
        setErrorMessage(emailErr);
        emailInputRef.current?.focus();
        return;
      }
      if (!password.trim()) {
        setErrorMessage("Please enter your password.");
        passwordInputRef.current?.focus();
        return;
      }

      setIsLoading(true);
      try {
        const res = await loginAdmin({
          email: email.trim().toLowerCase(),
          password,
          remember: rememberMe,
        });

        if (res.success && res.user) {
          toast.success(`Welcome back, ${res.user.name}!`);
          if (onAuthSuccess) onAuthSuccess(res.user);
          completeEntry(res.user);
        } else {
          setErrorMessage(res.error || "Invalid credentials. Please verify your email & password.");
        }
      } catch (err) {
        setErrorMessage(err.message || "Sign in error occurred.");
      } finally {
        setIsLoading(false);
      }
    }
  };

  const getFoundationDetails = () => {
    if (selectedFoundation === "ecommerce") {
      return {
        name: "E-Commerce Website",
        badge: "🛍️ E-Commerce Website",
        color: "text-emerald-700 bg-emerald-50 border-emerald-200",
        pill: "bg-emerald-600 text-white",
        desc: "Product catalogs, shopping cart drawer, order tracking, and checkout.",
      };
    }
    if (selectedFoundation === "professional") {
      return {
        name: "Professional Website",
        badge: "🏢 Professional Website",
        color: "text-blue-700 bg-blue-50 border-blue-200",
        pill: "bg-blue-600 text-white",
        desc: "Corporate showcase, healthcare & dental, restaurants, agencies, and portfolios.",
      };
    }
    if (selectedFoundation === "blank") {
      return {
        name: "Blank Canvas",
        badge: "✨ Blank Canvas",
        color: "text-purple-700 bg-purple-50 border-purple-200",
        pill: "bg-purple-600 text-white",
        desc: "Clean layout to construct your website from scratch.",
      };
    }
    return {
      name: "Template Catalog",
      badge: "🌐 Template Catalog",
      color: "text-slate-700 bg-slate-50 border-slate-200",
      pill: "bg-slate-900 text-white",
      desc: "Full collection of curated website foundations.",
    };
  };

  const foundationInfo = getFoundationDetails();

  return createPortal(
    <div
      className="fixed inset-0 z-[1000000] overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="foundation-modal-title"
    >
      {/* ── 1. SOLID FULL-VIEWPORT BACKDROP OVERLAY ── */}
      <div
        onClick={onClose}
        className="fixed inset-0 bg-slate-950/75 backdrop-blur-sm transition-opacity duration-200 pointer-events-auto"
        aria-hidden="true"
      />

      {/* ── 2. CENTERING CONTAINER ── */}
      <div className="min-h-full flex items-center justify-center p-2 sm:p-3 pointer-events-none">
        
        {/* ── 3. MODAL DIALOG CONTAINER (100% OPAQUE SOLID BACKGROUND) ── */}
        <div
          onClick={(e) => e.stopPropagation()}
          className={`relative z-10 w-full ${
            step === "auth" ? "max-w-md" : "max-w-3xl"
          } bg-white rounded-2xl border border-slate-200/90 shadow-[0_25px_60px_-15px_rgba(15,23,42,0.35),0_0_1px_1px_rgba(15,23,42,0.06)] flex flex-col max-h-[min(94vh,600px)] overflow-hidden pointer-events-auto animate-in zoom-in-95 fade-in duration-200 text-left select-none transition-all`}
          style={{ backgroundColor: "#ffffff" }}
        >
          {/* ───────────────────────────────────────────────────────────
              STEP 1: SELECT FOUNDATION (THE TWO BLOCKS)
             ─────────────────────────────────────────────────────────── */}
          {step === "select" && (
            <>
              {/* Sticky Header with Title and Close Button */}
              <div
                className="relative px-5 sm:px-6 pt-3.5 pb-2.5 border-b border-slate-100 flex items-start justify-between gap-3 bg-white z-20 shrink-0"
                style={{ backgroundColor: "#ffffff" }}
              >
                <div>
                  <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-slate-100 border border-slate-200/80 text-[10px] font-bold uppercase tracking-wider text-slate-700 shadow-2xs mb-0.5">
                    <Sparkles className="w-3 h-3 text-amber-500" />
                    <span>Website Builder Setup</span>
                  </div>
                  <h2
                    id="foundation-modal-title"
                    className="text-base sm:text-lg font-bold text-slate-950 tracking-tight leading-snug"
                  >
                    Choose Your Website Foundation
                  </h2>
                  <p className="text-[11px] sm:text-xs text-slate-500 mt-0.5 max-w-lg leading-normal">
                    Select the foundation tailored to your business model to enter your builder workspace.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close dialog"
                  className="w-7 h-7 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-900 flex items-center justify-center transition-all cursor-pointer shadow-2xs shrink-0 focus:outline-none focus:ring-2 focus:ring-slate-400"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Scrollable Selection Cards Body */}
              <div
                className="overflow-y-auto px-4 sm:px-5 py-3 space-y-3 flex-1 bg-white overscroll-contain"
                style={{ backgroundColor: "#ffffff" }}
              >
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-3.5 items-stretch">
                  
                  {/* ── CARD 1: E-COMMERCE WEBSITE ── */}
                  <div
                    tabIndex={0}
                    role="button"
                    aria-label="Select E-Commerce Website Foundation"
                    onClick={() => handleSelectFoundation("ecommerce")}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        handleSelectFoundation("ecommerce");
                      }
                    }}
                    className="group relative rounded-xl border border-slate-200 bg-white hover:border-emerald-500 hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 p-3 sm:p-3.5 flex flex-col justify-between text-left cursor-pointer focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    style={{ backgroundColor: "#ffffff" }}
                  >
                    <div>
                      {/* Icon & Category Badge Row */}
                      <div className="flex items-center justify-between gap-2">
                        <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center shadow-2xs group-hover:bg-emerald-600 group-hover:text-white transition-colors duration-200 shrink-0">
                          <ShoppingBag className="w-4 h-4" />
                        </div>
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full shadow-2xs">
                          🛍️ Online Store
                        </span>
                      </div>

                      {/* Heading & Supporting Text */}
                      <h3 className="text-sm sm:text-base font-bold text-slate-950 group-hover:text-emerald-700 transition-colors mt-2">
                        E-Commerce Website
                      </h3>
                      <p className="text-[11px] text-slate-600 mt-1 leading-snug">
                        Sell physical & digital goods with catalogs, cart drawer, checkout & order tracking.
                      </p>

                      {/* Feature List */}
                      <div className="mt-2.5 pt-2 border-t border-slate-100 space-y-1.5">
                        <div className="text-[9px] font-bold uppercase tracking-wider text-slate-400">
                          Included Capabilities
                        </div>
                        <ul className="space-y-1 text-[11px] text-slate-700">
                          <li className="flex items-center gap-1.5">
                            <span className="w-3.5 h-3.5 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                              <Check className="w-2 h-2 stroke-[3]" />
                            </span>
                            <span className="font-medium">Product catalog & variants (sizes, stock)</span>
                          </li>
                          <li className="flex items-center gap-1.5">
                            <span className="w-3.5 h-3.5 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                              <Check className="w-2 h-2 stroke-[3]" />
                            </span>
                            <span className="font-medium">Cart drawer & instant checkout flow</span>
                          </li>
                          <li className="flex items-center gap-1.5">
                            <span className="w-3.5 h-3.5 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                              <Check className="w-2 h-2 stroke-[3]" />
                            </span>
                            <span className="font-medium">Customer accounts, order tracking & receipts</span>
                          </li>
                          <li className="flex items-center gap-1.5">
                            <span className="w-3.5 h-3.5 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                              <Check className="w-2 h-2 stroke-[3]" />
                            </span>
                            <span className="font-medium">Discount coupon codes & currency formatters</span>
                          </li>
                        </ul>
                      </div>
                    </div>

                    {/* Browse Action Button */}
                    <div className="mt-2.5 pt-2 border-t border-slate-100">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleSelectFoundation("ecommerce");
                        }}
                        className="w-full py-1.5 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-xs hover:shadow-sm transition-all flex items-center justify-center gap-1.5 group-hover:scale-[1.01] active:scale-[0.99] cursor-pointer"
                      >
                        <span>Browse E-Commerce & Sign Up</span>
                        <ArrowRight className="w-3 h-3 transition-transform group-hover:translate-x-1" />
                      </button>
                    </div>
                  </div>

                  {/* ── CARD 2: PROFESSIONAL WEBSITE ── */}
                  <div
                    tabIndex={0}
                    role="button"
                    aria-label="Select Professional Website Foundation"
                    onClick={() => handleSelectFoundation("professional")}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        handleSelectFoundation("professional");
                      }
                    }}
                    className="group relative rounded-xl border border-slate-200 bg-white hover:border-blue-500 hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 p-3 sm:p-3.5 flex flex-col justify-between text-left cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-500"
                    style={{ backgroundColor: "#ffffff" }}
                  >
                    <div>
                      {/* Icon & Category Badge Row */}
                      <div className="flex items-center justify-between gap-2">
                        <div className="w-8 h-8 rounded-lg bg-blue-100 text-blue-700 flex items-center justify-center shadow-2xs group-hover:bg-blue-600 group-hover:text-white transition-colors duration-200 shrink-0">
                          <Globe className="w-4 h-4" />
                        </div>
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold text-blue-800 bg-blue-50 border border-blue-200 px-2 py-0.5 rounded-full shadow-2xs">
                          🏢 Brand & Services
                        </span>
                      </div>

                      {/* Heading & Supporting Text */}
                      <h3 className="text-sm sm:text-base font-bold text-slate-950 group-hover:text-blue-700 transition-colors mt-2">
                        Professional Website
                      </h3>
                      <p className="text-[11px] text-slate-600 mt-1 leading-snug">
                        Crafted for credibility. Showcase companies, clinic & health, dining, or portfolios.
                      </p>

                      {/* Feature List */}
                      <div className="mt-2.5 pt-2 border-t border-slate-100 space-y-1.5">
                        <div className="text-[9px] font-bold uppercase tracking-wider text-slate-400">
                          Included Capabilities
                        </div>
                        <ul className="space-y-1 text-[11px] text-slate-700">
                          <li className="flex items-center gap-1.5">
                            <span className="w-3.5 h-3.5 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center shrink-0">
                              <Check className="w-2 h-2 stroke-[3]" />
                            </span>
                            <span className="font-medium">High-impact corporate & service hero sections</span>
                          </li>
                          <li className="flex items-center gap-1.5">
                            <span className="w-3.5 h-3.5 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center shrink-0">
                              <Check className="w-2 h-2 stroke-[3]" />
                            </span>
                            <span className="font-medium">Specialty clinic, dining & SaaS feature layouts</span>
                          </li>
                          <li className="flex items-center gap-1.5">
                            <span className="w-3.5 h-3.5 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center shrink-0">
                              <Check className="w-2 h-2 stroke-[3]" />
                            </span>
                            <span className="font-medium">Lead generation forms, maps & booking CTAs</span>
                          </li>
                          <li className="flex items-center gap-1.5">
                            <span className="w-3.5 h-3.5 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center shrink-0">
                              <Check className="w-2 h-2 stroke-[3]" />
                            </span>
                            <span className="font-medium">Client testimonials, case studies & team rosters</span>
                          </li>
                        </ul>
                      </div>
                    </div>

                    {/* Browse Action Button */}
                    <div className="mt-2.5 pt-2 border-t border-slate-100">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleSelectFoundation("professional");
                        }}
                        className="w-full py-1.5 px-3 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs shadow-xs hover:shadow-sm transition-all flex items-center justify-center gap-1.5 group-hover:scale-[1.01] active:scale-[0.99] cursor-pointer"
                      >
                        <span>Browse Professional & Sign Up</span>
                        <ArrowRight className="w-3 h-3 transition-transform group-hover:translate-x-1" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* ── 4. FOOTER / SECONDARY SHORTCUTS ── */}
              <div
                className="px-4 sm:px-5 py-2.5 bg-slate-50 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 z-20 shrink-0"
                style={{ backgroundColor: "#f8fafc" }}
              >
                <div className="flex items-center gap-1.5">
                  <span>Prefer starting from scratch?</span>
                  <button
                    type="button"
                    onClick={() => handleSelectFoundation("blank")}
                    className="font-bold text-slate-800 hover:text-slate-950 underline underline-offset-2 cursor-pointer transition-colors"
                  >
                    Start with Blank Canvas
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => handleSelectFoundation("all")}
                  className="font-bold text-blue-600 hover:text-blue-800 flex items-center gap-1 cursor-pointer transition-colors"
                >
                  <span>Explore all 20+ templates</span>
                  <ArrowRight className="w-3 h-3" />
                </button>
              </div>
            </>
          )}

          {/* ───────────────────────────────────────────────────────────
              STEP 2: SIGN UP / SIGN IN GATE
              "user can enter the application only after sign in and up"
             ─────────────────────────────────────────────────────────── */}
          {step === "auth" && (
            <div className="flex flex-col flex-1 overflow-hidden bg-white">
              {/* Header with Back button and Close button */}
              <div
                className="px-6 sm:px-8 pt-6 pb-4 border-b border-slate-100 flex items-center justify-between gap-4 bg-white shrink-0"
                style={{ backgroundColor: "#ffffff" }}
              >
                <button
                  type="button"
                  onClick={() => setStep("select")}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-950 transition-colors p-1 -ml-1 rounded-lg hover:bg-slate-100 cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Change Foundation</span>
                </button>

                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close dialog"
                  className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-900 flex items-center justify-center transition-all cursor-pointer shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Scrollable Form Body */}
              <div
                className="overflow-y-auto px-6 sm:px-8 py-5 space-y-4 flex-1 bg-white overscroll-contain"
                style={{ backgroundColor: "#ffffff" }}
              >
                {/* Selected Foundation Badge */}
                <div className="flex items-center justify-between gap-2 p-2.5 rounded-xl border bg-slate-50 border-slate-200/80">
                  <div className="flex items-center gap-2">
                    <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${foundationInfo.color}`}>
                      {foundationInfo.badge}
                    </span>
                    <span className="text-xs font-medium text-slate-600 hidden sm:inline truncate max-w-xs">
                      Ready to customize in builder
                    </span>
                  </div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Step 2 of 2
                  </span>
                </div>

                {/* Title & Prompt */}
                <div>
                  <h3 className="text-xl sm:text-2xl font-black text-slate-950 tracking-tight">
                    {authTab === "signup" ? "Create Account to Enter Application" : "Sign In to Enter Application"}
                  </h3>
                  <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                    {authTab === "signup"
                      ? "Create your free account below to launch the website builder, templates, and save your progress."
                      : "Sign in with your registered account to access your websites and open the builder."}
                  </p>
                </div>

                {/* Segmented Tactile Tab Switcher */}
                <div className="flex p-1 bg-slate-100 rounded-xl gap-1 border border-slate-200/70">
                  <button
                    type="button"
                    onClick={() => {
                      setAuthTab("signup");
                      setForgotPasswordMode(false);
                      setErrorMessage("");
                    }}
                    className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                      authTab === "signup" && !forgotPasswordMode
                        ? "bg-white text-slate-950 shadow-xs"
                        : "text-slate-600 hover:text-slate-950"
                    }`}
                  >
                    Sign Up Free
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setAuthTab("signin");
                      setForgotPasswordMode(false);
                      setErrorMessage("");
                    }}
                    className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                      authTab === "signin" && !forgotPasswordMode
                        ? "bg-white text-slate-950 shadow-xs"
                        : "text-slate-600 hover:text-slate-950"
                    }`}
                  >
                    Sign In
                  </button>
                </div>

                {/* Error Banner */}
                {errorMessage && (
                  <div className="flex items-center gap-2 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs animate-in fade-in duration-150">
                    <AlertCircle className="w-4 h-4 shrink-0 text-rose-500" />
                    <span>{errorMessage}</span>
                  </div>
                )}

                {/* Auth Form or Forgot Password */}
                {forgotPasswordMode ? (
                  <ForgotPasswordFlow
                    initialEmail={email}
                    variant="dark"
                    onCancel={() => {
                      setForgotPasswordMode(false);
                      setErrorMessage("");
                    }}
                    onSuccess={(resetEmail) => {
                      setForgotPasswordMode(false);
                      setAuthTab("signin");
                      if (resetEmail) setEmail(resetEmail);
                      setPassword("");
                      setConfirmPassword("");
                      setErrorMessage("");
                      toast.success("Password updated. You can now sign in.");
                    }}
                  />
                ) : (
                  <form onSubmit={handleAuthSubmit} className="space-y-3" noValidate>
                  {authTab === "signup" ? (
                    <>
                      {/* Full Name */}
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Full Name *
                        </label>
                        <div className="relative">
                          <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                          <input
                            ref={nameInputRef}
                            type="text"
                            required
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            onBlur={() => setTouched((p) => ({ ...p, name: true }))}
                            placeholder="e.g. Vikram Malhotra"
                            className={getInputValidationClass(
                              errors.name,
                              touched.name && !errors.name,
                              "w-full pl-9 pr-3 py-2 text-xs rounded-xl border focus:outline-none transition-all bg-white"
                            )}
                          />
                        </div>
                        <FormFieldError error={errors.name} />
                      </div>

                      {/* Email Address */}
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Email Address *
                        </label>
                        <div className="relative">
                          <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                          <input
                            ref={emailInputRef}
                            type="email"
                            required
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            onBlur={() => setTouched((p) => ({ ...p, email: true }))}
                            placeholder="name@business.com"
                            className={getInputValidationClass(
                              errors.email,
                              touched.email && !errors.email,
                              "w-full pl-9 pr-3 py-2 text-xs rounded-xl border focus:outline-none transition-all bg-white"
                            )}
                          />
                        </div>
                        <FormFieldError error={errors.email} />
                      </div>

                      {/* Password */}
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Password (min 6 chars) *
                        </label>
                        <div className="relative">
                          <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                          <input
                            ref={passwordInputRef}
                            type={showPassword ? "text" : "password"}
                            required
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            onBlur={() => setTouched((p) => ({ ...p, password: true }))}
                            placeholder="••••••••"
                            className={getInputValidationClass(
                              errors.password,
                              touched.password && !errors.password,
                              "w-full pl-9 pr-10 py-2 text-xs rounded-xl border focus:outline-none transition-all bg-white"
                            )}
                          />
                          <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                          >
                            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </button>
                        </div>
                        {password && <PasswordStrengthMeter password={password} />}
                        <FormFieldError error={errors.password} />
                      </div>

                      {/* Confirm Password */}
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Confirm Password *
                        </label>
                        <div className="relative">
                          <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                          <input
                            ref={confirmPasswordInputRef}
                            type={showPassword ? "text" : "password"}
                            required
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            onBlur={() => setTouched((p) => ({ ...p, confirmPassword: true }))}
                            placeholder="••••••••"
                            className={getInputValidationClass(
                              errors.confirmPassword,
                              touched.confirmPassword && !errors.confirmPassword,
                              "w-full pl-9 pr-3 py-2 text-xs rounded-xl border focus:outline-none transition-all bg-white"
                            )}
                          />
                        </div>
                        <FormFieldError error={errors.confirmPassword} />
                      </div>
                    </>
                  ) : (
                    <>
                      {/* Email Address */}
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Account Email *
                        </label>
                        <div className="relative">
                          <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                          <input
                            ref={emailInputRef}
                            type="email"
                            required
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            onBlur={() => setTouched((p) => ({ ...p, email: true }))}
                            placeholder="name@example.com"
                            className={getInputValidationClass(
                              errors.email,
                              touched.email && !errors.email,
                              "w-full pl-9 pr-3 py-2 text-xs rounded-xl border focus:outline-none transition-all bg-white"
                            )}
                          />
                        </div>
                        <FormFieldError error={errors.email} />
                      </div>

                      {/* Password */}
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Password *
                        </label>
                        <div className="relative">
                          <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                          <input
                            ref={passwordInputRef}
                            type={showPassword ? "text" : "password"}
                            required
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            onBlur={() => setTouched((p) => ({ ...p, password: true }))}
                            placeholder="••••••••"
                            className={getInputValidationClass(
                              errors.password,
                              touched.password && !errors.password,
                              "w-full pl-9 pr-10 py-2 text-xs rounded-xl border focus:outline-none transition-all bg-white"
                            )}
                          />
                          <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                          >
                            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </button>
                        </div>
                        <FormFieldError error={errors.password} />
                      </div>

                      <div className="flex items-center justify-between text-xs pt-0.5">
                        <label className="flex items-center gap-2 cursor-pointer text-slate-600 select-none">
                          <input
                            type="checkbox"
                            checked={rememberMe}
                            onChange={(e) => setRememberMe(e.target.checked)}
                            className="rounded text-slate-900 focus:ring-slate-900"
                          />
                          <span>Remember session</span>
                        </label>
                        <button
                          type="button"
                          onClick={() => {
                            setErrorMessage("");
                            setForgotPasswordMode(true);
                          }}
                          className="font-bold text-slate-900 hover:underline cursor-pointer"
                        >
                          Forgot Password?
                        </button>
                      </div>
                    </>
                  )}

                  {/* Primary Submit Button */}
                  <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full py-3 px-4 rounded-xl bg-slate-950 hover:bg-slate-800 text-white font-bold text-xs sm:text-sm shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 mt-2 hover:scale-[1.01] active:scale-[0.99]"
                  >
                    {isLoading ? (
                      <div className="flex items-center gap-2">
                        <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        <span>Verifying credentials...</span>
                      </div>
                    ) : (
                      <>
                        <span>{authTab === "signup" ? "Sign Up & Enter Application" : "Sign In & Enter Application"}</span>
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                  </form>
                )}

                {/* Footer Switcher */}
                {!forgotPasswordMode && (
                  <div className="text-center text-xs text-slate-500 pt-2 border-t border-slate-100">
                    {authTab === "signup" ? (
                      <p>
                        Already have an account?{" "}
                        <button
                          type="button"
                          onClick={() => {
                            setAuthTab("signin");
                            setErrorMessage("");
                          }}
                          className="font-bold text-slate-950 hover:underline cursor-pointer"
                        >
                          Sign In here
                        </button>
                      </p>
                    ) : (
                      <p>
                        New to Marqwon?{" "}
                        <button
                          type="button"
                          onClick={() => {
                            setAuthTab("signup");
                            setErrorMessage("");
                          }}
                          className="font-bold text-slate-950 hover:underline cursor-pointer"
                        >
                          Create a free account
                        </button>
                      </p>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}
