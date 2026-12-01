import { useState, useCallback, useRef } from "react";

/**
 * Core Form Validation Utilities
 * Centralized validation rules, sanitizers, and password strength calculation.
 */

// Common Regular Expressions
export const REGEX = {
  EMAIL: /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/,
  PHONE: /^\+?[0-9\s\-()]{7,20}$/,
  URL: /^(https?:\/\/)?([a-zA-Z0-9-]+\.)+[a-zA-Z]{2,}(:\d+)?(\/[^\s]*)?$/i,
  SLUG: /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
  POSTAL_CODE: /^[a-zA-Z0-9\s\-]{3,10}$/,
  NAME: /^[\p{L}\p{M}\s.'\-]{2,80}$/u,
};

/**
 * Validate a person or entity name
 */
export function validateName(val, fieldName = "Name", min = 2, max = 80) {
  if (!val || typeof val !== "string" || !val.trim()) {
    return `${fieldName} is required`;
  }
  const clean = val.trim();
  if (clean.length < min) {
    return `${fieldName} must be at least ${min} characters`;
  }
  if (clean.length > max) {
    return `${fieldName} cannot exceed ${max} characters`;
  }
  if (!REGEX.NAME.test(clean)) {
    return `${fieldName} contains invalid characters`;
  }
  return null;
}

/**
 * Validate email address
 */
export function validateEmail(val) {
  if (!val || typeof val !== "string" || !val.trim()) {
    return "Email address is required";
  }
  const clean = val.trim().toLowerCase();
  if (!REGEX.EMAIL.test(clean)) {
    return "Please enter a valid email address (e.g., name@example.com)";
  }
  return null;
}

/**
 * Validate phone number
 */
export function validatePhone(val, required = true) {
  if (!val || typeof val !== "string" || !val.trim()) {
    return required ? "Phone number is required" : null;
  }
  const digitsOnly = val.replace(/\D/g, "");
  if (digitsOnly.length < 7 || digitsOnly.length > 15 || !REGEX.PHONE.test(val.trim())) {
    return "Please enter a valid phone number (7-15 digits)";
  }
  return null;
}

/**
 * Password strength calculation
 * Returns { score: 0-4, label: 'Weak'|'Fair'|'Good'|'Strong', color: string, feedback: string[] }
 */
export function getPasswordStrength(password = "") {
  if (!password) {
    return { score: 0, label: "Too Short", color: "bg-slate-200 text-slate-500", feedback: ["Enter a password"] };
  }
  let score = 0;
  const feedback = [];

  if (password.length >= 6) score += 1;
  else feedback.push("At least 6 characters");

  if (password.length >= 10) score += 1;
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score += 1;
  else feedback.push("Uppercase & lowercase letters");

  if (/\d/.test(password)) score += 1;
  else feedback.push("At least one number");

  if (/[^a-zA-Z0-9]/.test(password)) score += 1;
  else feedback.push("At least one special symbol (!@#$%^&*)");

  // Normalize to 0-4 scale
  const normalizedScore = Math.min(4, Math.max(0, Math.floor((score / 5) * 4)));
  const meta = [
    { label: "Very Weak", color: "bg-rose-500 text-rose-700" },
    { label: "Weak", color: "bg-orange-500 text-orange-700" },
    { label: "Fair", color: "bg-amber-500 text-amber-700" },
    { label: "Good", color: "bg-emerald-500 text-emerald-700" },
    { label: "Strong", color: "bg-teal-600 text-teal-700" },
  ][normalizedScore];

  return {
    score: normalizedScore,
    label: meta.label,
    color: meta.color,
    feedback,
  };
}

/**
 * Validate password
 */
export function validatePassword(val, minLength = 6, requireStrength = false) {
  if (!val || typeof val !== "string") {
    return "Password is required";
  }
  if (val.length < minLength) {
    return `Password must be at least ${minLength} characters`;
  }
  if (requireStrength) {
    const strength = getPasswordStrength(val);
    if (strength.score < 2) {
      return "Password is too weak. Include numbers, uppercase letters, or symbols.";
    }
  }
  return null;
}

/**
 * Validate confirm password matching
 */
export function validateConfirmPassword(password, confirmPassword) {
  if (!confirmPassword) {
    return "Please confirm your password";
  }
  if (password !== confirmPassword) {
    return "Passwords do not match";
  }
  return null;
}

/**
 * Validate price
 */
export function validatePrice(val, fieldName = "Price", allowZero = false) {
  if (val === "" || val === null || val === undefined) {
    return `${fieldName} is required`;
  }
  const num = Number(val);
  if (isNaN(num)) {
    return `${fieldName} must be a valid number`;
  }
  if (allowZero ? num < 0 : num <= 0) {
    return `${fieldName} must be greater than ${allowZero ? "-1" : "0"}`;
  }
  return null;
}

/**
 * Validate stock/quantity
 */
export function validateStock(val, fieldName = "Stock / Quantity") {
  if (val === "" || val === null || val === undefined) {
    return `${fieldName} is required`;
  }
  const num = Number(val);
  if (isNaN(num) || !Number.isInteger(num)) {
    return `${fieldName} must be a whole integer`;
  }
  if (num < 0) {
    return `${fieldName} cannot be negative`;
  }
  return null;
}

/**
 * Validate URL
 */
export function validateUrl(val, required = false, fieldName = "URL") {
  if (!val || typeof val !== "string" || !val.trim()) {
    return required ? `${fieldName} is required` : null;
  }
  const clean = val.trim();
  if (!clean.startsWith("http://") && !clean.startsWith("https://") && !clean.startsWith("/")) {
    return "URL must begin with https:// or http://";
  }
  if (!REGEX.URL.test(clean) && !clean.startsWith("/")) {
    return "Please enter a valid web URL";
  }
  return null;
}

/**
 * Validate Textarea / Comment / Description
 */
export function validateTextarea(val, fieldName = "Description", min = 5, max = 2000, required = true) {
  if (!val || typeof val !== "string" || !val.trim()) {
    return required ? `${fieldName} is required` : null;
  }
  const clean = val.trim();
  if (clean.length < min) {
    return `${fieldName} must be at least ${min} characters`;
  }
  if (clean.length > max) {
    return `${fieldName} cannot exceed ${max} characters`;
  }
  return null;
}

/**
 * Validate dropdown selection
 */
export function validateSelection(val, fieldName = "Option") {
  if (!val || typeof val !== "string" || !val.trim()) {
    return `Please select a valid ${fieldName}`;
  }
  return null;
}

/**
 * Validate file upload
 */
export function validateFile(file, options = {}) {
  const {
    maxSizeMB = 5,
    allowedTypes = ["image/jpeg", "image/png", "image/webp", "image/svg+xml"],
  } = options;

  if (!file) {
    return options.required ? "Please select a file to upload" : null;
  }
  if (allowedTypes.length > 0 && !allowedTypes.includes(file.type)) {
    return `Invalid file type (${file.type || "unknown"}). Allowed types: ${allowedTypes.map(t => t.split("/")[1]).join(", ")}`;
  }
  const maxBytes = maxSizeMB * 1024 * 1024;
  if (file.size > maxBytes) {
    return `File size (${(file.size / (1024 * 1024)).toFixed(1)}MB) exceeds maximum limit of ${maxSizeMB}MB`;
  }
  return null;
}

/**
 * Validate address object
 */
export function validateAddress(address = {}) {
  const errors = {};
  if (!address.street?.trim()) errors.street = "Street address is required";
  if (!address.city?.trim()) errors.city = "City is required";
  if (!address.state?.trim()) errors.state = "State / Province is required";
  if (!address.postalCode?.trim()) {
    errors.postalCode = "PIN / Postal code is required";
  } else if (!REGEX.POSTAL_CODE.test(address.postalCode.trim())) {
    errors.postalCode = "Enter a valid postal code";
  }
  return Object.keys(errors).length > 0 ? errors : null;
}

/**
 * Lightweight, accessible Form Validation Hook
 * @param {Object} options
 * @param {Object} options.initialValues - Initial key-value map for form fields
 * @param {Object} options.rules - Map of field names to validator functions (val, allValues) => string | null
 * @param {Function} [options.onSubmit] - Callback triggered when form passes all validation rules
 */
export function useFormValidation({ initialValues = {}, rules = {}, onSubmit } = {}) {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const fieldRefs = useRef({});

  const registerRef = useCallback((field) => (el) => {
    if (el) {
      fieldRefs.current[field] = el;
    } else {
      delete fieldRefs.current[field];
    }
  }, []);

  const validateField = useCallback((field, val, currentValues = values) => {
    const rule = rules[field];
    if (!rule) return null;
    return rule(val, currentValues);
  }, [rules, values]);

  const handleChange = useCallback((field, valOrEvent) => {
    const val = valOrEvent && valOrEvent.target !== undefined ? valOrEvent.target.value : valOrEvent;
    setValues((prev) => {
      const next = { ...prev, [field]: val };
      // Real-time re-validation if field was touched
      if (touched[field]) {
        const error = validateField(field, val, next);
        setErrors((prevErr) => ({ ...prevErr, [field]: error }));
      }
      return next;
    });
  }, [touched, validateField]);

  const handleBlur = useCallback((field) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    const error = validateField(field, values[field], values);
    setErrors((prev) => ({ ...prev, [field]: error }));
  }, [validateField, values]);

  const validateAll = useCallback((customValues = values) => {
    const nextErrors = {};
    const nextTouched = {};
    let firstInvalidField = null;

    Object.keys(rules).forEach((field) => {
      nextTouched[field] = true;
      const error = rules[field](customValues[field], customValues);
      if (error) {
        nextErrors[field] = error;
        if (!firstInvalidField) {
          firstInvalidField = field;
        }
      }
    });

    setTouched((prev) => ({ ...prev, ...nextTouched }));
    setErrors(nextErrors);

    if (firstInvalidField && fieldRefs.current[firstInvalidField]) {
      const el = fieldRefs.current[firstInvalidField];
      el.scrollIntoView?.({ behavior: "smooth", block: "center" });
      el.focus?.();
    }

    const isValid = Object.keys(nextErrors).length === 0;
    return { isValid, errors: nextErrors };
  }, [rules, values]);

  const handleSubmit = useCallback(async (e) => {
    if (e && typeof e.preventDefault === "function") {
      e.preventDefault();
    }
    if (isSubmitting) return;

    const { isValid } = validateAll();
    if (!isValid) return;

    if (onSubmit) {
      setIsSubmitting(true);
      try {
        await onSubmit(values);
      } finally {
        setIsSubmitting(false);
      }
    }
  }, [isSubmitting, validateAll, onSubmit, values]);

  const resetForm = useCallback((newValues = initialValues) => {
    setValues(newValues);
    setErrors({});
    setTouched({});
    setIsSubmitting(false);
  }, [initialValues]);

  return {
    values,
    setValues,
    errors,
    setErrors,
    touched,
    setTouched,
    isSubmitting,
    setIsSubmitting,
    handleChange,
    handleBlur,
    validateAll,
    handleSubmit,
    resetForm,
    registerRef,
    isValid: Object.values(errors).every((e) => !e),
  };
}
