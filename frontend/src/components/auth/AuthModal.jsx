import React, { useState, useEffect, useRef } from "react";
import {
  X,
  User,
  Mail,
  Lock,
  Eye,
  EyeOff,
  Sparkles,
  Store,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  KeyRound,
  UserCheck,
  Compass,
} from "lucide-react";
import {
  loginAdmin,
  signUpUser,
  loginAsGuest,
} from "../../utils/adminAuth.js";
import { toast } from "../../utils/toast.js";
import {
  validateName,
  validateEmail,
  validatePassword,
  validateConfirmPassword,
  getPasswordStrength,
} from "@shared/utils/formValidation.js";
import {
  FormFieldError,
  PasswordStrengthMeter,
  getInputValidationClass,
} from "@shared/components/FormFieldError.jsx";
import ForgotPasswordFlow from "./ForgotPasswordFlow.jsx";

export default function AuthModal({
  isOpen,
  onClose,
  initialTab = "signup", // "signup" | "signin"
  onSuccess,
}) {
  const [tab, setTab] = useState(initialTab);
  const [forgotPasswordMode, setForgotPasswordMode] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [role, setRole] = useState("Site Creator");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  // Field validation & touch tracking
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const inputRefs = {
    name: useRef(null),
    email: useRef(null),
    password: useRef(null),
    confirmPassword: useRef(null),
  };

  const validateField = (field, val, currentTab = tab) => {
    switch (field) {
      case "name":
        return currentTab === "signup" ? validateName(val, "Full Name", 2, 80) : null;
      case "email":
        return validateEmail(val);
      case "password":
        return currentTab === "signup" ? validatePassword(val, 6, true) : !val ? "Password is required" : null;
      case "confirmPassword":
        return currentTab === "signup" ? validateConfirmPassword(password, val) : null;
      default:
        return null;
    }
  };

  const handleFieldChange = (field, val) => {
    if (field === "name") setName(val);
    if (field === "email") setEmail(val);
    if (field === "password") {
      setPassword(val);
      if (touched.confirmPassword && tab === "signup") {
        setErrors((prev) => ({ ...prev, confirmPassword: validateConfirmPassword(val, confirmPassword) }));
      }
    }
    if (field === "confirmPassword") setConfirmPassword(val);

    if (touched[field]) {
      const err = validateField(field, val);
      setErrors((prev) => ({ ...prev, [field]: err }));
    }
  };

  const handleFieldBlur = (field) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    let val = email;
    if (field === "name") val = name;
    if (field === "password") val = password;
    if (field === "confirmPassword") val = confirmPassword;
    const err = validateField(field, val);
    setErrors((prev) => ({ ...prev, [field]: err }));
  };

  const validateAll = (targetTab = tab) => {
    const nextErrors = {};
    const nextTouched = {};
    let firstInvalid = null;

    if (targetTab === "signup") {
      const nameErr = validateName(name, "Full Name", 2, 80);
      const emailErr = validateEmail(email);
      const passErr = validatePassword(password, 6, true);
      const confirmErr = validateConfirmPassword(password, confirmPassword);

      if (nameErr) { nextErrors.name = nameErr; if (!firstInvalid) firstInvalid = "name"; }
      if (emailErr) { nextErrors.email = emailErr; if (!firstInvalid) firstInvalid = "email"; }
      if (passErr) { nextErrors.password = passErr; if (!firstInvalid) firstInvalid = "password"; }
      if (confirmErr) { nextErrors.confirmPassword = confirmErr; if (!firstInvalid) firstInvalid = "confirmPassword"; }

      nextTouched.name = true;
      nextTouched.email = true;
      nextTouched.password = true;
      nextTouched.confirmPassword = true;
    } else {
      const emailErr = validateEmail(email);
      const passErr = !password ? "Password is required" : null;

      if (emailErr) { nextErrors.email = emailErr; if (!firstInvalid) firstInvalid = "email"; }
      if (passErr) { nextErrors.password = passErr; if (!firstInvalid) firstInvalid = "password"; }

      nextTouched.email = true;
      nextTouched.password = true;
    }

    setTouched((prev) => ({ ...prev, ...nextTouched }));
    setErrors(nextErrors);

    if (firstInvalid && inputRefs[firstInvalid]?.current) {
      inputRefs[firstInvalid].current.scrollIntoView({ behavior: "smooth", block: "center" });
      inputRefs[firstInvalid].current.focus();
    }

    return Object.keys(nextErrors).length === 0;
  };

  useEffect(() => {
    if (isOpen) {
      setTab(initialTab);
      setForgotPasswordMode(false);
      setErrorMessage("");
      setPassword("");
      setConfirmPassword("");
      setErrors({});
      setTouched({});
    }
  }, [isOpen, initialTab]);

  if (!isOpen) return null;

  const handleContinueAsGuest = () => {
    const guest = loginAsGuest();
    toast.info("Continuing in Guest mode. You can sign in anytime.");
    if (onSuccess) onSuccess(guest);
    onClose();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage("");

    const isValid = validateAll(tab);
    if (!isValid) return;

    if (tab === "signup") {
      setIsLoading(true);
      try {
        const result = await signUpUser({
          name: name.trim(),
          email: email.trim().toLowerCase(),
          password,
          role,
        });

        if (result.success) {
          toast.success(`Account created! Welcome, ${result.user.name}!`);
          if (onSuccess) onSuccess(result.user);
          onClose();
        } else {
          setErrorMessage(result.error || "Registration failed.");
        }
      } catch (err) {
        setErrorMessage(err.message || "Registration error occurred.");
      } finally {
        setIsLoading(false);
      }
    } else {
      // Sign In mode
      setIsLoading(true);
      try {
        const result = await loginAdmin({
          email: email.trim().toLowerCase(),
          password,
          remember: rememberMe,
        });

        if (result.success) {
          toast.success(`Welcome back, ${result.user.name}!`);
          if (onSuccess) onSuccess(result.user);
          onClose();
        } else {
          setErrorMessage(result.error || "Invalid email or password. Please verify credentials or create an account.");
        }
      } catch (err) {
        setErrorMessage(err.message || "Sign in error occurred.");
      } finally {
        setIsLoading(false);
      }
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/70 backdrop-blur-md animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="clay-dropdown relative w-full max-w-[480px] sm:w-[480px] min-h-[570px] sm:min-h-[580px] max-h-[calc(100vh-32px)] flex flex-col justify-between overflow-y-auto overflow-x-hidden text-slate-900 animate-in zoom-in-95 duration-200 border-2 border-white shadow-2xl pt-2"
      >
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          className="absolute top-3 right-3 p-1.5 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer z-10"
          title="Close"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="p-5 sm:p-6 flex flex-col flex-1 justify-between space-y-3.5">
          {/* Top Section: Header & Tabs */}
          <div className="space-y-3">
            {/* Title and Tagline */}
            <div className="text-center space-y-0.5">
              <div className="flex justify-center mb-1">
                <div className={`clay-avatar w-11 h-11 flex items-center justify-center text-white ${tab === "signup" ? "clay-btn-rose shadow-md" : "clay-btn-emerald shadow-md"}`}>
                  {tab === "signup" ? (
                    <UserCheck className="w-5 h-5" />
                  ) : (
                    <KeyRound className="w-5 h-5" />
                  )}
                </div>
              </div>
              <h2 className="text-lg sm:text-xl font-extrabold tracking-tight text-slate-900">
                {tab === "signup" ? "Create an Account" : "Sign In to Your Account"}
              </h2>
              <p className="text-[11px] text-slate-500 max-w-sm mx-auto font-medium leading-tight">
                {tab === "signup"
                  ? "Join Marqwon CMS to build, publish, and manage professional websites."
                  : "Enter your credentials to access your websites, stores, and editor."}
              </p>
            </div>

            {/* Segmented Tactile Pill Tab Switcher */}
            <div className="flex p-1 clay-inset rounded-xl gap-1">
              <button
                type="button"
                onClick={() => {
                  setTab("signup");
                  setForgotPasswordMode(false);
                  setErrorMessage("");
                }}
                className={`flex-1 py-1.5 text-xs font-extrabold rounded-lg transition-all cursor-pointer ${
                  tab === "signup" && !forgotPasswordMode
                    ? "clay-btn-rose text-white shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                Sign Up
              </button>
              <button
                type="button"
                onClick={() => {
                  setTab("signin");
                  setForgotPasswordMode(false);
                  setErrorMessage("");
                }}
                className={`flex-1 py-1.5 text-xs font-extrabold rounded-lg transition-all cursor-pointer ${
                  tab === "signin" && !forgotPasswordMode
                    ? "clay-btn-emerald text-white shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                Sign In
              </button>
            </div>

            {/* Error Message Alert */}
            {errorMessage && (
              <div className="flex items-center gap-2 p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs animate-in fade-in duration-150">
                <AlertCircle className="w-4 h-4 shrink-0 text-rose-500" />
                <span>{errorMessage}</span>
              </div>
            )}
          </div>

          {/* Middle Section: Form or Forgot Password */}
          {forgotPasswordMode ? (
            <ForgotPasswordFlow
              initialEmail={email}
              variant="emerald"
              onCancel={() => {
                setForgotPasswordMode(false);
                setErrorMessage("");
              }}
              onSuccess={(resetEmail) => {
                setForgotPasswordMode(false);
                setTab("signin");
                if (resetEmail) setEmail(resetEmail);
                setPassword("");
                setConfirmPassword("");
                setErrorMessage("");
                toast.success("Password updated. You can now sign in.");
              }}
            />
          ) : (
            <form onSubmit={handleSubmit} className="space-y-2.5 my-auto">
            {tab === "signup" ? (
              <div className="space-y-2.5">
                {/* Full Name */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Full Name <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      ref={inputRefs.name}
                      type="text"
                      value={name}
                      onChange={(e) => handleFieldChange("name", e.target.value)}
                      onBlur={() => handleFieldBlur("name")}
                      placeholder="e.g. Maya Sharma"
                      className={`w-full pl-9 pr-3 py-1.5 text-xs rounded-xl border transition-all ${getInputValidationClass(
                        errors.name,
                        touched.name
                      )}`}
                    />
                  </div>
                  <FormFieldError error={touched.name && errors.name} />
                </div>

                {/* Email Address */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Email Address <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      ref={inputRefs.email}
                      type="email"
                      value={email}
                      onChange={(e) => handleFieldChange("email", e.target.value)}
                      onBlur={() => handleFieldBlur("email")}
                      placeholder="name@example.com"
                      className={`w-full pl-9 pr-3 py-1.5 text-xs rounded-xl border transition-all ${getInputValidationClass(
                        errors.email,
                        touched.email
                      )}`}
                    />
                  </div>
                  <FormFieldError error={touched.email && errors.email} />
                </div>

                {/* Password */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Password <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      ref={inputRefs.password}
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={(e) => handleFieldChange("password", e.target.value)}
                      onBlur={() => handleFieldBlur("password")}
                      placeholder="••••••••"
                      className={`w-full pl-9 pr-10 py-1.5 text-xs rounded-xl border transition-all ${getInputValidationClass(
                        errors.password,
                        touched.password
                      )}`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5 cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                  {password && <PasswordStrengthMeter strength={getPasswordStrength(password)} />}
                  <FormFieldError error={touched.password && errors.password} />
                </div>

                {/* Confirm Password */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Confirm Password <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      ref={inputRefs.confirmPassword}
                      type={showPassword ? "text" : "password"}
                      value={confirmPassword}
                      onChange={(e) => handleFieldChange("confirmPassword", e.target.value)}
                      onBlur={() => handleFieldBlur("confirmPassword")}
                      placeholder="••••••••"
                      className={`w-full pl-9 pr-10 py-1.5 text-xs rounded-xl border transition-all ${getInputValidationClass(
                        errors.confirmPassword,
                        touched.confirmPassword
                      )}`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5 cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                  <FormFieldError error={touched.confirmPassword && errors.confirmPassword} />
                </div>
              </div>
            ) : (
              /* Sign In Fields */
              <div className="space-y-2.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Email Address <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      ref={inputRefs.email}
                      type="email"
                      value={email}
                      onChange={(e) => handleFieldChange("email", e.target.value)}
                      onBlur={() => handleFieldBlur("email")}
                      placeholder="name@example.com"
                      className={`w-full pl-9 pr-3 py-1.5 text-xs rounded-xl border transition-all ${getInputValidationClass(
                        errors.email,
                        touched.email
                      )}`}
                    />
                  </div>
                  <FormFieldError error={touched.email && errors.email} />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Password <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      ref={inputRefs.password}
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={(e) => handleFieldChange("password", e.target.value)}
                      onBlur={() => handleFieldBlur("password")}
                      placeholder="••••••••"
                      className={`w-full pl-9 pr-10 py-1.5 text-xs rounded-xl border transition-all ${getInputValidationClass(
                        errors.password,
                        touched.password
                      )}`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5 cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                  <FormFieldError error={touched.password && errors.password} />
                </div>

                <div className="flex items-center justify-between text-xs pt-0.5">
                  <label className="flex items-center gap-2 cursor-pointer text-slate-600 select-none">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      className="rounded text-emerald-600 focus:ring-emerald-400"
                    />
                    <span>Remember me</span>
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setErrorMessage("");
                      setForgotPasswordMode(true);
                    }}
                    className="font-bold text-emerald-700 hover:text-emerald-800 cursor-pointer transition-colors"
                  >
                    Forgot Password?
                  </button>
                </div>
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading}
              className={`w-full py-2.5 px-4 rounded-xl font-extrabold text-xs text-white transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 mt-1 ${
                tab === "signup" ? "clay-btn-rose" : "clay-btn-emerald"
              }`}
            >
              {isLoading ? (
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  <span>{tab === "signup" ? "Create Free Account" : "Sign In to Account"}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </>
              )}
            </button>
            </form>
          )}

          {/* Bottom Section: Account Switcher */}
          {!forgotPasswordMode && (
            <div className="space-y-2 pt-2 border-t border-slate-100">
              <div className="flex items-center justify-between text-xs text-slate-600">
                <span>{tab === "signin" ? "Don't have an account?" : "Already registered?"}</span>
                <button
                  type="button"
                  onClick={() => {
                    setTab(tab === "signin" ? "signup" : "signin");
                    setErrorMessage("");
                  }}
                  className="font-bold text-emerald-700 hover:text-emerald-800 cursor-pointer transition-colors"
                >
                  {tab === "signin" ? "Create an Account" : "Sign In to Account"}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
