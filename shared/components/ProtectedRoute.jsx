import React, { useState, useEffect } from "react";
import {
  ShieldAlert,
  KeyRound,
  ArrowLeft,
  LogOut,
  UserCheck,
} from "lucide-react";
import {
  getCurrentUser,
  getNormalizedRole,
  getAuthorizedDashboardUrl,
  logoutAdmin,
  subscribeAdminAuth,
  hydrateUnifiedSession,
} from "../utils/adminAuth.js";
import SecureGateway from "./SecureGateway.jsx";
import { toast } from "../utils/toast.js";
import { getPortalUrl } from "../utils/portalUrls.js";

/**
 * ProtectedRoute
 * Guards administrative and developer consoles with strict mutually-exclusive role checks.
 */
export default function ProtectedRoute({
  children,
  portalName = "Privileged Console",
  portalDescription,
  allowedRoles = [],
  requiredPermissions = [],
  requireSuperAdmin = false,
  onBackToPublic,
}) {
  const [currentUser, setCurrentUser] = useState(() => getCurrentUser());
  const [forceLoginView, setForceLoginView] = useState(false);
  const [isCheckingSession, setIsCheckingSession] = useState(() => {
    const initial = getCurrentUser();
    return !initial || Boolean(initial.isGuest);
  });

  // Subscribe to auth changes across windows & tabs, and hydrate from unified backend session cookie
  useEffect(() => {
    let active = true;
    const unsub = subscribeAdminAuth((user) => {
      if (active) setCurrentUser(user);
    });

    hydrateUnifiedSession()
      .then((user) => {
        if (!active) return;
        if (user) {
          setCurrentUser(user);
          setForceLoginView(false);
        }
      })
      .finally(() => {
        if (active) setIsCheckingSession(false);
      });

    return () => {
      active = false;
      unsub();
    };
  }, []);

  const handleReturn = () => {
    if (onBackToPublic) {
      onBackToPublic();
    } else if (typeof window !== "undefined") {
      window.location.href = getPortalUrl("frontend");
    }
  };

  const handleLogout = () => {
    logoutAdmin();
    setForceLoginView(true);
    toast.info("Signed out of privileged session.");
  };

  // Check if current user is an authenticated non-guest user
  const isAuthenticated = currentUser && !currentUser.isGuest;

  // Verify strict Role (never allow one role into another role's portal)
  const checkIsAuthorized = () => {
    if (!isAuthenticated) return false;
    const currentNorm = getNormalizedRole(currentUser);

    if (requireSuperAdmin) {
      return currentNorm === "superadmin";
    }

    if (allowedRoles.length > 0) {
      return allowedRoles.some(
        (role) => getNormalizedRole({ role }) === currentNorm
      );
    }

    if (requiredPermissions.length > 0 && Array.isArray(currentUser.permissions)) {
      return requiredPermissions.some((perm) =>
        currentUser.permissions.includes(perm)
      );
    }

    return currentNorm === "admin";
  };

  const isAuthorized = checkIsAuthorized();
  const redirectTargetUrl = isAuthenticated ? getAuthorizedDashboardUrl(currentUser) : getPortalUrl("frontend");

  // Redirect unauthorized authenticated users to their authorized dashboard automatically
  useEffect(() => {
    if (!isCheckingSession && isAuthenticated && !isAuthorized && !forceLoginView && typeof window !== "undefined") {
      toast.error(`Access Denied: Redirecting to your authorized dashboard...`);
      const timer = setTimeout(() => {
        window.location.replace(redirectTargetUrl);
      }, 900);
      return () => clearTimeout(timer);
    }
  }, [isCheckingSession, isAuthenticated, isAuthorized, forceLoginView, redirectTargetUrl]);

  if (isCheckingSession && !isAuthenticated && !forceLoginView) {
    return (
      <div className="min-h-screen w-full bg-slate-50 flex items-center justify-center p-6 font-sans">
        <div className="flex flex-col items-center gap-3 text-slate-600">
          <div className="w-7 h-7 border-2 border-slate-300 border-t-slate-900 rounded-full animate-spin" />
          <p className="text-xs font-semibold">Restoring unified session...</p>
        </div>
      </div>
    );
  }

  // 1. If not authenticated or user explicitly requested login screen, display the Secure Gateway
  if (forceLoginView || !isAuthenticated) {
    return (
      <SecureGateway
        portalName={portalName}
        portalDescription={portalDescription}
        allowedRoles={allowedRoles}
        requireSuperAdmin={requireSuperAdmin}
        onLoginSuccess={(user) => {
          setCurrentUser(user);
          setForceLoginView(false);
        }}
        onBackToPublic={handleReturn}
      />
    );
  }

  // 2. If authenticated but role/permissions are insufficient, display 403 Forbidden Gate
  if (!isAuthorized) {
    return (
      <div className="min-h-screen w-full bg-slate-50 text-slate-900 flex items-center justify-center p-4 sm:p-6 select-none font-sans relative overflow-hidden">
        {/* Subtle grid mesh overlay */}
        <div
          className="absolute inset-0 opacity-[0.04] pointer-events-none"
          style={{
            backgroundImage:
              "linear-gradient(to right, #0f172a 1px, transparent 1px), linear-gradient(to bottom, #0f172a 1px, transparent 1px)",
            backgroundSize: "32px 32px",
          }}
        />

        <div className="relative z-10 w-full max-w-md bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-8 text-center shadow-xl">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-center mb-4 text-amber-600 shadow-xs">
            <ShieldAlert className="w-8 h-8 text-amber-600" />
          </div>

          <div className="inline-block px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-rose-50 text-rose-700 border border-rose-200 mb-3">
            403 Restricted
          </div>

          <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight mb-2">
            {portalName} Access Restricted
          </h2>

          <p className="text-xs text-slate-500 mb-4 leading-relaxed">
            This console is reserved for{" "}
            <strong className="text-slate-900 font-semibold">
              {allowedRoles.length > 0 ? allowedRoles.join(" or ") : "Authorized Administrators"}
            </strong>
            .
          </p>

          <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl mb-6 text-left">
            <div className="text-[10px] uppercase font-bold text-slate-400 mb-1">
              Current Session
            </div>
            <div className="flex items-center justify-between">
              <div>
                <div className="text-xs font-bold text-slate-900">
                  {currentUser.name}
                </div>
                <div className="text-[11px] text-slate-500 font-mono">
                  {currentUser.email}
                </div>
              </div>
              <span className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-slate-200 text-slate-700">
                {currentUser.role}
              </span>
            </div>
          </div>

          <div className="space-y-2">
            <button
              type="button"
              onClick={() => setForceLoginView(true)}
              className="w-full py-2.5 px-4 rounded-xl font-bold text-xs text-white bg-slate-900 hover:bg-slate-800 transition-all flex items-center justify-center gap-2 cursor-pointer shadow-xs"
            >
              <KeyRound className="w-4 h-4 text-amber-400" />
              <span>Switch Account / Sign In as Different Role</span>
            </button>

            <button
              type="button"
              onClick={handleLogout}
              className="w-full py-2.5 px-4 rounded-xl font-semibold text-xs text-rose-700 hover:text-rose-900 bg-rose-50 hover:bg-rose-100 transition-all flex items-center justify-center gap-2 cursor-pointer border border-rose-200"
            >
              <LogOut className="w-4 h-4 text-rose-600" />
              <span>Sign Out Current Session</span>
            </button>

            <button
              type="button"
              onClick={handleReturn}
              className="w-full py-2.5 px-4 rounded-xl font-semibold text-xs text-slate-700 hover:text-slate-900 bg-slate-100 hover:bg-slate-200/80 transition-all flex items-center justify-center gap-2 cursor-pointer border border-slate-200"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Return to Public Workspace</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // 3. User is authorized! Render children (supports function or component)
  if (typeof children === "function") {
    return children({ user: currentUser, onLogout: handleLogout });
  }

  return children;
}

