import React, { useState } from "react";
import {
  User,
  Mail,
  ShieldCheck,
  Crown,
  HardDrive,
  Globe,
  Calendar,
  CheckCircle2,
  Clock,
  ArrowRight,
  Sparkles,
  Building2,
  Phone,
  Check,
  ChevronRight,
  Layers,
  ShoppingBag,
} from "lucide-react";
import { INITIAL_CMS_CUSTOMERS } from "../utils/cmsTrackerData.js";
import { toast } from "../utils/toast.js";

export default function CMSAccountProfileView({
  currentUser,
  onSwitchUser,
  userSites = [],
  websites = [],
  onSelectView,
  darkMode = false,
}) {
  const isSuperAdmin = currentUser?.role === "super_admin";

  const [userName, setUserName] = useState(currentUser?.name || "Admin User");
  const [userEmail, setUserEmail] = useState(currentUser?.email || "admin@marqwon.io");
  const [isEditing, setIsEditing] = useState(false);

  const handleSaveProfile = (e) => {
    e.preventDefault();
    if (onSwitchUser) {
      onSwitchUser({
        ...currentUser,
        name: userName,
        email: userEmail,
      });
    }
    setIsEditing(false);
    toast.success("Profile updated successfully!");
  };

  return (
    <div className="space-y-6 max-w-5xl">
      {/* ── 1. HEADER ── */}
      <div>
        <div className="flex items-center gap-2 mb-1">
          <h1 className="text-xl font-bold tracking-tight text-[#0a0a0a]">
            Account & Profile Settings
          </h1>
          <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-[#f4f4f4] text-[#6b6b6b] border border-[#e6e6e6]">
            {isSuperAdmin ? "Super Admin" : "Tenant Account"}
          </span>
        </div>
        <p className="text-xs text-[#6b6b6b]">
          Manage identity profile, workspace permissions, storage quotas, and client tenant simulation
        </p>
      </div>

      {/* ── 2. MAIN USER PROFILE BANNER ── */}
      <div className="bg-white border border-[#e6e6e6] rounded-xl p-5 sm:p-6 hover:border-[#141414]/30 transition-all">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-4 sm:gap-5">
            <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-xl bg-[#f8f8f8] border border-[#e6e6e6] text-[#0a0a0a] flex items-center justify-center text-xl sm:text-2xl font-bold shrink-0">
              {isSuperAdmin ? "SA" : currentUser.initials || "MV"}
            </div>

            <div className="space-y-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-lg sm:text-xl font-bold tracking-tight text-[#0a0a0a]">
                  {currentUser.name}
                </h2>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider bg-[#f4f4f4] text-[#0a0a0a] border border-[#e6e6e6]">
                  <Crown className="w-3 h-3 text-[#0a0a0a]" />
                  {isSuperAdmin ? "Platform Owner" : "Creator Pro"}
                </span>
                <span className="text-[10px] font-mono-numbers text-[#346538] bg-[#edf3ec] border border-[#d6e7d4] px-2 py-0.5 rounded-full flex items-center gap-1 font-medium">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#346538]" />
                  Active Session
                </span>
              </div>
              <p className="text-xs text-[#6b6b6b] truncate">
                {currentUser.email} · {currentUser.company || "Unified Platform Operations"}
              </p>
              <div className="flex items-center gap-3 text-[11px] text-[#8c8c8c] pt-0.5 font-mono-numbers">
                <span>Member since {currentUser.memberSince || "March 2024"}</span>
                <span>•</span>
                <span className="text-[#0a0a0a] font-semibold">
                  {isSuperAdmin
                    ? `${websites.length} CMS Websites Connected`
                    : `${userSites.length} Active Workspaces`}
                </span>
              </div>
            </div>
          </div>

          {/* Quick Storage Glance */}
          <div className="border border-[#e6e6e6] rounded-xl p-3.5 sm:w-80 space-y-2 bg-[#f8f8f8] shrink-0">
            <div className="flex items-center justify-between text-xs text-[#0a0a0a]">
              <span className="text-[#6b6b6b] font-medium flex items-center gap-1.5">
                <HardDrive className="w-3.5 h-3.5 text-[#0a0a0a]" /> Cloud Storage
              </span>
              <span className="font-mono-numbers font-semibold">3.42 GB / 15 GB</span>
            </div>
            <div className="w-full bg-[#e6e6e6] rounded-full h-2 overflow-hidden">
              <div
                className="bg-[#141414] h-2 rounded-full"
                style={{ width: "22.8%" }}
              />
            </div>
            <div className="flex items-center justify-between text-[10px] text-[#6b6b6b] font-mono-numbers">
              <span>22.8% consumed</span>
              <button
                type="button"
                onClick={() => onSelectView("storage")}
                className="text-[#0a0a0a] font-semibold hover:underline cursor-pointer flex items-center gap-0.5"
              >
                <span>View Details</span>
                <ArrowRight className="w-2.5 h-2.5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* ── 3. PROFILE DETAILS & PERMISSIONS GRID ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Left: Edit Personal Details */}
        <div className="lg:col-span-2 bg-white border border-[#e6e6e6] rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[#e6e6e6]">
            <div>
              <h3 className="text-sm font-semibold text-[#0a0a0a]">
                Personal Information
              </h3>
              <p className="text-xs text-[#6b6b6b]">
                Profile credentials used across builder deploys and audit trails
              </p>
            </div>
            <button
              type="button"
              onClick={() => setIsEditing(!isEditing)}
              className="text-xs font-semibold text-[#0a0a0a] hover:underline cursor-pointer"
            >
              {isEditing ? "Cancel" : "Edit Profile"}
            </button>
          </div>

          <form onSubmit={handleSaveProfile} className="space-y-3.5 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block font-medium mb-1 text-[#0a0a0a]">
                  Full Display Name
                </label>
                <input
                  type="text"
                  disabled={!isEditing}
                  value={userName}
                  onChange={(e) => setUserName(e.target.value)}
                  className={`w-full px-3 py-1.5 rounded-lg border text-xs outline-none transition-all ${
                    isEditing
                      ? "bg-white border-[#0a0a0a] text-[#0a0a0a]"
                      : "bg-[#f8f8f8] border-[#e6e6e6] text-[#0a0a0a]"
                  }`}
                />
              </div>

              <div>
                <label className="block font-medium mb-1 text-[#0a0a0a]">
                  Email Address
                </label>
                <input
                  type="email"
                  disabled={!isEditing}
                  value={userEmail}
                  onChange={(e) => setUserEmail(e.target.value)}
                  className={`w-full px-3 py-1.5 rounded-lg border text-xs outline-none transition-all ${
                    isEditing
                      ? "bg-white border-[#0a0a0a] text-[#0a0a0a]"
                      : "bg-[#f8f8f8] border-[#e6e6e6] text-[#0a0a0a]"
                  }`}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block font-medium mb-1 text-[#0a0a0a]">
                  Account Role
                </label>
                <div className="px-3 py-1.5 rounded-lg border border-[#e6e6e6] bg-[#f8f8f8] text-[#0a0a0a] font-mono-numbers text-xs">
                  {isSuperAdmin ? "super_admin (Full Master Privilege)" : `${currentUser.role || "customer"} (Tenant Isolated)`}
                </div>
              </div>

              <div>
                <label className="block font-medium mb-1 text-[#0a0a0a]">
                  Assigned Scope
                </label>
                <div className="px-3 py-1.5 rounded-lg border border-[#e6e6e6] bg-[#f8f8f8] text-[#0a0a0a] font-mono-numbers text-xs">
                  {isSuperAdmin ? "Global Operations (All 7 Websites)" : currentUser.company || "Client Tenant"}
                </div>
              </div>
            </div>

            {isEditing && (
              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  className="px-3.5 py-1.5 rounded-lg bg-[#141414] hover:bg-black text-white font-medium text-xs shadow-xs cursor-pointer active:scale-[0.98]"
                >
                  Save Changes
                </button>
              </div>
            )}
          </form>

          {/* Quick Access Badges */}
          <div className="pt-3 border-t border-[#e6e6e6] flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onSelectView("my-websites")}
              className="px-2.5 py-1.5 rounded-lg border border-[#e6e6e6] bg-white hover:bg-[#f8f8f8] text-[#0a0a0a] text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Globe className="w-3.5 h-3.5 text-[#6b6b6b]" />
              <span>My Websites ({userSites.length})</span>
            </button>

            <button
              type="button"
              onClick={() => onSelectView("products")}
              className="px-2.5 py-1.5 rounded-lg border border-[#e6e6e6] bg-white hover:bg-[#f8f8f8] text-[#0a0a0a] text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <ShoppingBag className="w-3.5 h-3.5 text-[#6b6b6b]" />
              <span>Products & Stock</span>
            </button>

            <button
              type="button"
              onClick={() => onSelectView("activity")}
              className="px-2.5 py-1.5 rounded-lg border border-[#e6e6e6] bg-white hover:bg-[#f8f8f8] text-[#0a0a0a] text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Clock className="w-3.5 h-3.5 text-[#6b6b6b]" />
              <span>Activity Trail</span>
            </button>
          </div>
        </div>

        {/* Right: RBAC & Tenant Simulator */}
        <div className="bg-white border border-[#e6e6e6] rounded-xl p-5 space-y-3">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <ShieldCheck className="w-4 h-4 text-[#0a0a0a]" />
              <h3 className="text-sm font-semibold text-[#0a0a0a]">
                Role & Tenant Simulator
              </h3>
            </div>
            <p className="text-xs text-[#6b6b6b]">
              Switch persona to verify client tenant isolation
            </p>
          </div>

          <div className="space-y-2">
            {/* Super Admin option */}
            <button
              type="button"
              onClick={() => {
                onSwitchUser({
                  id: "admin_root",
                  name: "Admin User",
                  email: "admin@marqwon.io",
                  role: "super_admin",
                  initials: "A",
                  company: "Unified Platform Operations",
                });
                toast.success("Switched to Super Admin persona (Global Access)");
              }}
              className={`w-full p-2.5 rounded-lg border text-left text-xs transition-all cursor-pointer flex items-center justify-between ${
                isSuperAdmin
                  ? "bg-[#f8f8f8] border-[#141414] text-[#0a0a0a] font-semibold"
                  : "bg-white border-[#e6e6e6] hover:bg-[#f8f8f8] text-[#0a0a0a]"
              }`}
            >
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-md bg-[#141414] text-white flex items-center justify-center font-bold text-xs">
                  SA
                </div>
                <div>
                  <div className="font-semibold text-[#0a0a0a]">Super Admin</div>
                  <div className="text-[10px] text-[#6b6b6b]">Unrestricted platform oversight</div>
                </div>
              </div>
              {isSuperAdmin && <Check className="w-4 h-4 text-[#0a0a0a]" />}
            </button>

            {/* Customer accounts */}
            {INITIAL_CMS_CUSTOMERS.map((cust) => {
              const isSelected = currentUser?.id === cust.id;
              return (
                <button
                  key={cust.id}
                  type="button"
                  onClick={() => {
                    onSwitchUser(cust);
                    toast.info(`Switched to ${cust.name} (${cust.company})`);
                  }}
                  className={`w-full p-2.5 rounded-lg border text-left text-xs transition-all cursor-pointer flex items-center justify-between ${
                    isSelected
                      ? "bg-[#f8f8f8] border-[#141414] text-[#0a0a0a] font-semibold"
                      : "bg-white border-[#e6e6e6] hover:bg-[#f8f8f8] text-[#0a0a0a]"
                  }`}
                >
                  <div className="flex items-center gap-2.5 truncate">
                    <div className="w-7 h-7 rounded-md bg-[#f8f8f8] border border-[#e6e6e6] text-[#0a0a0a] flex items-center justify-center font-bold text-xs shrink-0">
                      {cust.initials}
                    </div>
                    <div className="truncate">
                      <div className="font-semibold truncate text-[#0a0a0a]">{cust.name}</div>
                      <div className="text-[10px] text-[#6b6b6b] truncate">{cust.company}</div>
                    </div>
                  </div>
                  {isSelected && <Check className="w-4 h-4 text-[#0a0a0a] shrink-0" />}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
