import React from "react";
import { AlertCircle, CheckCircle2 } from "lucide-react";
import { getPasswordStrength } from "../utils/formValidation.js";

/**
 * FormFieldError
 * Accessible, responsive error message container with warning icon.
 */
export function FormFieldError({ error, className = "" }) {
  const errText =
    typeof error === "object" && error !== null && "error" in error
      ? error.error
      : typeof error === "string"
      ? error
      : "";

  if (!errText) return null;

  return (
    <div
      role="alert"
      className={`flex items-center gap-1.5 mt-1.5 text-xs text-rose-500 font-semibold animate-fadeIn transition-all ${className}`}
    >
      <AlertCircle className="w-3.5 h-3.5 shrink-0 text-rose-500" />
      <span>{errText}</span>
    </div>
  );
}

/**
 * FieldSuccessIndicator
 * Optional subtle checkmark when input is valid after user interaction.
 */
export function FieldSuccessIndicator({ isValid, className = "" }) {
  if (!isValid) return null;

  return (
    <div className={`text-emerald-500 flex items-center justify-center ${className}`}>
      <CheckCircle2 className="w-4 h-4 shrink-0" />
    </div>
  );
}

/**
 * PasswordStrengthMeter
 * Visual meter displaying password strength score and recommendations.
 */
export function PasswordStrengthMeter({ strength, password }) {
  const actualStrength =
    strength || (password ? getPasswordStrength(password) : null);
  if (!actualStrength) return null;

  return (
    <div className="mt-1.5 space-y-1">
      <div className="flex items-center justify-between text-[11px]">
        <span className="text-slate-500 font-medium">Strength:</span>
        <span
          className={`font-semibold ${
            actualStrength.score < 2
              ? "text-rose-600"
              : actualStrength.score < 4
              ? "text-amber-600"
              : "text-emerald-600"
          }`}
        >
          {actualStrength.label}
        </span>
      </div>
      <div className="grid grid-cols-4 gap-1 h-1.5 w-full bg-slate-100 rounded-full overflow-hidden p-0.5">
        {[1, 2, 3, 4].map((step) => (
          <div
            key={step}
            className={`h-full rounded-full transition-all duration-300 ${
              actualStrength.score >= step
                ? actualStrength.score <= 1
                  ? "bg-rose-500"
                  : actualStrength.score <= 2
                  ? "bg-amber-500"
                  : actualStrength.score === 3
                  ? "bg-emerald-400"
                  : "bg-emerald-600"
                : "bg-slate-200"
            }`}
          />
        ))}
      </div>
      {actualStrength.feedback &&
        actualStrength.feedback.length > 0 &&
        actualStrength.score < 3 && (
          <p className="text-[10px] text-slate-400 leading-tight">
            Suggestion: add {actualStrength.feedback.slice(0, 2).join(", ")}
          </p>
        )}
    </div>
  );
}

/**
 * Returns consistent Tailwind border and ring classes according to validation state.
 */
export function getInputValidationClass(error, touched = false, baseClass = "") {
  if (typeof touched === "string" && !baseClass) {
    baseClass = touched;
    touched = Boolean(error);
  }

  const errText =
    typeof error === "object" && error !== null && "error" in error
      ? error.error
      : typeof error === "string"
      ? error
      : "";

  const hasError = Boolean(errText);
  let state = "";
  if (touched && hasError) {
    state = "!border-rose-500 !ring-2 !ring-rose-500/40 focus:!border-rose-500 focus:!ring-rose-500";
  } else if (touched && !hasError) {
    state = "!border-emerald-500/60 focus:!border-emerald-500 focus:!ring-emerald-500/20";
  }
  return baseClass ? `${baseClass} ${state}`.trim() : state;
}

export default FormFieldError;
