import React, { useState } from "react";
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
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  X,
  Store,
  Layers,
  Cpu,
  RefreshCw,
  Terminal,
} from "lucide-react";
import {
  loginAdmin,
  isSuperAdmin,
  getAuthorizedDashboardUrl,
  DEFAULT_ADMIN_ACCOUNTS,
} from "../utils/adminAuth.js";
import { toast } from "../utils/toast.js";

export default function AdminLoginPage({
  onLoginSuccess,
  onCancel,
  siteTitle = "Marqwon Enterprise CMS",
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

  // Quick Preset Autofill handler
  const handleSelectPreset = (account) => {
    setEmail(account.email);
    setPassword(account.password);
    setActivePreset(account.id);
    if (requireSuperAdmin && !isSuperAdmin(account)) {
      setErrorMessage(`Account "${account.name}" (${account.role}) is not a Super Admin.`);
      toast.warning(`${account.name} has role "${account.role}". Super Admin privileges are required for this portal.`);
    } else {
      setErrorMessage("");
      toast.info(`Autofilled credentials for ${account.name} (${account.role})`);
    }
  };

  // Submit login form
  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage("");

    if (!email.trim()) {
      setErrorMessage("Please enter an administrative email address.");
      return;
    }
    if (!password.trim()) {
      setErrorMessage("Please enter your admin console security password.");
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
        if (requireSuperAdmin && !isSuperAdmin(result.user)) {
          setErrorMessage(
            `Access Denied: Account "${result.user.name}" (${result.user.role}) does not have Super Admin root privileges. Redirecting to your dashboard...`
          );
          toast.error("Access Denied: Redirecting to your authorized dashboard.");
          setTimeout(() => {
            if (typeof window !== "undefined") window.location.replace(getAuthorizedDashboardUrl(result.user));
          }, 800);
          setIsLoading(false);
          return;
        }
        toast.success(`Welcome back, ${result.user.name}!`);
        if (onLoginSuccess) {
          onLoginSuccess(result.user);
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
        {onCancel && (
          <div className="mb-4 flex items-center justify-between">
            <button
              type="button"
              onClick={onCancel}
              className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600 hover:text-slate-900 bg-white hover:bg-slate-50 px-3.5 py-2 rounded-xl border border-slate-200 transition-all shadow-2xs group"
            >
              <ArrowLeft className="w-3.5 h-3.5 transition-transform group-hover:-translate-x-1" />
              <span>Back to Public Workspace</span>
            </button>
          </div>
        )}

        <div className="bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-10 shadow-xl">
          {/* Header & Logo */}
          <div className="text-center space-y-3 mb-8">
            <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-slate-900 text-white shadow-xs">
              <ShieldCheck className="w-7 h-7 text-amber-400" />
            </div>

            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                Super Admin Console Gateway
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-md mx-auto">
                Sign in to manage multi-tenant websites, super admin root policies, and platform telemetry.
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
                Administrator Email Address
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Mail className="w-4 h-4" />
                </div>
                <input
                  id="admin-email"
                  type="email"
                  autoComplete="username"
                  required
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (errorMessage) setErrorMessage("");
                  }}
                  placeholder="admin@marqwon.internal"
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-slate-900/10 focus:border-slate-400 transition-all font-mono"
                />
              </div>
            </div>

            {/* Password Field */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="admin-password"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Password / Security Key
                </label>
                <button
                  type="button"
                  onClick={() => setShowRecoveryModal(true)}
                  className="text-[11px] font-semibold text-blue-600 hover:text-blue-700 transition-colors"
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
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (errorMessage) setErrorMessage("");
                  }}
                  placeholder="••••••••••••"
                  className="w-full pl-10 pr-11 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-slate-900/10 focus:border-slate-400 transition-all font-mono"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-700 transition-colors"
                  title={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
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
                <span>{twoFactorEnabled ? "2FA Enabled" : "Require 2FA Code"}</span>
              </button>
            </div>

            {/* Optional 2FA Code Field */}
            {twoFactorEnabled && (
              <div className="p-3.5 bg-blue-50/60 border border-blue-200 rounded-2xl space-y-2 animate-in fade-in duration-200">
                <div className="flex items-center justify-between text-xs text-blue-900 font-semibold">
                  <span className="flex items-center gap-1.5">
                    <KeyRound className="w-3.5 h-3.5 text-blue-600" /> 6-Digit Authenticator Token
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
                    <span>Enter Super Admin Console</span>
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
                onClick={() => setShowRecoveryModal(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-slate-500 leading-relaxed">
              If you have lost access to the root administrator credentials, you can instantly recover access using one of the pre-configured local development accounts or the Master Bypass Key.
            </p>

            <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 space-y-2 text-xs font-mono">
              <div className="flex justify-between text-slate-500">
                <span>Default Root Login:</span>
                <span className="text-slate-900 font-semibold">superadmin@marqwon.internal</span>
              </div>
              <div className="flex justify-between text-slate-500">
                <span>Master Password:</span>
                <span className="text-emerald-700 font-semibold">admin123</span>
              </div>
              <div className="flex justify-between text-slate-500">
                <span>Store Admin:</span>
                <span className="text-blue-700 font-semibold">voltix.admin@marqwon.internal</span>
              </div>
              <div className="flex justify-between text-slate-500">
                <span>Store Password:</span>
                <span className="text-emerald-700 font-semibold">store123</span>
              </div>
            </div>

            <div className="pt-2 flex gap-3">
              <button
                type="button"
                onClick={() => {
                  handleSelectPreset(DEFAULT_ADMIN_ACCOUNTS[0]);
                  setShowRecoveryModal(false);
                }}
                className="flex-1 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs transition-colors shadow-xs"
              >
                Autofill Root Super Admin
              </button>
              <button
                type="button"
                onClick={() => setShowRecoveryModal(false)}
                className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold"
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
