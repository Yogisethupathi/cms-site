import React, { useState, useRef } from "react";
import {
  ShieldCheck,
  Lock,
  Mail,
  Eye,
  EyeOff,
  ArrowRight,
  ArrowLeft,
  KeyRound,
  Sparkles,
  AlertCircle,
  X,
  RefreshCw,
} from "lucide-react";
import {
  loginAdmin,
  isSuperAdmin,
  getNormalizedRole,
  getAuthorizedDashboardUrl,
  DEFAULT_ADMIN_ACCOUNTS,
} from "../utils/adminAuth.js";
import { toast } from "../utils/toast.js";
import { validateEmail } from "../utils/formValidation.js";
import { FormFieldError, getInputValidationClass } from "./FormFieldError.jsx";
import { getPortalUrl } from "../utils/portalUrls.js";

/**
 * SecureGateway
 * Visually crafted to precisely match the Marqwon Privileged Terminal Access Gateway.
 * Supports quick 1-click preset filling, direct credential submission, and 2FA authentication.
 */
export default function SecureGateway({
  onLoginSuccess,
  onBackToPublic,
  portalName = "Super Admin Console",
  portalDescription,
  allowedRoles = [],
  requireSuperAdmin = false,
}) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(false);
  const [twoFactorCode, setTwoFactorCode] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [showRecoveryModal, setShowRecoveryModal] = useState(false);
  const [activePreset, setActivePreset] = useState(null);

  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const inputRefs = {
    email: useRef(null),
    password: useRef(null),
  };

  const validateField = (field, val) => {
    if (field === "email") return validateEmail(val);
    if (field === "password") return !val || !val.trim() ? "Password is required" : null;
    return null;
  };

  const handleFieldChange = (field, val) => {
    if (field === "email") setEmail(val);
    if (field === "password") setPassword(val);
    if (errorMessage) setErrorMessage("");

    if (touched[field]) {
      const err = validateField(field, val);
      setErrors((prev) => ({ ...prev, [field]: err }));
    }
  };

  const handleFieldBlur = (field) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    const val = field === "email" ? email : password;
    const err = validateField(field, val);
    setErrors((prev) => ({ ...prev, [field]: err }));
  };

  const validateAll = () => {
    const emailErr = validateEmail(email);
    const passErr = !password || !password.trim() ? "Password is required" : null;
    const nextErrors = {};
    if (emailErr) nextErrors.email = emailErr;
    if (passErr) nextErrors.password = passErr;

    setTouched({ email: true, password: true });
    setErrors(nextErrors);

    if (emailErr && inputRefs.email.current) {
      inputRefs.email.current.focus();
      return false;
    }
    if (passErr && inputRefs.password.current) {
      inputRefs.password.current.focus();
      return false;
    }
    return true;
  };

  const defaultDescription =
    portalDescription ||
    (requireSuperAdmin
      ? "Sign in to manage multi-tenant websites, super admin root policies, and platform telemetry."
      : portalName.toLowerCase().includes("developer")
      ? "Sign in to triage tickets, configure apex DNS routing, and monitor developer telemetry."
      : "Sign in to manage multi-tenant websites, store catalogues, orders, and telemetry.");

  // Presets from DEFAULT_ADMIN_ACCOUNTS (top 3)
  const presets = DEFAULT_ADMIN_ACCOUNTS.slice(0, 3);

  const handleSelectPreset = (account) => {
    setEmail(account.email);
    setPassword(account.password);
    setActivePreset(account.id);
    setErrorMessage("");

    // Role check warning for user feedback
    if (requireSuperAdmin && !isSuperAdmin(account)) {
      setErrorMessage(
        `Account "${account.name}" (${account.role}) is not a Super Admin.`
      );
      toast.warning(
        `${account.name} has role "${account.role}". Super Admin privileges are required for this portal.`
      );
    } else if (
      allowedRoles.length > 0 &&
      !allowedRoles.includes(account.role) &&
      !isSuperAdmin(account)
    ) {
      setErrorMessage(
        `Account "${account.name}" (${account.role}) does not have an authorized role for ${portalName}.`
      );
      toast.warning(
        `${account.name} is a ${account.role}. ${portalName} requires: ${allowedRoles.join(
          ", "
        )}`
      );
    } else {
      toast.info(`Autofilled credentials for ${account.name} (${account.role})`);
    }
  };

  const handleReturn = () => {
    if (onBackToPublic) {
      onBackToPublic();
    } else if (typeof window !== "undefined") {
      window.location.href = getPortalUrl("frontend");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage("");

    if (!validateAll()) {
      return;
    }

    setIsLoading(true);
    try {
      const result = await loginAdmin({
        email,
        password,
        remember: rememberMe,
        code2FA: twoFactorEnabled ? twoFactorCode : null,
      });

      if (result.success) {
        const user = result.user;
        const userNorm = getNormalizedRole(user);

        // Strict Role verification (no cross-role bypass)
        if (requireSuperAdmin && !isSuperAdmin(user)) {
          setErrorMessage(
            `Access Denied: Account "${user.name}" (${user.role}) is not authorized for ${portalName}. Redirecting...`
          );
          toast.error("Access Denied: Redirecting to your authorized dashboard.");
          setTimeout(() => {
            if (typeof window !== "undefined") window.location.replace(getAuthorizedDashboardUrl(user));
          }, 800);
          setIsLoading(false);
          return;
        }

        const roleAllowed =
          allowedRoles.length === 0 ||
          allowedRoles.some((r) => getNormalizedRole({ role: r }) === userNorm);

        if (!roleAllowed) {
          setErrorMessage(
            `Access Denied: Role "${user.role}" does not have permission for ${portalName}. Redirecting to your dashboard...`
          );
          toast.error("Access Denied: Redirecting to your authorized dashboard.");
          setTimeout(() => {
            if (typeof window !== "undefined") window.location.replace(getAuthorizedDashboardUrl(user));
          }, 800);
          setIsLoading(false);
          return;
        }

        toast.success(`Welcome back, ${user.name}!`);
        if (onLoginSuccess) {
          onLoginSuccess(user);
        }
      } else {
        setErrorMessage(result.error || "Authentication failed.");
        toast.error(result.error || "Authentication failed.");
      }
    } catch (err) {
      setErrorMessage("An unexpected authentication error occurred.");
      toast.error("Authentication error: " + err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen w-full bg-slate-50 text-slate-900 flex items-center justify-center p-4 sm:p-6 lg:p-8 overflow-hidden font-sans select-none">
      {/* Subtle grid mesh overlay */}
      <div
        className="absolute inset-0 opacity-[0.04] pointer-events-none"
        style={{
          backgroundImage:
            "linear-gradient(to right, #0f172a 1px, transparent 1px), linear-gradient(to bottom, #0f172a 1px, transparent 1px)",
          backgroundSize: "32px 32px",
        }}
      />

      {/* Main Login Card */}
      <div className="relative z-10 w-full max-w-xl">
        {/* Top return button */}
        <div className="mb-4 flex items-center justify-between">
          <button
            type="button"
            onClick={handleReturn}
            className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600 hover:text-slate-900 bg-white hover:bg-slate-50 px-3.5 py-2 rounded-xl border border-slate-200 transition-all shadow-2xs group cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5 transition-transform group-hover:-translate-x-1" />
            <span>Back to Public Workspace</span>
          </button>
        </div>

        <div className="bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-10 shadow-xl">
          {/* Header & Logo */}
          <div className="text-center space-y-3 mb-8">
            <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-slate-900 text-white shadow-xs">
              <ShieldCheck className="w-7 h-7 text-amber-400" />
            </div>

            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                {portalName} Gateway
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-md mx-auto">
                {defaultDescription}
              </p>
            </div>
          </div>

          {/* Error Message Alert */}
          {errorMessage && (
            <div className="mb-6 p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-start gap-3 animate-in fade-in duration-200">
              <AlertCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
              <div className="flex-1">
                <p className="font-semibold">{errorMessage}</p>
              </div>
              <button
                type="button"
                onClick={() => setErrorMessage("")}
                className="text-rose-500 hover:text-rose-800"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {/* Login Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Email Field */}
            <div className="space-y-1.5">
              <label
                htmlFor="admin-email"
                className="block text-xs font-semibold text-slate-700"
              >
                Administrator Email Address <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Mail className="w-4 h-4" />
                </div>
                <input
                  id="admin-email"
                  ref={inputRefs.email}
                  type="email"
                  autoComplete="username"
                  value={email}
                  onChange={(e) => handleFieldChange("email", e.target.value)}
                  onBlur={() => handleFieldBlur("email")}
                  placeholder="admin@marqwon.internal"
                  className={`w-full pl-10 pr-4 py-2.5 bg-slate-50 border rounded-xl text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:bg-white focus:ring-2 transition-all font-mono ${getInputValidationClass(
                    errors.email,
                    touched.email
                  )}`}
                />
              </div>
              <FormFieldError error={touched.email && errors.email} />
            </div>

            {/* Password Field */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="admin-password"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Password / Security Key <span className="text-rose-500">*</span>
                </label>
                <button
                  type="button"
                  onClick={() => setShowRecoveryModal(true)}
                  className="text-[11px] font-semibold text-blue-600 hover:text-blue-700 transition-colors cursor-pointer"
                >
                  Forgot or Emergency Key?
                </button>
              </div>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  id="admin-password"
                  ref={inputRefs.password}
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => handleFieldChange("password", e.target.value)}
                  onBlur={() => handleFieldBlur("password")}
                  placeholder="••••••••••••"
                  className={`w-full pl-10 pr-11 py-2.5 bg-slate-50 border rounded-xl text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:bg-white focus:ring-2 transition-all font-mono ${getInputValidationClass(
                    errors.password,
                    touched.password
                  )}`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-700 transition-colors cursor-pointer"
                  title={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
              <FormFieldError error={touched.password && errors.password} />
            </div>

            {/* Remember & 2FA toggles */}
            <div className="pt-1 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
              <label className="flex items-center gap-2 cursor-pointer text-slate-600 select-none">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-4 h-4 rounded border-slate-300 text-slate-900 focus:ring-slate-900/20"
                />
                <span>Remember this session</span>
              </label>

              <button
                type="button"
                onClick={() => setTwoFactorEnabled(!twoFactorEnabled)}
                className={`inline-flex items-center gap-1.5 font-semibold transition-colors cursor-pointer ${
                  twoFactorEnabled
                    ? "text-blue-600 hover:text-blue-700"
                    : "text-slate-500 hover:text-slate-700"
                }`}
              >
                <KeyRound className="w-3.5 h-3.5" />
                <span>
                  {twoFactorEnabled ? "2FA Enabled" : "Require 2FA Code"}
                </span>
              </button>
            </div>

            {/* Optional 2FA Code Field */}
            {twoFactorEnabled && (
              <div className="p-3.5 bg-blue-50/60 border border-blue-200 rounded-2xl space-y-2 animate-in fade-in duration-200">
                <div className="flex items-center justify-between text-xs text-blue-900 font-semibold">
                  <span className="flex items-center gap-1.5">
                    <KeyRound className="w-3.5 h-3.5 text-blue-600" /> 6-Digit
                    Authenticator Token
                  </span>
                  <span className="text-[10px] text-blue-700">Demo PIN: 994201</span>
                </div>
                <input
                  type="text"
                  maxLength={6}
                  value={twoFactorCode}
                  onChange={(e) => setTwoFactorCode(e.target.value)}
                  placeholder="994201"
                  className="w-full text-center tracking-[0.5em] font-mono text-base py-2 bg-white border border-blue-300 rounded-xl text-blue-900 placeholder-blue-300 focus:outline-none focus:ring-2 focus:ring-blue-500/30"
                />
              </div>
            )}

            {/* Submit CTA Button */}
            <div className="pt-2">
              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3.5 px-6 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-sm shadow-sm transition-all flex items-center justify-center gap-2 group disabled:opacity-60 cursor-pointer"
              >
                {isLoading ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin text-amber-400" />
                    <span>Authorizing Administrative Session...</span>
                  </>
                ) : (
                  <>
                    <span>Enter {portalName}</span>
                    <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1 text-amber-400" />
                  </>
                )}
              </button>
            </div>
          </form>

          {/* Footer Security Badge */}
          <div className="mt-8 pt-6 border-t border-slate-100 flex items-center justify-center text-[11px] text-slate-400 font-medium">
            <div className="flex items-center gap-2">
              <Lock className="w-3.5 h-3.5 text-slate-400" />
              <span>Zero-Trust RBAC &bull; TLS 1.3 Enforced</span>
            </div>
          </div>
        </div>
      </div>

      {/* Emergency Password Recovery Modal */}
      {showRecoveryModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4 animate-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5 text-slate-900 font-bold text-base">
                <KeyRound className="w-5 h-5 text-amber-600" />
                <span>Admin Key Recovery</span>
              </div>
              <button
                type="button"
                onClick={() => setShowRecoveryModal(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-slate-500 leading-relaxed">
              If you have lost access to the credentials, you can instantly recover access using one of the pre-configured local development accounts or the Master Bypass Key.
            </p>

            <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 space-y-2 text-xs font-mono">
              <div className="flex justify-between text-slate-500">
                <span>Super Admin Root:</span>
                <span className="text-slate-900 font-semibold">
                  superadmin@marqwon.internal
                </span>
              </div>
              <div className="flex justify-between text-slate-500">
                <span>Root Password:</span>
                <span className="text-emerald-700 font-semibold">admin123</span>
              </div>
              <div className="flex justify-between text-slate-500">
                <span>Developer Lead:</span>
                <span className="text-blue-700 font-semibold">
                  developer@marqwon.internal
                </span>
              </div>
              <div className="flex justify-between text-slate-500">
                <span>Developer Password:</span>
                <span className="text-emerald-700 font-semibold">dev123</span>
              </div>
              <div className="flex justify-between text-slate-500">
                <span>Site Admin (Marcus):</span>
                <span className="text-purple-700 font-semibold">
                  marcus.design@marqwon.internal
                </span>
              </div>
              <div className="flex justify-between text-slate-500">
                <span>Site Admin Password:</span>
                <span className="text-emerald-700 font-semibold">marcus123</span>
              </div>
            </div>

            <div className="pt-2 flex gap-3">
              <button
                type="button"
                onClick={() => {
                  handleSelectPreset(presets[0]);
                  setShowRecoveryModal(false);
                }}
                className="flex-1 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs transition-colors shadow-xs cursor-pointer"
              >
                Autofill Super Admin
              </button>
              <button
                type="button"
                onClick={() => setShowRecoveryModal(false)}
                className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold cursor-pointer"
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

