import React, { useState, useEffect, useRef } from "react";
import {
  Search,
  Crown,
  Pencil,
  Trash2,
  Check,
  X,
  CreditCard,
  User,
  Mail,
  Phone,
  Calendar,
  Shield,
  ExternalLink,
  Sparkles,
  Info,
  FileText,
  RotateCcw,
  AlertTriangle,
  ArrowRight,
  LogOut,
  Building2,
  ChevronDown,
} from "lucide-react";
import BottomMenu from "./ui/bottom-menu.tsx";
import {
  getAccountData,
  updateAccountData,
  linkGoogleAccount,
  unlinkGoogleAccount,
  deleteAccountData,
  subscribeAccountData,
} from "../utils/accountData.js";
import {
  validateName,
  validateEmail,
  validatePhone,
  validateUrl,
  validateTextarea,
} from "@shared/utils/formValidation.js";
import FormFieldError, {
  getInputValidationClass,
} from "@shared/components/FormFieldError.jsx";
import { apiGet, getStoredAccessToken } from "@shared/utils/apiClient.js";
import BusinessBrandingForm from "./BusinessBrandingForm.jsx";

// Google G Colorful SVG
function GoogleGIcon({ className = "w-5 h-5" }) {
  return (
    <svg className={className} viewBox="0 0 24 24">
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
      />
    </svg>
  );
}

export default function AccountPage({
  currentUser: initialUser,
  onNavigateHome,
  onNavigateFavorites,
  onOpenPricingModal,
  onOpenFeedbackModal,
  onSearchPrompts,
  savedTemplateIds = [],
  likedTemplateIds = [],
  templates = [],
  onOpenTemplate,
  onLogout,
  showToast,
}) {
  const [user, setUser] = useState(() => initialUser || getAccountData());

  const [headerSearch, setHeaderSearch] = useState("");
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isInfoModalOpen, setIsInfoModalOpen] = useState(null);

  // Business branding: load user's sites from API
  const [userSites, setUserSites] = useState([]);
  const [selectedSiteId, setSelectedSiteId] = useState(null);
  const [sitesLoading, setSitesLoading] = useState(false);

  // Edit form state
  const [editForm, setEditForm] = useState({
    name: user.name,
    email: user.email,
    bio: user.bio,
    phone: user.phone === "Not set" ? "" : user.phone,
    dob: user.dob === "Not set" ? "" : user.dob,
    gender: user.gender === "Not set" ? "" : user.gender,
    avatar: user.avatar,
  });

  const [editTouched, setEditTouched] = useState({});
  const editNameRef = useRef(null);
  const editEmailRef = useRef(null);
  const editPhoneRef = useRef(null);
  const editAvatarRef = useRef(null);

  const editErrors = {
    name: editTouched.name ? validateName(editForm.name, "Full Name", 2, 80) : "",
    email: editTouched.email ? validateEmail(editForm.email) : "",
    phone: editTouched.phone && editForm.phone ? validatePhone(editForm.phone, false) : "",
    avatar: editTouched.avatar && editForm.avatar ? validateUrl(editForm.avatar, false, "Avatar URL") : "",
    bio: editTouched.bio && editForm.bio ? validateTextarea(editForm.bio, "Bio", 0, 500, false) : "",
  };

  useEffect(() => {
    // Keep in sync with single dummy data source
    const unsub = subscribeAccountData((acc) => {
      if (acc) {
        setUser(acc);
      }
    });
    return unsub;
  }, []);

  useEffect(() => {
    if (initialUser) {
      setUser((prev) => ({
        ...prev,
        ...initialUser,
      }));
    }
  }, [initialUser]);

  // Load this user's sites so they can pick one for branding
  useEffect(() => {
    if (!getStoredAccessToken()) return;
    setSitesLoading(true);
    apiGet("/api/sites")
      .then((res) => {
        const sites = (res?.sites || res?.data || []).filter((s) => !s.isTrashed);
        setUserSites(sites);
        if (sites.length > 0 && !selectedSiteId) {
          // Auto-select the most recently opened site
          const sorted = [...sites].sort(
            (a, b) => new Date(b.lastOpenedAt || b.updatedAt || 0) - new Date(a.lastOpenedAt || a.updatedAt || 0)
          );
          setSelectedSiteId(sorted[0]._id || sorted[0].id);
        }
      })
      .catch(() => {})
      .finally(() => setSitesLoading(false));
  }, []);

  const handleSaveProfile = (e) => {
    e.preventDefault();
    setEditTouched({ name: true, email: true, phone: true, avatar: true, bio: true });

    const nameErr = validateName(editForm.name, "Full Name", 2, 80);
    if (nameErr) {
      editNameRef.current?.focus();
      return;
    }
    const emailErr = validateEmail(editForm.email);
    if (emailErr) {
      editEmailRef.current?.focus();
      return;
    }
    if (editForm.phone && editForm.phone.trim()) {
      const phoneErr = validatePhone(editForm.phone, false);
      if (phoneErr) {
        editPhoneRef.current?.focus();
        return;
      }
    }
    if (editForm.avatar && editForm.avatar.trim()) {
      const urlErr = validateUrl(editForm.avatar, false, "Avatar URL");
      if (urlErr) {
        editAvatarRef.current?.focus();
        return;
      }
    }
    if (editForm.bio && editForm.bio.trim()) {
      const bioErr = validateTextarea(editForm.bio, "Bio", 0, 500, false);
      if (bioErr) {
        return;
      }
    }

    const updated = updateAccountData({
      name: editForm.name.trim() || user.name,
      email: editForm.email.trim() || user.email,
      bio: editForm.bio.trim() || user.bio,
      phone: editForm.phone.trim() || "Not set",
      dob: editForm.dob.trim() || "Not set",
      gender: editForm.gender.trim() || "Not set",
      avatar: editForm.avatar.trim() || user.avatar,
    });
    setUser(updated);
    setIsEditModalOpen(false);
    if (showToast) {
      showToast("Profile details updated successfully!");
    }
  };

  const handleToggleGoogleAuth = () => {
    if (user.googleLinked) {
      const updated = unlinkGoogleAccount();
      setUser(updated);
      if (showToast) showToast("Google account unlinked.");
    } else {
      const updated = linkGoogleAccount({
        email: user.email || "yogi3437k@gmail.com",
      });
      setUser(updated);
      if (showToast) {
        showToast("Connected to Google! (OAuth placeholder wired)");
      }
    }
  };

  const handleHeaderSearchSubmit = (e) => {
    e.preventDefault();
    if (onSearchPrompts) {
      onSearchPrompts(headerSearch);
    } else if (onNavigateHome) {
      onNavigateHome(headerSearch);
    }
  };

  return (
    <div className="min-h-screen bg-[#fafafc] text-slate-800 pb-32">
      {/* 1. TOP HEADER / NAVBAR matching Reference Screenshot 1 */}
      <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-slate-100">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3 sm:gap-6">
          {/* Brand: Sites (No logo) */}
          <div
            onClick={onNavigateHome}
            className="flex items-center cursor-pointer select-none group"
            title="Return to Sites Gallery"
          >
            <span className="font-extrabold text-base sm:text-lg text-slate-900 tracking-tight group-hover:text-blue-600 transition-colors">
              Sites
            </span>
          </div>

          {/* Center Search Pill matching reference */}
          <form
            onSubmit={handleHeaderSearchSubmit}
            className="flex-1 max-w-md hidden sm:block"
          >
            <div className="relative w-full">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={headerSearch}
                onChange={(e) => setHeaderSearch(e.target.value)}
                placeholder="Search prompts, styles, categories..."
                className="w-full pl-10 pr-4 py-2 bg-slate-50 hover:bg-slate-100/70 focus:bg-white text-xs sm:text-sm text-slate-800 placeholder:text-slate-400 border border-slate-200/80 rounded-full outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-400 transition-all font-medium"
              />
            </div>
          </form>

          {/* Right Section: Pro Crown Icon & Circular Avatar */}
          <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
            {/* Crown Icon in Electric Royal Blue Circle */}
            <button
              type="button"
              onClick={onOpenPricingModal}
              className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-blue-600 hover:bg-blue-700 text-white flex items-center justify-center shadow-md shadow-blue-500/20 transition-transform hover:scale-105 active:scale-95 cursor-pointer"
              title="Go Premium"
            >
              <Crown className="w-4 h-4 text-white fill-white" />
            </button>

            {/* Profile Avatar Pill */}
            <div
              onClick={() => setIsEditModalOpen(true)}
              className="w-8 h-8 sm:w-9 sm:h-9 rounded-full overflow-hidden border border-slate-200 shadow-xs cursor-pointer hover:ring-2 hover:ring-slate-300 transition-all"
              title="Edit Profile"
            >
              <img
                src={user.avatar}
                alt={user.name}
                className="w-full h-full object-cover"
                onError={(e) => {
                  e.currentTarget.src =
                    "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80";
                }}
              />
            </div>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-[880px] mx-auto px-4 sm:px-6 pt-8 space-y-6">
        {/* Mobile Search */}
        <form
          onSubmit={handleHeaderSearchSubmit}
          className="sm:hidden block w-full mb-2"
        >
          <div className="relative w-full">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={headerSearch}
              onChange={(e) => setHeaderSearch(e.target.value)}
              placeholder="Search prompts, styles, categories..."
              className="w-full pl-10 pr-4 py-2 bg-white text-xs text-slate-800 placeholder:text-slate-400 border border-slate-200 rounded-full outline-none font-medium"
            />
          </div>
        </form>

        {/* 3. PROFILE CARD matching Screenshot 1 */}
        <section className="bg-white rounded-[28px] border border-slate-200/80 p-6 sm:p-8 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            {/* Left: Avatar + Details */}
            <div className="flex items-start sm:items-center gap-5">
              {/* Avatar with Online Status Dot */}
              <div className="relative shrink-0">
                <div className="w-20 h-20 rounded-full overflow-hidden border-2 border-slate-100 shadow-sm bg-slate-100">
                  <img
                    src={user.avatar}
                    alt={user.name}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.currentTarget.src =
                        "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80";
                    }}
                  />
                </div>
                {/* Active green status indicator dot */}
                <span
                  className={`absolute bottom-1 right-1 w-4 h-4 rounded-full border-2 border-white shadow-xs ${
                    user.isGuest ? "bg-slate-400" : "bg-emerald-500"
                  }`}
                  title={user.isGuest ? "Guest" : "Active"}
                />
              </div>

              {/* User text details */}
              <div className="space-y-1 min-w-0">
                <div className="flex items-center gap-2.5 flex-wrap">
                  <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold font-heading text-slate-900 tracking-tight">
                    {user.name}
                  </h1>
                  <span className="text-[11px] font-bold text-slate-600 uppercase tracking-wider px-2.5 py-0.5 rounded-md border border-slate-200 bg-slate-50">
                    {user.role}
                  </span>
                  {user.organization && (
                    <span className="text-[11px] font-bold text-blue-700 bg-blue-50 border border-blue-200/70 px-2 py-0.5 rounded-md truncate max-w-[220px]">
                      {user.organization}
                    </span>
                  )}
                </div>
                <p className="text-xs sm:text-sm text-slate-500 font-medium font-body">
                  {user.email}
                </p>
                <p className="text-xs sm:text-sm text-slate-600 italic pt-1 leading-relaxed max-w-xl font-body">
                  {user.bio}
                </p>
              </div>
            </div>

            {/* Right: Electric Royal Blue Edit Profile Button */}
            <div className="shrink-0 self-start sm:self-center">
              <button
                type="button"
                onClick={() => {
                  setEditForm({
                    name: user.name,
                    email: user.email,
                    bio: user.bio,
                    phone: user.phone === "Not set" ? "" : user.phone,
                    dob: user.dob === "Not set" ? "" : user.dob,
                    gender: user.gender === "Not set" ? "" : user.gender,
                    avatar: user.avatar,
                  });
                  setIsEditModalOpen(true);
                }}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs sm:text-sm shadow-md shadow-blue-500/20 transition-all active:scale-95 cursor-pointer"
              >
                <Pencil className="w-3.5 h-3.5 text-white" />
                <span>Edit Profile</span>
              </button>
            </div>
          </div>
        </section>

        {/* 3. DEDICATED GOOGLE AUTHENTICATION SLOT (As explicitly requested by user) */}
        <section className="bg-white rounded-[28px] border border-slate-200/80 p-6 sm:p-7 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
            <div className="flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-center shadow-xs shrink-0">
                <GoogleGIcon className="w-6 h-6" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-extrabold font-heading text-xl sm:text-2xl text-slate-900 tracking-tight">
                    Google Authentication
                  </h3>
                  <span
                    className={`text-[10px] font-extrabold px-2.5 py-0.5 rounded-full border ${
                      user.googleLinked
                        ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                        : "bg-blue-50 text-blue-700 border-blue-200"
                    }`}
                  >
                    {user.googleLinked ? "Connected" : "Ready to wire"}
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-slate-500 font-medium font-body">
                  {user.googleLinked
                    ? `Linked as ${user.googleEmail}`
                    : "Link your Google account for 1-click seamless sign-in and cloud sync."}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleToggleGoogleAuth}
              className={`px-4 py-2 rounded-2xl text-xs sm:text-sm font-bold flex items-center gap-2 border transition-all cursor-pointer shrink-0 ${
                user.googleLinked
                  ? "bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-200"
                  : "bg-blue-50 hover:bg-blue-100 text-blue-700 border-blue-200 shadow-xs"
              }`}
            >
              <GoogleGIcon className="w-4 h-4" />
              <span>
                {user.googleLinked ? "Disconnect Google" : "Continue with Google"}
              </span>
            </button>
          </div>

          {/* Reserved Blank Container Slot for Google OAuth 2.0 / Firebase SDK injection */}
          <div className="rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50/60 p-4 sm:p-5 flex flex-col items-center justify-center text-center">
            <div className="flex items-center gap-2 text-xs font-bold font-heading text-slate-700 mb-1">
              <Sparkles className="w-4 h-4 text-blue-600" />
              <span>Google OAuth 2.0 Wire Container</span>
            </div>
            <p className="text-[11px] sm:text-xs text-slate-400 max-w-md font-body">
              Reserved placeholder slot. Drop your Google Client ID, Firebase Auth
              component, or Supabase Google provider here to wire automatic
              authentication.
            </p>
            {/* Developer code reference comment container */}
            <div className="mt-2.5 px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-[11px] font-mono text-slate-500">
              id=&quot;google-auth-mount-point&quot;
            </div>
          </div>
        </section>

        {/* 3.5 BUSINESS INFORMATION & BRANDING SETUP */}
        <section className="space-y-4">
          {userSites.length > 1 && (
            <div className="bg-white rounded-2xl border border-slate-200/80 px-5 py-3.5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-700">
                <Building2 className="w-4 h-4 text-blue-600" />
                <span>Select Website to Configure Branding:</span>
              </div>
              <div className="relative min-w-[220px]">
                <select
                  value={selectedSiteId || ""}
                  onChange={(e) => setSelectedSiteId(e.target.value)}
                  className="w-full appearance-none pl-3.5 pr-9 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-800 outline-none focus:border-blue-400 focus:bg-white cursor-pointer"
                >
                  {userSites.map((s) => (
                    <option key={s._id || s.id} value={s._id || s.id}>
                      {s.title || s.siteName || "Untitled site"}
                      {s.isPublished ? " (Published)" : ""}
                    </option>
                  ))}
                </select>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>
          )}

          {sitesLoading ? (
            <div className="bg-white rounded-[28px] border border-slate-200/80 p-6 sm:p-8 shadow-sm animate-pulse">
              <div className="h-6 bg-slate-100 rounded-lg w-48 mb-4" />
              <div className="h-11 bg-slate-100 rounded-xl mb-4" />
              <div className="h-32 bg-slate-100 rounded-2xl" />
            </div>
          ) : selectedSiteId ? (
            <BusinessBrandingForm
              key={selectedSiteId}
              siteId={selectedSiteId}
              onSaved={(branding) => {
                setUserSites((prev) =>
                  prev.map((s) =>
                    (s._id || s.id) === selectedSiteId
                      ? { ...s, title: branding.businessName, logo: branding.logoUrl }
                      : s
                  )
                );
                if (showToast) {
                  showToast("Business branding saved and applied to your website!");
                }
              }}
            />
          ) : (
            <div className="bg-white rounded-[28px] border border-slate-200/80 p-6 sm:p-8 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <div className="w-11 h-11 rounded-2xl bg-blue-50 border border-blue-100 flex items-center justify-center shrink-0">
                  <Building2 className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 tracking-tight">
                    Business Information &amp; Branding
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-500 mt-0.5 font-medium">
                    Create or open a website first to configure its business name and logo.
                  </p>
                </div>
              </div>
              {onNavigateHome && (
                <button
                  type="button"
                  onClick={onNavigateHome}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs sm:text-sm shadow-md shadow-blue-500/20 transition-all cursor-pointer shrink-0 self-start sm:self-center"
                >
                  <span>Go to My Sites</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}
            </div>
          )}
        </section>

        {/* 4. SUBSCRIPTION / FREE ACCOUNT CARD matching Screenshot 1 */}
        <section className="bg-white rounded-[28px] border border-slate-200/80 p-6 sm:p-7 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <h2 className="text-2xl sm:text-3xl font-extrabold font-heading text-slate-900 tracking-tight">
                Free Account
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 font-medium font-body">
                Upgrade to unlock Premium prompts and extra features.
              </p>
            </div>

            <button
              type="button"
              onClick={onOpenPricingModal}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold text-xs sm:text-sm shadow-md shadow-blue-500/25 transition-all active:scale-95 cursor-pointer shrink-0 self-start sm:self-center"
            >
              <Crown className="w-4 h-4 text-white fill-white" />
              <span>Upgrade to Premium</span>
            </button>
          </div>
        </section>

        {/* 5. PAYMENT HISTORY CARD matching Screenshot 2 */}
        <section className="bg-white rounded-[28px] border border-slate-200/80 p-6 sm:p-8 shadow-sm">
          <div className="mb-4">
            <h2 className="text-2xl sm:text-3xl font-extrabold font-heading text-slate-900 tracking-tight">
              Payment History
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 font-medium font-body mt-0.5">
              Your verified subscription and payment records.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-100 overflow-x-auto">
            <table className="w-full text-left text-xs min-w-[700px]">
              <thead>
                <tr className="bg-slate-50/60 border-b border-slate-100 text-[10.5px] font-bold text-slate-400 uppercase tracking-wider">
                  <th className="py-3 px-4">PLAN</th>
                  <th className="py-3 px-4">AMOUNT</th>
                  <th className="py-3 px-4">PAYMENT ID</th>
                  <th className="py-3 px-4">ORDER ID</th>
                  <th className="py-3 px-4">METHOD</th>
                  <th className="py-3 px-4">STATUS</th>
                  <th className="py-3 px-4">DATE</th>
                  <th className="py-3 px-4 text-right">INVOICE</th>
                </tr>
              </thead>
              <tbody>
                {user.paymentHistory && user.paymentHistory.length > 0 ? (
                  user.paymentHistory.map((row, idx) => (
                    <tr
                      key={idx}
                      className="border-b border-slate-100 hover:bg-slate-50/50 transition-colors"
                    >
                      <td className="py-3.5 px-4 font-bold text-slate-900">
                        {row.plan}
                      </td>
                      <td className="py-3.5 px-4 font-extrabold text-slate-900">
                        {row.amount}
                      </td>
                      <td className="py-3.5 px-4 font-mono text-slate-500 text-[11px]">
                        {row.paymentId}
                      </td>
                      <td className="py-3.5 px-4 font-mono text-slate-500 text-[11px]">
                        {row.orderId}
                      </td>
                      <td className="py-3.5 px-4 text-slate-600 font-medium">
                        {row.method}
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                          <Check className="w-3 h-3" /> {row.status}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-slate-500">{row.date}</td>
                      <td className="py-3.5 px-4 text-right">
                        <button
                          type="button"
                          onClick={() => {
                            if (showToast) showToast(`Downloading ${row.invoice}...`);
                          }}
                          className="text-xs font-bold text-blue-600 hover:text-blue-800 underline cursor-pointer"
                        >
                          Invoice
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={8} className="py-14 text-center">
                      <p className="font-bold text-slate-800 text-sm">
                        No payment history yet.
                      </p>
                      <p className="text-xs text-slate-400 mt-1">
                        Invoices and transaction details will appear here once you
                        purchase or upgrade.
                      </p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        {/* 6. ACCOUNT DETAILS CARD matching Screenshot 3 */}
        <section className="bg-white rounded-[28px] border border-slate-200/80 p-6 sm:p-8 shadow-sm">
          <h3 className="text-xs sm:text-sm font-extrabold font-heading uppercase tracking-widest text-slate-500 mb-3">
            ACCOUNT DETAILS &amp; TENANT SCOPE
          </h3>

          <div className="divide-y divide-slate-100 text-xs sm:text-sm">
            <div className="py-3.5 flex items-center justify-between">
              <span className="font-bold uppercase tracking-wider text-slate-400 text-[11px]">
                EMAIL
              </span>
              <span className="font-semibold text-slate-800">{user.email}</span>
            </div>

            <div className="py-3.5 flex items-center justify-between">
              <span className="font-bold uppercase tracking-wider text-slate-400 text-[11px]">
                ORGANIZATION / TENANT
              </span>
              <span className="font-semibold text-slate-800">
                {user.organization || "Sites Global Platform"}
              </span>
            </div>

            <div className="py-3.5 flex items-center justify-between">
              <span className="font-bold uppercase tracking-wider text-slate-400 text-[11px]">
                ACCESS SCOPE
              </span>
              <span className="font-semibold text-slate-800">
                {user.access || "Platform-wide overview"}
              </span>
            </div>

            <div className="py-3.5 flex items-center justify-between">
              <span className="font-bold uppercase tracking-wider text-slate-400 text-[11px]">
                PHONE
              </span>
              <span className="font-semibold text-slate-800">{user.phone}</span>
            </div>

            <div className="py-3.5 flex items-center justify-between">
              <span className="font-bold uppercase tracking-wider text-slate-400 text-[11px]">
                DATE OF BIRTH
              </span>
              <span className="font-semibold text-slate-800">{user.dob}</span>
            </div>

            <div className="py-3.5 flex items-center justify-between">
              <span className="font-bold uppercase tracking-wider text-slate-400 text-[11px]">
                GENDER
              </span>
              <span className="font-semibold text-slate-800">{user.gender}</span>
            </div>

            <div className="py-3.5 flex items-center justify-between">
              <span className="font-bold uppercase tracking-wider text-slate-400 text-[11px]">
                MEMBER SINCE
              </span>
              <span className="font-semibold text-slate-800">
                {user.memberSince}
              </span>
            </div>
          </div>
        </section>

        {/* 7. DANGER ZONE matching Screenshot 3 */}
        <section className="bg-white rounded-[28px] border border-rose-100 p-6 sm:p-7 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-sm font-extrabold text-rose-600">
                Danger Zone
              </h3>
              <p className="text-xs text-slate-500 font-medium mt-0.5">
                Permanently delete your account, saved websites, prompts, and
                personal data.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setIsDeleteModalOpen(true)}
              className="px-4 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 font-bold text-xs transition-colors cursor-pointer shrink-0 self-start sm:self-center"
            >
              Delete Account
            </button>
          </div>
        </section>

        {/* 8. FOOTER matching Screenshot 3 */}
        <footer className="pt-6 pb-12 text-center text-xs text-slate-400 space-y-3">
          <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-slate-500 font-medium">
            <button
              type="button"
              onClick={() => setIsInfoModalOpen("about")}
              className="hover:text-slate-900 cursor-pointer"
            >
              About
            </button>
            <button
              type="button"
              onClick={() => {
                if (typeof window !== "undefined") {
                  window.location.hash = "#contact";
                }
              }}
              className="hover:text-slate-900 cursor-pointer"
            >
              Contact
            </button>
            <button
              type="button"
              onClick={() => setIsInfoModalOpen("terms")}
              className="hover:text-slate-900 cursor-pointer"
            >
              Terms
            </button>
            <button
              type="button"
              onClick={() => setIsInfoModalOpen("privacy")}
              className="hover:text-slate-900 cursor-pointer"
            >
              Privacy Policy
            </button>
            <button
              type="button"
              onClick={() => setIsInfoModalOpen("payment")}
              className="hover:text-slate-900 cursor-pointer"
            >
              Payment Policy
            </button>
            <button
              type="button"
              onClick={() => setIsInfoModalOpen("refund")}
              className="hover:text-slate-900 cursor-pointer"
            >
              Refund Policy
            </button>
          </div>
          <p className="text-[11px] text-slate-400">
            &copy; 2026 Sites. All rights reserved.
          </p>
        </footer>
      </main>

      {/* 9. FLOATING BOTTOM NAVIGATION BAR (Highlighted 4th Avatar Icon) */}
      <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 pointer-events-auto">
        <BottomMenu
          activeNav="account"
          onNavigateHome={onNavigateHome}
          onNavigateAccount={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          onNavigateFavorites={onNavigateFavorites}
          savedTemplateIds={savedTemplateIds}
          likedTemplateIds={likedTemplateIds}
          templates={templates}
          onOpenTemplate={onOpenTemplate}
          currentUser={user}
          onLogout={onLogout}
          onUpgrade={onOpenPricingModal}
          onContact={() => {
            if (typeof window !== "undefined") {
              window.location.hash = "#contact";
            }
          }}
        />
      </div>

      {/* EDIT PROFILE MODAL */}
      {isEditModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-100 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <h3 className="font-extrabold text-base text-slate-900">
                Edit Profile
              </h3>
              <button
                type="button"
                onClick={() => setIsEditModalOpen(false)}
                className="w-8 h-8 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-400 hover:text-slate-700 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveProfile} className="space-y-3.5 text-xs" noValidate>
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Full Name *
                </label>
                <input
                  ref={editNameRef}
                  type="text"
                  value={editForm.name}
                  onChange={(e) =>
                    setEditForm({ ...editForm, name: e.target.value })
                  }
                  onBlur={() => setEditTouched((p) => ({ ...p, name: true }))}
                  required
                  className={getInputValidationClass(
                    editErrors.name,
                    editTouched.name && !editErrors.name,
                    "w-full px-3.5 py-2 rounded-xl bg-slate-50 border outline-none focus:bg-white text-slate-800 transition-all"
                  )}
                />
                <FormFieldError error={editErrors.name} />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Email Address *
                </label>
                <input
                  ref={editEmailRef}
                  type="email"
                  value={editForm.email}
                  onChange={(e) =>
                    setEditForm({ ...editForm, email: e.target.value })
                  }
                  onBlur={() => setEditTouched((p) => ({ ...p, email: true }))}
                  required
                  className={getInputValidationClass(
                    editErrors.email,
                    editTouched.email && !editErrors.email,
                    "w-full px-3.5 py-2 rounded-xl bg-slate-50 border outline-none focus:bg-white text-slate-800 transition-all"
                  )}
                />
                <FormFieldError error={editErrors.email} />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Bio (max 500 chars)</label>
                <textarea
                  rows={2}
                  value={editForm.bio}
                  onChange={(e) =>
                    setEditForm({ ...editForm, bio: e.target.value })
                  }
                  onBlur={() => setEditTouched((p) => ({ ...p, bio: true }))}
                  className={getInputValidationClass(
                    editErrors.bio,
                    editTouched.bio && !editErrors.bio,
                    "w-full px-3.5 py-2 rounded-xl bg-slate-50 border outline-none focus:bg-white text-slate-800 transition-all"
                  )}
                />
                <FormFieldError error={editErrors.bio} />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Phone
                  </label>
                  <input
                    ref={editPhoneRef}
                    type="text"
                    placeholder="e.g. +91 98765 43210"
                    value={editForm.phone}
                    onChange={(e) =>
                      setEditForm({ ...editForm, phone: e.target.value })
                    }
                    onBlur={() => setEditTouched((p) => ({ ...p, phone: true }))}
                    className={getInputValidationClass(
                      editErrors.phone,
                      editTouched.phone && !editErrors.phone && editForm.phone,
                      "w-full px-3.5 py-2 rounded-xl bg-slate-50 border outline-none focus:bg-white text-slate-800 transition-all"
                    )}
                  />
                  <FormFieldError error={editErrors.phone} />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Gender
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Male / Female"
                    value={editForm.gender}
                    onChange={(e) =>
                      setEditForm({ ...editForm, gender: e.target.value })
                    }
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 outline-none focus:bg-white text-slate-800"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Date of Birth
                </label>
                <input
                  type="text"
                  placeholder="e.g. January 15, 1998"
                  value={editForm.dob}
                  onChange={(e) =>
                    setEditForm({ ...editForm, dob: e.target.value })
                  }
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 outline-none focus:bg-white text-slate-800"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Avatar Image URL
                </label>
                <input
                  ref={editAvatarRef}
                  type="url"
                  placeholder="https://..."
                  value={editForm.avatar}
                  onChange={(e) =>
                    setEditForm({ ...editForm, avatar: e.target.value })
                  }
                  onBlur={() => setEditTouched((p) => ({ ...p, avatar: true }))}
                  className={getInputValidationClass(
                    editErrors.avatar,
                    editTouched.avatar && !editErrors.avatar && editForm.avatar,
                    "w-full px-3.5 py-2 rounded-xl bg-slate-50 border outline-none focus:bg-white text-slate-800 transition-all"
                  )}
                />
                <FormFieldError error={editErrors.avatar} />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsEditModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 font-bold hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold cursor-pointer shadow-md shadow-blue-500/20 active:scale-95 transition-all text-xs sm:text-sm"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DELETE ACCOUNT CONFIRMATION MODAL */}
      {isDeleteModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 shadow-2xl border border-slate-100 space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center mx-auto">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <div className="text-center space-y-1">
              <h3 className="font-extrabold text-base text-slate-900">
                Delete Account?
              </h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                This action is irreversible. All your saved prompts, websites,
                and session data will be permanently cleared.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsDeleteModalOpen(false)}
                className="py-2.5 px-4 rounded-xl border border-slate-200 text-slate-700 font-bold text-xs hover:bg-slate-50 cursor-pointer"
              >
                Keep Account
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsDeleteModalOpen(false);
                  deleteAccountData();
                  if (onLogout) onLogout();
                  if (showToast) showToast("Account deleted successfully.");
                  if (onNavigateHome) onNavigateHome();
                }}
                className="py-2.5 px-4 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-extrabold text-xs shadow-xs cursor-pointer"
              >
                Confirm Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* POLICY / ABOUT MODAL */}
      {isInfoModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-100 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <h3 className="font-extrabold text-base text-slate-900 capitalize">
                {isInfoModalOpen} Information
              </h3>
              <button
                type="button"
                onClick={() => setIsInfoModalOpen(null)}
                className="w-8 h-8 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-400 hover:text-slate-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="text-xs text-slate-600 space-y-2 leading-relaxed">
              <p>
                <strong>Sites Platform:</strong> Curating top-tier
                AI prompts, interactive templates, and instant web experiences.
              </p>
              <p>
                All services adhere to industry security standards, responsive
                design guidelines, and secure client-side storage policies.
              </p>
            </div>
            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={() => setIsInfoModalOpen(null)}
                className="px-4 py-2 rounded-xl bg-slate-900 text-white font-bold text-xs"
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

