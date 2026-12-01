import React, { useState, useEffect, useRef } from "react";
import {
  ArrowLeft,
  ArrowRight,
  AlertCircle,
  Building2,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  User,
  UserPlus,
} from "lucide-react";
import {
  STORE_ADDRESS_EVENT,
  getActiveDeliveryLocation,
  loginStoreCustomer,
  registerStoreCustomer,
  setStoreUserSession,
  getRegisteredStoreAccounts,
  fetchLiveCustomersFromBackend,
} from "../../utils/storeCustomerSession.js";
import { toast } from "../../utils/toast.js";
import {
  validateName,
  validateEmail,
  validatePhone,
  validatePassword,
  validateConfirmPassword,
  getPasswordStrength,
} from "@shared/utils/formValidation.js";
import {
  FormFieldError,
  PasswordStrengthMeter,
  getInputValidationClass,
} from "@shared/components/FormFieldError.jsx";

export default function StoreUserLoginPage({
  siteTitle = "Storefront Customer Portal",
  onSuccess,
  onBackToStorefront,
}) {
  const [tab, setTab] = useState("signin"); // "signin" | "signup"
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [company, setCompany] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [savedLocation, setSavedLocation] = useState(() => getActiveDeliveryLocation());
  const [liveAccounts, setLiveAccounts] = useState(() => getRegisteredStoreAccounts());

  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const inputRefs = {
    name: useRef(null),
    email: useRef(null),
    phone: useRef(null),
    password: useRef(null),
    confirmPassword: useRef(null),
  };

  const validateField = (field, val, currentTab = tab) => {
    switch (field) {
      case "name":
        return currentTab === "signup" ? validateName(val, "Full Name", 2, 80) : null;
      case "email":
        return validateEmail(val);
      case "phone":
        return currentTab === "signup" && val ? validatePhone(val, false) : null;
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
    if (field === "phone") setPhone(val);
    if (field === "company") setCompany(val);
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
    if (field === "phone") val = phone;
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
      const phoneErr = phone ? validatePhone(phone, false) : null;
      const passErr = validatePassword(password, 6, true);
      const confirmErr = validateConfirmPassword(password, confirmPassword);

      if (nameErr) { nextErrors.name = nameErr; if (!firstInvalid) firstInvalid = "name"; }
      if (phoneErr) { nextErrors.phone = phoneErr; if (!firstInvalid) firstInvalid = "phone"; }
      if (emailErr) { nextErrors.email = emailErr; if (!firstInvalid) firstInvalid = "email"; }
      if (passErr) { nextErrors.password = passErr; if (!firstInvalid) firstInvalid = "password"; }
      if (confirmErr) { nextErrors.confirmPassword = confirmErr; if (!firstInvalid) firstInvalid = "confirmPassword"; }

      nextTouched.name = true;
      nextTouched.phone = true;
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
    fetchLiveCustomersFromBackend().then((list) => {
      if (list && list.length > 0) setLiveAccounts(list);
    });
    const syncLoc = () => setSavedLocation(getActiveDeliveryLocation());
    window.addEventListener(STORE_ADDRESS_EVENT, syncLoc);
    return () => window.removeEventListener(STORE_ADDRESS_EVENT, syncLoc);
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage("");

    const isValid = validateAll(tab);
    if (!isValid) return;

    setIsLoading(true);

    try {
      if (tab === "signin") {
        const res = await loginStoreCustomer({ email: email.trim().toLowerCase(), password });
        if (res.success && res.user) {
          toast.success(`Signed in as ${res.user.name}`);
          onSuccess?.(res.user);
        } else {
          setErrorMessage(res.error || "Invalid email or password.");
        }
      } else {
        const activeHash = typeof window !== "undefined" ? window.location.hash : "";
        const isPrincess = activeHash.includes("princess") || (siteTitle && siteTitle.toLowerCase().includes("princess"));
        const resolvedSiteId = isPrincess ? "site_princess_jewels" : "site_voltix_electronics";
        const resolvedDomain = isPrincess ? "princessjewels.com" : "voltixstore.in";
        const resolvedSiteName = siteTitle || (isPrincess ? "Princess Jewels" : "Voltix Electronics Flagship");

        const res = await registerStoreCustomer({
          name: name.trim(),
          email: email.trim().toLowerCase(),
          phone: phone.trim(),
          company: company.trim(),
          password,
          siteId: resolvedSiteId,
          siteClientId: resolvedSiteId,
          siteName: resolvedSiteName,
          domain: resolvedDomain,
          tier: "VIP Platinum",
        });
        if (res.success && res.user) {
          toast.success(`Welcome to ${resolvedSiteName}, ${res.user.name}! Saved to MongoDB.`);
          onSuccess?.(res.user);
        } else {
          setErrorMessage(res.error || "Could not create store account in MongoDB.");
        }
      }
    } catch (err) {
      setErrorMessage(err?.message || "Something went wrong. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-clay-app text-slate-900 flex flex-col justify-between p-4 sm:p-8 relative overflow-x-hidden">
      {/* Subtle clay ambient orbs */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-24 -left-24 w-72 h-72 rounded-full bg-emerald-200/35 blur-3xl" />
        <div className="absolute -bottom-24 -right-24 w-80 h-80 rounded-full bg-rose-200/35 blur-3xl" />
      </div>

      {/* Top Navigation Row */}
      <header className="relative z-10 max-w-5xl w-full mx-auto flex items-center justify-between gap-3">
        {onBackToStorefront ? (
          <button
            type="button"
            onClick={onBackToStorefront}
            className="clay-btn inline-flex items-center gap-2 px-4 py-2 text-xs font-bold text-slate-700 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Storefront</span>
          </button>
        ) : (
          <div />
        )}

        <div className="clay-pill bg-white/90 px-3.5 py-1.5 inline-flex items-center gap-2 text-xs font-bold text-slate-700 border border-white">
          <ShoppingBag className="w-3.5 h-3.5 text-emerald-600" />
          <span className="truncate max-w-[200px] sm:max-w-xs">{siteTitle}</span>
        </div>
      </header>

      {/* Main Centered Claymorphism Auth Card */}
      <main className="relative z-10 w-full max-w-[490px] mx-auto my-6">
        <div className="clay-dropdown p-6 sm:p-8 space-y-5 border-2 border-white">
          {/* Header & Clay Avatar Emblem */}
          <div className="text-center space-y-1.5">
            <div className="flex justify-center mb-2">
              <div
                className={`clay-avatar w-14 h-14 flex items-center justify-center text-white ${tab === "signup" ? "clay-btn-rose" : "clay-btn-emerald"
                  }`}
              >
                {tab === "signup" ? (
                  <UserPlus className="w-6 h-6" />
                ) : (
                  <KeyRound className="w-6 h-6" />
                )}
              </div>
            </div>

            <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900">
              {tab === "signup" ? "Create Store Account" : "Store Customer Sign In"}
            </h1>
            <p className="text-xs text-slate-500 font-medium max-w-sm mx-auto">
              {tab === "signup"
                ? `Join ${siteTitle} to save delivery addresses, track orders & manage invoices.`
                : `Sign in to view your ${siteTitle} orders, saved addresses, invoices & wishlist.`}
            </p>
            <div className="pt-1">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                MongoDB Live Sync · No LocalStorage
              </span>
            </div>
          </div>

          {/* Pending storefront delivery location banner */}
          {savedLocation && (savedLocation.postalCode || savedLocation.city) && (
            <div className="clay-inset rounded-2xl px-3.5 py-2.5 flex items-center gap-2.5 text-xs text-slate-700">
              <span className="clay-bubble w-7 h-7 bg-emerald-500 text-white flex items-center justify-center shrink-0">
                <MapPin className="w-3.5 h-3.5" />
              </span>
              <span className="font-medium leading-snug">
                Delivery location{" "}
                <strong className="text-slate-900">
                  {savedLocation.city || savedLocation.label}
                  {savedLocation.postalCode ? ` (${savedLocation.postalCode})` : ""}
                </strong>{" "}
                will sync to your Address Book on sign-in.
              </span>
            </div>
          )}

          {/* Tactile Segmented Pill Tab Switcher */}
          <div className="flex p-1.5 clay-inset rounded-2xl gap-1.5">
            <button
              type="button"
              onClick={() => {
                setTab("signin");
                setErrorMessage("");
              }}
              className={`flex-1 py-2 text-xs font-extrabold rounded-xl transition-all cursor-pointer ${tab === "signin"
                ? "clay-btn-emerald text-white"
                : "text-slate-600 hover:text-slate-900"
                }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setTab("signup");
                setErrorMessage("");
              }}
              className={`flex-1 py-2 text-xs font-extrabold rounded-xl transition-all cursor-pointer ${tab === "signup"
                ? "clay-btn-rose text-white"
                : "text-slate-600 hover:text-slate-900"
                }`}
            >
              Create Account
            </button>
          </div>

          {/* Error Alert */}
          {errorMessage && (
            <div className="flex items-start gap-2 p-3 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium animate-in fade-in duration-150">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-500 mt-0.5" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Credentials Form */}
          <form onSubmit={handleSubmit} className="space-y-3.5">
            {tab === "signup" && (
              <>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Full Name <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      ref={inputRefs.name}
                      type="text"
                      value={name}
                      onChange={(e) => handleFieldChange("name", e.target.value)}
                      onBlur={() => handleFieldBlur("name")}
                      placeholder="e.g. Aarav Mehta"
                      className={`clay-inset w-full pl-10 pr-3.5 py-2.5 text-xs rounded-xl text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-rose-300 transition-all ${getInputValidationClass(
                        errors.name,
                        touched.name
                      )}`}
                    />
                  </div>
                  <FormFieldError error={touched.name && errors.name} />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Phone Number
                    </label>
                    <div className="relative">
                      <Phone className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        ref={inputRefs.phone}
                        type="text"
                        value={phone}
                        onChange={(e) => handleFieldChange("phone", e.target.value)}
                        onBlur={() => handleFieldBlur("phone")}
                        placeholder="+91 98201 44829"
                        className={`clay-inset w-full pl-9 pr-3 py-2.5 text-xs rounded-xl text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-rose-300 transition-all ${getInputValidationClass(
                          errors.phone,
                          touched.phone
                        )}`}
                      />
                    </div>
                    <FormFieldError error={touched.phone && errors.phone} />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Company (Optional)
                    </label>
                    <div className="relative">
                      <Building2 className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={company}
                        onChange={(e) => handleFieldChange("company", e.target.value)}
                        placeholder="Studio / Org"
                        className="clay-inset w-full pl-9 pr-3 py-2.5 text-xs rounded-xl text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-rose-300"
                      />
                    </div>
                  </div>
                </div>
              </>
            )}

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Email Address <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  ref={inputRefs.email}
                  type="email"
                  value={email}
                  onChange={(e) => handleFieldChange("email", e.target.value)}
                  onBlur={() => handleFieldBlur("email")}
                  placeholder="aarav.mehta@voltixstore.in"
                  className={`clay-inset w-full pl-10 pr-3.5 py-2.5 text-xs rounded-xl text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 transition-all ${tab === "signup" ? "focus:ring-rose-300" : "focus:ring-emerald-300"
                    } ${getInputValidationClass(errors.email, touched.email)}`}
                />
              </div>
              <FormFieldError error={touched.email && errors.email} />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Password <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  ref={inputRefs.password}
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => handleFieldChange("password", e.target.value)}
                  onBlur={() => handleFieldBlur("password")}
                  placeholder="••••••••"
                  className={`clay-inset w-full pl-10 pr-10 py-2.5 text-xs rounded-xl text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 transition-all ${tab === "signup" ? "focus:ring-rose-300" : "focus:ring-emerald-300"
                    } ${getInputValidationClass(errors.password, touched.password)}`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 p-0.5 cursor-pointer"
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {tab === "signup" && password && <PasswordStrengthMeter strength={getPasswordStrength(password)} />}
              <FormFieldError error={touched.password && errors.password} />
            </div>

            {tab === "signup" && (
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Confirm Password <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    ref={inputRefs.confirmPassword}
                    type={showPassword ? "text" : "password"}
                    value={confirmPassword}
                    onChange={(e) => handleFieldChange("confirmPassword", e.target.value)}
                    onBlur={() => handleFieldBlur("confirmPassword")}
                    placeholder="••••••••"
                    className={`clay-inset w-full pl-10 pr-10 py-2.5 text-xs rounded-xl text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-rose-300 transition-all ${getInputValidationClass(
                      errors.confirmPassword,
                      touched.confirmPassword
                    )}`}
                  />
                </div>
                <FormFieldError error={touched.confirmPassword && errors.confirmPassword} />
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className={`w-full py-3 px-4 rounded-xl font-extrabold text-xs text-white transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 ${tab === "signup" ? "clay-btn-rose" : "clay-btn-emerald"
                }`}
            >
              {isLoading ? (
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  <span>
                    {tab === "signup" ? "Create Account & Enter Store Portal" : "Sign In to Store Portal"}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>
        </div>
      </main>

      {/* Bottom Trust Pill */}
      <footer className="relative z-10 max-w-5xl w-full mx-auto text-center">
        <span className="clay-pill bg-white/80 px-4 py-1.5 inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-600">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
          <span>Encrypted Customer Session · Instant Address Book Sync</span>
          <Sparkles className="w-3 h-3 text-rose-500" />
        </span>
      </footer>
    </div>
  );
}

