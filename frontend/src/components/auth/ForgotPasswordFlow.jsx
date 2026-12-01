import React, { useState } from "react";
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
  KeyRound,
} from "lucide-react";
import { apiPost, apiPut } from "@shared/utils/apiClient.js";
import {
  validateEmail,
  validatePassword,
  validateConfirmPassword,
} from "@shared/utils/formValidation.js";
import {
  FormFieldError,
  getInputValidationClass,
} from "@shared/components/FormFieldError.jsx";

export default function ForgotPasswordFlow({
  initialEmail = "",
  onCancel,
  onSuccess,
  variant = "emerald", // "emerald" | "dark"
}) {
  const [step, setStep] = useState("email"); // "email" | "otp" | "reset"
  const [email, setEmail] = useState(initialEmail);
  const [otp, setOtp] = useState("");
  const [resetToken, setResetToken] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [isLoading, setIsLoading] = useState(false);

  const baseInputClass =
    variant === "dark"
      ? "w-full pl-9 pr-3 py-2 text-xs rounded-xl bg-white border border-slate-200 focus:outline-none focus:ring-2 focus:ring-slate-900"
      : "w-full pl-9 pr-3 py-2 text-xs rounded-xl clay-input border-none";

  const primaryButtonClass =
    variant === "dark"
      ? "w-full py-2.5 px-4 rounded-xl font-bold text-xs text-white bg-slate-900 hover:bg-slate-800 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
      : "w-full py-2.5 px-4 rounded-xl font-extrabold text-xs text-white transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 clay-btn-emerald";

  const handleSendOtp = async (e) => {
    e.preventDefault();
    setErrorMessage("");
    setSuccessMessage("");
    setTouched((prev) => ({ ...prev, email: true }));

    const trimmedEmail = email.trim().toLowerCase();
    const emailErr = validateEmail(trimmedEmail);
    if (emailErr) {
      setFieldErrors({ email: emailErr });
      setErrorMessage(emailErr);
      return;
    }

    setFieldErrors({});
    setIsLoading(true);
    try {
      const data = await apiPost("/api/auth/forgot-password", {
        email: trimmedEmail,
      });
      setEmail(trimmedEmail);
      setOtp("");
      setResetToken("");
      setSuccessMessage(
        data?.message || "A 4-digit OTP has been sent to your registered email."
      );
      setStep("otp");
    } catch (err) {
      setErrorMessage(err?.message || "Failed to send OTP. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setErrorMessage("");
    setSuccessMessage("");
    setTouched((prev) => ({ ...prev, otp: true }));

    const normalizedOtp = otp.replace(/\D/g, "").slice(0, 4);
    if (!/^\d{4}$/.test(normalizedOtp)) {
      const otpErr = "Please enter the exact 4-digit numeric OTP.";
      setFieldErrors({ otp: otpErr });
      setErrorMessage(otpErr);
      return;
    }

    setFieldErrors({});
    setIsLoading(true);
    try {
      const data = await apiPost("/api/auth/verify-reset-otp", {
        email: email.trim().toLowerCase(),
        otp: normalizedOtp,
      });
      if (!data?.resetToken) {
        throw new Error("Verification succeeded without a reset token.");
      }
      setResetToken(data.resetToken);
      setNewPassword("");
      setConfirmNewPassword("");
      setSuccessMessage(
        data?.message || "OTP verified. Enter your new password below."
      );
      setStep("reset");
    } catch (err) {
      setErrorMessage(err?.message || "Invalid or expired OTP.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setErrorMessage("");
    setSuccessMessage("");
    setTouched((prev) => ({
      ...prev,
      newPassword: true,
      confirmNewPassword: true,
    }));

    const passwordErr = validatePassword(newPassword, 6);
    const confirmErr = validateConfirmPassword(newPassword, confirmNewPassword);

    if (passwordErr || confirmErr) {
      setFieldErrors({
        newPassword: passwordErr,
        confirmNewPassword: confirmErr,
      });
      setErrorMessage(passwordErr || confirmErr);
      return;
    }

    setFieldErrors({});
    setIsLoading(true);
    try {
      const normalizedEmail = email.trim().toLowerCase();
      const data = await apiPut("/api/auth/reset-password", {
        email: normalizedEmail,
        resetToken,
        newPassword,
      });
      setSuccessMessage(
        data?.message || "Password reset successfully. Redirecting to Sign In..."
      );
      setTimeout(() => {
        onSuccess?.(normalizedEmail);
      }, 900);
    } catch (err) {
      setErrorMessage(err?.message || "Failed to reset password.");
    } finally {
      setIsLoading(false);
    }
  };

  const stepMeta = {
    email: {
      icon: KeyRound,
      title: "Forgot Password",
      subtitle:
        "Enter your registered email address and we will send you a 4-digit OTP.",
    },
    otp: {
      icon: ShieldCheck,
      title: "Verify 4-Digit OTP",
      subtitle: `Enter the 4-digit code sent to ${email || "your email"}. It expires in 5 minutes.`,
    },
    reset: {
      icon: Lock,
      title: "Create New Password",
      subtitle:
        "Enter and confirm your new password to finish resetting your account.",
    },
  };

  const ActiveIcon = stepMeta[step].icon;

  return (
    <div className="space-y-3.5 my-auto">
      <div className="text-center space-y-1">
        <div className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 mx-auto">
          <ActiveIcon className="w-5 h-5" />
        </div>
        <h3 className="text-base font-extrabold text-slate-900">
          {stepMeta[step].title}
        </h3>
        <p className="text-xs text-slate-600 leading-relaxed">
          {stepMeta[step].subtitle}
        </p>
      </div>

      {errorMessage && (
        <div className="flex items-center gap-2 p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs">
          <AlertCircle className="w-4 h-4 shrink-0 text-rose-500" />
          <span>{errorMessage}</span>
        </div>
      )}

      {successMessage && (
        <div className="flex items-center gap-2 p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs">
          <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
          <span>{successMessage}</span>
        </div>
      )}

      {step === "email" && (
        <form onSubmit={handleSendOtp} className="space-y-3" noValidate>
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-700">
              Registered Email Address <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                value={email}
                onChange={(e) => {
                  const val = e.target.value;
                  setEmail(val);
                  if (touched.email) {
                    setFieldErrors((prev) => ({
                      ...prev,
                      email: validateEmail(val.trim()),
                    }));
                  }
                }}
                onBlur={() => {
                  setTouched((prev) => ({ ...prev, email: true }));
                  setFieldErrors((prev) => ({
                    ...prev,
                    email: validateEmail(email.trim()),
                  }));
                }}
                placeholder="name@example.com"
                autoComplete="email"
                className={getInputValidationClass(
                  fieldErrors.email,
                  touched.email && !fieldErrors.email,
                  baseInputClass
                )}
              />
            </div>
            <FormFieldError error={touched.email ? fieldErrors.email : null} />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className={primaryButtonClass}
          >
            {isLoading ? (
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <>
                <span>Send OTP</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </>
            )}
          </button>
        </form>
      )}

      {step === "otp" && (
        <form onSubmit={handleVerifyOtp} className="space-y-3" noValidate>
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-700">
              4-Digit OTP <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              inputMode="numeric"
              pattern="\d{4}"
              maxLength={4}
              value={otp}
              onChange={(e) => {
                const digitsOnly = e.target.value.replace(/\D/g, "").slice(0, 4);
                setOtp(digitsOnly);
                if (touched.otp) {
                  setFieldErrors((prev) => ({
                    ...prev,
                    otp:
                      digitsOnly.length === 4
                        ? null
                        : "OTP must be exactly 4 numeric digits.",
                  }));
                }
              }}
              onBlur={() => {
                setTouched((prev) => ({ ...prev, otp: true }));
                setFieldErrors((prev) => ({
                  ...prev,
                  otp:
                    /^\d{4}$/.test(otp)
                      ? null
                      : "OTP must be exactly 4 numeric digits.",
                }));
              }}
              placeholder="0000"
              autoComplete="one-time-code"
              className={getInputValidationClass(
                fieldErrors.otp,
                touched.otp && !fieldErrors.otp,
                "w-full py-2.5 px-4 text-center text-lg font-extrabold tracking-[0.5em] rounded-xl bg-white border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              )}
            />
            <FormFieldError error={touched.otp ? fieldErrors.otp : null} />
          </div>

          <button
            type="submit"
            disabled={isLoading || otp.length !== 4}
            className={primaryButtonClass}
          >
            {isLoading ? (
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <>
                <span>Verify OTP</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </>
            )}
          </button>

          <div className="flex items-center justify-between text-xs pt-0.5">
            <button
              type="button"
              onClick={() => {
                setErrorMessage("");
                setSuccessMessage("");
                setStep("email");
              }}
              className="text-slate-600 hover:text-slate-900 font-semibold cursor-pointer"
            >
              Change email
            </button>
            <button
              type="button"
              onClick={handleSendOtp}
              disabled={isLoading}
              className="text-emerald-700 hover:text-emerald-800 font-bold cursor-pointer disabled:opacity-50"
            >
              Resend OTP
            </button>
          </div>
        </form>
      )}

      {step === "reset" && (
        <form onSubmit={handleResetPassword} className="space-y-3" noValidate>
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-700">
              New Password <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type={showNewPassword ? "text" : "password"}
                value={newPassword}
                onChange={(e) => {
                  const val = e.target.value;
                  setNewPassword(val);
                  if (touched.newPassword) {
                    setFieldErrors((prev) => ({
                      ...prev,
                      newPassword: validatePassword(val, 6),
                      confirmNewPassword: touched.confirmNewPassword
                        ? validateConfirmPassword(val, confirmNewPassword)
                        : prev.confirmNewPassword,
                    }));
                  }
                }}
                onBlur={() => {
                  setTouched((prev) => ({ ...prev, newPassword: true }));
                  setFieldErrors((prev) => ({
                    ...prev,
                    newPassword: validatePassword(newPassword, 6),
                  }));
                }}
                placeholder="At least 6 characters"
                autoComplete="new-password"
                className={getInputValidationClass(
                  fieldErrors.newPassword,
                  touched.newPassword && !fieldErrors.newPassword,
                  `${baseInputClass} pr-9`
                )}
              />
              <button
                type="button"
                onClick={() => setShowNewPassword((prev) => !prev)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
                aria-label={showNewPassword ? "Hide password" : "Show password"}
              >
                {showNewPassword ? (
                  <EyeOff className="w-3.5 h-3.5" />
                ) : (
                  <Eye className="w-3.5 h-3.5" />
                )}
              </button>
            </div>
            <FormFieldError
              error={touched.newPassword ? fieldErrors.newPassword : null}
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-700">
              Confirm New Password <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type={showConfirmPassword ? "text" : "password"}
                value={confirmNewPassword}
                onChange={(e) => {
                  const val = e.target.value;
                  setConfirmNewPassword(val);
                  if (touched.confirmNewPassword) {
                    setFieldErrors((prev) => ({
                      ...prev,
                      confirmNewPassword: validateConfirmPassword(
                        newPassword,
                        val
                      ),
                    }));
                  }
                }}
                onBlur={() => {
                  setTouched((prev) => ({
                    ...prev,
                    confirmNewPassword: true,
                  }));
                  setFieldErrors((prev) => ({
                    ...prev,
                    confirmNewPassword: validateConfirmPassword(
                      newPassword,
                      confirmNewPassword
                    ),
                  }));
                }}
                placeholder="Re-enter your new password"
                autoComplete="new-password"
                className={getInputValidationClass(
                  fieldErrors.confirmNewPassword,
                  touched.confirmNewPassword && !fieldErrors.confirmNewPassword,
                  `${baseInputClass} pr-9`
                )}
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword((prev) => !prev)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
                aria-label={
                  showConfirmPassword ? "Hide password" : "Show password"
                }
              >
                {showConfirmPassword ? (
                  <EyeOff className="w-3.5 h-3.5" />
                ) : (
                  <Eye className="w-3.5 h-3.5" />
                )}
              </button>
            </div>
            <FormFieldError
              error={
                touched.confirmNewPassword
                  ? fieldErrors.confirmNewPassword
                  : null
              }
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className={primaryButtonClass}
          >
            {isLoading ? (
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <>
                <span>Reset Password</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </>
            )}
          </button>
        </form>
      )}

      <div className="pt-2 border-t border-slate-100 text-center">
        <button
          type="button"
          onClick={() => onCancel?.()}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-slate-900 cursor-pointer transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Sign In</span>
        </button>
      </div>
    </div>
  );
}
