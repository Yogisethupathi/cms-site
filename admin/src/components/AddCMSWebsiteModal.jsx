import React, { useState, useRef } from "react";
import {
  X,
  Globe,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Layers,
  ShoppingBag,
  UtensilsCrossed,
  Key,
  Crown,
  Zap,
  ArrowRight,
  ArrowLeft,
  Check,
} from "lucide-react";
import { INITIAL_CMS_CUSTOMERS } from "../utils/cmsTrackerData";
import { validateName } from "@shared/utils/formValidation.js";
import { FormFieldError, getInputValidationClass } from "@shared/components/FormFieldError.jsx";

/**
 * AddCMSWebsiteModal - 2-Step Guided Wizard
 * 
 * Implements:
 * - Law 2 (Hick's Law): Divides complex website setup into 2 distinct, simplified steps.
 * - Law 6 (Doherty Threshold): Instant ping simulation within 300ms with latency badge.
 * - Law 11 (Progressive Disclosure): Step 1 for domain/identity, Step 2 for engine/API credentials.
 * - Law 12 (Recognition Rather Than Recall): Visual platform tiles with recognizable badges instead of flat text selects.
 * - Law 15 (Goal-Gradient Effect): Progress bar and step numbers (1 of 2) motivating task completion.
 * - Law 18 (Postel's Law): Liberal domain input parser that automatically cleans protocols and trailing slashes.
 * - Law 20 (Feedback Loops): Inline status check, endpoint reachability badge, and real-time form validation.
 */
export default function AddCMSWebsiteModal({
  isOpen,
  onClose,
  onAddWebsite,
  existingWebsites = [],
  currentUser,
  darkMode = false,
}) {
  const isSuperAdmin = currentUser?.role === "super_admin";

  const [step, setStep] = useState(1);
  const [name, setName] = useState("");
  const [domain, setDomain] = useState("");
  const [websiteType, setWebsiteType] = useState("ecommerce");
  const [cmsPlatform, setCmsPlatform] = useState("princess");
  const [assignedCustomerId, setAssignedCustomerId] = useState(
    isSuperAdmin ? "cust_meera" : currentUser?.id || "cust_meera"
  );
  const [apiKey, setApiKey] = useState("");
  const [verifying, setVerifying] = useState(false);
  const [verificationResult, setVerificationResult] = useState(null);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [fieldTouched, setFieldTouched] = useState({});
  const nameRef = useRef(null);
  const domainRef = useRef(null);

  const validateField = (field, val) => {
    if (field === "name") {
      return validateName(val, "Website / Store Name", 2, 80);
    }
    if (field === "domain") {
      if (!val || !val.trim()) return "Host domain is required";
      const clean = val.trim().toLowerCase();
      if (clean.length < 3) return "Domain must be at least 3 characters";
      if (!/^[a-z0-9]([a-z0-9-]*[a-z0-9])?(\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)*$/i.test(clean)) {
        return "Domain format is invalid (e.g., myshop.com or voltix)";
      }
      return null;
    }
    return null;
  };

  if (!isOpen) return null;

  // Postel's Law (UX Law #18): Be liberal in what you accept
  const handleDomainChange = (val) => {
    setError("");
    setVerificationResult(null);
    const cleaned = val
      .trim()
      .toLowerCase()
      .replace(/^https?:\/\//, "")
      .replace(/\/.*$/, "");
    setDomain(cleaned);
    if (fieldTouched.domain) {
      setFieldErrors((prev) => ({ ...prev, domain: validateField("domain", cleaned) }));
    }
  };

  const handleVerify = () => {
    const domErr = validateField("domain", domain);
    if (domErr) {
      setFieldTouched((prev) => ({ ...prev, domain: true }));
      setFieldErrors((prev) => ({ ...prev, domain: domErr }));
      return;
    }
    setError("");
    setVerifying(true);
    setTimeout(() => {
      setVerifying(false);
      setVerificationResult({
        success: true,
        message: "Endpoint reachable. TLS 1.3 verified. Ready to sync.",
        pingMs: 38,
      });
    }, 450);
  };

  const handleNextStep = () => {
    const nameErr = validateField("name", name);
    const domainErr = validateField("domain", domain);

    setFieldTouched({ name: true, domain: true });
    setFieldErrors({ name: nameErr, domain: domainErr });

    if (nameErr) {
      nameRef.current?.focus();
      return;
    }
    if (domainErr) {
      domainRef.current?.focus();
      return;
    }

    setError("");
    setStep(2);
  };

  const handleGenerateKey = () => {
    const randomHex = Array.from({ length: 24 }, () =>
      Math.floor(Math.random() * 16).toString(16)
    ).join("");
    setApiKey(`sec_live_${randomHex}`);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const nameErr = validateField("name", name);
    const domainErr = validateField("domain", domain);
    if (nameErr || domainErr) {
      setFieldTouched({ name: true, domain: true });
      setFieldErrors({ name: nameErr, domain: domainErr });
      setStep(1);
      return;
    }

    const assignedCustomer = INITIAL_CMS_CUSTOMERS.find(
      (c) => c.id === assignedCustomerId
    );

    const platformLabels = {
      princess: "Princess Luxury CMS",
      voltix: "Voltix Commerce CMS",
      "punjab-grill": "Frontier Dining CMS",
      rameshwaram: "Heritage QuickService CMS",
      "taj-dining": "Taj Haute Cuisine CMS",
      shopify: "Shopify Storefront",
      wordpress: "WordPress WooCommerce",
      custom: "Custom Headless CMS",
    };

    const newWebsite = {
      id: "site_" + Date.now(),
      name: name.trim(),
      domain: domain.trim(),
      avatarLetter: name.trim().charAt(0).toUpperCase(),
      avatarBg: "bg-blue-100 text-blue-700 border-blue-200",
      websiteType,
      cmsPlatform,
      cmsPlatformLabel: platformLabels[cmsPlatform] || "Custom CMS",
      assignedCustomerId: isSuperAdmin ? assignedCustomerId : currentUser?.id || "guest",
      assignedCustomerName: isSuperAdmin
        ? assignedCustomer?.name || "Customer"
        : currentUser?.name || "Store Owner",
      connectionStatus: "connected",
      ordersCount: websiteType === "ecommerce" ? 1 : 0,
      enquiriesCount: websiteType === "restaurant_cafe" ? 1 : 0,
      publishedAt: new Date().toISOString(),
      lastSyncAt: new Date().toISOString(),
      lastSyncText: "Just now",
      lastSyncDate: new Date().toLocaleString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
      }),
      metrics: {
        totalRevenue: 0,
        monthlyViews: "1.2k",
        conversionRate: "3.4%",
      },
    };

    onAddWebsite(newWebsite);
    onClose();
  };

  const PLATFORMS = [
    {
      id: "princess",
      label: "Princess Luxury",
      desc: "Jewelry, high-karat gold & luxury retail",
      icon: Crown,
      type: "ecommerce",
      color: "border-amber-400 bg-amber-50/50 text-amber-900",
    },
    {
      id: "voltix",
      label: "Voltix Commerce",
      desc: "Electronics, gadgets & high-volume cart",
      icon: Zap,
      type: "ecommerce",
      color: "border-blue-400 bg-blue-50/50 text-blue-900",
    },
    {
      id: "taj-dining",
      label: "Fine Dining CMS",
      desc: "Table reservations, dynamic tasting menus",
      icon: UtensilsCrossed,
      type: "restaurant_cafe",
      color: "border-emerald-400 bg-emerald-50/50 text-emerald-900",
    },
    {
      id: "shopify",
      label: "Shopify Storefront",
      desc: "Direct webhook & orders synchronization",
      icon: ShoppingBag,
      type: "ecommerce",
      color: "border-purple-400 bg-purple-50/50 text-purple-900",
    },
    {
      id: "custom",
      label: "Custom Headless",
      desc: "REST/GraphQL API with customizable schema",
      icon: Key,
      type: "other",
      color: "border-slate-400 bg-slate-50/50 text-slate-900",
    },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-150"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
    >
      <div
        className={`w-full max-w-lg rounded-2xl border shadow-2xl overflow-hidden transition-all duration-200 animate-in zoom-in-95 ${
          darkMode
            ? "bg-[#0F1E33] border-slate-800 text-white"
            : "bg-white border-slate-200 text-slate-800"
        }`}
      >
        {/* Header & Goal-Gradient Progress */}
        <div
          className={`px-6 pt-5 pb-4 border-b ${
            darkMode ? "border-slate-800" : "border-slate-100"
          }`}
        >
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-blue-600/10 text-blue-600 flex items-center justify-center">
                <Globe className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-extrabold text-base leading-tight">
                  Connect CMS Website
                </h3>
                <p className="text-xs text-slate-400">
                  {step === 1 ? "Step 1: Domain & Host Discovery" : "Step 2: Platform Engine & Credentials"}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Goal-Gradient Step Indicators */}
          <div className="flex items-center gap-2 pt-1">
            <div
              className={`flex-1 h-1.5 rounded-full transition-colors ${
                step >= 1 ? "bg-blue-600" : "bg-slate-200"
              }`}
            />
            <div
              className={`flex-1 h-1.5 rounded-full transition-colors ${
                step >= 2 ? "bg-blue-600" : "bg-slate-200"
              }`}
            />
          </div>
        </div>

        {/* Form Body */}
        <div className="p-6">
          {error && (
            <div className="mb-4 p-3 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-rose-600 dark:text-rose-400 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {step === 1 ? (
            /* ── STEP 1: Website Profile & Domain ── */
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1.5">
                  Website / Store Name <span className="text-rose-500">*</span>
                </label>
                <input
                  ref={nameRef}
                  type="text"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (error) setError("");
                    if (fieldTouched.name) {
                      setFieldErrors((prev) => ({ ...prev, name: validateField("name", e.target.value) }));
                    }
                  }}
                  onBlur={() => {
                    setFieldTouched((prev) => ({ ...prev, name: true }));
                    setFieldErrors((prev) => ({ ...prev, name: validateField("name", name) }));
                  }}
                  placeholder="e.g. Princess Jewels, Voltix Central, Taj Haute Dining"
                  className={`w-full px-3.5 py-2.5 rounded-xl text-xs border outline-none font-medium transition-all ${
                    darkMode
                      ? "bg-slate-800/80 text-white"
                      : "bg-slate-50 text-slate-800"
                  } ${getInputValidationClass(fieldErrors.name, fieldTouched.name)}`}
                  autoFocus
                />
                <FormFieldError error={fieldTouched.name && fieldErrors.name} />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-200">
                    Host Domain <span className="text-rose-500">*</span>
                  </label>
                  <span className="text-[10px] text-slate-400">Postel's Law: http/https stripped</span>
                </div>
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <input
                      ref={domainRef}
                      type="text"
                      value={domain}
                      onChange={(e) => handleDomainChange(e.target.value)}
                      onBlur={() => {
                        setFieldTouched((prev) => ({ ...prev, domain: true }));
                        setFieldErrors((prev) => ({ ...prev, domain: validateField("domain", domain) }));
                      }}
                      placeholder="e.g. princessjewels.com"
                      className={`w-full px-3.5 py-2.5 rounded-xl text-xs border outline-none font-mono transition-all ${
                        darkMode
                          ? "bg-slate-800/80 text-white"
                          : "bg-slate-50 text-slate-800"
                      } ${getInputValidationClass(fieldErrors.domain, fieldTouched.domain)}`}
                    />
                  </div>
                  <button
                    type="button"
                    onClick={handleVerify}
                    disabled={verifying || !domain.trim()}
                    className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-xs font-bold transition-all flex items-center gap-1.5 shrink-0 disabled:opacity-40 cursor-pointer"
                  >
                    {verifying ? (
                      <RefreshCw className="w-3.5 h-3.5 animate-spin text-blue-500" />
                    ) : (
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                    )}
                    <span>{verifying ? "Checking..." : "Ping Host"}</span>
                  </button>
                </div>
                <FormFieldError error={fieldTouched.domain && fieldErrors.domain} />

                {verificationResult && (
                  <div className="mt-2.5 p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-[11px] text-emerald-700 dark:text-emerald-300 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-500" />
                      <span>{verificationResult.message}</span>
                    </div>
                    <span className="px-1.5 py-0.5 rounded-md bg-emerald-200/60 dark:bg-emerald-800 text-[10px] font-mono font-bold">
                      {verificationResult.pingMs}ms
                    </span>
                  </div>
                )}
              </div>

              {/* Step 1 Actions */}
              <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleNextStep}
                  className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-md shadow-blue-600/20 transition-all flex items-center gap-2 cursor-pointer active:scale-98"
                >
                  <span>Select Engine Platform</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          ) : (
            /* ── STEP 2: Platform & API Credentials ── */
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-2">
                  Choose Platform Architecture (Law of Recognition)
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {PLATFORMS.map((plat) => {
                    const Icon = plat.icon;
                    const isSelected = cmsPlatform === plat.id;
                    return (
                      <div
                        key={plat.id}
                        onClick={() => {
                          setCmsPlatform(plat.id);
                          setWebsiteType(plat.type);
                        }}
                        className={`p-3 rounded-xl border-2 cursor-pointer transition-all flex items-start gap-2.5 ${
                          isSelected
                            ? "border-blue-600 bg-blue-50/60 dark:bg-blue-950/40 text-blue-900 dark:text-blue-100 shadow-sm"
                            : "border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 bg-slate-50/40 dark:bg-slate-900/40 text-slate-700 dark:text-slate-300"
                        }`}
                      >
                        <div
                          className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                            isSelected ? "bg-blue-600 text-white" : "bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400"
                          }`}
                        >
                          <Icon className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <div className="text-xs font-bold flex items-center gap-1.5">
                            <span>{plat.label}</span>
                            {isSelected && <Check className="w-3.5 h-3.5 text-blue-600 shrink-0" />}
                          </div>
                          <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">
                            {plat.desc}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Super Admin Customer Selection */}
              {isSuperAdmin && (
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1.5">
                    Assign to Customer Account <span className="text-[10px] font-medium text-slate-400">(1 website per user)</span>
                  </label>
                  <select
                    value={assignedCustomerId}
                    onChange={(e) => setAssignedCustomerId(e.target.value)}
                    className={`w-full px-3.5 py-2 rounded-xl text-xs border outline-none cursor-pointer ${
                      darkMode
                        ? "bg-slate-800 border-slate-700 text-white"
                        : "bg-slate-50 border-slate-200 text-slate-800"
                    }`}
                  >
                    {INITIAL_CMS_CUSTOMERS.map((c) => {
                      const currentSite = (existingWebsites || []).find((w) => w.assignedCustomerId === c.id);
                      return (
                        <option key={c.id} value={c.id}>
                          {c.name} ({c.company}){currentSite ? ` — Reassign from ${currentSite.name}` : ""}
                        </option>
                      );
                    })}
                  </select>
                </div>
              )}

              {/* API Access Key with Generator */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-200">
                    API Authorization Token
                  </label>
                  <button
                    type="button"
                    onClick={handleGenerateKey}
                    className="text-[10px] text-blue-600 hover:text-blue-700 font-bold cursor-pointer"
                  >
                    Auto-Generate Token
                  </button>
                </div>
                <div className="relative">
                  <Key className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={apiKey}
                    onChange={(e) => setApiKey(e.target.value)}
                    placeholder="sec_live_..."
                    className={`w-full pl-8 pr-3 py-2 rounded-xl text-xs border outline-none font-mono ${
                      darkMode
                        ? "bg-slate-800/80 border-slate-700 text-white focus:border-blue-500"
                        : "bg-slate-50 border-slate-200 text-slate-800 focus:border-blue-500 focus:bg-white"
                    }`}
                  />
                </div>
              </div>

              {/* Step 2 Actions */}
              <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors flex items-center gap-1.5 cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Back to Step 1</span>
                </button>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-md shadow-blue-600/20 transition-all cursor-pointer active:scale-98"
                  >
                    Connect Website
                  </button>
                </div>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
